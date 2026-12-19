"""Render the full STOCKHOLM SYNDROME 1973 soundtrack (CRIMINAL DISCO, 60.000 s).

usage:  python3 render_full.py [--stems DIR]
Writes ../STOCKHOLM_CRIMINAL_DISCO_FINAL.wav (48 kHz / 24-bit / stereo / 60.000 s), ../STOCKHOLM_CRIMINAL_DISCO_SYNC.json
(bpm, beats, bars, sections, chords, cues, every logged note and event), ../STOCKHOLM_CRIMINAL_DISCO_CUES.csv and
../STOCKHOLM_CRIMINAL_DISCO_MARKERS.txt (Audacity labels). With --stems: one float WAV per layer (pre-master,
including the folded loop tail) plus the pre-master sum.

The track is a loop: the tails that ring past 60 s (reverbs, the last ring) are folded onto the start, and the master
chain (glue compressor + look-ahead limiter) runs on three copies end to end and keeps the middle one, so the seam
at 60.000 -> 0.000 is continuous. A 3 ms cosine taper at both ends keeps the file safe to start from silence; at the
seam it is masked by the ring and the kick on the downbeat. A +1.0 dB ride on the pre-master (RIDES) lifts the rescue
climax (b25-28) to the loudest passage.
Deterministic: the same command rebuilds a bit-identical file.
"""
import os
import sys
import csv
import json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from dsp import SR, db, filt, butter, compressor_gain, limiter_gain
from mix import mix, dither24
from song import N, LENGTH
import criminal_disco_full as score

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, ".."))
TARGET_LUFS = -14.0
CEILING = -1.2
# a section ride on the pre-master sum (and every stem, so the stems still sum to it): the rescue climax (b25-28) is
# the loudest passage of the film. Ramps sit in the b24 stop (45.00-45.45 s) and across the b29 downbeat.
RIDES = [(45.0, 45.4545, 52.7273, 53.1818, 1.0)]


def ride(x):
    g = np.zeros(len(x))
    t = np.arange(len(x)) / SR
    for a, b, c, d, gdb in RIDES:
        k = np.clip((t - a) / (b - a), 0, 1) * np.clip((d - t) / (d - c), 0, 1)
        g += gdb * (0.5 - 0.5 * np.cos(np.pi * k))
    g = 10 ** (g / 20)
    return x * (g[:, None] if x.ndim == 2 else g)


def tone(x):
    # the hooks' mix-bus EQ: tighten 250 Hz mud, a little less air, nothing harsh above 11 kHz
    x = filt(x, "peak", 260, 0.8, -1.2)
    x = filt(x, "highshelf", 11500, 0.7, -1.5)
    return x


def fold(x):
    """Fold everything that rings past the loop point back onto the start (circular)."""
    y = x[:N].copy()
    tail = x[N:]
    y[: len(tail)] += tail
    return y


def master_loop(x, target=TARGET_LUFS):
    meter = pyln.Meter(SR)
    x3 = np.concatenate([x, x, x])
    x3 = butter(x3, "high", 26, order=2)
    x3 = tone(x3)
    mid = slice(N, 2 * N)
    x3 = x3 * db(-18.0 - meter.integrated_loudness(x3[mid]))
    det = np.max(np.abs(x3), axis=1)
    glue = compressor_gain(det, -12.0, 1.7, 0.02, 0.16, knee=8.0)
    pre = 1.0
    for _ in range(7):
        y = x3 * (glue * pre)[:, None]
        lim = limiter_gain(y, ceiling_db=CEILING - 0.15)
        out = y * lim[:, None]
        L = meter.integrated_loudness(out[mid])
        pre *= db(target - L)
    out = out[mid].copy()
    info = dict(glue_gr_db=round(-20 * np.log10(glue[mid].min()), 2),
                limiter_gr_db=round(-20 * np.log10(lim[mid].min()), 2))
    w = (np.sin(np.linspace(0, np.pi / 2, int(0.003 * SR))) ** 2)[:, None]
    out[: len(w)] *= w
    out[-len(w):] *= w[::-1]
    return out, info


