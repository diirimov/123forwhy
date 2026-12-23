"""THE DEADLY SMILE: the grid shared by the three scores = dd_play's players with this episode's kick, a free length, a 12/8 grid.
Micro-timing: kick and bass on the grid, claps 0..+2 ms, hats -2, hand drums +4..+6 (they lean back), lead +-3 ms."""
import dd_play as P
from dd_play import *            # noqa: F401,F403
import ds_inst as I, ds_samp as S
from dsp import SR
P.OPT.update({"pu": "pull"})


class Song(P.Song):
    def __init__(self, name, title, bpm, length, swing=.5, key=""):
        super().__init__(name, title, bpm, swing=swing, key=key); self.length = float(length); self.kk = {}; self.N = int(round(length * SR)); self.n = self.N + int(2. * SR)


    def jb(self, t, midi, dur, vel=1., idx=0, **k):
        """a bass note at time t, phase-locked to the kick of its beat"""
        self.add("bass", I.jazz_bass(midi, dur, vel, idx, ph0=I.phase_to_kick(midi, t % self.beat if t % self.beat < self.beat - .004 else 0., dur, **self.kk), **k), t)


def kicks(s, bar, steps, vel=1., track="kick", **kw):
    for st in steps: t = s.t(bar, st); v = vel * (1. if st % 8 == 0 else .96); s.add(track, I.kick(v, **kw), t); s.kicks.append(t); s.midi(track, t, 36, .1, v)


def T(spec):
    """12/8 -> the 16-step grid: 'triplet:len:Note' tokens (12 per bar)"""
    return " ".join(":".join([f"{float(p[0]) * 4 / 3:.5f}", f"{float(p[1]) * 4 / 3:.5f}"] + p[2:]) for p in (t.split(":") for t in spec.split()))


def G(pat):
    """12 velocities 0-9 -> 'step:vel' tokens"""
    return " ".join(f"{i * 4 / 3:.5f}:{int(c) / 9:.3f}" for i, c in enumerate(pat) if c != ".")


def chord(s, bar, spec, fn, track, vel=.9, gate=.9, pan=0., late=0., **k):
    """[(step, len, 'notes', vel)] through a fn that takes the whole chord"""
    P.stab(s, bar, spec, fn, track, vel=vel, pan=pan, gate=gate, late=late, **k)


def each(fn):
    """wraps a one-note instrument so that a chord token works"""
    import numpy as np
    def f(ms, d, v, idx=0, **k):
        ys = [fn(m, d, v, idx=idx + i, **k) for i, m in enumerate(ms)]; n = max(len(y) for y in ys); st = ys[0].ndim == 2; o = np.zeros((n, 2) if st else n)
        for y in ys: o[:len(y)] += y
        return o / len(ms) ** .5
    return f


def impact(s, bar, step=0, v=1., tail=52, crash=True, label=None, strength=3):
    t = s.t(bar, step); s.add("boom", I.boom(v, tail, decay=.24), t)
    if crash: s.add("crash", S.drum("cr", .9, idx=bar) * v, t); s.midi("crash", t, 49, .5, v)
    if label: s.cue(t, "IMPACT", label, strength)
