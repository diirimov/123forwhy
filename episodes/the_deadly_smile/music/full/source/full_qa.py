"""python3 full_qa.py WAV_DIR [APPROVED_HOOK_WAV] : the full song, section by section, with the hook's own meters (run in parallel)"""
import os, sys, json
for v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS"): os.environ[v] = "1"
import numpy as np, soundfile as sf, pyloudnorm as pyln
from multiprocessing import Pool
from scipy.signal import resample_poly, butter, sosfilt
import ds_qa as Q, dd_samp as S
D = sys.argv[1]; NAME = "THE_DEADLY_SMILE"; c = json.load(open(f"{D}/cues/{NAME}_BEATS.json")); BAR = 240 / c["bpm"]; M = lambda y: pyln.Meter(48000).integrated_loudness(y)
SEC = [("hook", 2, 8), ("creep", 8, 12), ("wires", 12, 16), ("grin II", 16, 24), ("spasm", 24, 28), ("grin III", 28, 31), ("smile/coda", 31, 34)]


def one(z):
    n, a, b = z; y, sr = sf.read(f"{D}/{NAME}.wav", start=int(a * BAR * 48000), stop=int(b * BAR * 48000)); g, r = Q.between(y, sr, c["bpm"], False, (0, b - a)); ns = [dict(q, t=q["t"] - a * BAR) for q in c["notes"]["lead"] if a * BAR - .01 <= q["t"] < b * BAR - .2]; h, t = Q.ear(y, ns); S_ = np.abs(np.fft.rfft(y.mean(1))) ** 2; f = np.fft.rfftfreq(len(y), 1 / sr); e = lambda lo, hi: 10 * np.log10(S_[(f > lo) & (f < hi)].sum() / S_.sum())
    return f"{n:11s} bars {a + 1:2d}-{b:2d}  {M(y):6.1f} LUFS | between-vs-on kicks {g:5.1f} dB | pulse full {r[1]:.2f} | ear {100 * h:3.0f}/{100 * t:3.0f} % of {len(ns)} | phone {M(sosfilt(butter(4, [350, 9000], 'band', fs=sr, output='sos'), y, axis=0)) - M(y):5.1f} | harsh {e(3000, 8000):5.1f}"


def pitch(tr):
    x, sr = sf.read(f"{D}/stems/{NAME}/{'lead' if tr == 'lead' else 'bass'}.flac"); x = x.mean(1); er = []
    for z in c["notes"][tr]:
        if z["dur"] < .14: continue
        i = int((z["t"] + min(.06, z["dur"] * .4)) * sr); q = x[i:i + int(min(z["dur"] * .55, .3) * sr)]; q = np.pad(q, (0, max(0, 16000 - len(q)))); er.append((100 * (S.f0_near(q, z["midi"], 0, .33)[0] - z["midi"]), z["t"], z["midi"]))
    v = [e[0] for e in er]; return f"{tr}: median {np.median(v):+.0f} c, beyond 35 c {sum(abs(e) > 35 for e in v)} of {len(v)}: {[(round(t, 2), m, int(e)) for e, t, m in er if abs(e) > 35][:8]}"


if __name__ == "__main__":
    y, sr = sf.read(f"{D}/{NAME}.wav")
    with Pool(4) as P: s = P.map_async(one, SEC, 1); p = P.map_async(pitch, ["lead", "bass"]); print("\n".join(s.get())); print("\n".join(p.get()))
    print("per bar LUFS", " ".join("%.1f" % M(y[int(b * BAR * sr):int((b + 1) * BAR * sr)]) for b in range(34)), "| final %.1f" % M(y[int(34 * BAR * sr):]))
    print("integrated %.2f LUFS, true peak %.2f dBTP, %d frames = %.3f s, last 50 ms %.1f dBFS" % (M(y), 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()), len(y), len(y) / sr, 20 * np.log10(np.abs(y[-2400:]).max() + 1e-9)))
    if len(sys.argv) > 2:
        a, _ = sf.read(sys.argv[2]); n = int(15.2 * sr); u, v = a[:n].ravel(), y[:n].ravel(); k = np.dot(u, v) / np.dot(u, u); print("opening vs the approved demo: correlation %.5f, level %.2f dB" % (np.corrcoef(u, v)[0, 1], 20 * np.log10(k)))
