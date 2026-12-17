"""Players for the leprosy hooks: thin wrappers that render a note or hit, place it on a Song track and log it.

Every rhythmic part is written as a list of (step, ...) on the 16th grid of one bar; the Song clock applies the
option's swing to the odd 16ths. Velocities are humanised with the Song's seeded rng.
"""
import numpy as np
from song import n, SR
import kinst as K
import wind as W
import hd_inst as HI
import tet_inst as TI
import lninst as LN
import lepinst as LP
from players import mel, shift, stack   # noqa: F401  (re-exported for the scores)


def kick(S, bar, steps, vel=1.0, tune=55.0, trk="kick", weight=1.0, punch=1.0, hold=0.045, vels=None,
         side=True, label="kick"):
    for i, s in enumerate(steps):
        t = S.t(bar, s)
        v = vel * (vels[i] if vels else (1.0 if s % 8 == 0 else 0.95)) * S.vr(0.03)
        S.add(trk, LP.kick(v, tune, S.rng, weight=weight, punch=punch, hold=hold), t)
        if side:
            S.kicks.append(t)
        S.hit(t, trk, label)


def bass(S, bar, riff, root, vel=1.0, trk="bass", gate=0.9, tone=1.0, hum=1.0, behind=(), lag=0.0, **kw):
    """riff: [(step, len16, interval, v, pop)] ; interval may be a (from, to) tuple for a slide"""
    for s, l, iv, v, pop in riff:
        t = S.t(bar, s) + S.hum(hum) + (lag if s in behind else 0.0)   # let the kick's click through first
        d = (S.t(bar, s + l) - S.t(bar, s)) * gate
        gf = None
        if isinstance(iv, tuple):
            gf, iv = root + iv[0], iv[1]
        m = root + iv
        kk = dict(kw)
        if pop and "suboct" in kk:
            kk["suboct"] = 0.0
        S.add(trk, LP.fat_bass(m, d, v * vel * S.vr(0.04), tone=tone, pop=pop, glide_from=gf, **kk), t)
        S.note(t, trk, m, d, v * vel)


def plucks(S, bar, notes, name="strum", trk="strum", vel=0.8, gate=0.95, ring=0.2, pan=0.0, hum=2.5, v=3,
           accents=(0, 8), log=True, bright=0.0):
    """notes from mel(): s, l, m (+ optional v)"""
    for nt in notes:
        t = S.t(bar, nt["s"]) + S.hum(hum)
        d = (S.t(bar, nt["s"] + nt["l"]) - S.t(bar, nt["s"])) * gate
        acc = 1.0 if int(nt["s"]) % 16 in accents else 0.88
        vv = vel * nt.get("v", 1.0) * acc * S.vr(0.08)
        S.add(trk, LP.pluck(name, nt["m"], d, min(vv, 1.2), ring=ring, v=v, bright=bright), t, pan=pan)
        if log:
            S.note(t, trk, nt["m"], d, vv)


def chord(S, bar, step, midis, name="strum", trk="chop", vel=0.6, dur16=1.2, spread=0.012, down=True, pan=0.0,
          ring=0.08, v=3):
    """strummed chord: notes rolled by `spread` seconds (down = low to high)"""
    ms = list(midis) if down else list(midis)[::-1]
    t0 = S.t(bar, step) + S.hum(2.0)
    d = S.t(bar, step + dur16) - S.t(bar, step)
    for i, m in enumerate(ms):
        S.add(trk, LP.pluck(name, m, d, vel * (1.0 - 0.08 * i) * S.vr(0.08), ring=ring, v=v), t0 + i * spread, pan=pan)
    S.hit(t0, trk, "chord")


def flute(S, bar, notes, trk="flute", vel=0.9, inst="flute", seed=None, hum=2.0, pan=0.0):
    for t, y in W.phrase(notes, 0, lambda s: S.t(bar, s) + S.hum(hum), inst=inst, vel=vel, legato="marked",
                         seed=seed if seed is not None else bar * 7 + 3):
        S.add(trk, y, t, pan=pan)
    for nt in notes:
        S.note(S.t(bar, nt["s"]), trk, nt["m"], S.t(bar, nt["s"] + nt["l"]) - S.t(bar, nt["s"]), vel * nt.get("v", 1))


