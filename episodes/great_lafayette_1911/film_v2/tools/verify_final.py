"""python3 tools/verify_final.py FILM.mp4 [JOINED_RENDER.mp4] : sound of the delivered file against the approved song (offset, likeness, loudness, peak) and picture against the render"""
import sys, os, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly, correlate
F = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); raw = subprocess.run(["ffmpeg", "-v", "error", "-i", F, "-f", "f32le", "-ac", "2", "-ar", "48000", "-"], capture_output=True).stdout; y = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float); s, _ = sf.read(H + "/../../LAFAYETTE_V2A_ORIGINAL_GROOVE_EXTENDED.wav"); n = min(len(y), len(s)); a, b = y[:n].mean(1), s[:n].mean(1)
c = correlate(a[48000 * 20:48000 * 30], b[48000 * 20:48000 * 30], "same", "fft"); print("sound: %.3f s; offset against the song V2A %d samples; likeness %.4f; %.1f LUFS; true peak %.2f dBFS; samples at full scale %d" % (len(y) / 48000, int(c.argmax()) - 240000, np.corrcoef(a, b)[0, 1], pyln.Meter(48000).integrated_loudness(y), 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()), (np.abs(y) > .999).sum()))
if len(sys.argv) > 2:
    g = lambda p: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vf", "fps=4,scale=180:320:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout, np.uint8).reshape(-1, 320, 180).astype(int)
    A, B = g(F), g(sys.argv[2]); m = min(len(A), len(B)); d = np.abs(A[:m] - B[:m]).mean((1, 2)); print("picture: %d samples, mean difference to the render %.2f, largest %.2f of 255" % (m, d.mean(), d.max()))
