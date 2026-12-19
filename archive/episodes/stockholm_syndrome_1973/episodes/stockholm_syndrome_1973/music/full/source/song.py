"""Arrangement framework: a swung 16th grid, stereo tracks, a cue log, a note log and an event log (for the beat
JSON). Full-soundtrack copy of the hook engine: LENGTH is 60 s and every hit is logged as an event."""
import numpy as np
from dsp import SR, pan as eqpan

LENGTH = 60.0                      # the full soundtrack: 33 bars at 132 BPM = 60.000 s exactly
N = int(round(LENGTH * SR))


class Song:
    def __init__(self, name, title, bpm, swing=0.5, key=""):
        self.name, self.title, self.bpm, self.swing, self.key = name, title, bpm, swing, key
        self.beat = 60.0 / bpm
        self.bar = 4 * self.beat
        self.s16 = self.beat / 4
        self.tracks = {}            # name -> (N+tail, 2)
        self.cues = []              # dict(t, kind, label, strength)
        self.notes = {}             # layer -> [dict(t, midi, dur, vel)]
        self.kicks = []
        self.sections = []
        self.chords = []            # (t, name)
        self.events = {}            # layer -> [dict(t, v)]: every drum / percussion / FX hit (for the beat map)
        self.n = N + int(2.0 * SR)  # tail room; trimmed at master

    # ---------------------------------------------------------------- time
    def t(self, bar, step=0.0):
        """Time of (bar, 16th step). Odd 16ths are swung; fractional steps interpolate."""
        g = bar * 16 + step
        e = int(np.floor(g / 2))          # 8th index
        r = g - 2 * e                     # 0..2 inside the 8th
        s8 = 2 * self.s16
        if r <= 1:
            off = r * self.swing * s8
        else:
            off = self.swing * s8 + (r - 1) * (1 - self.swing) * s8
        return e * s8 + off

    def dur(self, bar, step, length):
        return self.t(bar, step + length) - self.t(bar, step)

    # ---------------------------------------------------------------- tracks
    def add(self, track, y, t, pan=0.0, gain=1.0):
        if track not in self.tracks:
            self.tracks[track] = np.zeros((self.n, 2))
        bus = self.tracks[track]
        if len(y) > 480:                 # every clip ends with a 3 ms taper: no truncation clicks at stops
            y = y.copy()
            w = np.cos(np.linspace(0, np.pi / 2, 144)) ** 2
            y[-144:] = (y[-144:].T * w).T
        x = eqpan(y, pan) if y.ndim == 1 else y
        i0 = int(round(t * SR))
        if i0 < 0:
            x = x[-i0:]
            i0 = 0
        i1 = min(i0 + len(x), self.n)
        if i1 > i0:
            bus[i0:i1] += x[: i1 - i0] * gain

    def note(self, layer, t, midi, dur, vel):
        self.notes.setdefault(layer, []).append(dict(t=round(t, 4), midi=int(midi) if float(midi).is_integer()
                                                     else midi, dur=round(dur, 4), vel=round(vel, 3)))

    def event(self, layer, t, v=1.0, **kw):
        d = dict(t=round(t, 4), v=round(float(v), 3))
        d.update(kw)
        self.events.setdefault(layer, []).append(d)

    def cue(self, t, kind, label, strength=1):
        self.cues.append(dict(t=round(t, 4), kind=kind, label=label, strength=strength))

    def section(self, bar, name, desc):
        self.sections.append(dict(bar=bar + 1, t=round(self.t(bar), 4), name=name, description=desc))

    def chord(self, bar, step, name):
        self.chords.append(dict(t=round(self.t(bar, step), 4), bar=bar + 1, step=step, chord=name))
