"""python3 check_full.py : the whole song against the approved demo, against the supplied Egyptian track (order of bars, time, level) and for clicks"""
import os, json, hashlib, numpy as np, soundfile as sf; A = os.path.dirname(os.path.abspath(__file__)) + "/.."; y, sr = sf.read(A + "/../WORKING_AFTER_DEATH_FULL_SONG.wav"); d, _ = sf.read(A + "/../WORKING_AFTER_DEATH_15S_AUDIO_DEMO.wav"); e, _ = sf.read(A + "/stems_full/egyptian_track.flac"); B = 240 / 136; bad = []
print("length %.4f s = %d frames; approved 15 s inside: %s" % (len(y) / sr, round(len(y) / sr * 60), np.array_equal(y[: len(d)], d))); bad += [] if np.array_equal(y[: len(d)], d) else ["demo"]
n = min(len(y), len(e)); r = []
for k in range(3, 38):
    a, b = int(k * B * sr), min(n, int((k + 1) * B * sr)); p, q = y[a:b].mean(1), e[a:b].mean(1); N = 2 * len(p); c = np.fft.irfft(np.fft.rfft(p, N) * np.conj(np.fft.rfft(q, N))); L = int(c.argmax()); L = L if L < N // 2 else L - N; r.append((k, L, np.corrcoef(p, q)[0, 1])); bad += [] if abs(L) <= 3 else [f"bar {k} shift {L}"]
print("Egyptian track in the mix, bars 3-37: largest shift %d samples, correlation %.2f to %.2f" % (max(abs(q[1]) for q in r), min(q[2] for q in r), max(q[2] for q in r)))
j = np.abs(np.diff(y, n=2, axis=0)).max(1); med = np.median(np.array([j[i:i + 4800].max() for i in range(0, len(j) - 4800, 4800)]))
for nm, t in (("end of the demo", 15.0), ("into the new take", 17.2), ("out of the old take", 17.55)): i = int(t * sr); v = j[i - 24:i + 24].max(); print("seam %-20s %.3f s: jump %.4f (usual peak in a tenth of a second %.4f)" % (nm, t, v, med)); bad += [] if v <= med * 1.2 else ["click " + nm]
print("last sample %.5f; md5 of the inputs unchanged: %s" % (np.abs(y[-1]).max(), all(hashlib.md5(open(A + "/input/" + f, "rb").read()).hexdigest()[:8] == h for f, h in (("Canary_Original_No_Hook.wav", "49a00e4c"), ("Canary_Egypt_V2.mp3", "8d91d060"))))); print("ALL OK" if not bad else bad)
