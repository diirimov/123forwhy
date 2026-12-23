import sys, time; t0 = time.time()
import numpy as np, bl, look
from head import *
who = sys.argv[1]; out = sys.argv[2]; mode = sys.argv[3] if len(sys.argv) > 3 else 'fear'; W = int(sys.argv[4]) if len(sys.argv) > 4 else 540; spp = int(sys.argv[5]) if len(sys.argv) > 5 else 16; view = sys.argv[6] if len(sys.argv) > 6 else '34'
bl.reset(); L = getattr(look, who); h = Human(L['shape']); H = Head(h, L); H.build(sss=float(sys.argv[7]) if len(sys.argv) > 7 else 0)
E = dict(fear=dict(wide=2.1, browIn=2.4, browUp=1.0, browOut=-.5, mouthOpen=.55, depRetr=.45, retract=.2, depress=.25, flare=1.4, worry=1, wet=1, platysma=.6), neutral={}, smile=dict(smile=1.05, slit=.26, upRetr=.18, browUp=.15, browOut=.25), laugh=dict(smile=1.1, slit=.3, upRetr=.2, browUp=.2, browOut=.25, mouthOpen=.28), boy=dict(smile=.85, slit=.12, browUp=.30, browOut=.2, mouthOpen=.12), scream=dict(wide=1, browIn=1, browUp=.6, mouthOpen=1.0, depRetr=.3, flare=1, worry=1, wet=1))[mode]
R, P = h.fk({'head': eul(z=-18 if view == '34' else 0)}); H.pose(E, R, P, gaze=(16, 3) if view == '34' else (0, 0), pupil=.30 if mode != 'neutral' else .38)
if H.hair: H.hair.pose(0)
c = (H.eyeC['l'] + H.eyeC['r']) / 2 + np.array([0, 0, -.022]); cam = bl.camera(85, None)
d = .78 if view == '34' else .95; bl.look(cam, c + [.0, -d, -.02], c)
if mode in ('fear', 'scream'):
    bl.light('AREA', 'fire', c + [.42, -.42, -.22], c, 9, (1, .42, .12), .35); bl.light('AREA', 'cool', c + [-.6, .05, .25], c, 5, (.35, .36, .75), .5); bl.light('AREA', 'rim', c + [.35, .5, .3], c, 8, (1, .5, .2), .3); bl.light('AREA', 'fill', c + [0, -1.2, .4], c, 2.4, (1, .55, .35), .8); bl.world((.05, .035, .05), .6)
else:
    bl.light('SUN', 'sun', (0, 0, 3), None, 3.4, (1, .86, .68), .03).rotation_euler = (.9, .5, .4); bl.world((.45, .52, .66), .75)
bl.quality(W, W * 16 // 9, spp); print('setup', time.time() - t0); t = time.time(); bl.render(out); print('render', time.time() - t)
