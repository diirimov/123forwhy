import sys, time; t0 = time.time()
import numpy as np, bl; from env import *; from world import *; import props
out = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 540; kind = sys.argv[3] if len(sys.argv) > 3 else 'morning'; spp = int(sys.argv[4]) if len(sys.argv) > 4 else 12
bl.reset(); S = Street(); arch(S, S.y1 + 3.5); town(S, S.y1 + 14); MK = props.layout(S); S.finish(); V, em, hz, top = vesuvius(); print('build', time.time() - t0)
sky('morning', 1.0, (.55, .66, .86), .75); sun = bl.light('SUN', 'sun', (0, 0, 9), None, 4.6, (1, .80, .56), .012); import mathutils; d = mathutils.Vector((-.38, .62, -.72)); sun.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
cam = bl.camera(30); eye = [(.5, -6.5, 1.75), (.2, 9, 2.3)] if len(sys.argv) < 6 else [tuple(float(a) for a in q.split(',')) for q in sys.argv[5].split(';')]; bl.look(cam, *eye)
if len(sys.argv) > 6: cam.data.lens = float(sys.argv[6])
bl.quality(W, W * 16 // 9, spp); t = time.time(); bl.render(out); print('render', time.time() - t)
