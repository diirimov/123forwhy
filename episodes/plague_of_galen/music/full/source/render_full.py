"""python3 render_full.py [DIR] : plays the whole song (v2_full.py) through the same desk, ducking and master as the preview, then lays the approved preview over the first 20 seconds, sample for sample.
  ../../../GALEN_THE_BLACK_FEVER_FULL_60S.wav (60.000 s, 48 kHz / 24 bit), ../GALEN_THE_BLACK_FEVER_FULL_MUSIC.wav (no narrator), ../cues/..._BEATS.json"""
import sys, os, json
import numpy as np, soundfile as sf
sys.path.insert(1, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../previews/source"))
from gal import *
import v2_full as m, render as R
HERE = os.path.dirname(os.path.abspath(__file__)); PV = os.path.normpath(HERE + "/../../previews"); Z, N = 20 * SR, 60 * SR
C = m.C; S.reset(); B = m.play(); busy = slice(int(C.drop * SR), Z); O = desk(B, C, m.SPEC, m.KICKS, busy); dry, V, a, z, W = R.voice(C, C.n); intro = slice(0, int((C.drop - .02) * SR)); g = 1.
for i in range(3): G = {k: v * (g if k.startswith("i_") else 1.) for k, v in O.items()}; P_ = R.make_way(G, dry, C, m.CARVE); mus, info = master(sum(P_.values()), C, m.LUFS, m.CEIL, n=2 if i < 2 else 5); g *= db(m.MUSIC - M.integrated_loudness(mus[intro]))
mus[:32] *= np.linspace(0, 1, 32)[:, None]; full = mus + V; full = full * limiter_gain(full, ceiling_db=m.CEIL + .1)[:, None]; r = [np.random.default_rng(s).random(full.shape) for s in (7, 8)]; dith = lambda y: np.clip(y + (r[0] - r[1]) / 2 ** 23, -1, 1); out = dict(full=dith(full)[:N].copy(), mus=dith(mus)[:N].copy())
for k, p in (("full", f"{PV}/GALEN_V2_THE_BLACK_FEVER.wav"), ("mus", f"{PV}/music_only/GALEN_V2_THE_BLACK_FEVER_MUSIC.wav")):
    ap, _ = sf.read(p); x = out[k]; q = 20 * np.log10(np.sqrt(((x[:Z] - ap) ** 2).mean()) / np.sqrt((ap ** 2).mean()) + 1e-12); e = Z - 480; w = np.linspace(0, 1, 480)[:, None]; d = x[Z - 480:Z] - ap[-480:]; x[:e] = ap[:e]; x[e:Z] = ap[e:] + d * w; print(k, "newly played against the approved preview: %.1f dB; joint at 20 s" % q)
    f = int(.012 * SR); x[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None] ** 2
D = sys.argv[1] if len(sys.argv) > 1 else None; os.makedirs(D or HERE + "/../cues", exist_ok=True); sf.write(D + "/full.wav" if D else HERE + "/../../../GALEN_THE_BLACK_FEVER_FULL_60S.wav", out["full"], SR, subtype="PCM_24"); sf.write(D + "/mus.wav" if D else HERE + "/../GALEN_THE_BLACK_FEVER_FULL_MUSIC.wav", out["mus"], SR, subtype="PCM_24")
json.dump(dict(name=m.NAME, bpm=136, beat_s=C.beat, drop_s=round(C.drop, 4), length_s=60.0, words=W, beats=[round(i * C.beat, 4) for i in range(137)], kicks=[round(t, 4) for t in m.KICKS], sections={k: round(C.t(b), 4) for k, b in dict(hook=0, mirror=4, second_theme=8, hook_grows=12, call_and_answer=16, lift=20, climax=24, last_round=28, last_hit=31).items()}, lead=[[round(e["t"], 4), e["m"], round(e["d"], 4)] for b in range(32) for e in line(C, b, m.L_[m.FORM[b]])]), open((D or HERE + "/../cues") + "/GALEN_THE_BLACK_FEVER_FULL_BEATS.json", "w"))
L = lambda y, s: M.integrated_loudness(y[s]); T = lambda b: int(C.t(b) * SR); print("whole %.1f LUFS |" % L(out["full"], slice(0, N)), " ".join("bars %d-%d %.1f" % (b, b + 3, L(out["mus"], slice(T(b), min(T(b + 4), N)))) for b in range(0, 32, 4)), "|", info)
if D: np.savez(D + "/bus.npz", gain=db(info["gain_db"]), **{"b_" + k: v[:N].astype(np.float32) for k, v in P_.items()})
