"""
QA for THE FAMILY THAT COULDN'T SLEEP (adapted from the Yellow Fever QA).

    python3 qa.py <render_dir> [reference.wav]

Loudness / true peak / clipping, loudness per section, stem balance per section, octave-band
tonal balance vs. a reference, mono fold-down, phone-speaker proxy, loop seam, click detector,
beat tracking, and a lead-melody pitch check against the score.
"""
import sys, os, json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

d = sys.argv[1]
refs = sys.argv[2:]
x, sr = sf.read(os.path.join(d, "THE_FAMILY_THAT_COULDNT_SLEEP_FINAL.wav"))
info = sf.info(os.path.join(d, "THE_FAMILY_THAT_COULDNT_SLEEP_FINAL.wav"))
J = json.load(open(os.path.join(d, "THE_FAMILY_THAT_COULDNT_SLEEP_BEATMAP.json")))
meter = pyln.Meter(sr)


def lu(y):
    try:
        return meter.integrated_loudness(y if y.ndim == 2 else np.stack([y, y], 1))
    except Exception:
        return -99


def tp(y):
    return 20 * np.log10(np.abs(signal.resample_poly(y, 4, 1, axis=0)).max())


print(f"file: {info.samplerate} Hz, {info.subtype}, {info.channels} ch, {info.duration:.3f} s")
print(f"integrated {lu(x):.2f} LUFS | true peak {tp(x):.2f} dBTP | sample peak {20*np.log10(np.abs(x).max()):.2f} dBFS")
print(f"samples >= -0.5 dBFS: {(np.abs(x) >= 10**(-0.5/20)).sum()}")
lra = meter
print("\nsections (LUFS):")
for s in J["sections"]:
    a, b = int(s["start"] * sr), int(s["end"] * sr)
    print(f"  {s['name']:12s} {s['start']:6.2f}-{s['end']:6.2f}  {lu(x[a:b]):6.2f}")

# short-term loudness (3 s) every bar
print("\nshort-term loudness per 2 bars:")
bar = J["bar_seconds"]
row = []
for b in range(0, J["bars"], 2):
    a, c = int(b * bar * sr), int(min(len(x), (b + 2) * bar * sr))
    row.append(f"{b+1:2d}:{lu(x[a:c]):5.1f}")
print("  " + "  ".join(row))

stdir = os.path.join(d, "stems")
if os.path.isdir(stdir):
    print("\nstem loudness per section (LUFS):")
    names = sorted(f for f in os.listdir(stdir) if f.endswith(".wav"))
    print("  " + " " * 12 + "".join(f"{n.replace('TFTCS_STEM_','').replace('.wav','')[:9]:>10s}" for n in names))
    stems = {n: sf.read(os.path.join(stdir, n))[0] for n in names}
    for s in J["sections"]:
        a, b = int(s["start"] * sr), int(s["end"] * sr)
        print(f"  {s['name']:12s}" + "".join(f"{lu(stems[n][a:b]):10.1f}" for n in names))


def bands(y):
    m = y.mean(axis=1) if y.ndim == 2 else y
    f, P = signal.welch(m, sr, nperseg=16384)
    edges = [20, 40, 80, 160, 320, 640, 1280, 2560, 5120, 10240, 20000]
    tot = P.sum()
    return [10 * np.log10(P[(f >= edges[i]) & (f < edges[i + 1])].sum() / tot + 1e-12) for i in range(len(edges) - 1)]


print("\noctave bands (dB rel. total):  20   40   80  160  320  640 1.3k 2.6k 5.1k  10k")
bx = bands(x[int(3.6 * sr):int(63.5 * sr)])
print("  render       " + " ".join(f"{v:5.1f}" for v in bx))
for ref in refs:
    r, rsr = sf.read(ref)
    if rsr != sr:
        r = signal.resample_poly(r, sr, rsr, axis=0)
    br = bands(r[int(min(15, len(r)/sr*0.2) * sr):int(min(88, len(r)/sr) * sr)])
    print(f"  {os.path.basename(ref)[:12]:12s} " + " ".join(f"{v:5.1f}" for v in br))
    print("  diff         " + " ".join(f"{a-b:+5.1f}" for a, b in zip(bx, br)))

