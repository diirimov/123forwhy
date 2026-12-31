"""python3 crowd.py SPEECH_COMMANDS_DIR : short distant crowd shouts made of many REAL voices.
Source: Google Speech Commands v0.02 test set (CC BY 4.0, Warden 2018). Each shout = 28 different speakers saying
"go" / "yes", onsets aligned within 60 ms, spread across the stereo field, set back with a short room."""
import glob, os, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from y2k import SR, SAMPLES, hall, hp, lp, st, rng, ends, db

D = sys.argv[1]
os.makedirs(SAMPLES, exist_ok=True)
for k, word in enumerate(("go", "yes")):
    takes, seen = [], set()
    for p in sorted(glob.glob(f"{D}/{word}/*.wav")):
        who = os.path.basename(p).split("_")[0]
        x, sr = sf.read(p)
        a = np.abs(x)
        if who in seen or a.max() < .25 or a.max() > .98:
            continue
        on = np.where(a > .2 * a.max())[0]
        d = (on[-1] - on[0]) / sr
        noise = np.sqrt(np.mean(x[:int(.05 * sr)] ** 2))
        if not (.18 < d < .5) or noise > .006:          # clean, short, shouted-length takes only
            continue
        seen.add(who)
        takes.append((float(np.sqrt(np.mean(x[on[0]:on[-1]] ** 2))), p, on[0], on[-1], sr))
    takes.sort(reverse=True)          # the most energetic voices
    r = rng("crowd", word)
    y = np.zeros((int(1.6 * SR), 2))
    for j, (rms, p, a0, a1, sr) in enumerate(takes[:28]):
        x, _ = sf.read(p)
        x = x[max(a0 - int(.03 * sr), 0):a1 + int(.06 * sr)]
        x = resample_poly(x, 3, 1)
        x = ends(x / rms * .05, .008, .04)
        i = int((.02 + r.uniform(0, .06)) * SR)
        y[i:i + len(x)] += st(x, r.uniform(-.9, .9))
    y = lp(hp(y, 220), 5200)
    y = y * db(-4) + hall(y, 1.1, .018, 9, 300, 4500) * db(-3)
    y = ends(y / np.abs(y).max() * .7, .002, .2)
    sf.write(f"{SAMPLES}/crowd_{k}.flac", y, SR, subtype="PCM_24")
    print(word, len(takes), "speakers available, used", min(28, len(takes)))
