"""Render, mix and master one version of THE 10 PLAGUES OF EGYPT soundtrack.

  python3 render.py A|B|C [--out DIR] [--stems DIR] [--solo trk,trk] [--mute trk,trk]

Writes <DIR>/EGYPT_<X>_<NAME>.wav (48 kHz / 24-bit stereo), <...>_BEATMAP.json and <...>_CUES.md.
Mix/master chain follows the house engine (TETANUS render.py): per-track gain/pan, hall + room convolution sends,
a tempo-synced dotted-8th delay send, kick sidechain on bass/instruments/reverbs, mix-bus tone, mono below 120 Hz,
glue compression, 4x-oversampled look-ahead true-peak limiter (detects on the full mix), LUFS normalisation.
"""
import os
import sys
import json
import importlib
import numpy as np
import soundfile as sf
import pyloudnorm as pyln

import dsp as D
from dsp import SR, db, pan, make_ir, convolve_st, sidechain_env, compressor_gain, limiter_gain, butter, filt
import egypt_inst as E
import samples as S

HERE = os.path.dirname(os.path.abspath(__file__))
SCORES = {"A": "score_a", "B": "score_b", "C": "score_c"}

STEM_GROUPS = {
    "DRUMS": ["kick", "clap", "hat", "ohat", "shaker"],
    "PERCUSSION": ["darb", "darb2", "duff", "riq", "tabl", "sagat"],
    "BASS": ["bass", "boom", "sub"],
    "OUD": ["oud", "oud2", "oud3"],
    "NEY": ["ney", "ney2"],
    "QANUN": ["qanun", "qanun2", "gliss"],
    "STRINGS": ["strings", "strings2", "cello"],
}


def args():
    a = sys.argv[1:]
    o = dict(which=a[0].upper(), out=os.path.join(HERE, ".."), stems=None, solo=None, mute=set())
    for i, x in enumerate(a):
        if x == "--out":
            o["out"] = a[i + 1]
        if x == "--stems":
            o["stems"] = a[i + 1]
        if x == "--solo":
            o["solo"] = set(a[i + 1].split(","))
        if x == "--mute":
            o["mute"] = set(a[i + 1].split(","))
    return o


