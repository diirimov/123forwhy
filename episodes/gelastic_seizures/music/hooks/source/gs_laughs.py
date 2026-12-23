"""GELASTIC SEIZURES - the laughter, played as an instrument from REAL recordings supplied for earlier episodes.

Nothing is synthesised. Syllables are cut at their measured energy valleys and placed so that the ATTACK (not the
file start) lands on the grid. Kuru's giggle naturally pulses every 0.16 s = a dotted 16th at 134-138 BPM, so
the runs sit on the dotted grid at (almost) their natural speed. The only pitch change is a single small offset
for a whole run (<= 1.2 semitones, plain resampling); there is no vocoder, stretch or formant processing.

  G  contagious_giggle     V1  bright, breathy, innocent
  L  LAUGH_02_GIGGLE       V2  light, small, child-like
  U  uncontrollable_laugh  V3  full-voiced, breathless, cannot stop
"""
import os
import functools
import numpy as np
import soundfile as sf
from dsp import SR, butter

SAMPLES = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "samples"))
FILES = {"G": "contagious_giggle.wav", "U": "uncontrollable_laugh.wav", "L": "LAUGH_02_GIGGLE.wav"}
SYL = {
    "g1": ("G", .480, .600), "g2": ("G", .600, .730), "g3": ("G", .730, .906), "g4": ("G", .906, 1.086),
    "g5": ("G", 1.086, 1.252), "g6": ("G", 1.252, 1.426), "g7": ("G", 1.426, 1.570), "g8": ("G", 1.570, 1.728),
    "g9": ("G", 1.728, 1.882), "g10": ("G", 1.882, 2.062), "g11": ("G", 2.062, 2.230), "g13": ("G", 2.362, 2.514),
    "g14": ("G", 2.514, 2.676),
    "u4": ("U", .610, .768), "u5": ("U", .768, .946), "u7": ("U", .946, 1.152), "u8": ("U", 1.152, 1.398),
    "u11": ("U", 1.398, 1.608), "u12": ("U", 1.608, 1.788), "u13": ("U", 1.788, 1.940),
    "u23": ("U", 5.892, 6.056), "u25": ("U", 6.056, 6.204), "u26": ("U", 6.204, 6.342), "u28": ("U", 6.342, 6.528),
    "u30": ("U", 6.528, 6.676), "u31": ("U", 6.676, 6.954), "u39": ("U", 7.588, 7.864), "u42": ("U", 8.000, 8.180),
    "u43": ("U", 8.180, 8.360), "u44": ("U", 8.360, 8.528), "u45": ("U", 8.528, 8.722), "u46": ("U", 8.722, 8.962),
    "u14": ("U", 1.940, 2.234), "u15": ("U", 2.234, 2.468),
}


@functools.lru_cache(maxsize=None)
def src(k):
    y, sr = sf.read(os.path.join(SAMPLES, FILES[k]), always_2d=True)
    assert sr == SR
    return butter(y, "high", 90, order=2)


@functools.lru_cache(maxsize=None)
def _l_syll():
    """LAUGH_02: cut at the energy valleys between its measured syllables (l1..l8)."""
    m = src("L").mean(1)
    e = np.convolve(m ** 2, np.ones(720) / 720, "same")
    pk = [.42, .56, .74, .90, 1.09, 1.27, 1.46, 1.64]
    cut = [.36] + [(int(a * SR) + int(np.argmin(e[int(a * SR):int(b * SR)]))) / SR for a, b in zip(pk, pk[1:])] + [1.72]
    return {f"l{i + 1}": ("L", cut[i], cut[i + 1]) for i in range(8)}


def _attack(y):
    e = np.convolve(np.abs(y).max(axis=1), np.ones(96) / 96, "same")
    return int(np.argmax(e > 0.4 * e.max())) / SR


def syl(name, semis=0.0, max_len=None):
    k, a, b = SYL.get(name) or _l_syll()[name]
    x = src(k)
    y = x[max(0, int((a - .008) * SR)): int(b * SR)].copy()
    if semis:
        r = 2 ** (semis / 12)
        idx = np.arange(int(len(y) / r)) * r
        y = np.stack([np.interp(idx, np.arange(len(y)), y[:, c]) for c in range(2)], axis=1)
    at = _attack(y)
    if max_len is not None:
        y = y[: int((at + max_len) * SR)]
    fi, fo = int(.004 * SR), min(len(y) // 3, int(.022 * SR))
    y[:fi] *= np.linspace(0, 1, fi)[:, None]
    y[-fo:] *= (np.cos(np.linspace(0, np.pi / 2, fo)) ** 2)[:, None]
    e = np.abs(y).max(axis=1)
    y /= np.sqrt(np.mean(y[e > .25 * e.max()] ** 2)) + 1e-9
    return y * .11, at


def run(song, track, names, bar, steps, vel=1.0, vels=None, semis=0.0, pan=0.0, label=None):
    """A laugh: consecutive real syllables with their attacks on `steps` of `bar`. Levels breathe; a syllable is
    faded just before the next one starts, as a throat does."""
    ts = [song.t(bar, s) for s in steps]
    for k, (nm, t) in enumerate(zip(names, ts)):
        gap = ts[k + 1] - t - .012 if k + 1 < len(ts) else None
        y, at = syl(nm, semis, gap)
        v = vel * (vels[k] ** .6 if vels else 1.0)
        g = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * np.sqrt(2)
        song.add(track, y * v * g, t - at if t - at > 0 else 0.0)
        song.note("laugh", t, 0, .1, v)
    song.laughs.append(dict(track=track, t_start=round(ts[0], 4), t_end=round(ts[-1] + .16, 4),
                            file=FILES[(SYL.get(names[0]) or _l_syll()[names[0]])[0]], syllables=[round(t, 4) for t in ts],
                            names=list(names), shift_semitones=semis))
    song.cue(ts[0], "LAUGH", label or "laugh", 2)
