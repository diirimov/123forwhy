"""casting: python3 cast.py WORD DIR [N]  -> ranks every take of a word (clean, loud, clear, lively) and prints the best, men and women apart"""
import sys, glob, os, json, numpy as np, soundfile as sf, warnings
from multiprocessing import Pool
warnings.filterwarnings("ignore")


def look(p):
    try:
        import parselmouth as pm
        y, sr = sf.read(p); y = y if y.ndim == 1 else y.mean(1)
        if sr != 16000: from scipy.signal import resample_poly; y = resample_poly(y, 16000, sr); sr = 16000
        nz = np.where(np.abs(y) > 2e-4)[0]
        if len(nz) < 2400: return None
        y = y[nz[0]:nz[-1] + 1]; y = y / (np.abs(y).max() + 1e-9); e = np.sqrt(np.convolve(y ** 2, np.ones(320) / 320, "same")); act = e > .18 * e.max(); a, b = np.argmax(act), len(act) - np.argmax(act[::-1]); d = (b - a) / sr
        if not .10 < d < .75: return None
        fl = np.percentile(e, 6); snr = 20 * np.log10(e.max() / (fl + 1e-6)); s = pm.Sound(y, 16000); pt = s.to_pitch_ac(.01, 70, very_accurate=False, pitch_ceiling=500).selected_array["frequency"]; v = pt[pt > 0]
        if len(v) < 6: return None
        h = s.to_harmonicity_cc(.01, 75).values[0]; h = np.mean(h[h > -100]) if np.any(h > -100) else 0; w = y[a:b]; S = np.abs(np.fft.rfft(w * np.hanning(len(w)), 1 << 15)) ** 2; f = np.fft.rfftfreq(1 << 15, 1 / 16000); hi = 10 * np.log10(S[(f > 2000) & (f < 7000)].sum() / S[(f > 100) & (f < 1000)].sum() + 1e-9); air = 10 * np.log10(S[(f > 5000)].sum() / S.sum() + 1e-9); mv = 12 * np.log2(np.percentile(v, 90) / np.percentile(v, 10))
        sc = min(snr, 45) * .06 + min(h, 20) * .10 + np.clip(hi + 14, 0, 12) * .10 + min(mv, 9) * .06 + np.clip(air + 40, 0, 20) * .03
        return dict(p=p, f0=float(np.median(v)), d=round(d, 3), snr=round(float(snr), 1), hnr=round(float(h), 1), hi=round(float(hi), 1), move=round(float(mv), 1), score=round(float(sc), 2))
    except Exception: return None


if __name__ == "__main__":
    w, d = sys.argv[1:3]; n = int(sys.argv[3]) if len(sys.argv) > 3 else 6; fs = sorted(glob.glob(f"{d}/{w}/*"))[:1400]
    with Pool(4) as P: R = [r for r in P.map(look, fs, chunksize=16) if r]
    for g, lo, hi in (("women", 165, 340), ("men", 75, 160)):
        for r in sorted((r for r in R if lo <= r["f0"] < hi), key=lambda z: -z["score"])[:n]: print(w, g, r["score"], "f0 %.0f d %.2f snr %.0f hnr %.0f hi %.0f move %.1f" % (r["f0"], r["d"], r["snr"], r["hnr"], r["hi"], r["move"]), os.path.basename(r["p"]))
