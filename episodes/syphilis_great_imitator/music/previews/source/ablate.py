"""python3 ablate.py v1: what each bus does to the impression. The listener model (ears.py) hears the stem sum with that bus muted and 4 dB up. A direction finder for the faders, not a judge."""
import sys, os, glob, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import ears
from studio import filt, SR
TMP = os.environ.get("SYPH_TMP", "/tmp/syphilis"); m = importlib.import_module(f"song_{sys.argv[1]}"); B = {}
for f in sorted(glob.glob(f"{TMP}/stems/{m.NAME}/*.wav")): y, _ = sf.read(f); B[os.path.basename(f)[:-4]] = resample_poly(m.TONE(y).mean(1), 1, 3)
T = ears.text(list(ears.TEXT.values()) + ["expensive polished modern dance production", "real violins and harpsichord recorded in a hall"]); K = list(ears.TEXT) + ["exp", "real"]


def score(g):
    y = sum(B[b] * 10 ** (g.get(b, 0) / 20) for b in B); y = np.tanh(y / np.abs(y).max() * 1.5); y = (y / np.sqrt(np.mean(y ** 2)) * .12).astype(np.float32); c = dict(zip(K, 100 * (T @ ears.music(y)))); return np.mean([c["dance!"], c["club"], c["viral"]]) - np.mean([c["bg"], c["game"], c["cine"], c["midi"]]), c


s0, c0 = score({}); print(m.NAME, "base %+.1f" % s0, " ".join("%s %.0f" % q for q in c0.items())); f = lambda c: " ".join("%s%+.0f" % (k, c[k] - c0[k]) for k in ("dance!", "club", "game", "midi", "exp", "real"))
for b in (sys.argv[2:] or B): u, d = score({b: 4}), score({b: -99}); print("  %-7s up %+.1f  out %+.1f | out: %s" % (b, u[0] - s0, d[0] - s0, f(d[1])))
