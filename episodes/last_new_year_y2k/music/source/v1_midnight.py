"""VERSION 1, MIDNIGHT 1999: late-90s Eurodance, 134 BPM, D major.
Identity: a bouncing off-beat bass, syncopated piano stabs, a plucked hook that repeats its first note and leaps
up a fourth; the borrowed G minor in bar 4 is the one moment of doubt."""
from y2k import *

NAME, VER = "Y2K_V1_MIDNIGHT_1999", "v1"
C = Clock(134)

CHORDS = ["D", "F#m", "G", "Gm", "D", "Bm", "Em", "A"]
VOICE = dict(D="D4 F#4 A4 D5", **{"F#m": "C#4 F#4 A4 C#5"}, G="D4 G4 B4 D5", Gm="D4 G4 A#4 D5", Bm="D4 F#4 B4 D5", Em="E4 G4 B4 E5", A="C#4 E4 A4 E5")
ROOT = dict(D="D2", **{"F#m": "F#2"}, G="G2", Gm="G2", Bm="B1", Em="E2", A="A1")

# hook: (step, length, note)
HOOK = [
    "0 2 A4|2 2 A4|4 3 D5|7 3 C#5|10 2 A4|12 4 F#4",
    "0 2 A4|2 2 A4|4 3 C#5|7 3 B4|10 2 A4|12 2 F#4|14 2 A4",
    "0 2 B4|2 2 B4|4 3 E5|7 3 D5|10 2 B4|12 4 G4",
    "0 3 D5|3 3 A#4|6 4 G4|10 2 A4|12 4 A#4",
    "0 2 A4|2 2 A4|4 3 D5|7 3 C#5|10 2 A4|12 4 F#5",
    "0 2 B4|2 2 B4|4 3 F#5|7 3 E5|10 2 D5|12 4 B4",
    "0 2 G4|2 2 G4|4 3 E5|7 3 D5|10 2 B4|12 4 G4",
    "0 3 A4|3 3 C#5|6 3 E5|9 3 C#5|12 4 E4",
]


def notes(s):
    return [(float(a), float(b), nn(c)) for a, b, c in (x.split() for x in s.split("|"))]


def intro(S):
    t = lambda beat: beat * C.beat
    # D (bar -2) then A sus (bar -1): warm filtered pad, sleigh bells, soft piano, the hook teased on the glockenspiel
    for b, (ch, root) in enumerate((("D4 F#4 A4 E5", "D2"), ("D4 E4 A4 E5", "A1"))):
        t0 = t(4 * b)
        S.add("i_pad", pad(ns(ch), 4 * C.beat, cut=1100 + 700 * b, a=.02 if b == 0 else .1, seed=b), t0)
        for beat in range(4):
            for j, m in enumerate(ns(ch)[:3]):
                S.add("i_piano", piano(m, C.beat * .8, .9, 3), t0 + t(beat) + j * .004, p=(j - 1) * .3)
            S.add("i_bass", bass_off(nn(root), C.beat * .34, .6), t0 + t(beat + .5))
        for k in range(8):
            S.add("i_sleigh", sleigh(k % 3), t0 + t(k / 2), .55 if k % 2 == 0 else 1., p=.45 - .9 * (k % 2))
    S.add("i_kick", lp(kick(55, 120, .09, .1, 1.6), 260), 0.)
    for beat in (2, 4, 6):
        S.add("i_kick", lp(kick(55, 120, .09, .1, 1.6), 260), t(beat))
    for step, m in ((0, "A5"), (2, "A5"), (4, "D6"), (16, "A5"), (18, "A5"), (20, "E6")):
        S.add("i_glock", glock(nn(m), .7), step * C.step + .001, p=.25)
    # the last beat: snare pickup and a short swell, running straight into the drop
    for k, st_ in enumerate((12, 13, 14, 14.5, 15, 15.5)):
        S.add("i_fill", snare(k, 4), C.drop - 4 * C.beat + 3 * 4 * C.step + (st_ - 12) * C.step, .45 + .11 * k)
    S.add("i_rise", riser(2 * C.beat, "v1"), C.drop - 2 * C.beat)


