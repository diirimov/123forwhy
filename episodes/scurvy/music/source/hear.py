"""python3 hear.py v1 [bus ...]: what a sound classifier (YAMNet, 521 classes) calls each finished bus. If the bagpipes are not called bagpipes, they are not good enough yet."""
import sys, os, glob, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
import ears
from studio import verb
from scipy.signal import resample_poly
TMP = os.environ.get("SCURVY_TMP", "/tmp/scurvy"); n = importlib.import_module(f"song_{sys.argv[1]}").NAME; SKIP = "kick sub clap snare hat ohat crash boom rise shk tamb ride roll space".split()
for f in sorted(glob.glob(f"{TMP}/stems/{n}/*.wav")):
    b = os.path.basename(f)[:-4]
    if (len(sys.argv) > 2 and b not in sys.argv[2:]) or (len(sys.argv) == 2 and b in SKIP): continue
    y, sr = sf.read(f); y = y + .3 * verb(y, 1.1, .012, 1., 5); y = resample_poly(y.mean(1), 1, 3); y = (y / np.sqrt(np.mean(y ** 2)) * .1).astype(np.float32); ears.yam(y[:16000]); mo, names = ears._c["yam"]
    F = np.array(mo(np.clip(y, -1, 1))[0]); e = np.array([np.mean(y[int(i * 7680): int(i * 7680) + 15360] ** 2) for i in range(len(F))]); F = F[e > e.max() * .05].mean(0); s = dict(zip(names, F)); print("%s %-8s" % (sys.argv[1], b), "  ".join("%s %.0f" % (k[:26], 100 * v) for k, v in sorted(s.items(), key=lambda q: -q[1]) if k not in ("Music", "Musical instrument"))[:170], flush=True)
