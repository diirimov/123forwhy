"""Thin Blender layer: build objects from numpy arrays, update them per frame, camera, lights, render settings."""
import bpy, math, os
import numpy as np
from mathutils import Matrix, Vector

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import addon_utils; addon_utils.enable('cycles')
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'
    s.world = bpy.data.worlds.new('W')
    return s

def link(o, coll=None):
    (coll or bpy.context.scene.collection).objects.link(o); return o

def mesh(name, v, f, uv=None, mats=None, mi=None, subsurf=0, smooth=True, attrs=None, coll=None):
    """f: (n,4)/(n,3) array or list of lists; uv: per-corner (sum corners,2); attrs: {name: per-vertex array}."""
    me = bpy.data.meshes.new(name); v = np.asarray(v, np.float32)
    if isinstance(f, np.ndarray):
        n, k = f.shape; loops = f.ravel().astype(np.int32); start = np.arange(n, dtype=np.int32) * k
    else:
        ln = np.array([len(a) for a in f], np.int32); loops = np.concatenate([np.asarray(a, np.int32) for a in f]); start = np.concatenate([[0], np.cumsum(ln)[:-1]]).astype(np.int32); n = len(f)
    me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel())
    me.loops.add(len(loops)); me.loops.foreach_set('vertex_index', loops)
    me.polygons.add(n); me.polygons.foreach_set('loop_start', start)
    if uv is not None:
        l = me.uv_layers.new(name='UV'); l.uv.foreach_set('vector', np.asarray(uv, np.float32).ravel())
    if attrs:
        for k, a in attrs.items():
            a = np.asarray(a, np.float32)
            t = me.attributes.new(k, 'FLOAT' if a.ndim == 1 else 'FLOAT_VECTOR', 'POINT')
            t.data.foreach_set('value' if a.ndim == 1 else 'vector', a.ravel())
    me.update(calc_edges=True); me.validate()
    if smooth: me.shade_smooth()
    for m in (mats if isinstance(mats, (list, tuple)) else [mats] if mats else []): me.materials.append(m)
    if mi is not None: me.polygons.foreach_set('material_index', np.asarray(mi, np.int32))
    o = bpy.data.objects.new(name, me); link(o, coll)
    if subsurf:
        m = o.modifiers.new('sub', 'SUBSURF'); m.levels = subsurf; m.render_levels = subsurf; m.boundary_smooth = 'PRESERVE_CORNERS'
    return o

def update(o, v):
    o.data.vertices.foreach_set('co', np.asarray(v, np.float32).ravel()); o.data.update()

def strands(name, pts, radius, mat=None, attrs=None, coll=None):
    """pts (n, k, 3), radius (n, k). attrs: per-strand floats."""
    n, k, _ = pts.shape; c = bpy.data.hair_curves.new(name); c.add_curves([k] * n)
    c.attributes['position'].data.foreach_set('vector', np.asarray(pts, np.float32).ravel())
    r = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', np.asarray(radius, np.float32).ravel())
    for a, x in (attrs or {}).items():
        t = c.attributes.new(a, 'FLOAT', 'CURVE'); t.data.foreach_set('value', np.asarray(x, np.float32))
    if mat: c.materials.append(mat)
    return link(bpy.data.objects.new(name, c), coll)

def update_strands(o, pts):
    o.data.attributes['position'].data.foreach_set('vector', np.asarray(pts, np.float32).ravel()); o.data.update_tag()

def camera(lens=50, fstop=None, sensor=36.0):
    c = bpy.data.cameras.new('cam'); o = link(bpy.data.objects.new('cam', c)); bpy.context.scene.camera = o
    c.sensor_fit = 'VERTICAL'; c.sensor_height = sensor; c.lens = lens; c.clip_start = .01; c.clip_end = 60000
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop
    return o

def look(o, eye, at, roll=0.0, focus=None):
    e, a = Vector(eye), Vector(at); d = (a - e)
    q = d.to_track_quat('-Z', 'Y').to_matrix().to_4x4()
    o.matrix_world = Matrix.Translation(e) @ q @ Matrix.Rotation(math.radians(roll), 4, 'Z')
    if focus is not None: o.data.dof.focus_distance = focus if np.isscalar(focus) else (Vector(focus) - e).length

