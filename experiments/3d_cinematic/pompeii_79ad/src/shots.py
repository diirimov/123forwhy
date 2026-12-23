"""The film, shot by shot. f is the global frame number at 60 fps, t = f / 60."""
import math, numpy as np, bpy, bl, look, props, mathutils
from env import *; from world import *; from person import Person, palm_dir; from anim import *; from human import eul, rot
from eruption import Column, Flakes, Bombs, Surge, Lightning; from fx import Sweat, FireCard; import paint; from paths import ROOT
FPS = 60; END = 900
def sun(name, d, power, col, ang):
    o = bl.light('SUN', name, (0, 0, 9), None, power, col, ang); o.rotation_euler = mathutils.Vector(d).to_track_quat('-Z', 'Y').to_euler(); return o
class Shot:
    spp, bounces = 8, 2; mist = (20, 900)
    def key_camera(s, f0, f1):
        c = s.cam; c.rotation_mode = 'QUATERNION'; last = None
        for f in range(f0 - 1, f1 + 2):
            eye, at, lens, roll, focus = s.camera(f / FPS); c.data.lens = lens; bl.look(c, eye, at, roll, focus); m = c.matrix_world.copy(); q = m.to_quaternion()
            if last and last.dot(q) < 0: q.negate()
            last = q; c.location = m.to_translation(); c.rotation_quaternion = q; [c.keyframe_insert(a, frame=f) for a in ('location', 'rotation_quaternion')]; c.data.keyframe_insert('lens', frame=f); c.data.dof.keyframe_insert('focus_distance', frame=f)
        for idb in (c, c.data):
            act = idb.animation_data.action
            for fc in (act.fcurves if hasattr(act, 'fcurves') else act.layers[0].strips[0].channelbag(idb.animation_data.action_slot).fcurves):
                for k in fc.keyframe_points: k.interpolation = 'LINEAR'
    def exposure(s, t): return 1.
def head_track(act, f0, f1, sig=9.):
    """where the eyes are, frame by frame, smoothed for the camera operator."""
    from scipy.ndimage import gaussian_filter1d as gf; H = act.p.H; h = act.p.h; j = h.ix['head']; m = (H.eyeC['l'] + H.eyeC['r']) / 2; o = []
    for f in range(f0 - 2, f1 + 3): R, P = act.p.bones(act.raw(f)); o.append(P[j] + R[j] @ (m - h.head[j]))
    o = gf(np.array(o), sig, axis=0, mode='nearest'); return lambda t: np.array([np.interp(t * 60, np.arange(f0 - 2, f1 + 3), o[:, k]) for k in range(3)])
def street(erupt):
    S = Street(); arch(S, S.y1 + 3.5); town(S, S.y1 + 14); M = props.layout(S); S.finish(); V, em, hz, top = vesuvius(erupt=erupt); return S, M, em, hz

class Fires:
    """torches, braziers and burning thatch down the street behind him: out of focus they become lights"""
    def __init__(s):
        from props import ico; rg = np.random.default_rng(3); v, f = ico(1., 12, 9, (.8, .8, 1.3)); s.o = []; s.p = [(-1.2, -4.2, 1.9), (1.7, -5.6, 2.3), (-2.9, -7.5, 3.4), (2.9, -9., 3.0), (.3, -10.5, 1.1), (1.1, -8., .6), (-1.9, -10., 1.5), (3.3, -6.6, 4.9), (-3.1, -5.2, 5.2)]
        m, n, out = bl.material('fires'); oi = n('ObjectInfo'); e = n('Emission', Color=(1., .33, .06)); n.set(e, 'Strength', n.math('MULTIPLY', n('SeparateColor', Color=oi.outputs['Color']).outputs[0], 9.)); n.t.links.new(e.outputs[0], out.inputs[0])
        for i, p in enumerate(s.p): o = bl.mesh(f'fire{i}', v * rg.uniform(.07, .16), f, mats=m); o.location = p; o.visible_shadow = False; s.o.append(o)
    def set(s, t):
        for i, o in enumerate(s.o): k = .75 + .35 * wob(t, 60 + i, 3.5); o.color = (max(k, .1), 0, 0, 1); o.scale = (.9 + .2 * wob(t, 80 + i, 4), 1, .8 + .5 * k)
