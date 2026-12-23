"""Players shared by the three scores: a grid (swung 16ths, or straight triplets when div=12), phrases, patterns, men.
Humanising: bows +-5 ms, plucks +-3 ms, wood and hand drums +-2.5 ms, boots +-3 ms late; the kick is exactly on the grid."""
import numpy as np
import jf_inst as F, jl_inst as J
from kz_song import Song as _Song
from dsp import SR

_N = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def nn(s):
    m = _N[s[0]]; i = 1
    while s[i] in "#b": m += 1 if s[i] == "#" else -1; i += 1
    return m + 12 * (int(s[i:]) + 1)


def ch(s): return [nn(x) for x in s.split()]


class Song(_Song):
    def __init__(self, name, title, bpm, swing=.5, key="", div=16, credits=()):
        super().__init__(name, title, bpm, 15.0, swing=swing, key=key); self.div = div; self.r = np.random.default_rng(sum(map(ord, name)))
        self._i = {}; self.moves = []; self.commands = []; self.slots = []; self.ev = []; J.reset()

    def t(self, bar, step=0.):
        if getattr(self, "div", 16) == 12: return (bar * 12 + step) * self.beat / 3
        return super().t(bar, step)

    def j(self, ms): return float(np.clip(self.r.normal(0, ms), -2 * ms, 2 * ms)) / 1000

    def idx(self, k): self._i[k] = self._i.get(k, -1) + 1; return self._i[k]

    def midi(self, track, t, m, d, v): self.ev.append((track, max(float(t), 0.), int(m), max(float(d), .03), float(np.clip(v, .05, 1.3))))

    def move(self, bar, step, kind, who="all", strength=1): self.moves.append(dict(t=round(self.t(bar, step), 4), bar=bar + 1, step=step, kind=kind, who=who, strength=strength))


OPT = {"sc": "scoop", "fa": "fall", "gl": "glide", "sl": "slide", "dr": "drone", "wi": "wild", "bi": "bite", "lo": "low", "wr": "wrong", "bo": "body"}


def mel(s, bar, spec, fn, track, vel=.9, gate=.93, pan=0., tr=0, log=None, hum=4., late=0.):
    """'step:len:Note[:v=vel:sc=scoop:fa=fall:sl=Note:dr=Note:g=gate ...]'"""
    for tok in spec.split():
        p = tok.split(":"); st, l, m = float(p[0]), float(p[1]), nn(p[2]) + tr; v, g, kw = vel, gate, {}
        for o in p[3:]:
            a, b = o.split("=")
            if a == "v": v = vel * float(b)
            elif a == "g": g = float(b)
            else: kw[OPT[a]] = (nn(b) + (tr if a == "sl" else 0)) if a in ("sl", "dr", "gl") else float(b)
        d = s.dur(bar, st, l) * g; t = s.t(bar, st) + late / 1000 + (s.j(hum) if (bar or st) else 0)
        s.add(track, fn(m, d, v * float(s.r.uniform(.94, 1.04)), idx=s.idx(track + str(m)), **kw), t, pan=pan); s.midi(track, t, m, d, v)
        if log: s.note(log, s.t(bar, st), m, d, round(v, 3))


def stab(s, bar, spec, fn, track, vel=.9, pan=0., log=None, gate=.9, hum=2.5, **k):
    """[(step, len, 'notes'[, vel[, kwargs]])]"""
    for h in spec:
        st, l, c = h[:3]; v = vel * (h[3] if len(h) > 3 else 1.); kw = {**k, **(h[4] if len(h) > 4 else {})}
        s.add(track, fn(ch(c), s.dur(bar, st, l) * gate, v * float(s.r.uniform(.95, 1.04)), idx=s.idx(track), **kw), s.t(bar, st) + (s.j(hum) if (bar or st) else 0), pan=pan)
        for m in ch(c): s.midi(track, s.t(bar, st), m, s.dur(bar, st, l) * gate, v)
        if log:
            for m in ch(c): s.note(log, s.t(bar, st), m, s.dur(bar, st, l) * gate, round(v, 3))


def bass(s, bar, spec, vel=1., gate=.92, track="bass", **k):
    """'step:len:Note[:v=:gl=Note:g=]'"""
    for tok in spec.split():
        p = tok.split(":"); st, l, m = float(p[0]), float(p[1]), nn(p[2]); v, g, kw = vel, gate, dict(k)
        for o in p[3:]:
            a, b = o.split("=")
            if a == "v": v = vel * float(b); kw["ghost"] = float(b) < .75
            elif a == "g": g = float(b)
            elif a == "gl": kw["glide"] = nn(b)
            elif a == "sn": kw["snap"] = float(b)
            elif a == "c": kw["cut"] = float(b)
        d = s.dur(bar, st, l) * g; s.add(track, F.bass(m, d, v, idx=s.idx("b%d" % m), **kw), s.t(bar, st) + (s.j(1) if st else 0)); s.note("bass", s.t(bar, st), m, d, round(v, 3)); s.midi(track, s.t(bar, st), m, d, v)


def kicks(s, bar, steps, vel=1., **kw):
    for st in steps: t = s.t(bar, st); s.add("kick", F.kick(vel * (1. if st % (s.div // 2) == 0 else .95), **kw), t); s.kicks.append(t); s.midi("kick", t, 36, .1, vel)


def grid(pat):
    if ":" not in pat and " " not in pat.strip() and len(pat) in (12, 16): return [(i, int(c) / 9) for i, c in enumerate(pat) if c != "."]
    return [(float(x.split(":")[0]), float(x.split(":")[1]) if ":" in x else 1.) for x in pat.split()]


GM = dict(axe=37, axe2=76, boots=35, shaker=82, tamb=54, log=77, cajon=41, conga=63, ohat=46, knock=76, snare=38, rim=37, djembe=64, darb=60, tumba=64, tom=43, bongo=60, frame=41, bell=76)      # nearest General MIDI drum


def hits(s, bar, track, fn, pat, vel=1., pan=0., late=0., hum=2.5, **kw):
    """fn: a drum name of jl_inst.DR, or a function(vel, idx, **kw). pat: grid of 0-9 and '.', or 'step:vel' tokens"""
    for st, v in grid(pat):
        t = s.t(bar, st) + late / 1000 + (s.j(hum) if hum and (bar or st) else 0); v = vel * v * float(s.r.uniform(.92, 1.05)); i = s.idx(track + (fn if isinstance(fn, str) else fn.__name__))
        y = J.drum(fn, v, pitch=kw.get("pitch", 0.) + float(s.r.uniform(-.15, .15)), length=kw.get("length")) if isinstance(fn, str) else fn(v, i, **kw)
        s.add(track, y, t, pan=pan if y.ndim == 1 else 0.)
        s.midi(track, t, GM.get(track, 60), .08, v)


def claps(s, bar, pat, vel=1., n=5, pan=0.):
    for st, v in grid(pat): s.add("clap", J.clap(vel * v, idx=s.idx("clap"), n=n), s.t(bar, st), pan=pan); s.midi("clap", s.t(bar, st), 39, .08, v)


def shout(s, bar, step, word, vel=1., track="vox", ahead=.012, **kw):
    """the stressed vowel lands on the grid; the consonant comes before it, as in real shouting"""
    y, a = F.men(word, vel, idx=s.idx("men" + word), **kw); t = s.t(bar, step); s.add(track, y, max(t - a - ahead, 0)); s.commands.append(dict(t=round(t, 4), bar=bar + 1, step=step, word=word.upper() + "!", start=round(max(t - a - ahead, 0), 4)))
    s.cue(t, "COMMAND", word.upper() + "!", 3)
