"""python3 tools/make_beats.py SYNC.json : the song's own cue sheet -> src/nd_beats.js (the film's clock)"""
import sys, json
J = json.load(open(sys.argv[1])); r = lambda x: round(x, 4)
GB = dict(bpm=136, drop=J["drop_s"], kicks=J["kicks"], claps=J.get("claps", []), lead=[[r(n[0]), n[1], r(n[2]) if len(n) > 2 else .2] for n in J["lead"]], bass=[[r(b), 36] for b in J.get("bass", [])], heart=[r(i * 60 / 136) for i in range(8)], tcha=[], hands=[])
NARR = dict(words=J["words"], start=J["narrator"][0], end=J["narrator"][1])
open("src/nd_beats.js", "w").write("// written by tools/make_beats.py from the cue sheet of the approved song. bar 1 starts on the drop (3.5294 s); st(bar, sixteenth 0..15) in seconds\n'use strict';\nconst GB = " + json.dumps(GB, separators=(",", ":")) + ";\nconst NARR = " + json.dumps(NARR, separators=(",", ":")) + ";\n")
