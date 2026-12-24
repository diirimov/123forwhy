"""python3 tools/make_beats.py: the song's own cue sheet -> src/cv_beats.js. 134 BPM, 37 bars after a pickup of 1.5 beats; bars count from 1 here (bar 1 = first downbeat, 0.6716 s)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(H + "/../../music/full/cues/CORONAVIRUS_2_0_MUSIC_BEATS.json")); N = J["notes"]; r = lambda x: round(x, 4)
G = dict(bpm=134, t0=.6716, kicks=[r(k) for k in J["kicks"]], snares=sorted({r(n["t"]) for n in N["snare"]}),
         lead=[[r(n["t"]), n["midi"], r(n["dur"]), n["vel"]] for n in sorted(N["lead"] + N.get("call", []), key=lambda q: q["t"])],
         tiny=[[r(n["t"]), n["midi"], r(n["dur"])] for n in N.get("tiny", [])], bass=[[r(n["t"]), n["midi"], r(n["dur"])] for n in N["bass"]], brass=sorted({r(n["t"]) for n in N["brass"]}), answer=sorted({r(n["t"]) for n in N.get("answer", [])}), bless=[r(n["t"]) for n in N.get("bless", [])])
open(H + "/../src/cv_beats.js", "w").write("// written by tools/make_beats.py from the song's cue sheet: lead [t, midi, dur, vel], kicks, snares ...\nconst GB = " + json.dumps(G, separators=(",", ":")) + ";\n"); print({k: len(v) if isinstance(v, list) else v for k, v in G.items()})