# ---------------------------------------------------------------------------------------------------- render
def render_tracks(song):
    N = int(round(song.total * SR))
    P = song.params
    ev = song.ev
    kit = S.kit()
    rng = np.random.default_rng(7)
    tr = {}

    def mono_to_st(y, p=0.0, width=0.0):
        y = y[:N] if len(y) >= N else np.pad(y, (0, N - len(y)))
        return D.pan(y, p, width)

    def fit(x):
        return x[:N] if len(x) >= N else np.pad(x, ((0, N - len(x)), (0, 0)))

    HUMAN = {"oud": (3.0, 0.06), "qanun": (2.5, 0.06), "darb": (3.0, 0.08), "riq": (3.5, 0.10),
             "shaker": (3.0, 0.10), "duff": (2.0, 0.05), "tabl": (2.0, 0.05)}

    def humanize(evs, inst, seed):
        """deterministic micro-timing and velocity variation for hand-played parts (never on kick/clap/bass).
        Hook/beat-map times stay the score's; the jitter is a few ms, well inside the 30 ms sync tolerance."""
        if inst not in HUMAN:
            return evs
        ms, vp = HUMAN[inst]
        r = np.random.default_rng(seed)
        out = []
        for e in evs:
            e = dict(e)
            e["t"] = max(0.0, e["t"] + r.normal(0, ms / 2000.0))
            e["v"] = float(np.clip(e["v"] * (1 + r.normal(0, vp / 2)), 0.05, 1.25))
            out.append(e)
        return out

    for name, evs in ev.items():
        if not evs:
            continue
        p = P.get(name, {})
        inst = p.get("inst", name)
        evs = humanize(evs, inst, 1000 + sum(map(ord, name)))
        pn = song.mix.get(name, {}).get("pan", 0.0)
        wd = song.mix.get(name, {}).get("width", 0.0)
        kw = p.get("kw", {})
        if inst == "oud":
            tr[name] = mono_to_st(E.oud(evs, song.total, seed=p.get("seed", 1), **kw), pn, wd)
        elif inst == "qanun":
            tr[name] = mono_to_st(E.qanun(evs, song.total, seed=p.get("seed", 2), **kw), pn, wd)
        elif inst == "ney":
            tr[name] = mono_to_st(E.ney(evs, song.total, seed=p.get("seed", 3), **kw), pn, wd)
        elif inst == "strings":
            tr[name] = fit(E.strings(evs, song.total, seed=p.get("seed", 4), **kw))
        elif inst in ("bass_bounce", "bass_heavy", "bass_elastic"):
            fn = getattr(E, inst)
            tr[name] = mono_to_st(fn(evs, song.total, seed=p.get("seed", 5), **kw), 0.0)
        elif inst == "kick":
            bus = np.zeros(N)
            for i, e in enumerate(evs):
                D.add_at(bus, E.kick(e["v"], seed=i % 5, **kw), int(e["t"] * SR))
            tr[name] = mono_to_st(bus, 0.0)
        elif inst == "clap":
            bus = np.zeros(N)
            for i, e in enumerate(evs):
                x, _ = kit.hit("clap", rr=(i * 3) % 4 if e["v"] > 0.7 else 0)
                y = x * e["v"] * 0.8
                sn = E.snap(e["v"] * 0.5, seed=i % 4)
                L = min(len(y), len(sn))
                y = y.copy()
                y[:L] += sn[:L]
                D.add_at(bus, y, int(e["t"] * SR))
            tr[name] = mono_to_st(bus, pn, 0.4)
        elif inst == "darb":
            st = np.zeros((N, 2))
            cnt = {}
            for e in evs:
                s = e["stroke"]
                vl = 2 if e["v"] > 0.55 else 1
                k = f"darb_{s}_{vl}"
                cnt[k] = cnt.get(k, 0) + 1
                x, off = kit.hit(k, rr=cnt[k])
                g = {"doum": 1.0, "tek": 0.8, "ka": 0.62, "slap": 0.85, "flam": 0.75}[s]
                if vl == 1:
                    g *= 1.6     # the soft layer is recorded quieter: bring it up, but keep the timbre
                y = x * e["v"] * g
                ps = {"doum": -0.12, "tek": 0.22, "ka": 0.32, "slap": 0.0, "flam": 0.15}[s] + pn
                D.add_at(st, D.pan(y, max(-1, min(1, ps))), int((e["t"] - off) * SR))
            tr[name] = st
        elif inst == "duff":
            st = np.zeros((N, 2))
            for i, e in enumerate(evs):
                x, _ = kit.hit(e.get("stroke", "duff_dum"), rr=i)
                D.add_at(st, D.pan(x * e["v"], pn), int(e["t"] * SR))
            tr[name] = st
        elif inst == "riq":
            st = np.zeros((N, 2))
            for i, e in enumerate(evs):
                kind = "tamb_shake" if e.get("shake") else "tamb_hit"
                x, off = kit.hit(kind, rr=i)
                y = x * e["v"]
                # the riq's skin: a soft ka under the jingles on accented strokes
                if e["v"] > 0.7 and not e.get("shake"):
                    sk, _ = kit.hit("darb_ka_1", rr=i)
                    y = y.copy()
                    L = min(len(y), len(sk))
                    y[:L] += sk[:L] * 0.25 * e["v"]
                D.add_at(st, D.pan(y, pn + (0.08 if i % 2 else -0.04)), int((e["t"] - off) * SR))
            st = butter(st, "low", 9000, order=2)
            st = filt(st, "highshelf", 6000, 0.7, -3.0)
            tr[name] = st
        elif inst == "hat":
            bus = np.zeros(N)
            for i, e in enumerate(evs):
                D.add_at(bus, E.hat(e["v"], open_=e.get("open", False), seed=i % 7), int(e["t"] * SR))
            tr[name] = mono_to_st(bus, pn, 0.3)
        elif inst == "shaker":
            bus = np.zeros(N)
            for i, e in enumerate(evs):
                D.add_at(bus, E.shaker(e["v"], seed=i % 9), int(e["t"] * SR))
            tr[name] = mono_to_st(bus, pn, 0.5)
        elif inst == "tabl":
            bus = np.zeros(N)
            for i, e in enumerate(evs):
                D.add_at(bus, E.tabl(e["v"], f0=e.get("f0", kw.get("f0", 72.0)), seed=i % 4), int(e["t"] * SR))
            tr[name] = mono_to_st(bus, pn)
        elif inst == "boom":
            bus = np.zeros(N)
            for i, e in enumerate(evs):
                D.add_at(bus, E.boom(e["v"], f_start=e.get("f0", 70.0), f_end=e.get("f1", 34.0), seed=i),
                         int(e["t"] * SR))
            tr[name] = mono_to_st(bus, 0.0)
        elif inst == "sagat":
            st = np.zeros((N, 2))
            for i, e in enumerate(evs):
                x, _ = kit.hit("sagat", 0)
                y = x[: int(e.get("len", 0.35) * SR)].copy()
                f = int(0.08 * SR)
                y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
                D.add_at(st, D.pan(y * e["v"], pn + (0.2 if i % 2 else -0.2)), int(e["t"] * SR))
            tr[name] = butter(st, "low", 9500, order=2)
        else:
            raise KeyError(f"unknown instrument for track {name}: {inst}")
    return tr


