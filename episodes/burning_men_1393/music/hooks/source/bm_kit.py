"""Shared helpers for the three scores (copied from 47 RONIN kit.py): per-track levelling (from AUDITORY HALLUCINATIONS av_kit.level, unchanged in
method) and the layered backbeat."""
import numpy as np, pyloudnorm as pyln
import instruments as I, samples as S
from dsp import SR, db, limiter_gain, butter

PERC = ("hat", "ohat", "shaker", "tamb", "chain", "drag", "tabor", "ghost", "crash", "vox", "voxt")


def claps(s, t, v, idx, wide=.35, tail=.085, track="clap"):
    s.add(track, I.clap(v, idx=idx, synth=.35, real=.95, tail=tail, tone=1200), t)
    s.add(track, S.hit("clap_solo", idx + 1, .6 * v, pitch=-.8), t + .007, pan=-wide)
    s.add(track, S.hit("clap_solo", idx + 2, .55 * v, pitch=.6), t + .013, pan=wide)


def level(song, ref=-20.0, crest=None):
    """Every track to `ref` LUFS while it plays (so MIX gains are real balances); each track's own spikes are caught on
    the track, so the master limiter never ducks the groove."""
    meter = pyln.Meter(SR); crest = crest or {}
    for k, x in song.tracks.items():
        L = meter.integrated_loudness(x[:song.N])
        if np.isfinite(L): x = x * db(ref - L)
        c = crest.get(k, 18.0 if k in PERC else 13.0)
        song.tracks[k] = x * limiter_gain(x, ref + c, lookahead=.0015, release=.03, os=1)[:, None]


def phone_bass(song, amount=.5):
    """A phone cannot play 35-100 Hz: derive the bass's own 2nd-6th harmonics (180-900 Hz) as a separate, controllable
    layer so the bassline stays readable on small speakers."""
    x = song.tracks["bass"]; p = np.max(np.abs(x)) + 1e-9; y = x / p * 3.0
    y = np.tanh(y + .35) - np.tanh(.35); song.tracks["bassmid"] = butter(butter(y, "high", 190, order=4), "low", 850, order=2) * amount
