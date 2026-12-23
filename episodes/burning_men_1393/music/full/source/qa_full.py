"""python3 qa_full.py STEMS_DIR : null test against the approved hook, loudness per bar and per 0.4 s, holes, groove and band balance per part,
stem balance per part, lead level / pitch / clarity, mono and phone view, loop seam, clicks, true peak, score clash check."""
import sys, os, json, glob
import score_full as F
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from groove import measure
SR = 48000; OUT = os.path.join(F.HERE, ".."); W = OUT + "/BURNING_MEN_V3_FULL_60S.wav"; D = sys.argv[1]
db = lambda x: 20 * np.log10(np.maximum(x, 1e-9)); rms = lambda x: np.sqrt(np.mean(x ** 2) + 1e-18); M = pyln.Meter(SR); BAR = 4 * F.BEAT
def band(x, a, b): return signal.sosfiltfilt(signal.butter(4, [a, b], "band", fs=SR, output="sos"), x, axis=0)
y, sr = sf.read(W); J = json.load(open(OUT + "/score_log.json")); a, _ = sf.read(glob.glob(OUT + "/../hooks/BURNING_MEN_V3_KINGS*.wav")[0])
st = {os.path.basename(p)[:-4]: sf.read(p)[0] for p in glob.glob(D + "/*.wav")}; pm = st.pop("premaster")
Z = [("hook", 0, 8), ("A2", 8, 16), ("T", 16, 20), ("F", 20, 27), ("D", 27, 31), ("E", 31, 33)]; cut = lambda x, p, q: x[int(p * BAR * SR):int(q * BAR * SR)]
print(f"{len(y)/sr:.4f} s, {len(y)} samples, {sr} Hz, {sf.info(W).subtype}; LUFS {M.integrated_loudness(y):.2f}; TP {db(np.abs(signal.resample_poly(y, 4, 1, axis=0)).max()):.2f} dBTP; clipped {int((np.abs(y) >= .999).sum())}")
for p, q in ((0, .5), (.5, 1.), (1., 2.), (2., 8.), (8., 14.5)): s = slice(int(p * SR), int(q * SR)); print(f"  null vs approved hook {p}-{q} s: residual {db(rms(y[s] - a[s])) - db(rms(a[s])):.1f} dB", end="")
print("\nLUFS per bar: " + " ".join(f"{b+1}:{M.integrated_loudness(cut(y, b, b+1)):.1f}" for b in range(33)))
e = np.array([db(rms(y[int(t * SR):int((t + .2) * SR)])) for t in np.arange(0, 59.8, .05)]); print(f"quietest 200 ms: {e.min():.1f} dB at {np.arange(0, 59.8, .05)[e.argmin()]:.2f} s (median {np.median(e):.1f})")
for n, p, q in Z:
    g = measure(W, 132, p * BAR, q - p, .5); x = cut(y, p, q); ph = signal.sosfiltfilt(signal.butter(3, 280, "high", fs=SR, output="sos"), x, axis=0); mo = np.repeat(x.mean(1)[:, None], 2, 1)
    print(f"{n:5s} LUFS {M.integrated_loudness(x):.1f} off_gap {g['off_gap']} bass_gap {g['bass_gap']} bloom {g['kick_bloom_ms']} S/M {g['side_mid']} | " + " ".join(f"{b}:{float(v):.0f}" for b, v in g["bands"].items()) + f" | phone {M.integrated_loudness(ph):.1f} mono {M.integrated_loudness(mo) - M.integrated_loudness(x):+.1f}")
    tot = M.integrated_loudness(cut(pm, p, q)); print("      " + " ".join(f"{k}:{v:.0f}" for k, v in sorted(((k, M.integrated_loudness(cut(x, p, q)) - tot) for k, x in st.items()), key=lambda z: -z[1]) if v > -34))
def f0(s, m): Y = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 17)); f = np.fft.rfftfreq(1 << 17, 1 / SR); c = np.arange(-1.6, 1.6, .02); return 100 * c[np.argmax([sum(np.interp(k * 440 * 2 ** ((m + x - 69) / 12), f, Y) / k ** .5 for k in range(1, 6)) for x in c])]
L = st["lead"] + st["solo"] + st["pipe"]; R = pm - L; LB, RB = band(L.mean(1), 500, 5000), band(R.mean(1), 500, 5000); lb = band(L.mean(1), 220, 5000)
for n, p, q in Z:
    N = [k for k in J["notes"]["lead"] if p * BAR - .01 <= k["t"] < q * BAR - .01]; lv, cl, ct, bad = [], [], [], []
    for k in N:
        i, j = int((k["t"] + .012) * SR), int((k["t"] + min(max(k["dur"] * .8, .06), .2)) * SR); lv.append(db(rms(lb[i:j]) / (k["vel"] / F.BOW.get((int(k["t"] / BAR + 1e-3), round((k["t"] % BAR + 1e-3) / BAR * 12) % 12), 1.)))); cl.append(db(rms(LB[i:j])) - db(rms(RB[i:j]))); i2, j2 = int((k["t"] + min(.05, k["dur"] * .4)) * SR), int((k["t"] + min(k["dur"], .3)) * SR)
        if j2 - i2 > 2000:
            c = f0(L.mean(1)[i2:j2], k["midi"]); ct.append(c)
            if abs(c) > 35: bad.append((round(k["t"], 2), k["midi"], round(float(c))))
    md = np.median(lv); print(f"lead {n:5s} level {md:.1f} dB (sd {np.std(lv):.1f}; outliers {[(round(k['t'], 2), k['midi'], round(float(v - md), 1)) for k, v in zip(N, lv) if abs(v - md) > 3]}) clarity 0.5-5k median {np.median(cl):.1f} p10 {np.percentile(cl, 10):.1f}; pitch |med| {np.median(np.abs(ct)):.0f} c, off {bad}")
