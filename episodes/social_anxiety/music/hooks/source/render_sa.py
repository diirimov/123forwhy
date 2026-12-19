"""Render the SOCIAL ANXIETY hook previews.

usage:  python3 render_sa.py [a b c | all] [--no-stems]     (SA_NO_GIGGLE=1 ... a  renders the no-giggle alternate of A)
Writes ../SOCIAL_ANXIETY_<X>_*.wav (48 kHz / 24-bit / stereo / exactly 15.000 s), ../cues/<NAME>_BEATS.json and the
stems ../stems/<NAME>/*.flac (24-bit FLAC, lossless; they sum to the pre-master mix: premaster.flac).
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
from mix import master, dither24, TARGET_LUFS
from gw_mix import mix
from song import N, LENGTH

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, ".."))


def tone(x):
    # the shared mix-bus EQ of the house hooks: tighten 260 Hz, nothing harsh above 11 kHz
    x = filt(x, "peak", 260, 0.8, -1.2)
    x = filt(x, "highshelf", 11500, 0.7, -1.5)
    return x


def render(k, stems=True):
    mod = importlib.import_module(f"sa_hook_{k}")
    song = mod.build()
    m, st = mix(song, mod.MIX, mod.DELAY)
    out, info = master(m, TARGET_LUFS, tone=tone, fade_out=getattr(mod, "FADE_OUT", 0.3))
    out = dither24(out, seed=ord(k))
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
        if t >= LENGTH - 1e-6:
            break
        beats.append(dict(i=i, t=round(t, 4), bar=i // 4 + 1, beat=i % 4 + 1, downbeat=i % 4 == 0,
                          frame60=int(round(t * 60))))
        i += 1
    meta = dict(title="WHAT SOCIAL ANXIETY FEELS LIKE : " + song.title, file=os.path.basename(path),
                bpm=song.bpm, key=song.key, swing_16th=song.swing, swing_8th=song.swing8, time_signature="4/4",
                first_downbeat_s=round(song.t0, 4), sample_rate=SR, bit_depth=24, channels=2, duration_s=LENGTH,
                beat_s=round(song.beat, 6), bar_s=round(song.bar, 6),
                title_accent_s=round(song.t(2, 0), 4), final_hit_s=round(getattr(song, "final_t", song.t(8, 0)), 4),
                interruptions=[dict(start=round(a, 4), end=round(b, 4),
                                                        ms=round((b - a) * 1000)) for a, b in song.mutes],
                sections=song.sections, chords=song.chords, cues=sorted(song.cues, key=lambda c: c["t"]),
                kicks=[round(t, 4) for t in sorted(song.kicks)], beats=beats,
                notes={k_: sorted(v, key=lambda z: z["t"]) for k_, v in song.notes.items()}, master=info)
    if stems:
        d = os.path.join(OUT, "stems", song.name)
        os.makedirs(d, exist_ok=True)
        for f in os.listdir(d):
            if f.endswith(".flac"):
                os.remove(os.path.join(d, f))
        # one common gain for every stem and the pre-master mix (no stem clips in fixed-point FLAC; the stems
        # still sum to premaster.flac exactly, up to 24-bit rounding)
        pk = max([float(np.max(np.abs(m[:N])))] + [float(np.max(np.abs(y[:N]))) for y in st.values()])
        g = min(1.0, 0.89 / pk)
        for nm, y in st.items():
            sf.write(os.path.join(d, f"{nm}.flac"), y[:N] * g, SR, subtype="PCM_24")
        sf.write(os.path.join(d, "premaster.flac"), m[:N] * g, SR, subtype="PCM_24")
        info["stems_gain_db"] = round(20 * np.log10(g), 2)
    json.dump(meta, open(os.path.join(OUT, "cues", song.name + "_BEATS.json"), "w"), indent=1)
    print(json.dumps(info))
    return path, song


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    ks = ["a", "b", "c"] if (not args or args == ["all"]) else args
    for k in ks:
        render(k, stems="--no-stems" not in sys.argv)
