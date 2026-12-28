"""python3 check.py DIR v1 v2 v3 : numbers of the drafts written by render.py --tmp DIR, for the first drop and the dark drop separately, with the listener model's opinion of each"""
import sys, json, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from hall_inst import *
import ears
q = lambda z: 10 * np.log10(np.mean(z ** 2) + 1e-12); D = sys.argv[1]; B_ = lambda x, a, b: bw(x, "band", [a, b], 4, True); T_ = ears.text(list(ears.TEXT.values())); G_ = ears.text(list(ears.GENRE.values())); K_ = list(ears.TEXT)
NM = dict(v1="ITALIAN_HALL_V1_CURSED_CHRISTMAS", v2="ITALIAN_HALL_V2_LAST_CHRISTMAS_DANCE", v3="ITALIAN_HALL_V3_BROKEN_MUSIC_BOX")
def score(x):
    x = x * db(-11 - M.integrated_loudness(x)); z = resample_poly(x.mean(1), 1, 3); z = np.tile((z / np.sqrt(np.mean(z ** 2)) * .12).astype(np.float32), 3)[:240000]; e = ears.music(z); s = dict(zip(K_, 100 * T_ @ e)); g = 100 * G_ @ e; o = np.argsort(-g)[:6]; return "dance %.0f club %.0f viral %.0f | bg %.0f game %.0f cine %.0f midi %.0f | SCORE %+.1f | " % (*s.values(), np.mean([s["dance!"], s["club"], s["viral"]]) - np.mean([s["bg"], s["game"], s["cine"], s["midi"]])) + ", ".join("%s %.0f" % (list(ears.GENRE)[i], g[i]) for i in o)
if __name__ == "__main__":
  for x in sys.argv[2:]:
    J = json.load(open(f"{D}/cues/{NM[x]}_BEATS.json")); y, _ = sf.read(f"{D}/{NM[x]}.wav"); mu, _ = sf.read(f"{D}/instrumental/{NM[x]}_INSTRUMENTAL.wav"); b = J["beat_s"]; Z = np.load(f"{D}/{x}.npz"); g = float(Z["gain"]); TP = 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()); print(f"==== {x} | TP {TP:.2f} | last 100 ms {q(mu[-4800:]) - q(mu[-int(16*b*SR):]):+.1f} dB against the 4 bars before")
    for nm, d, nb in (("DROP", J["drop_s"], 24), ("DARK", J["dark_drop"], 16)):
        s = slice(int(d * SR), int((d + nb * b) * SR)); mo = mu[s].mean(1); print(f"  {nm}: {M.integrated_loudness(mu[s]):.1f} LUFS, crest {20*np.log10(np.abs(mo).max())-q(mo):.1f}, side/mid {q((mu[s][:,0]-mu[s][:,1])/2)-q(mo):.1f}")
        o = np.array([q(B_(mo, f / 2 ** .5, min(f * 2 ** .5, 23000))) for f in (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000)]); print("     octaves 31..8k:", " ".join("%.0f" % w for w in o - o.max()), " (Kuru -17 0 -4 -13 -13 -11 -16 -20 -25; Tetanus -23 0 -8 -13 -7 -8 -11 -17 -25)")
        lo = B_(mo, 30, 150); T = lambda k: (k // 2 * 2 + (0 if k % 2 == 0 else J["swing"] * 2)) * b / 4; e = np.zeros(16)
        for k in range(nb * 4): i = int(T(k) * SR); e[k % 16] += np.mean(lo[i:i + int(.85 * b / 4 * SR)] ** 2)
        e = 10 * np.log10(e); print("     low end per 16th:", " ".join("%.0f" % w for w in e - e.max()), "| between - on the kicks %+.1f dB" % (10 * np.log10(np.mean(10 ** (e[[2, 3, 6, 7, 10, 11, 14, 15]] / 10)) / np.mean(10 ** (e[::4] / 10)))))
        TU = [k for k in ("b_lead", "b_lead_d", "b_saw", "b_fid", "b_reeds", "b_pluck", "b_lead_dd", "b_lead_low") if k in Z]; lead = sum(Z[k][s] for k in TU).mean(1); rest = sum(Z[k][s] for k in Z if k.startswith("b_") and k not in TU).mean(1); print("     tune over the band, 350-4500 Hz: %+.1f dB" % (q(B_(lead, 350, 4500)) - q(B_(rest, 350, 4500))))
        print("     buses:", " ".join("%s:%.0f" % (k[2:], M.integrated_loudness(Z[k][s]) + 20 * np.log10(g)) for k in Z if k.startswith("b_") and np.isfinite(M.integrated_loudness(Z[k][s])))); print("     ears:", score(mu[s]))
    i = slice(int(.2 * SR), int(3.5 * SR)); V, mm = Z["V"][i].mean(1), Z["mus"][i].mean(1); w = int(.05 * SR); fr = lambda z, a, c: np.array([q(p) for p in B_(z, a, c)[: len(z) // w * w].reshape(-1, w)]); on = fr(V, 300, 4000); m = on > on.max() - 22; print("  narrator over music 300-4000 Hz: median %+.1f, weakest tenth %+.1f dB" % (np.median((on - fr(mm, 300, 4000))[m]), np.percentile((on - fr(mm, 300, 4000))[m], 10)))
    sm = [M.integrated_loudness(mu[int(t * SR):int((t + .42) * SR)]) for t in np.arange(0, 24.6, .4)]; print("  music loudness every .4 s:", " ".join("%.0f" % w for w in sm))
