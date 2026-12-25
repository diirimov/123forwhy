"""The royal choir of the drop. The same recorded singers as the "Aaah" on the word 'king' (epic-choir, made from VocalSet: 3 to 10 real people in every note), now singing written lines instead of one chord.
A line is sung on one breath: each note is its own recording, entered a little late (no new attack) and joined to the note before it by a short slide of the voice; the breath before a new phrase is written in the score."""
import numpy as np
from scrof2 import *
import samp as S
from vowel import open_, closed, hz
from studio import pump, verb, punch, duck
# where a recording is entered (seconds): a new breath near its beginning, a tied note where the pitch is steady; two takes need more: the high tenor wobbles until .5 s, the soprano D scoops until .3 s
ENTER = lambda part, m, tied: .55 if part == "T" and m >= 65 else .50 if tied else .30 if part == "S" and 73 <= m <= 75 else .10
PART = dict(S=("roys", 60, 81), A=("roya", 57, 77), T=("royt", 48, 67), B=("royb", 45, 65))                              # recordings, lowest and highest note


def sung(tx, t_of, d_of):
    """'st len note vel [flags]' -> [(t, dur, midi, vel, flags)]"""
    return [(t_of(st), d_of(st, l), m, v, fl) for st, l, m, v, fl in line(tx)]


JOIN, EARLY = .06, .015                                    # one note passes into the next in JOIN seconds, EARLY seconds before the step: the new note is there on the beat
SLIDE, GLIDE = 2., .055                                               # the voice slides at most a whole tone into a note: a longer slide of a recording drags its vowel down with it ("mmm-aah")


def takes(part, dyn, m):
    """the two recordings for a note, one per group of the section: the nearest ones, but never the same one twice (9 ms apart they cancel each other and sound hollow), and those the singers closed towards 'oh' only if nothing else is near"""
    bk = f"{PART[part][0]}_{dyn}"; shut = closed(part, dyn); return sorted((z[0] for z in S.bank(bk)), key=lambda q: abs(q - m) + 1.5 * (int(round(q)) in shut))[:2]


def voice_line(part, seg, dyn="mf", group=0, late=0., swell=.18, rel=.16):
    """one group of a section on one legato line -> [(wave, t)]. flags: 'n' = a new breath, a clear attack; 'a' = accent; 'd' = the note dies away.
    Tied notes pass into each other at equal power, centred on the step; every note is held at the singers' own open 'ah' (vowel.py)"""
    bk = f"{PART[part][0]}_{dyn}"; out = []; X = JOIN / 2
    for i, (t, d, m, v, fl) in enumerate(seg):
        pr = seg[i - 1] if i else None; tied = pr is not None and "n" not in fl and t - pr[0] - pr[1] < .03; nx = seg[i + 1] if i + 1 < len(seg) else None; on = nx is not None and "n" not in nx[4] and nx[0] - t - d < .03
        lead = X + EARLY if tied else 0.; D = lead + d + (X - EARLY if on else rel); frm = m + float(np.clip(pr[2] - m, -SLIDE, SLIDE)) if tied else None
        y = play(bk, m, D, 1., i, .005, None, ENTER(part, m, tied), 0., zone=takes(part, dyn, m)[group] - m, tilt=False, frm=frm, glide=GLIDE) * 7; n = len(y); w = np.arange(n) / SR
        q = np.clip(w / GLIDE, 0, 1); y = open_(y, part, m, hz(m + (0. if frm is None else frm - m) * (1 - q * q * (3 - 2 * q))))
        w = w - lead; u = np.clip(w / max(d, .05), 0, 1); e = 1 - swell + swell * np.sin(np.pi * np.clip(u * .85 + .1, 0, 1))                                          # every note opens and closes a little
        if "a" in fl: e = e * (1 + .35 * np.exp(-np.maximum(w, 0) / .09))
        elif tied: e = e * (1 + .14 * np.exp(-np.maximum(w, 0) / .07))                                                    # a light push on every new note of the hook: the rhythm
        if "d" in fl: e = e * (1 - .55 * u ** 1.5)
        e = e * (np.sin(np.pi / 2 * np.clip((w + X + EARLY) / JOIN, 0, 1)) if tied else np.clip(w / .014, 0, 1) ** .7) * (np.cos(np.pi / 2 * np.clip((w - d + X + EARLY) / JOIN, 0, 1)) if on else np.cos(np.pi / 2 * np.clip((w - d) / rel, 0, 1)) ** 2)
        out.append((y * e * v, t + late - (lead if tied else .012)))
    return out


def sing_part(D, bus, part, bars, g=1., p=0., twin=.8, dyn=("mf", "mf"), **k):
    """one part of the score, sung by two groups of the section left and right of its place (the second group: other recordings, a few ms later). dyn = the strength each group sings at.
    Sopranos and altos sing mf: in the forte takes their vibrato is so wide that the pitch falls apart (voices 60 to 80 cents from each other); mf is in tune within 8 cents. Tenors may sing f, as on 'king'"""
    seg = []
    for b in sorted(bars): seg += sung(bars[b], lambda st: D.t(b, st), lambda st, l: D.d(b, st, l))
    lo, hi = PART[part][1:]; assert all(lo <= z[2] <= hi for z in seg), (part, [z[2] for z in seg if not lo <= z[2] <= hi])
    for j, l, q, h in ((0, .000, -1, 1.), (1, .009, 1, twin)):
        for y, t in voice_line(part, seg, dyn[j], j, l, **k): D.add(bus, y, t, g * h, float(np.clip(p + .42 * q, -1, 1)))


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
