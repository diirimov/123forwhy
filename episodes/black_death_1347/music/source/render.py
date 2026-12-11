"""
Render, mix and master THE BLACK DEATH.

    python3 render.py [outdir]        (default: ..  i.e. episodes/black_death_1347/music/)

Writes THE_BLACK_DEATH_FINAL.wav (48 kHz / 24-bit / stereo, exactly 90.000 s), stems/ (24-bit WAV; they sum to the
final master before dither, because the master's EQ, width and gain curve are linear and applied identically to
every stem), and work/score.json (every event, section and accent) for exports.py.

Mix: every layer is set to a TARGET active-RMS level (dB, relative), so the balance is explicit and editable here.
Master: EQ -> mono below 120 Hz -> width -> glue compressor gain + 4x-oversampled look-ahead true-peak limiter gain,
both computed on the full mix and applied to each stem -> TPDF dither on the final only.
"""
import json
import os
import sys
import time

import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d

import engine as E
import song as S
from engine import SR, filt, peq, shelf

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, ".."))
NAME = "THE_BLACK_DEATH_FINAL"
TARGET_LUFS = -14.0
CEIL_DBTP = -1.3

# active-RMS targets in dB (relative scale; kick = 0)
TARGET = {
    "kick": 3.5, "clap": -9.0, "snare": -10.0, "tom": -8.0, "cym": -22.0,
    "riq": -16.5, "shaker": -25.0, "frame": -13.0, "tamb": -24.0, "darb": -13.5, "bdrum": -10.0,
    "bass": -2.5, "sub": -1.0,
    "gurdy": -9.0, "gurdy_lo": -15.5, "lute_lead": -15.0,
    "fiddle": -14.5, "fiddle2": -17.0,
    "flute": -11.0, "descant": -16.5,
    "bell_big": -10.0, "bell_toll": -12.0, "carillon": -16.5,
    "organ": -19.0, "drone": -22.5, "lute": -19.0,
    "fx": -12.0, "boom": -9.0,
}
DUCK = {"bass": 0.75, "sub": 0.8, "drone": 0.5, "organ": 0.35, "lute": 0.25, "gurdy_lo": 0.2, "fiddle2": 0.15,
        "bell_big": 0.2, "darb": 0.15}
STEM_FILE = {s: f"BD_STEM_{i + 1:02d}_{s.upper()}.wav" for i, s in enumerate(S.STEMS)}


def active_rms_db(x, floor=30.0):
    m = np.abs(x).max(1) if x.ndim > 1 else np.abs(x)
    if m.max() <= 0:
        return None
    env = np.sqrt(filt((x ** 2).mean(1) if x.ndim > 1 else x ** 2, "low", 20).clip(1e-14))
    sel = env > env.max() * 10 ** (-floor / 20)
    return 10 * np.log10(((x[sel] ** 2).mean()) + 1e-14)


def make_ir(sec, er=True, damp=6500, seed=7, pre=0.0, lowcut=250):
    r = np.random.default_rng(seed)
    n = int(sec * SR); t = np.arange(n) / SR; ir = np.zeros((n, 2))
    for c in range(2):
        nz = filt(r.normal(0, 1, n), "low", damp)
        ir[:, c] = nz * np.exp(-t / (sec / 6.9 * 2)) * np.minimum(1, t / 0.012)
        if er:
            for d, g in ((0.009, 0.5), (0.017, 0.35), (0.026, 0.3), (0.037, 0.22), (0.051, 0.15)):
                ir[int((d + 0.0023 * c) * SR), c] += g * 8
    ir = filt(ir, "high", lowcut)
    if pre:
        ir = np.vstack([np.zeros((int(pre * SR), 2)), ir])
    return ir / np.sqrt((ir ** 2).sum())


def conv(x, ir):
    return np.stack([signal.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], 1)