# ---------------------------------------------------------------------------------------------------- mix
def mix(song, tr, mute=(), solo=None):
    N = int(round(song.total * SR))
    M = song.mix
    kicks = [e["t"] for e in song.ev.get("kick", [])]
    hall = make_ir(song.params.get("_hall_t60", 1.9), predelay=0.02, bright=0.75, seed=31, width=1.0)
    room = make_ir(0.6, predelay=0.006, bright=0.85, seed=32, er_density=20, er_time=0.03, width=0.8)
    duck_bass = sidechain_env(kicks, N, song.params.get("_duck_bass", 9.0), release=0.12)
    duck_inst = sidechain_env(kicks, N, 2.2, release=0.15)
    duck_rev = sidechain_env(kicks, N, 4.5, release=0.2)
    # dotted-8th ping-pong delay
    d8 = int(0.75 * song.G.beat * SR)
    dry = np.zeros((N, 2))
    hall_in = np.zeros((N, 2))
    room_in = np.zeros((N, 2))
    dly_in = np.zeros((N, 2))
    groups = {}
    for k, x in tr.items():
        if k in mute or (solo and k not in solo):
            continue
        cfg = M.get(k, {})
        y = x * db(cfg.get("gain", 0.0))
        for (kind, f, q, g) in cfg.get("eq", []):
            y = butter(y, kind, f) if kind in ("high", "low") else filt(y, kind, f, q, g)
        if k in ("bass", "sub"):
            y = y * duck_bass[:, None]
        elif cfg.get("duck", True) and k not in ("kick", "boom", "clap", "darb", "duff", "tabl", "riq", "hat",
                                                  "ohat", "shaker", "darb2", "sagat"):
            y = y * duck_inst[:, None]
        dry += y
        if cfg.get("hall") is not None:
            hall_in += y * db(cfg["hall"])
        if cfg.get("room") is not None:
            room_in += y * db(cfg["room"])
        if cfg.get("delay") is not None:
            dly_in += y * db(cfg["delay"])
        groups[k] = y
    # delay: L at d8, R at 2*d8, two feedback taps, dark
    dl = np.zeros((N, 2))
    src = butter(dly_in.mean(axis=1), "band", [400, 4500])
    for tap, (ch, g) in enumerate(((0, 0.55), (1, 0.42), (0, 0.25), (1, 0.15))):
        off = d8 * (tap + 1)
        if off < N:
            dl[off:, ch] += src[:N - off] * g
    wet = convolve_st(hall_in, hall) + convolve_st(room_in, room) * 0.9
    wet = butter(wet, "high", 200)
    wet = (wet + dl) * duck_rev[:, None]
    mixd = dry + wet

    def tone(x):
        x = butter(x, "high", 26, order=2)
        for (kind, f, q, g) in song.params.get("_tone", [("peak", 280, 0.9, -1.5)]):
            x = filt(x, kind, f, q, g)
        return x
    mixd = tone(mixd)
    lo = butter(mixd, "low", 120, order=4)
    mixd += lo.mean(axis=1, keepdims=True) - lo
    return mixd, groups, wet


