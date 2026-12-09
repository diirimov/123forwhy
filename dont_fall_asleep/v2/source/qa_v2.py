"""
QA for DON'T FALL ASLEEP (V2).

    python3 qa_v2.py <render_dir> [reference.wav ...]

Loudness / true peak / clipping, loudness per section, stem balance per section, octave-band
tonal balance vs. a reference, mono fold-down, phone-speaker proxy, loop seam, click detector,
beat tracking + beat phase, bass-vs-dombra masking, a gap check on the 'change every 2-4 s'
rule, and a dombra/kobyz pitch check against the score.
"""
import sys, os, json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

d = sys.argv[1]
refs = sys.argv[2:]
PFX = "DON'T_FALL_ASLEEP_V2"
x, sr = sf.read(os.path.join(d, PFX + ".wav"))
info = sf.info(os.path.join(d, PFX + ".wav"))
J = json.load(open(os.path.join(d, PFX + "_BEATMAP.json")))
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

stdir = os.path.join(d, "stems_v2")
if os.path.isdir(stdir):
    print("\nstem loudness per section (LUFS):")
    names = sorted(f for f in os.listdir(stdir) if f.endswith(".wav"))
    print("  stem peaks (dBFS): " + ", ".join(f"{n.replace('DFA_V2_STEM_','')[:12]} {20*np.log10(np.abs(sf.read(os.path.join(stdir, n))[0]).max()):.1f}" for n in names))
    tot = sum(sf.read(os.path.join(stdir, n))[0] for n in names)
    m_ = min(len(tot), len(x))
    print(f"  stems sum vs master: residual {20*np.log10(np.sqrt(np.mean((tot[:m_]-x[:m_])**2))/np.sqrt(np.mean(x**2))):.1f} dB")
    print("  " + " " * 12 + "".join(f"{n.replace('DFA_V2_STEM_','').replace('.wav','')[:9]:>10s}" for n in names))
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
bx = bands(x[int(3.4 * sr):])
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

# start and ending
s0 = x[:480]; e = x[-4800:]
print(f"start: first 10 ms RMS {20*np.log10(np.sqrt(np.mean(s0**2))+1e-12):.1f} dBFS (the hook starts at once); "
      f"last 100 ms RMS {20*np.log10(np.sqrt(np.mean(e**2))+1e-12):.1f} dBFS, last sample {np.abs(x[-1]).max():.5f}")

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
tempo, bt = librosa.beat.beat_track(y=y22, sr=22050, start_bpm=140, units="time")
tempo = float(np.atleast_1d(tempo)[0])
grid = np.array([b["time"] for b in J["beats"]])
off = [np.min(np.abs(grid - t)) for t in bt]
print(f"\nbeat tracker: {tempo:.1f} BPM, {len(bt)} beats, median |offset| to grid {1000*np.median(off):.1f} ms")
oenv = librosa.onset.onset_strength(y=y22, sr=22050)
pc = librosa.beat.plp(onset_envelope=oenv, sr=22050)
print(f"pulse clarity (mean PLP): {pc.mean():.2f}")

# beat phase: where do the tracked beats fall relative to the beat grid (0 = on the beat, 0.5 = off-beat)?
ph = [((t - J["first_beat"]) / J["beat_seconds"]) % 1.0 for t in bt]
h, _ = np.histogram(ph, bins=8, range=(0, 1))
on = (h[0] + h[-1]) / max(1, len(ph))
print(f"beat phase histogram (8 bins of a beat): {h.tolist()} -> {100*on:.0f}% on the beat")
sosp = butter(4, [350, 9000], btype="band", fs=sr, output="sos")
yp = librosa.resample(sosfilt(sosp, mono).astype(np.float32), orig_sr=sr, target_sr=22050)
tp_, btp = librosa.beat.beat_track(y=yp, sr=22050, start_bpm=140, units="time")
php = [((t - J["first_beat"]) / J["beat_seconds"]) % 1.0 for t in btp]
hp_, _ = np.histogram(php, bins=8, range=(0, 1))
print(f"  phone band: {float(np.atleast_1d(tp_)[0]):.1f} BPM, {100*(hp_[0]+hp_[-1])/max(1,len(php)):.0f}% on the beat")