def light(kind, name, loc, at=None, power=100, color=(1, 1, 1), size=.5, **k):
    l = bpy.data.lights.new(name, kind); l.energy = power; l.color = color
    if kind == 'AREA': l.size = size
    elif kind == 'SUN': l.angle = size
    else: l.shadow_soft_size = size
    for a, b in k.items(): setattr(l, a, b)
    o = link(bpy.data.objects.new(name, l)); o.location = loc
    if at is not None: o.matrix_world = Matrix.Translation(Vector(loc)) @ (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_matrix().to_4x4()
    return o

class N:
    """Tiny node-graph helper: n = N(mat); a = n('ShaderNodeTexNoise', Scale=4); n.link(a.outputs[0], b.inputs[0])."""
    def __init__(s, tree): s.t = tree
    def __call__(s, typ, _props=None, **inp):
        n = s.t.nodes.new(typ if typ.startswith('Shader') else 'ShaderNode' + typ)
        for k, v in (_props or {}).items(): setattr(n, k, v)
        for k, v in inp.items(): s.set(n, k.replace('_', ' '), v)
        return n
    def set(s, n, k, v):
        i = n.inputs[int(k)] if k.isdigit() else n.inputs[k]
        if hasattr(v, 'is_output') : s.t.links.new(v, i)
        elif hasattr(v, 'outputs'): s.t.links.new(v.outputs[0], i)
        else: i.default_value = (tuple(v) + (1,))[:4] if (i.type == 'RGBA' and len(v) == 3) else v
    def math(s, op, a, b=0.0, c=None):
        n = s.t.nodes.new('ShaderNodeMath'); n.operation = op
        for i, x in enumerate([a, b] + ([c] if c is not None else [])):
            if hasattr(x, 'outputs'): x = x.outputs[0]
            if hasattr(x, 'is_output'): s.t.links.new(x, n.inputs[i])
            else: n.inputs[i].default_value = x
        return n.outputs[0]
    def mix(s, f, a, b, mode='MIX'):
        n = s.t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode; n.clamp_factor = True
        for i, x in ((0, f), (6, a), (7, b)):
            if hasattr(x, 'outputs'): x = x.outputs[0]
            if hasattr(x, 'is_output'): s.t.links.new(x, n.inputs[i])
            else: n.inputs[i].default_value = x if i == 0 else (tuple(x) + (1,))[:4]
        return n.outputs[2]
    def ramp(s, f, stops, interp='LINEAR'):
        n = s.t.nodes.new('ShaderNodeValToRGB'); r = n.color_ramp; r.interpolation = interp
        while len(r.elements) < len(stops): r.elements.new(1)
        for e, (p, c) in zip(r.elements, stops): e.position = p; e.color = (tuple(c) + (1,))[:4] if hasattr(c, '__len__') else (c, c, c, 1)
        s.set(n, 'Fac', f); return n.outputs[0]
    def attr(s, name, out='Fac'): 
        n = s.t.nodes.new('ShaderNodeAttribute'); n.attribute_name = name; return n.outputs[out]
    def image(s, img, uv=None, interp='Linear', colorspace=None, ext='REPEAT'):
        n = s.t.nodes.new('ShaderNodeTexImage'); n.interpolation = interp; n.extension = ext
        n.image = bpy.data.images.load(img, check_existing=True) if isinstance(img, str) else img
        if colorspace: n.image.colorspace_settings.name = colorspace
        if uv is not None: s.set(n, 'Vector', uv)
        return n

def material(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); n = N(t); m.cycles.emission_sampling = 'NONE'
    out = t.nodes.new('ShaderNodeOutputMaterial'); return m, n, out

def output(n, out, bsdf, flat):
    """camera rays see the painted surface; bounced light sees a flat colour (the paint is skipped, not just hidden)."""
    d = n('BsdfDiffuse', Color=tuple(float(x) for x in flat)[:3]); lp = n('LightPath'); mx = n('MixShader'); L = n.t.links; L.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); L.new(d.outputs[0], mx.inputs[1]); L.new(bsdf.outputs[0] if hasattr(bsdf, 'outputs') else bsdf, mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0])

def simple(name, color, rough=.6, spec=.3, **k):
    m, n, out = material(name); b = n('BsdfPrincipled', Base_Color=color, Roughness=rough); b.inputs['Specular IOR Level'].default_value = spec
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    n.t.links.new(b.outputs[0], out.inputs[0]); return m

def world(color=(.05, .05, .06), strength=1.0):
    w = bpy.context.scene.world; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); b = t.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = tuple(color) + (1,); b.inputs[1].default_value = strength
    o = t.nodes.new('ShaderNodeOutputWorld'); t.links.new(b.outputs[0], o.inputs[0]); return N(t), b, o

def quality(w, h, spp=16, bounces=3, denoise=True, threads=0, view='AgX', look='None', exposure=0):
    s = bpy.context.scene; r = s.render; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    c = s.cycles; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = denoise; c.denoiser = 'OPENIMAGEDENOISE'
    c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'ACCURATE'
    try: c.denoising_quality = 'HIGH'
    except Exception: pass
    c.max_bounces = bounces; c.diffuse_bounces = min(bounces, 2); c.glossy_bounces = 2; c.transmission_bounces = 4; c.transparent_max_bounces = 12; c.volume_bounces = 0
    c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.sample_clamp_direct = 20; c.blur_glossy = 1
    r.use_persistent_data = True; r.threads_mode = 'AUTO'; r.film_transparent = False
    c.use_light_tree = False; c.seed = 7; c.use_animated_seed = False
    s.view_settings.view_transform = view
    try: s.view_settings.look = look
    except Exception: pass
    s.view_settings.exposure = exposure

def render(path):
    s = bpy.context.scene; s.render.filepath = path; s.render.image_settings.file_format = 'PNG' if path.endswith('.png') else 'JPEG'
    bpy.ops.render.render(write_still=True)
