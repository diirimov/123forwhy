"""python3 make_beatmap.py STEMS_DIR: ../cues/JAKE_LEG_C_BEATS.json + the master -> film/src/beat_map.js (const BM).
Events are {t, ...} objects (motion.js reads .t); env strings decode with k2_base.js envArr: (charCode-48)/74."""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); S = sys.argv[1]; FILM = os.path.join(H, "../../../film")
c = json.load(open(H + "/../cues/JAKE_LEG_C_BEATS.json")); T = 1.875; r4 = lambda x: round(float(x), 4)
def env(p):
    m = sf.read(p, always_2d=True)[0].mean(1).reshape(-1, 800); return 20 * np.log10(np.sqrt((m ** 2).mean(1) + 1e-12))
enc = lambda v: "".join(chr(48 + int(round(x * 74))) for x in np.clip(v, 0, 1)).replace("\\", "[")
dbe = lambda d, top: (d - (top - 34)) / 34
E = {"mix": enc(dbe(env(H + "/../JAKE_LEG_C_FINAL.wav"), -6))}
for n, k in (("gtr", "lead"), ("banjo", "banjo"), ("bass", "bass"), ("steps", "step"), ("conga", "conga")):
    d = env(f"{S}/{n}.wav"); E[k] = enc(dbe(d, np.quantile(d, .995)))
k = np.zeros(3600)
for t in c["kicks"]:
    i = int(round(t * 60)); n = min(18, 3600 - i); k[i:i + n] = np.maximum(k[i:i + n], np.exp(-np.arange(n) / 5))
E["kick"] = enc(k)
where = lambda t: (int((t + 1e-3) // T) + 1, r4((t % T) / T * 16))
note = lambda L: [dict(t=r4(z["t"]), p=z["midi"], d=r4(z["dur"]), v=z["vel"]) for z in c["notes"][L]]
hit = lambda *ks: sorted((dict(t=z["t"], v=z["v"]) for q in ks for z in c["hits"][q]), key=lambda z: z["t"])
steps = [dict(t=z["t"], foot=z["foot"], kind=z["kind"], v=z["vel"], bar=z["bar"], step=z["step"]) for z in c["footsteps"]]
ev = dict(kick=[dict(t=t, v=1) for t in c["kicks"]], clap=[dict(t=t, v=1) for t in c["claps"]], step=steps, lead=note("lead"), banjo=note("answer"), bass=note("bass"),
          conga=hit("conga"), djembe=hit("djembe"), bongo=hit("bongo"), wood=hit("wood"), shaker=hit("shaker"))
fz = [dict(t=r4((b - 1) * T + 9 * T / 16), end=r4(b * T), bar=b, label=l) for b, l in ((4, "stop 1: banjo run on the radio over feet"), (8, "stop 2: feet and claps"), (24, "stop 3: feet and claps"), (32, "stop 4: feet alone, then the loop"))]
acc = []
for s in c["sections"]: acc.append(dict(t=s["start"], k="section:" + s["name"], s=3))
for z in steps:
    if z["kind"] in ("slap", "stomp") and z["v"] >= .9: acc.append(dict(t=z["t"], k=z["kind"] + z["foot"], s=2))
for b in range(32): acc += [dict(t=r4(b * T + .46875), k="backbeat", s=1)] + ([dict(t=r4(b * T + 3 * .46875), k="backbeat", s=1)] if b + 1 not in (4, 8, 24, 32) else [])
acc.sort(key=lambda z: (z["t"], -z["s"]))
BM = dict(bpm=128, beat=.46875, bar=T, s16=T / 16, swing=.56, duration=60.0, frames=3600, loop=True, bars=[r4(i * T) if i % 2 == 0 else round(i * T, 5) for i in range(36)], sections=c["sections"],
          freezes=fz, chords=c["chords"], events=ev, accents=acc, envRate=60, env=E)
open(FILM + "/src/beat_map.js", "w").write("// JAKE LEG - music clock (music/full/source/make_beatmap.py; JAKE_LEG_C_FINAL.wav, 128 BPM, 32 bars, 60.000 s)\nconst BM = " + json.dumps(BM, separators=(",", ":")) + ";\n")
rows = "\n".join(f"| {s['name']} | {s['bars'][0]}-{s['bars'][1]} | {s['start']:.3f}-{s['end']:.3f} |" for s in c["sections"])
ft = "\n".join(f"| {b} | {(b-1)*T:.3f} | " + ", ".join(f"{z['t']:.3f} {z['foot']} {z['kind']}" for z in steps if z["bar"] == b) + " |" for b in range(1, 33))
open(FILM + "/BEATMAP.md", "w").write(f"""# JAKE LEG beat map

`src/beat_map.js` (`const BM`) is generated from the score and the locked master `music/full/JAKE_LEG_C_FINAL.wav`.
128 BPM, bar 1.875 s, beat 0.46875 s (28.125 frames), 16ths swung 0.56, 32 bars = 60.000 s = 3600 frames, loops to 0.
Bar 1 is `BM.bars[0]`; `ST(bar0, step)` in motion.js gives any swung 16th.

- `events.kick clap step lead banjo bass conga djembe bongo wood shaker`: objects with `t`, `v`; notes add `p` (MIDI) and `d`;
  steps add `foot` (L/R), `kind`, `bar`, `step`. `banjo` holds the banjo's own lines (it also doubles `lead` in bars 5-8, 21-32).
- `kind`: `slap` = the sole landing flat (foot-drop slap), `heel` = heel, `stomp` = whole foot, `scuff` = dragged toe.
- `env.mix lead banjo bass step conga kick`: 60 per second, read with `E(name, t)`.
- `accents`: s 3 section start, 2 loud slap or stomp, 1 backbeat (beats 2 and 4). `freezes`: the four stops (never a frozen picture; feet go on).

| Section | Bars | Time (s) |
|---|---|---|
{rows}

## Every footstep

| Bar | Start | Steps |
|---|---|---|
{ft}
""")
print({k: len(v) for k, v in ev.items()}, len(acc), fz)
