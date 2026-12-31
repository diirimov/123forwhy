"""python3 people.py SPEECH_COMMANDS_DIR : the New Year's crowd, made only of REAL recorded voices.
Google Speech Commands v0.02 (Warden 2018, CC BY 4.0). For each number the most energetic clean takes of ~110 different
people, set on one common vowel onset with a human spread, a few near, most far, in one outdoor space.
Writes ../samples/count_{5..1}.flac and ../samples/cheer.flac (hundreds of 'wow', 'yes', 'happy', 'go')."""
import glob, os, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from y2k import SR, SAMPLES, hall, hp, lp, bp, st, rng, ends, db
from dsp import filt
D = sys.argv[1]


def takes(word, lo=.18, hi=.75):
    best = {}
    for p in sorted(glob.glob(f"{D}/{word}/*.wav")):
        who = os.path.basename(p).split("_")[0]
        x, sr = sf.read(p)
        a = np.abs(x)
        if len(x) < 8000 or a.max() < .3 or (a > .985).sum() > 3:
            continue
        f = 160
        e = np.sqrt((x[:len(x) // f * f].reshape(-1, f) ** 2).mean(1))
        on = np.where(e > .22 * e.max())[0]
        i, j = on[0], on[-1]
        floor = np.percentile(e, 12)
        if not (lo < (j - i) * .01 < hi) or floor > .035 * e.max() or i < 3:
            continue
        seg = x[i * f:(j + 1) * f]
        S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2
        fr = np.fft.rfftfreq(len(seg), 1 / sr)
        # a raised voice carries much more of its power at 1-4 kHz than a speaking voice
        eff = S[(fr > 1000) & (fr < 4000)].sum() / (S[(fr > 100) & (fr < 1000)].sum() + 1e-9)
        sc = np.log(eff + 1e-6) + .8 * np.log(e.max() + 1e-6)
        if who not in best or sc > best[who][0]:
            best[who] = sc, p, i * f, (j + 1) * f
    return sorted(best.values(), reverse=True)


def one(q, r, tight):
    _, p, a, b = q
    x, sr = sf.read(p)
    x = x[max(a - 480, 0):b + 1600]
    x = ends(resample_poly(x, 3, 1), .006, .05)
    k = int(.03 * SR)
    return x / (np.sqrt(np.mean(x[k:] ** 2)) + 1e-9) * .05, k


for num, word in ((5, "five"), (4, "four"), (3, "three"), (2, "two"), (1, "one")):
    T = takes(word)
    r = rng("count", word)
    n = min(110, len(T))
    near, far = np.zeros((int(1.9 * SR), 2)), np.zeros((int(1.9 * SR), 2))
    for j, q in enumerate(T[:n]):
        x, k = one(q, r, j < 14)
        i = int((.10 + np.clip(r.normal(0, .016 if j < 14 else .030), -.05, .08)) * SR) - k
        dst, g = (near, r.uniform(.8, 1.25)) if j < 14 else (far, r.uniform(.5, 1.1))
        dst[i:i + len(x)] += g * st(x, r.uniform(-.55, .55) if j < 14 else r.uniform(-1, 1))
    near, far = hp(near, 170), lp(hp(far, 220), 6000)
    near, far = near / np.sqrt((near ** 2).mean()), far / np.sqrt((far ** 2).mean())
    y = .75 * near + .85 * far
    y = filt(y, "peak", 2400, .8, 2.5)
    y = y + .55 * hall(y, 1.0, .022, 12, 300, 5200) / 1.
    sf.write(f"{SAMPLES}/count_{num}.flac", ends(y / np.abs(y).max() * .8, .002, .25), SR, subtype="PCM_24")
    print(word, "speakers passing", len(T), "used", n)
r = rng("cheer")
n = int(9 * SR)
y = np.zeros((n + 2 * SR, 2))
pool = [(w, q) for w in ("wow", "yes", "happy", "go") for q in takes(w, .2, .85)[:260]]
for j in range(1500):
    w, q = pool[r.integers(len(pool))]
    x, k = one(q, r, False)
    t = r.uniform(0, 9) if j > 320 else abs(r.normal(0, .30))          # everybody at once, then waves
    i = int(t * SR)
    m = len(y[i:i + len(x)])
    y[i:i + m] += r.uniform(.3, 1.) * st(x[:m], r.uniform(-1, 1))
y = lp(hp(y, 250), 5200)[:n]
y = y / np.sqrt((y ** 2).mean())
y = y + .8 * hall(y, 1.4, .03, 13, 350, 4500)
sf.write(f"{SAMPLES}/cheer.flac", ends(y / np.abs(y).max() * .8, .004, 1.), SR, subtype="PCM_24")
print("cheer pool", len(pool))
