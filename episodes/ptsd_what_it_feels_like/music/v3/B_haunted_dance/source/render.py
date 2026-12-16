"""THE HAUNTED DANCE -- render, mix and master.

usage:  python3 render.py sketch 1|2|3     -> ../sketches/SKETCH_<n>.wav (8 s)
        python3 render.py proto            -> ../../PTSD_MUSIC_V3_B_HAUNTED_DANCE.wav (18.0 s) + stems
"""
import os, sys, json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

from dsp import (SR, pan, place, make_ir, convolve_st, sidechain_env, compressor_gain, limiter_gain,
                 filt, butter, db)
import inst as I
import score as S

HERE = os.path.dirname(os.path.abspath(__file__))


def st(n):
    return np.zeros((n, 2))


def delay_st(x, d_l, d_r, fb, lp=2600, hp=300):
    """ping-pong dotted delay, darkened each repeat (the 'memory' echo)."""
    n = len(x)
    out = st(n)
    y = x.mean(1)
    g = 1.0
    for k in range(1, 5):
        g *= fb
        y = butter(butter(y, "low", lp), "high", hp)      # each repeat darker
        dd = int(round((d_l if k % 2 else d_r) * k * SR))
        ch = (k + 1) % 2                                     # L, R, L, R
        if dd < n:
            out[dd:, ch] += y[: n - dd] * g
    return out


def render_tracks(E, n, seed=7):
    rng = np.random.default_rng(seed)
    tr = {}
    if "lead" in E:
        lead_inst = E.get("_lead_inst", "bayan")
        if lead_inst == "bayan":
            tr["lead"] = pan(I.bayan(E["lead"], n, seed=11, **E.get("_bayan_kw", {})), -0.05)
        else:
            tr["lead"] = pan(I.violin(E["lead"], n, seed=3), -0.05)
    if "lead2" in E:     # bayan doubling an octave below (climax)
        tr["lead2"] = pan(I.bayan(E["lead2"], n, seed=17, low=0.0, bright=0.8, **E.get("_bayan_kw", {})), 0.18)
    if "vln" in E:
        tr["vln"] = pan(I.violin(E["vln"], n, seed=4, vib=1.0), 0.32)
    if "ans" in E:
        tr["ans"] = pan(I.violin(E["ans"], n, seed=6), 0.38)
    if "dbl" in E:
        tr["dbl"] = pan(I.cimbalom(E["dbl"], n, seed=5), 0.3)
    if "cimb2" in E:
        tr["cimb2"] = pan(I.cimbalom(E["cimb2"], n, seed=15, ring=0.8), -0.35)
    pads = [k for k in E if k.startswith("pad")]
    if pads:
        p = sum(I.bayan(E[k], n, seed=20 + i, low=0.0, bright=0.5, air=0.004) for i, k in enumerate(pads))
        tr["pad"] = pan(p, -0.25)
    stabs = [k for k in E if k.startswith("stab")]
    if stabs:
        p = sum(I.bayan(E[k], n, seed=30 + i, low=0.0, bright=0.9, beat_hz=E.get("_bayan_kw", {}).get("beat_hz"), keyclick=E.get("_bayan_kw", {}).get("keyclick", 0.0)) for i, k in enumerate(stabs))
        tr["stab"] = pan(p, -0.3)
    if "bass" in E:
        tr["bass"] = pan(I.bass(E["bass"], n), 0.0)

    def hits(key, fn, p=0.0, width=0.0):
        bus = st(n)
        for e in E.get(key, []):
            y = fn(e["vel"], rng)
            if y.ndim == 1:
                y = pan(y, p, width)
            else:
                th = (p + 1) * np.pi / 4
                y = y * np.array([np.cos(th), np.sin(th)]) * 1.41
            place(bus, y, e["t"])
        return bus

    tr["kick"] = hits("kick", (lambda v, r: I.kick_d(v, r)) if E.get("_kick") == "d" else (lambda v, r: I.kick(v, r)))
    tr["clap"] = hits("clap", I.clap, 0.0)
    tr["shaker"] = hits("shaker", I.shaker, -0.45)
    tr["tamb"] = hits("tamb", lambda v, r: I.hit("tamb", v, r, 0.35), 0.45)
    tr["dar"] = hits("tek", lambda v, r: I.hit("tek", v, r, 0.3), -0.2) + \
        hits("ka", lambda v, r: I.hit("ka", v, r, 0.25), -0.28) + \
        hits("doum", lambda v, r: I.hit("doum", v, r, 0.5), -0.1)
    tr["frame"] = hits("frame", lambda v, r: I.hit("frame", v, r, 0.7), 0.15)
    tr["tapan"] = hits("tapan", lambda v, r: I.hit("tapan", v, r, 0.9), 0.0)
    tr = {k: v for k, v in tr.items() if np.any(v)}
    return tr


GAINS = {"kick": -2.0, "bass": 3.0, "lead": -2.0, "lead2": -10.0, "vln": -14.0, "ans": -9.0, "dbl": 3.0,
         "cimb2": -3.0, "pad": -17.0, "stab": -9.0, "clap": 0.5, "shaker": -5.0, "tamb": -7.0,
         "dar": -1.5, "frame": -6.0, "tapan": -5.0}
SENDS = {"lead": (-14, -22, -17), "lead2": (-12, None, None), "vln": (-11, -20, -16), "ans": (-10, None, -14),
         "dbl": (-13, -20, -19), "cimb2": (-12, None, None), "pad": (-8, None, None),
         "stab": (-16, -18, None), "clap": (-15, -13, None), "dar": (None, -15, None),
         "frame": (-18, -14, None), "tamb": (None, -17, None), "tapan": (-18, None, None)}