class Eruption(Shot):
    """0.00-4.50: the face, the pull-away, the street, the mountain."""
    f0, f1 = 0, 269; tag = 'erupt'; spp = 8; mist = (4, 160)
    H0 = np.array([.25, 1.15])
    def build(s, only=None):
        s.S, s.M, em, hz = street(True); em.inputs[0].default_value = (.20, .085, .045, 1); hz.outputs[0].default_value = .55
        s.w = sky('eruption', .8, (.42, .25, .24), .62); s.key = sun('key', (.16, -.80, -.36), 1.9, (1, .44, .17), .07); s.fill = sun('fill', (-.25, .80, -.34), .42, (1, .52, .32), .25); s.vent = [bl.light('POINT', 'v1', (0, VD - 420, 1200), None, 1.3e8, (1, .30, .07), 90), bl.light('POINT', 'v2', (0, VD - 900, 430), None, 3.2e7, (1, .30, .08), 90), bl.light('POINT', 'v3', (-900, VD - 1500, 2600), None, 1.6e8, (.55, .60, 1.), 200)]
        s.col = Column(); s.col.heat = 2.6; s.bombs = Bombs(); s.ash = Flakes(1500, (.0030, .0095), (.58, .52, .48)); s.ember = Flakes(170, (.0018, .005), glow=11, seed=4, name='ember'); s.near = Flakes(90, (.0010, .0030), (.62, .55, .50), seed=9, name='near'); s.nemb = Flakes(26, (.0007, .0018), glow=9, seed=12, name='nemb')
        s.cam = bl.camera(62, 2.2); L = look.HERO; h = s.hero = Person(L, level=2, fine=2, build=False); h.make(1, sss=.10); H = h.H; s.sweat = Sweat(H); s.card = FireCard(); H.nGlow.outputs[0].default_value = .42; s.fires = Fires()
        c = clip(h.h, '79_73'); 
        def fn(t):
            tau = key(t, (-1, .70), (0, 1.02), (2.3, 1.45), (4.6, 3.75)); R, p = c.world(float(tau)); fc = np.radians(key(t, (-1, 122), (2.3, 128), (4.2, 176), (4.6, 178))); y = yawm(fc - head_of(R['root'])); return dict(RW=R, root=np.array([0, 0, p[2]]), yaw=y, at=np.array([s.H0[0], s.H0[1], 0]))
        def face(p, t):
            br = s.breath(t); p = lean(p, x=2.0 * br - 3 * sm(2.4, 3.2, t)); d = np.array([.10 + .02 * wob(t, 3, .9), 1., key(t, (0, .10), (.35, .06), (1.6, .17), (3.2, .30)) + .012 * wob(t, 4, 6.5)]); p = aim_head(p, d, 1., roll=np.radians(3.5 + 1.2 * wob(t, 5, .7)) )
            for sd in 'LR': M = p['RW']['root'] @ rot((0, 1, 0), (-1 if sd == 'L' else 1) * .05 * br) @ p['RW']['root'].T; [p['RW'].__setitem__(k, M @ p['RW'][k]) for k in (f'clavicle.{sd}', f'shoulder01.{sd}')]
            return p
        s.act = Actor(h, fn, s.expr, s.gaze, (.55, .5), [face], wind=lambda f, x: np.array([.3 * np.sin(f / 9.), -2.2 * sm(130, 170, f) - .3 + .5 * np.sin(f / 7.), .2]), pupil=s.pupil, hair=lambda t: dict(wind=np.array([.002 * np.sin(t * 9), -.004 - .016 * sm(2.2, 2.9, t), .003]), sway=.0006)); s.act.prepare(s.f0, s.f1, s.tag); s.head = head_track(s.act, s.f0, s.f1)
        # the crowd: running for their lives, down the street and past the camera
        s.crowd = []; J = look.CAST; T1 = 4.5
        spec = [('man4', '09_01', 'run', (1.02, -2.9), (.03, -1), 1.0, .1, SCREAM), ('woman1', '16_35', 'run', (1.30, 1.7), (.04, -1), 1.08, .5, FEAR), ('man2', '09_05', 'run', (1.55, 5.0), (-.02, -1), 1.0, .8, SCREAM), ('woman3', '35_22', 'run', (-.85, 2.7), (.06, -1), 1.05, .3, SCREAM), ('boy2', '09_03', 'run', (.55, 5.3), (-.10, -1), 1.05, .6, FEAR), ('man6', '16_45', 'run', (.05, 7.6), (.22, -1), 1.05, .2, SCREAM), ('clothwoman', '16_36', 'run', (-1.5, 9.4), (.10, -1), 1.05, .7, FEAR), ('man1', '09_09', 'run', (.95, 10.8), (.0, -1), 1.0, .4, SCREAM), ('man3', '35_18', 'run', (-.45, 12.5), (.05, -1), 1.05, .9, FEAR), ('woman2', '16_35', 'run', (1.7, 14.), (-.05, -1), 1.0, .15, FEAR), ('man5', '35_24', 'run', (-1.35, 15.5), (.1, -1), 1.0, .55, SCREAM)]
        for nm, cl, kd, st, tw, rate, ph, ex in spec:
            if only is not None and nm not in only: continue
            P = Person(J[nm], level=1); fn_ = gait(P.h, cl, kd, st, tw, T1, rate, ph); sd = hash(nm) % 97; rg = np.random.default_rng(len(nm) * 7 + ord(nm[-1])); lk = rg.random() < .35
            def md(p, t, lk=lk, ph=ph): 
                if lk: p = aim_head(p, np.array([.35, -1, .10]), .5)
                return lean(p, x=6)
            A = Actor(P, fn_, (lambda t, ex=ex, ph=ph: {**ex, 'mouthOpen': ex['mouthOpen'] * (.85 + .25 * np.sin(t * 7 + ph * 9))}), lambda t: (0, 2), (.5, .5), [md], wind=lambda f, x: np.array([.2, -1.2, 0]), pupil=.3, hair=lambda t: dict(wind=(0, .010, .004), sway=.001)); A.prepare(148, s.f1, s.tag, win=8); s.crowd.append(A)
        for nm, cl, at, fc, t0, ex in (('fruitman', '79_73', (-2.62, 2.1), 150, 3.2, FEAR), ('baker', '22_10', (2.05, 6.35), 170, .8, FEAR)):
            if only is not None and nm not in only: continue
            P = Person(J[nm], level=1); fn_ = stand(P.h, cl, (*at, 0), fc, t0 - 2.5); A = Actor(P, fn_, (lambda t, ex=ex: ex), lambda t: (0, 8), (.5, .5), [lambda p, t: aim_head(p, np.array([.05, 1, .3]), .85)]); A.prepare(148, s.f1, s.tag); s.crowd.append(A)
        s.surge = Surge(s.col); s.sg = bl.light('POINT', 'surgeglow', (0, 40, 5), None, 0, (1, .40, .13), 1.2); s.bolt = Lightning((2.72, 3.18, 3.62, 4.02))
        s.key_camera(s.f0, s.f1)
    def breath(s, t):                                                             # gets shorter and catches
        ph = 2 * np.pi * (1.15 * t + .22 * t ** 2); return np.sin(ph) + .35 * np.sin(2 * ph + .8) - .5 * blink(t, (1.32, 2.12), .3)
    def expr(s, t):
        j = .02 * wob(t, 11, 9.) ; e = dict(wide=key(t, (0, 1.0), (.22, 1.2), (.34, .3), (.55, 1.9), (1.5, 2.5), (2.5, 2.9), (4.5, 2.6)), browIn=key(t, (0, 1.2), (.5, 2.0), (2.5, 2.9)), browUp=key(t, (0, .3), (.5, .7), (2.5, 1.25)), browOut=key(t, (0, .1), (2.5, -.5)), mouthOpen=key(t, (0, .10), (.4, .14), (1.2, .30), (2.4, .74), (3.2, .86), (4.5, .70)) + j + .035 * s.breath(t), depRetr=key(t, (0, .10), (1.2, .26), (2.5, .30)) + .04 * wob(t, 12, 8), depress=key(t, (0, .1), (2.5, .22)), retract=key(t, (0, .1), (2.5, .28)), flare=.8 + .55 * s.breath(t), platysma=key(t, (0, .2), (2.5, .9)), worry=key(t, (0, .55), (.6, .9), (2.5, 1.)), wet=1., slit=.5 * blink(t, (.31,), .22), noseDep=.25)
        b = blink(t, (.315,), .20) * .55 + blink(t, (3.55,), .16); e['closeL'] = b; e['closeR'] = b * .94; e['browDn'] = .8 * blink(t, (.33,), .3); return e
    def gaze(s, t): return (key(t, (0, -9), (.2, -8), (.34, -2), (1.0, -1), (1.1, 2.5), (2.5, 1)) + .6 * wob(t, 21, 3.), key(t, (0, 1), (.34, 2.5), (1.2, 3.5), (2.5, 5)) + .5 * wob(t, 22, 3.4))
    def pupil(s, t): return float(key(t, (0, .60), (.24, .60), (.42, .24), (.6, .29), (.9, .255), (2.5, .28))) + .010 * wob(t, 23, 2.2)
    def flick(s, t): return 1 + .13 * wob(t, 31, 4.2) + .07 * wob(t, 32, 9.)
    def blast(s, t): return key(t, (0, .42), (.22, .45), (.29, 2.6), (.5, 1.25), (1.2, 1.0), (2.45, 1.0), (2.62, 1.9), (3.1, 1.15), (4.5, 1.0))
    def camera(s, t):
        C = s.head(t); u = sm(2.42, 3.80, t); u = u ** .86; a = np.radians(key(t, (0, 17), (2.44, 14)) + 160 * u ** 1.05); r = key(t, (0, .455), (2.44, .400)) + (2.65) * sm(0, 1, u) ** 1.5 + .35 * np.sin(np.pi * u); shake = sm(2.45, 2.7, t) * (1 - .45 * sm(2.9, 4.4, t)); hh = .0022 * np.array([wob(t, 41, .8), wob(t, 42, .7), wob(t, 43, .9)]) + shake * .018 * np.array([wob(t, 44, 5.5), wob(t, 45, 6.1), wob(t, 46, 5.)])
        eye = C + np.array([-np.sin(a) * r, np.cos(a) * r, key(u, (0, -.045), (.4, .10), (1, -.42))]) + hh; at = C + np.array([-.012, 0, key(t, (0, -.014), (2.4, -.024))]); far = np.array([.02, 40., 13.8]); w = sm(.42, 1., u); d0 = (at - eye) / np.linalg.norm(at - eye); d1 = (far - eye) / np.linalg.norm(far - eye); lens = float(key(u, (0, 60), (.35, 34), (1, 23.5))); xs = key(u, (0, .42), (.25, .47), (.55, .60), (.8, .645), (1, .62)); off = np.arctan((xs - .5) * 36 * 9 / 16 / lens)
        ya = np.arctan2(C[0] - eye[0], C[1] - eye[1]) - off; pi_ = np.arcsin(d0[2]) * (1 - w) + np.arcsin(d1[2]) * w; d = np.array([np.sin(ya) * np.cos(pi_), np.cos(ya) * np.cos(pi_), np.sin(pi_)]); at = eye + d * 3 + hh * .6
        return eye, at, lens, 1.5 * wob(t, 47, .5) - 7 * np.sin(np.pi * u) * (u < 1), float(np.linalg.norm(eye - C) - .030 * (1 - u) + 1.5 * w)
    def frame(s, f):
        t = f / 60; b = s.blast(t) * s.flick(t); s.act.set(f); s.sweat.set(t); C = s.act.p.H.TH + s.act.p.H.RH @ ((s.act.p.H.eyeC['l'] + s.act.p.H.eyeC['r']) / 2)
        wide = sm(2.44, 2.95, t)
        if not hasattr(s, 'L'):
            s.L = [bl.light('AREA', 'fire', (0, 0, 0), (0, 1, 0), 1, (1, .47, .17), .26), bl.light('AREA', 'fire2', (0, 0, 0), (0, 1, 0), 1, (1, .52, .20), .55), bl.light('AREA', 'cool', (0, 0, 0), (0, 1, 0), 1, (.42, .36, .95), .45), bl.light('AREA', 'rim', (0, 0, 0), (0, 1, 0), 1, (1, .46, .16), .25)]
        for o, d, p in zip(s.L, ((-.44, .16, -.24), (.10, .75, .10), (.50, .22, .26), (-.20, -.46, .30)), (2.1 * b, .22 * b, 1.7, 3.6 * (.6 + .4 * b))): l = C + np.array(d); o.matrix_world = Matrix_look(l, C + np.array([0, 0, -.03])); o.data.energy = p * (1 - .55 * wide)
        s.card.o.location = tuple(C + np.array([0., 1.25, .15])); s.card.set(t, .55 + .45 * min(b, 1.8)); s.key.data.energy = 1.9 * b * (.55 + .45 * wide); s.fill.data.energy = .42 * (.3 + .7 * wide); [setattr(l.data, 'energy', e * b) for l, e in zip(s.vent[:2], (1.3e8, 3.2e7))]
        s.fires.set(t)
        gate = .15 + .85 * sm(2.3, 2.9, t); s.S.animate(t, .25 + 1.0 * gate); s.M.animate(t, .3 + 1.0 * gate); chaos(s.M, t - 2.35); s.col.set(t + 6, rise=.075, grow=1.5); fl = s.bolt.set(t); s.col.fl.outputs[0].default_value = .16 * fl; s.vent[2].data.energy = 1.6e8 * (1 + 3.5 * fl); fy = float(key(t, (3.82, 60), (4.12, 34), (4.35, 10.5), (4.50, -3.4))); s.surge.set(t, None if t < 3.82 else fy); s.sg.location = (-1.6, fy - 7.5, 6.5); s.sg.data.energy = 0 if t < 3.82 else 5200 * (1 + .25 * wob(t, 55, 6));  s.bombs.set(t - 1.2)
        e, at, *_ = s.camera(t); e = np.array(e); fw = np.array(at) - e; fw /= np.linalg.norm(fw); m = e + fw * 2.6; s.ash.set(t, m - 2.7, m + 2.7, (.35, -1.2, -.75), .10); s.ember.set(t, m - 2.7, m + 2.7, (.2, -.9, .25), .25)
        q = C * .55 + e * .45; s.near.set(t, q - [.24, .22, .26], q + [.24, .22, .26], (.10, -.10, -.16), .012); s.nemb.set(t, q - [.25, .2, .3], q + [.25, .2, .3], (.08, -.05, .14), .03); s.near.o.hide_render = s.nemb.o.hide_render = t > 2.6; s.ash.o.hide_render = t < 2.46
        for A in s.crowd:
            A.show(f >= 148)
            if f >= 148: A.set(f)
        bpy.context.scene.camera.data.dof.aperture_fstop = float(key(t, (0, 7.5), (2.44, 7.5), (3.0, 6.0), (4.5, 8.0)))
