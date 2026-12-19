"""The user's six laughter samples, played as recorded.

Nothing here changes a laugh: no pitch shift, no time stretch, no slicing, no re-ordering of syllables. A laugh
is placed WHOLE so that one chosen syllable's measured attack (`anchor`) lands on a musical time; every other
syllable keeps its natural distance from it. The syllable map comes from ../../samples/LAUGH_ANALYSIS.json
(written by samples/extract_laughs.py), so the score can make the instruments answer in the laugh's own rhythm.
"""
import os
import json
import functools
import numpy as np
import soundfile as sf
from dsp import SR

HERE = os.path.dirname(os.path.abspath(__file__))
SAMPLES = os.path.normpath(os.path.join(HERE, "..", "..", "samples"))

NAMES = {1: "LAUGH_01_JOYFUL", 2: "LAUGH_02_GIGGLE", 3: "LAUGH_03_SUPPRESSED", 4: "LAUGH_04_INTERRUPTED",
         5: "LAUGH_05_ENERGETIC", 6: "LAUGH_06_WARM"}


@functools.lru_cache(maxsize=None)
def analysis():
    return {s["file"][:-4]: s for s in json.load(open(os.path.join(SAMPLES, "LAUGH_ANALYSIS.json")))["samples"]}


@functools.lru_cache(maxsize=None)
def wave(k):
    y, sr = sf.read(os.path.join(SAMPLES, NAMES[k] + ".wav"), always_2d=True)
    assert sr == SR
    return y


def syllables(k):
    """attack times (s, relative to the file start) and levels of laugh k."""
    return [(s["attack_s"], s["level_db"]) for s in analysis()[NAMES[k]]["syllables"]]


def place(song, k, t, anchor=0, gain_db=0.0, track=None, pan=0.0):
    """Put laugh k (whole, untouched) so that syllable `anchor` attacks at time t. Returns the absolute attack
    time of every syllable (for the score: the answer phrases are written on these)."""
    y = wave(k) * 10 ** (gain_db / 20)
    syl = syllables(k)
    start = t - syl[anchor][0]
    if start < 0:
        raise ValueError(f"laugh {k} would start before 0 s ({start:.3f})")
    if pan:
        g = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * np.sqrt(2)
        y = y * g
    track = track or f"laugh{k}"
    i0 = int(round(start * SR))
    if track not in song.tracks:
        song.tracks[track] = np.zeros((song.n, 2))
    song.tracks[track][i0: i0 + len(y)] += y[: song.n - i0]
    times = [round(start + a, 4) for a, _ in syl]
    song.laughs.append(dict(t_start=round(start, 4), t_end=round(start + len(y) / SR, 4), file=NAMES[k] + ".wav",
                            anchor_syllable=anchor, anchor_t=round(t, 4), syllables=times,
                            syllable_levels_db=[lv for _, lv in syl]))
    for i, (tt, (_, lv)) in enumerate(zip(times, syl)):
        song.note("laugh", tt, 0, 0.1, round(10 ** (lv / 20), 3))
    song.cue(start, "LAUGH", f"{NAMES[k]} starts", 3)
    return times
