"""python3 tools/make_beats.py : the supplied track -> src/eg_beats.js. 132 BPM exactly, 33 bars, 60.000 s, bar 1 at 0.000.
kicks/claps from the low and high bands on the beat grid; notes = where the harmony (music box, bass) changes, on the 16th grid, with strength and pitch; fills = the three hits (steps 8 10 12) at the end of every fourth bar."""
import json, os, subprocess, tempfile, numpy as np, soundfile as sf, librosa
H = os.path.dirname(os.path.abspath(__file__)); w = tempfile.mktemp(".wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", H + "/../../music/Clockwork_Dolls_132_original.mp3", "-c:a", "pcm_f32le", w], check=True); x, sr = sf.read(w); os.remove(w); m = librosa.resample(x.mean(1), orig_sr=sr, target_sr=24000); sr = 24000; T = 60 / 132 / 4; hop = 128; N = 33 * 16
h, p = librosa.effects.hpss(m, margin=(2.0, 2.0)); C = np.abs(librosa.cqt(h, sr=sr, hop_length=hop, fmin=librosa.midi_to_hz(48), n_bins=60)); L = np.log1p(20 * C); t = np.arange(L.shape[1]) * hop / sr
S = np.abs(librosa.stft(m, n_fft=1024, hop_length=hop)) ** 2; fr = np.fft.rfftfreq(1024, 1 / sr); lo = S[(fr < 110)].sum(0); hi = S[(fr > 2500)].sum(0)
at = lambda y, a, b: y[..., np.searchsorted(t, a):max(np.searchsorted(t, a) + 1, np.searchsorted(t, b))].mean(-1)
fl = [float(np.maximum(at(L[12:], i * T + .012, i * T + .07) - at(L[12:], max(0, i * T - .06), max(.004, i * T - .008)), 0).sum()) for i in range(N)]; notes = []
for b in range(33):                                                    # strength against the bar's own section, so that the quiet intro counts too
    a0, a1 = (0, 3) if b < 3 else (3, 20) if b < 20 else (20, 25) if b < 25 else (25, 33); med = np.median(fl[a0 * 16:a1 * 16]); top = np.percentile(fl[a0 * 16:a1 * 16], 97)
    for i in range(b * 16, b * 16 + 16):
        if fl[i] > max(1.35 * med, .5) and fl[i] >= .8 * max(fl[max(0, i - 1):i + 2]): notes.append([round(i * T, 3), int(48 + np.argmax(at(C, i * T + .02, i * T + .1))), round(min(1, fl[i] / top), 2)])
rl = np.array([10 * np.log10(at(lo, i * 4 * T + .005, i * 4 * T + .08) + 1e-9) for i in range(132)]); kicks = [round(i * 4 * T, 3) for i in range(12, 132) if rl[i] > np.median(rl[12:128]) - 6]
rh = np.array([10 * np.log10(at(hi, i * T, i * T + .05) + 1e-9) for i in range(N)]); sn = [round(i * T, 3) for i in range(48, N) if i % 8 == 4 and rh[i] > np.median(rh[48:512])]
F = [round(((b - 1) * 16 + s) * T, 3) for b in (7, 11, 15, 19, 23, 27, 31) for s in (8, 10, 12)]
js = dict(bpm=132, bars=33, kicks=kicks, snares=sn, fills=F, stops=[[round(22 * 16 * T + 13 * T, 3), round(23 * 16 * T, 3)]], drop=round(48 * T, 4), last=round(512 * T, 4), notes=notes)
open(H + "/../src/eg_beats.js", "w").write("// written by tools/make_beats.py from the supplied track: times in seconds\nconst GB = " + json.dumps(js, separators=(",", ":")) + ";\n")
for b in range(33): print("%2d %6.3f " % (b + 1, b * 16 * T) + "".join("#" if any(abs(n[0] - (b * 16 + s) * T) < .01 and n[2] > .55 for n in notes) else "+" if any(abs(n[0] - (b * 16 + s) * T) < .01 for n in notes) else "." for s in range(16)), " kicks", "".join("K" if any(abs(k - (b * 4 + q) * 4 * T) < .01 for k in kicks) else "." for q in range(4)), "claps", "".join("C" if any(abs(k - (b * 16 + q) * T) < .01 for k in sn) else "." for q in (4, 12)))
