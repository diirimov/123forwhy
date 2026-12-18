"""Shared mix + master chain for the three hooks (identical processing, so the comparison is fair).

per track: gain, sidechain duck from the kick (depth/release), high/low cut, sends to plate / hall / room /
ping-pong delay. Bus: reverbs high-passed at 250 Hz and ducked by the kick; everything below 120 Hz folded to
mono; mix EQ; glue compression; 4x-oversampled look-ahead true-peak limiter at -1.2 dBTP; loudness to a
common target; TPDF dither at export.
"""
import zlib
import numpy as np
import pyloudnorm as pyln
from dsp import SR, db, butter, filt, make_ir, convolve_st, sidechain_env, compressor_gain, limiter_gain, svf_tv
from synthcore import pingpong, tape, chorus
from song import N

TARGET_LUFS = -14.0
CEILING = -1.2


def _irs():
    return dict(plate=make_ir(1.1, predelay=0.012, bright=1.1, seed=41, er_density=24, er_time=0.03, width=1.0),
                hall=make_ir(2.3, predelay=0.025, bright=0.8, seed=42, width=1.0),
                room=make_ir(0.45, predelay=0.004, bright=0.95, seed=43, er_density=22, er_time=0.025, width=0.8))


_IR = None


def auto_lp(y, windows):
    """Time-varying low-pass sweeps: windows = [(t0, t1, f0, f1)], exponential f0 -> f1 over [t0, t1].
    Only the window (plus a 40 ms tail) is processed; 10 ms equal-power splices at both ends."""
    y = y.copy()
    for t0, t1, f0, f1 in windows:
        i0, i1 = int(t0 * SR), min(int(t1 * SR) + int(0.04 * SR), len(y))
        n = i1 - i0
        k = np.arange(n) / max(1, int((t1 - t0) * SR))
        fc = f0 * (f1 / f0) ** np.clip(k, 0, 1)
        seg = np.stack([svf_tv(np.ascontiguousarray(y[i0:i1, c]), fc, 0.75, 0) for c in range(2)], axis=1)
        xf = int(0.01 * SR)
        w = np.ones(n)
        w[:xf] = np.sin(np.linspace(0, np.pi / 2, xf)) ** 2
        w[-xf:] = np.cos(np.linspace(0, np.pi / 2, xf)) ** 2
        y[i0:i1] = seg * w[:, None] + y[i0:i1] * (1 - w[:, None])
    return y


def mix(song, spec, delay_s, bus_fx=None, auto=None):
    """spec: track -> dict(g, sc, rel, hp, lp, plate, hall, room, dly, chorus, tape). Returns (mix, stems)."""
    global _IR
    if _IR is None:
        _IR = _irs()
    n = song.n
    kicks = sorted(song.kicks)
    sends = {k: np.zeros((n, 2)) for k in ("plate", "hall", "room", "dly")}
    dry = np.zeros((n, 2))
    stems = {}
    sc_cache = {}
    for name, x in song.tracks.items():
        p = spec.get(name, {})
        y = x * db(p.get("g", 0.0))
        if p.get("hp"):
            y = butter(y, "high", p["hp"], order=2)
        if p.get("lp"):
            y = butter(y, "low", p["lp"], order=2)
        for f0, q, gdb in p.get("eq", ()):
            y = filt(y, "peak", f0, q, gdb)
        if p.get("tape"):
            y = tape(y, p["tape"])
        if p.get("chorus"):
            y = chorus(y, mix=p["chorus"], seed=zlib.crc32(name.encode()) % 7)
        if auto and name not in auto["exclude"]:
            y = auto_lp(y, auto["windows"])
        if p.get("sc"):
            key = (p["sc"], p.get("rel", 0.14))
            if key not in sc_cache:
                sc_cache[key] = sidechain_env(kicks, n, p["sc"], release=p.get("rel", 0.14), hold=0.006)
            y = y * sc_cache[key][:, None]
        dry += y
        stems[name] = y
        for s in sends:
            if p.get(s) is not None:
                sends[s] += y * db(p[s])
    wet = np.zeros((n, 2))
    for s in ("plate", "hall", "room"):
        if np.any(sends[s]):
            wet += convolve_st(sends[s], _IR[s])
    if np.any(sends["dly"]):
        wet += pingpong(sends["dly"], delay_s, fb=0.38, lp=4200, hp=350) * 0.9
    wet = butter(wet, "high", 250, order=2)
    wet *= sidechain_env(kicks, n, 4.0, release=0.2)[:, None]
    out = dry + wet
    if bus_fx:
        out = bus_fx(out)
    # mono below 120 Hz
    lo = butter(out, "low", 120, order=4)
    out = out - lo + lo.mean(axis=1, keepdims=True)
    return out, stems


def master(x, target=TARGET_LUFS, tone=None, fade_out=0.35):
    x = butter(x, "high", 26, order=2)
    if tone:
        x = tone(x)
    meter = pyln.Meter(SR)
    seg = x[:N]
    x = x * db(-18.0 - meter.integrated_loudness(seg))
    det = np.max(np.abs(x), axis=1)
    glue = compressor_gain(det, -12.0, 1.7, 0.02, 0.16, knee=8.0)
    pre = 1.0
    for _ in range(6):
        y = x * (glue * pre)[:, None]
        lim = limiter_gain(y, ceiling_db=CEILING - 0.15)
        out = y * lim[:, None]
        L = meter.integrated_loudness(out[:N])
        pre *= db(target - L)
    out = out[:N]
    gr_glue = -20 * np.log10(glue[:N].min())
    gr_lim = -20 * np.log10(lim[:N].min())
    # 3 ms fade-in (sample 0 is the downbeat: keep the kick) and a short equal-power release at 15.0 s
    fi = np.minimum(np.arange(N) / (0.003 * SR), 1)
    tt = np.arange(N) / SR
    fo = np.cos(np.clip((tt - (tt[-1] - fade_out)) / fade_out, 0, 1) * np.pi / 2)
    out = out * (fi * fo)[:, None]
    return out, dict(glue_gr_db=round(gr_glue, 2), limiter_gr_db=round(gr_lim, 2))


def dither24(x, seed=7):
    r = np.random.default_rng(seed)
    lsb = 1.0 / (2 ** 23)
    return x + (r.random(x.shape) - r.random(x.shape)) * lsb