class Fiddle:
    """collects bowed notes for one track, renders them through the Tetanus fiddle model + violin body at the end"""

    def __init__(self, S, trk, seed=3, bright=1.0, vib=1.0, pan=0.0):
        self.S, self.trk, self.seed, self.bright, self.vib, self.pan = S, trk, seed, bright, vib, pan
        self.notes = []

    def play(self, bar, notes, vel=0.8, art="detache", gate=0.92, hum=3.0, octave=0, log=True, accents=None):
        S = self.S
        prev = None
        for nt in notes:
            t = S.t(bar, nt["s"]) + S.hum(hum)
            d = (S.t(bar, nt["s"] + nt["l"]) - S.t(bar, nt["s"])) * gate
            a = {"stac": "spiccato", "legato": "legato"}.get(nt.get("art"), art)
            v = vel * nt.get("v", 1.0) * S.vr(0.06)
            if accents is not None:
                v *= 1.0 if int(nt["s"]) % 16 in accents else 0.72
            m = nt["m"] + 12 * octave
            self.notes.append(dict(t=t, dur=d, midi=m, vel=min(v, 1.0), art=a,
                                   glide=prev if (a == "legato" and nt.get("slur")) else None))
            if log:
                S.note(t, self.trk, m, d, v)
            prev = m

    def render(self):
        if not self.notes:
            return
        y = TI.render_fiddle(self.notes, self.S.N + 2 * SR, seed=self.seed, bright=self.bright, vib=self.vib)
        self.S.add(self.trk, y, 0.0, pan=self.pan)


def hits(S, bar, trk, name, pattern, vel=1.0, hum=2.5, pan=0.0, maxlen=None, lp=None, dt=0.0):
    """VCSL percussion via hd_inst.hit names (doum tek ka slap frame frame_m tapan tamb tamb2 tshake clap)
    pattern: [(step, v)]"""
    for s, v in pattern:
        t = S.t(bar, s) + S.hum(hum) + dt
        x = HI.hit(name, v * vel * S.vr(0.1), S.rng, maxlen=maxlen)
        if lp:
            from hd_dsp import butter
            x = butter(x, "low", lp, order=2)
        S.add(trk, x, t, pan=pan)
        S.hit(t, trk, name)


def kit(S, bar, trk, kitname, pattern, vel=1.0, hum=2.5, pan=0.0, pitch=0.0):
    """kinst kits (conga bongo slit clave wood shaker cabasa clap frame darbuka tom cajon tamb)
    pattern: [(step, layer, v)]"""
    for s, lay, v in pattern:
        t = S.t(bar, s) + S.hum(hum)
        S.add(trk, K.play_kit(kitname, lay, v * vel * S.vr(0.1), pitch=pitch), t, pan=pan)


def vk(S, bar, trk, name, pattern, vel=1.0, hum=2.0, pan=0.0, lp=None, maxlen=None):
    """lninst VCSL kits (hh_c hh_o hh_loose wblock tapan timp). pattern: [(step, v)]"""
    for s, v in pattern:
        t = S.t(bar, s) + S.hum(hum)
        S.add(trk, LN.vhit(name, v * vel * S.vr(0.1), S.rng, lp=lp, maxlen=maxlen), t, pan=pan)


def clap(S, bar, steps, vel=1.0, trk="clap", vels=None, real=0.8):
    """tight synthetic clap layered with a real VCSL solo clap (keeps the attack on the grid)"""
    for i, s in enumerate(steps):
        t = S.t(bar, s) + S.hum(1.0)
        v = vel * (vels[i] if vels else 1.0) * S.vr(0.05)
        S.add(trk, K.clap(v), t)
        if real:
            S.add(trk, K.play_kit("clap", "solo", v * real * 0.9), t + 0.001)
        S.hit(t, trk, "clap")


def shk(S, bar, pattern, vel=1.0, trk="shaker", pan=-0.4, hum=1.5):
    """tight synthetic shaker (band-passed noise, 10 ms swell) -- the VCSL shakers peak 50-60 ms late"""
    for st, v in pattern:
        t = S.t(bar, st) + S.hum(hum) - 0.006
        S.add(trk, HI.shaker(v * vel * S.vr(0.12), S.rng), t, pan=pan)
