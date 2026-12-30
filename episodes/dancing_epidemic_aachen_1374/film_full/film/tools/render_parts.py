"""python3 render_parts.py OUT [from_s to_s] [workers] : the film in pieces of about 60 frames that never cross a part boundary; pieces that exist and are newer than nothing are kept (delete a piece to make it again).
python3 render_parts.py OUT list : writes OUT/list.txt for ffmpeg when all 3600 frames are there"""
import sys, os, math, subprocess, concurrent.futures as cf
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.abspath(sys.argv[1]); os.makedirs(O, exist_ok=True); N = 3600; JB = 60 / 134
cuts = sorted({0, N, *[math.ceil(b * JB * 60 - 1e-3) for b in (7, 18, 29, 43, 45, 56, 58.5, 61, 67, 85, 98, 112, 117, 125, 133)]}); P = []
for a, b in zip(cuts, cuts[1:]):
    n = max(1, round((b - a) / 60)); e = [a + round((b - a) * i / n) for i in range(n + 1)]; P += list(zip(e, e[1:]))
f = lambda p: "%s/f_%04d_%04d.mp4" % (O, *p)
def frames(q):
    r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", q], capture_output=True, text=True).stdout.strip(); return int(r) if r.isdigit() else 0
if sys.argv[2:3] == ["list"]:
    bad = [p for p in P if not os.path.exists(f(p)) or frames(f(p)) != p[1] - p[0]]; print("missing", bad) if bad else open(O + "/list.txt", "w").write("".join("file '%s'\n" % f(p) for p in P)); sys.exit(bool(bad))
A, B = (float(sys.argv[2]) * 60, float(sys.argv[3]) * 60) if len(sys.argv) > 3 else (0, N); w = int(sys.argv[4]) if len(sys.argv) > 4 else 3
todo = [p for p in P if p[1] > A and p[0] < B and not (os.path.exists(f(p)) and frames(f(p)) == p[1] - p[0])]; print(len(todo), "pieces")
def go(p):
    page = H + "/../film.html"; r = subprocess.run(["node", H + "/render.js", str(p[0]), str(p[1]), f(p), page], capture_output=True, text=True); k = frames(f(p)); print("done" if k == p[1] - p[0] else "BAD %d" % k, p, r.stderr[-300:] if k != p[1] - p[0] else "", flush=True)
with cf.ThreadPoolExecutor(w) as ex: list(ex.map(go, todo))
