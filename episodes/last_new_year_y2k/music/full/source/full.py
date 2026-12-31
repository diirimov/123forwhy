"""Y2K, DANCE BEFORE THE END: the complete 60 s. 135 BPM, C# minor that ends in E major.
Bars 0-7 are the approved V2 score, unchanged (imported). Everything after grows out of its cell: the 3+3+2 bell question,
the hollow answer on beats 3-4, the rubber bass that fires twice after every kick, the clock in the percussion.
  bars  0- 7   3.556  approved groove
  bars  8-13  17.778  the error spreads: lower answer, data sequence, off-beat stabs, tension toms
  bars 14-18  28.444  E major light: sleigh bells, glockenspiel, the cell becomes a tune
  bars 19-22  37.333  build; the crowd counts FIVE 40.000, FOUR, THREE, TWO, ONE every two beats; 0.2 s of nothing
  bars 23-29  44.444  MIDNIGHT: the cell in A-E-B-C#m, trance lead, piano, bells, crowd, fireworks
  bars 30-31  56.889  27 years later: bells and piano over a soft pulse, last chord 58.667"""
from y2k import *
import v2_dance as V
from v2_dance import notes, ring, BOUNCE

NAME = "Y2K_DANCE_BEFORE_THE_END_FULL"
C = Clock(135, bars=32)
V.C = C
GAP = (44.244, C.t(23))
COUNT = [(5, C.t(20, 8)), (4, C.t(21)), (3, C.t(21, 8)), (2, C.t(22)), (1, C.t(22, 8))]
VOICE = dict(V.VOICE, E="B3 E4 G#4 B4", B="B3 D#4 F#4 B4", A2="C#4 E4 A4 E5", Bs="B3 E4 F#4 B4")
ROOT = dict(V.ROOT, E="E2", B="B1", A2="A1", Bs="B1")

CH = {8: "C#m", 9: "C#m", 10: "A", 11: "F#m", 12: "D", 13: "G#", 14: "E", 15: "B", 16: "C#m", 17: "A", 18: "G#",
      19: "F#m", 20: "A", 21: "B", 22: "G#", 23: "A2", 24: "E", 25: "B", 26: "C#m", 27: "A2", 28: "E", 29: "B", 30: "A2", 31: "E"}
BELL = {8: "G#5 C#6 E6", 9: "G#5 C#6 D6", 10: "A5 C#6 D#6", 11: "A5 C#6 F#6", 12: "A5 D6 F#6", 13: "G#5 B#5 F#6",
        14: "G#5 B5 E6", 15: "F#5 B5 D#6", 16: "G#5 C#6 E6", 17: "A5 C#6 E6", 18: "G#5 B#5 D#6",
        19: "A5 C#6 F#6", 20: "A5 C#6 E6", 21: "B5 D#6 F#6", 22: "B#5 D#6 G#6",
        23: "A5 C#6 E6", 24: "G#5 B5 E6", 25: "F#5 B5 D#6", 26: "G#5 C#6 E6", 27: "A5 C#6 E6", 28: "B5 E6 G#6", 29: "B5 D#6 F#6"}
LOW = {  # the answer moves an octave down and starts arguing with itself
    8: "8 1 C#5|10 1 C#5|11 1.5 E5|13 1 D#5|14 1.5 B#4", 9: "8 1 C#5|9 1 C#5|10 1 D5|11 1.5 C#5|13 1 B#4|14 1.5 C#5",
    10: "8 1 A4|10 1 A4|11 1.5 C#5|13 1 D#5|14 1.5 C#5", 11: "8 1 F#4|10 1 F#4|11 1.5 A4|13 1 C#5|14 1 B4|15 1 A4",
    12: "8 1 D5|9 1 D5|10 1 F#5|11 1.5 D5|13 1 C#5|14 1.5 D5", 13: "8 1 D#5|9 1 B#4|10 1 G#4|11 1 B#4|12 1 D#5|13 1 F#5|14 2 G#5"}
TUNE = {14: "0 3 B4|3 3 E5|6 2 G#5|8 3 F#5|11 3 E5|14 2 F#5", 15: "0 3 D#5|3 3 F#5|6 2 B5|8 3 A5|11 3 G#5|14 2 F#5",
        16: "0 3 G#5|3 3 E5|6 2 C#5|8 3 D#5|11 3 E5|14 2 G#5", 17: "0 3 A5|3 3 E5|6 2 C#5|8 3 B4|11 3 C#5|14 2 E5",
        18: "0 3 D#5|3 3 G#5|6 2 B#5|8 3 A5|11 5 G#5"}
