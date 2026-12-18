"""LOCKDOWN GROOVE, film mix V2: the locked score with the percussion dipped under the video call.

The user asked (2026-12-18, BRIEF_V5_POLISH.md): "Preserve the existing soundtrack and melody. Subtly reduce
percussion during the video call, then restore the full dance groove during the reunion. Do not make the track sad
or slow."

Everything is the locked score (same notes, seeds, sounds, mix and master chain, frozen copy of ../../full/source).
The only change: a gain envelope on the percussion tracks, 43.45-47.27 s (bars 25-26, the video call), easing back
over the last 0.3 s so the full groove is back on the bar-27 downbeat (47.273, "Weeks later"). The master is run
with the locked master's own loudness scalars, so outside the window the output equals the locked WAV (apart from
reverb tails of the dipped hits, < -60 dBFS, for about a second after 47.27).

usage:  python3 render_v2.py [--stems DIR]     (writes ../COVID19_LOCKDOWN_GROOVE_V2_FILM.wav and ../render_v2_report.json)
"""
import os
import sys
import json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from dsp import SR, db, butter, compressor_gain, limiter_gain
from mix import mix, dither24, TARGET_LUFS, CEILING
from song import N
import lockdown_full as L
from render_full import tone

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, ".."))
LOCKED = os.path.normpath(os.path.join(HERE, "../../full/COVID19_LOCKDOWN_GROOVE_FINAL.wav"))
NAME = "COVID19_LOCKDOWN_GROOVE_V2_FILM"

DIP = dict(hat=-7.0, ohat=-7.0, shaker=-7.0, tamb=-7.0, rim=-5.0, snare=-5.0, clap=-5.0, tom=-5.0,
           crash=-5.0, kick=-2.0)                         # dB at the bottom of the dip
T_IN0, T_IN1 = 43.45, 43.62                               # ease into the dip (before the bar-25 downbeat 43.636)
T_OUT0, T_OUT1 = 46.97, 47.262                            # swell back: full on the bar-27 downbeat 47.273


def dip_env(n, depth_db):
    t = np.arange(n) / SR
    k = np.zeros(n)
    a = np.clip((t - T_IN0) / (T_IN1 - T_IN0), 0, 1)
    b = np.clip((T_OUT1 - t) / (T_OUT1 - T_OUT0), 0, 1)
    k = np.minimum(0.5 - 0.5 * np.cos(np.pi * a), 0.5 - 0.5 * np.cos(np.pi * b))
    return db(depth_db * k)


def master_scalars(x, target=TARGET_LUFS, tone=None):
    """The locked master() up to its loudness loop: returns (scale, pre) so another mix can reuse them."""
    x = butter(x, "high", 26, order=2)
    if tone:
        x = tone(x)
    meter = pyln.Meter(SR)
    scale = db(-18.0 - meter.integrated_loudness(x[:N]))
    x = x * scale
    det = np.max(np.abs(x), axis=1)
    glue = compressor_gain(det, -12.0, 1.7, 0.02, 0.16, knee=8.0)
    pre = 1.0
    for _ in range(6):
        y = x * (glue * pre)[:, None]
        lim = limiter_gain(y, ceiling_db=CEILING - 0.15)
        out = y * lim[:, None]
        pre *= db(target - meter.integrated_loudness(out[:N]))
    return scale, pre


def master_fixed(x, scale, pre, tone=None, fade_out=0.35):
    """The locked master() with fixed loudness scalars (its last loop pass, then the same fades)."""
    x = butter(x, "high", 26, order=2)
    if tone:
        x = tone(x)
    x = x * scale
    det = np.max(np.abs(x), axis=1)
    glue = compressor_gain(det, -12.0, 1.7, 0.02, 0.16, knee=8.0)
    y = x * (glue * pre)[:, None]
    lim = limiter_gain(y, ceiling_db=CEILING - 0.15)
    out = (y * lim[:, None])[:N]
    fi = np.minimum(np.arange(N) / (0.003 * SR), 1)
    tt = np.arange(N) / SR
    fo = np.cos(np.clip((tt - (tt[-1] - fade_out)) / fade_out, 0, 1) * np.pi / 2)
    return out * (fi * fo)[:, None], dict(glue_gr_db=round(-20 * np.log10(glue[:N].min()), 2),
                                          limiter_gr_db=round(-20 * np.log10(lim[:N].min()), 2))


