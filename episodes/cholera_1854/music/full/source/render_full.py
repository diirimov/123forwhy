"""python3 render_full.py [--tmp DIR] [--stems] [--pack] : the whole song with the narrator -> ../../../CHOLERA_FULL_SOUNDTRACK_V1.wav (60.000 s), ../CHOLERA_FULL_SOUNDTRACK_V1_MUSIC.wav, ../cues/. The first 15 s are compared with the approved preview"""
import sys, os, json, numpy as np, soundfile as sf
import render as R, v1_full as m, samp as S
from ch import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); TOP = os.path.normpath(OUT + "/../.."); R.NAR = os.path.normpath(OUT + "/../previews/narration"); Z = 15 * SR
a = sys.argv[1:]; tmp = a[a.index("--tmp") + 1] if "--tmp" in a else None; C = m.C; S.reset(); B = m.play(); busy = slice(int(C.drop * SR), Z); O = desk(B, C, m.SPEC, m.KICKS, busy); dry, V, t0, t1, W = R.voice(C, C.n, m.GAP); intro = slice(0, int((C.drop - .02) * SR)); g = 1.
for i in range(3):
    G = {k: v * (g if k.startswith("i_") else 1.) for k, v in O.items()}; P = R.make_way(G, dry, C); mus, info = master(sum(P.values()), C, m.LUFS, n=2 if i < 2 else 6); g *= db(R.MUSIC - M.integrated_loudness(mus[intro]))
f = np.linspace(0, 1, 32)[:, None]; mus[:32] *= f; full = mus + V; full = full * limiter_gain(full, ceiling_db=-2.3)[:, None]; N = int(m.END * SR); r = [np.random.default_rng(s).random((N, 2)) for s in (7, 8)]; fade = np.ones(N); q = int(.10 * SR); fade[-q:] = np.cos(np.linspace(0, np.pi / 2, q)) ** 2
w = lambda y: np.clip(y[:N] * fade[:, None] + (r[0] - r[1]) / 2 ** 23, -1, 1); o1 = f"{tmp or TOP}/{m.NAME}.wav"; o2 = f"{tmp or OUT}/{m.NAME}_MUSIC.wav"; os.makedirs(f"{tmp or OUT}/cues", exist_ok=True); sf.write(o1, w(full), SR, subtype="PCM_24"); sf.write(o2, w(mus), SR, subtype="PCM_24")
ev = {}
for b in range(m.LAST):
    for e in line(C, b, m.LEAD[m.FORM[b]]): ev.setdefault("lead", []).append([round(e["t"], 4), round(e["d"], 4), e["m"], e["v"]])
json.dump(dict(name=m.NAME, bpm=C.bpm, beat_s=C.beat, bar_s=4 * C.beat, drop_s=round(C.drop, 4), drop2_s=round(C.t(m.DROP2), 4), swing=C.sw, narrator=[round(t0, 3), round(t1, 3)], words=W, beats=[round(i * C.beat, 4) for i in range(135)], bars=[round(C.t(b), 4) for b in range(m.LAST + 1)], kicks=[round(t, 4) for t in m.KICKS], **ev), open(f"{tmp or OUT}/cues/{m.NAME}_BEATS.json", "w"))
if "--stems" in a: d = f"{tmp or OUT}/stems"; os.makedirs(d, exist_ok=True); [sf.write(f"{d}/{k}.flac", np.clip(v[:N] * db(info["gain_db"]) * .5, -1, 1), SR, subtype="PCM_24") for k, v in P.items()]
if os.environ.get("NPZ"): np.savez(os.environ["NPZ"] + "/full.npz", mus=mus[:N].astype(np.float32), **{"b_" + k: v[:N].astype(np.float32) for k, v in P.items()})
if "--pack" in a: S.pack(S.USED)
L = lambda y, i, j: M.integrated_loudness(y[int(i * SR):int(j * SR)]); T = lambda b: C.t(b); print(info, "| whole %.1f LUFS" % L(full, 0, 60)); print("bars LUFS (4 at a time):", " ".join("%d:%.1f" % (b, L(mus, T(b), T(b + 4))) for b in (0, 4, 8, 12, 17, 21, 25)), "run-up %.1f" % L(mus, T(16), T(17)))
p = sf.read(f"{TOP}/music/approved/CHOLERA_V1_POISONED_WALTZ_APPROVED_15S.wav")[0]; y = sf.read(o1)[0]; d = np.abs(y[:Z] - p); print("first 15 s against the approved preview: largest difference %.2e (%.0f dB)" % (d.max(), 20 * np.log10(np.sqrt((d ** 2).mean() / (p ** 2).mean()) + 1e-12)), "| length", len(y) / SR)
