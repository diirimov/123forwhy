import sys, time; t0 = time.time()
import numpy as np, bl, look
from person import *; from mocap import Clip
who, clip, out = sys.argv[1:4]; N = int(sys.argv[4]) if len(sys.argv) > 4 else 5; hh = int(sys.argv[5]) if len(sys.argv) > 5 else 900
bl.reset(); bl.world((.45, .52, .66), .7); bl.light('SUN', 'sun', (0, 0, 3), None, 3.6, (1, .86, .68), .03).rotation_euler = (.9, .5, .4); L = getattr(look, who); s = Person(L, level=1, fine=2); print('build', time.time() - t0); C = Clip(s.h, clip); fg = s.fingers(.4, .4)
t = time.time(); fn = lambda f: dict(zip(('RW', 'root'), C.world(.3 + max(f, 0) / 60)), local=fg); F = int(min(C.len - .4, 3) * 60); gz = s.ground(fn, 0, F); fn0 = fn; fn = lambda f: dict(fn0(f), at=(0, 0, gz(f))); s.simulate(fn, 0, F, wind=lambda f, x: np.array([.4 * np.sin(f / 25), .15, 0])); print('sim', time.time() - t, 'frames', F)
import cv2; ims = []; cam = bl.camera(50); bl.mesh('floor', [[-9, -9, 0], [9, -9, 0], [9, 9, 0], [-9, 9, 0]], np.array([[0, 1, 2, 3]]), mats=bl.simple('fl', (.35, .33, .30)))
bl.quality(int(hh * .55), hh, 8)
for i in range(N):
    f = int(F * (i + .5) / N); p = fn(f); s.pose(p, f, {'smile': .4}); c = np.array(p['root']); c[2] = s.hgt * .52; d = (2.75 if len(sys.argv) < 7 else 1.5) * s.hgt; bl.look(cam, c + np.array([.45, -.9, .10]) * d, c); bl.render('/tmp/lb.png'); ims.append(cv2.imread('/tmp/lb.png'))
cv2.imwrite(out, np.hstack(ims)); print('all', time.time() - t0)