def main(stems_dir=None):
    song = L.build()                                     # build() sets L.FILTER
    auto = dict(exclude=L.AUTO_EXCLUDE, windows=[(L.FILTER[0], L.FILTER[1], 420.0, 19000.0)])
    m0, _ = mix(song, L.MIX, L.DELAY, None, auto=auto)
    scale, _ = master_scalars(m0, TARGET_LUFS, tone=tone)
    song2 = L.build()
    for nm, depth in DIP.items():
        if nm in song2.tracks:
            song2.tracks[nm] = song2.tracks[nm] * dip_env(len(song2.tracks[nm]), depth)[:, None]
    m, stems = mix(song2, L.MIX, L.DELAY, None, auto=auto)
    return scale, m0, m, stems


if __name__ == "__main__":
    a = sys.argv[1:]
    stems_dir = a[a.index("--stems") + 1] if "--stems" in a else None
    scale, m0, m, stems = main(stems_dir)
    locked = sf.read(LOCKED, always_2d=True)[0]
    # the locked master applied the pre-gain of its last loop pass: read it off the locked WAV by least squares
    # against the unscaled rebuild of the original mix, then prove the rebuild is the locked WAV
    out0, _ = master_fixed(m0, scale, 1.0, tone=tone, fade_out=L.FADE_OUT)
    g = float(np.sum(out0 * locked) / np.sum(out0 * out0))
    o0, _ = master_fixed(m0, scale, g, tone=tone, fade_out=L.FADE_OUT)
    o0 = dither24(o0, seed=1)
    print("check: original rebuilt vs locked, max abs diff", float(np.max(np.abs(o0 - locked))), "pre", g)
    out, info = master_fixed(m, scale, g, tone=tone, fade_out=L.FADE_OUT)
    out = dither24(out, seed=1)
    path = os.path.join(OUT, NAME + ".wav")
    sf.write(path, out, SR, subtype="PCM_24")
    meter = pyln.Meter(SR)
    d = out - locked
    t = np.arange(len(d)) / SR
    outside = (t < T_IN0 - 0.05) | (t > T_OUT1 + 1.5)
    info.update(file=os.path.basename(path), lufs=round(meter.integrated_loudness(out), 2),
                pre=g, scale=float(scale),
                max_diff_outside=float(np.max(np.abs(d[outside]))),
                max_diff_db_outside=round(20 * np.log10(np.max(np.abs(d[outside])) + 1e-12), 1),
                tail_diff_db_47_3_48_8=round(20 * np.log10(np.max(np.abs(d[(t > T_OUT1) & (t < T_OUT1 + 1.5)])) + 1e-12), 1))
    for a_, b_ in ((40.0, 43.45), (43.7, 46.9), (47.3, 49.1)):
        i0, i1 = int(a_ * SR), int(b_ * SR)
        info[f"lufs_{a_}_{b_}"] = dict(locked=round(meter.integrated_loudness(locked[i0:i1]), 2),
                                       v2=round(meter.integrated_loudness(out[i0:i1]), 2))
    if stems_dir:
        os.makedirs(stems_dir, exist_ok=True)
        for nm, y in stems.items():
            sf.write(os.path.join(stems_dir, f"{nm}.wav"), y[:N].astype(np.float32), SR, subtype="FLOAT")
        sf.write(os.path.join(stems_dir, "premaster.wav"), m[:N].astype(np.float32), SR, subtype="FLOAT")
    json.dump(info, open(os.path.join(OUT, "render_v2_report.json"), "w"), indent=1)
    print(json.dumps(info, indent=1))