def make():
    S = Song(C)
    intro(S)
    S.add("impact", impact(49.), C.drop, ev="impact")
    for bar in range(C.bars):
        i = bar % 8
        ch = CHORDS[i]
        T = lambda s: C.t(bar, s)
        root = nn(ROOT[ch])
        chord = ns(VOICE[ch])
        if bar % 4 == 0:
            S.add("crash", crash(), T(0), p=-.2)
        # drums
        for b in range(4):
            S.kick(kick(52, 205, .10, .5, 2.4), T(4 * b))
            S.add("openhat", hat(b % 3, True), T(4 * b + 2), p=.2)
        if bar >= 4:
            for k in (2, 6, 10, 14, 15):
                S.add("tamb", tamb(k % 2), T(k), .6 if k == 15 else 1., p=-.5)
        for b in (4, 12):
            S.add("clap", clap(bar * 2 + b // 8), T(b), ev="clap")
            S.add("clap", snare(b // 4, 3), T(b), .28)
        for k in range(16):
            if k % 4 != 2:
                S.add("hat", hat(k % 7), T(k), (.55, .32, .0, .75)[k % 4], p=-.35)
        for k in range(8):
            S.add("sleigh", sleigh(k % 3), T(2 * k), 1. if k % 2 else .6, p=.55 if k % 4 < 2 else -.55, ev="sleigh")
        S.add("sleigh", sleigh(2), T(15), .45, p=.4)
        if i in (3, 7):          # fill
            for k, s in enumerate((13, 14, 15)):
                S.add("fill", snare(k, 4), T(s), .5 + .22 * k)
        # bouncing off-beat bass with octave pops
        for k, s in enumerate((2, 6, 10, 14)):
            m = root + (12 if k == 3 or (i % 2 and k == 1) else 0)
            S.add("bass", bass_off(m, C.step * 1.6), T(s), ev="bass", midi=m, dur=C.step * 1.6)
        if i in (1, 3, 5, 7):
            m = root + 7
            S.add("bass", bass_off(m, C.step * .8, .8), T(15), ev="bass", midi=m, dur=C.step * .8)
        # 90s piano stabs
        for s, ln, v in ((0, 2, 1.), (3, 1.5, .8), (6, 2.5, .95), (10, 1.5, .8), (13, 1.5, .7)):
            for j, m in enumerate(chord):
                S.add("piano", piano(m, ln * C.step, v, 4 if v > .9 else 3, bright=.5), T(s) + j * .002, p=(j - 1.5) * .25, ev="stab" if j == 0 else None, midi=m, dur=ln * C.step)
        # wide supersaw chords, pumping under the kick
        for j, m in enumerate(chord[1:]):
            S.add("saws", supersaw(m, C.bar * .97, 1., 4300, a=.02, dec=.5, sus=.8, seed=j), T(0), .5)
        # the hook
        for s, ln, m in notes(HOOK[i]):
            d = ln * C.step * .9
            S.add("lead", pluck(m, d, 1., 700, 5200, .09, .2), T(s), ev="hook", midi=m, dur=d)
            S.add("lead_saw", supersaw(m, d, 1., 5600, dec=.09, sus=.5, det=.13, seed=int(s)), T(s))
            S.add("lead_low", pluck(m - 12, d, .8, 300, 2400, .07), T(s))
        # voices: a quiet soprano 'ah' on the top of the chord, two bars at a time
        if bar % 2 == 0:
            top = chord[-1]
            while top > 79:
                top -= 12
            S.add("voices", aah(top, 2 * C.bar - .15, 1., "mf", att=.25, rel=.3), T(0), p=-.3)
            S.add("voices", aah(chord[1] + (12 if chord[1] < 62 else 0), 2 * C.bar - .15, .8, "mf", att=.3, rel=.3), T(0) + .012, p=.35)
    return S


SPEC = dict(
    i_pad=dict(l=-23, hp=180, wide=2, hall=-12), i_piano=dict(l=-23, hp=170, hall=-12), i_bass=dict(l=-25, hp=40),
    i_sleigh=dict(l=-26, hp=2500, hall=-14), i_kick=dict(l=-23), i_glock=dict(l=-27, hall=-9, echo=-10),
    i_fill=dict(l=-19, hall=-14), i_rise=dict(l=-24, hall=-12),
    impact=dict(l=-19), crash=dict(l=-23, hall=-14),
    kick=dict(l=-11.9, hp=30), clap=dict(l=-18, hp=250, hall=-13), hat=dict(l=-29, hp=5000), openhat=dict(l=-25, hp=4500),
    tamb=dict(l=-28, hp=3500), sleigh=dict(l=-33, hp=2500, hall=-18), fill=dict(l=-19, hall=-14),
    bass=dict(l=-13.1, hp=38, dip=.45, eq=(("peak", 900, 1.0, 1.5),)),
    piano=dict(l=-19.5, hp=180, dip=.25, hall=-15, eq=(("peak", 2800, .9, 1.5),)),
    saws=dict(l=-19.8, hp=300, lp=7500, dip=.6, wide=3, hall=-12),
    lead=dict(l=-16.8, hp=350, dip=.12, hall=-14, echo=-15), lead_saw=dict(l=-17, hp=300, lp=8000, dip=.3, wide=2, hall=-12),
    lead_low=dict(l=-21, hp=180, dip=.3), voices=dict(l=-25, hp=350, dip=.3, hall=-8),
)