SONG = {23: "0 3 E5|3 3 A5|6 2 C#6|8 3 B5|11 3 A5|14 2 B5", 24: "0 3 G#5|3 3 B5|6 2 E6|8 3 D#6|11 3 B5|14 2 G#5",
        25: "0 3 F#5|3 3 B5|6 2 D#6|8 3 C#6|11 3 B5|14 2 F#5", 26: "0 3 G#5|3 3 C#6|6 2 E6|8 2 D#6|10 2 C#6|12 4 G#5",
        27: "0 3 A5|3 3 C#6|6 2 E6|8 3 F#6|11 3 E6|14 2 C#6", 28: "0 3 B5|3 3 E6|6 2 G#6|8 3 F#6|11 3 E6|14 2 B5",
        29: "0 3 F#5|3 3 B5|6 2 D#6|8 2 E6|10 2 F#6|12 4 D#6"}
END = {30: "0 3 C#6|3 3 B5|6 2 A5|8 3 E5|11 3 A5|14 2 C#6", 31: "0 3 B5|3 3 E6|6 10 G#6"}


@functools.lru_cache(None)
def flac(k):
    return sf.read(f"{SAMPLES}/{k}.flac", always_2d=True)[0]


def boom(seed, far=1.):
    """a distant firework: a round thump and a short dry crackle, both soft"""
    r = rng("fw", seed)
    t = tt(1.3)
    y = 1.0 * np.sin(TAU * np.cumsum(52 + 40 * np.exp(-t / .03)) / SR) * np.exp(-t / .16)
    y += .8 * unit(lp(r.standard_normal(len(t)), 260, 2)) * np.exp(-t / .22)
    c = np.zeros(len(t))
    for q in r.exponential(.16, 90) + .10:
        i = int(q * SR)
        if i < len(c) - 400:
            c[i:i + 400] += r.uniform(.2, 1) * r.standard_normal(400) * np.exp(-np.arange(400) / 70)
    return ends(unit(y) + .30 * unit(bp(c, 1800, 6500)), .002, .15)


