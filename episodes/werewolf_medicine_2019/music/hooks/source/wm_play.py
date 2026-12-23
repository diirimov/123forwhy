"""THE WEREWOLF MEDICINE (from THE DANCING DEAD dd_play.py): the grid and the players shared by the three scores.
Micro-timing (ms, + = late): kick 0, bass 0, claps 0..+3, hand drums +4..+8 (they lean back), shakers -3..0 (they push),
lead +-3, men +-10. Velocities are written into every pattern (0-9) and vary a few percent from stroke to stroke."""
import numpy as np
import wm_inst as I, wm_samp as S
from kz_song import Song as _Song

_N = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def nn(s):
    m = _N[s[0]]; i = 1
    while s[i] in "#b": m += 1 if s[i] == "#" else -1; i += 1
    return m + 12 * (int(s[i:]) + 1)


def ch(s): return [nn(x) for x in s.split()]


class Song(_Song):
    def __init__(self, name, title, bpm, swing=.5, key="", length=16.0):
        super().__init__(name, title, bpm, length, swing=swing, key=key); self.r = np.random.default_rng(sum(map(ord, name))); self._i = {}; self.moves = []; self.ev = []; self.final_t = 0.; S.reset()

    def j(self, ms): return float(np.clip(self.r.normal(0, ms), -2 * ms, 2 * ms)) / 1000

    def idx(self, k): self._i[k] = self._i.get(k, -1) + 1; return self._i[k]

    def midi(self, track, t, m, d, v): self.ev.append((track, max(float(t), 0.), int(round(m)), max(float(d), .03), float(np.clip(v, .05, 1.3))))

    def move(self, bar, step, kind, who="all", strength=1): self.moves.append(dict(t=round(self.t(bar, step), 4), bar=bar + 1, step=step, kind=kind, who=who, strength=strength))


OPT = {"sc": "scoop", "fa": "fall", "gl": "glide", "sl": "slur", "mu": "mute", "br": "bright", "sn": "snap", "c": "cut", "gr": "growl"}


def _parse(tok, vel, gate):
    p = tok.split(":"); v, g, kw = vel, gate, {}
    for o in p[3:]:
        a, b = o.split("=")
        if a == "v": v = vel * float(b)
        elif a == "g": g = float(b)
        elif a in ("gl", "sl"): kw[OPT[a]] = nn(b)
        elif a == "dr": kw["bend"] = float(b)                                   # droop: the note sinks by that many semitones while it rings
        else: kw[OPT[a]] = float(b)
    return float(p[0]), float(p[1]), nn(p[2]), v, g, kw


def mel(s, bar, spec, fn, track, vel=.9, gate=.95, pan=0., tr=0, log=None, hum=3., late=0., **fk):
    """'step:len:Note[:v=:g=:sc=:fa=:gl=Note:dr=...]' tokens"""
    for tok in spec.split():
        st, l, m, v, g, kw = _parse(tok, vel, gate); m += tr
        for a in ("glide", "slur"):
            if a in kw: kw[a] += tr
        d = s.dur(bar, st, l) * g; t = s.t(bar, st) + late / 1000 + (s.j(hum) if (bar or st) else 0)
        if "bend" in kw: kw["bend"] = [(0, 0), (d * .42, 0), (d * .85, -kw["bend"])]
        y = fn(m, d, v * float(s.r.uniform(.94, 1.04)), idx=s.idx(track + str(m)), **{**fk, **kw}); s.add(track, y, t, pan=pan if y.ndim == 1 else 0.); s.midi(track, t, m, d, v)
        if log: s.note(log, s.t(bar, st), m, d, round(v, 3))


