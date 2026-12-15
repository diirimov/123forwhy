"""QA for the PTSD hook previews: loudness (integrated, short-term max), true peak, first sound, tempo,
spectrum bands vs the KURU V2 / TETANUS / DANCING PLAGUE references, per-bar loudness, lead pitch vs score,
stem balance.   usage: python3 qa_hooks.py OUTDIR"""
import sys, os, json, glob
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
import librosa

out = sys.argv[1]
SR = 48000
meter = pyln.Meter(SR)
lines = []
REF = {"KURU V2": (-4.8, -2.6, -9.9, -18.9, -27.8, -32.7), "TETANUS": (-4.9, -4.3, -5.8, -14.2, -25.4, -28.6),
       "DANCING PLAGUE": (-5.0, -2.3, -11.0, -19.5, -23.5, -34.0)}
BANDS = ((20, 60), (60, 250), (250, 2000), (2000, 6000), (6000, 12000), (12000, 24000))
LEAD = {"A": "MUSICBOX", "B": "PLUCK", "C": "PIANO_R1"}


def P(*a):
    s = " ".join(str(x) for x in a); print(s); lines.append(s)


def bands(x):
    S = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return [10 * np.log10(S[(f >= lo) & (f < hi)].sum() / S.sum() + 1e-12) for lo, hi in BANDS]


def short_term_max(x):
    w, h = int(3 * SR), int(0.1 * SR)
    return max(meter.integrated_loudness(x[i:i + w]) for i in range(0, len(x) - w, h))


P("reference bands 20-60/60-250/250-2k/2-6k/6-12k/12k+ (dB re total):")
for k, v in REF.items():
    P(f"  {k:15s}", " ".join(f"{b:6.1f}" for b in v))