def Matrix_look(l, at): return mathutils.Matrix.Translation(mathutils.Vector(l)) @ (mathutils.Vector(at) - mathutils.Vector(l)).to_track_quat('-Z', 'Y').to_matrix().to_4x4()
def chaos(M, t):
    """everything loose shakes, slides off and falls."""
    for i, T in enumerate(M.things):
        r = np.random.default_rng(i + 5); 
        if t <= 0: T.set(T.loc, T.rot); continue
        sh = min(1, t * 6) * .006 * np.array([np.sin(t * 61 + i), np.cos(t * 53 + i * 2), abs(np.sin(t * 47 + i * 3))]); d = r.uniform(.05, 1.4) if T.kind not in ('basket', 'amph') else r.uniform(.4, 2.5); go = r.random() < {'apple': .75, 'pomeg': .75, 'pear': .7, 'fig': .6, 'loaf': .55, 'jug': .7, 'cup': 1, 'bowl': .8, 'basket': .0, 'amph': .55}.get(T.kind, 0)
        if not go or t < d: T.set(T.loc + sh, T.rot + sh * 2); continue
        u = t - d; sx = -np.sign(T.loc[0]) or 1; fl = .035 if T.kind in ('apple', 'pomeg', 'pear', 'fig') else .06
        if T.kind == 'amph': a = min(1.45, 2.6 * u ** 2); T.set(T.loc + [sx * .10 * a, 0, .06 * a], T.rot + [0, sx * a, 0]); continue
        v = np.array([sx * r.uniform(.5, 1.5), r.uniform(-.7, .4), r.uniform(.1, 1.0)]); z0 = T.loc[2] - fl; g = 9.8; tt = (v[2] + np.sqrt(v[2] ** 2 + 2 * g * max(z0, 0))) / g
        if u < tt: p = T.loc + v * u + np.array([0, 0, -.5 * g * u * u])
        else:
            w = u - tt; vz = .38 * (g * tt - v[2]); tb = 2 * vz / g; h = 0
            if w < tb: h = vz * w - .5 * g * w * w
            elif w < tb * 1.45: w2 = w - tb; h = .4 * vz * w2 - .5 * g * w2 * w2
            p = T.loc + np.array([v[0], v[1], 0]) * (tt + (1 - np.exp(-w * 1.6)) / 1.6 * .7); p[2] = fl + max(h, 0)
        T.set(p, T.rot + np.array([v[1], -v[0], .3]) * u * (9 if fl < .05 else 4) * (1 if u < tt + 1 else 1))