mono = x.mean(axis=1)
print(f"\nmono fold-down: {lu(mono) - lu(x):+.2f} LU")
from scipy.signal import butter, sosfilt
sos = butter(4, [350, 9000], btype="band", fs=sr, output="sos")
print(f"phone proxy (350 Hz-9 kHz): {lu(sosfilt(sos, x, axis=0)) - lu(x):+.2f} LU")

# ending: the isolated tick
ft = J["final_tick"]
pre = x[int((ft - 0.35) * sr):int((ft - 0.02) * sr)]; tk = x[int(ft * sr):int((ft + 0.08) * sr)]
print(f"ending: level before the final tick {20*np.log10(np.sqrt(np.mean(pre**2))+1e-12):.1f} dBFS RMS, "
      f"tick peak {20*np.log10(np.abs(tk).max()+1e-12):.1f} dBFS, last sample {np.abs(x[-1]).max():.6f}")

# clicks: large 2nd-difference spikes relative to local level, in the high band
hpx = signal.sosfilt(butter(4, 6000, btype="high", fs=sr, output="sos"), mono)
env = np.convolve(np.abs(hpx), np.ones(480) / 480, mode="same")
spk = np.abs(np.diff(hpx, 2))
loc = np.convolve(spk, np.ones(2400) / 2400, mode="same")
cand = np.where(spk > 25 * (loc + 1e-5))[0]
if len(cand):
    ts = np.unique((cand / sr).round(2))
    print(f"click candidates: {len(ts)} e.g. {ts[:15].tolist()}")
else:
    print("click candidates: none")

import librosa
y22 = librosa.resample(mono.astype(np.float32), orig_sr=sr, target_sr=22050)
tempo, bt = librosa.beat.beat_track(y=y22, sr=22050, start_bpm=136, units="time")
tempo = float(np.atleast_1d(tempo)[0])
grid = np.array([b["time"] for b in J["beats"]])
off = [np.min(np.abs(grid - t)) for t in bt]
print(f"\nbeat tracker: {tempo:.1f} BPM, {len(bt)} beats, median |offset| to grid {1000*np.median(off):.1f} ms")
oenv = librosa.onset.onset_strength(y=y22, sr=22050)
pc = librosa.beat.plp(onset_envelope=oenv, sr=22050)
print(f"pulse clarity (mean PLP): {pc.mean():.2f}")

# lead pitch vs score: stem 'lead'
lead = os.path.join(stdir, "TFTCS_STEM_05_MANDOLIN.wav")
if os.path.exists(lead):
    L = sf.read(lead)[0].mean(axis=1)
    errs = []
    for n in J["melody"]:
        if not n["instrument"].startswith("mandolin") or n["instrument"] != "mandolin":
            continue
        if n["dur"] < 0.2 or n["time"] < 0.05:
            continue
        a = int((n["time"] + 0.06) * sr); b = int((n["time"] + min(n["dur"], 0.4) - 0.02) * sr)
        seg = L[a:b]
        if len(seg) < 2048:
            continue
        f0 = librosa.yin(seg, fmin=250, fmax=2200, sr=sr, frame_length=2048)
        m = 69 + 12 * np.log2(np.median(f0) / 440)
        dv = (m - n["midi"]) * 100
        if abs(dv) > 600:
            dv = ((m - n["midi"] + 6) % 12 - 6) * 100
        errs.append(dv)
    errs = np.array(errs)
    print(f"lead pitch vs score: {len(errs)} notes, median {np.median(errs):+.0f} c, |err|>40c: {(np.abs(errs)>40).sum()}")
