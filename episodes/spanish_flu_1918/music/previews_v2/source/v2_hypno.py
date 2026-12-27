"""V2 HYPNOTIC BOUNCE: 134 BPM, F sharp minor. The tune never plays on the one: it waits for the kick, then a short pick-up and a long slide upwards, always from the same low note, each time to another height (A, C, A, E). Over one deep F sharp."""
from parts import *
NAME, BPM = "SPANISH_FLU_V2_HYPNOTIC_BOUNCE", 134
C = Clock(BPM, 9, 12, .5)
LUFS = -11.3
LEAD = {0: "2 1 F#4 .85 | 3 3 A4 1. / | 6 2 G#4 .9 k | 10 1 F#4 .85 | 11 3 C5 1. / | 14 2 B4 .9 k",
        1: "2 1 F#4 .85 | 3 3 A4 1. / | 6 2 G#4 .9 | 8 6 F#4 1. ~",
        2: "2 1 F#4 .85 | 3 3 E5 1. / | 6 2 D5 .9 k | 10 1 F#4 .85 | 11 3 C5 1. / | 14 2 B4 .9 k",
        3: "2 1 F#4 .85 | 3 3 A4 1. / | 6 2 G#4 .9 | 8 2 F4 .9 | 10 4 C#5 1. / ~"}
FORM = [0, 1, 2, 3] * 3
BASS = {0: "2 1.9 F#1 | 6 1.9 F#1 | 10 1.9 F#1 | 13 .9 F#2 .75 | 14 1.9 F#1", 1: "2 1.9 F#1 | 6 1.9 F#1 | 10 1.9 F#1 | 13 .9 F#2 .75 | 14 1.9 A1", 2: "2 1.9 D2 .95 | 6 1.9 D2 .95 | 10 1.9 F#1 | 13 .9 F#2 .75 | 14 1.9 F#1", 3: "2 1.9 C#2 | 6 1.9 C#2 | 10 1.9 C#2 | 13 .9 C#3 .7 | 14 1.9 F1"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
VOICE = dict(slide=.45, gate=.74, carry=.6, duty=.44, nasal=.75, octave=.35, sub=.42, mouth=(560., 950.), tau=.026, bright=1.12, wide=.05, vib=.30, rate=5.2)
OPEN = {-3: "12 4 F#4 .9", -2: "0 7 A4 1. / ~ | 7 2 G#4 .9 | 9 7 F#4 1. ~", -1: "0 5 C5 1. / ~ | 5 3 B4 .9 | 8 2 G#4 .9 | 10 6 C#5 1. / ~"}


def play():
    B = Bus(C.n); drums(B, C, KICKS, 46.25, kick_=dict(hold=.17, mid=80.)); basses(B, C, [x for b in range(C.bars) for x in bassline(b, BASS[FORM[b]])], bark=2.0, body=.62)
    for a in range(0, C.bars, 4): tune(B, C, "lead", LEAD, FORM, range(a, min(a + 4, C.bars)), **VOICE)
    for a in range(4, C.bars, 4): tune(B, C, "high", LEAD, FORM, range(a, min(a + 4, C.bars)), 12, duty=.5, nasal=.1, octave=0., mouth=(800., 1300.), tau=.014, breath=.05)
    for b in range(C.bars):
        for s, v in grid("5.....7.5.....7."): B.add("tok", st(tok(v, 480 if s % 8 else 640), .35), C.t(b, s))
        for s, v in grid("4.4.4.4.4.4.4.4." if b < 4 else "4.64.4.64.4.64.6"): B.add("shaker", st(shaker(v, s + b), -.4), C.t(b, s))
    B.add("splash", splash(1.), C.t(0)); under_voice(B, C, OPEN, ((-3, 12, 4, "F#1"), (-2, 0, 15.5, "F#1"), (-1, 0, 7.8, "F#1"), (-1, 8, 7.6, "C#2")), **VOICE); return B


SPEC = {"_": dict(t60=1.),
    "kick": dict(l=-13.2), "bass": dict(l=-13.2, hp=28, mono=1, eq=(("peak", 240, .8, 4.),)), "clap": dict(l=-19., soft=13, hp=170, room=-15), "hats": dict(l=-25, hp=5000), "shaker": dict(l=-37, hp=4000), "tok": dict(l=-31, hp=300, room=-14), "splash": dict(l=-26),
    "lead": dict(l=-12.8, hp=130, room=-14, echo=-16, dip=(.06, .02, .05)), "high": dict(l=-24, hp=500, room=-14, echo=-15),
    "i_lead": dict(l=-16, hp=150, room=-15, hall=-14, echo=-13), "i_low": dict(l=-20, hp=28, mono=1), "i_tick": dict(l=-31, hp=300, room=-13), "i_lift": dict(l=-30)}