def mix(T, report=None):
    IR_ROOM = make_ir(1.2)
    IR_PLATE = make_ir(0.85, er=False, damp=8000, seed=9, pre=0.015)
    IR_HALL = make_ir(3.4, er=True, damp=4200, seed=11, pre=0.035, lowcut=180)   # dark cathedral for the bells
    ke = filt(np.abs(T["kick"].buf[:, 0]), "low", 25); ke /= ke.max() + 1e-9
    sc = 1 - 0.62 * np.clip(ke * 2.5, 0, 1)
    stems = {s: np.zeros((S.N, 2)) for s in S.STEMS}
    sends = {s: [np.zeros((S.N, 2)) for _ in range(3)] for s in S.STEMS}
    gains = {}
    for k, tr in T.items():
        x = tr.buf
        a = active_rms_db(x)
        if a is None:
            continue
        g = 10 ** ((TARGET[k] - 6.0 - a) / 20)
        gains[k] = (round(a, 1), round(20 * np.log10(g), 1))
        x = x * g
        if k in DUCK:
            x = x * (1 - DUCK[k] + DUCK[k] * sc)[:, None]
        if k in ("bass", "sub"):
            x = filt(x, "high", 30)
        elif k in ("kick", "tom", "boom", "bdrum"):
            x = filt(x, "high", 25)
        elif k in ("bell_big",):
            x = filt(x, "high", 60)
        if k in ("riq", "shaker", "tamb", "clap", "cym", "snare"):
            x = filt(x, "low", 10500)                 # band-limit the noise percussion (house rule)
        else:
            x = filt(x, "high", 60 if k in ("drone", "organ", "frame", "darb") else 110)
        if k == "gurdy":
            x = peq(x, 2600, 1.0, 1.0)
        if k == "gurdy_lo":
            x = filt(x, "high", 220)
        if k == "kick":
            x = peq(x, 180, -4.0, 1.2)                # less knock in the low mids, the bloom stays
        if k in ("clap", "snare"):
            x = filt(x, "high", 170)
        stems[tr.stem] += x
        sends[tr.stem][0] += x * tr.rev
        sends[tr.stem][1] += x * tr.plate
        sends[tr.stem][2] += x * tr.hall
    # bus clipping BEFORE the stems are formed (the master stays linear, so the stems still sum to it)
    for s, ratio in (("drums", 0.5), ("bass", 0.7)):
        pk = np.abs(stems[s]).max()
        c = pk * ratio
        stems[s] = c * np.tanh(stems[s] / c)
    out = {}
    for s in S.STEMS:
        y = stems[s]
        if np.abs(sends[s][0]).max() > 0:
            y = y + conv(sends[s][0], IR_ROOM)
        if np.abs(sends[s][1]).max() > 0:
            y = y + conv(sends[s][1], IR_PLATE) * 0.9
        if np.abs(sends[s][2]).max() > 0:
            hall = conv(sends[s][2], IR_HALL) * 1.1
            hall = hall * (1 - 0.35 + 0.35 * sc)[:, None]          # the hall breathes with the kick
            y = y + hall
        out[s] = y
    if report is not None:
        report["gains"] = gains
    return out


# ---------------------------------------------------------------------------- master (linear per stem)
def master_eq(x):
    x = filt(x, "high", 27)
    x = shelf(x, 110, 2.0, high=False)
    x = peq(x, 38, -2.0, 1.0)
    x = peq(x, 48, 2.5, 0.9)                 # the kick's bloom / sub (references are sub-heavy)
    x = peq(x, 82, 2.0, 1.0)
    x = peq(x, 185, -2.5, 0.9)               # kick 3rd harmonic, darbuka/frame bodies
    x = peq(x, 320, -1.5, 0.8)
    x = peq(x, 620, -2.0, 0.9)
    x = peq(x, 1100, -0.8, 0.8)
    x = peq(x, 3000, 1.5, 0.8)               # presence: the gurdy and the recorder read on a phone
    x = shelf(x, 4500, -1.5)
    x = shelf(x, 10000, -1.0)
    return x


def mono_low(x, fc=120):
    m = (x[:, 0] + x[:, 1]) / 2; s = (x[:, 0] - x[:, 1]) / 2
    s = filt(s, "high", fc, order=4)
    return np.stack([m + s, m - s], 1)


def width(x, amt=1.18):
    m = (x[:, 0] + x[:, 1]) / 2; s = (x[:, 0] - x[:, 1]) / 2
    s = s + filt(s, "high", 300) * (amt - 1)
    return np.stack([m + s, m - s], 1)


def lin_chain(x):
    return width(mono_low(master_eq(x)))


def glue_gain(x, thr_db=-16, ratio=2.0, att=0.012, rel=0.16):
    lvl = np.sqrt(filt((x ** 2).mean(axis=1), "low", 12).clip(1e-12))
    g = 10 ** (-np.maximum(0, 20 * np.log10(lvl) - thr_db) * (1 - 1 / ratio) / 20)
    out = np.empty_like(g); prev = 1.0
    aa, ar = np.exp(-64 / (att * SR)), np.exp(-64 / (rel * SR))
    for i in range(0, len(g), 64):
        tgt = g[i:i + 64].min(); c = aa if tgt < prev else ar
        prev = c * prev + (1 - c) * tgt; out[i:i + 64] = prev
    return out


def limiter_gain(x, ceil, look=0.0025, rel=0.07):
    pad = np.vstack([x, np.zeros((256, 2))])
    up = signal.resample_poly(pad, 4, 1, axis=0)
    pk = np.abs(up).max(axis=1)[: len(x) * 4].reshape(-1, 4).max(axis=1)
    w = int(look * SR)
    pk = maximum_filter1d(pk, size=2 * w + 1)
    g = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    out = np.empty_like(g); prev = 1.0; ar = np.exp(-1 / (rel * SR))
    for i in range(len(g)):
        v = g[i]; prev = v if v < prev else ar * prev + (1 - ar) * v; out[i] = prev
    # smooth the attack so the gain never clicks, but never exceed the instantaneous need
    sm = np.convolve(out, np.hanning(2 * w + 1) / np.hanning(2 * w + 1).sum(), mode="same")
    return np.minimum(sm, g)