class Title(Shot):
    """4.50-6.00: the wall of ash has hit. Silence. The ash hangs, then falls upwards, and the light turns from ember to morning."""
    f0, f1 = 270, 359; tag = 'title'; spp = 12; bounces = 2
    def build(s, only=None):
        bl.world((.012, .009, .012), 1.); s.cam = bl.camera(50, 2.4); f = bpy.data.fonts.load(f'{ROOT}/assets/Cinzel-Bold.ttf'); s.t = []
        m, n, out = bl.material('stone'); r = n('TexCoord').outputs['Object']; a, b_, h = paint.sample(n, r, 1.3); g = n('NewGeometry'); c = n.mix(n.ramp(a, [(.15, 0), (.85, 1)]), (.52, .47, .40), (.86, .80, .70)); c = n.mix(n.ramp(b_, [(.05, .7), (.35, 0)]), c, (.16, .13, .11)); b = n('BsdfPrincipled', Base_Color=c, Roughness=.7); n.set(b, 'Normal', n('Bump', Height=h, Strength=.5, Distance=.01)); n.t.links.new(b.outputs[0], out.inputs[0])
        for txt, z, sz in (('6 HOURS', .235, .50), ('EARLIER', -.02, .50)):
            c = bpy.data.curves.new(txt, 'FONT'); c.body = txt; c.font = f; c.size = sz; c.extrude = .035; c.bevel_depth = .006; c.bevel_resolution = 2; c.align_x = 'CENTER'; c.space_character = 1.06; o = bl.link(bpy.data.objects.new(txt, c)); o.rotation_euler = (math.pi / 2, 0, 0); c.materials.append(m); bpy.context.view_layer.update(); w = o.dimensions.x; k = (1.10 if txt[0] == '6' else 1.02) / w; o.scale = (k, k, k); o.location = (0, 0, z - .16); s.t.append(o)
        s.bg = Column(n=60, seed=31); rg = np.random.default_rng(5); s.bp = np.stack([rg.uniform(-2.2, 2.2, 60), rg.uniform(1.9, 4.2, 60), rg.uniform(-2.6, 2.6, 60)], 1); s.bk = rg.uniform(.45, .95, 60); s.bg.hz.inputs[0].default_value = 0.
        s.ash = Flakes(2200, (.0030, .0115), (.80, .74, .68), seed=21, name='tash'); s.em = Flakes(120, (.0015, .004), glow=7, seed=22, name='tem'); s.near = Flakes(60, (.002, .006), (.7, .64, .58), seed=23, name='tnear')
        s.b1 = bl.light('POINT', 'bge', (-1.4, .15, -1.75), None, 60, (1, .26, .07), .3); s.b2 = bl.light('POINT', 'bgd', (1.55, .10, 2.0), None, 60, (1, .74, .44), .3)
        s.k1 = bl.light('AREA', 'ember', (-1.6, -1.3, -1.0), (0, 0, 0), 60, (1, .26, .07), .7); s.k2 = bl.light('AREA', 'dawn', (1.5, -1.5, 1.7), (0, 0, 0), 60, (1, .80, .52), .5); s.k3 = bl.light('AREA', 'back', (.3, 1.6, 1.3), (0, 0, 0), 60, (1, .70, .42), .9); s.key_camera(s.f0, s.f1)
    def camera(s, t): u = t - 4.5; return (.03 * np.sin(u), -3.25 + .20 * u, .02), (0, 0, -.02), 50., 0., 3.22 - .20 * u
    def frame(s, f):
        t = f / 60; u = t - 4.5; w = .52; T = (u if u < .30 else .30 + (u - .30) * 0) ; fall = 1.6 * np.exp(-u * 3.2); ph = lambda v: v * (1 - np.exp(-u * 3.2)) / 3.2; y = -ph(4.2) + .55 * sm(.55, 1.5, u) * (u - .55) * 1.4          # falls, hangs, rises
        s.ash.set(1., (-1.3, -2.6, -2.2 + 0), (1.3, 1.4, 2.2), (0, 0, y), .05); s.em.set(1., (-1.2, -2.2, -2.), (1.2, 1.0, 2.), (.1 * y, 0, y * 1.2), .06); s.near.set(1., (-.5, -2.9, -.9), (.5, -2.3, .9), (0, 0, y * .5), .03)
        from mathutils import Matrix, Vector, Quaternion
        for i, o in enumerate(s.bg.o): o.hide_render = False; o.color = (0, 0, 0, 1); q = Quaternion(Vector((1, .3 * np.sin(i), 0)).normalized(), .35 * y + .10 * t) @ s.bg.q[i]; o.matrix_world = Matrix.LocRotScale(Vector(s.bp[i] + [0, 0, .22 * y]), q, Vector((s.bk[i],) * 3))
        on = sm(.03, .40, u); d = sm(.55, 1.45, u); s.b1.data.energy = 170 * (1 - .75 * d) * (.5 + .5 * on) * (1 + .15 * wob(t, 5, 3)); s.b2.data.energy = 14 + 420 * d ** 1.4; s.k1.data.energy = 34 * on * (1 - .85 * d) * (1 + .1 * wob(t, 3, 4)); s.k2.data.energy = 70 * d; s.k3.data.energy = 26 * on * (1 - d) + 90 * d; s.k2.location.x = 2.4 - 1.5 * d

SUND = (-.38, .62, -.72)
class Morning(Shot):
    tag = 'm'; spp = 8; bounces = 2; focus = None
    def base(s):
        s.S, s.M, s.em, s.hz = street(False); s.em.inputs[0].default_value = (.62, .70, .80, 1); s.hz.outputs[0].default_value = .34; s.w = sky('morning', 1.0, (.56, .67, .90), .80); s.sun = sun('sun', SUND, 5.2, (1, .80, .55), .011); s.cam = bl.camera(40, 5.6); s.dust = Flakes(260, (.0006, .0016), (.95, .85, .65), seed=31, name='motes'); s.people = []; s.S.animate(0, .16); s.M.animate(0, .12)
        [T.set(T.loc, T.rot) for T in s.M.things]
    def cast(s, L, fn, expr=None, gaze=None, mods=(), fingers=(.35, .35), level=1, fine=1, prep=True, hair=None, sss=0., pupil=.36, win=12):
        P = Person(L, level=level, fine=fine, build=False); P.make(1, sss=sss); A = Actor(P, fn, expr, gaze, fingers, list(mods), hair=hair or (lambda t: dict(wind=(.0012 * np.sin(t * 2.1), .001, 0), sway=.0005)), pupil=pupil); prep and A.prepare(s.f0, s.f1, s.tag, win=win); s.people.append(A); return A
    def common(s, f, wind=.16):
        t = f / 60; s.S.animate(t, wind); s.M.animate(t, wind * .8); [A.set(f) for A in s.people]; e, at, *_ = s.camera(t); e = np.array(e); d = np.array(at) - e; d /= np.linalg.norm(d); m = e + d * 1.6; s.dust.set(t, m - 1.5, m + 1.5, (.05, .03, -.02), .10)
def ex(base, t, seed, k=1.): return {a: v * k * (1 + .10 * wob(t, seed + i, .8)) for i, (a, v) in enumerate(base.items())}
TALK = dict(smile=.45, slit=.12)
def talk(t, seed): return dict(smile=.45, slit=.10, browUp=.2 + .25 * wob(t, seed, 1.1), mouthOpen=max(0, .12 + .16 * wob(t, seed + 5, 3.6)), closeL=blink(t, (seed % 3 + 6.4, 7.9 + seed % 2, 9.6)), closeR=blink(t, (seed % 3 + 6.4, 7.9 + seed % 2, 9.6)))

