"""python3 tools/render_rest.py OUTDIR [--only a-b,c-d (film seconds)] [--workers 3] [--film DIR] : renders frames 900 to 3987 in pieces of about one second that follow the shots, every browser loads one place only (memory).
Pieces that exist and are not named in --only are kept. The opening (frames 0 to 899) is never rendered: it is the approved file."""
import os, sys, subprocess, math, json
from concurrent.futures import ThreadPoolExecutor
A = sys.argv[1:]; opt = lambda k, d: A[A.index(k) + 1] if k in A else d; OUT = os.path.realpath(A[0]); FILM = os.path.realpath(opt("--film", os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))); W = int(opt("--workers", "3")); only = [tuple(map(float, q.split("-"))) for q in opt("--only", "").split(",") if q]
st = lambda b, s=0: 10 * 60 / 130 + (b - 1) * 240 / 130 + s * 15 / 130; END = 3988
CUT = [15., st(7), st(8), st(9), st(10), st(11), st(12), st(13), st(14), st(14, 8), st(15), st(16), st(17), st(18), st(19), st(20, 8), st(21), st(22), st(22, 8), st(23), st(24), st(25), st(25, 8), st(26), st(27), st(28), st(29), st(30), st(31), st(32), st(33), 65.3, END / 60]
F = [900] + [math.ceil(t * 60 - 1e-4) for t in CUT[1:-1]] + [END]; P = []
for a, b in zip(F, F[1:]): n = max(1, round((b - a) / 56)); P += [(a + (b - a) * i // n, a + (b - a) * (i + 1) // n) for i in range(n)]
os.makedirs(OUT, exist_ok=True); json.dump(P, open(OUT + "/pieces.json", "w")); open(OUT + "/list.txt", "w").write("".join(f"file '{OUT}/p_{a}.mp4'\n" for a, b in P))
def one(q):
    a, b = q; f = f"{OUT}/p_{a}.mp4"; hit = any(x * 60 < b and y * 60 > a for x, y in only)
    if only and not hit or (not only and os.path.exists(f) and os.path.getsize(f) > 1000): return ""
    e = dict(os.environ, RANGE="%.3f,%.3f" % (a / 60 + .13, b / 60 - .13)); r = subprocess.run(["node", FILM + "/tools/render.js", str(a), str(b), f + ".tmp.mp4", FILM + "/film.html"], capture_output=True, text=True, env=e); t = [l for l in (r.stdout + r.stderr).split("\n") if "done" in l or "ERR" in l or "Error" in l]
    if any("done" in l for l in t) and not any("ERR" in l for l in t): os.replace(f + ".tmp.mp4", f)
    else: t = ["FAILED"] + t
    print(f"{a}-{b} ({a/60:.2f} s)", " ".join(t)[-160:], flush=True); return t
with ThreadPoolExecutor(W) as X: list(X.map(one, P))
miss = [a for a, b in P if not os.path.exists(f"{OUT}/p_{a}.mp4")]; print("pieces", len(P), "missing", miss)
