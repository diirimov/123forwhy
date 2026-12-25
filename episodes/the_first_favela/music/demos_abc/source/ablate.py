"""python3 ablate.py v1 [start] [bus,bus,...]: what each bus does to the impression. The listener model (ears.py) hears 15 s of the stem sum with that bus muted and 4 dB up. A direction finder for the faders, not a judge."""
import sys, os, glob, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import ears
from studio import SR
TMP = os.environ.get("CENSUS_TMP", "/tmp/census"); m = importlib.import_module(f"song_{sys.argv[1]}"); B = {}; t0 = float(sys.argv[2]) if len(sys.argv) > 2 else 5.4
for f in sorted(glob.glob(f"{TMP}/stems/{m.NAME}/*.wav")): y, _ = sf.read(f, start=int(t0 * SR), frames=10 * SR); B[os.path.basename(f)[:-4]] = resample_poly(m.TONE(y).mean(1), 1, 3)
T = ears.text(list(ears.TEXT.values()) + ["expensive polished modern dance production", "medieval folk instruments"]); K = list(ears.TEXT) + ["exp", "medi"]


def score(g):
    y = sum(B[b] * 10 ** (g.get(b, 0) / 20) for b in B); y = np.tanh(y / np.abs(y).max() * 1.5); y = (y / np.sqrt(np.mean(y ** 2)) * .12).astype(np.float32); c = dict(zip(K, 100 * (T @ ears.music(y)))); return np.mean([c["dance!"], c["club"], c["viral"]]) - np.mean([c["bg"], c["game"], c["cine"], c["midi"]]), c


s0, c0 = score({}); print(m.NAME, "at", t0, "base %+.1f" % s0, " ".join("%s %.0f" % q for q in c0.items())); f = lambda c: " ".join("%s%+.0f" % (k, c[k] - c0[k]) for k in ("dance!", "club", "game", "midi", "exp", "medi"))
ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else list(B)
for b in ONLY:
    if np.abs(B[b]).max() < 1e-4: continue
    u, d = score({b: 4}), score({b: -99}); print("  %-7s up %+.1f  out %+.1f | out: %s" % (b, u[0] - s0, d[0] - s0, f(d[1])))
