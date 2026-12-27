"""V1 THE POISONED WALTZ: 134 BPM, G sharp minor. Nine beats of opening are three true bars of 3/4; the drop puts the same dance on a floor in four.
The hook is a waltz step in miniature: LONG - short-short - LONG - short-short - LONG (sixteenths 0, 4 5 6, 10 11 12). The long notes sing one slow falling line on top (B, A sharp, G: the last step is too wide, that is the poison), the short ones leap up underneath like the pah-pah of a waltz. The piano keeps saying oom-pah-pah in eighths, three against the kick's four."""
from ch import *
NAME, BPM = "CHOLERA_V1_POISONED_WALTZ", 134
C = Clock(BPM, 9, 14, .53); GAP = .040
LUFS = -10.8
LEAD = {0: "0 3 B5 1. | 4 1 D#5 .7 | 5 1 G#5 .8 | 6 3 A#5 1. | 10 1 D#5 .7 | 11 1 G#5 .8 | 12 3 G5 1.",
        1: "0 3 G#5 1. | 4 1 E5 .7 | 5 1 G#5 .8 | 6 3 A#5 1. | 10 1 D#5 .75 | 11 1 G5 .8 | 12 2 C#6 1.",
        2: "0 3 C#6 1. | 4 1 E5 .7 | 5 1 G#5 .8 | 6 3 B5 1. | 10 1 E5 .7 | 11 1 G#5 .8 | 12 3 A5 1.",
        3: "0 3 A#5 1. | 4 1 D#5 .75 | 5 1 G5 .8 | 6 3 C#6 1. | 10 1 A#5 .8 | 11 1 G5 .75 | 12 2 G#5 1.",
        # the variation: the couple turns the other way (the short steps now fall from above) and climbs
        4: "0 3 G#5 1. | 4 1 E6 .75 | 5 1 C#6 .8 | 6 3 B5 1. | 10 1 E6 .8 | 11 1 D#6 .8 | 12 3 C#6 1.",
        5: "0 3 D#6 1. | 4 1 F#5 .8 | 5 1 B5 .8 | 6 3 C#6 1. | 10 1 G5 .8 | 11 1 A#5 .8 | 12 2 B5 .95 | 14 2 A#5 .9",
        6: "0 3 C#6 1. | 4 1 E5 .75 | 5 1 A5 .8 | 6 3 E6 1. | 10 1 A5 .8 | 11 1 C#6 .8 | 12 3 D#6 1.",
        7: "0 2 E6 1. | 2 1 C#6 .8 | 3 1 D#6 .8 | 4 2 A#5 .9 | 6 3 G5 1. | 10 1 A#5 .85 | 11 1 C#6 .85 | 12 2 B5 .95 | 14 2 A#5 .9"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5]
