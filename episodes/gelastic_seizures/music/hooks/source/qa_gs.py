"""QA for one preview: python3 qa_gs.py K   (needs the stems written with GS_STEMS)."""
import glob, json, os, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from groove import measure
import grit_check
SR = 48000
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
k = int(sys.argv[1])
p = glob.glob(f"{OUT}/0{k}_*.wav")[0]
x, sr = sf.read(p, always_2d=True); inf = sf.info(p)
c = json.load(open(f"{OUT}/cues/{os.path.basename(p)[:-4]}.json"))
M = pyln.Meter(SR); L = M.integrated_loudness
print("=" * 8, os.path.basename(p), inf.samplerate, inf.subtype, inf.channels, len(x) / sr, "s")
tp = 20 * np.log10(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max())
mono = x.mean(1, keepdims=True).repeat(2, 1)
sos = signal.butter(4, [300, 8000], "band", fs=SR, output="sos")
print(f"LUFS {L(x):.2f} TP {tp:.2f} mono {L(mono)-L(x):+.2f} corr {np.corrcoef(x.T)[0,1]:.3f} phone {L(signal.sosfilt(sos,x,axis=0))-L(x):+.2f} first1s {L(x[:SR]):.1f} secs {[round(float(L(x[i*SR:(i+3)*SR])),1) for i in range(0,13,3)]}")
bar = 240 / c["bpm"]
for nm, a in (("bars1-4", 0), ("bars5-7", 4 * bar)):
    g = measure(p, c["bpm"], a, 4 if a == 0 else 3, c["swing_16th"])
    print(nm, {q: g[q] for q in ("off_gap", "bass_gap", "bass_8off", "kick_bloom_ms", "crest", "side_mid")}, "bands", list(g["bands"].values()))
    print("   sub16", g["sub16"], "\n   hi16 ", g["hi16"])
gr = grit_check.windows(x.mean(1), SR); print("grit median %.1f worst %.1f @%ds (limit -22 / -14)" % (np.median(gr), gr.max(), gr.argmax()))
st = {os.path.basename(f)[:-4]: np.load(f) for f in glob.glob(f"{os.environ['GS_STEMS']}/{k}/*.npy")}
tot = L(sum(st.values()))
print("stem LUFS rel. mix:", "  ".join(f"{a} {b:.1f}" for a, b in sorted(((n, L(y) - tot) for n, y in st.items()), key=lambda z: -z[1])))
def bp(y, lo, hi): return signal.sosfiltfilt(signal.butter(4, [lo, hi], "band", fs=SR, output="sos"), y.mean(1))
def rms(y, t, d=.09): a = max(0, int(t * SR)); return 10 * np.log10(np.mean(y[a:a + int(d * SR)] ** 2) + 1e-12)
v = sum(y for n, y in st.items() if n.startswith("laugh")); mu = sum(y for n, y in st.items() if not n.startswith("laugh"))
vb, mb = bp(v, 300, 5000), bp(mu, 300, 5000)
for l in c["laughs"]:
    print("  laugh %.2fs" % l["t_start"], l["names"], "over band dB:", [round(float(rms(vb, t) - rms(mb, t)), 1) for t in l["syllables"]])
LEADS = {1: ("lead", "lead_hi"), 2: ("box", "box_low", "vibes"), 3: ("lead", "lead_hi")}[k]
le = sum(st[n] for n in LEADS if n in st); rest = sum(y for n, y in st.items() if n not in LEADS and not n.startswith("laugh"))
lb, rb = bp(le, 400, 4000), bp(rest, 400, 4000)
d = [rms(lb, n["t"]) - rms(rb, n["t"]) for n in c["notes"]["lead"]]
print("lead over everything else, 400-4000 Hz: median %.1f dB, 10th pct %.1f, 90th %.1f" % tuple(np.percentile(d, [50, 10, 90])))
bad = []
for n in c["notes"]["lead"]:                         # tuning of the lead stem at every note
    a = int((n["t"] + .03) * SR); s = st[LEADS[0]][a:a + int(.075 * SR)].mean(1); s = s * np.hanning(len(s))
    F = np.abs(np.fft.rfft(s, 1 << 17)); fr = np.fft.rfftfreq(1 << 17, 1 / SR); f0 = 440 * 2 ** ((n["midi"] - 69) / 12)
    w = (fr > f0 * .94) & (fr < f0 * 1.06); cents = 1200 * np.log2(fr[w][np.argmax(F[w])] / f0)
    bad.append(cents)
print("lead tuning cents: median %.0f, range %.0f..%.0f" % (np.median(bad), min(bad), max(bad)))

ins = sf.read(glob.glob(f"{OUT}/instrumentals/0{k}_*.wav")[0], always_2d=True)[0]
g2 = grit_check.windows(ins.mean(1), SR); print("INSTRUMENTAL: LUFS %.2f grit median %.1f worst %.1f" % (L(ins), np.median(g2), g2.max()))
hf = signal.sosfilt(signal.butter(4, 9000, "high", fs=SR, output="sos"), x.mean(1)); en = np.sqrt(np.convolve(hf ** 2, np.ones(480) / 480, "same")) + 1e-6
print("click candidates", int((np.abs(hf) / en > 9).sum()), "| NaN", bool(np.isnan(x).any()), "| clipped", int((np.abs(x) > .9999).sum()))
