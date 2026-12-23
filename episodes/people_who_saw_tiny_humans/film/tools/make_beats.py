"""python3 tools/make_beats.py : music/full/cues/*_BEATS.json -> src/th_beats.js (THB)"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); c = json.load(open(f"{H}/../../music/full/cues/THE_PEOPLE_WHO_SAW_TINY_HUMANS_BEATS.json")); n = c["notes"]; T = lambda k: sorted({round(z["t"], 3) for z in n.get(k, [])})
d = dict(bpm=124, kicks=T("kick"), snares=T("snare"), lead=[[round(z["t"], 3), z["midi"], round(z["dur"], 3)] for z in sorted(n["lead"], key=lambda z: z["t"])], bass=[[round(z["t"], 3), z["midi"], round(z["dur"], 3)] for z in sorted(n["bass"], key=lambda z: z["t"])],
         claps=T("claps"), tiny=T("tiny"), canon=T("canon"), whisper=T("whisper"), taps=T("taps"), spark=T("spark"), moves=[[round(z["t"], 3), z["what"], z["strength"]] for z in c["cues"]])
open(f"{H}/../src/th_beats.js", "w").write("// written by tools/make_beats.py from the finished song: times in seconds\nconst THB = " + json.dumps(d, separators=(",", ":")) + ";\n"); print({k: len(v) if isinstance(v, list) else v for k, v in d.items()}); print(d["moves"])
