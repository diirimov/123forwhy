"""V1 BOUNCY REED: 136 BPM, F minor. A yo-yo: a short push, a long high note, a short drop (0, 2, 5), three times lower, then the string snaps and the note jumps an octave. A B A C, so the figure is home again after two bars. The bass throws its own octave into the holes."""
from parts import *
NAME, BPM = "SPANISH_FLU_V1_BOUNCY_REED", 136
C = Clock(BPM, 9, 12, .5)
LUFS = -11.5
LEAD = {0: "0 2 Ab4 .9 k | 2 3 C5 1. <B4 | 5 3 F4 .9 k | 8 2 G4 .9 k | 10 3 Bb4 1. <A4 | 13 3 E4 .9 k",
        1: "0 2 F4 .9 k | 2 3 Ab4 1. <G4 | 5 3 C4 .9 k | 10 2 F4 .9 | 12 4 F5 1. / ~",
        2: "0 2 Ab4 .9 k | 2 3 C5 1. <B4 | 5 3 F4 .9 k | 8 2 G4 .9 k | 10 3 Bb4 1. <A4 | 13 3 E4 .9 k",
        3: "0 2 F4 .9 k | 2 3 Ab4 1. <G4 | 5 3 C4 .9 k | 8 2 G4 .95 | 10 2 Bb4 .9 | 12 4 E5 1. / ~"}
FORM = [0, 1, 2, 3] * 3
BASS = {0: "2 1.9 F1 | 6 1. F1 | 7 .9 F2 .75 | 10 1.9 C2 .95 | 14 1. C2 .95 | 15 .9 C3 .7", 1: "2 1.9 Ab1 | 6 1. Ab1 | 7 .9 Ab2 .75 | 10 1.9 F1 | 14 1. F1 | 15 .9 F2 .75",
        2: "2 1.9 F1 | 6 1. F1 | 7 .9 F2 .75 | 10 1.9 C2 .95 | 14 1. C2 .95 | 15 .9 C3 .7", 3: "2 1.9 Bb1 | 6 1. Bb1 | 7 .9 Bb2 .75 | 10 1.9 C2 .95 <Bb1 | 14 1. C2 .95 | 15 .9 E2 .8"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
VOICE = dict(gate=.76, carry=1., duty=.5, nasal=.5, octave=.5, sub=.38, mouth=(680., 1150.), tau=.026, bright=1.3, wide=.05)
OPEN = {-3: "12 4 Ab4 .9 <G4", -2: "0 6 C5 1. / ~ | 6 3 F4 .9 | 9 7 Ab4 .95 / ~", -1: "0 5 Bb4 1. / ~ | 5 3 E4 .9 | 8 2 G4 .9 | 10 6 E5 1. / ~"}


def play():
    B = Bus(C.n); drums(B, C, KICKS, 51.9); basses(B, C, [x for b in range(C.bars) for x in bassline(b, BASS[FORM[b]])])
    for a in range(0, C.bars, 4): tune(B, C, "lead", LEAD, FORM, range(a, min(a + 4, C.bars)), **VOICE)
    for a in range(4, C.bars, 4): tune(B, C, "high", LEAD, FORM, range(a, min(a + 4, C.bars)), 12, duty=.5, nasal=.1, octave=0., mouth=(900., 1500.), tau=.012, breath=.05)
    B.add("splash", splash(1.), C.t(0)); under_voice(B, C, OPEN, ((-3, 12, 4, "F1"), (-2, 0, 15.5, "F1"), (-1, 0, 7.8, "C2"), (-1, 8, 7.6, "C2")), **VOICE); return B


SPEC = {"_": dict(t60=.9),
    "kick": dict(l=-13.6), "bass": dict(l=-13.8, hp=30, mono=1, eq=(("peak", 240, .8, 4.),)), "clap": dict(l=-18.8, soft=13, hp=170, room=-16), "hats": dict(l=-24.5, hp=5000), "splash": dict(l=-26),
    "lead": dict(l=-12.6, hp=130, room=-14, echo=-17, dip=(.06, .02, .05)), "high": dict(l=-23, hp=500, room=-15, echo=-16),
    "i_lead": dict(l=-16, hp=200, room=-15, hall=-15, echo=-14), "i_low": dict(l=-21, hp=30, mono=1), "i_tick": dict(l=-31, hp=300, room=-14), "i_lift": dict(l=-30)}