# ---------------------------------------------------------------------------------------------------- master
def master(song, x, target=-13.0, ceiling=-1.2):
    N = len(x)
    meter = pyln.Meter(SR)
    norm = db(-16.0 - meter.integrated_loudness(x))
    x = x * norm
    det = np.max(np.abs(x), axis=1)
    glue = compressor_gain(det, -10.0, 1.8, 0.012, 0.16, knee=8.0)
    pre = 1.0
    for _ in range(6):
        y = x * glue[:, None] * pre
        lim = limiter_gain(y, ceiling_db=ceiling)
        out = y * lim[:, None]
        L = meter.integrated_loudness(out)
        pre *= db(target - L)
    gain = glue * pre * lim
    info = dict(glue_gr_max=round(-20 * np.log10(glue.min()), 2), lim_gr_max=round(-20 * np.log10(lim.min()), 2),
                lim_gr_p99=round(-20 * np.log10(np.percentile(lim, 1)), 2), pre_norm_db=round(20 * np.log10(norm), 2),
                makeup_db=round(20 * np.log10(pre), 2))
    fi = np.minimum(np.arange(N) / (0.002 * SR), 1)
    tl = song.params.get("_tail_fade", 0.5)
    u = np.clip((np.arange(N) / SR - (song.total - tl)) / tl, 0, 1)
    fo = np.cos(u * np.pi / 2) ** 1.5
    gain = gain * fi * fo
    return x * gain[:, None], gain * norm, info


def tpdf(x, bits=24, seed=11):
    r = np.random.default_rng(seed)
    q = 1.0 / (2 ** (bits - 1))
    return x + (r.random(x.shape) - r.random(x.shape)) * q


