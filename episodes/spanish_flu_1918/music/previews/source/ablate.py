"""python3 ablate.py DIR v1 : single changes on the finished buses, judged by the listener model (MusicCoCa): dance score, 'video game / cheap midi', and the style it was meant to be. A direction finder, not proof."""
import sys, os, warnings; warnings.filterwarnings("ignore"); os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
import numpy as np, soundfile as sf, ears
from scipy.signal import resample_poly
STYLE = dict(v1="dark electro swing with trumpet", v2="dark dance track with staccato strings and deep bass", v3="ragtime piano electro house dance track")
D, v = sys.argv[1:3]; Z = np.load(f"{D}/{v}.npz"); K = [k[2:] for k in Z if k.startswith("b_") and not k.startswith("b_i_")]; d = {"v1": 3.971, "v2": 4.030, "v3": 3.913}[v]; X = {k: Z["b_" + k][int(d * 48000):].astype(float) for k in K}
DR = [k for k in K if k in "kick clap hats ride snare rim shaker tamb block rope".split()]; TESTS = {"base": {}}
for a in sys.argv[3:]:
    q = {}
    for p in a.split(","): k, g = p.split("="); [q.__setitem__(x, float(g)) for x in (DR if k == "drums" else [k])]
    TESTS[a] = q
if len(sys.argv) == 3: TESTS |= {f"-{k}": {k: -99.} for k in K if k not in ("hall", "room", "echo", "impact", "kick")}
T = ears.text(list(ears.TEXT.values()) + [STYLE[v]]); g0 = float(Z["gain"])
for n, q in TESTS.items():
    y = sum(x * 10 ** (q.get(k, 0) / 20) for k, x in X.items() if q.get(k, 0) > -90) * g0; y = np.tanh(y / .8) * .8; m = resample_poly(y.mean(1), 1, 3); c = []
    for st, L in ((0, 6), (0, 8), (0, 10), (3, 7)): z = m[st * 16000: (st + L) * 16000]; z = (z / np.sqrt(np.mean(z ** 2)) * .12).astype(np.float32); c.append(T @ ears.music(z))
    c = dict(zip(list(ears.TEXT) + ["style"], 100 * np.mean(c, 0))); print("%-34s SCORE %+5.1f  dance %.0f club %.0f viral %.0f | bg %.0f game %.0f midi %.0f | style %.0f" % (n, np.mean([c["dance!"], c["club"], c["viral"]]) - np.mean([c["bg"], c["game"], c["cine"], c["midi"]]), c["dance!"], c["club"], c["viral"], c["bg"], c["game"], c["midi"], c["style"]), flush=True)