# changes: the longest stretch without a new cue / accent / section / fill
marks = sorted(set([c["time"] for c in J["cues"]] + [a["time"] for a in J["accents"]] +
                   [s["start"] for s in J["sections"]] +
                   [t for k in ("crash", "dauylpaz_roll", "snare_roll", "tom_fill", "riser", "swell", "shankobyz_bar")
                    for t in J["events"].get(k, [])]))
gaps = np.diff([0.0] + [m for m in marks if m < J["music_ends"]] + [J["music_ends"]])
print(f"\nchange markers: {len(marks)}; longest stretch without one: {gaps.max():.2f} s; "
      f"stretches > 4 s: {int((gaps > 4.0).sum())}")

# masking: how much of the bass stem lives where the dombra lives (250 Hz - 4 kHz), per section
dl = os.path.join(stdir, "DFA_V2_STEM_04_DOMBRA_LEAD.wav"); bs = os.path.join(stdir, "DFA_V2_STEM_03_BASS.wav")
if os.path.exists(dl) and os.path.exists(bs):
    Dm = sf.read(dl)[0].mean(axis=1); Bm = sf.read(bs)[0].mean(axis=1)
    band = butter(4, [250, 4000], btype="band", fs=sr, output="sos")
    print("bass vs dombra in the dombra's band (250 Hz-4 kHz), dB (negative = bass below dombra):")
    for s_ in J["sections"]:
        a, b = int(s_["start"] * sr), int(s_["end"] * sr)
        rd = np.sqrt(np.mean(sosfilt(band, Dm[a:b]) ** 2)) + 1e-9
        rb = np.sqrt(np.mean(sosfilt(band, Bm[a:b]) ** 2)) + 1e-9
        print(f"  {s_['name']:14s} {20*np.log10(rb/rd):+6.1f}")

# harshness: energy 2.5-6 kHz relative to 300 Hz-2.5 kHz
hb = butter(4, [2500, 6000], btype="band", fs=sr, output="sos"); mb = butter(4, [300, 2500], btype="band", fs=sr, output="sos")
print(f"presence/harshness ratio (2.5-6k vs 0.3-2.5k): {20*np.log10(np.sqrt(np.mean(sosfilt(hb, mono)**2))/np.sqrt(np.mean(sosfilt(mb, mono)**2))):+.1f} dB")

# dombra pitch vs score: the new partial at each accented note (onset-difference spectrum), pitch class
if os.path.exists(dl):
    L = np.concatenate([np.zeros(sr), Dm])
    fr = np.fft.rfftfreq(16384, 1 / sr)

    def spec(a, lo, hi):
        seg = L[a:a + 2048]
        S_ = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), 16384))
        S_[(fr < lo) | (fr > hi)] = 0
        return S_
    ok, bad = 0, []
    mel = [n for n in J["melody"] if n["part"] == "dombra"]
    for n in mel:
        a = int((n["time"] + 0.012) * sr) + sr
        f0 = 440 * 2 ** ((n["midi"] - 69) / 12)
        dd = spec(a, f0 * 0.917, f0 * 1.09)          # strongest partial within +-1.5 semitones of the scored note
        m = 69 + 12 * np.log2(fr[np.argmax(dd)] / 440)
        if abs(m - n["midi"]) < 0.5:
            ok += 1
        else:
            bad.append((n["time"], n["note"], round(m, 1)))
    print(f"dombra pitch vs score: {ok}/{len(mel)} accented hook notes found at the scored pitch (+-50 cents); "
          f"misses: {bad[:6]}")
