"""Render the MAD HATTERS hook previews (mh_v1.py MAD VICTORIAN DANCE, mh_v2.py THE POISONED WALTZ,
mh_v3.py MERCURY MADNESS). Same mix and master chain for all three (the house hook chain), so they compare fairly.

usage:  python3 render_mh.py [1 2 3 | all] [--no-stems]
Writes ../MAD_HATTERS_V<N>_*.wav (48 kHz / 24-bit / stereo, ~15 s each), ../cues/<NAME>_BEATS.json and
the stems ../stems/<NAME>/*.flac (24-bit FLAC; they sum to the pre-master mix premaster.flac, up to rounding).
Deterministic: the same command rebuilds bit-identical files.
"""
import os
import sys
import json
import importlib
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from dsp import SR, filt
from kz_master import master, dither24, TARGET_LUFS
from gw_mix import mix
import mix as MX

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, ".."))


def tone(x):
    # the shared mix-bus EQ of the house hooks: tighten 260 Hz, nothing harsh above 11 kHz
    x = filt(x, "peak", 260, 0.8, -1.2)
    x = filt(x, "highshelf", 11500, 0.7, -1.5)
    return x


def render(k, stems=True):
    mod = importlib.import_module(f"mh_v{k}")
    MX._IR = mod.IRS() if hasattr(mod, "IRS") else MX._irs()
    song = mod.build()
    m, st = mix(song, mod.MIX, mod.DELAY)
    N = song.N
    out, info = master(m, N, TARGET_LUFS, tone=tone, fade_out=getattr(mod, "FADE_OUT", 0.2))
    out = dither24(out, seed=ord(str(k)))
    assert len(out) == N
    path = os.path.join(OUT, song.name + ".wav")
    sf.write(path, out, SR, subtype="PCM_24")
    meter = pyln.Meter(SR)
    info.update(file=os.path.basename(path), lufs=round(meter.integrated_loudness(out), 2),
                seconds=round(len(out) / SR, 4))
    os.makedirs(os.path.join(OUT, "cues"), exist_ok=True)
    beats, i = [], 0
    while True:
        t = song.t(i // 4, 4 * (i % 4))
        if t >= song.length - 1e-6:
            break
        beats.append(dict(i=i, t=round(t, 4), bar=i // 4 + 1, beat=i % 4 + 1, downbeat=i % 4 == 0,
                          frame60=int(round(t * 60))))
        i += 1
    meta = dict(title="THE MAD HATTERS : " + song.title, file=os.path.basename(path),
                bpm=song.bpm, key=song.key, swing_16th=song.swing, swing_8th=song.swing8, time_signature="4/4",
                first_downbeat_s=round(song.t0, 4), sample_rate=SR, bit_depth=24, channels=2,
                duration_s=round(song.length, 4), beat_s=round(song.beat, 6), bar_s=round(song.bar, 6),
                final_hit_s=round(getattr(song, "final_t", 0.0), 4),
                stops=[dict(start=round(a, 4), end=round(b, 4), ms=round((b - a) * 1000)) for a, b in (getattr(song, "stop_marks", None) or song.mutes)],
                sections=song.sections, chords=sorted(song.chords, key=lambda c: c["t"]), cues=sorted(song.cues, key=lambda c: c["t"]),
                kicks=[round(t, 4) for t in sorted(song.kicks)], beats=beats,
                notes={k_: sorted(v, key=lambda z: z["t"]) for k_, v in song.notes.items()}, master=info)
    if stems:
        d = os.path.join(OUT, "stems", song.name)
        os.makedirs(d, exist_ok=True)
        for f in os.listdir(d):
            if f.endswith(".flac"):
                os.remove(os.path.join(d, f))
        pk = max([float(np.max(np.abs(m[:N])))] + [float(np.max(np.abs(y[:N]))) for y in st.values()])
        g = min(1.0, 0.89 / pk)
        for nm, y in st.items():
            if np.any(y[:N]):
                sf.write(os.path.join(d, f"{nm}.flac"), y[:N] * g, SR, subtype="PCM_24")
        sf.write(os.path.join(d, "premaster.flac"), m[:N] * g, SR, subtype="PCM_24")
        info["stems_gain_db"] = round(20 * np.log10(g), 2)
    json.dump(meta, open(os.path.join(OUT, "cues", song.name + "_BEATS.json"), "w"), indent=1)
    print(json.dumps(info))
    return path, song


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    ks = ["1", "2", "3"] if (not args or args == ["all"]) else args
    for k in ks:
        render(k, stems="--no-stems" not in sys.argv)
