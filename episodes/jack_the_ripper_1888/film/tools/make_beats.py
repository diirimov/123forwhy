"""python3 tools/make_beats.py : the whole song (music/full/JACK_THE_RIPPER_FULL_THE_DEVILS_VIOLIN.wav) -> src/jr_beats.js
The score's own event list gives the times; every one of them is then looked for in the audio itself (onset inside its band), and the error is reported in BEATMAP.md."""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
H = os.path.dirname(os.path.abspath(__file__)); M = H + "/../../music/full/"; N = "JACK_THE_RIPPER_FULL_THE_DEVILS_VIOLIN"
x, sr = sf.read(M + N + ".wav"); m = x.mean(1); c = json.load(open(f"{M}{N}_BEATS.json")); L = c["notes"]
def env(lo, hi): y = np.abs(sosfiltfilt(butter(3, [lo, hi], "band", fs=sr, output="sos"), m)); w = 144; e = np.sqrt(np.convolve(y ** 2, np.ones(w) / w, "same")); return e
E = {"kick": env(38, 110), "snare": env(1800, 9000), "lead": env(700, 3500)}
def err(k, t): # where the band's level rises fastest within 45 ms of the written time
    e = E[k]; i = int(t * sr); a, b = max(0, i - int(.045 * sr)), i + int(.045 * sr); d = np.log(e[a:b] + 1e-4); h = 240; g = d[h:] - d[:-h]; return (a + int(np.argmax(g)) + h // 2 - i) / sr * 1000 if len(g) else 0.
kicks = sorted(set(round(t, 3) for t in c["kicks"] if t < 60)); sn = sorted(set(round(q["t"], 3) for q in L["snare"])); lead = sorted([[round(q["t"], 3), int(q["midi"]), round(q["dur"], 3)] for q in L["lead"]]); run = [round(q["t"], 3) for q in L["run"]]; ans = sorted([[round(q["t"], 3), int(q["midi"]), round(q["dur"], 3)] for q in L["answer"]]); bars = [round(b, 3) for b in c["bars"]]; brass = sorted(set(round(q["t"], 3) for q in L["brass"])); clk = sorted(round(q["t"], 3) for q in L["clock"])
R = {k: [err(k, t) for t in T if t > .06] for k, T in (("kick", kicks), ("snare", sn), ("lead", [q[0] for q in lead]))}
env60 = np.array([np.sqrt(np.mean(m[int(i / 60 * sr):int((i + 1) / 60 * sr)] ** 2)) for i in range(3600)]); env60 = np.round(env60 / np.percentile(env60, 98), 3).clip(0, 1.2)
js = dict(bpm=134, beat=round(60 / 134, 5), kicks=kicks, snares=sn, lead=lead, run=run, brass=brass, clock=clk, stop=[6.716, 7.164], drop=7.164, trills=[8.507, 12.090, 30.0], four=[13.881, 13.993, 14.104, 14.216], last=14.328, bars=bars, answer=ans, level=env60.tolist())
json.dump(js, open(H + "/../src/jr_beats.json", "w")); os.remove(H + "/../src/jr_beats.json"); open(H + "/../src/jr_beats.js", "w").write("// written by tools/make_beats.py from the approved track: times in seconds; lead = [time, midi, length]\nconst GB = " + json.dumps(js, separators=(",", ":")) + ";\n")
o = ["# Beat map of the whole song (The Devil's Violin, 134 BPM, bar = 1.791 s, beat = 0.448 s; bar 25 has only two beats)", "", "Written by `tools/make_beats.py`. Times come from the score and were checked against the audio:", "", "| Layer | events | median offset in the audio | 90 % within |", "|---|---|---|---|"] + [f"| {k} | {len(v)} | {np.median(v):+.0f} ms | {np.percentile(np.abs(np.array(v) - np.median(v)), 90):.0f} ms |" for k, v in R.items()]
T = bars + [60.]; w = lambda A, b: " ".join("%.2f" % q for q in A if T[b] - .01 <= q < T[b + 1] - .01); cue = {b: "; ".join(q["what"] for q in c["cues"] if q["bar"] == b + 1) for b in range(34)}
o += ["", "| Bar | starts | what the music does | violin notes (s) | answering low voice | brass hits |", "|---|---|---|---|---|---|"] + [f"| {b + 1} | {T[b]:.3f} | {cue[b]} | {w([q[0] for q in lead], b)} | {w([q[0] for q in ans], b)} | {w(brass, b)} |" for b in range(34)]
o += ["", "Kicks fall on every beat (bar start + 0, 0.448, 0.896, 1.343), claps on beats 2 and 4. Landmarks: stop 6.716-7.164, drop 7.164, the tape runs backwards 33.582-34.030, sweep back into bar 1 59.552-60."]
open(H + "/../BEATMAP.md", "w").write("\n".join(o) + "\n"); print("\n".join(o[:12])); print("\n".join(o[-14:]))
