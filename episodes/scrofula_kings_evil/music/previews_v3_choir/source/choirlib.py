"""The royal choir of the drop. The same recorded singers as the "Aaah" on the word 'king' (epic-choir, made from VocalSet: 3 to 10 real people in every note), now singing written lines instead of one chord.
A line is sung on one breath: each note is its own recording, entered a little late (no new attack) and joined to the note before it by a short slide of the voice; the breath before a new phrase is written in the score."""
import numpy as np
from scrof2 import *
import samp as S
from studio import pump, verb, punch, duck
# where a recording is entered (seconds): a new breath near its beginning, a tied note where the pitch is steady; two takes need more: the high tenor wobbles until .5 s, the soprano D scoops until .3 s
ENTER = lambda part, m, tied: .55 if part == "T" and m >= 65 else .50 if tied else .30 if part == "S" and 73 <= m <= 75 else .10
PART = dict(S=("roys", 60, 81), A=("roya", 57, 77), T=("royt", 48, 67), B=("royb", 45, 65))                              # recordings, lowest and highest note


def sung(tx, t_of, d_of):
    """'st len note vel [flags]' -> [(t, dur, midi, vel, flags)]"""
    return [(t_of(st), d_of(st, l), m, v, fl) for st, l, m, v, fl in line(tx)]


def voice_line(part, seg, dyn="f", glide=.055, vib=.0, late=0., zone=0., swell=.18, rel=.16):
    """one section of the choir on one legato line -> [(wave, t)]. flags: 'n' = a new breath, a clear attack; 'a' = accent; 'd' = the note dies away"""
    bk = f"{PART[part][0]}_{dyn}"; out = []
    for i, (t, d, m, v, fl) in enumerate(seg):
        pr = seg[i - 1] if i else None; tied = pr is not None and "n" not in fl and t - pr[0] - pr[1] < .03; nx = seg[i + 1] if i + 1 < len(seg) else None; on = nx is not None and "n" not in nx[4] and nx[0] - t - d < .03
        D = d + (.05 if on else 0.); frm = pr[2] if tied and abs(pr[2] - m) <= 7 else None
        y = play(bk, m, D, 1., i, .10 if on else rel, None, ENTER(part, m, tied), .045 if tied else .014, zone=zone, tilt=False, frm=frm, glide=glide) * 7; n = len(y); w = np.arange(n) / SR; u = np.clip(w / max(d, .05), 0, 1)
        e = 1 - swell + swell * np.sin(np.pi * np.clip(u * .85 + .1, 0, 1))                                          # every note opens and closes a little
        if "a" in fl: e = e * (1 + .35 * np.exp(-w / .09))
        if "d" in fl: e = e * (1 - .55 * u ** 1.5)
        out.append((y * e * v, t + late - (.012 if not tied else .020)))
    return out


def sing_part(D, bus, part, bars, g=1., p=0., twin=.8, dyn=("mf", "mf"), **k):
    """one part of the score, sung by two groups of the section left and right of its place (the second group: other recordings, a few ms later). dyn = the strength each group sings at.
    Sopranos and altos sing mf: in the forte takes their vibrato is so wide that the pitch falls apart (voices 60 to 80 cents from each other); mf is in tune within 8 cents. Tenors may sing f, as on 'king'"""
    seg = []
    for b in sorted(bars): seg += sung(bars[b], lambda st: D.t(b, st), lambda st, l: D.d(b, st, l))
    lo, hi = PART[part][1:]; assert all(lo <= z[2] <= hi for z in seg), (part, [z[2] for z in seg if not lo <= z[2] <= hi])
    for z, l, q, h, dy in ((0., .000, -1, 1., dyn[0]), (2.1, .009, 1, twin, dyn[1])):
        for y, t in voice_line(part, seg, dy, zone=z, late=l, **k): D.add(bus, y, t, g * h, float(np.clip(p + .42 * q, -1, 1)))


def cathedral(D, y, wet=.34, t60=2.0, pre=.028):
    """stone, but it dances: a short dense room for width and one longer hall, both pushed down by the kick so that the tail never covers the floor. stereo"""
    g = pump(len(y), D.kicks, .55, .03, .20, 1.3)[:, None]; hall = verb(y, t60, pre, .8, 21, None, 320, 6500); near = verb(y, .5, .006, 1., 8, .32, 250, 8000); return (hall * wet + near * .20) * g


def desk(D, x, lufs, hold=.03, depth=.38, rel=.17, eq=(), wide=2., wet=.34, t60=2.0, a=0, z=None, tune=None, yield_=3.):
    """the choir's channel: no rumble, a clear 'ah' (1 kHz and 3 kHz), side-chained to the kick, wide sides, its own cathedral. It steps back by up to `yield_` dB while the tune is playing and opens in the holes of the tune. The loudness is set on the dry sound inside the drop"""
    from dsp import filt
    y = hp(x, 170, 2)
    for e in eq: y = filt(y, *e)
    y = level_on(y, lufs, a, z)
    if tune is not None: k = min(len(y), len(tune)); q = np.zeros((len(y), 2)); q[:k] = tune[:k]; y = y * duck(hp(q, 400), yield_)
    m = y.mean(1); s = (y[:, 0] - y[:, 1]) / 2; s = hp(s, 200) * db(wide); y = np.stack([m + s, m - s], 1); space = cathedral(D, y, wet, t60); return y * pump(len(y), D.kicks, depth, hold, rel, 1.4)[:, None] + space


def level_on(y, target, a, z):
    import pyloudnorm as pyln
    return y * db(target - pyln.Meter(SR).integrated_loudness(y[a:z]))