def drums(S, T, bar, full=1., hats=1., claps=True, kicks=(0, 1, 2, 3), soft=False):
    for b in kicks:
        S.kick(kick(49, 230, .095, .65, 2.8), T(4 * b), full)
    for b in range(4):
        S.add("openhat", hat(b % 3, True), T(4 * b + 2), hats, p=-.2)
        S.add("tamb", tamb(b % 2), T(4 * b + 2), hats, p=.45)
    if claps:
        for b in (4, 12):
            S.add("clap", clap(bar * 2 + b // 8, .8), T(b), full, ev="clap")
            S.add("clap", snare(b // 4, 4), T(b), .45 * full)
    for k in range(16):
        S.add("hat", hat(k % 7), T(k), (.3, .5, .25, .85)[k % 4] * hats, p=.3)
        S.add("clock", tick(bool(k % 2)), T(k), (.35, .8, .25, 1.)[k % 4], p=-.45 if k % 2 else .45, ev="tick")


def bass(S, T, root, pat=BOUNCE, g=1.):
    for s, ln, off in pat:
        S.add("bass", bass_elastic(root + off, C.step * ln, g * (1. if s in (2, 6, 10) else .85)), T(s), ev="bass", midi=root + off, dur=C.step * ln)


def harmony(S, T, chord, bar, cut=1., arp=2400, up=0):
    tones = [chord[0] + 12, chord[1] + 12, chord[2] + 12, chord[1] + 12]
    for k in range(16):
        S.add("arp", pluck(tones[k % 4] + up + (12 if k % 8 == 6 else 0), C.step * .6, (1., .55, .75, .55)[k % 4], 300, arp, .045, .3), T(k), p=.6 if k % 2 else -.6)
    S.add("pad", pad(chord, C.bar * .98, cut=2400 * cut, a=.01, rel=.05, seed=bar), T(0))
    for j, m in enumerate(chord[1:]):
        S.add("saws", supersaw(m, C.bar * .97, 1., 3200 * cut, a=.01, dec=.5, sus=.8, seed=j), T(0), .5)


def question(S, T, b, body=True, high=False):
    for s, m in zip((0, 3, 6), ns(BELL[b])):
        ring(S, "bell", m, T(s), 1. if s else .95, 1.0 if s == 6 else .6, ev="bell")
        if high:
            S.add("bell", glock(m + 12, .35, .3), T(s), p=-.5)
        if body:
            S.add("bell_body", pluck(m - 12, C.step * 2, .8, 500, 3000, .08), T(s))


def lead(S, T, line, cut, g=1., ev="lead", tops=True):
    for s, ln, m in notes(line):
        d = ln * C.step * .92
        S.add("lead", supersaw(m, d, g, cut, dec=.22, sus=.72, det=.15, seed=int(s)), T(s), ev=ev, midi=m, dur=d)
        S.add("lead_low", square_lead(m - 12, d, .9, 2600), T(s))
        if tops:
            S.add("sing_bell", glock(m + 12, .6, .8), T(s), p=.3)
            S.add("sing_bell", bell(m, min(d + .3, 1.), .5, .35), T(s), p=-.3)


def fill(S, T, top="G#2", g=1.):
    for k, s in enumerate((13, 13.5, 14, 14.5, 15, 15.5)):
        S.add("roll", tom(nn(top) + 2 * k, .11), T(s), g * (.35 + .11 * k), p=-.5 + .2 * k)


def make():
    c8 = C.bars
    C.bars = 8
    S = V.make()          # the approved score, bars 0-7 and the opening
    C.bars = c8
    for b in range(8, 32):
        T = functools.partial(C.t, b)
        ch, root = ns(VOICE[CH[b]]), nn(ROOT[CH[b]])
        if b < 14:
            # ------------------------------------------------ the error spreads
            if b in (8, 11):
                S.add("crash", crash(), T(0), p=.25)
            drums(S, T, b)
            for k, (s, m) in enumerate(((3, "C#3"), (7, "G#2"), (9, "C#3"), (11, "E3"), (15, "C#3"))):
                S.add("roll", tom(nn(m), .14), T(s), .5 + .08 * k, p=.4 - .2 * k)
            if b in (9, 11, 13):
                fill(S, T)
            bass(S, T, root)
            question(S, T, b, high=b % 2)
            for s, ln, m in notes(LOW[b]):
                d = ln * C.step * .86
                S.add("answer", square_lead(m, d, 1., 3300), T(s), ev="answer", midi=m, dur=d)
                S.add("answer_top", supersaw(m + 12, d, .9, 4500, dec=.07, sus=.45, det=.11, seed=int(s)), T(s))
                S.add("dark", square_lead(m - 12, d, 1., 1700), T(s))
            for s in (2, 5, 7, 10, 13):          # short minor stabs between the kicks: the machine room
                for j, m in enumerate(ch[1:]):
                    S.add("stab", pluck(m, C.step * .9, 1., 420, 2600, .06, .25), T(s), p=(-.5, 0, .5)[j])
            seq = (0, 12, 7, 12, 1 if b in (9, 13) else 0, 12, 7, 3)
            for k in range(16):          # data: a dotted computer sequence, quiet, moving across the stereo field
                if k % 8 in (0, 2, 3, 5, 6):
                    S.add("data", beep(root + 48 + seq[k % 8], .045), T(k), (1., .7, .8, .6)[k % 4], p=np.sin(k * .8 + b) * .8, ev="data")
            harmony(S, T, ch, b, .8 + .07 * (b - 8), 1600 + 320 * (b - 8))
            if b % 2:
                S.add("crowd", shout((b // 2) % 2), T(12) - .045, ev="crowd")
        elif b < 19:
            # ------------------------------------------------ light in the middle: bells, sleighs, the tune
            if b in (14, 16):
                S.add("crash", crash(), T(0), p=.25)
            drums(S, T, b)
            for k in range(8):
                S.add("sleigh", sleigh(k), T(2 * k), (1., .55, .85, .55)[k % 4], p=.25, ev="sleigh")
            for k, (s, m) in enumerate(((7, "G#2"), (9, "B2"), (15, "E3"))):
                S.add("roll", tom(nn(m), .14), T(s), .55 + .1 * k, p=.3 - .3 * k)
            bass(S, T, root)
            question(S, T, b, high=True)
            lead(S, T, TUNE[b], 3600 + 350 * (b - 14), .9)
            harmony(S, T, ch, b, 1.15, 3000)
            if b in (15, 17, 18):
                fill(S, T, "B2")
            if b in (15, 17):
                S.add("crowd", shout((b // 2) % 2), T(12) - .045, ev="crowd")
        elif b < 23:
            # ------------------------------------------------ the last minute
            j = b - 19
            if b == 19:
                S.add("crash", crash(), T(0), .8, p=.25)
            drums(S, T, b, hats=1. - .1 * j, claps=b < 21, kicks=(0, 1, 2, 3) if b < 22 else (0, 1, 2))
            question(S, T, b, high=j > 1)
            bass(S, T, root if b < 21 else nn("B1") if b == 21 else nn("G#1"), BOUNCE if b < 22 else BOUNCE[:6])
            harmony(S, T, ch, b, .7 + .25 * j, 1500 + 900 * j)
            for k in range(8):
                S.add("sleigh", sleigh(k), T(2 * k), (.7, .4, .6, .4)[k % 4], p=.25, ev="sleigh")
            if b < 20:
                for s, ln, m in notes("8 1 F#4|10 1 F#4|11 1.5 A4|13 1 C#5|14 1.5 E5"):
                    S.add("answer", square_lead(m, ln * C.step * .86, 1., 3300), T(s), ev="answer", midi=m, dur=ln * C.step)
            if b == 21:          # snares: quarters, eighths, sixteenths
                for s in range(0, 16, 2):
                    S.add("build", snare(s, 4), T(s), .40 + .02 * s, ev="snare")
            if b == 22:
                for s in range(0, 14):
                    S.add("build", snare(s, 4), T(s), .5 + .035 * s, ev="snare")
        elif b < 30:
            # ------------------------------------------------ midnight
            j = b - 23
            if j % 2 == 0:
                S.add("crash", crash(), T(0), p=.25 if j % 4 else -.25)
            drums(S, T, b, 1.06, 1.1)
            for k in range(16):
                S.add("sleigh", sleigh(k), T(k), (1., .35, .75, .4)[k % 4], p=.25 if k % 2 else -.25, ev="sleigh")
            for k, (s, m) in enumerate(((7, "G#2"), (9, "B2"), (15, "E3"))):
                S.add("roll", tom(nn(m), .14), T(s), .55 + .1 * k, p=.3 - .3 * k)
            if b in (24, 26, 29):
                fill(S, T, "B2")
            bass(S, T, root, g=1.04)
            question(S, T, b, high=True)
            lead(S, T, SONG[b], 6800)
            for s in (0, 3, 6, 10, 12, 14):          # bright rhythmic chords, saws and a real grand
                for q, m in enumerate(ch):
                    S.add("trance", supersaw(m + 12, C.step * 1.5, .9, 5200, dec=.09, sus=.5, seed=q), T(s), .5)
                for m in ch:
                    S.add("piano", piano(m + 12, C.step * 1.8, .9, 3, bright=.25), T(s), .6)
            harmony(S, T, ch, b, 1.4, 4200)
            if j % 2:
                S.add("crowd", shout((b // 2) % 2), T(12) - .045, ev="crowd")
        else:
            # ------------------------------------------------ twenty-seven years later
            k4 = (0, 1, 2, 3) if b == 30 else (0,)
            for q in k4:
                S.kick(kick(49, 200, .10, .35, 2.4), T(4 * q), .86 if b == 30 else .95)
            for k in range(16 if b == 30 else 12):
                S.add("clock", tick(bool(k % 2)), T(k), (.35, .8, .25, 1.)[k % 4] * (1 if b == 30 else .8), p=-.45 if k % 2 else .45, ev="tick")
                if b == 30 and k % 2 == 0:
                    S.add("sleigh", sleigh(k // 2), T(k), (.8, .45)[k // 2 % 2], p=.25, ev="sleigh")
            if b == 30:
                for q in (4, 12):
                    S.add("clap", clap(q, .8), T(q), .6, ev="clap")
                bass(S, T, root, g=.86)
                harmony(S, T, ch, b, .8, 2200)
            else:
                S.add("bass", bass_elastic(root, .5, .8), T(0))
                S.add("pad", pad(ns("E3 B3 E4 G#4 B4"), 1.15, cut=2000, a=.01, rel=.3, seed=9), T(0), 1.2)
                S.add("crash", crash(), T(0), .45, p=.25)
                for k in range(3):          # the pulse stays, softly
                    S.add("roll", tom(nn("E2"), .16), T(4 * k + 4), .5 - .1 * k)
            for s, ln, m in notes(END[b]):
                d = min(ln * C.step, 1.3)
                S.add("sing_bell", glock(m + 12, 1., 1.1), T(s), p=.25)
                ring(S, "bell", m, T(s), 1., min(1.4, d + .5), ev="bell")
                S.add("piano", piano(m, d + .25, 1., 2), T(s), 1.5)
                S.add("piano", piano(m - 12, d + .25, .8, 2), T(s), 1.1)
            for m in ch:
                S.add("piano", piano(m, 1.6 if b == 30 else 1.3, .7, 2), T(0), .9)
    # ---------------------------------------------------- the opening of each door
    S.add("rise", riser(3 * C.beat, "a"), C.t(14) - 3 * C.beat, .55)
    S.add("rise", riser(7 * C.beat - (C.t(23) - GAP[0]), "b"), C.t(23) - 7 * C.beat, 1.)
    S.add("impact", impact(46.), C.t(8), .7, ev="impact")
    S.add("impact", impact(44.), C.t(23), 1.25, ev="impact")
    for num, t in COUNT:          # .10 s in the sample is the common onset
        S.add("count", flac(f"count_{num}"), t - .10, ev="count")
        S.add("strike", tom(nn("E2"), .3), t, 1.)
        S.add("strike", bell(nn("E5") + 12 * (num < 3), 1.0, .7, .5), t)
        S.add("strike", glock(nn("B5"), .9, .8), t)
    S.add("cheer", flac("cheer"), C.t(23) - .02, ev="cheer")
    S.add("cheer", flac("cheer")[int(.35 * SR):int(2.2 * SR)] * np.linspace(1, 0, int(2.2 * SR) - int(.35 * SR))[:, None] ** 1.5, C.t(26) + 0 * C.beat, .45)
    for k, (bar, s, g, p) in enumerate(((23, 0, 1., 0), (23, 6, .6, -.6), (23, 10, .7, .6), (24, 0, .9, -.2), (24, 8, .6, .5), (25, 4, .5, -.5), (28, 0, .7, .4), (28, 6, .5, -.5), (28, 12, .6, .2),
                                        (29, 4, .5, .6), (29, 12, .5, -.3), (30, 0, .8, 0), (30, 8, .5, -.5), (31, 0, .8, .2))):
        S.add("fire", boom(k), C.t(bar, s), g, p=p, ev="firework")
    # the video store's little joke: the till rings on the beat, a wooden double take after it
    till = C.t(26, 12)
    S.add("till", glock(nn("E7"), .7, 1.), till, ev="till")
    S.add("till", glock(nn("B6"), .7, .8), till + .5 * C.step)
    for k, m in enumerate(("B4", "G#4", "E4")):
        S.add("till", tom(nn(m), .10), till + (4 + 2 * k) * C.step, .55)
    return S


SPEC = dict(V.SPEC,
            dark=dict(l=-21.5, hp=90, dip=.35, hall=-20), stab=dict(l=-22.5, hp=250, dip=.3, hall=-14, echo=-16),
            data=dict(l=-28.5, hp=700, echo=-12), sleigh=dict(l=-27, hp=2500, hall=-18),
            lead=dict(l=-16.6, hp=300, dip=.22, wide=1, hall=-12, echo=-15), lead_low=dict(l=-18.6, hp=170, dip=.25, hall=-17),
            sing_bell=dict(l=-21.5, hp=500, dip=.1, hall=-9, echo=-14), trance=dict(l=-21.2, hp=350, dip=.65, wide=2, hall=-13),
            piano=dict(l=-20.5, hp=200, dip=.3, hall=-12), build=dict(l=-19.5, hp=200, hall=-13), rise=dict(l=-23.5, hall=-12),
            count=dict(l=-8.0, hp=170), strike=dict(l=-19, hp=60, hall=-9), cheer=dict(l=-21.5, hp=300, dip=.25), fire=dict(l=-21, hp=45, hall=-9),
            till=dict(l=-19, hp=300, hall=-12))
