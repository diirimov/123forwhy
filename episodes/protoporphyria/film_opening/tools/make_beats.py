"""writes src/px_beats.js from the beat map of the narrated V2 track (../music/opening_v2)"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(H + "/../../music/opening_v2/PROTOPORPHYRIA_V2_CURSED_SUNLIGHT_BEATMAP.json")); b = J["beat_s"]; r = lambda x: round(x, 3)
drop = J["drop_s"]; lead = sorted([r(n["t"]), n["midi"], r(n["dur"])] for n in J["notes"] if n["part"].startswith("hook")); ans = sorted(r(n["t"]) for n in J["notes"] if n["part"].startswith("answer")); bass = sorted(r(n["t"]) for n in J["notes"] if n["part"] == "bass")
O = dict(bpm=136, beat=round(b, 6), drop=drop, narrator=J["narrator"], kicks=[r(k) for k in J["kicks"]], claps=[r(k) for i, k in enumerate(J["kicks"]) if i % 2], lead=lead, answer=ans, bass=bass, stabs=ans)
open(H + "/../src/px_beats.js", "w").write("// written by tools/make_beats.py from the beat map of CURSED SUNLIGHT with its narrator: seconds; lead = [time, midi, length] of the lute's hook\nconst GB = " + json.dumps(O, separators=(",", ":")) + ";\n")
print({k: (len(v) if isinstance(v, list) else v) for k, v in O.items()})