HARM = {0: "G#1 G#1", 1: "E2 D#2", 2: "C#2 C#2", 3: "D#2 G#1", 4: "E2 E2", 5: "B1 D#2", 6: "A1 A1", 7: "D#2 D#2"}
CHORD = {"G#1": "B3 D#4 G#4", "E2": "B3 E4 G#4", "D#2": "C#4 D#4 G4", "C#2": "C#4 E4 G#4", "B1": "B3 D#4 F#4", "A1": "C#4 E4 A4"}
REPLY = {1: "14 1 G5 .7 | 15 1 A#5 .8", 3: "13 1 B4 .7 | 14 1 D#5 .8 | 15 1 G5 .9", 7: ""}       # the piano steps into the hole at the end of the phrase
CELLO = {0: "0 8 D#4 | 8 8 E4", 1: "0 6 E4 | 6 10 D#4", 2: "0 8 G#4 | 8 8 E4", 3: "0 12 G4 | 12 4 G#4", 4: "0 8 E4 | 8 8 G#4", 5: "0 6 F#4 | 6 10 G4", 6: "0 8 E4 | 8 8 A4", 7: "0 8 G4 | 8 8 C#4"}
AT = {3: 12}                                                           # where the second chord of a bar enters (default: with the second waltz group)
TUNE = ("lead", "lead_p")
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def play():
    B = Bus(C.n); k = kick(49, 100, 320, .024, .006, .085, .080, .44, 1.8, .34, .25, "c1")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; r = HARM[f].split(); a, c = nn(r[0]), nn(r[1]); nx = nn(HARM[FORM[(b + 1) % C.bars]].split()[0]); two = b >= 2; three = b >= 4; w = lambda s: int(s >= AT.get(f, 6)); R = lambda s: (a, c)[w(s)]
        # rubber bass: it hops on the pah-pah and stretches into the next chord; never on the kick
        P = ((2, 1.7, 0, 12, .95), (5, .8, 12, None, .7), (6, 1.7, 0, None, 1.), (10, 1.7, 0, None, .95), (13, .8, 12, None, .75), (14, 1.8, 0, 99, 1.)) if b % 2 == 0 else ((2, 1.7, 0, None, .95), (6, 1.7, 0, 12, 1.), (9, .8, 12, None, .75), (10, 1.7, 0, None, .95), (13, .8, 7, None, .8), (14, 1.8, 0, 99, 1.))
        P = [(s, l, R(s) + o, (nx if nx != R(s) else R(s) + 12) if to == 99 else R(s) + to if to else None, v) for s, l, o, to, v in P]
        for s, l, m, to, v in P:
            B.add("bass", elastic(m, C.d(b, s, l) * .88, to, None, v, 2.6, .06, .5, .9, 1.9), C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, snare=.8), C.t(b, s))
        for s, v in grid("...3..2...4..3.5" if b % 4 != 3 else "...3..2...4..456"): B.add("ghost", st(kit("rope", v, s + b, 1, 140, .06), .2), C.t(b, s))
        for s in range(16):                                            # ballroom shoes on the boards, hats, a tambourine from the second pair of bars
            v = (.55, .22, 0., .34)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.9, s + b, True), .2), C.t(b, s))
            if two: B.add("shaker", st(shaker((.45, .3, .8, .4)[s % 4], s + b), .5), C.t(b, s) - .005)
        for s, v in grid("6..4.36..4.36..4"): B.add("shoes", st(kit("heel", v, s + b, 2), (-.45, .45)[s % 2]), C.t(b, s))
        if two:
            for s, v in grid("......8.....8..." if b % 2 else "......8........."): B.add("tri", st(kit("tri", v, b, 0, 2000, .16), .55), C.t(b, s))
        for s in (2, 4, 8, 10, 14):       # oom-PAH-PAH oom-PAH-PAH oom-PAH
            for j, x in enumerate(CHORD[r[w(s)]].split()): B.add("pno", upright(nn(x), .11, (.85 if s in (2, 8, 14) else .65), s + j, 11.), C.t(b, s) + .004 * j)
        for s in (0, 6, 12): m = R(s) + 12; B.add("pno", upright(m, .16, .75, s, 9.), C.t(b, s))
        for i, e in enumerate(line(C, b, LEAD[f])):
            B.add("lead", violins(e["m"], e["d"] * .8, e["v"], b * 3 + i, long=.12 if e["l"] >= 3 else 0.), e["t"] - .006)
            B.add("lead_p", upright(e["m"] - 12, e["d"] * .7, e["v"], b + i, 8., oct=.55), e["t"])
            if three and e["l"] >= 2: B.add("lead2", violins(thirds(e["m"], r[w(e["s"])]), e["d"] * .8, e["v"], b + i, solo=.4), e["t"])
        for i, e in enumerate(line(C, b, REPLY.get(f, ""))): B.add("reply", upright(e["m"] + 12, .14, e["v"], i, 14.), e["t"]); B.add("reply", upright(e["m"], .14, e["v"] * .8, i, 14.), e["t"])
        if two:
            for y, t in bowed("kc_su", [dict(e, d=e["d"] * .98) for e in line(C, b, CELLO[f])], b): B.add("cello", st(y, -.35), t)
            for s, v in grid("..6..6....6..6.5"):                      # plucked strings knock in the gaps
                x = CHORD[r[w(s)]].split(); B.add("pizz", st(pizz(nn(x[(s + b) % 3]) + 12, v, s + b).mean(1), (-.6, .6)[s % 2]), C.t(b, s))
        if b == 11: B.add("sw", swell(C.beat, 1., 2), C.t(b, 12))
    B.add("impact", boom(51.9, .8), C.t(0)); B.add("impact", crash(.45), C.t(0)); opening(B); return B


def thirds(m, root):
    """the second violin: the next chord note below"""
    pc = {nn(x) % 12 for x in CHORD[root].split()}; q = m - 3
    while q % 12 not in pc: q -= 1
    return q


