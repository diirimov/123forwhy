"""python3 render.py [v1 v2 v3] : compose, mix, master.
  ../MALARIA_V*.wav               15.000 s previews with the narrator (48 kHz / 24 bit): a plain cut of the longer piece
  ../music_only/                  the same without the narrator
  ../continuous/                  the piece that goes on (12 bars after the drop), for full-length work
  ../stems/<name>/*.flac          stems of the continuous piece (they sum to the mix before the master limiter)
  ../cues/<name>_BEATMAP.json/.csv (beats, every note and hit, gains, sends), _SAMPLES.json"""
import os, sys, json, csv, importlib, shutil
import numpy as np, soundfile as sf
import engine as E, narrator, kit
from engine import SR, db, lufs

H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(H + "/..")
MODS = dict(v1="v1_jungle", v2="v2_parasite", v3="v3_swamp")
PREVIEW = 15 * SR
T_VOICE = 0.04
LEVEL = dict(intro=-18.6, voice=-13.6, drop=-11.0)      # LUFS of music under the voice, voice, music after the drop

def go(v):
    kit._c.clear(); E.USED.clear()       # same round robins whether one version or all are rendered
    mod = importlib.import_module(MODS[v]); C = E.Clock(mod.BPM, mod.BARS, mod.SWING); m = E.Mix(C); mod.compose(C, m)
    n = C.n
    kicks = [e["t"] for e in m.log.get("kick", [])] + [e["t"] for e in m.log.get("soft_kick", [])]
    buses = {}
    for k, x in m.b.items():
        x = x * mod.GAINS[k]
        if k in ("drums", "wood", "clap"): x = E.hp(x, 110)
        if k in ("organic", "low"): x = E.hp(x, 70 if k == "low" else 120)
        if k == "shaker": x = E.lp(E.hp(x, 2500), 11000)
        if k in ("lead", "answer"): x = E.hp(x, 260)
        if k in mod.DUCK: x = x * E.duck_env(n, kicks, mod.DUCK[k])[:, None]
        if hasattr(mod, "process"): x = mod.process(k, x, C)
        buses[k] = x
    # returns
    rv = sum(buses[k] * g for k, g in mod.SEND.items() if k in buses)
    buses["reverb"] = E.convolve(rv, E.reverb_ir(getattr(mod, "REVERB", 1.1)))
    dl = np.zeros((n, 2))
    for k, g in mod.DELAY.items():
        if k not in buses: continue
        src = E.lp(E.hp(buses[k], 500), 4200) * g
        for i, (steps, a, side) in enumerate(((3, 1.0, 0), (6, 0.45, 1), (9, 0.2, 0))):
            d = int(steps * C.s16 * SR); y = src[: n - d].mean(1) * a
            dl[d:, side] += y; dl[d:, 1 - side] += 0.25 * y
    buses["delay"] = dl
    # low end: one clean centre
    for k in ("kick", "bass"):
        if k in buses: buses[k] = np.repeat(buses[k].mean(1, keepdims=True), 2, 1)
    mix = E.mono_low(E.hp(sum(buses.values()), 28, 4))
    # smile and presence for a phone, tame the harsh band
    tone = lambda x: E.peq(E.peq(E.peq(E.peq(x, 55, -1.0, 1.0), 320, -1.5, 0.9), 1700, 1.0, 0.8), 3600, -0.8, 1.2)
    mix = tone(mix)
    mix = mix + (db(mod.SHELF) - 1) * E.hp(mix, 3000, 1)
    # automation: level under the voice vs after the drop (a fast step at the drop, no riser)
    d = int(C.drop * SR); intro_gain = db(LEVEL["intro"] - lufs(mix[:d])); drop_gain = db(LEVEL["drop"] - lufs(mix[d: PREVIEW]))
    t = np.arange(n) / SR
    g = np.interp(t, [0, C.drop - 0.5, C.drop - 0.03, C.drop - 0.002], [intro_gain, intro_gain, intro_gain * db(2.0), drop_gain])
    # bus glue on the drop only a little, then level again
    mus = E.compress(mix * g[:, None], -9, 1.6, 0.012, 0.12)
    mus *= db(np.interp(t, [C.drop - .01, C.drop], [0, LEVEL["drop"] - lufs(mus[d:PREVIEW])]))[:, None]
    # the voice
    vo = narrator.build(); i0 = int(T_VOICE * SR); voice = np.zeros((n, 2)); voice[i0:i0 + len(vo)] = vo[:, None]
    vend = T_VOICE + len(vo) / SR
    voice *= db(LEVEL["voice"] - lufs(voice[i0:i0 + len(vo)]))
    # the band steps back in the consonant range only while he speaks
    win = np.interp(t, [0, 0.02, vend - 0.06, vend + 0.04], [1, 1, 1, 0])
    band = E.bp(mus, 900, 3800, 2); carved = mus - band * ((1 - db(-5.0)) * win)[:, None]
    env = E._follow(np.abs(voice[:, 0]), np.exp(-1 / (.005 * SR)), np.exp(-1 / (.12 * SR)))
    key = np.clip(env / (np.percentile(env[i0:i0 + len(vo)], 60) + 1e-9), 0, 1)
    carved *= db(-2.0 * key * win)[:, None]
    mus = carved
    f = np.linspace(0, 1, 48)[:, None]; mus[:48] *= f
    full = E.limit(mus + voice, -1.6); mus_l = E.limit(mus, -1.6)
    N_ = int(round(C.end * SR)); r = E.rng("dither", v); dith = (r.random((N_, 2)) - r.random((N_, 2))) / 2 ** 23
    full = full[:N_] + dith; mus_l = mus_l[:N_] + dith
    name = mod.NAME
    for d_ in ("music_only", "continuous", "cues", f"stems/{name}"): os.makedirs(f"{OUT}/{d_}", exist_ok=True)
    sf.write(f"{OUT}/{name}.wav", full[:PREVIEW], SR, subtype="PCM_24")
    sf.write(f"{OUT}/music_only/{name}_MUSIC_ONLY.wav", mus_l[:PREVIEW], SR, subtype="PCM_24")
    sf.write(f"{OUT}/continuous/{name}_CONTINUOUS.wav", full, SR, subtype="PCM_24")
    if name.endswith("FULL_60S"): sf.write(f"{OUT}/continuous/{name}_INSTRUMENTAL.wav", mus_l, SR, subtype="PCM_24")
    # stems: every bus with the master automation (not the compressor or limiter); narrator apart
    shutil.rmtree(f"{OUT}/stems/{name}"); os.makedirs(f"{OUT}/stems/{name}")
    shelf = lambda x: x + (db(mod.SHELF) - 1) * E.hp(x, 3000, 1)
    S = {k: shelf(tone(E.mono_low(E.hp(x, 28, 4)))) * g[:, None] for k, x in buses.items()}; S["narrator"] = voice
    pad = min(1.0, 0.98 / max(np.abs(x).max() for x in S.values()))
    for k, x in S.items(): sf.write(f"{OUT}/stems/{name}/{k}.flac", x[:N_] * pad, SR, subtype="PCM_24")
    bm = dict(name=name, bpm=mod.BPM, meter="4/4", swing=mod.SWING, beat_s=C.beat, bar_s=C.bar, s16_s=C.s16, drop_s=round(C.drop, 4), preview_s=15.0,
              continuous_s=round(C.end, 3), narrator=dict(start=T_VOICE, end=round(vend, 3)),
              bars=[round(C.t(b), 4) for b in range(C.bars)], beats=[round(i * C.beat, 4) for i in range(4 * C.bars)],
              events={k: sorted(z, key=lambda e: e["t"]) for k, z in m.log.items()}, stem_pad_db=round(float(20 * np.log10(pad)), 2),
              gains=mod.GAINS, reverb_send=mod.SEND, delay_send=mod.DELAY, sidechain_db=mod.DUCK, levels_lufs=LEVEL)
    json.dump(bm, open(f"{OUT}/cues/{name}_BEATMAP.json", "w"), indent=0)
    with open(f"{OUT}/cues/{name}_BEATMAP.csv", "w") as fh:
        w = csv.writer(fh); w.writerow(["time_s", "event", "midi", "dur_s"])
        rows = [(e["t"], k, e.get("midi", ""), e.get("dur", "")) for k, z in m.log.items() for e in z]
        rows += [(round(i * C.beat, 4), "beat", "", "") for i in range(4 * C.bars)] + [(round(C.drop, 4), "DROP", "", "")]
        w.writerows(sorted(rows, key=lambda q: (float(q[0]), q[1])))
    print(f"{name}: drop {C.drop:.3f} voice {T_VOICE}-{vend:.3f} | preview {lufs(full[:PREVIEW]):.1f} LUFS, TP {E.true_peak(full[:PREVIEW]):.1f}, "
          f"music under voice {lufs(mus[:int(C.drop * SR)]):.1f}, drop {lufs(mus_l[int(C.drop * SR):PREVIEW]):.1f}, voice {lufs(voice[i0:i0 + len(vo)]):.1f}", flush=True)
    used = sorted(os.path.relpath(p, E.SMP) for p in E.USED)
    json.dump(used, open(f"{OUT}/cues/{name}_SAMPLES.json", "w"), indent=0)

if __name__ == "__main__":
    for v in sys.argv[1:] or list(MODS): go(v)