class Walk(Morning):
    """6.00-8.30: the market street, the brothers coming towards us, the mountain asleep behind them."""
    f0, f1 = 360, 497; tag = 'walk'
    def build(s, only=None):
        s.base(); C = look.CAST; ok = lambda n: only is None or n in only
        L = look.HERO; s.hero = P = Person(L, level=2, fine=2, build=False); P.make(1); g = gait(P.h, '35_01', 'walk', (.33, 3.1), (-.02, -1), 6., 1., .15); v = g.speed; bro = Person(look.BROTHER, level=2, fine=2, build=False); bro.make(1); g0 = gait(bro.h, '07_01', 'walk', (0, 0), (0, -1), 6., 1.); g2 = gait(bro.h, '07_01', 'walk', (-.17, 3.0), (-.02, -1), 6., v / g0.speed, .55); s.v = v
        bh = bro.h.head[bro.h.ix['upperarm01.L']]
        def m1(p, t):
            p = lean(p, x=1.5, z=-4, y=2.5); q = key(t, (6, .85), (6.9, .95), (7.6, .35), (8.3, .75)); p = aim_head(p, np.array([-.50 * q - .02, -.86, -.34 * q]), .92, np.radians(-4 * q)); sh = bro_sh(t); return reach(P.h, p, 'R', sh, 1., (.7, .5, -.6), hand=look_hand(P.h, 'R', (-.80, .10, -.35), (-.25, 0, -1)))
        def bro_sh(t): q = g2(t); return np.array([q['at'][0] + (q['yaw'] @ q['root'])[0] + .135, q['at'][1] + (q['yaw'] @ q['root'])[1] + .03, bh[2] + .105 + (q['root'][2] - s.r2)])
        s.r2 = np.mean([g2(6 + i * .1)['root'][2] for i in range(24)])
        def m2(p, t): q = key(t, (6, .9), (7.0, .7), (7.35, .1), (8.3, .85)); return aim_head(p, np.array([.55 * q, -.84, .42 * q + .03]), .92, np.radians(5 * q))
        A = Actor(P, g, lambda t: {**ex(SMILE, t, 3, 1.25), 'mouthOpen': max(0, .10 + .16 * wob(t, 9, 3.2)) * sm(6.0, 6.4, t), 'closeL': blink(t, (6.7, 8.0)), 'closeR': blink(t, (6.7, 8.0))}, lambda t: (-9 * key(t, (6, .9), (7.6, .2), (8.3, .8)), -5), (.35, .14), [m1], hair=lambda t: dict(wind=(.001 * np.sin(t * 2), .0025, 0), sway=.0006)); A.prepare(s.f0, s.f1, s.tag)
        B = Actor(bro, g2, lambda t: {**ex(SMILE_BOY, t, 13, 1.35), 'mouthOpen': .12 + .10 * wob(t, 19, 2.4), 'closeL': blink(t, (6.45, 7.7)), 'closeR': blink(t, (6.45, 7.7))}, lambda t: (9 * key(t, (6, .9), (7.35, .0), (8.3, .8)), 5), (.35, .4), [m2], hair=lambda t: dict(wind=(.001 * np.sin(t * 2.4), .003, 0), sway=.0008)); B.prepare(s.f0, s.f1, s.tag); s.people += [A, B]; s.track = lambda t: g(t)['at'][1] + (g(t)['yaw'] @ g(t)['root'])[1]
        if ok('fruitman'): H_ = Person(C['fruitman'], level=1, build=False); H_.make(1); s.add(H_, stand(H_.h, '18_08', (-1.30, 3.55, 0), 22, 3., .7), lambda t: talk(t, 4), [lambda p, t: aim_head(p, np.array([.55, -.85 + .2 * wob(t, 8, .4), -.12]), .85)], tray='apple')
        if ok('baker'): H_ = Person(C['baker'], level=1, build=False); H_.make(1); s.add(H_, stand(H_.h, '19_08', (1.22, 4.55, 0), -24, 6., .7), lambda t: talk(t, 7), [lambda p, t: aim_head(p, np.array([-.45 + .3 * wob(t, 9, .3), -.9, -.10]), .85)], tray='loaf')
        if ok('clothwoman'): H_ = Person(C['clothwoman'], level=1, build=False); H_.make(1); s.add(H_, stand(H_.h, '18_08', (1.15, 8.4, 0), 20, 9.), lambda t: talk(t, 5))
        if ok('man3'): H_ = Person(C['man3'], level=1, build=False); H_.make(1); s.add(H_, stand(H_.h, '19_08', (-.95, 7.0, 0), 95, 2.), lambda t: talk(t, 6))
        if ok('man4'): H_ = Person(C['man4'], level=1, build=False); H_.make(1); s.add(H_, stand(H_.h, '18_08', (-.10, 7.35, 0), -70, 12.), lambda t: talk(t, 8))
        if ok('woman1'): H_ = Person(C['woman1'], level=1, build=False); H_.make(1); s.add(H_, gait(H_.h, '07_04', 'walk', (1.30, 1.2), (.02, 1), 6., .9, .4), lambda t: talk(t, 9), carry=True)
        if ok('woman3'): H_ = Person(C['woman3'], level=1, build=False); H_.make(1); s.add(H_, gait(H_.h, '08_04', 'walk', (.95, 12.2), (-.04, -1), 6., 1., .1), lambda t: talk(t, 10), jar=True)
        if ok('man1'): H_ = Person(C['man1'], level=1, build=False); H_.make(1); s.add(H_, gait(H_.h, '07_06', 'walk', (-.9, 11.), (.02, 1), 6., 1., .7), lambda t: talk(t, 11))
        if ok('boy2'): H_ = Person(C['boy2'], level=1, build=False); H_.make(1); s.add(H_, gait(H_.h, '09_03', 'run', (-.80, .15), (.01, 1), 7.2, .92, .2), lambda t: ex(SMILE, t, 40, 1.2), win=8)
        if ok('girl'): H_ = Person(C['girl'], level=1, build=False); H_.make(1); s.add(H_, gait(H_.h, '16_35', 'run', (-.62, -1.15), (-.02, 1), 7.2, .95, .6), lambda t: ex(SMILE, t, 50, 1.2), win=8)
        from creatures import Birds; s.birds = Birds(9, (.07, .07, .09), .17, seed=1); s.key_camera(s.f0, s.f1)
    def add(s, H_, fn, expr, mods=(), carry=False, jar=False, win=12, tray=None):
        mods = list(mods)
        if tray:
            if not hasattr(s, 'trays'): s.trays = []
            q0 = fn(6.5); F = q0['yaw'] @ q0['RW']['root'] @ np.array([0, -1., 0]); F[2] = 0; F /= np.linalg.norm(F); Sd = np.array([-F[1], F[0], 0]); zc = H_.hgt * .585
            cen = lambda t: (lambda q: q['at'] + q['yaw'] @ (q['root'] * [1, 1, 0]) + F * .37 + np.array([0, 0, zc + .008 * np.sin(t * 2.1)]))(fn(t)); T = [(s.M.put('basket', (0, 0, 0), (0, 0, 0), .92), np.zeros(3), 0.)]; rg = np.random.default_rng(len(tray))
            if tray == 'apple': T += [(s.M.put('apple', (0, 0, 0), (0, 0, 0), 1.05), np.array([.075 * a + (b % 2) * .037, .066 * b, .125 + (.052 if abs(a) + abs(b) < 2 else 0)]), rg.uniform(0, 6)) for a in (-1, 0, 1) for b in (-1, 0, 1)] + [(s.M.put('pomeg', (0, 0, 0), (0, 0, 0), .9), np.array([.02, .01, .225]), 1.)]
            else: T += [(s.M.put('loaf', (0, 0, 0), (0, 0, 0), .92), np.array([a, b, z]), i) for i, (a, b, z) in enumerate(((-.07, -.06, .10), (.09, .03, .11), (-.03, .10, .14), (.01, -.02, .19)))]
            s.trays.append((cen, T)); mods += [lambda p, t: reach(H_.h, p, 'L', cen(t) + Sd * .215 * sgn + np.array([0, 0, .055]), 1., (.7, .5, -.7), hand=look_hand(H_.h, 'L', F + np.array([0, 0, -.2]), -Sd * sgn)), lambda p, t: reach(H_.h, p, 'R', cen(t) - Sd * .215 * sgn + np.array([0, 0, .055]), 1., (.7, .5, -.7), hand=look_hand(H_.h, 'R', F + np.array([0, 0, -.2]), Sd * sgn))]; sgn = 1.
        if jar:
            T = s.M.put('jug', (0, 0, 0), (0, 0, 0), .42); s.jar = (H_, T); mods.append(lambda p, t: reach(H_.h, p, 'R', p['at'] + p['yaw'] @ (p['root'] * [1, 1, 0]) + np.array([.17, -.02, H_.hgt + .10]), 1., (1., .1, .2)))
        A = Actor(H_, fn, expr, lambda t: (0, 0), (.45, .45), mods); A.prepare(s.f0, s.f1, s.tag, win=win); s.people.append(A)
        if carry:
            T = s.M.put('basket', (0, 0, 0), (0, 0, 0), .85); s.basket = (H_, T)
    def camera(s, t):
        y = s.track(t); u = (t - 6) / 2.3; return (-.10 + .30 * u, y - 3.35 + .35 * u, 1.20 + .12 * u), (.03, y + 1.5, 1.62 + .02 * u), 33., .4 * wob(t, 71, .3), 3.32 - .35 * u
    def frame(s, f):
        t = f / 60; s.common(f)
        if hasattr(s, 'jar'): H_, T = s.jar; H = H_.H; T.set(H.TH + H.RH @ (H.top + [0, 0, .012]), (0, 0, 1))
        for cen, T in getattr(s, 'trays', []):
            for o, d, a in T: o.set(cen(t) + d, (0, 0, a))
        if hasattr(s, 'basket'): H_, T = s.basket; j = H_.h.ix['spine02']; T.set(H_.P[j] + H_.R[j] @ np.array([-.27, -.06, -.02]), (0, 0, 0))
        for i in range(9): a = t * .9 + i * .75; r = 7 + i * 1.1; p = np.array([r * np.sin(a) * .8, 17 + r * np.cos(a), 9.5 + 1.2 * np.sin(a * 1.7 + i)]); d = np.array([np.cos(a) * .8, -np.sin(a), .2 * np.cos(a * 1.7 + i)]); s.birds.set(i, p, d, t, 5.5, .7, .5)

STALL = (-1.95, 1.7)
def two_brothers(s, t_smile=99.):
    """the brothers at the fruit stall, used by two shots so that they stand in exactly the same place."""
