"""Players shared by the three hooks: phrases, bass lines, drum patterns and the footstep choreography.
Humanising: leads +-5 ms, plucks +-3 ms, hand percussion +-3 ms and 5 ms late, kick exactly on the grid."""
import numpy as np
import jl_inst as J
from kz_song import Song as _Song
from dsp import SR

_N = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def nn(s):
    m = _N[s[0]]; i = 1
    while s[i] in "#b": m += 1 if s[i] == "#" else -1; i += 1
    return m + 12 * (int(s[i:]) + 1)


def ch(s):
    return [nn(x) for x in s.split()]


class Song(_Song):
    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        self.r = np.random.default_rng(sum(map(ord, self.name)))
        self.steps = []; self.clap_t = []; self.hit_t = {}; self._i = {}; J.reset()

    def j(self, ms):
        return float(np.clip(self.r.normal(0, ms), -2 * ms, 2 * ms)) / 1000

    def idx(self, k):
        self._i[k] = self._i.get(k, -1) + 1
        return self._i[k]


def mel(song, bar, spec, fn, track, vel=0.9, gate=0.92, pan=0.0, tr=0, log=None, hum=4):
    """spec 'step:len:Note[:opt=val...]'; opts: v velocity, sc scoop, fa fall, vb vibrato, wa wah, k kind, g gate, bd bend-from"""
    for tok in spec.split():
        p = tok.split(":"); s, l, m = float(p[0]), float(p[1]), nn(p[2]) + tr
        kw = {}; v = vel; g = gate
        for o in p[3:]:
            a, b = o.split("=")
            if a == "v": v = vel * float(b)
            elif a == "g": g = float(b)
            elif a == "k": kw["kind"] = b
            else: kw[{"sc": "scoop", "fa": "fall", "vb": "vib", "wa": "wah", "gl": "glide"}[a]] = float(b)
        d = song.dur(bar, s, l) * g
        t = song.t(bar, s) + (song.j(hum) if (bar or s) else 0)
        song.add(track, fn(m, d, v * song.r.uniform(0.95, 1.03), idx=song.idx(track + str(m)), **kw), t, pan=pan)
        if log: song.note(log, song.t(bar, s), m, d, round(v, 3))


def stab(song, bar, hits, fn, track, pan=0.0, vel=0.9, log=None):
    """hits: (step, len16, 'chord notes'[, vel, kwargs])"""
    for h in hits:
        s, l, c = h[:3]; v = h[3] if len(h) > 3 else 1.0; kw = h[4] if len(h) > 4 else {}
        song.add(track, fn(ch(c), song.dur(bar, s, l) * 0.9, vel * v, idx=song.idx(track), **kw), song.t(bar, s) + song.j(3), pan=pan)
        if log: song.note(log, song.t(bar, s), ch(c)[-1], song.dur(bar, s, l), round(vel * v, 3))


def bass(song, bar, spec, fn, vel=1.0, gate=0.9, track="bass"):
    """'step:len:Note[:v=..:gl=Note:g=..]'"""
    for tok in spec.split():
        p = tok.split(":"); s, l, m = float(p[0]), float(p[1]), nn(p[2]); v, g, kw = vel, gate, {}
        for o in p[3:]:
            a, b = o.split("=")
            if a == "v": v = vel * float(b)
            elif a == "g": g = float(b)
            elif a == "gl": kw["glide"] = nn(b)
            elif a == "c": kw["cut"] = float(b)
        d = song.dur(bar, s, l) * g
        if fn is not J.bass_house: kw["idx"] = song.idx("bass%d" % m)
        song.add(track, fn(m, d, v, **kw), song.t(bar, s) + (song.j(1) if s else 0))
        song.note("bass", song.t(bar, s), m, d, round(v, 3))


def kicks(song, bar, steps=(0, 4, 8, 12), vel=1.0, **kw):
    for s in steps:
        t = song.t(bar, s); song.add("kick", J.kick(vel * (1.0 if s % 8 == 0 else 0.95), **kw), t); song.kicks.append(t)


def hits(song, bar, track, name, pat, vel=1.0, pan=0.0, pitch=0.0, length=None, late=0.0, hum=2.5):
    """pat: 'step[:vel]' tokens or a 16-char grid string of 0-9 / '.'"""
    if len(pat) == 16 and " " not in pat and ":" not in pat:
        L = [(i, int(c) / 9) for i, c in enumerate(pat) if c != "."]
    else:
        L = [(float(x.split(":")[0]), float(x.split(":")[1]) if ":" in x else 1.0) for x in pat.split()]
    for s, v in L:
        song.hit_t.setdefault(track, []).append(dict(t=round(song.t(bar, s), 4), v=round(vel * v, 2), name=name))
        t = song.t(bar, s) + late / 1000 + (song.j(hum) if hum and (bar or s) else 0)
        song.add(track, J.drum(name, vel * v * song.r.uniform(0.9, 1.06), pitch=pitch + song.r.uniform(-0.15, 0.15), length=length), t, pan=pan)


def claps(song, bar, steps=(4, 12), vel=1.0, n=4, track="clap", pan=0.0):
    for s in steps:
        song.clap_t.append(song.t(bar, s))
        song.add(track, J.clap(vel, idx=song.idx("clap"), n=n), song.t(bar, s), pan=pan)


PAN = {"L": -0.32, "R": 0.32}


def walk(song, bar, pat, vel=1.0, track="steps", width=1.0, hum=3.0):
    """footsteps: 'step:foot kind[vel]' e.g. '3:Ls 4:Lh 11:Rs:.8 12:Rh'. kinds h heel, s sole slap, k stomp, f scuff.
    The anchor (the hard contact) lands on the grid; soles lead it by 13-24 ms as real feet do."""
    K = {"h": "heel", "s": "slap", "k": "stomp", "f": "scuff"}
    for tok in pat.split():
        p = tok.split(":"); s, foot, kind = float(p[0]), p[1][0], K[p[1][1]]; v = float(p[2]) if len(p) > 2 else 1.0
        i = song.idx("foot" + kind + foot)
        y, a = J.step(kind, foot, vel * v * song.r.uniform(0.92, 1.05), i, seed=bar)
        t = song.t(bar, s) + (song.j(hum) if (bar or s) else 0)
        song.add(track, y, t - a / SR if t > a / SR else 0.0, pan=PAN[foot] * width)
        song.steps.append(dict(t=round(song.t(bar, s), 4), foot=foot, kind=kind, vel=round(vel * v, 3), bar=bar + 1, step=s))
