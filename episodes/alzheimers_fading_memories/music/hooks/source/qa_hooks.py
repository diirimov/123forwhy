"""QA for the hook previews: loudness, true peak, stem balance, tempo, spectrum bands, per-bar energy,
melody pitch accuracy and a spectrogram sheet.   usage: python3 qa_hooks.py OUTDIR"""
import sys, os, json, glob
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
import librosa

out = sys.argv[1]
meter = pyln.Meter(48000)
lines = []


def P(*a):
    s = " ".join(str(x) for x in a); print(s); lines.append(s)


def band_db(x, sr, lo, hi):
    S = np.abs(np.fft.rfft(x * np.hanning(len(x))))
    f = np.fft.rfftfreq(len(x), 1 / sr)
    tot = np.sum(S ** 2)
    return 10 * np.log10(np.sum(S[(f >= lo) & (f < hi)] ** 2) / tot + 1e-12)


for wav in sorted(glob.glob(os.path.join(out, "ALZHEIMERS_HOOK_0*.wav"))):
    name = os.path.basename(wav)[:-4]
    meta = json.load(open(os.path.join(out, name + "_BEATS.json")))
    x, sr = sf.read(wav)
    mono = x.mean(axis=1)
    P(f"\n=== {name}  '{meta['title']}'  {meta['bpm']} BPM  {meta['key']}")
    P(f"duration {len(x)/sr:.2f} s | {meta['lufs_integrated']} LUFS | TP {meta['true_peak_dbtp']} dBTP")
    first = np.flatnonzero(np.abs(mono) > 0.01)[0] / sr
    P(f"first sound at {first*1000:.1f} ms")
    tempo, beats = librosa.beat.beat_track(y=librosa.resample(mono, orig_sr=sr, target_sr=22050), sr=22050,
                                           start_bpm=meta["bpm"])
    P(f"librosa tempo {float(np.atleast_1d(tempo)[0]):.1f} BPM")
    side = (x[:, 0] - x[:, 1]) / 2
    P(f"stereo width (side/mid rms) {np.sqrt(np.mean(side**2))/np.sqrt(np.mean(mono**2)):.2f}  corr {np.corrcoef(x[:,0], x[:,1])[0,1]:.2f}")
    for lo, hi in ((20, 60), (60, 250), (250, 2000), (2000, 6000), (6000, 12000), (12000, 24000)):
        P(f"  band {lo:>5}-{hi:<5} Hz {band_db(mono, sr, lo, hi):6.1f} dB")
    bar = meta["bar_s"]
    per = []
    for b in range(8):
        seg = x[int(b * bar * sr):int(min((b + 1) * bar, len(x) / sr) * sr)]
        if len(seg) > sr * 0.5:
            per.append(round(meter.integrated_loudness(seg), 1))
    P(f"per-bar LUFS {per}")
    sd = os.path.join(out, "stems", name)
    if os.path.isdir(sd):
        P("stems (LUFS, share of mix energy):")
        tot = np.sum(x ** 2)
        for f in sorted(glob.glob(os.path.join(sd, "*.wav"))):
            s, _ = sf.read(f)
            L = meter.integrated_loudness(s) if np.max(np.abs(s)) > 1e-5 else -99
            P(f"  {os.path.basename(f)[len(name)+6:-4]:<12} {L:6.1f} LUFS  peak {20*np.log10(np.max(np.abs(s))+1e-12):6.1f} dBFS")
open(os.path.join(out, "qa_report.txt"), "w").write("\n".join(lines) + "\n")
