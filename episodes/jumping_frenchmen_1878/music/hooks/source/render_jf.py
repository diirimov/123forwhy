"""python3 render_jf.py [1 2 3] [--stems] [--balance] [--out DIR]
-> ../JUMPING_FRENCHMEN_V*.wav (48 kHz / 24 bit, 15.000 s), ../cues/<NAME>_BEATS.json, ../midi/<NAME>.mid, ../stems/<NAME>/*.flac
Deterministic. Same mix engine (gw_mix) and master (kz_master) for the three, same loudness.
--balance: sets every track's gain so that it sits at the score's target T (LU from the kick) and writes the gains to gains_vK.json"""
import os, sys, json, importlib
import numpy as np, soundfile as sf, pyloudnorm as pyln
from dsp import SR, filt
from kz_master import master, dither24
from gw_mix import mix
import mix as MX
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(os.path.join(HERE, "..")); LUFS = -12.5
M = lambda y: pyln.Meter(SR).integrated_loudness(y)


def tone(x): return filt(filt(x, "peak", 260, .8, -1.0), "highshelf", 11500, .7, -1.5)


def gains(k, write=None):
    p = f"{HERE}/gains_v{k}.json"
    if write is not None: json.dump(write, open(p, "w"), indent=1, sort_keys=True)
    return json.load(open(p)) if os.path.exists(p) else {}


PRG = dict(fiddle=40, fid2=40, solo=40, vls=48, low=42, banjo=105, roll=105, bass=38, stab=48, marimba=12, pizz=45, accpz=45, acc=21, chords=21)
DRUM = ("kick", "clap", "axe", "axe2", "boots", "feet", "shaker", "tamb", "log", "cajon", "conga", "ohat", "knock", "snare", "rim", "djembe", "darb", "tumba", "tom", "bongo", "frame", "bell")


def midi(s, p, tpb=480):
    """every played event as a type-1 MIDI file: one track per instrument, drums on channel 10, commands and sections as markers"""
    import mido
    f = mido.MidiFile(type=1, ticks_per_beat=tpb); tk = lambda t: int(round(t / s.beat * tpb)); m0 = mido.MidiTrack(); f.tracks.append(m0); m0.append(mido.MetaMessage("track_name", name=s.title)); m0.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(s.bpm))); m0.append(mido.MetaMessage("time_signature", numerator=4, denominator=4)); now = 0
    for t, x in sorted([(z["t"], z["name"]) for z in s.sections] + [(z["t"], z["word"]) for z in s.commands]): m0.append(mido.MetaMessage("marker", text=x, time=tk(t) - now)); now = tk(t)
    free = [c for c in range(16) if c != 9]; names = sorted({e[0] for e in s.ev}, key=lambda n: (n in DRUM, n)); ci = 0
    for n in names:
        tr = mido.MidiTrack(); f.tracks.append(tr); tr.append(mido.MetaMessage("track_name", name=n)); c = 9 if n in DRUM else free[ci % 15]; ci += n not in DRUM; now = 0
        if c != 9: tr.append(mido.Message("program_change", channel=c, program=PRG.get(n, 0)))
        E = []; [E.extend([(tk(t), 1, m, max(1, min(127, int(100 * v)))), (max(tk(t + d), tk(t) + 10), 0, m, 0)]) for _, t, m, d, v in s.ev if _ == n]
        for t, on, m, v in sorted(E): tr.append(mido.Message("note_on" if on else "note_off", channel=c, note=m, velocity=v, time=t - now)); now = t
    os.makedirs(os.path.dirname(p), exist_ok=True); f.save(p)


def render(k, out=OUT, stems=False, balance=False):
    mod = importlib.import_module(f"jf_v{k}")
    if MX._IR is None: MX._IR = MX._irs()
    s = mod.build(); spec = {a: dict(b) for a, b in mod.MIX.items()}
    if balance:
        for a in spec: spec[a]["g"] = 0.
        _, st = mix(s, spec, mod.DELAY); k0 = M(st["kick"][:s.N]); g = {a: round(float(mod.T.get(a, 0) - (M(st[a][:s.N]) - k0)), 2) if a != "kick" else 0. for a in spec if a in st}; gains(k, g)
    for a, v in gains(k).items():
        if a in spec: spec[a]["g"] = v
    m, st = mix(s, spec, mod.DELAY)
    if hasattr(mod, "BUS"): m = mod.BUS(s, m)
    y, info = master(m, s.N, LUFS, tone=getattr(mod, "TONE", tone), fade_out=.25); y = dither24(y, seed=100 + int(k)); os.makedirs(out, exist_ok=True); p = f"{out}/{s.name}.wav"; sf.write(p, y, SR, subtype="PCM_24")
    info.update(lufs=round(M(y), 2), seconds=round(len(y) / SR, 3)); nb = int(s.length / s.beat) + 1; u = s.div // 4
    beats = [dict(i=i, t=round(s.t(i // 4, u * (i % 4)), 4), bar=i // 4 + 1, beat=i % 4 + 1) for i in range(nb) if s.t(i // 4, u * (i % 4)) < s.length]
    os.makedirs(f"{out}/cues", exist_ok=True)
    json.dump(dict(title=s.title, file=s.name + ".wav", bpm=s.bpm, key=s.key, grid=f"{s.div} per bar", swing_16th=s.swing, duration_s=s.length, final_hit_s=round(s.final_t, 4), sections=s.sections, chords=s.chords, moves=sorted(s.moves, key=lambda z: z["t"]), commands=s.commands, vocal_slots=s.slots,
                   cues=sorted(s.cues, key=lambda c: c["t"]), kicks=[round(t, 4) for t in sorted(s.kicks)], beats=beats, notes={a: sorted(b, key=lambda z: z["t"]) for a, b in s.notes.items()}, master=info), open(f"{out}/cues/{s.name}_BEATS.json", "w"), indent=1)
    midi(s, f"{out}/midi/{s.name}.mid")
    if stems:
        d = f"{out}/stems/{s.name}"; os.makedirs(d, exist_ok=True); g = min(1., .89 / max(np.abs(v[:s.N]).max() for v in [m, *st.values()]))
        for a, b in {**st, "premaster": m}.items():
            if np.any(b[:s.N]): sf.write(f"{d}/{a}.flac", b[:s.N] * g, SR, subtype="PCM_24")
    print(s.name, json.dumps(info), flush=True); return p, s


if __name__ == "__main__":
    a = sys.argv[1:]; out = a[a.index("--out") + 1] if "--out" in a else OUT
    for k in [x for x in a if x in ("1", "2", "3")] or ["1", "2", "3"]: render(k, out, "--stems" in a, "--balance" in a)
