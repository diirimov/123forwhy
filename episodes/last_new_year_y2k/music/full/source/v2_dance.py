"""VERSION 2 (priority), DANCE BEFORE THE END: dark Eurodance / Y2K electronic, 135 BPM, C# minor.
Signature in every bar: a three-note BELL question on beats 1-2, a low hollow SYNTH answer on beats 3-4, over a
syncopated RUBBER BASS that fires twice after every kick. A clock runs inside the percussion."""
from y2k import *

NAME, VER = "Y2K_V2_DANCE_BEFORE_THE_END", "v2"
C = Clock(135)

CHORDS = ["C#m", "A", "F#m", "G#", "C#m", "A", "D", "G#"]
VOICE = {"C#m": "C#4 E4 G#4 C#5", "A": "C#4 E4 A4 C#5", "F#m": "C#4 F#4 A4 C#5", "G#": "B#3 D#4 G#4 B#4", "D": "D4 F#4 A4 D5"}
ROOT = {"C#m": "C#2", "A": "A1", "F#m": "F#2", "G#": "G#1", "D": "D2"}

# the bell question: steps 0, 3, 6 (3+3+2)
BELL = ["G#5 C#6 E6", "G#5 C#6 D#6", "A5 C#6 F#6", "G#5 B#5 D#6", "G#5 C#6 E6", "G#5 C#6 D#6", "A5 D6 F#6", "G#5 B#5 D#6"]
# the electronic answer: (step, length, note)
ANSWER = [
    "8 1 C#5|10 1 C#5|11 1.5 E5|13 1 D#5|14 1.5 B#4",
    "8 1 A4|10 1 A4|11 1.5 C#5|13 1 B4|14 1.5 A4",
    "8 1 F#4|10 1 F#4|11 1.5 A4|13 1 C#5|14 1.5 B4",
    "8 1 G#4|10 1 G#4|11 1 B#4|12 1 D#5|13 1 F#5|14 2 G#5",
    "8 1 C#5|10 1 C#5|11 1.5 E5|13 1 D#5|14 1.5 B#4",
    "8 1 A4|10 1 A4|11 1.5 C#5|13 1 E5|14 1.5 C#5",
    "8 1 D5|10 1 D5|11 1.5 F#5|13 1 E5|14 1.5 D5",
    "8 1 D#5|9 1 B#4|10 1 G#4|11 1 B#4|12 1 D#5|13 1 F#5|14 2 G#5",
]
BOUNCE = [(2, 1.3, 0), (3, .8, 0), (6, 1.3, 0), (7, .8, 12), (10, 1.3, 0), (11, .8, 0), (14, .9, 12), (15, .8, 7)]


def notes(s):
    return [(float(a), float(b), nn(c)) for a, b, c in (x.split() for x in s.split("|"))]


def ring(S, bus, m, t, v=1., d=.8, ev=None):
    S.add(bus, bell(m, d, v, .36), t, p=-.22, ev=ev, midi=m, dur=d)
    S.add(bus, glock(m, .45, .35 * v), t, p=.3)


def intro(S):
    t = lambda beat: beat * C.beat
    for b, (ch, root) in enumerate((("C#4 E4 G#4 D#5", "C#2"), ("B#3 D#4 G#4 F#5", "G#1"))):
        t0 = t(4 * b)
        S.add("i_pad", pad(ns(ch), 4 * C.beat, cut=900 + 800 * b, a=.015 if b == 0 else .12, seed=b), t0)
        for beat in range(4):
            S.add("i_pulse", lp(kick(50, 120, .1, .1, 1.7), 280), t0 + t(beat))
            S.add("i_bass", bass_elastic(nn(root) + 12, C.step * 1.1, .5), t0 + t(beat + .5))
        for k in range(16):          # the clock, from the first frame
            S.add("i_clock", tick(bool(k % 2)), t0 + t(k / 4), (1., .25, .6, .3)[k % 4], p=.35 if k % 2 else -.35)
        # the signature bell question, twice
        for s, m in zip((0, 3, 6), ns(BELL[0] if b == 0 else BELL[3])):
            ring(S, "i_bell", m, t0 + s * C.step + .001, 1., 1.0)
    for s, ln, m in notes("8 1 C#5|10 1 C#5|11 1.5 E5"):          # a first shadow of the answer, far away
        S.add("i_far", lp(square_lead(m, ln * C.step, .6, 1200), 1800), t(0) + s * C.step)
    for k, s in enumerate((8, 10, 12, 13, 14, 14.5, 15, 15.5)):
        S.add("i_fill", tom(nn(("C#3", "C#3", "E3", "E3", "G#3", "G#3", "B#3", "C#4")[k]), .16), t(4) + s * C.step, .5 + .08 * k, p=-.4 + .11 * k)
        if k > 2:
            S.add("i_fill", snare(k, 4), t(4) + s * C.step, .25 + .1 * (k - 3))
    S.add("i_rise", riser(3 * C.beat, "v2"), C.drop - 3 * C.beat)


