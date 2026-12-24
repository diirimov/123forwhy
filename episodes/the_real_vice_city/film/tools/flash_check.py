"""python3 flash_check.py FILM.mp4 : photosensitivity. Joint changes of brightness (10 % of relative luminance or more, in a quarter of the picture or more, all the same way within
four frames) and the largest number of flashes (a rise and a fall) inside any one second. The usual limit is three. Means over 32 fields, so that things which merely move are not counted."""
import subprocess, sys, numpy as np
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", "scale=36:64:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.uint8).reshape(-1, 64, 36) / 255.; N = len(x); B = (x ** 2.2).reshape(N, 8, 8, 4, 9).mean((2, 4)).reshape(N, -1); ev = np.zeros(B.shape, int)
for b in range(B.shape[1]):
    hi = lo = B[0, b]; st = 0
    for i in range(1, N):
        v = B[i, b]; hi = max(hi, v); lo = min(lo, v)
        if st <= 0 and v - lo >= .1 and lo < .8: ev[i, b] = st = 1; hi = v
        elif st >= 0 and hi - v >= .1 and v < .8: ev[i, b] = st = -1; lo = v
J = []; i = 1
while i < N:
    u, d = (ev[i:i + 4] == 1).any(0).mean(), (ev[i:i + 4] == -1).any(0).mean()
    if max(u, d) >= .25: J.append((i / 60, 1 if u > d else -1)); i += 4
    else: i += 1
def flashes(a):
    s = [k for t, k in J if a <= t < a + 1]; n = 0; last = 0
    for k in s:
        if last and k != last: n += .5
        elif not last: n += .5
        last = k
    return n
W = sorted(((flashes(t), t) for t, _ in J), reverse=True)[:5]; print(len(J), "joint changes; most flashes in one second:", " ".join("%.1f at %.2f s" % w for w in W))