def opening(B):
    """a ballroom in three-four: bass note, chord, chord; the violins already whisper the tune"""
    I = lambda beat: max(C.t(0, (beat - 9) * 4), .001)
    for w, (r, ch) in enumerate((("G#1", "B3 D#4 G#4"), ("E2", "B3 E4 G#4"), ("D#2", "C#4 D#4 G4"))):
        B.add("i_pno", upright(nn(r) + 12, .5, 1., w, 12.), I(3 * w)); B.add("i_low", elastic(nn(r) if r != "G#1" else nn(r), 2.6 * C.beat, v=.5, idx=1.4, tau=.5, floor=.8, g=1.5), I(3 * w)); B.add("i_pizz", pizz(nn(r) + 24, 1., w, .8), I(3 * w))
        for q in (1, 2):
            for j, x in enumerate(ch.split()): B.add("i_pno", upright(nn(x), .16, .62, w + q + j, 14.), I(3 * w + q) + .006 * j); B.add("i_pizz", st(pizz(nn(x) + 12, .55, q + j).mean(1), (-.6, 0., .6)[j]), I(3 * w + q) + .004 * j)
        for q, v in ((0, .9), (1, .4), (1.5, .3), (2, .55), (2.5, .35)): B.add("i_drum", st(kit("frame_m" if q == 0 else "heel", v, w + int(2 * q), -2 if q == 0 else 2), (-.3, .3)[int(2 * q) % 2]), I(3 * w + q))
        B.add("i_tri", st(kit("tri", .7, w, 0, 2000, .25), .5), I(3 * w + 1))
    T = ((0, 1.5, "B5", 1.), (1.5, .25, "D#5", .7), (1.75, .25, "G#5", .75), (2, 1., "A#5", 1.), (3, 1.5, "G#5", 1.), (4.5, .25, "E5", .7), (4.75, .25, "G#5", .75), (5, 1., "B5", .95), (6, 1., "A#5", 1.), (7, .5, "G5", .9), (7.5, .5, "C#6", .95))
    q = [dict(t=I(s), d=l * C.beat, m=nn(x), v=v, fl="") for s, l, x, v in T]
    for bk, p, g in (("violin", .1, 1.), ("vn_su", -.5, .55)):
        for y, t in bowed(bk, q, 1, vib=.18): B.add("i_vln", st(y, p), t, g)
    for i, x in enumerate("D#5 E5 G5 A#5 C#6 D#6 E6 G6".split()): B.add("i_run", violins(nn(x) - (12 if i > 5 else 0), .08, .5 + .07 * i, i), I(8 + i / 8)); B.add("i_run", upright(nn(x), .09, .4 + .07 * i, i, 12.), I(8 + i / 8))
    for i in range(4): B.add("i_run", st(kit("rope", .4 + .18 * i, i, 1, 120, .09), .1), I(8 + i / 4), .8)


SPEC = {"_": dict(t60=1.5),
    "kick": dict(l=-13.8), "bass": dict(l=-13.6, hp=32, mono=1, dip=(.92, .055, .06), eq=(("peak", 220, .8, 1.5), ("highshelf", 900, .7, -1.5))), "impact": dict(l=-23, hp=32), "sw": dict(l=-38),
    "clap": dict(l=-20.0, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-14), "ghost": dict(l=-31, hp=160, room=-14), "hats": dict(l=-28.5, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "shaker": dict(l=-36, hp=4000), "shoes": dict(l=-29, hp=140, room=-10), "tri": dict(l=-35, hp=2500, hall=-14),
    "lead": dict(l=-11.0, soft=10, hp=330, eq=(("peak", 500, .8, -1.), ("peak", 1300, .8, 1.5), ("peak", 3300, .8, -3.5), ("highshelf", 4800, .7, -4.5)), dip=(.10, .02, .06), hall=-14, room=-15, echo=-24), "lead_p": dict(l=-19.5, hp=250, soft=10, hall=-20, room=-16), "lead2": dict(l=-19.0, hp=330, hall=-13, eq=(("highshelf", 6000, .7, -3.),)),
    "reply": dict(l=-20.5, hp=350, hall=-13, echo=-14), "pno": dict(l=-22, hp=130, room=-14, hall=-20, dip=(.3, .02, .08), eq=(("peak", 350, .8, -2.), ("peak", 1800, .8, 1.5))), "cello": dict(l=-24, hp=170, hall=-12, dip=(.3, .03, .12)), "pizz": dict(l=-24.5, hp=300, hall=-15, room=-14),
    "i_pno": dict(l=-17, hp=80, hall=-13), "i_pizz": dict(l=-20.5, hp=120, hall=-12), "i_vln": dict(l=-16.5, hp=250, hall=-9, echo=-20, eq=(("highshelf", 5200, .7, 3.),)), "i_low": dict(l=-21, hp=32, mono=1), "i_drum": dict(l=-25, hp=50, room=-12), "i_tri": dict(l=-33, hp=2000, hall=-10), "i_run": dict(l=-25, hp=200, hall=-13)}
