"""Render the full 60 s LOCKDOWN GROOVE soundtrack.

usage:  python3 render_full.py [--stems DIR]
Writes ../COVID19_LOCKDOWN_GROOVE_FINAL.wav (48 kHz / 24-bit / stereo / 60.000 s, -14 LUFS, <= -1.2 dBTP)
and ../COVID19_LOCKDOWN_GROOVE_SYNC.json (bpm, beats with 60 fps frames, bars, sections, chords, cues, kicks,
every note per layer, master info). Stems (post-fader, pre-reverb-return, float) go to DIR if given; they are
not committed (size). Deterministic: the same command rebuilds a bit-identical WAV.
"""
import os
import sys
import json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from dsp import SR, filt
from mix import mix, master, dither24, TARGET_LUFS
from song import N, LENGTH
import lockdown_full as L

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, ".."))
NAME = "COVID19_LOCKDOWN_GROOVE"


def tone(x):
    # identical to the approved preview's mix-bus EQ
    x = filt(x, "peak", 260, 0.8, -1.2)
    x = filt(x, "highshelf", 11500, 0.7, -1.5)
    return x


def main(stems_dir=None):
    song = L.build()
    auto = dict(exclude=L.AUTO_EXCLUDE, windows=[(L.FILTER[0], L.FILTER[1], 420.0, 19000.0)])
    m, stems = mix(song, L.MIX, L.DELAY, None, auto=auto)
    out, info = master(m, TARGET_LUFS, tone=tone, fade_out=L.FADE_OUT)
    out = dither24(out, seed=1)
    path = os.path.join(OUT, NAME + "_FINAL.wav")
    sf.write(path, out, SR, subtype="PCM_24")
    meter = pyln.Meter(SR)
    info.update(file=os.path.basename(path), lufs=round(meter.integrated_loudness(out), 2),
                seconds=round(len(out) / SR, 4))
    beats = []
    i = 0
    while i * song.beat < LENGTH - 1e-6:
        t = i * song.beat
        beats.append(dict(i=i, t=round(t, 4), bar=i // 4 + 1, beat=i % 4 + 1, downbeat=i % 4 == 0,
                          frame60=int(round(t * 60))))
        i += 1
    bars = [dict(bar=b + 1, t=round(song.t(b), 4), frame60=int(round(song.t(b) * 60)), chord=L.PLAN[b])
            for b in range(L.NB)]
    meta = dict(title="COVID-19 - THE YEAR THE WORLD STOPPED : LOCKDOWN GROOVE", file=os.path.basename(path),
                status="LOCKED 2026-12-18 (built only from the approved preview COVID19_HOOK_01_LOCKDOWN_GROOVE)",
                bpm=song.bpm, key=song.key, swing_16th=song.swing, time_signature="4/4", sample_rate=SR,
                bit_depth=24, channels=2, duration_s=LENGTH, frames60=int(round(LENGTH * 60)),
                beat_s=round(song.beat, 6), bar_s=round(song.bar, 6), s16=round(song.s16, 6),
                narration_window=dict(start=0.05, end=round(song.t(2, 0) - 0.15, 3),
                                      note="opening line; the title accent is the bar-3 downbeat"),
                title_accent_s=round(song.t(2, 0), 4), final_hit_s=round(song.t(32, 0), 4),
                lockdown_filter=dict(start=round(L.FILTER[0], 4), end=round(L.FILTER[1], 4), f0=420, f1=19000),
                stops=[dict(bar=b + 1, step=st, t=round(song.t(b, st), 4), end=round(song.t(b + 1, 0), 4))
                       for b, st in sorted(L.STOP.items())],
                bars=bars, sections=song.sections, chords=song.chords,
                cues=sorted(song.cues, key=lambda c: c["t"]), kicks=[round(t, 4) for t in sorted(song.kicks)],
                beats=beats, notes={k: sorted(v, key=lambda z: z["t"]) for k, v in song.notes.items()},
                master=info)
    json.dump(meta, open(os.path.join(OUT, NAME + "_SYNC.json"), "w"), indent=1)
    if stems_dir:
        os.makedirs(stems_dir, exist_ok=True)
        for nm, y in stems.items():
            sf.write(os.path.join(stems_dir, f"{nm}.wav"), y[:N].astype(np.float32), SR, subtype="FLOAT")
        sf.write(os.path.join(stems_dir, "premaster.wav"), m[:N].astype(np.float32), SR, subtype="FLOAT")
    print(json.dumps(info))
    return path


if __name__ == "__main__":
    a = sys.argv[1:]
    main(a[a.index("--stems") + 1] if "--stems" in a else None)
