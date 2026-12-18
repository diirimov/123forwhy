"""Players shared by the three scores: melodies, basslines, chords and drum hits on the song grid.

Phrase notation: list of (step, length_in_16ths, midi[, vel]) inside one bar (steps may exceed 16 for
2-bar phrases). Humanisation is seeded and tiny (+-2.5 ms), so the groove stays tight.
"""
import numpy as np
import instruments as I


class Human:
    def __init__(self, seed):
        self.r = np.random.default_rng(seed)

    def ms(self, sd=2.0):
        return float(self.r.normal(0, sd / 1000.0))

    def v(self, lo=0.93, hi=1.03):
        return float(self.r.uniform(lo, hi))


def melody(song, track, fn, bar, phrase, vel=1.0, pan=0.0, legato=0.92, hum=None, layer=None, glide=True,
           vib_long=0.0, transpose=0, gain=1.0, **kw):
    """Play a phrase with instrument fn(midi, dur, vel, glide=, vib=, ...)."""
    hum = hum or Human(bar * 13 + 7)
    prev_end, prev_m = None, None
    for item in phrase:
        s, l, m = item[0], item[1], item[2] + transpose
        v = item[3] if len(item) > 3 else 1.0
        t = song.t(bar, s) + hum.ms(2.0)
        d = song.dur(bar, s, l) * legato
        g = prev_m if (glide and prev_end is not None and abs(prev_end - s) < 0.01 and l <= 4) else None
        vib = vib_long if l >= 4 else 0.0
        y = fn(m, d, vel * v * hum.v(), glide=g, vib=vib, **kw)
        song.add(track, y, t, pan=pan, gain=gain)
        song.note(layer or track, t, m, d, vel * v)
        prev_end, prev_m = s + l, m


def doubled(song, track, fn, bar, phrase, vel=1.0, pan=0.0, transpose=0, hum=None, gain=1.0, layer=None,
            length_scale=1.0, **kw):
    """Simple per-note player for instruments without glide (glass, EP, glock...)."""
    hum = hum or Human(bar * 17 + 3)
    for item in phrase:
        s, l, m = item[0], item[1], item[2] + transpose
        v = item[3] if len(item) > 3 else 1.0
        t = song.t(bar, s) + hum.ms(1.5)
        d = song.dur(bar, s, l) * length_scale
        song.add(track, fn(m, d, vel * v * hum.v(), **kw), t, pan=pan, gain=gain)
        if layer:
            song.note(layer, t, m, d, vel * v)


def bassline(song, track, fn, bar, riff, root, vel=1.0, hum=None, layer="bass", **kw):
    """riff: (step, length, interval, vel[, glide_interval]) relative to root."""
    hum = hum or Human(bar * 29 + 1)
    for item in riff:
        s, l, iv, v = item[:4]
        gl = item[4] if len(item) > 4 else None
        t = song.t(bar, s) + hum.ms(1.0)
        d = song.dur(bar, s, l) * 0.9
        m = root + iv
        y = fn(m, d, vel * v, glide=(root + gl) if gl is not None else None, **kw)
        song.add(track, y, t)
        song.note(layer, t, m, d, vel * v)


def hits(song, track, fn, bar, steps, vel=1.0, pan=0.0, hum_ms=2.0, seed=0, idx_base=0, **kw):
    """steps: iterable of step or (step, vel)."""
    hum = Human(bar * 31 + seed)
    for k, st in enumerate(steps):
        s, v = (st, 1.0) if not isinstance(st, tuple) else st
        t = song.t(bar, s) + hum.ms(hum_ms)
        vv = vel * v * hum.v(0.92, 1.04)
        y = fn(vv, idx=idx_base + k + bar, **kw)
        song.add(track, y, t, pan=pan)
        song.note(track, t, 0, 0.0, vv)          # drum hits are logged too (the film's choreography clock)


def kick4(song, bar, steps=(0, 4, 8, 12), vel=1.0, **kw):
    for s in steps:
        t = song.t(bar, s)
        song.add("kick", I.kick(vel * (1.0 if s % 8 == 0 else 0.96), **kw), t)
        song.kicks.append(t)