def main(stems_dir=None):
    song = score.build()
    m, stems = mix(song, score.MIX, score.DELAY)
    m = ride(fold(m))
    out, info = master_loop(m)
    out = dither24(out, seed=33)
    path = os.path.join(OUT, song.name + ".wav")
    sf.write(path, out, SR, subtype="PCM_24")
    meter = pyln.Meter(SR)
    info.update(file=os.path.basename(path), lufs=round(meter.integrated_loudness(out), 2),
                seconds=round(len(out) / SR, 4))

    # ---------------------------------------------------------------- sync data
    beats = []
    i = 0
    while i * song.beat < LENGTH - 1e-6:
        t = i * song.beat
        beats.append(dict(i=i, t=round(t, 4), bar=i // 4 + 1, beat=i % 4 + 1, downbeat=i % 4 == 0,
                          frame60=int(round(t * 60))))
        i += 1
    bars = [dict(bar=b + 1, t=round(song.t(b), 4), chord=score.PLAN[b], section=score.SEC[b],
                 stop_step=score.STOPS.get(b)) for b in range(score.NB)]
    meta = dict(title="STOCKHOLM SYNDROME - 1973 : CRIMINAL DISCO (full soundtrack)", file=os.path.basename(path),
                bpm=song.bpm, key=song.key, swing_16th=song.swing, time_signature="4/4", sample_rate=SR, bit_depth=24,
                channels=2, duration_s=LENGTH, frames60=int(round(LENGTH * 60)), beat_s=round(song.beat, 6),
                bar_s=round(song.bar, 6), s16_s=round(song.s16, 6), loop=True,
                grid_note="t(bar, step) = straight 8ths, odd 16ths delayed by swing (0.54 of an 8th)",
                narration_window=dict(start=0.08, end=round(song.t(1, 12), 3),
                                      note="the opening line ends on the bar-2 stop; the title is the bar-3 downbeat"),
                title_accent_s=round(song.t(2, 0), 4), final_hit_s=round(song.final_t, 4),
                stops=[dict(bar=b + 1, t=round(song.t(b, x), 4), end=round(song.t(b + 1, 0), 4))
                       for b, x in sorted(score.STOPS.items())],
                sections=song.sections, bars=bars, chords=song.chords,
                cues=sorted(song.cues, key=lambda c: c["t"]), kicks=[round(t, 4) for t in sorted(song.kicks)],
                beats=beats, notes={k: sorted(v, key=lambda z: z["t"]) for k, v in song.notes.items()},
                events={k: sorted(v, key=lambda z: z["t"]) for k, v in song.events.items()}, master=info)
    base = os.path.join(OUT, "STOCKHOLM_CRIMINAL_DISCO")
    json.dump(meta, open(base + "_SYNC.json", "w"), indent=1)
    with open(base + "_CUES.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["time_s", "frame60", "bar", "kind", "strength", "label"])
        for c in meta["cues"]:
            if c["strength"] > 0:
                w.writerow([c["t"], int(round(c["t"] * 60)), int(c["t"] // song.bar) + 1, c["kind"], c["strength"],
                            c["label"]])
    with open(base + "_MARKERS.txt", "w") as f:
        for c in meta["cues"]:
            if c["strength"] > 0:
                f.write(f"{c['t']:.4f}\t{c['t']:.4f}\t{c['kind']}: {c['label']}\n")
    if stems_dir:
        os.makedirs(stems_dir, exist_ok=True)
        for nm, y in stems.items():
            sf.write(os.path.join(stems_dir, f"{nm}.wav"), ride(fold(y)).astype(np.float32), SR, subtype="FLOAT")
        sf.write(os.path.join(stems_dir, "premaster.wav"), m.astype(np.float32), SR, subtype="FLOAT")
    print(json.dumps(info))
    return path, song


if __name__ == "__main__":
    a = sys.argv[1:]
    main(a[a.index("--stems") + 1] if "--stems" in a else None)
