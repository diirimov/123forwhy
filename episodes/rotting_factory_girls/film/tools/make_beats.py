"""python3 tools/make_beats.py : music/full/cues/BEATS.json + the audio -> src/rf_beats.js, BEATMAP.md. Times come from the score; each is looked for in the audio itself and the error is reported."""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
H = os.path.dirname(os.path.abspath(__file__)); M = H + "/../../music/full/"; x, sr = sf.read(M + "ROTTING_FACTORY_GIRLS_FULL_MUSIC.wav"); m = x.mean(1); c = json.load(open(M + "cues/BEATS.json")); L = c["notes"]; NF = 3971
def env(lo, hi): y = np.abs(sosfiltfilt(butter(3, [lo, hi], "band", fs=sr, output="sos"), m)); return np.sqrt(np.convolve(y ** 2, np.ones(144) / 144, "same"))
E = {"kick": env(38, 110), "clap": env(1800, 9000), "tune": env(700, 3500)}
def err(k, t): e = E[k]; i = int(t * sr); a, b = max(0, i - int(.045 * sr)), i + int(.045 * sr); d = np.log(e[a:b] + 1e-4); h = 240; g = d[h:] - d[:-h]; return (a + int(np.argmax(g)) + h // 2 - i) / sr * 1000 if len(g) else 0.
u = lambda k: sorted(set(round(q["t"], 3) for q in L.get(k, []))); kicks = sorted(round(t, 3) for t in c["kicks"]); lead = [[round(q["t"], 3), int(q["midi"]), round(q["dur"], 3)] for q in L["lead"]]; six = c["beat"] / 4
clock = [round(k * c["beat"] / 2, 3) for k in range(300) if k * c["beat"] / 2 < c["duration"] - .1]; bars = [round(b, 4) for b in c["bars"]]
matches = [0.0, 5.735, 12.794, 33.97, 65.735]
R = {k: [err(k, t) for t in T] for k, T in (("kick", kicks), ("clap", u("snare")), ("tune", [q[0] for q in lead]))}
lv = np.array([np.sqrt(np.mean(m[int(i / 60 * sr):int((i + 1) / 60 * sr)] ** 2)) if int((i + 1) / 60 * sr) <= len(m) else 0. for i in range(NF)]); lv = np.round(lv / np.percentile(lv, 98), 3).clip(0, 1.2)
js = dict(bpm=136, beat=round(c["beat"], 5), drop=round(c["drop"], 4), kicks=kicks, heart=u("heart"), snares=u("snare"), lead=lead, bass=u("bass"), answer=[[round(q["t"], 3), int(q["midi"]), round(q["dur"], 3)] for q in L["answer"]], clock=clock, matches=matches, bars=bars, level=lv.tolist())
open(H + "/../src/rf_beats.js", "w").write("// written by tools/make_beats.py from the finished song: times in seconds; lead = [time, midi, length]\nconst GB = " + json.dumps(js, separators=(",", ":")) + ";\n")
cue = {}; [cue.setdefault(q["bar"], []).append("%.2f %s" % (q["t"], q["what"])) for q in c["cues"]]; T = bars + [c["duration"]]; w = lambda A, b: " ".join("%.2f" % q for q in A if T[b] - .01 <= q < T[b + 1] - .01)
o = ["# Beat map (136 BPM, beat 0.4412 s, bar 1.7647 s; 14 beats under the narrator, bar 1 = the drop = 6.1765 s; 66.176 s)", "", "| Layer | events | median offset in the audio | 90 % within |", "|---|---|---|---|"] + ["| %s | %d | %+.0f ms | %.0f ms |" % (k, len(v), np.median(v), np.percentile(np.abs(np.array(v) - np.median(v)), 90)) for k, v in R.items()]
o += ["", "Under the narrator (0 to 6.18): the clock ticks on every half beat (0.2206 s); tune notes " + w([q[0] for q in lead], 0) if False else "Under the narrator the clock ticks every 0.2206 s; tune notes: " + " ".join("%.2f" % q[0] for q in lead if q[0] < 6.17), "", "| Bar | starts | what the music does | notes of the tune (s) | long answering notes |", "|---|---|---|---|---|"] + ["| %d | %.3f | %s | %s | %s |" % (b + 1, T[b], "; ".join(cue.get(b + 1, [])), w([q[0] for q in lead], b), w([q[0] for q in js["answer"]], b)) for b in range(34)]
o += ["", "Kicks fall on every beat from the drop (bar start + 0, 0.441, 0.882, 1.324) except bars 17-18 (a heart: +0, 0.33, 0.88, 1.21) and 33-34 (behind a wall); claps on beats 2 and 4; the bass on the offbeats. A match is heard at 0.00, 5.74, 12.79, 33.97, 65.74."]
open(H + "/../BEATMAP.md", "w").write("\n".join(o) + "\n"); print("\n".join(o[:9]))
