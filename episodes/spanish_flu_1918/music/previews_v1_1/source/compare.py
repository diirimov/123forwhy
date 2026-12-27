"""python3 compare.py NEW_DIR [OLD_DIR] : V1.1 against the original V1, both cut from the drop on and brought to the same loudness"""
import sys, os, warnings; warnings.filterwarnings("ignore"); os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
import numpy as np, soundfile as sf, ears
from scipy.signal import resample_poly
from flu import *
from grit_check import grit_map
NEW = sys.argv[1]; OLD = sys.argv[2] if len(sys.argv) > 2 else "../../previews"; DROP = 9 * 60 / 136; b = 60 / 136; q = lambda z: 10 * np.log10(np.mean(z ** 2) + 1e-14); T = ears.text(list(ears.TEXT.values()) + ["dark electro swing with trumpet"]); E = {}
P = dict(V1=f"{OLD}/music_only/SPANISH_FLU_V1_DEADLY_SWING_MUSIC.wav", V11=f"{NEW}/music_only/SPANISH_FLU_V1_1_DEADLY_SWING_MUSIC.wav")
for n, p in P.items():
    y, _ = sf.read(p); L0 = M.integrated_loudness(y[int(DROP * SR):]); y = y * db(-14 - L0); m = y.mean(1); d = m[int(DROP * SR):]; B_ = lambda x, a, c: bw(x, "band", [a, c], 4, True); low, mid, hi = B_(m, 35, 130), B_(m, 130, 1500), B_(m, 2000, 6000); at = lambda z, t, l: q(z[int(t * SR):int((t + l) * SR)])
    print("== %s (was %.1f LUFS after the drop) crest %.1f dB" % (n, L0, 20 * np.log10(np.abs(d).max()) - q(d)))
    print("   first downbeat, 150 ms: low %.1f body %.1f bite %.1f | peak %.1f | jump over the half second before: low %+.1f, all %+.1f" % (at(low, DROP, .15), at(mid, DROP, .15), at(hi, DROP, .03), 20 * np.log10(np.abs(m[int(DROP * SR):int((DROP + .1) * SR)]).max()), at(low, DROP, .15) - at(low, DROP - .5, .5), at(m, DROP, .2) - at(m, DROP - .5, .5)))
    K = [DROP + k * b for k in range(1, 24)]; f = lambda z: np.mean([at(z, t, .045) for t in K]); g = lambda z: np.mean([at(z, t - .05, .045) for t in K]); print("   every kick: low +%.1f dB over the moment before, bite (2-6k, 12 ms) +%.1f, kick over band %+.1f" % (f(low) - g(low), np.mean([at(hi, t, .012) - at(hi, t - .03, .025) for t in K]), f(low) - f(mid)))
    def prof(z):
        v = np.zeros(16); sw = .6
        for k in range(96): e, r = divmod(k, 2); t = DROP + (2 * e + r * 2 * sw) * b / 4; ln = b / 4 * (2 * sw if r == 0 else 2 - 2 * sw); v[k % 16] += np.mean(z[int(t * SR):int((t + ln) * SR)] ** 2)
        v = 10 * np.log10(v); return " ".join("%3.0f" % x for x in v - v.max())
    print("   low end /16  " + prof(low)); print("   bass 130-400 " + prof(B_(m, 130, 400))); print("   hats 7-13k   " + prof(B_(m, 7000, 13000)))
    o = np.array([q(B_(d, c / 2 ** .5, min(c * 2 ** .5, 23000))) for c in (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000)]); ff, MM, GG = grit_map(d, SR); print("   octaves " + " ".join("%.0f" % w for w in o - o.max()) + " | grit %.1f" % (10 * np.log10(GG.sum() / (MM ** 2).sum())))
    ev = env(B_(d, 200, 6000), .003, .03)[::480]; ev = ev - ev.mean(); ac = np.correlate(ev, ev, "full")[len(ev) - 1:]; ac /= ac[0]; print("   pulse: one beat %.2f, half bar %.2f, bar %.2f" % tuple(ac[int(round(k * b * 100)) - 1:int(round(k * b * 100)) + 2].max() for k in (1, 2, 4)))
    x = resample_poly(d, 1, 3); e = []
    for a, l in ((0, 6), (0, 9), (3, 6)): z = x[a * 16000:(a + l) * 16000]; e.append(ears.music((z / np.sqrt(np.mean(z ** 2)) * .12).astype(np.float32)))
    E[n] = np.mean(e, 0) / np.linalg.norm(np.mean(e, 0)); c = dict(zip(list(ears.TEXT) + ["style"], 100 * T @ E[n])); print("   listener model: dance %.0f club %.0f viral %.0f | background %.0f game %.0f midi %.0f | electro swing %.0f" % (c["dance!"], c["club"], c["viral"], c["bg"], c["game"], c["midi"], c["style"]))
print("== likeness of the two in the ear of the music network: %.3f (1 = the same track)" % (E["V1"] @ E["V11"]))
a, _ = sf.read(f"{OLD}/SPANISH_FLU_V1_DEADLY_SWING.wav"); c, _ = sf.read(f"{NEW}/SPANISH_FLU_V1_1_DEADLY_SWING.wav"); i = int(DROP * SR) - 48 - 240; print("== opening: largest difference in the first %.3f s: %g" % (i / SR, np.abs(a[:i] - c[:i]).max()))
