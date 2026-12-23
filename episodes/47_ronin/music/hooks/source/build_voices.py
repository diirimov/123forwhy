"""Cut the samurai voices from REAL recordings (Google Speech Commands v0.02, CC BY 4.0): one-second takes of many
different people. No speech synthesis. Scans the takes, keeps deep, clean, forceful male voices (one take
per speaker), and cuts   HA <- "house"/"happy" up to the vowel's end,   OH <- the vowel of "go".
usage: SC_DIR=... python3 build_voices.py   ->  ../samples/voices/{ha,oh}_NN.wav"""
import os, glob
import numpy as np, soundfile as sf
from multiprocessing import Pool
from scipy import signal
D = os.environ.get("SC_DIR", ""); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../samples/voices")
SRC = 16000

def f0track(y, hop=160, win=640):
    o = []
    for i in range(0, len(y) - win, hop):
        s = y[i:i + win] * np.hanning(win); r = np.sqrt(np.mean(s ** 2))
        a = np.fft.irfft(np.abs(np.fft.rfft(s, 2048)) ** 2); L = np.arange(50, 229)
        a = a / (a[0] + 1e-12); k = L[np.argmax(a[L])]; o.append((r, SRC / k, a[k]))
    return np.array(o)

def scan(p):
    y, _ = sf.read(p)
    if len(y) < 15000 or np.max(np.abs(y)) > 0.995: return None      # skip clipped takes
    T = f0track(y); r = T[:, 0]; pk = r.max()
    if pk < 0.02: return None
    noise = np.percentile(r, 15); v = (r > pk * .3) & (T[:, 2] > .45)
    if v.sum() < 9: return None
    f0 = np.median(T[v, 1]); snr = 20 * np.log10(pk / (noise + 1e-6))
    if not 75 < f0 < 175 or snr < 30: return None
    i = np.where(v)[0]
    runs = np.split(i, np.where(np.diff(i) > 2)[0] + 1); w = max(runs, key=len) if "happy" not in p else runs[0]
    a, b = w[0] * 160, w[-1] * 160 + 640
    s = y[a:b]; S = np.abs(np.fft.rfft(s * np.hanning(len(s)))) ** 2; f = np.fft.rfftfreq(len(s), 1 / SRC)
    tilt = 10 * np.log10(S[(f > 900) & (f < 4000)].sum() / S[(f > 80) & (f < 900)].sum())   # effort: shouting is bright
    return p, float(f0), float(snr), float(tilt), int(a), int(b)

def cut(word_ha, m):
    p, f0, snr, tilt, a, b = m; y, _ = sf.read(p)
    y = signal.sosfilt(signal.butter(2, 70, "high", fs=SRC, output="sos"), y)
    if word_ha:  a0 = max(a - int(.07 * SRC), 0); b = min(b, a + int(.26 * SRC))          # keep the real "h"
    else:        a0 = a + int(.012 * SRC); b = min(b, a + int(.34 * SRC))
    s = signal.resample_poly(y[a0:b], 3, 1); n = len(s)
    fi = 120 if word_ha else 480; s[:fi] *= np.linspace(0, 1, fi); fo = int(.035 * 48000)
    s[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
    return s / np.max(np.abs(s)) * .9, (a - a0) / SRC if word_ha else 0.0

if __name__ == "__main__":
    import json; os.makedirs(OUT, exist_ok=True); meta = {}
    with Pool(4) as pool:
        for nm, words in (("ha", ("house", "happy")), ("oh", ("go",))):
            fs = sorted(sum((glob.glob(f"{D}/{w}/*.wav") for w in words), []))
            M = [m for m in pool.map(scan, fs, 64) if m]
            M.sort(key=lambda m: -(m[3] + .10 * m[2] - .03 * abs(m[1] - 125)))
            seen, k = set(), 0
            for m in M:
                spk = os.path.basename(m[0]).split("_")[0]
                if spk in seen: continue
                seen.add(spk); y, lead = cut(nm == "ha", m); fn = f"{nm}_{k:02d}.wav"
                sf.write(f"{OUT}/{fn}", y, 48000, subtype="PCM_16")
                meta[fn] = dict(src="/".join(m[0].split("/")[-2:]), f0=round(m[1], 1), lead=round(lead, 4), tilt=round(m[3], 1), snr=round(m[2], 1), len=round(len(y) / 48000, 3)); k += 1
                if k == 24: break
            print(nm, len(fs), "scanned", len(M), "usable")
    json.dump(meta, open(f"{OUT}/voices.json", "w"), indent=1)
    for k, v in meta.items(): print(k, v)
