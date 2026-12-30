"""python3 make_beats.py : the music of the full film as numbers for the picture -> film/src/aa_beats.js. Before the arrangement is finished: the fixed grid (134 BPM, 60.000 s, drop on beat 7)."""
import os, json, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.normpath(H + "/../music/full"); B = 60 / 134; r = lambda v: round(float(v), 4); N = "AACHEN_FULL"
W = json.load(open(H + "/../music/opening_v2/narration/words_in_film.json")); W = W["words"] if isinstance(W, dict) else W; words = [[w[0], r(w[1]), r(w[2])] if isinstance(w, list) else [w["word"], r(w["start"]), r(w["end"])] for w in W]
kicks = [r(n * B) for n in range(134)]; claps = [r((8 + 2 * n) * B) for n in range(63)]; G = dict(drop=r(7 * B), kicks=kicks[7:], ikicks=kicks[:7], claps=claps, voice=[[0.0, 76, .67]], strings=[], bells=[], drums=[], breaths=[], accents=[], words=words, env=[1.0] * 3602)
f = f"{P}/cues/{N}_BEATMAP.json"
if os.path.exists(f):
    import soundfile as sf
    J = json.load(open(f)); E = J["events"]; Z = 60.2; ev = lambda k: sorted([[r(e["t"]), e["midi"], r(e["dur"])] for e in E.get(k, []) if e["t"] < Z]); ts = lambda k: sorted(r(t) for t in E.get(k, []) if t < Z)
    G["kicks"] = [r(t) for t in J["kicks"] if 7 * B - .01 <= t < Z]; G["voice"] = sorted(ev("intro_voice") + ev("voice")) or G["voice"]; G["strings"] = sorted(ev("intro_run") + ev("strings")); G["claps"] = ts("claps") or claps; G["bells"] = sorted(ts("intro_bells") + ts("bells")); G["drums"] = ts("drums")
    G["accents"] = [q if isinstance(q, (int, float)) else q.get("t") for q in J.get("accents", [])]
    y, sr = sf.read(f"{P}/AACHEN_FULL_SOUNDTRACK_V2_MUSIC_ONLY.wav"); m = y.mean(1); e = np.array([np.sqrt((m[max(0, int((i / 60 - .02) * sr)):int((i / 60 + .03) * sr)] ** 2).mean() + 1e-12) for i in range(3602)]); G["env"] = [r(v) for v in np.clip(e / np.percentile(e, 97), 0, 1.2)]
open(H + "/film/src/aa_beats.js", "w").write("// written by film_full/make_beats.py. voice (the women), strings: [t, midi, seconds]; ikicks: the soft pulse under the narrator; words [word, start, end]; env: loudness 60 times a second\n'use strict';\nconst AB = " + json.dumps(G) + ";\n"); print(len(G["kicks"]), "kicks", len(G["claps"]), "claps", len(G["voice"]), "notes")
