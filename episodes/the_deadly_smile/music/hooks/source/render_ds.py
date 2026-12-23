"""python3 render_ds.py [a b c] [--stems] [--balance] [--out DIR]
-> THE_DEADLY_SMILE_<X>.wav (48 kHz / 24 bit), cues/*_BEATS.json, midi/*.mid, stems/<NAME>/*.flac. Deterministic.
--balance: sets each track's gain so that it sits at the score's target T_ (LU relative to the kick), stored in gains_*.json"""
import os, sys, json, importlib
import numpy as np, soundfile as sf, pyloudnorm as pyln
from dsp import SR
from kz_master import dither24
from dd_master import master
from gw_mix import mix
import mix as MX, ds_samp as S, dd_samp as D
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(os.path.join(HERE, "..")); LUFS = -12.5
M = lambda y: pyln.Meter(SR).integrated_loudness(y)
PRG = dict(lead=48, lead_hp=6, lead_lo=42, lead_hi=48, bass=33, clav=7, comp=4, trem=44, answer=70, hum=53, rip=48, sax=66, brass=61, mand=25, reeds=68, strings=48, gtr=28)
DRUMS = ("kick", "clap", "snare", "ghost", "hat", "ohat", "conga", "tamb", "tom", "crash", "jaw", "boom", "snap", "frame", "cow", "bongo", "stomp", "shk", "syn")


def gains(k, write=None):
    p = f"{HERE}/gains_{k}.json"
    if write is not None: json.dump(write, open(p, "w"), indent=1, sort_keys=True)
    return json.load(open(p)) if os.path.exists(p) else {}


def midi(s, p, tpb=480):
    import mido
    f = mido.MidiFile(type=1, ticks_per_beat=tpb); tk = lambda t: int(round(t / s.beat * tpb)); m0 = mido.MidiTrack(); f.tracks.append(m0); m0.append(mido.MetaMessage("track_name", name=s.title)); m0.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(s.bpm))); m0.append(mido.MetaMessage("time_signature", numerator=4, denominator=4)); now = 0
    for t, x in sorted((z["t"], z["name"]) for z in s.sections): m0.append(mido.MetaMessage("marker", text=x, time=tk(t) - now)); now = tk(t)
    free = [c for c in range(16) if c != 9]; names = sorted({e[0] for e in s.ev}, key=lambda n: (n in DRUMS, n)); ci = 0
    for n in names:
        tr = mido.MidiTrack(); f.tracks.append(tr); tr.append(mido.MetaMessage("track_name", name=n)); c = 9 if n in DRUMS else free[ci % 15]; ci += n not in DRUMS; now = 0
        if c != 9: tr.append(mido.Message("program_change", channel=c, program=PRG.get(n.replace("vox_", ""), 0)))
        E = []
        for _, t, m, d, v in (e for e in s.ev if e[0] == n): E += [(tk(t), 1, m, max(1, min(127, int(100 * v)))), (max(tk(t + d), tk(t) + 10), 0, m, 0)]
        for t, on, m, v in sorted(E): tr.append(mido.Message("note_on" if on else "note_off", channel=c, note=m, velocity=v, time=t - now)); now = t
    os.makedirs(os.path.dirname(p), exist_ok=True); f.save(p)


def _cached_irs():
    """the synthetic reverbs are fixed (seeded): build them once per machine, reuse the exact arrays"""
    import dsp, gw_mix, zlib
    d = os.path.join(D.HOME, "ds_ir"); os.makedirs(d, exist_ok=True); real = dsp.make_ir
    def f(*a, **k):
        p = f"{d}/{zlib.crc32(repr((a, sorted(k.items()))).encode()):08x}.npy"
        if not os.path.exists(p): q = f"{p}.{os.getpid()}.npy"; np.save(q, real(*a, **k)); os.replace(q, p)
        return np.load(p)
    MX.make_ir = gw_mix.make_ir = f; MX._IR = MX._irs()


