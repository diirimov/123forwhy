import sys, time; t0 = time.time()
import numpy as np, bl, mathutils; from env import *; from world import *; import props; from eruption import *
out = sys.argv[1]; W = int(sys.argv[2]); spp = int(sys.argv[3])
bl.reset(); S = Street(); arch(S, S.y1 + 3.5); town(S, S.y1 + 14); MK = props.layout(S); S.finish(); V, em, hz, top = vesuvius(erupt=True); em.inputs[0].default_value = (.26, .11, .05, 1); hz.outputs[0].default_value = .5; C = Column(); C.set(3., grow=1.4); B = Bombs(); B.set(1.8)
sky('eruption', .9, (.20, .11, .10), .55); d = mathutils.Vector((.10, -.80, -.42)); sun = bl.light('SUN', 'key', (0, 0, 9), None, 3.2, (1, .40, .13), .06); sun.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); bl.light('POINT', 'vent', (0, VD - 420, 1150), None, 5.5e8, (1, .30, .06), 90); bl.light('POINT', 'vent2', (0, VD - 900, 420), None, 2.2e8, (1, .32, .08), 90)
F = Flakes(700, (.004, .012)); F.set(1., (-2, -3.5, 0), (2, 3, 3)); G = Flakes(160, (.002, .006), glow=14, seed=4, name='ember'); G.set(1., (-2, -3.5, 0), (2, 3, 3)); S.animate(1.1, 1.); MK.animate(1.1, 1.)
cam = bl.camera(24, 2.8); bl.look(cam, (.6, -2.6, 1.25), (.05, 6, 3.35), focus=3.2); bl.quality(W, W * 16 // 9, spp); print('build', time.time() - t0); t = time.time(); bl.render(out); print('render', time.time() - t)