class Fruit(Morning):
    """8.30-10.50: the fruit stall. The boy takes an apple; his brother laughs and ruffles his hair."""
    f0, f1 = 498, 629; tag = 'fruit'
    HP, BP = (-1.00, 1.76), (-1.30, 2.17)
    def build(s, only=None):
        s.base(); C = look.CAST; ok = lambda n: only is None or n in only; P = Person(look.HERO, level=2, fine=2, build=False); P.make(1); B = Person(look.BROTHER, level=2, fine=2, build=False); B.make(1); s.P, s.B = P, B
        ap = max((T for T in s.M.things if T.kind == 'apple' and T.tag == 'fruit' and np.hypot(T.loc[0] + 1.68, T.loc[1] - 2.04) < .10), key=lambda T: T.loc[2]); s.apple = ap; a0 = ap.loc.copy(); s.a0 = a0
        f1 = stand(P.h, '18_08', (*s.HP, 0), -88, 14., .6); f2 = stand(B.h, '19_08', (*s.BP, 0), -84, 15., .6); hb = B.hgt
        hand2 = lambda t: key(t, (8.2, (-1.50, 2.02, 1.02)), (8.50, a0 + [.085, .02, .085]), (8.66, a0 + [.080, .02, .050]), (8.78, a0 + [.080, .02, .055]), (9.12, (-1.58, 2.02, 1.10)), (9.55, (-1.56, 1.99, 1.16)), (10.6, (-1.55, 2.0, 1.14)))
        def m2(p, t): p = lean(p, x=key(t, (8.2, 6), (8.62, 13), (9.15, 0), (10.6, -2))); q = key(t, (8.2, 0), (8.72, 0), (9.10, 1), (10.6, 1)); d = np.array([-.72, -.20, -.42]) * (1 - q) + np.array([-.62, -.62, .42]) * q + [0, .05 * wob(t, 82, .8), .07 * blink(t, (9.5, 9.9, 10.25), .25)]; p = aim_head(p, d, .97, np.radians(-9 * q)); return reach(B.h, p, 'L', hand2(t), 1., (.45, .3, -.9), hand=slerp(look_hand(B.h, 'L', (-.75, .0, -.55), (.1, 0, -1)), look_hand(B.h, 'L', (-.25, -.35, .9), (-.45, -.75, .35)), sm(8.80, 9.15, t)))
        crown = B.H.top - (B.H.eyeC['l'] + B.H.eyeC['r']) / 2; s.bh = lambda t: np.array([-1.3, 2.2, 1.2])
        def top(t): w = t - 9.1; return s.bh(t) + np.array([.075 + .018 * np.cos(w * 14), -.085 + .030 * np.sin(w * 14), crown[2] + .030 + .010 * np.sin(w * 28)])
        def m1(p, t): p = lean(p, x=key(t, (8.2, 3), (9.1, 5), (10.6, 4)), z=5, y=3); q = sm(8.65, 9.05, t); d = np.array([-.86, .22, -.30]) * (1 - q) + np.array([-.74, .52, -.26]) * q + [0, .04 * wob(t, 83, .7), .05 * blink(t, (9.4, 9.75, 10.1), .22)]; p = aim_head(p, d, .97, np.radians(8)); w = sm(8.80, 9.14, t); return reach(P.h, p, 'R', key(t, (8.2, (-1.34, 1.93, .97)), (8.62, (-1.33, 1.94, .99)), (8.92, (-1.20, 1.96, 1.36)), (9.14, top(9.14))) * (1 - w) + top(t) * w, 1., (.9, .5, -.3), hand=look_hand(P.h, 'R', (-.30, .85, -.30), (0, -.25, -1)))
        laugh = lambda t, k: max(0, .16 + .16 * np.sin(t * 17 + k)) * sm(9.0, 9.3, t)
        Ab = Actor(B, f2, lambda t: {**ex(SMILE_BOY, t, 62, .65 + .45 * sm(8.8, 9.2, t)), 'mouthOpen': laugh(t, 2.) + .06, 'closeL': blink(t, (8.45, 9.5)), 'closeR': blink(t, (8.45, 9.5))}, lambda t: (key(t, (8.2, 0), (9.1, -5)), key(t, (8.2, -8), (9.1, 5))), (.95, .35), [m2], hair=lambda t: dict(wind=np.array([.006 * np.sin(t * 14), .006 * np.cos(t * 14), -.002]) * sm(9.05, 9.2, t), sway=.0006)); Ab.prepare(s.f0, s.f1, s.tag); s.bh = head_track(Ab, s.f0, s.f1, 5.)
        Ap = Actor(P, f1, lambda t: {**ex(SMILE, t, 61, .80 + .30 * sm(8.8, 9.2, t)), 'mouthOpen': laugh(t, 0), 'closeL': blink(t, (8.65, 10.2)), 'closeR': blink(t, (8.65, 10.2))}, lambda t: (4, -5), (.4, .16), [m1]); Ap.prepare(s.f0, s.f1, s.tag); s.people += [Ap, Ab]
        def add(nm, fn, e, mods=(), fg=(.4, .4)): s.cast(C[nm], fn, e, mods=mods, fingers=fg)
        H = lambda nm: Human_of(C[nm])
        if ok('baker'): add('baker', stand(H('baker'), '19_08', (2.68, 3.9, 0), -110, 7.), lambda t: talk(t, 7))
        if ok('woman1'): add('woman1', stand(H('woman1'), '18_08', (1.22, 3.5, 0), 60, 8.), lambda t: talk(t, 9))
        if ok('man2'): add('man2', gait(H('man2'), '07_01', 'walk', (.95, .5), (-.03, 1), 8.6, 1., .2), lambda t: talk(t, 10))
        if ok('woman2'): add('woman2', gait(H('woman2'), '07_04', 'walk', (1.6, 3.2), (.02, -1), 9.6, 1., .5), lambda t: talk(t, 11))
        if ok('man3'): add('man3', stand(H('man3'), '19_08', (1.9, 1.75, 0), -120, 2.), lambda t: talk(t, 12))
        s.fillL = bl.light('AREA', 'bounce', (-2.7, 1.55, 1.0), (-1.15, 1.95, 1.4), 30, (1, .82, .62), .9); s.fillL.data.energy = 21; s.key_camera(s.f0, s.f1)
    def camera(s, t): u = sm(8.3, 10.6, t); return (-2.62 + .12 * u, 1.86 - .12 * u, 1.45 - .03 * u), (-1.12, 1.995 - .02 * u, 1.345 + .010 * u), 31.5 + 1.5 * u, .5 * wob(t, 72, .3), 1.42
    def frame(s, f):
        t = f / 60; s.common(f); j = s.B.h.ix['finger3-1.L']
        if t < 8.70: s.apple.set(s.a0, s.apple.rot)
        else: R, P = s.B.R, s.B.P; w = s.B.h.ix['wrist.L']; pl = s.B.h; q = P[j] * .8 + P[w] * .2 + R[w] @ (palm_dir(pl, 'L') * .046); g = sm(8.70, 8.80, t); s.apple.set(s.a0 * (1 - g) + q * g, s.apple.rot + np.array([.4, .3, 0]) * g)
    def palm(s, h, w, n): return np.sign((h.head[h.ix['finger3-3.L']] - h.head[h.ix['finger3-1.L']]) @ n) or 1.     # fingers bend towards the palm
def look_hand(h, side, fingers, palm):
    """world rotation that points the hand's fingers one way and turns its palm another."""
    i = h.ix; w = h.head[i[f'wrist.{side}']]; f0 = h.head[i[f'finger3-1.{side}']] - w; f0 /= np.linalg.norm(f0); n0 = palm_dir(h, side); n0 = n0 - f0 * (n0 @ f0); n0 /= np.linalg.norm(n0)
    f1 = np.array(fingers, float); f1 /= np.linalg.norm(f1); n1 = np.array(palm, float); n1 = n1 - f1 * (n1 @ f1); n1 /= np.linalg.norm(n1); return np.stack([f1, n1, np.cross(f1, n1)], 1) @ np.stack([f0, n0, np.cross(f0, n0)], 1).T
_HC = {}
def Human_of(L):
    from human import Human
    if L['name'] not in _HC: _HC[L['name']] = Human(L['shape'])
    return _HC[L['name']]

