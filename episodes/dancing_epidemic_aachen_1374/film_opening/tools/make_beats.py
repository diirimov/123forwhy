"""python3 tools/make_beats.py : the approved music V2 (AACHEN_V2_DANCE_OF_POSSESSION.wav) as numbers for the picture -> src/aa_beats.js and BEATS.md.
Times are those of the score that made the sound; the kicks are checked against the finished file."""
import os, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.normpath(H + "/../../music/previews"); N = "AACHEN_V2_DANCE_OF_POSSESSION"
J = json.load(open(f"{P}/cues/{N}_BEATMAP.json")); B = J["beat_s"]; S = B / 4; Z = 15.6; drop = J["drop_s"]; r = lambda v: round(float(v), 4)
ev = lambda k: sorted([[r(e["t"]), e["midi"], r(e["dur"])] for e in J["events"][k] if e["t"] < Z]); ts = lambda k: sorted(r(t) for t in J["events"][k] if t < Z)
# under the narrator the women sing the hook four times as long (v2_possession.py, intro)
slow = [(0, 0, 9, 76), (0, 9, 3, 77), (0, 12, 4, 76), (1, 0, 8, 79), (1, 8, 4, 77), (1, 12, 4, 74), (2, 0, 6, 76), (2, 6, 3, 77), (2, 9, 3, 76)]
bar = 16 * S; intro = [[r(b * bar + s * S), m, r(l * S)] for b, s, l, m in slow]
drums = [r(b * bar + s * S) for b, g in enumerate(("9..7....8..7....", "9..7..6.8..7.6..", "9..7..6.8.677889")) for s, c in enumerate(g) if c != "."] + [r(drop + b * bar + s * S) for b in range(6) for s, c in enumerate("9.5...8..6..7.5." if b % 4 != 3 else "9.5...8..6778899") if c != "."]
y, sr = sf.read(f"{P}/{N}_MUSIC_ONLY.wav"); m = y.mean(1); w = int(.05 * sr)
env = np.array([np.sqrt((m[max(0, int((i / 60 - .02) * sr)):int((i / 60 + .03) * sr)] ** 2).mean() + 1e-12) for i in range(901)]); env = np.clip(env / np.percentile(env, 97), 0, 1.2)
lo = np.abs(sosfiltfilt(butter(4, 120, "low", fs=sr, output="sos"), m)); d = []
for t in J["kicks"]:
    if t < 14.8: i = int((t - .03) * sr); q = lo[i:i + int(.09 * sr)]; d.append(1000 * (np.argmax(q > .5 * q.max()) / sr - .03))
print("kicks in the picture's time: %d, the low end rises after the written time by %.0f ms (%.0f..%.0f)" % (len(d), np.median(d), min(d), max(d)))
G = dict(drop=drop, kicks=[r(t) for t in J["kicks"] if t < Z], ikicks=[r(i * B) for i in range(12)], claps=ts("claps"), voice=intro + ev("voice"), strings=ev("strings"), bells=[0.0, r(bar), r(2 * bar)] + ts("bells"), breaths=ts("breaths"), drums=sorted(t for t in drums if t < Z), words=J["narrator"]["words"], env=[r(v) for v in env])
open(H + "/../src/aa_beats.js", "w").write("// written by tools/make_beats.py from the score of the approved music. voice (the women), strings: [t, midi, seconds]; ikicks: the soft pulse under the narrator; words [word, start, end]; env: loudness 60 times a second\n'use strict';\nconst AB = " + json.dumps(G) + ";\n")
nm = lambda q: "C C# D D# E F F# G G# A A# B".split()[q % 12] + str(q // 12 - 1)
with open(H + "/../BEATS.md", "w") as f:
    f.write("# The song in beats: 134 BPM, beat 0.44776 s, bar 1.79104 s\n`bt(n)` = beat n from 0.000. The DROP is bt(12) = 5.3731. Kick on every beat from the drop on (soft pulse before), claps on beats 2 and 4 of a bar.\n\nNarrator: " + ", ".join("%s %.2f-%.2f" % tuple(w) for w in G["words"]) + "\n\n| beat | seconds | women | strings | drums |\n|---|---|---|---|---|\n")
    for n in range(34):
        a = n * B; sel = lambda L: " ".join("%s@%.3f" % (nm(q[1]), q[0]) for q in L if a - .004 <= q[0] < a + B - .004); f.write(f"| {n} | {a:.3f} | {sel(G['voice'])} | {sel(G['strings'])} | {' '.join('%.3f' % t for t in G['drums'] if a - .004 <= t < a + B - .004)} |\n")
