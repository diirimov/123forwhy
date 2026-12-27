"""python3 render_full.py [--tmp DIR] : the whole minute. The first 15.000 s ARE the approved file, sample for sample; the new render takes over inside bar 7, where the approved long version plays the same notes."""
import sys, os, json
import numpy as np, soundfile as sf
import v5_full as m
from desk import *
HERE = os.path.dirname(os.path.abspath(__file__)); PR = os.path.normpath(HERE + "/../../previews_3"); NAR = os.path.normpath(HERE + "/../../previews/narration"); OUT = os.path.normpath(HERE + "/.."); Z = 15 * SR; END = 60 * SR
src = open(PR + "/source/render.py").read(); ns_ = {"__file__": PR + "/source/render.py", "__name__": "approved_render"}; exec(compile(src, "render.py", "exec"), ns_); voice, make_way, TRIM = ns_["voice"], ns_["make_way"], ns_["TRIM"]
a = sys.argv[1:]; out = a[a.index("--tmp") + 1] if "--tmp" in a else OUT; os.makedirs(out + "/stems", exist_ok=True); os.makedirs(out + "/cues", exist_ok=True)
C = m.C; S.reset(); B = m.play(); busy = slice(int(C.drop * SR), Z); O = desk(B, C, m.SPEC, m.KICKS, busy); dry, V, t0, t1, W = voice(C, C.n, m.NARR); intro = slice(0, int((C.drop - .02) * SR)); g = 1.
for i in range(3): P = make_way({k: v * (g if k.startswith("i_") else 1.) for k, v in O.items()}, dry, C); mus, info = master(sum(P.values()), C, m.LUFS, n=2 if i < 2 else 6); g *= db(m.UNDER - M.integrated_loudness(mus[intro]))
q = int(.006 * SR); f = (.5 - .5 * np.cos(np.linspace(0, np.pi, q)))[:, None]; mus[:q] *= f; mus[:int(.15 * SR)] *= db(np.linspace(-4.5, 0, int(.15 * SR)))[:, None]
full = mus + V; full = full * limiter_gain(full, ceiling_db=-2.3)[:, None] * TRIM; mus = mus * TRIM
r = [np.random.default_rng(s).random(full.shape) for s in (7, 8)]; di = (r[0] - r[1]) / 2 ** 23
def rd(p): return sf.read(p)[0]
A15, ALONG, AMUS = rd(f"{PR}/NODDING_V5_JUNGLE_GROOVE.wav"), rd(f"{PR}/continuous/NODDING_V5_JUNGLE_GROOVE_CONTINUOUS.wav"), rd(f"{PR}/music_only/NODDING_V5_JUNGLE_GROOVE_MUSIC.wav")
j0, j1 = int(C.t(7, 0) * SR), int(C.t(7, 4) * SR); rep = dict(info=info, same_notes_corr=[round(float(np.corrcoef(full[a:b].mean(1), ALONG[a:b].mean(1))[0, 1]), 4) for a, b in ((Z // 2, Z), (Z, j0), (j0, j1))], level_diff_db=round(float(20 * np.log10(np.sqrt((full[Z:j0] ** 2).mean()) / np.sqrt((ALONG[Z:j0] ** 2).mean()))), 3))
w = np.clip((np.arange(END) - j0) / (.030 * SR), 0, 1)[:, None]; w = np.sin(w * np.pi / 2) ** 2          # 30 ms, on the first kick of bar 7 (15.882 s): both sides hold the same notes
def join(new, old): y = np.clip(new[:END] + di[:END], -1, 1); y = y * w; k = min(len(old), END); y[:k] += old[:k] * (1 - w[:k]); return y
fin = join(full, ALONG); fin[:Z] = A15; mlong = ALONG.copy(); mlong[:Z] = AMUS; mu = join(mus, mlong); mu[:Z] = AMUS
sf.write(f"{out}/NODDING_SYNDROME_V5_FULL_60S.wav", fin, SR, subtype="PCM_24"); sf.write(f"{out}/NODDING_SYNDROME_V5_MUSIC_ONLY_60S.wav", mu, SR, subtype="PCM_24")
G = db(info["gain_db"]) * TRIM
np.savez(f"{out}/stems/env.npz", **{k: np.sqrt((v[:END].mean(1).reshape(-1, 800) ** 2).mean(1)).astype(np.float32) * G for k, v in P.items()}) if "--tmp" in a else None
T = lambda x: round(float(x), 4)
json.dump(dict(name="NODDING_SYNDROME_V5_FULL_60S", bpm=136, beat_s=C.beat, bar_s=C.beat * 4, drop_s=T(C.drop), swing=C.sw, duration=60., narrator=[T(t0), T(t1)], words=W, bars=[T(C.t(b)) for b in range(-2, 32)], kicks=[T(t) for t in m.KICKS], claps=[T(C.t(b, s)) for b in range(32) for s in ((4, 12) if (b not in (3, 7, 15, 19, 23, 31)) else (4,))],
    lead=[(T(e["t"]), e["m"], T(e["d"])) for b in range(-2, 32) for e in line(C, b, m.L[(0, 3)[b + 2]] if b < 0 else m.L[m.TUNE[b]])], call=[(T(e["t"]), e["m"]) for b in m.CALL for e in line(C, b, m.CALL[b])], bass=[T(e["t"]) for e in m.evs(C, m.BASS, m.BA)],
    sections=[["under the narrator", 0, T(C.t(0))], ["A drop, approved", T(C.t(0)), T(C.t(8))], ["B call and answer", T(C.t(8)), T(C.t(12))], ["B two flutes", T(C.t(12)), T(C.t(16))], ["C drums and one cry", T(C.t(16)), T(C.t(18))], ["C the climb", T(C.t(18)), T(C.t(20))], ["C second drop", T(C.t(20)), T(C.t(24))], ["D everybody", T(C.t(24)), T(C.t(31))], ["D last bar, runs into the first", T(C.t(31)), 60.]]), open(f"{out}/cues/NODDING_SYNDROME_V5_FULL_SYNC.json", "w"))
L_ = lambda a, b: round(float(M.integrated_loudness(fin[int(a * SR):int(b * SR)])), 1); rep |= dict(lufs=L_(0, 60), sections=[(round(C.t(b), 2), L_(C.t(b), min(C.t(b + 4), 60))) for b in range(0, 32, 4)], bars_C=[L_(C.t(b), C.t(b + 1)) for b in range(14, 26)], approved_exact=bool((fin[:Z] == A15).all())); print(json.dumps(rep), flush=True); json.dump(rep, open(f"{out}/cues/REPORT.json", "w"), indent=1)
