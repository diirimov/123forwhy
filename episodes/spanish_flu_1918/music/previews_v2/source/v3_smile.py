"""V3 CROOKED SMILE: 138 BPM, G. The tune stutters twice on the fifth, falls through a minor chord and then slides up into the MAJOR third: a frown that turns into a grin (3 + 3 + 2 + 2, then the long slide). A B A C; the last bar climbs and laughs. In the second round an echo jumps into the holes an octave higher."""
from parts import *
NAME, BPM = "SPANISH_FLU_V3_CROOKED_SMILE", 138
C = Clock(BPM, 9, 12, .5)
LUFS = -11.3
LEAD = {0: "0 2 D5 .95 k | 3 2 D5 .9 k | 6 2 Bb4 .9 k | 8 2 G4 .9 k | 10 5 B4 1. / ~", 1: "0 2 C5 .95 k | 3 2 C5 .9 k | 6 2 A4 .9 k | 8 2 F#4 .9 k | 10 5 D5 1. / ~",
        2: "0 2 D5 .95 k | 3 2 D5 .9 k | 6 2 Bb4 .9 k | 8 2 G4 .9 k | 10 5 B4 1. / ~", 3: "0 2 C5 .9 k | 3 2 Eb5 .95 k | 6 2 F#5 1. k | 10 2 F#5 .9 | 12 4 A5 1. / ~"}
FORM = [0, 1, 2, 3] * 3
BASS = {0: "2 1. G1 | 3 .9 G2 .7 | 6 1.9 G1 | 10 1. G1 | 11 .9 G2 .7 | 14 1.9 B1", 1: "2 1. D2 .95 | 3 .9 D3 .7 | 6 1.9 D2 .95 | 10 1. D2 .95 | 11 .9 D3 .7 | 14 1.9 F#1",
        2: "2 1. G1 | 3 .9 G2 .7 | 6 1.9 G1 | 10 1. G1 | 11 .9 G2 .7 | 14 1.9 G1", 3: "2 1. C2 .95 | 3 .9 C3 .7 | 6 1.9 D2 .95 <C2 | 10 1. D2 .95 | 11 .9 D3 .7 | 14 1.9 F#1"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
VOICE = dict(gate=.68, carry=.5, duty=.5, nasal=.6, octave=.45, sub=.38, mouth=(720., 1250.), tau=.022, bright=1.4, wide=.05, vib=.34, rate=6.)
OPEN = {-3: "12 4 Bb4 .9 <A4", -2: "0 5 D5 .95 <C#5 ~ | 5 3 Bb4 .9 | 8 2 G4 .9 | 10 6 B4 1. / ~", -1: "0 5 C5 .95 <B4 ~ | 5 3 A4 .9 | 8 2 F#4 .9 | 10 6 D5 1. / ~"}


def play():
    B = Bus(C.n); drums(B, C, KICKS, 49., soft=".....5.......5..", kick_=dict(hold=.155)); basses(B, C, [x for b in range(C.bars) for x in bassline(b, BASS[FORM[b]])], bark=2.2)
    for a in range(0, C.bars, 4): tune(B, C, "lead", LEAD, FORM, range(a, min(a + 4, C.bars)), **VOICE)
    for b in range(4, 8):                                              # the second voice: the clipped notes are answered an octave higher, in the holes
        q = [{**e, "m": e["m"] + 12, "t": e["t"] + C.beat / 4, "d": e["d"] * .5, "frm": None, "fl": "k"} for e in line(C, b, LEAD[FORM[b]])[:4]]; y, t = reed(q, duty=.5, nasal=.1, octave=0., mouth=(1000., 1600.), tau=.01); B.add("high", y, t)
    for b in range(C.bars):
        for s, v in grid("...6..6....6..6."): B.add("tok", st(tok(v, (820, 700)[s % 2]), (.4, -.4)[s % 2]), C.t(b, s))
    B.add("splash", splash(1.), C.t(0)); under_voice(B, C, OPEN, ((-3, 12, 4, "G1"), (-2, 0, 15.5, "G1"), (-1, 0, 7.8, "D2"), (-1, 8, 7.6, "D2")), **VOICE); return B


SPEC = {"_": dict(t60=.9),
    "kick": dict(l=-13.6), "bass": dict(l=-13.6, hp=30, mono=1, eq=(("peak", 240, .8, 4.),)), "clap": dict(l=-18.8, soft=13, hp=170, room=-16), "hats": dict(l=-24.5, hp=5000), "tok": dict(l=-31, hp=300, room=-15), "splash": dict(l=-26),
    "lead": dict(l=-12.4, hp=130, room=-14, echo=-18, dip=(.06, .02, .05)), "high": dict(l=-25, hp=600, room=-14, echo=-16),
    "i_lead": dict(l=-16, hp=200, room=-15, hall=-15, echo=-14), "i_low": dict(l=-21, hp=30, mono=1), "i_tick": dict(l=-31, hp=300, room=-14), "i_lift": dict(l=-30)}
