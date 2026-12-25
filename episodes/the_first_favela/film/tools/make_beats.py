"""python3 tools/make_beats.py: src/ff_beats.js from the cue sheet of the approved song (version B). Bar 1 = the drop (4.6154 s); bars -1 and 0 lie under the narrator."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); c = json.load(open(H + "/../../music/demos_abc/cues/THE_FIRST_FAVELA_B_BEATS.json")); n = c["notes"]; r = lambda x: round(x, 4); E = 20.
G = dict(bpm=130, drop=r(c["drop"]), kicks=[r(x) for x in c["kicks"] if x < E], heart=[r(q["t"]) for q in n["heart"]], tcha=[r(q["t"]) for q in n["tcha"] if q["t"] < E], claps=[r(q["t"]) for q in n["snare"] if q["t"] < E], bass=[[r(q["t"]), q["midi"], r(q["dur"])] for q in n["bass"] if q["t"] < E], lead=[[r(q["t"]), q["midi"], r(q["dur"])] for q in n["lead"] if q["t"] < E], hands=[1.2692, 1.6154, 2.1923, 2.5385, 3.1154, 3.4615, 4.0385])
b = 60 / 130; hf = lambda bar, k: 10 * b + (bar - 1) * 4 * b + k * b / 4
G["hands"] = sorted(r(hf(bar, s)) for bar, S in ((-1, (11, 14)), (0, (0,)), (-1, ()), (0, ())) for s in S if 0 <= hf(bar, s) < 4.6)   # filled below from the pattern of the score
P = {-1: "...........x..x.", 0: "...x..x....x..x.", 1: "...x..x........."}                                                          # hand claps under the narrator (song_b.py), bars counted as in the film: -1, 0 and the bar before the drop
G["hands"] = sorted(r(10 * b + (k - 2 - .0) * 4 * b + i * b / 4) for k, p in ((-1 + 0, P[-1]), (0, P[0]), (1, P[1])) for i, ch in enumerate(p) if ch == "x")
words = [("Brazil's", .11), ("first", .71), ("famous", .97), ("favela", 1.51), ("was", 2.37), ("built", 2.51), ("by", 2.83), ("forgotten", 2.99), ("soldiers.", 3.56)]
open(H + "/../src/ff_beats.js", "w").write("// written by tools/make_beats.py from the approved song's own cue sheet: lead = the tune [t, midi, length], tcha = the baile clap, claps = backbeat, hands = claps under the narrator, heart = soft kick under the narrator\nconst GB = " + json.dumps(G, separators=(",", ":")) + ";\n// the narrator's words on the film's clock (read off the take)\nconst NARR = " + json.dumps(dict(words=words, start=.11, end=4.21)) + ";\n")
print({k: len(v) if isinstance(v, list) else v for k, v in G.items()}); print("hands", G["hands"])
