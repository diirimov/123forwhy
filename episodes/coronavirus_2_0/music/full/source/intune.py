"""python3 intune.py a b c: pitch of the lead stem against the score, note by note (cents, median of the settled part). Needs --stems first."""
import sys, os, json, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, librosa
from scipy.signal import resample_poly
TMP = os.environ.get("CORONA_TMP", "/tmp/corona")
for v in sys.argv[1:]:
    m = importlib.import_module("song_" + v)
    for bus, oc in m.TUNED:
        y, sr = sf.read(f"{TMP}/stems/{m.NAME}/{bus}.wav"); y = resample_poly(y.mean(1), 1, 3); N = json.load(open(f"{TMP}/cues/{m.NAME}_BEATS.json"))["notes"]["lead"]; o = []
        for n in N:
            f = 440 * 2 ** ((n["midi"] + oc - 69) / 12); s = y[int((n["t"] + min(.07, n["dur"] * .4)) * 16000): int((n["t"] + n["dur"] * .95) * 16000)]
            if len(s) < 700 or np.abs(s).max() < 1e-4: continue
            S = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 17)); fr = np.arange(len(S)) * 16000 / (1 << 17); c = np.arange(-120, 121, 3); e = [sum(np.interp(f * h * 2 ** (k / 1200), fr, S) for h in (1, 2, 3)) for k in c]; o.append((int(c[int(np.argmax(e))]), n["bar"], n["step"]))
        a = np.array([q[0] for q in o]); print(v, bus, "median %+d cents, spread %.0f, worst" % (np.median(a), a.std()), sorted(o, key=lambda q: -abs(q[0]))[:5])
