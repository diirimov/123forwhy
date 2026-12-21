"""Shared players for the three MAD HATTERS previews: notes and hits placed on the song grid, humanised the
house way (lead +-5 ms, plucks +-3 ms, hand percussion +-2 ms, the kick exactly on the grid), every note logged for
the beat JSON.

Phrase notation: (step, len16, midi[, vel[, flags]]) inside one bar; steps may run past 16. flags: a string of
  'a' accent   's' scoop into the note   'v' vibrato   'g' glide (slur) from the previous note   't' tongued short
"""
import numpy as np
import tet_inst as T

NOTE = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8,
        "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11, "E#": 5, "B#": 0, "Cb": 11, "Fb": 4}


def nm(s):
    """'C#5' -> 61"""
    i = 2 if len(s) > 2 and s[1] in "#b" else 1
    return 12 * (int(s[i:]) + 1) + NOTE[s[:i]]


def phrase(spec):
    """'0:1:G4 2:1:C5:a 3:1:B4:t' -> [(0, 1, 67, 1.0, ''), (2, 1, 72, 1.0, 'a'), ...]. A token may carry
    a velocity as 'x.85'."""
    out = []
    for tok in spec.split():
        p = tok.split(":")
        s, l, m = float(p[0]), float(p[1]), nm(p[2])
        v, fl = 1.0, ""
        for f in p[3:]:
            if f.startswith("x"):
                v = float(f[1:])
            else:
                fl += f
        out.append((s, l, m, v, fl))
    return out


class Hum:
    def __init__(self, seed):
        self.r = np.random.default_rng(seed)

    def ms(self, sd):
        return float(self.r.normal(0, sd / 1000.0))

    def v(self, lo=0.94, hi=1.03):
        return float(self.r.uniform(lo, hi))


def play(song, track, bar, notes, fn, vel=1.0, pan=0.0, transpose=0, hum_ms=5.0, seed=0, layer=None,
         gate=0.92, log=True, shift=0.0):
    """Render a phrase through fn(midi, dur, vel, prev_midi, flags, idx) -> mono and place it.
    gate scales the sounding length (1.0 = full step length)."""
    hum = Hum(bar * 17 + seed + sum(map(ord, track)))
    prev = None
    for k, (s, l, m, v, fl) in enumerate(notes):
        m = m + transpose
        t = song.t(bar, s) + hum.ms(hum_ms) + shift
        d = song.dur(bar, s, l) * gate
        vv = vel * v * hum.v()
        y = fn(m, d, vv, prev, fl, k + bar * 16)
        song.add(track, y, max(t, 0.0) if t > -0.012 else t, pan=pan)
        if log:
            song.note(layer or track, t, m, d, vv)
        prev = m


def hits(song, track, fn, bar, steps, vel=1.0, pan=0.0, hum_ms=2.0, seed=0):
    """steps: iterable of step or (step, vel). fn(vel, idx) -> mono (or stereo)."""
    hum = Hum(bar * 31 + seed + sum(map(ord, track)))
    for k, st in enumerate(steps):
        s, v = (st, 1.0) if not isinstance(st, tuple) else st
        t = song.t(bar, s) + (hum.ms(hum_ms) if hum_ms else 0.0)
        song.add(track, fn(vel * v * hum.v(0.9, 1.05), bar * 16 + k + seed), max(t, 0.0), pan=pan)


def kicks(song, bar, steps=(0, 4, 8, 12), vel=1.0, track="kick", tail_hz=49.0, length=0.42):
    rng = np.random.default_rng(bar * 7 + 1)
    for s in steps:
        t = song.t(bar, s)
        song.add(track, T.kick((1.0 if s % 8 == 0 else 0.95) * vel, rng, tail_hz=tail_hz, length=length), t)
        song.kicks.append(t)
        song.cue(t, "kick", f"kick bar {bar + 1} step {s}", 1)