# ---------------------------------------------------------------------------------------------------- export
def beatmap(song, path_json, path_md, fname):
    G = song.G
    beats = []
    nb = int(np.ceil(song.total / G.beat))
    for i in range(nb):
        t = i * G.beat
        if t >= song.total:
            break
        beats.append(dict(i=i, t=round(t, 4), bar=i // 4 + 1, beat=i % 4 + 1, frame60=int(round(t * 60))))
    secs = []
    sb = sorted(song.sections)
    for j, (b, name, desc) in enumerate(sb):
        b2 = sb[j + 1][0] if j + 1 < len(sb) else None
        t0 = G.t(b, 0)
        t1 = G.t(b2, 0) if b2 is not None else song.total
        secs.append(dict(bar=b + 1, t0=round(t0, 3), t1=round(t1, 3), name=name, description=desc))
    layers = {}
    for k in ("kick", "clap", "darb", "tabl", "boom", "duff"):
        if k in song.ev:
            if k == "darb":
                layers["darb_doum"] = [round(e["t"], 4) for e in song.ev[k] if e.get("stroke") == "doum"]
                layers["darb_tek"] = [round(e["t"], 4) for e in song.ev[k] if e.get("stroke") in ("tek", "slap")]
            else:
                layers[k] = [round(e["t"], 4) for e in song.ev[k]]
    meta = dict(title=song.title, file=fname, bpm=G.bpm, swing=G.swing, key=song.key, mode=song.mode,
                time_signature="4/4", duration_s=round(song.total, 4), beat_s=round(G.beat, 6),
                bar_s=round(G.bar, 6), sample_rate=SR, bit_depth=24, bars=song.bars,
                downbeats=[round(G.t(b, 0), 4) for b in range(song.bars + 1) if G.t(b, 0) < song.total],
                sections=secs, accents=sorted(song.accents, key=lambda a: a["t"]),
                plague_reveal_slots=sorted(song.plague, key=lambda a: a["t"]),
                hook_notes=sorted(song.hook_notes, key=lambda a: a["t"]), layers=layers, beats=beats)
    with open(path_json, "w") as f:
        json.dump(meta, f, indent=1)
    names = "C C# D D# E F F# G G# A A# B".split()
    md = [f"# {song.title} — cue sheet", "",
          f"{G.bpm:g} BPM · {song.key} ({song.mode}) · 4/4 · bar = {G.bar:.4f} s · {song.total:.2f} s", "",
          "## Sections", "", "| Bar | Time (s) | Section | What happens |", "|---|---|---|---|"]
    for s in secs:
        md.append(f"| {s['bar']} | {s['t0']:.2f}–{s['t1']:.2f} | {s['name']} | {s['description']} |")
    md += ["", "## Accents (scene-transition points)", "", "| Time (s) | Bar.beat | Strength | Event |", "|---|---|---|---|"]
    for a in sorted(song.accents, key=lambda a: a["t"]):
        md.append(f"| {a['t']:.3f} | {a['bar']}.{a['beat']} | {'★' * a['strength']} | {a['label']} |")
    md += ["", "## Ten plague-reveal slots", "", "| # | Time (s) | Bar | Hit |", "|---|---|---|---|"]
    for i, a in enumerate(sorted(song.plague, key=lambda a: a["t"])):
        md.append(f"| {i + 1} | {a['t']:.3f} | {a['bar']} | {a['label']} |")
    with open(path_md, "w") as f:
        f.write("\n".join(md) + "\n")


def main():
    o = args()
    mod = importlib.import_module(SCORES[o["which"]])
    song = mod.build()
    print(f"{song.title}: {song.G.bpm} BPM, {song.bars} bars, {song.total:.3f} s", flush=True)
    tr = render_tracks(song)
    mixd, groups, wet = mix(song, tr, o["mute"], o["solo"])
    out, gain, info = master(song, mixd, target=song.params.get("_lufs", -13.0))
    out = tpdf(out)
    meter = pyln.Meter(SR)
    L = meter.integrated_loudness(out)
    print("master", info, "LUFS", round(L, 2), "peak dBFS", round(20 * np.log10(np.abs(out).max()), 2), flush=True)
    os.makedirs(o["out"], exist_ok=True)
    fname = f"EGYPT_{o['which']}_{song.slug}.wav"
    sf.write(os.path.join(o["out"], fname), out, SR, subtype="PCM_24")
    beatmap(song, os.path.join(o["out"], fname.replace(".wav", "_BEATMAP.json")),
            os.path.join(o["out"], fname.replace(".wav", "_CUES.md")), fname)
    if o["stems"]:
        os.makedirs(o["stems"], exist_ok=True)
        used = set()
        for gname, keys in STEM_GROUPS.items():
            ks = [k for k in keys if k in groups]
            if not ks:
                continue
            used |= set(ks)
            st = sum(groups[k] for k in ks)
            sf.write(os.path.join(o["stems"], f"{o['which']}_{gname}.wav"), st * gain[:, None], SR, subtype="PCM_24")
        rest = [k for k in groups if k not in used]
        if rest:
            print("WARNING: tracks without stem group:", rest)
        sf.write(os.path.join(o["stems"], f"{o['which']}_FX_RETURNS.wav"), wet * gain[:, None], SR, subtype="PCM_24")
    print("wrote", os.path.join(o["out"], fname), flush=True)


if __name__ == "__main__":
    main()
