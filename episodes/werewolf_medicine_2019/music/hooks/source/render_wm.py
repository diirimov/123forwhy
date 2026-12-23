"""python3 render_wm.py [1 2 3 | sketch modules] [--stems] [--balance] [--out DIR] [--name NAME]
-> <NAME>.wav (48 kHz / 24 bit, exact length), cues/<NAME>_BEATS.json, midi/<NAME>.mid, stems/<NAME>/*.flac. Deterministic.
--balance: sets each track's gain so that it sits at the score's target T (LU relative to the kick) and stores it in gains_*.json"""
import os, sys, json, importlib
import numpy as np, soundfile as sf, pyloudnorm as pyln
from dsp import SR, filt
from kz_master import dither24
from dd_master import master
from gw_mix import mix
import mix as MX, wm_samp as S
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(os.path.join(HERE, "..")); LUFS = -12.5
M = lambda y: pyln.Meter(SR).integrated_loudness(y)
MODS = {"1": "wm_v1", "2": "wm_v2", "3": "wm_v3"}


def tone(x): return filt(filt(x, "peak", 270, .8, -1.0), "highshelf", 11500, .7, -1.0)


def gains(k, write=None):
    p = f"{HERE}/gains_{k}.json"
    if write is not None: json.dump(write, open(p, "w"), indent=1, sort_keys=True)
    return json.load(open(p)) if os.path.exists(p) else {}


PRG = dict(lead=10, lead2=108, men=52, bass=38, comp=27, pad=52, ghost=92, answer=108, low=12)
DRUMS = ("hatc", "patty", "cajon_h", "rattle", "pills", "tick", "cast", "palmas", "chk", "tri", "key", "fill", "timp", "kick", "clap", "snap", "shk", "shek", "bob", "bob2", "low", "conga", "talk", "clave", "bell", "log", "tom", "djem", "darb", "hat", "stomp", "body", "snare", "crash", "tamb", "cajon", "feet")


def midi(s, p, tpb=480):
    """every played event: one track per instrument, drums on channel 10, sections as markers"""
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


def render(k, out=OUT, stems=False, balance=False, name=None):
    mod = importlib.import_module(MODS.get(k, k)); gk = MODS.get(k, k)
    if MX._IR is None: MX._IR = MX._irs()
    s = mod.build(); s.name = name or s.name; spec = {a: dict(b) for a, b in mod.MIX.items()}; miss = set(s.tracks) - set(spec)
    if miss: raise SystemExit(f"no mix entry for {miss}")
    pre = None
    if balance:
        for a in spec: spec[a]["g"] = 0.
        _, st = mix(s, spec, mod.DELAY, levels_only=True); pre = st; k0 = M(st["kick"][:s.N]); g = {a: round(float(mod.T.get(a, 0) - (M(st[a][:s.N]) - k0)), 2) if a != "kick" else 0. for a in spec if a in st}; gains(gk, g)
    for a, v in gains(gk).items():
        if a in spec: spec[a]["g"] = v
    m, st = mix(s, spec, mod.DELAY, pre=pre)
    ride = np.interp(np.arange(len(m)) / SR, *zip(*[(0., (getattr(mod, "RIDE", None) or [(0, 0., 0.)])[0][1])] + [q for b, g0, g1 in getattr(mod, "RIDE", []) for q in ((s.t(b) - .03, g0), (s.t(b), g1))])); ride = (10 ** (ride / 20))[:, None]; m = m * ride; st = {a: v * ride for a, v in st.items()}          # a producer's hand on the fader (mix and stems alike)
    y, info = master(m, s.N, LUFS, tone=getattr(mod, "TONE", tone), fade_out=.25); y = dither24(y, seed=100 + sum(map(ord, gk))); os.makedirs(out, exist_ok=True); p = f"{out}/{s.name}.wav"; sf.write(p, y, SR, subtype="PCM_24")
    info.update(lufs=round(M(y), 2), seconds=round(len(y) / SR, 3)); nb = int(s.length / s.beat) + 1
    beats = [dict(i=i, t=round(s.t(i // 4, 4 * (i % 4)), 4), bar=i // 4 + 1, beat=i % 4 + 1) for i in range(nb) if s.t(i // 4, 4 * (i % 4)) < s.length]
    os.makedirs(f"{out}/cues", exist_ok=True)
    json.dump(dict(title=s.title, file=s.name + ".wav", bpm=s.bpm, key=s.key, grid="16 per bar", swing_16th=s.swing, duration_s=s.length, final_hit_s=round(s.final_t, 4), sections=s.sections, chords=s.chords, moves=sorted(s.moves, key=lambda z: z["t"]), cues=sorted(s.cues, key=lambda c: c["t"]), kicks=[round(t, 4) for t in sorted(s.kicks)], beats=beats, lead_tracks=getattr(mod, "LEAD", ["lead"]),
                   notes={a: sorted(b, key=lambda z: z["t"]) for a, b in s.notes.items()}, master=info), open(f"{out}/cues/{s.name}_BEATS.json", "w"), indent=1)
    midi(s, f"{out}/midi/{s.name}.mid")
    if stems:
        d = f"{out}/stems/{s.name}"; os.makedirs(d, exist_ok=True); g = min(1., .89 / max(np.abs(v[:s.N]).max() for v in [m, *st.values()]))
        for a, b in {**st, "premaster": m}.items():
            if np.any(b[:s.N]): sf.write(f"{d}/{a}.flac", b[:s.N] * g, SR, subtype="PCM_24")
    json.dump(sorted({os.path.relpath(u, S.HOME) if u.startswith("/") else u for u in S.USED}), open(f"{out}/cues/{s.name}_SAMPLES.json", "w"), indent=0)
    json.dump(sorted(S.NAMES), open(f"{out}/cues/.{s.name}_banks.json", "w")); print(s.name, json.dumps(info), flush=True); return p, s


if __name__ == "__main__":
    a = sys.argv[1:]; out = a[a.index("--out") + 1] if "--out" in a else OUT; nm = a[a.index("--name") + 1] if "--name" in a else None; skip = {out, nm}
    for k in [x for x in a if not x.startswith("--") and x not in skip] or ["1", "2", "3"]: render(k, out, "--stems" in a, "--balance" in a, nm)
