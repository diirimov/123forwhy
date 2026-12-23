"""python render.py SHOT FIRST LAST [--res 1080] [--spp N] [--step N] [--out DIR] [--force]   frames already on disk are skipped"""
import sys, os, time, argparse; t0 = time.time()
ap = argparse.ArgumentParser(); ap.add_argument('shot'); ap.add_argument('a', type=int); ap.add_argument('b', type=int); ap.add_argument('--res', type=int, default=1080); ap.add_argument('--spp', type=int); ap.add_argument('--step', type=int, default=1); ap.add_argument('--out', default='/home/user/pompeii_frames'); ap.add_argument('--force', action='store_true'); ap.add_argument('--only'); A = ap.parse_args()
import bpy, bl, numpy as np, shots, post
bl.reset(); S = shots.SHOTS[A.shot](); S.build(**({'only': A.only.split(',')} if A.only is not None else {})); W = A.res; bl.quality(W, W * 16 // 9, A.spp or S.spp, S.bounces); sc = bpy.context.scene; r = sc.render; vl = bpy.context.view_layer; vl.use_pass_z = True; vl.use_pass_normal = True; sc.world.mist_settings.start = 0; sc.world.mist_settings.depth = 100; sc.world.mist_settings.falloff = 'LINEAR'
r.image_settings.media_type = 'MULTI_LAYER_IMAGE'; r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '16'; r.image_settings.exr_codec = 'DWAA'; r.use_motion_blur = True; r.motion_blur_shutter = .45; r.fps = 60; os.makedirs(A.out, exist_ok=True); print('built', round(time.time() - t0, 1), flush=True)
for f in range(A.a, A.b + 1, A.step):
    p = f'{A.out}/{f:04d}.exr'
    if os.path.exists(p) and not A.force: continue
    t = time.time(); sc.frame_set(f); S.frame(f); t1 = time.time(); r.filepath = p + '.tmp.exr'; bpy.ops.render.render(write_still=True); post.compact(p + '.tmp.exr', p + '.c.exr', sc.camera.data.dof.focus_distance if sc.camera.data.dof.use_dof else 0., sc.camera.data.lens ** 2 / sc.camera.data.dof.aperture_fstop, sc.camera); os.remove(p + '.tmp.exr'); os.replace(p + '.c.exr', p); print(f, 'setup %.1f render %.1f' % (t1 - t, time.time() - t1), flush=True)
print('done', round(time.time() - t0, 1), flush=True)
