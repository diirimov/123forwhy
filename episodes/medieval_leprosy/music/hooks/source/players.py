"""Shared players: thin wrappers that render an instrument note/hit, place it on a Song track and log it."""
import numpy as np
from song import n, SR
import kinst as K
import wind as W
import hd_inst as HI
import tet_inst as TI
import lninst as L


def mel(spec):
    """'0:2:D5:sc.5 3:3:Bb5:v26:f.4:x.9:sl:t:g.8' -> list of note dicts (s, l, m, scoop, vib, fall, v, ...)"""
    out = []
    for tok in spec.split():
        p = tok.split(":")
        d = dict(s=float(p[0]), l=float(p[1]), m=n(p[2]))
        for f in p[3:]:
            if f.startswith("sc"):
                d["scoop"] = float(f[2:])
            elif f.startswith("f"):
                d["fall"] = float(f[1:])
            elif f.startswith("v"):
                d["vib"] = float(f[1:])
            elif f.startswith("x"):
                d["v"] = float(f[1:])
            elif f == "t":
                d["tongue"] = True
            elif f == "st":
                d["art"] = "stac"
            elif f == "lg":
                d["art"] = "legato"
            elif f == "sl":
                d["slur"] = True
            elif f.startswith("g"):
                d["gate"] = float(f[1:])
        out.append(d)
    return out


def shift(notes, semis):
    return [dict(x, m=x["m"] + semis) for x in notes]


def flute(S, bar, notes, trk="flute", vel=0.9, inst="flute", seed=None, hum=2.0, pan=0.0):
    for t, y in W.phrase(notes, 0, lambda s: S.t(bar, s) + S.hum(hum), inst=inst, vel=vel, legato="marked",
                         seed=seed if seed is not None else bar * 7 + 3):
        S.add(trk, y, t, pan=pan)
    for nt in notes:
        S.note(S.t(bar, nt["s"]), trk, nt["m"], S.t(bar, nt["s"] + nt["l"]) - S.t(bar, nt["s"]), vel * nt.get("v", 1))


def mallet(S, bar, notes, trk, inst="bal", vel=0.8, ring=0.14, hum=2.0, accents=(0,), pan=0.0, log=True):
    """sampled balafon / marimba / kalimba line. notes from mel()."""
    for nt in notes:
        t = S.t(bar, nt["s"]) + S.hum(hum)
        d = (S.t(bar, nt["s"] + nt["l"]) - S.t(bar, nt["s"])) * 0.92
        acc = int(nt["s"]) % 16 in accents
        v = vel * nt.get("v", 1.0) * (1.0 if acc else 0.86) * S.vr(0.07)
        S.add(trk, K.sampled(inst, nt["m"], d, min(v, 1.0), ring=ring), t, pan=pan)
        if log:
            S.note(t, trk, nt["m"], d, v)


def kick_d(S, bar, steps=(0, 4, 8, 12), vel=1.0, frame=True, trk="kick"):
    for s in steps:
        t = S.t(bar, s)
        S.add(trk, HI.kick_d(vel * (1.0 if s % 8 == 0 else 0.95), S.rng, skin=0.3), t)
        S.kicks.append(t)
        S.hit(t, trk, "kick")
        if frame:
            S.add("frame", K.play_kit("frame", "lo", 0.75 * vel), t + 0.002)


def kick_t(S, bar, steps=(0, 4, 8, 12), vel=1.0, tail=49.0, trk="kick"):
    """Tetanus long-bloom kick"""
    for s in steps:
        t = S.t(bar, s)
        S.add(trk, TI.kick(vel * (1.0 if s % 8 == 0 else 0.95), S.rng, tail_hz=tail), t)
        S.kicks.append(t)
        S.hit(t, trk, "kick")


def clap(S, bar, steps=(4, 12), vel=1.0, cajon=True, trk="clap"):
    for s in steps:
        t = S.t(bar, s)
        S.add(trk, K.clap(vel * S.vr(0.05)), t)
        if cajon:
            S.add("cajon", K.play_kit("cajon", "slap", 0.85 * vel), t - 0.001)
        S.hit(t, trk, "clap")


def kit(S, bar, trk, kitname, pattern, vel=1.0, hum=2.5, pan=0.0, pitch=0.0):
    """pattern: [(step, layer, v)]"""
    for s, lay, v in pattern:
        t = S.t(bar, s) + S.hum(hum)
        S.add(trk, K.play_kit(kitname, lay, v * vel * S.vr(0.1), pitch=pitch), t, pan=pan)


def shaker(S, bar, vel=0.6, acc=(0.55, 0.75, 1.0, 0.7), steps=range(16), trk="shaker", pan=-0.35):
    for s in steps:
        t = S.t(bar, s) + S.hum(2)
        lay = "down" if s % 2 == 0 else "up"
        S.add(trk, K.play_kit("shaker", lay, vel * acc[s % 4] * S.vr(0.12)), t, pan=pan)


def bounce(S, bar, root, riff, vel=1.0, trk="bass", skip=()):
    for s, l, iv, v, pop in riff:
        if s in skip:
            continue
        t = S.t(bar, s) + S.hum(1.0)
        d = S.t(bar, s + l) - S.t(bar, s)
        S.add(trk, K.bounce_bass([(0, root + iv)], d * 0.9, v * vel, pop=pop), t)
        S.note(t, trk, root + iv, d * 0.9, v * vel)


def bubbles(S, bar, items, vel=0.5, trk="bubble"):
    """items: [(step, midi, size)]"""
    for s, m, size in items:
        t = S.t(bar, s) + S.hum(3)
        S.add(trk, L.bubble(m, vel * S.vr(0.15), S.rng, size=size), t, pan=float(S.rng.uniform(-0.6, 0.6)))
        S.hit(t, trk, "bubble")


def stack(xs):
    """sum mono arrays of different lengths"""
    out = np.zeros(max(len(x) for x in xs))
    for x in xs:
        out[:len(x)] += x
    return out
