"""python3 qc.py: the last check of the three delivered files (../LEPROSY_V*.wav), written to ../QC_REPORT.txt: format, length, loudness, peaks (also after a 128 kbit/s AAC), stereo, tempo and key as a stranger hears them,
the weakest moment, the passage around 15 s, the loop"""
import glob, json, os, subprocess, sys, tempfile, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, pyloudnorm as pyln, librosa
from scipy.signal import resample_poly, butter, sosfiltfilt
from groove_meter import measure
import grit_check
SR = 48000; M = pyln.Meter(SR); L = M.integrated_loudness; tp = lambda y: 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()); db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12); hp = lambda y, f: sosfiltfilt(butter(4, f, "high", fs=SR, output="sos"), y, axis=0)
KP = {"maj": [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], "min": [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]}; N = "C C# D Eb E F F# G Ab A Bb B".split(); o = []; P = lambda s: (print(s), o.append(s))
for p in sorted(glob.glob("../LEPROSY_V*.wav")):
    i = sf.info(p); y, _ = sf.read(p, always_2d=True); c = json.load(open(f"../beatmaps/{os.path.basename(p)[:-4]}_BEATMAP.json")); bar = c["seconds_per_bar"]; m = y.mean(1); d = tempfile.mkdtemp()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-c:a", "aac", "-b:a", "128k", f"{d}/a.m4a"]); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/a.m4a", "-c:a", "pcm_f32le", f"{d}/a.wav"]); z, _ = sf.read(f"{d}/a.wav")
    P(f"== {os.path.basename(p)}"); P(f"   {i.samplerate} Hz, {i.subtype}, {i.channels} channels, {i.frames} samples = {i.frames / SR:.3f} s")
    P(f"   loudness {L(y):.1f} LUFS; true peak {tp(y):.2f} dB, after AAC 128k {tp(z):.2f} dB; clipped samples {int((np.abs(y) > .999).sum())}; DC {np.abs(y.mean(0)).max():.5f}")
    P(f"   in mono {L(np.stack([m, m], 1)) - L(y):+.2f} LU; on a phone speaker (above 350 Hz) {L(hp(y, 350)) - L(y):+.1f} LU; side against middle above 300 Hz {db(hp((y[:, 0] - y[:, 1]) / 2, 300)) - db(hp(m, 300)):.1f} dB")
    g = [measure(p, c["bpm"], a * bar, 8, c["swing_16th"]) for a in (3, 19 if c["bpm"] != 138 else 17)]; P(f"   groove, first and second drop: low end between the kicks against on them {g[0]['off_gap']:+.1f} / {g[1]['off_gap']:+.1f} dB (approved tracks -1.4 to -4.0); octaves 63 Hz to 8 kHz {' '.join('%.0f' % v for v in list(g[0]['bands'].values())[1:9])} / {' '.join('%.0f' % v for v in list(g[1]['bands'].values())[1:9])}")
    q = resample_poly(m, 1, 2); on = librosa.onset.onset_strength(y=q, sr=24000, hop_length=128, aggregate=np.median); r = np.arange(120, 150, .05); ac = librosa.autocorrelate(on - on.mean()); lag = 60 * 24000 / 128 / r * 8; P(f"   tempo measured {r[int(np.argmax(np.interp(lag, np.arange(len(ac)), ac)))]:.1f} BPM (written {c['bpm']})")
    ch = librosa.feature.chroma_cqt(y=hp(q.astype(float), 100), sr=24000).mean(1); s = {(k, t): np.corrcoef(np.roll(v, k), ch)[0, 1] for t, v in KP.items() for k in range(12)}; b = sorted(s, key=lambda k: -s[k])[:2]; P(f"   key measured {N[b[0][0]]} {b[0][1]}, then {N[b[1][0]]} {b[1][1]} (written {c['key']})")
    w = int(bar / 2 * SR); e = np.array([L(y[a:a + 2 * w]) for a in range(0, int(58.2 * SR) - 2 * w, w)]); k = int(np.argmin(e[int(round(5.6 / bar * 2)):])) + int(round(5.6 / bar * 2)); P(f"   quietest bar after the drop: {k * bar / 2:.1f} s, {e[k]:.1f} LUFS ({e[k] - np.median(e):+.1f} against the median bar); quietest bar of the opening {e[:4].min():.1f}")
    t = lambda a, b_: L(y[int(a * SR):int(b_ * SR)]); P(f"   around 15 s: 13-15 s {t(13, 15):.1f}, 15-17 s {t(15, 17):.1f} LUFS; last 0.5 s before 15 s {db(m[int(14.5 * SR):15 * SR]) - db(m[13 * SR:15 * SR]):+.1f} dB, next 0.5 s {db(m[15 * SR:int(15.5 * SR)]) - db(m[13 * SR:15 * SR]):+.1f} dB; kicks between 14 and 16 s: {sum(14 <= k_ < 16 for k_ in c['kicks'])}")
    P(f"   loop: jump at the seam {np.abs(y[0] - y[-1]).max():.4f} (typical step {np.abs(np.diff(y[:4800], axis=0)).max():.3f}); last 50 ms {db(y[-2400:]):.0f} dB; bar 1 after the end falls on the beat: {abs((60 / bar * 4) % 1) < 1e-3 or abs((60 / bar * 4) % 1 - 1) < 1e-3}")
r = subprocess.run([sys.executable, "grit_check.py"] + sorted(glob.glob("../LEPROSY_V*.wav")), capture_output=True, text=True).stdout.strip().split("\n"); P("== grit (house limit: median about -21 dB or lower)"); [P("   " + q) for q in r if "LEPROSY" in q]
open("../QC_REPORT.txt", "w").write("\n".join(o) + "\n")
