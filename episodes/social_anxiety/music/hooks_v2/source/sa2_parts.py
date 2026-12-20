"""Shared players for the three SOCIAL ANXIETY V2 demos: TETANUS-style event lists on the song grid.

Phrase notation: (step, len16, midi[, vel[, art]]) inside one bar; steps may run past 16 for 2-bar phrases.
Event lists are dicts in TETANUS's format (t, dur, midi, vel, art, glide), so `tet_inst.render_*` renders them
exactly as TETANUS did. Humanisation follows TETANUS: lead +-6 ms, plucks +-3 ms, drums +-2 ms, kick on the grid.
"""
import numpy as np
import tet_inst as T
import sa2_inst as A

DUR_SCALE = {"marcato": 0.62, "accent": 0.95, "detache": 0.9, "legato": 1.0, "spiccato": 0.5, "tremolo": 1.0}


class Hum:
    def __init__(self, seed):
        self.r = np.random.default_rng(seed)

    def ms(self, sd):
        return float(self.r.normal(0, sd / 1000.0))

    def v(self, lo=0.94, hi=1.03):
        return float(self.r.uniform(lo, hi))


def fiddle_events(song, ev, bar, phrase, vel=0.85, hum=None, layer="lead", transpose=0, log=True, grace=(),
                  scale=None):
    """TETANUS play_phrase for the bowed fiddle with explicit articulations. `grace`: steps that get a folk
    grace note from above (TETANUS's ornament on the hook's leap): the next tone of `scale` (pitch classes) above
    the note; without a scale, the old D-minor rule."""
    hum = hum or Hum(bar * 11 + 5)
    prev = None
    for it in phrase:
        s, l, m = it[0], it[1], it[2] + transpose
        v = it[3] if len(it) > 3 else 1.0
        art = it[4] if len(it) > 4 else ("accent" if l >= 3 else "detache")
        t = song.t(bar, s) + hum.ms(6)
        d = song.dur(bar, s, l) * DUR_SCALE[art]
        vv = vel * v * hum.v()
        if s in grace:
            if scale:
                g = next(x for x in range(m + 1, m + 4) if x % 12 in scale)
            else:
                g = m + (1 if (m % 12) in (4, 9, 11) else 2)
            ev.append(dict(t=t - 0.045, dur=0.04, midi=g, vel=vv * 0.8, art="detache"))
            ev.append(dict(t=t, dur=d, midi=m, vel=vv, art="legato", glide=g))
        else:
            ev.append(dict(t=t, dur=d, midi=m, vel=vv, art=art,
                           glide=prev if (art == "legato" and prev is not None) else None))
        if log:
            song.note(layer, t, m, d, vel * v)
        prev = m


def pluck_events(song, ev, bar, phrase, vel=0.7, hum=None, transpose=0, ring=None, layer=None):
    hum = hum or Hum(bar * 13 + 3)
    for it in phrase:
        s, l, m = it[0], it[1], it[2] + transpose
        v = it[3] if len(it) > 3 else 1.0
        t = song.t(bar, s) + hum.ms(3)
        e = dict(t=t, midi=m, vel=vel * v * hum.v())
        if ring is not None:
            e["ring"] = ring
        ev.append(e)
        if layer:
            song.note(layer, t, m, song.dur(bar, s, l), vel * v)


def drum(song, track, fn, bar, steps, vel=1.0, pan=0.0, hum_ms=2.0, seed=0, **kw):
    """steps: iterable of step or (step, vel). fn(vel, rng, **kw) -> mono (TETANUS percussion signature)."""
    hum = Hum(bar * 31 + seed + sum(map(ord, track)))
    rng = np.random.default_rng(bar * 97 + seed + sum(map(ord, track)) * 3)
    for st in steps:
        s, v = (st, 1.0) if not isinstance(st, tuple) else st
        t = song.t(bar, s) + (hum.ms(hum_ms) if hum_ms else 0.0)
        song.add(track, fn(vel * v * hum.v(0.9, 1.05), rng, **kw), max(t, 0.0), pan=pan)


def kicks(song, bar, steps=(0, 4, 8, 12), vel=1.0, track="kick", **kw):
    rng = np.random.default_rng(bar * 7 + 1)
    for s in steps:
        t = song.t(bar, s)
        song.add(track, T.kick((1.0 if s % 8 == 0 else 0.95) * vel, rng, **kw), t)
        song.kicks.append(t)


def render_events(song, track, fn, ev, pan=0.0, gain=1.0, **kw):
    if not ev:
        return
    y = fn(ev, song.n, **kw)
    song.add(track, y, 0.0, pan=pan, gain=gain)
