"""python3 ds_qa.py DIR [a b c] : measures the previews and, with REF_DIR set, the reference masters with the SAME meters.
groove (low end between the kicks), pulse, tune clarity, brightness, grit, phone proxy, mono, per-bar loudness, stem levels,
lead / bass pitch against the score, clashes, and 'the stranger's ear': Spotify's basic-pitch network (ONNX) listens to the
finished mix only; we count how many of the written lead notes it hears, and how many it ranks first in the lead's register."""
import sys, os, json, glob, functools
for _v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS"): os.environ.setdefault(_v, "1")          # one thread per process: three versions run side by side
import numpy as np, soundfile as sf, pyloudnorm as pyln, librosa, warnings
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly
import groove_meter as G, grit_check as GR, tune_clarity as TC
from multiprocessing import Pool
warnings.filterwarnings("ignore")
M = lambda y: pyln.Meter(48000).integrated_loudness(y); bp = lambda y, lo, hi: sosfilt(butter(4, [lo, hi], "band", fs=48000, output="sos"), y, axis=0)
REF = os.environ.get("REF_DIR", ""); ONNX = os.path.expanduser("~/.cache/hms/models/basic_pitch_nmp.onnx")
REFS = [("KURU_V3", 140, 6.857, .5), ("KURU_V3", 140, 48., .5), ("TETANUS", 136, 3.529, .5), ("TETANUS", 136, 38.82, .5), ("JF_V2", 136, 0, .515), ("BM_V3", 132, 0, .5)]


def notes_heard(y):
    """note activations [frames, 88 pitches from A0], 86.13 frames/s"""
    import onnxruntime as ort; so = ort.SessionOptions(); so.intra_op_num_threads = 1
    m = resample_poly(y.mean(1), 147, 320).astype(np.float32); s = ort.InferenceSession(ONNX, so, providers=["CPUExecutionProvider"]); L = 43844; hop = L - 30 * 256; m = np.concatenate([np.zeros(15 * 256, np.float32), m, np.zeros(L, np.float32)]); out = []
    nm = s.get_inputs()[0].name; names = [o.name for o in s.get_outputs()]
    for i in range(0, len(m) - L + 1, hop):
        r = dict(zip(names, s.run(None, {nm: m[i:i + L][None, :, None]}))); z = [v[0] for v in r.values() if v.shape[-1] == 88]; z = max(z, key=lambda q: q.sum()); out.append(z[15:-15])
    return np.concatenate(out)


def ear(y, notes, lo=60, hi=90):
    A = notes_heard(y); fr = 22050 / 256; hit = top = 0
    for n in notes:
        a = int((n["t"] + .02) * fr); b = max(a + 3, int((n["t"] + min(n["dur"], .2)) * fr)); w = A[a:b].max(0) if b <= len(A) else A[a:].max(0); p = int(round(n["midi"])) - 21; v = max(w[q] for q in (p - 12, p, p + 12) if 0 <= q < 88); hit += v > .3; r = w[lo - 21: hi - 21]; top += (np.argmax(r) + lo - 21 - p) % 12 == 0
    return hit / len(notes), top / len(notes)


def meters(p, bpm, st, sw):
    g = G.measure(p, bpm, st, 8, sw); y, sr = sf.read(p, always_2d=True); i = int(st * sr); y = y[i:i + int(8 * 240 / bpm * sr)]; m = y.mean(1); L = M(y); o = {}
    for nm, lo, hi in (("low", 30, 200), ("mid", 200, 2000), ("high", 2000, 10000)):
        e = librosa.onset.onset_strength(y=m, sr=sr, hop_length=256, fmin=lo, fmax=hi, n_mels=24); e = e - e.mean(); a = np.correlate(e, e, "full")[len(e) - 1:]; a /= a[0]; k = int(round(60 / bpm * sr / 256)); o[nm] = a[k - 2:k + 3].max()
    S = np.abs(np.fft.rfft(m)) ** 2; h = np.fft.rfftfreq(len(m), 1 / sr); en = lambda lo, hi: 10 * np.log10(S[(h > lo) & (h < hi)].sum() / S.sum()); c = TC.clarity(p, st, bpm); gr = GR.windows(m, sr)
    return ("LUFS %.1f crest %.1f | off %.1f bas %.1f b8 %.1f bloom %.0f | clar %.1f steady %.2f mud %.1f | pulse %.2f/%.2f/%.2f | phone %.1f mono %.2f side %.1f harsh %.1f grit %.1f/%.1f" % (L, g["crest"], g["off_gap"], g["bass_gap"], g["bass_8off"], g["kick_bloom_ms"], c["salience"], c["steady"], c["midfill"], o["low"], o["mid"], o["high"], M(bp(y, 350, 9000)) - L, M(np.repeat(m[:, None], 2, 1)) - L, g["side_mid"], en(3000, 8000), np.median(gr), gr.max()),
            "      bands " + " ".join("%.0f" % v for v in g["bands"].values()) + "  sub16 " + " ".join("%.0f" % v for v in g["sub16"]) + "  hi16 " + " ".join("%.0f" % v for v in g["hi16"]))


