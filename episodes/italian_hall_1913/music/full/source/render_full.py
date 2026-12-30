"""python3 render_full.py [OUTDIR] : the whole song. The first 25.000 s of the result ARE the approved file (copied sample by sample); the rest is played, mixed and mastered with the settings worked out on those 25 s, and the join is measured.
writes ITALIAN_HALL_V2_LAST_CHRISTMAS_DANCE_FULL.wav, _INSTRUMENTAL.wav, _BEATS.json and SCORE.json (every note of the tune)"""
import sys, os, json
import v2_full as m
import render as R
from render import *
OUT_ = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + "/.."); os.makedirs(OUT_, exist_ok=True); PRE = R.OUT
C = m.C; S.reset(); B = m.play(); busy = slice(int(C.drop * SR), Z); O = desk(B, C, m.SPEC, m.KICKS, busy); O, Y, tf = shout(O, C, m, C.n); dry, V, a, z, W = voice(C, C.n); V = V + Y; intro = slice(0, int((C.drop - .02) * SR)); g = 1.
for i in range(3):
    G = {k: v * (g if k.startswith("i_") else 1.) for k, v in O.items()}; P = make_way(G, dry, C); mus, info = master(sum(P.values()), C, m.LUFS, n=2 if i < 2 else 6, z=25.); g *= db(MUSIC - M.integrated_loudness(mus[intro]))
f = np.linspace(0, 1, 32)[:, None]; mus[:32] *= f; full = mus + V; full = full * limiter_gain(full, ceiling_db=-2.3)[:, None]; E = int(round(m.T_END * SR)); r = [np.random.default_rng(s).random(full.shape) for s in (7, 8)]; dith = lambda y: np.clip(y + (r[0] - r[1]) / 2 ** 23, -1, 1)
for nm, y, ref in (("", full, f"{PRE}/ITALIAN_HALL_V2_LAST_CHRISTMAS_DANCE.wav"), ("_INSTRUMENTAL", mus, f"{PRE}/instrumental/ITALIAN_HALL_V2_LAST_CHRISTMAS_DANCE_INSTRUMENTAL.wav")):
    y = dith(y)[:E].copy(); ap, _ = sf.read(ref); d = y[:Z] - ap; q = lambda x: 20 * np.log10(np.abs(x).max() + 1e-12); print(f"{nm or 'full'}: new render against the approved 25 s: largest difference {q(d):.1f} dBFS, in the last 50 ms before the join {q(d[-2400:]):.1f} dBFS"); w = 4800
    y[:Z] = ap; y[Z:Z + w] -= d[-1] * np.linspace(1, 0, w)[:, None] ** 2; sf.write(f"{OUT_}/{m.NAME}{nm}.wav", y, SR, subtype="PCM_24")
json.dump(dict(name=m.NAME, bpm=C.bpm, beat_s=C.beat, drop_s=round(C.drop, 4), end_s=E / SR, swing=C.sw, narrator=[round(a, 3), round(z, 3)], words=W, fire=round(tf, 4), dark_drop=round(float(C.t(7)), 4), bars=[round(float(C.t(b)), 4) for b in range(-2, 33)], form=m.FORM, light=round(float(C.t(m.LIGHT)), 4), kicks=[round(t, 4) for t in m.KICKS if t < E / SR]), open(f"{OUT_}/{m.NAME}_BEATS.json", "w"))
N = {"violin": [], "reeds": []}
for b in range(C.bars):
    L = line(C, b, m.VIOLIN[m.FORM[b]]); N["violin"] += [[round(float(e["t"]), 4), int(e["m"]), round(float(e["d"]), 3)] for e in L]; dk = 7 <= b < m.LIGHT; fl = b >= 28
    N["reeds"] += [[round(float(e["t"]), 4), int(e["m"]), round(float(e["d"]), 3)] for e in (L if b >= m.KEEP and (dk or fl) else line(C, b, m.REEDS[m.FORM[b]]) if m.FORM[b] in m.REEDS else [])]
json.dump(N, open(f"{OUT_}/SCORE.json", "w")); L = lambda y, s: M.integrated_loudness(y[s])
for nm, p, q in (("first drop", 0, 6), ("dark", 7, 11), ("11-14", 11, 15), ("15-20", 15, 21), ("21", 21, 22), ("22-27", 22, 28), ("28-31", 28, 32)): s = slice(int(C.t(p) * SR), min(int(C.t(q) * SR), E)); print(f"  bars {nm}: {C.t(p):.2f} s, {L(full, s):.1f} LUFS")
print("whole %.1f LUFS, peak %.2f dBTP" % (L(full, slice(0, E)), 20 * np.log10(np.abs(resample_poly(full[:E], 4, 1, axis=0)).max())), info)