def make():
    S = Song(C)
    intro(S)
    S.add("impact", impact(46.), C.drop, ev="impact")
    for bar in range(C.bars):
        i = bar % 8
        ch = CHORDS[i]
        T = lambda s: C.t(bar, s)
        root = nn(ROOT[ch])
        chord = ns(VOICE[ch])
        if bar % 4 == 0:
            S.add("crash", crash(), T(0), p=.25)
        # drums: clean hard kick, clap + snare, rolling hats and toms, the clock
        for b in range(4):
            S.kick(kick(49, 230, .095, .65, 2.8), T(4 * b))
            S.add("openhat", hat(b % 3, True), T(4 * b + 2), p=-.2)
            S.add("tamb", tamb(b % 2), T(4 * b + 2), p=.45)
        for b in (4, 12):
            S.add("clap", clap(bar * 2 + b // 8, .8), T(b), ev="clap")
            S.add("clap", snare(b // 4, 4), T(b), .45)
        for k in range(16):
            S.add("hat", hat(k % 7), T(k), (.3, .5, .25, .85)[k % 4], p=.3)
            S.add("clock", tick(bool(k % 2)), T(k), (.35, .8, .25, 1.)[k % 4], p=-.45 if k % 2 else .45, ev="tick")
        for k, (s, m) in enumerate(((7, "G#2"), (9, "C#3"), (15, "C#3"))):          # rolling low percussion
            S.add("roll", tom(nn(m), .14), T(s), .55 + .1 * k, p=.3 - .3 * k)
        if i % 2 == 1:
            for k, s in enumerate((13, 13.5, 14, 14.5, 15, 15.5)):
                S.add("roll", tom(nn("G#2") + 2 * k, .11), T(s), .35 + .11 * k, p=-.5 + .2 * k)
        # the rubber bass
        for s, ln, off in BOUNCE:
            m = root + off
            S.add("bass", bass_elastic(m, C.step * ln, 1. if s in (2, 6, 10) else .85), T(s), ev="bass", midi=m, dur=C.step * ln)
        # signature 1: the bell question
        for s, m in zip((0, 3, 6), ns(BELL[i])):
            ring(S, "bell", m, T(s), 1. if s else .95, 1.0 if s == 6 else .6, ev="bell")
            if i >= 4:
                S.add("bell", glock(m + 12, .35, .3), T(s), p=-.5)
            S.add("bell_body", pluck(m - 12, C.step * 2, .8, 500, 3000, .08), T(s))
        # signature 2: the dark electronic answer
        for s, ln, m in notes(ANSWER[i]):
            d = ln * C.step * .86
            S.add("answer", square_lead(m, d, 1., 3300), T(s), ev="answer", midi=m, dur=d)
            S.add("answer_top", supersaw(m + 12, d, .9, 4500, dec=.07, sus=.45, det=.11, seed=int(s)), T(s))
        # fast arpeggio: opens up in the second half of each phrase
        tones = [chord[0] + 12, chord[1] + 12, chord[2] + 12, chord[1] + 12]
        cut = 1500 if i < 4 else 2900
        for k in range(16):
            m = tones[k % 4] + (12 if k % 8 == 6 else 0)
            S.add("arp", pluck(m, C.step * .6, (1., .55, .75, .55)[k % 4], 300, cut, .045, .3), T(k), p=.6 if k % 2 else -.6)
        # rich minor harmony, pumping
        S.add("pad", pad(chord, C.bar * .98, cut=2400, a=.01, rel=.05, seed=i), T(0))
        for j, m in enumerate(chord[1:]):
            S.add("saws", supersaw(m, C.bar * .97, 1., 3200, a=.01, dec=.5, sus=.8, seed=j), T(0), .5)
        # a little computer talking at the end of every second bar
        if i % 2 == 1:
            for k, m in enumerate(("G#6", "C#7", "G#6")):
                S.add("beep", beep(nn(m), .035), T((14.5, 15, 15.5)[k]), p=(-.6, .6, -.6)[k], ev="beep")
        # the distant crowd answers on beat 4
        if i % 2 == 1:
            S.add("crowd", shout((i // 2) % 2), T(12) - .045, ev="crowd")
    return S


SPEC = dict(
    i_pad=dict(l=-22.5, hp=170, wide=3, hall=-11), i_pulse=dict(l=-22), i_bass=dict(l=-24, hp=50),
    i_clock=dict(l=-27, hp=1000, hall=-16), i_bell=dict(l=-19.5, hp=400, hall=-9, echo=-11), i_far=dict(l=-27, hall=-6),
    i_fill=dict(l=-19, hp=60, hall=-14), i_rise=dict(l=-23, hall=-12),
    impact=dict(l=-18.5), crash=dict(l=-23, hall=-14),
    kick=dict(l=-11.0, hp=30), clap=dict(l=-17.5, hp=220, hall=-13), hat=dict(l=-26.8, hp=5000), openhat=dict(l=-23.5, hp=4500),
    tamb=dict(l=-28, hp=3500), clock=dict(l=-24, hp=1200, hall=-20), roll=dict(l=-21.5, hp=70, dip=.25, hall=-16),
    bass=dict(l=-12.5, hp=36, dip=.42, eq=(("peak", 800, 1.0, 2.0),)),
    bell=dict(l=-15.8, hp=500, dip=.12, hall=-11, echo=-14), bell_body=dict(l=-22, hp=250, dip=.25, hall=-14),
    answer=dict(l=-15.6, hp=170, dip=.2, hall=-17, eq=(("peak", 1500, .9, 2.0),)), answer_top=dict(l=-23, hp=500, lp=7000, wide=3, hall=-12),
    arp=dict(l=-23, hp=500, dip=.4, echo=-13), pad=dict(l=-25.5, hp=260, dip=.65, wide=2, hall=-13),
    saws=dict(l=-25.5, hp=350, lp=6500, dip=.65, wide=3, hall=-13), beep=dict(l=-31, hp=800, echo=-9), crowd=dict(l=-20, hp=300, hall=-12),
)
