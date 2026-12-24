"""python3 qa.py : checks the three delivered files themselves -> ../qa_report.txt"""
import glob, os, subprocess, tempfile, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly
from render import OUT
o = []
for f in sorted(glob.glob(f"{OUT}/JACK*.wav")):
    i = sf.info(f); y, sr = sf.read(f); M = pyln.Meter(sr); m = np.abs(y).max(1); env = np.array([np.sqrt(np.mean(y[k:k + 2400] ** 2)) for k in range(0, len(y) - 2400, 480)]); q = 20 * np.log10(env + 1e-9); a = q[: int(14.8 * 100)]; low = a < np.median(a) - 20; run = best = 0
    for v in low: run = run + 1 if v else 0; best = max(best, run)
    pk = []
    with tempfile.TemporaryDirectory() as d:
        for br in ("96k", "128k", "192k"): subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f, "-c:a", "aac", "-b:a", br, f"{d}/a.m4a"], check=True); subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{d}/a.m4a", "-c:a", "pcm_f32le", f"{d}/a.wav"], check=True); z, _ = sf.read(f"{d}/a.wav"); pk.append(20 * np.log10(np.abs(resample_poly(z, 4, 1, axis=0)).max()))
    o.append(f"{os.path.basename(f)}\n  {i.frames} samples = {i.frames / i.samplerate:.3f} s, {i.samplerate} Hz, {i.subtype}, {i.channels} channels\n  loudness {M.integrated_loudness(y):.2f} LUFS, true peak {20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()):.2f} dBTP, peak after AAC 96/128/192k: {' / '.join('%.1f' % p for p in pk)} dBTP\n  first sound above -20 dBFS at {np.argmax(m > .1) / sr * 1000:.0f} ms, first second {M.integrated_loudness(y[:sr]):.1f} LUFS, longest passage 20 dB under the median: {best * 10} ms\n  mono fold-down: {M.integrated_loudness(np.stack([y.mean(1)] * 2, 1)) - M.integrated_loudness(y):+.1f} LU")
open(f"{OUT}/qa_report.txt", "w").write("\n".join(o) + "\n"); print("\n".join(o))
