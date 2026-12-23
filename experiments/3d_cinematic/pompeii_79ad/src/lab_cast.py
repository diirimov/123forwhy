"""model sheet: every member of the cast, bust and full figure"""
import sys, time; t0 = time.time()
import numpy as np, bl, look; from person import *
names = sys.argv[1].split(','); out = sys.argv[2]; hh = int(sys.argv[3]) if len(sys.argv) > 3 else 700
bl.reset(); bl.world((.45, .52, .66), .75); bl.light('SUN', 'sun', (0, 0, 3), None, 3.4, (1, .86, .68), .03).rotation_euler = (.9, .5, .4); P = []
for i, k in enumerate(names):
    L = look.HERO if k == 'HERO' else look.BROTHER if k == 'BROTHER' else look.CAST[k]; s = Person(L, level=1); P.append(s); h = s.h
    dn = lambda sd: rot((0, 1, 0), (1 if sd == 'L' else -1) * .62)
    fn = lambda f, x=i, s=s: dict(RW={'upperarm01.L': rot((0, 1, 0), .55), 'upperarm01.R': rot((0, 1, 0), -.55)}, root=s.h.head[s.h.ix['spine05']], local=s.fingers(.3, .3), at=(x * .95, 0, .012), yaw=None); s.simulate(fn, 0, 0, warm=45); s.pose(fn(0), 0, {}); print(k, round(time.time() - t0, 1), flush=True)
import cv2; cam = bl.camera(70); n = len(names); bl.mesh('floor', [[-9, -9, 0], [19, -9, 0], [19, 9, 0], [-9, 9, 0]], np.array([[0, 1, 2, 3]]), mats=bl.simple('fl', (.35, .33, .30))); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1.95; bl.quality(int(hh * .95 * n / 1.95), hh, 8); x = (n - 1) * .95 / 2; bl.look(cam, (x + 1.2, -6, 1.15), (x, 0, .93)); bl.render(out + '_full.png'); ims = []
cam.data.type = 'PERSP'; bl.quality(420, 520, 10)
for i, s in enumerate(P): c = (s.H.eyeC['l'] + s.H.eyeC['r']) / 2 + np.array([i * .95, 0, -.02]); U = s.H.U; bl.look(cam, c + np.array([.30, -.75, .02]) * U * .95, c); bl.render('/tmp/lc.png'); ims.append(cv2.imread('/tmp/lc.png'))
cv2.imwrite(out + '_bust.png', np.hstack(ims)); print('all', time.time() - t0)
