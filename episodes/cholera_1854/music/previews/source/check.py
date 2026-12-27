"""python3 check.py DIR v1 v2 v3 : numbers of the drafts written by render.py --tmp DIR"""
import sys, json, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from ch import *
q = lambda z: 10 * np.log10(np.mean(z ** 2) + 1e-12); D = sys.argv[1]; B_ = lambda x, a, b: bw(x, "band", [a, b], 4, True)
NM = dict(v1="CHOLERA_V1_POISONED_WALTZ", v2="CHOLERA_V2_BLACK_WATER", v3="CHOLERA_V3_THE_LAST_DRINK")
for x in sys.argv[2:]:
    J = json.load(open(f"{D}/cues/{NM[x]}_BEATS.json")); y, _ = sf.read(f"{D}/{NM[x]}.wav"); mu, _ = sf.read(f"{D}/music_only/{NM[x]}_MUSIC.wav"); d = J["drop_s"]; b = J["beat_s"]; Z = np.load(f"{D}/{x}.npz"); g = float(Z["gain"]); s = slice(int(d * SR), int((d + 16 * b) * SR)); mo = mu[s].mean(1); TP = 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max())
    print(f"== {x} drop {d} | TP {TP:.2f} | drop 4 bars {M.integrated_loudness(mu[s]):.1f} LUFS crest {20*np.log10(np.abs(mo).max())-q(mo):.1f} | L/R {q(mu[s][:,0])-q(mu[s][:,1]):+.1f} dB, side/mid {q((mu[s][:,0]-mu[s][:,1])/2)-q(mo):.1f}")
    o = np.array([q(B_(mo, f / 2 ** .5, min(f * 2 ** .5, 23000))) for f in (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000)]); print("   octaves 31..8k:", " ".join("%.0f" % w for w in o - o.max()), "  (Kuru -17 0 -4 -13 -13 -11 -16 -20 -25; Tetanus -23 0 -8 -13 -7 -8 -11 -17 -25; Scrofula -16 0 -7 -9 -6 -3 -11 -14 -20)")
    lo = B_(mo, 30, 150); T = lambda k: (k // 2 * 2 + (0 if k % 2 == 0 else J["swing"] * 2)) * b / 4; e = np.zeros(16)
    for k in range(64): i = int(T(k) * SR); e[k % 16] += np.mean(lo[i:i + int(.85 * b / 4 * SR)] ** 2)
    e = 10 * np.log10(e); print("   low end per 16th:", " ".join("%.0f" % w for w in e - e.max()))
    T_ = ["b_" + k for k in __import__(dict(v1="v1_waltz", v2="v2_blackwater", v3="v3_lastdrink")[x]).TUNE]; lead = sum(Z[k][s] for k in T_).mean(1); rest = sum(Z[k][s] for k in Z if k.startswith("b_") and k not in T_ + ["b_hall", "b_room", "b_echo"]).mean(1); l, r = B_(lead, 350, 4500), B_(rest, 350, 4500); print("   tune over the band, 350-4500 Hz: %+.1f dB" % (q(l) - q(r)))
    print("   buses LUFS in the drop:", " ".join("%s:%.0f" % (k[2:], M.integrated_loudness(Z[k][s]) + 20 * np.log10(g)) for k in Z if k.startswith("b_") and np.isfinite(M.integrated_loudness(Z[k][s]))))
    i = slice(int(.15 * SR), int((d - .05) * SR)); V, mm = Z["V"][i].mean(1), Z["mus"][i].mean(1); w = int(.05 * SR); fr = lambda z, a, c: np.array([q(p) for p in B_(z, a, c)[: len(z) // w * w].reshape(-1, w)]); on = fr(V, 300, 4000); m = on > on.max() - 22; print("   narrator over music 300-4000 Hz: median %+.1f, weakest tenth %+.1f dB; music under him %.1f LUFS, narrator %.1f" % (np.median((on - fr(mm, 300, 4000))[m]), np.percentile((on - fr(mm, 300, 4000))[m], 10), M.integrated_loudness(Z["mus"][i]), M.integrated_loudness(Z["V"][i])))
    sm = [M.integrated_loudness(mu[int(t * SR):int((t + .4) * SR)]) for t in np.arange(0, 14.6, .4)]; print("   music loudness every .4 s:", " ".join("%.0f" % w for w in sm))
    print("   last 100 ms %.1f dB against the 4 bars before; last sample %.4f" % (q(mu[-4800:]) - q(mu[-int(16*b*SR):]), abs(y[-1]).max()))
