"""python3 tools/make_beats.py : the approved song V2A (../LAFAYETTE_V2A_ORIGINAL_GROOVE_EXTENDED.wav) as numbers for the picture -> src/la_beats.js, BEATS.md.
Up to 15.0 s the numbers of the approved opening stay as they are (the sound there is the same, sample for sample); after it the notes come from the score of V2A and are checked against the sound: every kick, clap and accent has to have an attack in the finished WAV"""
import os, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
H = os.path.dirname(os.path.abspath(__file__)); E = os.path.normpath(H + "/../.."); N = "LAFAYETTE_V2A_ORIGINAL_GROOVE_EXTENDED"; Z = 15.0; r3 = lambda v: round(float(v), 4)
s = open(E + "/film_full/src/la_beats.js").read(); G = json.JSONDecoder().raw_decode(s[s.index("{"):])[0]; J = json.load(open(f"{E}/music/full_v2/cues/{N}_BEATMAP.json"))
at = lambda q: q[0] if isinstance(q, list) else q
def add(k, L): G[k] = [q for q in G[k] if at(q) < Z] + [q for q in sorted(L, key=at) if Z <= at(q) < 60]
add("kicks", J["kicks"]); add("claps", J["claps"]); G.pop("pluck", None); G.pop("stabs", None); G["snaps"] = [q for q in G["snaps"] if q < Z]
for k, q in (("piano", "piano"), ("horn", "horns"), ("bass", "bass")):
    seen, L = set(), []
    for b, v in J[q].items():
        for e in v:
            t = e[2] if isinstance(e[2], float) else e[0]; m, d = e[1], e[3]; key = (round(t, 3), m)
            if key not in seen: seen.add(key); L.append([r3(t), m, r3(d)])
    add(k, L)
A = J["accents"]; G["hits"] = [q for q in G["hits"] if q < 25] + [25.9091, A["drop2"], 40.4545, A["blows"][0], A["payoff"], A["blow_49"], A["cymbal_51"], A["tag"], 58.6364]
G["blows"] = A["blows"]; G["lights"] = A["lights"]; G["double"] = [A["double"], r3(A["double"] + 0.62)]
y, sr = sf.read(f"{E}/{N}.wav"); m = y.mean(1); h = int(.002 * sr)
def flux(a, b): x = sosfiltfilt(butter(4, [a, b], "band", fs=sr, output="sos"), m); e = np.sqrt(np.add.reduceat(x ** 2, np.arange(0, len(x), h)) / h); e = np.log10(e + 1e-4); k = 8; o = np.zeros(len(e)); o[k:] = np.clip(e[k:] - e[:-k], 0, None); return o
LO, MI, HI = flux(35, 180), flux(300, 3000), flux(4000, 14000); ALL = LO + MI + HI
def near(F, t, w=.03): i = int(t / .002); a = max(i - int(w / .002), 0); q = F[a:i + int(w / .002) + 8]; return (a + int(np.argmax(q))) * .002 - t, float(q.max())
for k, F in (("kicks", LO), ("claps", HI)): D = [near(F, t)[0] * 1000 for t in G[k] if t >= Z]; print("%s after 15 s: %d, attack in the sound against the written time: median %+.0f ms, 90%% within %.0f..%.0f ms" % (k, len(D), np.median(D), np.percentile(D, 5), np.percentile(D, 95)))
beat = 60 / 132; med = np.median([near(ALL, i * beat)[1] for i in range(33, 132)]); rank = []
for i in range(33 * 4, 132 * 4): b, q = divmod(i, 4); g = q // 2; r = q - 2 * g; t = (b + (2 * g + (r * 1.22)) / 4) * beat; o, v = near(ALL, t, .02); rank.append((v / med, t, b, q))
TOP = sorted(sorted(rank, reverse=True)[:64], key=lambda q: q[1]); G["accents"] = [[r3(t), r3(v)] for v, t, b, q in TOP]
open(H + "/../src/la_beats.js", "w").write("// THE MAGICIAN'S DANCE, song V2A (60 s), written by tools/make_beats.py: times in seconds. piano, horn, bass: [t, midi, seconds]; hits: first beats of the big parts and blows; blows: three brass blows; lights: two small bells; double: the trumpet's words and their echo in the saxophone; accents: the 64 strongest attacks measured in the finished sound after 15 s [t, strength against an ordinary beat]\nconst LAB_ = " + json.dumps(G) + ";\n")
with open(H + "/../BEATS.md", "w") as f:
    f.write("# The song V2A in beats (132 BPM, beat = 0.454545 s, `bt(n)`)\nKick on every beat from 4.09 s to the end; clap on every second beat (odd numbers bt(33), bt(35)... are the first and third beat of a bar when (n - 9) % 4 is 0 or 2; claps fall on (n - 9) % 4 = 1 and 3).\n\n| Beat | Second | What sounds |\n|---|---|---|\n")
    X = {41: "groove returns, full band", 57: "CRASH: cymbal, the hook again", 73: "SECOND DROP: big drum, cymbal, hook in unison", 89: "cymbal, the brass asks", 101: "BLOW 1 (45.909), BLOW 2 at 46.275, BLOW 3 46.591", 105: "PAYOFF: big drum, everything plays", 108: "BLOW: brass lands together with the drum", 113: "cymbal", 115: "small bell 1 at 52.273, bell 2 at 52.500", 117: "trumpet speaks, 53.80 the saxophone repeats it (the double)", 121: "cymbal, the hook for the last time", 129: "last bar", 131: "last beat, then beat 0 of the film"}
    for n in range(33, 132): o = (n - 9) % 4; f.write("| bt(%d) | %.3f | %s%s |\n" % (n, n * beat, ("kick, first beat of bar %d" % ((n - 9) // 4)) if o == 0 else "kick + clap" if o in (1, 3) else "kick", (" · **" + X[n] + "**") if n in X else ""))
    f.write("\nStrongest attacks measured in the sound (second x strength against an ordinary beat):\n" + " ".join("%.3f x%.1f" % (t, v) for v, t, b, q in sorted(sorted(rank, reverse=True)[:40], key=lambda q: q[1])) + "\n")
print({k: len(v) for k, v in G.items() if hasattr(v, "__len__")})