DRY_NODUCK = ("kick", "clap", "frame", "tapan", "dar")


def mix(tr, kick_times, n, C, gains=None):
    g_ = {**GAINS, **(gains or {})}
    hall = make_ir(1.9, predelay=0.022, bright=0.75, seed=31, width=1.0)
    room = make_ir(0.5, predelay=0.006, bright=0.85, seed=32, er_density=20, er_time=0.03, width=0.8)
    duck_bass = sidechain_env(kick_times, n, 12.0, release=0.11, hold=0.015)
    duck_inst = sidechain_env(kick_times, n, 2.5, release=0.16)
    duck_pad = sidechain_env(kick_times, n, 6.0, release=0.2)
    duck_rev = sidechain_env(kick_times, n, 4.0, release=0.2)
    dry, h_in, r_in, d_in = st(n), st(n), st(n), st(n)
    stems = {}
    for k, x in tr.items():
        y = x * db(g_[k])
        if k == "bass":
            y = y * duck_bass[:, None]
        elif k == "pad":
            y = y * duck_pad[:, None]
        elif k not in DRY_NODUCK:
            y = y * duck_inst[:, None]
        stems[k] = y
        dry += y
        h, r, d = (SENDS.get(k, (None, None, None)) + (None,))[:3]
        if h is not None:
            h_in += y * db(h)
        if r is not None:
            r_in += y * db(r)
        if d is not None:
            d_in += y * db(d)
    wet = convolve_st(h_in, hall) + convolve_st(r_in, room)
    dotted = 3 * C.s16
    wet += delay_st(d_in, dotted, dotted, 0.45)
    wet = butter(wet, "high", 200)
    wet *= duck_rev[:, None]
    stems["fx_returns"] = wet
    m = dry + wet
    m = butter(m, "high", 32)
    m = filt(m, "peak", 300, 0.9, -1.5)
    m = filt(m, "highshelf", 8500, 0.7, -2.5)
    m = butter(m, "low", 15000, order=2)
    lo = butter(m, "low", 120, order=4)
    m = m + (lo.mean(axis=1, keepdims=True) - lo)
    return m, stems


def master(x, target=-13.0, ceiling=-1.2, fade_end=0.25, tail_from=None):
    n = len(x)
    meter = pyln.Meter(SR)
    x = x * db(-16.0 - meter.integrated_loudness(x))
    det = np.max(np.abs(x), axis=1)
    glue = compressor_gain(det, -10.0, 1.7, 0.015, 0.18, knee=8.0)
    pre = 1.0
    for _ in range(7):
        y = x * glue[:, None] * pre
        lim = limiter_gain(y, ceiling_db=ceiling - 0.15)
        out = y * lim[:, None]
        L = meter.integrated_loudness(out)
        pre *= db(target - L)
        if abs(target - L) < 0.005:
            break
    fi = np.minimum(np.arange(n) / (0.003 * SR), 1)
    tt = np.arange(n) / SR
    fo = np.clip((n / SR - tt) / fade_end, 0, 1) ** 1.5
    out = out * (fi * fo)[:, None]
    # TPDF dither to 24 bit
    rng = np.random.default_rng(99)
    q = 1 / 2 ** 23
    out = out + (rng.uniform(-0.5, 0.5, out.shape) + rng.uniform(-0.5, 0.5, out.shape)) * q
    info = dict(glue_gr_max=round(-20 * np.log10(glue.min()), 2),
                lim_gr_max=round(-20 * np.log10(lim.min()), 2),
                lim_gr_p99=round(-20 * np.log10(np.percentile(lim, 1)), 2))
    return out, info


def true_peak(x):
    up = signal.resample_poly(x, 4, 1, axis=0)
    return 20 * np.log10(np.max(np.abs(up)))


def report(path, x):
    meter = pyln.Meter(SR)
    print(os.path.basename(path), "LUFS", round(meter.integrated_loudness(x), 2), "TP",
          round(true_peak(x), 2), "dur", round(len(x) / SR, 3), "nan", bool(np.isnan(x).any()))


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "sketch":
        cid = int(sys.argv[2])
        E, C, dur = S.sketch(cid)
        E["_lead_inst"] = S.CANDS[cid]["lead"]
        n = int(dur * SR)
        tr = render_tracks(E, n)
        m, stems = mix(tr, [e["t"] for e in E["kick"]], n, C)
        out, info = master(m, target=-13.0)
        p = os.path.join(HERE, "..", "sketches", f"SKETCH_{cid}_{S.CANDS[cid]['name'].replace(' ', '_')}.wav")
        sf.write(p, out, SR, subtype="PCM_24")
        print(info)
        report(p, out)
    elif mode == "proto":
        import proto as P
        E, C, dur = P.build()
        n = int(round(18.0 * SR))
        tr = render_tracks(E, n)
        m, stems = mix(tr, [e["t"] for e in E["kick"]], n, C, gains=getattr(P, "GAINS", None))
        out, info = master(m, target=-13.0)
        p = os.path.join(HERE, "..", "..", "PTSD_MUSIC_V3_B_HAUNTED_DANCE.wav")
        sf.write(p, out, SR, subtype="PCM_24")
        print(info)
        report(p, out)
        if "--stems" in sys.argv:
            d = os.path.join(HERE, "..", "sketches", "stems")
            os.makedirs(d, exist_ok=True)
            for k, x in stems.items():
                sf.write(os.path.join(d, k + ".wav"), x.astype(np.float32), SR, subtype="FLOAT")
        json.dump(P.cues(C), open(os.path.join(HERE, "..", "PTSD_MUSIC_V3_B_CUES.json"), "w"), indent=1)
