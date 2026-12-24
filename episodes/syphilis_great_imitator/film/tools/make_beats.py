"""python3 tools/make_beats.py : the song's cues -> src/sy_beats.js (SYB): every kick, note and event in seconds"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); f = [p for p in (f"{H}/../../music/full/cues/SYPHILIS_FILM_SOUNDTRACK_62S_BEATS.json", f"{H}/../../music/previews/cues/SYPHILIS_V1_INFECTED_BALLROOM_BEATS.json") if os.path.exists(p)][0]
c = json.load(open(f)); n = c["notes"]; T = lambda k: sorted({round(z["t"], 3) for z in n.get(k, [])}); N = lambda k: [[round(z["t"], 3), z["midi"], round(z["dur"], 3)] for z in sorted(n.get(k, []), key=lambda z: z["t"])]
d = dict(bpm=134, kicks=c["kicks"], snares=T("snare"), lead=N("lead"), bass=N("bass"), glass=T("glass"), brass=T("brass"), moves=[[round(z["t"], 3), z["what"], z["strength"]] for z in c["cues"]])
open(f"{H}/../src/sy_beats.js", "w").write("// written by tools/make_beats.py from the finished song: times in seconds\nconst SYB = " + json.dumps(d, separators=(",", ":")) + ";\n"); print(os.path.basename(f), {k: len(v) if isinstance(v, list) else v for k, v in d.items()})
