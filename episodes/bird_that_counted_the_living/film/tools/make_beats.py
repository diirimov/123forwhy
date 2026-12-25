"""python3 tools/make_beats.py : the locked song (music/full) -> src/sc_beats.js. The score's own events give the times; the kicks and the riff are looked for in the audio and the error is reported"""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
H = os.path.dirname(os.path.abspath(__file__)); M = H + "/../../music/full/BIRD_FULL_SOUNDTRACK_67S"; x, sr = sf.read(M + ".wav"); m = x.mean(1); c = json.load(open(M + "_BEATS.json")); L = c["notes"]; J = 60 / c["bpm"]
def env(lo, hi): y = np.abs(sosfiltfilt(butter(3, [lo, hi], "band", fs=sr, output="sos"), m)); return np.sqrt(np.convolve(y ** 2, np.ones(144) / 144, "same"))
E = {"kick": env(38, 110), "lead": env(700, 3500)}
def err(k, t): e = E[k]; i = int(t * sr); a, b = max(0, i - int(.045 * sr)), i + int(.045 * sr); d = np.log(e[a:b] + 1e-4); h = 240; g = d[h:] - d[:-h]; return (a + int(np.argmax(g)) + h // 2 - i) / sr * 1000 if len(g) else 0.
N3 = lambda *k: sorted({(round(q["t"], 3), int(q["midi"]), round(q["dur"], 3)) for w in k for q in L.get(w, [])}); kicks = sorted({round(t, 3) for t in c["kicks"]}); lead = N3("lead"); lv = np.array([np.sqrt(np.mean(m[int(i / 60 * sr):int((i + 1) / 60 * sr)] ** 2)) for i in range(4020)]); lv = np.round(lv / np.percentile(lv, 98), 3).clip(0, 1.2)
js = dict(bpm=c["bpm"], beat=round(J, 6), kicks=kicks, claps=sorted({round(q["t"], 3) for q in L["snare"]}), lead=lead, stabs=[q[0] for q in N3("doom")], bells=N3("bells", "church bell"), drop=round(16 * J, 4), drop2=round(120 * J, 4), bars=[round(4 * J * b, 4) for b in range(40)], level=[float(v) for v in lv])
open(H + "/../src/sc_beats.js", "w").write("// written by tools/make_beats.py from the locked song: times in seconds; lead, bells = [time, midi, length]\nconst GB = " + json.dumps(js, separators=(",", ":")) + ";\n")
for k, T in (("kick", kicks), ("lead", [q[0] for q in lead])): r = np.array([err(k, t) for t in T if .06 < t < 66.4]); print(k, len(T), "median offset %.1f ms, 90 %% within %.0f ms" % (np.median(r), np.percentile(np.abs(r - np.median(r)), 90)))
