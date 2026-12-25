"""python3 same_choir.py a b : is the choir of the drop still the choir of the word 'king'? Both alone: the spectrum in octaves relative to its own total, and what a sound classifier (YAMNet) calls them. Needs --stems of the approved render for the 'king' chord (it is synthesised here again from the score)"""
import sys, os, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, ears
from scipy.signal import resample_poly, butter, sosfiltfilt
from lep import choir
from studio import hp, lp, verb
TMP = os.environ.get("SCROF_TMP", "/tmp/scrofula"); SR = 48000; ears.yam(np.zeros(16000, np.float32)); mo, n = ears._c["yam"]
k = choir([46, 53, 58, 62, 65], 60 / 134 * 1.7, .8, "ah", .25, start=.05, att=.05); k = lp(hp(k, 120), 6000)
if k.ndim == 1: k = np.stack([k, k], 1)
X = {"king chord": k}; [X.update({"drop V1" + v.upper(): sf.read(f"{TMP}/choir_{v}.wav", frames=15 * SR)[0][int(4.5 * SR):]}) for v in sys.argv[1:]]
for name, y in X.items():
    m = y.mean(1); o = np.array([np.mean(sosfiltfilt(butter(4, [f / 2 ** .5, f * 2 ** .5], "band", fs=SR, output="sos"), m) ** 2) for f in (250, 500, 1000, 2000, 4000)]); z = resample_poly(m, 1, 3); z = np.tile(z / np.sqrt(np.mean(z ** 2)) * .1, int(np.ceil(48000 / len(z)))).astype(np.float32); F = np.array(mo(np.clip(z, -1, 1))[0]).mean(0)
    print("%-10s octaves 250..4k:" % name, " ".join("%+.0f" % w for w in 10 * np.log10(o / o.sum())), "| heard as", "  ".join("%s %.0f" % (n[i], 100 * F[i]) for i in np.argsort(-F)[:6]))