def render(k, out=OUT, stems=False, balance=False):
    mod = importlib.import_module("ds_" + k)
    if MX._IR is None: _cached_irs()
    s = mod.build(); spec = {a: dict(b) for a, b in mod.MIX.items()}; miss = set(s.tracks) - set(spec)
    if miss: raise SystemExit(f"no mix entry for {miss}")
    if balance:
        dry = {a: {**{x: y for x, y in p.items() if x not in ("plate", "hall", "room", "dly")}, "g": 0.} for a, p in spec.items()}      # levels are set on the dry channels
        for a in dry: dry[a].update({"plate": -200.} if a.startswith("vox") else {})
        import gw_mix; f0, gw_mix._fold = gw_mix._fold, lambda y: y; _, st = mix(s, dry, mod.DELAY); gw_mix._fold = f0          # (mono fold of the lows does not change a level); k0 = M(st["kick"][:s.N]); g = {a: round(float(mod.T_.get(a, 0) - (M(st[a][:s.N]) - k0)), 2) if a != "kick" else 0. for a in spec if a in st and np.any(st[a][:s.N])}; gains(k, g)
    for a, v in gains(k).items():
        if a in spec: spec[a]["g"] = v if np.isfinite(v) else 0.
    m, st = mix(s, spec, mod.DELAY)
    ride = np.interp(np.arange(len(m)) / SR, *zip(*[(0., 0.)] + [q for b, g0, g1 in getattr(mod, "RIDE", []) for q in ((s.t(b) - .03, g0), (s.t(b), g1))])); ride = (10 ** (ride / 20))[:, None]; m = m * ride; st = {a: v * ride for a, v in st.items()}
    y, info = master(m, s.N, LUFS, tone=mod.TONE, fade_out=.25); y = dither24(y, seed=100 + ord(k)); os.makedirs(out, exist_ok=True); p = f"{out}/{s.name}.wav"; sf.write(p, y, SR, subtype="PCM_24")
    info.update(lufs=round(M(y), 2), seconds=round(len(y) / SR, 3)); beats = [dict(i=i, t=round(s.t(i // 4, 4 * (i % 4)), 4), bar=i // 4 + 1, beat=i % 4 + 1) for i in range(40) if s.t(i // 4, 4 * (i % 4)) < s.length]
    os.makedirs(f"{out}/cues", exist_ok=True)
    json.dump(dict(title=s.title, file=s.name + ".wav", bpm=s.bpm, key=s.key, grid=getattr(mod, "GRID", "16 per bar"), swing_16th=s.swing, duration_s=s.length, final_hit_s=round(s.final_t, 4), sections=s.sections, chords=s.chords, moves=sorted(s.moves, key=lambda z: z["t"]), cues=sorted(s.cues, key=lambda c: c["t"]), kicks=[round(t, 4) for t in sorted(s.kicks)], beats=beats, lead_tracks=mod.LEAD,
                   notes={a: sorted(b, key=lambda z: z["t"]) for a, b in s.notes.items()}, master=info), open(f"{out}/cues/{s.name}_BEATS.json", "w"), indent=1)
    midi(s, f"{out}/midi/{s.name}.mid")
    if stems:
        d = f"{out}/stems/{s.name}"; os.makedirs(d, exist_ok=True); g = min(1., .89 / max(np.abs(v[:s.N]).max() for v in [m, *st.values()]))
        for a, b in {**st, "premaster": m}.items():
            if np.any(b[:s.N]): sf.write(f"{d}/{a}.flac", b[:s.N] * g, SR, subtype="PCM_24")
    json.dump(sorted(map(list, D.NAMES)), open(f"{HERE}/.banks_{k}.json", "w")); print(s.name, json.dumps(info), flush=True); return p


if __name__ == "__main__":
    a = sys.argv[1:]; out = a[a.index("--out") + 1] if "--out" in a else OUT
    for k in [x for x in a if x in ("a", "b", "c")] or ["a", "b", "c"]: render(k, out, "--stems" in a, "--balance" in a)
