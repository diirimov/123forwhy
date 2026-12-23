"""python3 make_beats.py STEMS_DIR -> ../BEATMAP.json + film/src/bm_beats.js : the film's clock, read from the score and checked against the audio."""
import os, sys, json
import score_full as F, v3_kings_last_ball as V3
import numpy as np, soundfile as sf
from scipy import signal
SR = 48000; D = sys.argv[1]; OUT = os.path.join(F.HERE, ".."); FILM = os.path.normpath(os.path.join(OUT, "../../film")); J = json.load(open(OUT + "/score_log.json")); T = F.T; BAR = 4 * F.BEAT; N = J["notes"]; r4 = lambda t: round(t, 4)
E = {"kick": [r4(t) for t in J["kicks"]]}
hook = dict(clap=[T(b, p) for b in range(8) for p in (3, 9)] + [T(8, 0)], clap2=[T(b, p) for b in range(8) for p in (10, 11)], tamb=[T(b, p) for b in range(8) for p in (2, 5, 8, 9, 11)], drum=[T(b, p) for b in range(8) for p in (0, 2, 3, 5, 6, 8, 10, 11)], crash=[T(0, 0), T(4, 0), T(8, 0)], stomp=[])
for k, v in hook.items(): E[k] = sorted({r4(t) for t in v} | {q["t"] for q in N.get(k, [])})
for k in ("bass", "lead", "echo", "shawm", "tenor"): E[k] = [dict(t=max(q["t"], 0), d=r4(q["dur"]), m=q["midi"], v=round(q["vel"], 2)) for q in N.get(k, [])]
E["shout"] = sorted([dict(t=r4(T(b, p)), kind="hey", v=v) for b, p, v in ((1, 9, 1.), (3, 9, 1.), (5, 9, 1.), (6, 9, .8), (7, 9, 1.))] + [dict(t=r4(T(b, p)), kind=k, v=v) for b, p, k, v in F.SHOUT], key=lambda q: q["t"])
E["choir"] = sorted([dict(t=r4(T(b, 0)), d=d) for b, d in ((2, 1.6), (4, 1.7), (5, 1.7), (6, 1.7), (7, 1.))] + [dict(t=r4(T(b, 0)), d=c[1]) for b, c in F.CHOIR.items()] + [dict(t=r4(T(b, 6)), d=c[1]) for b, c in F.CHOIR2.items()], key=lambda q: q["t"])
E["fall"] = [dict(t=r4(T(31, p)), d=.3, m=m, v=v) for p, m, v in ((1, 88, 1.), (4, 85, .8), (7, 81, .62), (10, 76, .46))]          # the four falling notes of bar 32: one for each dead dancer
SEC = [("hook", 0, "the approved hook"), ("something_wrong", 4, "same dance, the replies go flat"), ("dance", 8, "bigger band, B-strain; from bar 13 fiddles call, shawms answer"), ("tension", 16, "the floor climbs A - Bb - C - D - E"), ("fire", 20, "full unison, busiest hands, wrong notes"), ("darker", 27, "hook in minor, solo vielle, then solo fiddle, real voices"), ("memory", 31, "pipe hook, four falling notes; bar 33 tutti cadence and pickup into bar 1")]
S = [dict(name=n, bar=b + 1, t=r4(T(b, 0)), t1=r4(T(SEC[i + 1][1], 0) if i + 1 < len(SEC) else 60.), about=a) for i, (n, b, a) in enumerate(SEC)]
AC = sorted([(8, 0, "burst in: hit + HEY"), (16, 0, "torch: hit"), (20, 0, "fire takes hold: hit + HEY"), (24, 0, "HEY, crash"), (26, 0, "twelve falling notes begin"), (27, 0, "solo vielle"), (31, 0, "pipe"), (32, 6, "final cadence"), (0, 0, "downbeat, crash"), (4, 0, "crash, choir"), (22, 0, "curdled hook"), (10, 0, "crash"), (12, 0, "call and answer"), (14, 0, "running triplets"), (18, 0, "crash"), (29, 0, "solo fiddle")] + [(1, 9, "HEY! clap-clap"), (3, 9, "HEY! clap-clap"), (5, 9, "HEY! clap-clap"), (6, 9, "HEY (softer)"), (7, 9, "HEY! clap-clap")])
AC = [dict(t=r4(T(b, p)), k=k) for b, p, k in AC]
# 60 fps loudness envelopes, 0..1 on a 40 dB scale re each layer's own 99th percentile
st = {f[:-4]: sf.read(f"{D}/{f}")[0].mean(1) for f in os.listdir(D) if f.endswith(".wav")}; mix = sf.read(OUT + "/BURNING_MEN_V3_FULL_60S.wav")[0].mean(1)
G = dict(mix=mix, kick=st["kick"], bass=st["bass"], lead=st["lead"] + st["solo"] + st["pipe"], vox=st["vox"], choir=st["voxt"], clap=st["clap"] + st["clap2"], drum=st["drum"] + st["bigdrum"], tamb=st["tamb"], shawm=st["shawm"] + st["shawm2"])
def env(x): e = np.array([np.sqrt(np.mean(x[max(i * 800 - 200, 0):i * 800 + 800] ** 2) + 1e-12) for i in range(3600)]); d = 20 * np.log10(e / np.percentile(e, 99)); return [round(float(v), 2) for v in np.clip(1 + d / 40, 0, 1)]
BM = dict(bpm=132, beat=r4(F.BEAT), bar=round(BAR, 5), slot=round(F.BEAT / 3, 5), duration=60.0, bars=[r4(b * BAR) for b in range(33)], sections=S, events=E, accents=AC, envRate=60, env={k: env(x) for k, x in G.items()})
json.dump(BM, open(OUT + "/BEATMAP.json", "w"), separators=(",", ":")); os.makedirs(FILM + "/src", exist_ok=True); open(FILM + "/src/bm_beats.js", "w").write("'use strict';\nconst BM = " + json.dumps(BM, separators=(",", ":")) + ";\n")
# ---------------------------------------------------------------- check: every written event has an attack in its stem
def onset(x, t, lo, hi, w=.035, a=5):
    y = O[(id(x), lo, hi)] if (id(x), lo, hi) in O else O.setdefault((id(x), lo, hi), np.abs(signal.sosfiltfilt(signal.butter(3, [lo, hi], "band", fs=SR, output="sos"), x))); h = int(.002 * SR); i0 = int((t - w) * SR); i1 = int((t + w) * SR)
    if i0 < h: i0 = h
    e = np.array([y[i:i + h].mean() for i in range(i0, i1, h // 2)]); d = e[2 * a // 2:] - e[:-(2 * a // 2)]; k = int(np.argmax(e > e[:4].min() + .5 * (e.max() - e[:4].min()))); return (i0 + k * h // 2) / SR - t
O = {}
for n, x, ev, lo, hi in (("kick", st["kick"], E["kick"], 40, 400), ("clap", st["clap"], E["clap"], 800, 6000), ("clap2", st["clap2"], E["clap2"], 800, 6000), ("tamb", st["tamb"], E["tamb"], 3000, 11000), ("bass on 2nd/3rd slot", st["bass"], [q["t"] for q in E["bass"] if q["t"] / (F.BEAT / 3) % 3 > .5], 60, 900), ("lead on the beat (bowed attacks)", G["lead"], [q["t"] for q in E["lead"] if min(q["t"] / F.BEAT % 1, 1 - q["t"] / F.BEAT % 1) < .02], 300, 6000), ("shout HEY", st["vox"], [q["t"] for q in E["shout"] if q["kind"] == "hey"], 500, 4000)):
    r = np.array([onset(x, t, lo, hi) for t in ev]) * 1000; print(f"{n:34s} {len(ev):4d} events, attack vs score median {np.median(r):+.0f} ms, within 30 ms {100 * np.mean(np.abs(r) <= 30):.0f} %")
print("beat map:", {k: len(v) for k, v in E.items()}, os.path.getsize(FILM + "/src/bm_beats.js") // 1024, "KB")