def stab(s, bar, spec, fn, track, vel=.9, pan=0., log=None, gate=.9, hum=3., late=0., **k):
    """[(step, len, 'notes'[, vel[, kwargs]])]: fn gets the whole chord"""
    for h in spec:
        st, l, c = h[:3]; v = vel * (h[3] if len(h) > 3 else 1.); kw = {**k, **(h[4] if len(h) > 4 else {})}; ms = ch(c); d = s.dur(bar, st, l) * gate; t = s.t(bar, st) + late / 1000 + (s.j(hum) if (bar or st) else 0)
        y = fn(ms, d, v * float(s.r.uniform(.95, 1.04)), idx=s.idx(track), **kw); s.add(track, y, t, pan=pan if y.ndim == 1 else 0.)
        for m in ms:
            s.midi(track, s.t(bar, st), m, d, v)
            if log: s.note(log, s.t(bar, st), m, d, round(v, 3))


def bass(s, bar, spec, fn, vel=1., gate=.90, track="bass", **k):
    for tok in spec.split():
        st, l, m, v, g, kw = _parse(tok, vel, gate); d = s.dur(bar, st, l) * g; t = s.t(bar, st) + (s.j(1) if st else 0)
        s.add(track, fn(m, d, v, idx=s.idx("b%d" % m), **{**k, **kw}), t); s.note("bass", s.t(bar, st), m, d, round(v, 3)); s.midi(track, t, m, d, v)


def kicks(s, bar, steps, vel=1., track="kick", **kw):
    for st in steps:
        t = s.t(bar, st); v = vel * (1. if st % 8 == 0 else .96); s.add(track, I.kick(v, **kw), t); s.kicks.append(t); s.midi(track, t, 36, .1, v)


def grid(pat):
    """'9..5..' = 16 velocities 0-9, or 'step:vel step:vel' tokens"""
    if ":" not in pat and " " not in pat.strip(): return [(i, int(c) / 9) for i, c in enumerate(pat) if c != "."]
    return [(float(x.split(":")[0]), float(x.split(":")[1]) if ":" in x else 1.) for x in pat.split()]


GM = {"clap": 39, "snap": 39, "shk": 82, "shek": 70, "bob": 63, "bob2": 62, "low": 64, "conga": 63, "talk": 66, "clave": 75, "bell": 67, "log": 77, "tom": 43, "djem": 64, "darb": 60, "hat": 46, "stomp": 35, "body": 76, "snare": 38, "crash": 49, "tamb": 54, "cajon": 41}


def hits(s, bar, track, name, pat, vel=1., pan=0., late=0., hum=2.5, push=None, **kw):
    """name: a drum of dd_samp.KIT, or a function (vel, idx). push: {step: ms}"""
    for st, v in grid(pat):
        t = s.t(bar, st) + (late + (push or {}).get(int(st) % 16, 0)) / 1000 + (s.j(hum) if hum and (bar or st) else 0); w = v * float(s.r.uniform(.92, 1.05)); i = s.idx(track + (name if isinstance(name, str) else name.__name__))
        y = S.drum(name, w, idx=i, pitch=kw.get("pitch", 0.) + float(s.r.uniform(-.12, .12)), length=kw.get("length"), decay=kw.get("decay")) if isinstance(name, str) else name(w, i, **kw)
        s.add(track, y * vel, t, pan=pan if y.ndim == 1 else 0.); s.midi(track, t, GM.get(track, 60), .08, w * vel)


def talks(s, bar, spec, vel=1., track="talk", pan=.18, late=3.):
    """talking drum: 'step:len:From>To[:v]' tokens"""
    for tok in spec.split():
        p = tok.split(":"); a, b = p[2].split(">"); st, l, v = float(p[0]), float(p[1]), vel * (float(p[3]) if len(p) > 3 else 1.); d = max(s.dur(bar, st, l) * 1.05, .10); t = s.t(bar, st) + late / 1000 + s.j(2.5)
        s.add(track, I.talk(nn(a), nn(b), min(d, .34), v, s.idx("talk")), t, pan=pan); s.note("talk", s.t(bar, st), nn(b), d, round(v, 3)); s.midi(track, t, nn(b), d, v)


def swell(s, bar, step, y, length, track, gain=1.):
    """y turned backwards so that it ends exactly on (bar, step)"""
    w = I.backwards(y, length); s.add(track, w * gain, s.t(bar, step) - len(w) / 48000)