# loop seam: last second + first second played as one
s = np.concatenate([y[-SR:], y[:SR]]); d = np.abs(np.diff(s.mean(1), 2)); print(f"loop seam: jump {np.abs(y[0] - y[-1]).max():.4f}; 2nd diff at the seam {d[SR-4:SR+3].max():.4f} (max elsewhere in +-1 s {np.r_[d[:SR-60], d[SR+60:]].max():.4f}); loudness last bar {M.integrated_loudness(cut(y, 32, 33)):.1f}, first bar {M.integrated_loudness(cut(y, 0, 1)):.1f}; level last 50 ms {db(rms(y[-2400:])):.1f}")
d = np.abs(np.diff(y.mean(1), 2)); k = np.argsort(d)[::-1][:400]; tt = sorted(set(np.round(k / SR, 2))); print("largest 2nd differences", [(float(t), round(float(d[int(t * SR) - 300:int(t * SR) + 700].max()), 3)) for t in tt[:12]], "max", round(float(d.max()), 3), "at", round(d.argmax() / SR, 3))
# wrong-note check on the score: semitones / tritones between sounding parts longer than .14 s on the beat
nm = "C C# D Eb E F F# G Ab A Bb B".split(); nt = lambda m: f"{nm[int(m) % 12]}{int(m) // 12 - 1}"; EV = []
def lay(k, D, octs=0):
    for b, v in D.items():
        for p, l, m, o in (F.ph(v, plain=True) if isinstance(v, str) else v): EV.append((k, F.T(b, p), F.T(b, p + l), m + octs, b, p))
lay("lead", F.LEAD); lay("under", F.UNDER); lay("tenor", F.TENOR); [lay("ans%d" % i, {b: v[i] for b, v in F.ANSWER.items()}) for i in (0, 1)]
for b, r in F.REPLY.items(): EV += [("echo", F.T(b, 9 + q), F.T(b, 10 + q), m, b, 9 + q) for q, m in enumerate(r)]
for b, c in F.CHOIR.items(): EV += [("choir", F.T(b, 0), F.T(b, 0) + c[1], m, b, 0) for m in c[0]]
for b, c in F.CHOIR2.items(): EV += [("choir", F.T(b, 6), F.T(b, 6) + c[1], m, b, 6) for m in c[0]]
for b, d2 in F.DRONE.items(): EV += [("drone", F.T(b, 6 * h), F.T(b, 6 * h + 6), m, b, 6 * h) for h in (0, 1) for m in d2[h]]
for b, c in F.CH.items(): EV += [("lute", F.T(b, 6 * h), F.T(b, 6 * h + 6), m, b, 6 * h) for h in (0, 1) for m in c[h]]
for q in J["notes"]["bass"]:
    if q["t"] > 14.6: b = int(q["t"] / BAR + 1e-3); EV.append(("bass", q["t"], q["t"] + q["dur"], q["midi"], b, (q["t"] - b * BAR) / BAR * 12))
C = {}
for i, a1 in enumerate(EV):
    for b1 in EV[i + 1:]:
        if a1[0] == b1[0] == "lute": continue
        ov = min(a1[2], b1[2]) - max(a1[1], b1[1]); iv = abs(a1[3] - b1[3]) % 12
        if ov > .16 and iv in (1, 11, 6):
            t = max(a1[1], b1[1]); b = int(t / BAR + 1e-3); C.setdefault((b + 1, round((t - b * BAR) / BAR * 12, 1)), []).append(f"{a1[0]} {nt(a1[3])}/{b1[0]} {nt(b1[3])}")
print("clashes > 160 ms (bar, slot):"); [print("  ", k, "; ".join(v)) for k, v in sorted(C.items())]

# weight of every downbeat (150 ms after vs 100 ms before, whole band and > 1 kHz), and how much each bar differs from the bar four before it
hp = band(y.mean(1), 1000, 9000); w = [(db(rms(y[int(b * BAR * SR):int((b * BAR + .15) * SR)])), db(rms(hp[int(b * BAR * SR):int((b * BAR + .12) * SR)]))) for b in range(33)]
print("downbeat weight (dB full / >1 kHz): " + " ".join(f"{b+1}:{q[0]:.1f}/{q[1]:.0f}" for b, q in enumerate(w)))
import librosa
z = librosa.resample(y.mean(1), orig_sr=SR, target_sr=16000); mel = librosa.power_to_db(librosa.feature.melspectrogram(y=z, sr=16000, n_mels=48, hop_length=160)); nb = [mel[:, int(b * BAR * 100):int(b * BAR * 100) + 181] for b in range(33)]
print("difference to the bar 1 / 2 / 4 before (dB rms): " + " ".join(f"{b+1}:" + "/".join(f"{np.sqrt(np.mean((nb[b] - nb[b-k]) ** 2)):.1f}" if b >= k else "-" for k in (1, 2, 4)) for b in range(33)))
fl = lambda lo, hi: [np.mean(np.maximum(np.diff(librosa.power_to_db(librosa.feature.melspectrogram(y=z, sr=16000, n_mels=48, hop_length=160))[lo:hi], axis=1), 0)[:, int(p * BAR * 100):int(q * BAR * 100)]) for _, p, q in Z]
print("rhythmic flux low/mid/high per part: " + " ".join(f"{n[0]}:{a1:.2f}/{b1:.2f}/{c1:.2f}" for n, a1, b1, c1 in zip(Z, fl(0, 8), fl(8, 26), fl(26, 48))))