class Cup(Morning):
    """10.50-11.90: a cup of water on the stall begins to tremble."""
    f0, f1 = 630, 713; tag = 'cup'; spp = 12
    def build(s, only=None):
        s.base(); T = s.M.cup; s.c = T.loc.copy(); k = T.k; n, m = 90, 46; an = np.linspace(0, 2 * np.pi, n, endpoint=False); rr = np.linspace(0.002, .0425 * k, m); R, A = np.meshgrid(rr, an, indexing='ij'); s.wR, s.wA = R, A; q = np.arange(n * m).reshape(m, n); f = np.stack([q[:-1], q[1:], np.roll(q[1:], -1, 1), np.roll(q[:-1], -1, 1)], -1).reshape(-1, 4)
        mt, N, out = bl.material('water'); g = N('BsdfGlossy', Color=(1, 1, 1), Roughness=.02); tr = N('BsdfTransparent', Color=(.55, .50, .46)); mx = N('MixShader'); lw = N('Fresnel', IOR=1.33); N.t.links.new(N.math('ADD', N.math('MULTIPLY', lw.outputs[0], 1.5), .04), mx.inputs[0]); N.t.links.new(tr.outputs[0], mx.inputs[1]); N.t.links.new(g.outputs[0], mx.inputs[2]); N.t.links.new(mx.outputs[0], out.inputs[0]); s.wz = .0575 * k; s.water = bl.mesh('water', np.stack([R * np.cos(A), R * np.sin(A), 0 * R], -1).reshape(-1, 3), f, mats=mt); s.water.visible_shadow = False
        s.fall = Flakes(70, (.0004, .0011), (.80, .68, .50), seed=41, name='crumb'); s.near = [T for T in s.M.things if np.linalg.norm(T.loc[:2] - s.c[:2]) < 1.3]
        C = look.CAST
        if only is None or 'woman1' in only: s.cast(C['woman1'], gait(Human_of(C['woman1']), '07_01', 'walk', (.25, 2.3), (-.02, 1), 10.5, 1., .2), lambda t: talk(t, 5)); s.cast(C['man2'], gait(Human_of(C['man2']), '07_06', 'walk', (.9, 5.8), (.02, -1), 10.5, 1., .6), lambda t: talk(t, 5))
        bl.light('AREA', 'cupfill', tuple(s.c + [-.25, -.9, .75]), tuple(s.c), 7, (1, .84, .64), .5); bl.light('AREA', 'cupback', tuple(s.c + [-.7, 1.3, 1.0]), tuple(s.c + [-.3, .5, 0]), 16, (1, .82, .60), .8); m, n, out = bl.material('card'); e = n('Emission', Color=(1., .90, .74)); e.inputs[1].default_value = 1.5; n.t.links.new(e.outputs[0], out.inputs[0]); q = s.c; cd = bl.mesh('card', [q + [-.9, .75, .35], q + [.7, .75, .35], q + [.7, .95, 1.1], q + [-.9, .95, 1.1]], np.array([[0, 1, 2, 3]]), mats=m)
        for a in ('visible_camera', 'visible_diffuse', 'visible_shadow', 'visible_transmission'): setattr(cd, a, False)
        s.cam.data.dof.aperture_fstop = 11.; s.key_camera(s.f0, s.f1)
    def amp(s, t): return .04 * sm(10.72, 10.85, t) * np.exp(-max(0, t - 10.85) * 3) * 3 + .16 * sm(10.95, 11.25, t) + .84 * sm(11.2, 11.8, t)
    def camera(s, t): u = sm(10.4, 12.0, t); c = s.c; a = s.amp(t); sh = .0010 * a * np.array([wob(t, 91, 13), wob(t, 92, 15), wob(t, 93, 14)]); return c + np.array([.20 - .02 * u, -.36 + .06 * u, .285 - .015 * u]) + sh, c + np.array([-.020, .030, .058]) + sh * .5, 56., -1.5, .42 - .05 * u
    def frame(s, f):
        t = f / 60; s.common(f); a = s.amp(t); T = s.M.cup; j = .0011 * a * np.array([np.sin(t * 173), np.cos(t * 151), .8 * abs(np.sin(t * 163))]); w = .010 * a * np.array([np.sin(t * 131), np.cos(t * 119), 0]); drift = np.array([.006, -.004, 0]) * sm(11.2, 11.9, t); T.set(s.c + j + drift, T.rot + w + [0, 0, .10 * sm(11.2, 11.9, t)])
        for i, q in enumerate(s.near):
            if q is T: continue
            k = {'fig': .0016, 'apple': .0009, 'pear': .0009, 'pomeg': .0009, 'jug': .0009, 'bowl': .0008, 'loaf': .0005}.get(q.kind, .0004) * a; q.set(q.loc + k * np.array([np.sin(t * 149 + i), np.cos(t * 137 + 2 * i), abs(np.sin(t * 143 + 3 * i))]), q.rot + k * 9 * np.array([np.sin(t * 113 + i), np.cos(t * 127 + i), 0]))
        R, A = s.wR, s.wA; k = 2 * np.pi / .0125; z = a * .0016 * (np.cos(k * R - t * 62) * np.sqrt(.010 / (R + .010)) + .45 * np.cos(k * 1.7 * R + t * 90 + 2 * np.cos(3 * A)) * np.sqrt(.01 / (R + .01)) + .25 * np.sin(6 * A + t * 40) * (R / .05) ** 2); v = np.stack([R * np.cos(A), R * np.sin(A), z], -1).reshape(-1, 3) @ eul(*np.degrees(w)).T + s.c + j + drift + [0, 0, s.wz]; bl.update(s.water, v); s.fall.set(max(0, t - 11.0), s.c + [-.35, -.25, .0], s.c + [.35, .45, .5], (0, 0, -.9), .0, 1. if t > 11.05 else 0.)

class DogShot(Morning):
    """11.90-13.10: the dog stops and looks back at the mountain; the pigeons go up."""
    f0, f1 = 714, 785; tag = 'dog'; spp = 8
    def build(s, only=None):
        s.base(); from creatures import Dog, Birds; s.dog = Dog(); s.b1 = Birds(16, (.36, .36, .40), .17, seed=3); s.b2 = Birds(12, (.16, .15, .17), .17, seed=4); rg = np.random.default_rng(6); s.g = np.stack([rg.uniform(-1.6, 1.9, 28), rg.uniform(4.2, 9.5, 28), np.full(28, .035)], 1); s.t0 = 12.36 + .05 * (s.g[:, 1] - 4.) * .6 + rg.uniform(0, .10, 28); s.v = np.stack([rg.normal(0, 1.5, 28), rg.uniform(-4.2, -1.0, 28), rg.uniform(3.4, 5.4, 28)], 1); s.hd = rg.uniform(0, 360, 28); C = look.CAST
        if only is None or 'man3' in only:
            s.cast(C['man3'], stand(Human_of(C['man3']), '19_08', (1.05, 11.2, 0), 40, 2.), lambda t: talk(t, 12)); s.cast(C['woman3'], stand(Human_of(C['woman3']), '18_08', (.35, 11.6, 0), -60, 5.), lambda t: talk(t, 13)); s.cast(C['clothwoman'], stand(Human_of(C['clothwoman']), '18_08', (1.2, 8.2, 0), 60, 9.), lambda t: talk(t, 14))
        s.key_camera(s.f0, s.f1)
    def camera(s, t): u = sm(11.8, 13.2, t); return (-.42 + .16 * u, .42 + .10 * u, .50 - .06 * u), (.16 + .03 * u, 3.4, .98 + .06 * u), 29., .3 * wob(t, 73, .4) + .25 * wob(t, 74, 9.) * sm(12.2, 12.8, t), 1.62
    def frame(s, f):
        t = f / 60; s.common(f); go = 1 - sm(12.02, 12.30, t); ph = 2 * np.pi * 1.9 * (min(t, 12.16) - 11.9); d = 1.05 * (min(t, 12.1) - 11.9) + .10 * sm(12.1, 12.32, t); L = lambda p: (24 * np.sin(p) * go, (26 * max(0, np.cos(p)) - 6) * go); Hh = lambda p: (22 * np.sin(p) * go, (-24 * max(0, np.cos(p)) + 4) * go); al = sm(12.12, 12.50, t); br = np.sin(t * 15) * .6
        s.dog.pose((.27 - d * 1.15, 2.05 - .16 * d, -.012 + .008 * abs(np.sin(ph)) * go), -76, dict(fl=L(ph), hr=Hh(ph + .4), fr=L(ph + np.pi), hl=Hh(ph + np.pi + .4), headz=8 * np.sin(ph * .5) * go - 60 * al, headx=10 * go - 15 * al, neckx=6 * go - 13 * al, tailx=-14 * al, tailz=16 * np.sin(t * 13) * go + 3 * al, breath=br, heady=-5 * al))
        for i in range(28):
            B, k = (s.b1, i) if i < 16 else (s.b2, i - 16); u = t - s.t0[i]
            if u < 0: a = np.radians(s.hd[i]); pk = max(0, np.sin(t * 5 + i)) * .3; B.set(k, s.g[i] + [0, 0, .045], (np.sin(a), -np.cos(a), .1 - pk), 0, 0, 1.25)
            else: v = s.v[i]; p = s.g[i] + [0, 0, .06] + v * [1, 1, 0] * (u + .3 * u * u) + np.array([0, 0, v[2] * u + 1.4 * u * u]) * (1 - np.exp(-u * 6)); B.set(k, p, v + [0, 0, 1.2], t, 8.5, 1.05)