def ref(z):
    n, bpm, st, sw = z; a, b = meters(f"{REF}/{n}.wav", bpm, st, sw); return f"{n}@{st:.0f}", a, b


def between(y, sr, bpm, trip, bars=(2, 5)):
    """the dance floor test on the full-groove bars: (1) 40-250 Hz level between the kicks minus on the kicks, dB, on the version's own grid
    (16ths 2-3 of each beat, or triplets 1-2); (2) low-end and full-band onset periodicity at one beat"""
    b0 = 60 / bpm; m = y.mean(1); lo = sosfiltfilt(butter(4, [40, 250], "band", fs=sr, output="sos"), m); on, off = [], []
    for q in range(bars[0] * 4, bars[1] * 4):
        t = q * b0; w = lambda a, b: np.mean(lo[int((t + a * b0) * sr):int((t + b * b0) * sr)] ** 2); on.append(w(0, .225)); off += [w(1 / 3, .6), w(2 / 3, .95)] if trip else [w(.5, .725), w(.75, .975)]
    seg = m[int(bars[0] * 4 * b0 * sr):int(bars[1] * 4 * b0 * sr)]; r = []
    for f0, f1 in ((30, 200), (30, 10000)):
        e = librosa.onset.onset_strength(y=seg, sr=sr, hop_length=256, fmin=f0, fmax=f1, n_mels=24 if f1 < 999 else 64); e = e - e.mean(); a = np.correlate(e, e, "full")[len(e) - 1:]; a /= a[0]; k = int(round(b0 * sr / 256)); r += [a[k - 2:k + 3].max()]
    return 10 * np.log10(np.mean(off) / np.mean(on)), r


def one(z):
    d, k = z; p = (glob.glob(f"{d}/THE_DEADLY_SMILE_{k.upper()}.wav") or [k])[0]; n = os.path.basename(p)[:-4]; c = json.load(open(f"{d}/cues/{n}_BEATS.json")); y, sr = sf.read(p); m = y.mean(1); bar = 240 / c["bpm"]; a, b = meters(p, c["bpm"], 0, c["swing_16th"]); o = [n, a, b]
    g, r = between(y, sr, c["bpm"], c["grid"].startswith("12")); o.append("      GROOVE bars 3-5: between-vs-on kicks %.1f dB | one-beat pulse low %.2f full %.2f" % (g, *r))
    st = {os.path.basename(f)[:-5]: sf.read(f)[0] for f in glob.glob(f"{d}/stems/{n}/*.flac")}
    o.append("      per bar LUFS " + " ".join("%.1f" % M(y[int(q * bar * sr):int((q + 1) * bar * sr)]) for q in range(8)) + "   voice band 300-3k " + " ".join("%.1f" % M(bp(y[int(q * bar * sr):int((q + 1) * bar * sr)], 300, 3000)) for q in range(8)) + "   first 0.5 s %.1f" % M(y[:int(.5 * sr)]))
    if st: k0 = M(st["kick"]); o.append("      stems re kick " + " ".join(f"{q}:{v:.1f}" for q, v in sorted(((q, M(v) - k0) for q, v in st.items() if q != "premaster"), key=lambda z: -z[1]) if np.isfinite(v)))
    import ds_samp as S
    if st:
        for lay, tr in (("lead", c["lead_tracks"]), ("bass", ["bass"])):
            ns = [z for z in c["notes"].get(lay, [])]; x = sum(st[t].mean(1) for t in tr if t in st); er = []
            for z in ns: i = int(z["t"] * sr); q = x[i + int(.02 * sr): i + int(max(.085, min(z["dur"], .35)) * sr)]; q = np.pad(q, (0, max(0, 12000 - len(q)))); er.append(100 * (S.f0_near(q, z["midi"], 0, .25)[0] - z["midi"]))
            if er: o.append("      %s pitch: median %+.0f c, beyond 35 c: %d of %d %s" % (lay, np.median(er), sum(abs(e) > 35 for e in er), len(er), [(z["t"], z["midi"], int(e)) for z, e in zip(ns, er) if abs(e) > 35][:6]))
    h, t = ear(y, c["notes"]["lead"]); o.append("      stranger's ear: hears %.0f %% of the lead notes, ranks %.0f %% first" % (100 * h, 100 * t))
    dd = np.abs(np.diff(sosfiltfilt(butter(4, 9000, "high", fs=sr, output="sos"), m))); i = int(np.argmax(dd)); pk = np.max(np.abs(resample_poly(y, 4, 1, axis=0))); o.append("      %d frames, first sound %.1f ms, true peak %.2f dBTP, sharpest HF step %.3f at %.2f s, final hit %.2f s" % (len(y), 1000 * np.argmax(np.abs(m) > .03) / sr, 20 * np.log10(pk), dd[i], i / sr, c["final_hit_s"])); return o


if __name__ == "__main__":
    a = sys.argv[1:]; d = a[0]; ks = a[1:] or ["a", "b", "c"]
    with Pool(min(4, max(1, len(ks)))) as P:
        R = P.map_async(ref, REFS) if REF else None; O = P.map(one, [(d, k) for k in ks])
        for r in (R.get() if R else []): print(r[0], r[1]); print(r[2])
        for o in O: print("\n".join(o))
