"""python3 tools/make_beats.py: src/fb_beats.js and SONG.md from the cue sheet of the whole song (music/full). Film bar 1 = the drop (4.6154 s) = bar 1 of the score. Up to 15 s the numbers are those of the opening."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); c = json.load(open(H + "/../../music/full/THE_FIRST_FAVELA_FULL_BEATS.json")); n = c["events"]; r = lambda x: round(x, 4); b = 60 / 130; END = c["length"]
T = lambda k: sorted({r(q["t"]) for q in n.get(k, [])}); N3 = lambda k: [[r(q["t"]), q["midi"], r(q["dur"])] for q in sorted(n.get(k, []), key=lambda q: q["t"])]
P = {-1: "...........x..x.", 0: "...x..x....x..x.", 1: "...x..x.........", 35: "...x..x."}                               # hand claps: under the narrator, and again in the last half bar
hands = sorted(r(10 * b + (k - 2) * 4 * b + i * b / 4) for k, p in P.items() for i, ch in enumerate(p) if ch == "x")
st = lambda bar, s: r(10 * b + (bar - 1) * 4 * b + s * b / 4)
laugh = [st(bar, s) for bar in (4, 8, 24, 33) for s in (8, 10, 11.9, 13, 14.2)]; squeal = [st(bar, s) for bar in (17, 18) for s in (10, 12)]; hey = [st(bar, s) for bar in (4, 8, 24, 33) for s in (8, 12)] + [st(34, 0)]
G = dict(bpm=130, drop=r(10 * b), kicks=T("kick"), heart=T("heart"), tcha=T("tcha"), claps=T("snare"), bass=N3("bass"), lead=N3("lead"), hands=hands, axe=T("axe"), boots=T("boots"), cavq=T("cavq"), ago=T("ago"), laugh=laugh, squeal=squeal, hey=hey, end=END)
words = [("Brazil's", .11), ("first", .71), ("famous", .97), ("favela", 1.51), ("was", 2.37), ("built", 2.51), ("by", 2.83), ("forgotten", 2.99), ("soldiers.", 3.56)]
open(H + "/../src/fb_beats.js", "w").write("// written by tools/make_beats.py from the song's own cue sheet: lead = the tune [t, midi, length], tcha = the baile clap, claps = backbeat, hands = hand claps, heart = soft kick under the narrator, axe = the blows of bars 17-18, boots = the marching feet of the war, laugh = the cuica, squeal = its frightened cry, hey = the men shout\nconst GB = " + json.dumps(G, separators=(",", ":")) + ";\n// the narrator's words on the film's clock (read off the take)\nconst NARR = " + json.dumps(dict(words=words, start=.11, end=4.21)) + ";\n")
NM = "C C# D D# E F F# G G# A A# B".split(); nm = lambda m: NM[m % 12] + str(m // 12 - 1)
WHAT = {5: "round 2", 9: "THE WAR: the tune walks DOWN; boots and a field drum, no claps", 13: "LIFE: A major, the second tune, a cavaquinho strums", 17: "THE CITY COMES: three blows, then a silence with a frightened squeal", 18: "three blows, a silence", 19: "the climb in double time over a drum roll, a kick on every eighth", 20: "up to the held breath: from step 8 everything stops", 21: "DROP 2: everybody climbs", 25: "ONE TONE HIGHER, violins on top", 29: "HOME: the second tune, whole band", 33: "the last phrase, ends on the home note; the hill laughs", 34: "LAST HIT, the chord rings; hand claps lead back to the beginning"}
o = ["# The song, bar by bar (film seconds)\n", "130 BPM, beat 0.4615, bar 1.84615, sixteenth 0.1154. `st(bar, step)`.\n"]
for bar in range(6, 35):
    a, z = st(bar, 0), st(bar + 1, 0); f = lambda L: " ".join("%.3f" % x for x in L if a - .02 <= x < z - .02)
    if bar in WHAT: o.append("**" + WHAT[bar] + "**\n")
    o.append("- **bar %d** %.3f: tune %s | kicks %s | clap-snaps %s%s\n" % (bar, a, " ".join("%.3f %s%s" % (t, nm(m), " (long, to %.2f)" % (t + d) if d > .4 else "") for t, m, d in G["lead"] if a - .02 <= t < z - .02) or "-", f(G["kicks"]), f(G["tcha"]) or "-", "".join(" | %s %s" % (k, f(G[k])) for k in ("axe", "boots", "laugh", "squeal", "hey", "hands") if f(G[k]))))
open(H + "/../SONG.md", "w").write("".join(o)); print({k: len(v) if isinstance(v, list) else v for k, v in G.items()}); print("hands", hands)