class Turn(Morning):
    """13.10-15.00: his smile goes. Past his shoulder, the mountain."""
    f0, f1 = 786, 899; tag = 'turn'; spp = 10
    def build(s, only=None):
        s.base(); C = look.CAST; P = Person(look.HERO, level=2, fine=2, build=False); P.make(1, sss=.0); B = Person(look.BROTHER, level=2, fine=2, build=False); B.make(1); HP, BP = Fruit.HP, Fruit.BP
        fh = lambda t: key(t, (13., -88), (13.45, -92), (14.3, -135), (15.1, -155)); f1 = stand(P.h, '18_08', (*HP, 0), fh, 19., .35); f2 = stand(B.h, '19_08', (*BP, 0), lambda t: key(t, (13, -84), (13.7, -88), (14.6, -140), (15.1, -150)), 15., .5)
        def m1(p, t): q = key(t, (13.0, 0), (13.52, .03), (14.06, .82), (14.55, 1.)); d = np.array([-.84, .40, -.16]) * (1 - q) + np.array([-.04, 1., .19]) * q; return aim_head(p, d, 1., np.radians(-3 * (1 - q)))
        def m2(p, t): q = sm(13.55, 14.2, t); return aim_head(p, np.array([-.62, -.55, .42]) * (1 - q) + np.array([.02, 1., .28]) * q, .95)
        def e1(t): w = sm(13.18, 13.60, t); b = blink(t, (13.30, 14.6)); return {**mixe({**SMILE, 'mouthOpen': .10}, dict(browIn=1.1, browDn=.35, mouthOpen=.13, wide=.75, depress=.20, worry=.35, compress=.0), w), 'closeL': b, 'closeR': b}
        s.people += [Actor(P, f1, e1, lambda t: (key(t, (13, -2), (13.30, 0), (13.42, 15), (13.75, 13), (14.3, 0)), key(t, (13, -6), (13.3, 2), (14, 4))), (.35, .35), [m1], pupil=lambda t: .36 + .06 * sm(13.4, 13.9, t)), Actor(B, f2, lambda t: mixe({**SMILE_BOY, 'mouthOpen': .10}, dict(browIn=.9, browUp=.5, wide=.7, mouthOpen=.16), sm(13.5, 14.1, t)), lambda t: (0, 4), (.7, .35), [m2])]; [A.prepare(s.f0, s.f1, s.tag) for A in s.people]; s.head = head_track(s.people[0], s.f0, s.f1, 14.)
        H = Human_of
        for nm, cl, at, fc, t0 in (('baker', '19_08', (2.68, 4.7), -125, 7.), ('woman1', '18_08', (1.28, 5.0), 150, 8.), ('man2', '18_08', (.55, 6.4), 165, 4.), ('woman2', '19_08', (-.35, 8.4), 175, 6.), ('man3', '19_08', (.75, 9.8), 160, 2.)):
            if only is None or nm in only: s.cast(C[nm], stand(H(C[nm]), cl, (*at, 0), fc, t0, .4), lambda t: dict(browIn=.5, mouthOpen=.06), mods=[lambda p, t: aim_head(p, np.array([0, 1, .25]), .9)])
        from creatures import Birds; s.birds = Birds(22, (.12, .11, .13), .20, seed=6); s.smoke = Column(base=(0, VD - 30, 868), H=300, n=26, seed=9); s.smoke.heat = 0.; s.smoke.hz.inputs[0].default_value = .93; [setattr(nd.inputs[0], 'default_value', (.66, .70, .76, 1)) for nd in bpy.data.materials['ash'].node_tree.nodes if nd.type == 'EMISSION' and abs(nd.inputs[0].default_value[0] - .22) < .01]; s.fc = bl.light('AREA', 'face', (0, 0, 0), None, 10, (1, .84, .66), .7); s.key_camera(s.f0, s.f1)
    def camera(s, t):
        C = s.head(t); u = sm(13.60, 14.84, t); K = lambda *k: key(u, *k); off = np.array([K((0, -.66), (.35, -.44), (.7, .16), (1, .33)), K((0, -.20), (.35, -.72), (.7, -.62), (1, -.26)), K((0, -.03), (.35, .03), (.7, .10), (1, .13))]); off = off + np.array([.04, .02, 0]) * (1 - sm(13.0, 13.7, t)); eye = C + off; a0 = C + np.array([0, .0, -.015]); d0 = a0 - eye; d0 /= np.linalg.norm(d0); d1 = np.array([-.004, 1., K((0, .1), (1, .155))]); d1 /= np.linalg.norm(d1); w = sm(.22, .86, u); d = d0 * (1 - w) + d1 * w + np.array([.35, 0, 0]) * np.sin(np.pi * w) * .25; d /= np.linalg.norm(d); tr = sm(13.9, 15., t); sh = .0026 * tr * np.array([wob(t, 95, 11), 0, wob(t, 96, 12)]); return eye + sh * .5, eye + d * 3 + sh * 2, float(K((0, 46), (.6, 36), (1, 40))), .4 * wob(t, 75, .3) + .22 * tr * wob(t, 97, 10), float(K((0, np.linalg.norm(off) - .03), (.45, .80), (1, 14.)))
    def frame(s, f):
        t = f / 60; s.common(f, .14); s.smoke.set(t, .10, 1.); 
        for i, o in enumerate(s.smoke.o): h_ = max(0., (o.location[2] - s.smoke.base[2]) / 300); o.scale = tuple(np.array(o.scale) * (.06 + .14 * h_)); o.location = tuple(np.array(s.smoke.base) + (np.array(o.location) - s.smoke.base) * [.10, .10, .62] + np.array([70 * h_ ** 1.5, 0, 0])); o.hide_render = bool(o.hide_render or s.smoke.kind[i] == 1)
        C_ = s.head(t); s.fc.matrix_world = Matrix_look(C_ + np.array([-.75, -.35, .10]), C_); s.fc.data.energy = 8 * (1 - sm(13.9, 14.3, t))
        for i in range(22): u = t - 12.6 - .03 * i; p = np.array([-6 + .62 * i + 2.0 * u, 16 + (i * 7 % 11) + 5 * u, 7.5 + (i * 5 % 7) * .7 + 1.7 * u]); s.birds.set(i, p, (2., 5, 1.5), t, 6.5, .95)
        bpy.context.scene.camera.data.dof.aperture_fstop = float(key(t, (13, 5.6), (14.2, 6.), (15, 9.)))
SHOTS = {'erupt': Eruption, 'title': Title, 'walk': Walk, 'fruit': Fruit, 'cup': Cup, 'dog': DogShot, 'turn': Turn}
