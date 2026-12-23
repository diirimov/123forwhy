"""python3 tools/make_beats.py : the supplied track -> src/gc_beats.js. 136 BPM exactly, 34 bars, 60.000 s, bar 1 at 0.000 (measured: phase error < 5 ms).
kicks/snares from the low and high bands on the beat grid; notes = where the harmony (melody, stabs) changes, on the 16th grid, with strength and pitch."""
import json, os, subprocess, numpy as np, soundfile as sf, librosa
H = os.path.dirname(os.path.abspath(__file__)); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", H + "/../../music/Rearview_136_original.mp3", "-c:a", "pcm_f32le", "/tmp/_gb.wav"], check=True); x, sr = sf.read("/tmp/_gb.wav"); os.remove("/tmp/_gb.wav"); m = librosa.resample(x.mean(1), orig_sr=sr, target_sr=24000); sr = 24000; T = 60 / 136 / 4; hop = 128
h, p = librosa.effects.hpss(m, margin=(2.0, 2.0)); C = np.abs(librosa.cqt(h, sr=sr, hop_length=hop, fmin=librosa.midi_to_hz(48), n_bins=60)); L = np.log1p(20 * C); t = np.arange(L.shape[1]) * hop / sr
S = np.abs(librosa.stft(m, n_fft=1024, hop_length=hop)) ** 2; fr = np.fft.rfftfreq(1024, 1 / sr); lo = S[(fr < 110)].sum(0); hi = S[(fr > 2500)].sum(0)
at = lambda y, a, b: y[..., np.searchsorted(t, a):max(np.searchsorted(t, a) + 1, np.searchsorted(t, b))].mean(-1)
fl = [float(np.maximum(at(L, i * T + .012, i * T + .07) - at(L, max(0, i * T - .06), max(.004, i * T - .008)), 0).sum()) for i in range(544)]; med = np.median(fl); notes = []
for i in range(544):
    if fl[i] > max(1.5 * med, .9) and fl[i] >= .8 * max(fl[max(0, i - 1):i + 2]): notes.append([round(i * T, 3), int(48 + np.argmax(at(C, i * T + .02, i * T + .1))), round(min(1, fl[i] / np.percentile(fl, 97)), 2)])
rl = np.array([10 * np.log10(at(lo, i * 4 * T + .005, i * 4 * T + .08) + 1e-9) for i in range(136)]); kicks = [round(i * 4 * T, 3) for i in range(136) if rl[i] > np.median(rl) - 5]
rh = np.array([10 * np.log10(at(hi, i * T + .0, i * T + .05) + 1e-9) for i in range(544)]); sn = [round(i * T, 3) for i in range(48, 544) if i % 8 == 4 and rh[i] > np.median(rh)]
js = dict(bpm=136, bars=34, kicks=kicks, snares=sn, toms=[3.74, 4.08, 4.40, 4.63], rolls=[round((10 * 16 + s) * T, 3) for s in range(8, 16)] + [round((32 * 16 + s) * T, 3) for s in range(8, 16)], stops=[[25.92, 26.471], [33.09, 33.529]], drop=5.294, last=58.235, tail=59.2, notes=notes)
open(H + "/../src/gc_beats.js", "w").write("// written by tools/make_beats.py from the supplied track: times in seconds\nconst GB = " + json.dumps(js, separators=(",", ":")) + ";\n")
for b in range(34): print("%2d %6.3f " % (b + 1, b * 16 * T) + "".join("#" if any(abs(n[0] - (b * 16 + s) * T) < .01 and n[2] > .55 for n in notes) else "+" if any(abs(n[0] - (b * 16 + s) * T) < .01 for n in notes) else "." for s in range(16)), " kicks", "".join("K" if any(abs(k - (b * 4 + q) * 4 * T) < .01 for k in kicks) else "." for q in range(4)))
