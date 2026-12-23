"""python3 make_beats.py STEMS_DIR -> ../BEATMAP.json and film/src/db_beats.js: the film's clock, read from the score and checked against the sound of the stems"""
import os, sys, json, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; D = sys.argv[1]; J = json.load(open(H + "/../score_log.json")); B = 60 / 122; BAR = 4 * B; r4 = lambda t: round(float(t), 4); N, X = J["notes"], J["hits"]
E = {k: [r4(t) for t in X.get(k, [])] for k in ("clap", "snare", "hat", "oh", "conga", "bellc", "tick", "tom", "crash")}; E["kick"] = J["kicks"]
E["stab"] = sorted({r4(t) for k in ("piano", "piano2", "pianolow") for t in X.get(k, [])}); E["brass"] = X.get("brass", []); E["hitstr"] = X.get("hitstr", [])
for k in ("bass", "lead", "answer"): E[k] = [dict(t=r4(q["t"]), d=r4(q["dur"]), m=q["midi"], v=q["vel"]) for q in N.get(k, [])]
st = {f[:-5]: sf.read(f"{D}/{f}")[0].mean(1) for f in os.listdir(D) if f.endswith(".flac")}; mix = sf.read(H + "/../THE_DEADLY_BLUE_GLOW_MUSIC.wav")[0].mean(1); z = np.zeros(65 * SR)
G = dict(mix=mix, kick=st["kick"], bass=st["bass"], piano=st["piano"] + st["piano2"] + st["pianolow"], sax=st["sax"], strings=st["chst"] + st["chst2"] + st["hitstr"] + st["pad"], brass=st["brass"], tick=st["tick"], drums=st["snare"] + st["clap"] + st["conga"])
def env(x): e = np.array([np.sqrt(np.mean(x[max(i * 800 - 200, 0):i * 800 + 800] ** 2) + 1e-12) for i in range(3900)]); d = 20 * np.log10(e / np.percentile(e[e > 1e-5], 98)); return "".join(chr(48 + int(round(74 * v))) for v in np.clip(1 + d / 40, 0, 1))
S = J["sections"]; BM = dict(bpm=122, beat=round(B, 6), bar=round(BAR, 6), duration=65.0, grid=J["grid"], bars=[r4(i * BAR) for i in range(34)], sections=[dict(name=s["name"], bar=s["bar"], t=s["t"], t1=(S[i + 1]["t"] if i + 1 < len(S) else 65.), about=s["what"]) for i, s in enumerate(S)], chords=J["chords"], events=E, envRate=60, env={k: env(x) for k, x in G.items()})
json.dump(BM, open(H + "/../BEATMAP.json", "w"), separators=(",", ":")); open(H + "/../../../film/src/db_beats.js", "w").write("'use strict';\nconst BM = " + json.dumps(BM, separators=(",", ":")) + ";\n")
def rise(x, t): a = np.abs(x); i = int(t * SR); w = lambda p, q: np.sqrt(np.mean(a[max(i + int(p * SR), 0):i + int(q * SR)] ** 2) + 1e-12); return 20 * np.log10(w(0, .02) / w(-.03, -.004))
for n, x, ev in (("kick", st["kick"], E["kick"]), ("snare", st["snare"], E["snare"]), ("clap", st["clap"], E["clap"]), ("tick", st["tick"], E["tick"]), ("stab", G["piano"], E["stab"]), ("brass", st["brass"], E["brass"])): r = [rise(x, t) for t in ev if t > .05]; print("%-6s %3d events, %3.0f %% have an attack in the stem within 20 ms" % (n, len(ev), 100 * np.mean(np.array(r) > 3)))
print([(s["name"], s["bar"], s["t"]) for s in S])
