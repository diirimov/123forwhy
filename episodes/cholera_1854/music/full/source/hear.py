"""python3 hear.py DRAFTDIR [REF.wav ...] : a sound classifier (YAMNet, 521 classes) that has never seen the score listens to the drop of every draft, to its tune alone and to the opening. It is used to catch what must not be there: voices, car horns, sirens, 'video game'"""
import os, sys, csv, warnings; warnings.filterwarnings("ignore")
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"; os.environ["CUDA_VISIBLE_DEVICES"] = "-1"; os.environ["TF_USE_LEGACY_KERAS"] = "1"
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
M = os.path.expanduser("~/.cache/hms/models"); sys.path.insert(0, M)
import yamnet as Y, params as P
m = Y.yamnet_frames_model(P.Params()); m.load_weights(f"{M}/yamnet.h5"); names = [r["display_name"] for r in csv.DictReader(open(f"{M}/yamnet_class_map.csv"))]
VOX = [i for i, n in enumerate(names) if n in ("Speech", "Singing", "Choir", "Chant", "Humming", "Screaming", "Shout", "Yell", "Child singing", "Female singing", "Male singing", "Vocal music", "A capella", "Cough", "Groan", "Wail, moan", "Laughter", "Synthetic singing", "Child speech, kid speaking", "Children shouting")]
def ear(y):
    y = y.mean(1) if y.ndim == 2 else y; y = resample_poly(y, 1, 3); y = (y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * .1).astype(np.float32); s = np.array(m(np.clip(y, -1, 1))[0]); a = s.mean(0); o = np.argsort(-a)[:11]; v = VOX[int(np.argmax(s[:, VOX].max(0)))]; return ", ".join("%s %.0f" % (names[i], 100 * a[i]) for i in o) + "  || loudest voice-like: %s %.0f" % (names[v], 100 * s[:, v].max())
MOD = dict(v1="v1_waltz", v2="v2_blackwater", v3="v3_lastdrink")
for x in MOD:
    Z = np.load(f"{sys.argv[1]}/{x}.npz"); mod = __import__(MOD[x]); d = int(mod.C.drop * 48000); print(f"== {x}\n  drop    ", ear(Z["mus"][d:]), "\n  tune    ", ear(sum(Z["b_" + k] for k in mod.TUNE)[d:]), "\n  opening ", ear(Z["mus"][:d]))
for p in sys.argv[2:]: y, _ = sf.read(p, start=int(5.4 * 48000), frames=11 * 48000); print(os.path.basename(p), ear(y))
