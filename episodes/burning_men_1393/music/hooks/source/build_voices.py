"""Cut the crowd's voices from REAL recordings of many different men (Google Speech Commands v0.02, CC BY 4.0).
No speech synthesis and no voice model.
    HEY <- the breathed 'h' of a man's "house"/"happy" + the open vowel of the SAME man's "eight" (cut before the t)
    HO  <- the same 'h' + the vowel of his "go"
Keeps clean, forceful, low takes, one per speaker.   usage: SC_DIR=... python3 build_voices.py"""
import os, glob, json
from multiprocessing import Pool
import numpy as np, soundfile as sf
from scipy import signal
D = os.environ.get("SC_DIR", ""); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../samples/voices"); SR = 16000


def track(y, hop=80, win=512):
    w = np.hanning(win); o = []
    for i in range(0, len(y) - win, hop):
        s = y[i:i + win] * w; a = np.fft.irfft(np.abs(np.fft.rfft(s, 2048)) ** 2); L = np.arange(50, 229); a = a / (a[0] + 1e-12)
        k = L[np.argmax(a[L])]; o.append((np.sqrt(np.mean(s ** 2)), SR / k, a[k]))
    return np.array(o)


def scan(p):
    y, _ = sf.read(p)
    if len(y) < 14000 or np.max(np.abs(y)) > .995: return None
    T = track(y); r = T[:, 0]; pk = r.max(); v = (r > pk * .22) & (T[:, 2] > .42)
    if pk < .015 or v.sum() < 18: return None
    f0 = float(np.median(T[v, 1])); snr = 20 * np.log10(pk / (np.percentile(r, 12) + 1e-6))
    if not 78 < f0 < 172 or snr < 26: return None
    runs = np.split(np.where(v)[0], np.where(np.diff(np.where(v)[0]) > 3)[0] + 1); w = runs[0] if "happy" in p else max(runs, key=len)
    a, b = int(w[0] * 80 + 200), int(w[-1] * 80 + 340); s = y[a:b]
    S = np.abs(np.fft.rfft(s * np.hanning(len(s)))) ** 2; f = np.fft.rfftfreq(len(s), 1 / SR)
    tilt = 10 * np.log10(S[(f > 900) & (f < 4000)].sum() / S[(f > 80) & (f < 900)].sum())
    return dict(p=p, f0=f0, snr=float(snr), tilt=float(tilt), a=a, b=b)


def h_of(m):
    y, _ = sf.read(m["p"]); h = y[max(m["a"] - int(.085 * SR), 0): m["a"] + int(.006 * SR)]
    return signal.sosfilt(signal.butter(2, 180, "high", fs=SR, output="sos"), h)


def cut(v, hm):
    y, _ = sf.read(v["p"]); y = signal.sosfiltfilt(signal.butter(2, 75, "high", fs=SR, output="sos"), y)
    a, b = v["a"], min(v["b"], v["a"] + int(.36 * SR)); x = y[a:b].copy(); x /= np.max(np.abs(x))
    h = h_of(hm); e = np.sqrt(np.mean(h[len(h) // 2:] ** 2)) + 1e-9; h = h / e * .085 * np.linspace(.15, 1, len(h)) ** 1.5
    q = int(.010 * SR); n = len(h) + len(x) - q; o = np.zeros(n); o[:len(h)] += h * np.r_[np.ones(len(h) - q), np.linspace(1, 0, q)]
    x[:q] *= np.linspace(0, 1, q); o[len(h) - q:] += x
    o = signal.resample_poly(o, 3, 1); f = int(.03 * 48000); o[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    return o / np.max(np.abs(o)) * .9, (len(h) - q) / SR


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); g = lambda *w: sorted(sum((glob.glob(f"{D}/{x}/*.wav") for x in w), []))
    spk = lambda m: os.path.basename(m["p"]).split("_")[0]
    with Pool(4) as P:
        H, E, G = ([m for m in P.map(scan, fs, 48) if m] for fs in (g("house", "happy"), g("eight"), g("go")))
    hs = {}
    for m in sorted(H, key=lambda m: -m["snr"]): hs.setdefault(spk(m), m)
    meta = {}
    for nm, V in (("hey", E), ("ho", G)):
        V = [m for m in V if spk(m) in hs and m["b"] - m["a"] > (.15 if nm == "hey" else .14) * SR and abs(12 * np.log2(m["f0"] / hs[spk(m)]["f0"])) < 6]
        V.sort(key=lambda m: -(m["tilt"] + .09 * m["snr"] - .035 * abs(m["f0"] - 128))); seen, k = set(), 0
        for m in V:
            if spk(m) in seen: continue
            seen.add(spk(m)); y, lead = cut(m, hs[spk(m)]); fn = f"{nm}_{k:02d}.wav"; sf.write(f"{OUT}/{fn}", y, 48000, subtype="PCM_16")
            meta[fn] = dict(src="/".join(m["p"].split("/")[-2:]), h_src="/".join(hs[spk(m)]["p"].split("/")[-2:]), f0=round(m["f0"], 1), lead=round(lead, 4), tilt=round(m["tilt"], 1), snr=round(m["snr"], 1), len=round(len(y) / 48000, 3)); k += 1
            if k == 28: break
        print(nm, len(V), "usable speakers' takes ->", k)
    json.dump(meta, open(f"{OUT}/voices.json", "w"), indent=1)
    for k, v in meta.items(): print(k, v["src"], v["f0"], v["lead"], v["tilt"], v["snr"], v["len"])