def lufs(x):
    import pyloudnorm as pyln
    return pyln.Meter(SR).integrated_loudness(x)


def true_peak_db(x):
    up = signal.resample_poly(x, 4, 1, axis=0)
    return 20 * np.log10(np.abs(up).max() + 1e-12)


def master(stems):
    proc = {s: lin_chain(x) for s, x in stems.items()}
    full = sum(proc.values())
    pre = 0.5 / np.abs(full).max()
    full = full * pre
    gg = glue_gain(full)
    ceil = 10 ** (CEIL_DBTP / 20) * 0.985
    # find the drive that lands on the LUFS target after limiting (3 iterations)
    drive = 10 ** ((TARGET_LUFS - lufs(full * gg[:, None])) / 20)
    for _ in range(3):
        y = full * gg[:, None] * drive
        lg = limiter_gain(y, ceil)
        lv = lufs(y * lg[:, None])
        drive *= 10 ** ((TARGET_LUFS - lv) / 20)
    y = full * gg[:, None] * drive
    lg = limiter_gain(y, ceil)
    gain = gg * lg * drive * pre
    gr = -20 * np.log10(lg)
    hot = [(round(i / SR, 2), round(float(gr[i]), 1)) for i in np.argsort(gr)[::-1][:4000:400]]
    print("  limiter hot spots (s, dB GR):", hot)
    print(f"  limiter GR > 3 dB for {(gr > 3).mean() * 100:.2f} % of the time, > 1 dB {(gr > 1).mean() * 100:.1f} %")
    fade = np.ones(S.N); nf = int(0.35 * SR)
    fade[-nf:] = np.cos(np.linspace(0, np.pi / 2, nf)) ** 2
    fi = int(0.002 * SR); fade[:fi] = np.linspace(0, 1, fi)
    gain = gain * fade
    out = {s: x * gain[:, None] for s, x in proc.items()}
    return out, {"pre": pre, "drive": drive, "glue_min_db": float(20 * np.log10(gg.min())),
                 "limiter_max_gr_db": float(-20 * np.log10(lg.min()))}


def main():
    t0 = time.time()
    os.makedirs(os.path.join(OUT, "stems"), exist_ok=True)
    os.makedirs(os.path.join(OUT, "work"), exist_ok=True)
    print("building score ..."); T = S.build(); print(f"  {time.time() - t0:.0f} s")
    rep = {}
    print("mixing ..."); stems = mix(T, rep)
    print("mastering ..."); mst, info = master(stems)
    final = sum(mst.values())
    rng = np.random.default_rng(90)
    lsb = 1 / (2 ** 23)
    dith = (rng.uniform(-0.5, 0.5, final.shape) + rng.uniform(-0.5, 0.5, final.shape)) * lsb
    final_d = np.clip(final + dith, -1, 1 - lsb)
    assert len(final_d) == int(90.0 * SR)
    lu = lufs(final_d); tp = true_peak_db(final_d)
    print(f"LUFS {lu:.2f}  true peak {tp:.2f} dBTP  length {len(final_d) / SR:.3f} s  "
          f"glue {info['glue_min_db']:.1f} dB  limiter max GR {info['limiter_max_gr_db']:.1f} dB")
    sf.write(os.path.join(OUT, NAME + ".wav"), final_d, SR, subtype="PCM_24")
    for s, x in mst.items():
        sf.write(os.path.join(OUT, "stems", STEM_FILE[s]), x, SR, subtype="PCM_24")
    rec = dict(name=NAME, lufs=round(lu, 2), true_peak_dbtp=round(tp, 2), master=info, layer_gains=rep["gains"],
               bpm=S.BPM, swing=S.SWING, bars=S.NBARS, duration=S.DURATION,
               sections=[dict(bar=b + 1, index=b, time=round(S.ts(S.at(b)), 4), name=n, text=d) for b, n, d in S.SECTIONS],
               accents=[dict(time=round(t, 4), kind=k, text=x) for t, k, x in S.ACCENTS],
               chords={str(b + 1): c for b, c in sorted(S.CHORDS.items())},
               events=S.EVENTS, midi=[list(m) for m in S.MIDI_NOTES], stems=STEM_FILE)
    json.dump(rec, open(os.path.join(OUT, "work", "score.json"), "w"), indent=0, default=float)
    print(f"done in {time.time() - t0:.0f} s ->", OUT)


if __name__ == "__main__":
    main()