for wav in sorted(glob.glob(os.path.join(out, "PTSD_HOOK_?_*.wav"))):
    name = os.path.basename(wav)[:-4]
    meta = json.load(open(os.path.join(out, name + "_BEATS.json")))
    x, sr = sf.read(wav)
    mono = x.mean(axis=1)
    P(f"\n=== {name}  '{meta['title']}' ({meta['style']})  {meta['bpm']} BPM  {meta['key']}")
    P(f"duration {len(x)/sr:.2f} s | {meta['lufs_integrated']} LUFS integrated | short-term (3 s) max "
      f"{short_term_max(x):.1f} LUFS | TP {meta['true_peak_dbtp']} dBTP | final hit {meta['final_hit_s']} s")
    first = np.flatnonzero(np.abs(mono) > 0.01)[0] / sr
    P(f"first sound at {first*1000:.1f} ms")
    y = librosa.resample(mono, orig_sr=sr, target_sr=22050)
    tempo, _ = librosa.beat.beat_track(y=y, sr=22050, start_bpm=meta["bpm"])
    P(f"librosa tempo {float(np.atleast_1d(tempo)[0]):.1f} BPM (score {meta['bpm']})")
    side = (x[:, 0] - x[:, 1]) / 2
    P(f"stereo width (side/mid rms) {np.sqrt(np.mean(side**2))/np.sqrt(np.mean(mono**2)):.2f}  "
      f"corr {np.corrcoef(x[:,0], x[:,1])[0,1]:.2f}")

    monoL = meter.integrated_loudness(np.stack([mono, mono], axis=1))
    P(f"mono fold-down: {monoL:.1f} LUFS ({monoL - meta['lufs_integrated']:+.1f} dB vs stereo)  | samples >= 0.999: "
      f"{int(np.sum(np.abs(x) >= 0.999))}  | peak {20*np.log10(np.max(np.abs(x))):.2f} dBFS")
    S_ = np.abs(np.fft.rfft(mono * np.hanning(len(mono)))) ** 2; f_ = np.fft.rfftfreq(len(mono), 1 / SR)
    harsh = 10 * np.log10(S_[(f_ >= 2500) & (f_ < 5000)].sum() / S_[(f_ >= 300) & (f_ < 2500)].sum())
    P(f"harshness (2.5-5 kHz vs 0.3-2.5 kHz): {harsh:.1f} dB")
    P("bands  " + " ".join(f"{b:6.1f}" for b in bands(mono[: int(meta['final_hit_s'] * sr)])))
    bar = meta["bar_s"]
    per = [round(meter.integrated_loudness(x[int(b * bar * sr):int(min((b + 1) * bar * sr, len(x)))]), 1)
           for b in range(9) if (len(x) - b * bar * sr) > 0.5 * sr]
    P(f"per-bar LUFS {per}")
    sd = os.path.join(out, "stems", name)
    if os.path.isdir(sd):
        P("stems:")
        for f in sorted(glob.glob(os.path.join(sd, "*.wav"))):
            s, _ = sf.read(f)
            L = meter.integrated_loudness(s) if np.max(np.abs(s)) > 1e-5 else -99
            P(f"  {os.path.basename(f)[len(name)+6:-4]:<10} {L:6.1f} LUFS  peak {20*np.log10(np.max(np.abs(s))+1e-12):6.1f} dBFS")

        # phone speaker: 4th-order high-pass at 350 Hz, mono. Share of what is left that belongs to the lead stem(s)
        from scipy import signal as _sg
        sos = _sg.butter(4, 350, "high", fs=sr, output="sos")
        tot = 0.0; lead_e = 0.0
        for f in sorted(glob.glob(os.path.join(sd, "*.wav"))):
            s_, _ = sf.read(f); e_ = float(np.mean(_sg.sosfilt(sos, s_.mean(axis=1)) ** 2)); tot += e_
            key = os.path.basename(f)[len(name)+6:-4]
            if key in ("MUSICBOX", "PLUCK", "PIANO_R1", "PIANO_R2", "BELLS_R1"):
                lead_e += e_
        P(f"phone speaker (>350 Hz, mono): melody stems carry {100*lead_e/tot:.0f} % of the energy")
        # lead pitch vs score: YIN (continuous, parabolic) on the soloed lead stem, 30-120 ms after each onset
        lf = os.path.join(sd, f"{name}_STEM_{LEAD[meta['hook']]}.wav")
        s, _ = sf.read(lf); sm = librosa.resample(s.mean(axis=1), orig_sr=sr, target_sr=22050)
        dev = []
        notes = sorted(meta["melody"], key=lambda d: d["t"])
        for i, nt in enumerate(notes):
            if any(abs(o["t"] - nt["t"]) < 0.01 and o is not nt for o in notes):
                continue                                   # chords/octaves: skip
            if i + 1 < len(notes) and notes[i + 1]["t"] - nt["t"] < 0.125:
                continue                                   # a 16th: the next note starts inside the window
            seg = sm[int((nt["t"] + 0.03) * 22050): int((nt["t"] + 0.12) * 22050)]
            f0 = 440 * 2 ** ((nt["midi"] - 69) / 12)
            if len(seg) < 1500:
                continue
            ff = librosa.yin(seg, fmin=f0 / 1.12, fmax=f0 * 1.12, sr=22050, frame_length=1024)
            ff = ff[(ff > f0 / 1.11) & (ff < f0 * 1.11)]          # drop frames pinned to the search edges
            ref = librosa.yin(np.sin(2 * np.pi * f0 * np.arange(len(seg)) / 22050), fmin=f0 / 1.12, fmax=f0 * 1.12,
                              sr=22050, frame_length=1024)       # YIN's own bias at this pitch (~+2..4 c)
            if len(ff):
                dev.append(1200 * np.log2(np.median(ff) / np.median(ref)))
        dev = np.array(dev)
        P(f"lead pitch vs score ({LEAD[meta['hook']]}, YIN minus its sine-calibrated bias, +/-2 semitone window): {len(dev)} notes, median {np.median(dev):+.1f} c, "
          f"|dev|>50 c: {int(np.sum(np.abs(dev) > 50))}, 90th pct |dev| {np.percentile(np.abs(dev), 90):.0f} c")
open(os.path.join(out, "qa_report.txt"), "w").write("\n".join(lines) + "\n")
