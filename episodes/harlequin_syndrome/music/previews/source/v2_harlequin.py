"""V2 THE LAUGHING HARLEQUIN: 136 BPM, swung, C minor. The accordion speaks from its chest, an octave under the mocking strings. It chuckles, jumps a tritone and lets it sigh (Eb D Ab~ G C), the strings mock it in the same bar: call and response inside every bar, never a repeat of the same answer.
Every fourth bar the whole band limps upstairs in threes against the four of the kick (D F Ab B D): the unexpected accent. In the second half the roles are swapped, the second voice of the accordion moves in with a tritone, D flat major opens under the tune.
Bass: a hollow, wooden bounce rolling behind every kick, root - fifth - octave. Drums: four on the floor, shuffled hats, brushes on a field drum, wood blocks."""
from harl import *
NAME, BPM = "HARLEQUIN_V2_LAUGHING_HARLEQUIN", 136
C = Hall(BPM, 7 * 60 / BPM, 12, .57, 99); KICKS = C.kicks(); LUFS = -10.8
CALL = {0: "0 2 Eb5 1. | 2 1 D5 .85 | 3 3 Ab5 1.05 <G5 ~ | 6 2 G5 .9 | 8 2 C5 1.", 1: "0 2 F5 1. | 2 1 E5 .85 | 3 3 Bb5 1.05 <A5 ~ | 6 2 Ab5 .9 | 8 2 D5 1.", 2: "0 2 Ab5 1. | 2 1 G5 .85 | 3 3 Db6 1.05 <G5 ~ | 6 2 C6 .9 | 8 2 F5 1.", 3: "0 3 D5 1. | 3 3 F5 1. | 6 3 Ab5 1. | 9 3 B5 1. | 12 4 D6 1.05 <B5 ~",
        4: "0 1 Eb5 1. | 1 1 D5 .8 | 2 1 Eb5 .9 | 3 3 Ab5 1.05 <G5 ~ | 6 1 G5 .9 | 7 1 F#5 .85 | 8 2 C5 1.", 5: "0 1 F5 1. | 1 1 E5 .8 | 2 1 F5 .9 | 3 3 Bb5 1.05 <A5 ~ | 6 1 Ab5 .9 | 7 1 F5 .85 | 8 2 Db5 1.", 6: "0 1 C6 1. | 1 1 B5 .8 | 2 1 C6 .9 | 3 3 F6 1.05 <B5 ~ | 6 1 Eb6 .9 | 7 1 C6 .85 | 8 2 A5 1.", 7: "0 1 G5 1. | 1 1 Ab5 .8 | 2 2 G5 .95 | 4 1 B5 1. | 5 1 C6 .8 | 6 2 B5 .95 | 8 1 D6 1. | 9 1 Eb6 .8 | 10 2 D6 .95 | 12 2 F6 1. | 14 2 D6 .95"}
ANSW = {0: "10 1 C6 .95 | 11 1 B5 .8 | 12 2 C6 1. | 14 2 G5 .95", 1: "10 1 D6 .95 | 11 1 C6 .8 | 12 2 B5 1. | 14 2 G5 .95", 2: "10 1 Ab5 .95 | 11 1 G5 .8 | 12 2 Ab5 1. | 14 2 C6 .95", 3: "2 1 B5 .8 | 5 1 D6 .85 | 8 1 F6 .9 | 11 1 Ab6 .95", 4: "10 1 Eb6 .95 | 11 1 D6 .8 | 12 1 C6 1. | 13 1 B5 .8 | 14 2 C6 .95", 5: "10 1 B5 .95 | 11 1 C6 .8 | 12 1 D6 1. | 13 1 C6 .8 | 14 2 B5 .95", 6: "10 1 F#5 .95 | 11 1 A5 .85 | 12 2 C6 1. | 14 2 Eb6 1.", 7: ""}
UNDER = {0: [-3, -3, -5, -4, -5], 1: [-5, -4, -5, -3, -3], 2: [-3, -3, -5, -4, -5], 3: [-3, -3, -3, -3, -3], 4: [-3, -3, -3, -5, -4, -6, -5], 5: [-4, -3, -4, -5, -3, -4, -6], 6: [-4, -3, -4, -5, -3, -4, -3], 7: [-5, -6, -5, -4, -4, -4, -3, -4, -3, -3, -3]}
HARM = {0: "Cm Cm", 1: "Fm G7", 2: "Fm Fm", 3: "G7 G7", 4: "Cm Cm", 5: "Db G7", 6: "Ab F#o", 7: "G7 G7"}; FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 5, 6, 3]
CH = {"Cm": "G3 C4 Eb4", "Fm": "Ab3 C4 F4", "G7": "G3 B3 F4", "Db": "Ab3 Db4 F4", "Ab": "Ab3 C4 Eb4", "F#o": "A3 C4 Eb4"}; RT = {"Cm": "C2", "Fm": "F1", "G7": "G1", "Db": "Db2", "Ab": "Ab1", "F#o": "F#1"}; FI = {"Cm": "G1", "Fm": "C2", "G7": "D2", "Db": "Ab1", "Ab": "Eb2", "F#o": "C2"}
tune = lambda: [dict(bar=b, step=e["s"], t=round(float(e["t"]), 4), dur=round(float(e["d"]), 4), midi=e["m"], who=w) for b in range(C.bars) for w, D in (("call", CALL), ("answer", ANSW)) for e in line(C, b, D[FORM[b]])]
def play():
    B = Bus(C.n); k = kick(47., 92, 300, .026, .0065, .080, .072, .40, 1.8, .30, .24, "q2")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; H = HARM[f].split(); swap = b in (4, 5, 6, 7); limp = f == 3
        BL = ((2, 1, 0, 1.), (3, .9, 7, .85), (6, 1, 0, 1.), (7, .9, 12, .85), (10, 1, 0, 1.), (11, .9, 7, .85), (14, 1, 12, .95), (15, .9, 0, .9)) if b % 2 == 0 else ((2, 1, 0, 1.), (3, .9, 0, .85), (6, 1, 12, .95), (7, .9, 7, .85), (10, 1, 0, 1.), (11, .9, 0, .85), (13, .8, 12, .8), (14, 1, 7, .95), (15, .9, 0, .9))
        for s, l, iv, v in BL:
            h = H[s // 8]; r = nn(RT[h]); m = {0: r, 12: r + 12, 7: nn(FI[h])}[iv]; nxs = nn(RT[HARM[FORM[(b + 1) % C.bars]].split()[0]]); to = nxs - 1 if s == 15 and abs(nxs - 1 - m) < 8 else None
            B.add("bass", donk(m, C.d(b, s, l) * .93, to, m - 5 if s % 8 == 6 else None, v, 2.0, 1.1, 3.2), C.t(b, s)); B.add("wood", st(stand(m, C.d(b, s, l) * .8, v, s + b)), C.t(b, s) - .004)
        L = line(C, b, CALL[f]); A = line(C, b, ANSW[f])
        B.add("lead", musette([dict(e, m=e["m"] - 12, frm=e["frm"] and e["frm"] - 12) for e in L], b, UNDER[f]), L[0]["t"] - .006)
        for i, e in enumerate(L): B.add("saw", saws(e["m"] - 12, e["d"] * .8, e["v"], e["frm"] and e["frm"] - 12, 380, 1900, .10, .2), e["t"]); B.add("shadow", spic(e["m"] + (0 if swap else -12), e["v"], b + i, ("vn_sp",) if swap or e["m"] - 12 >= 60 else ("va_sp",), .4 if swap else 0.), e["t"] - .010)
        if A:
            B.add("answer", bowed([dict(e, m=e["m"] - 12) for e in A], b * 7 + 3, .5, .8, .8, .8), A[0]["t"] - .010); B.add("answer", bowed(A, b * 7, .5, .6, .6, .8), A[0]["t"] - .010, .65)
            for i, e in enumerate(A): B.add("tease", st(S.play("bsn_st", e["m"] - 24, .12, 1., i, .06, tilt=False), .3), e["t"] - .004, e["v"]); B.add("tease", pizz(e["m"] - 12, e["v"], i), e["t"] - .006, .8)
        for s, v in grid("..9...8...9...8."):
            if not limp: B.add("pah", accord([x + 12 for x in ns(CH[H[s // 8]])], .085, v, s + b, .1), C.t(b, s) - .006); B.add("pah", low([x for x in ns(CH[H[s // 8]])[1:]], v, s + b, .14, .06), C.t(b, s) - .006, .7)
        if limp:
            for s in (0, 3, 6, 9, 12): B.add("hits", tutti(nn(RT["G7"]), ns(CH["G7"]), .85 + .03 * s / 3, s, .12, s in (0, 12)), C.t(b, s)); B.add("tom", st(big(.8, s, 2 + s / 3, .22)), C.t(b, s))
        elif b >= 4:
            for s, v in grid("6..76..76..76..7"): h = ns(CH[H[s // 8]]); B.add("run", st(S.play("kc_st", h[(0, 2, 1, 2)[(s // 3) % 4]], .13, 1., s + b, .07, tilt=False), (.45, -.45)[s % 2]), C.t(b, s) - .008, v)
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, 1., 1., .7, .25, .3), C.t(b, s))
        for s in range(16):
            v = (.45, .0, .0, .55)[s % 4]
            if v: B.add("hats", st(hat(v, s + b, tone=.95), -.25), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.95, s + b, True, .95), .15), C.t(b, s))
            B.add("shake", st(shaker((.4, .3, 1., .75)[s % 4], s), .5), C.t(b, s) - .003)
        put(B, "brush", C, b, "..34..74..34..75" if b % 4 != 2 else "..34..74..346789", lambda v, i: st(rope(v, i, 2), -.1)); put(B, "block", C, b, "8..5..8.5..8..5." if b % 2 == 0 else "..8..5..8.5...85", lambda v, i: st(tick(v, i, -3 if i % 2 else -6), .4)); put(B, "tom", C, b, ".......5.......7" if not limp else "................", lambda v, i: st(S.drum("tom_h", .9, idx=i, length=.2) * v, -.35))
        if b in (0, 4, 8): B.add("cym", cym(1., b), C.t(b)); B.add("hits", tutti(nn(RT[H[0]]), ns(CH[H[0]]), .9, b), C.t(b))
    B.add("impact", boom(48, .7), C.t(0)); opening(B); return B
def opening(B):
    """the accordion is already laughing with its hand before its mouth: call alone, plucked answer, a swung tiptoe; the last beat is a pick-up of the whole room"""
    A = line(C, -2, "4 1 Eb5 1. | 5 1 D5 .85 | 6 2 Ab5 1. <G5 | 8 2 G5 .9") + line(C, -1, "0 2 F5 1. | 2 1 E5 .85 | 3 3 Bb5 1. <A5 ~ | 6 2 Ab5 .9 | 8 2 D5 1."); Q = line(C, -2, "10 1 C6 .95 | 11 1 B5 .8 | 12 2 C6 1. | 14 2 G5 .95"); U = line(C, -1, "10 1 F5 .8 | 11 1 G5 .85 | 12 1 Ab5 .9 | 13 1 B5 .95 | 14 1 D6 1. | 15 1 F#5 .9")
    B.add("i_acc", musette(A, 3, [-3, -3, -5, -4, -5, -4, -5, -3, -3]), 0.); B.add("i_acc", musette(U, 9), U[0]["t"] - .006, .8); B.add("i_vn", bowed(U, 4), U[0]["t"] - .010); B.add("i_vn", bowed(Q, 9, .5, .5, .8), Q[0]["t"] - .010, .7)
    for i, e in enumerate(A + Q + U): B.add("i_pizz", pizz(e["m"] - 12, e["v"], i), e["t"] - .006)
    for b, s0, H in ((-2, 4, ("Cm", "Cm")), (-1, 0, ("Fm", "G7"))):
        for s in range(s0, 16):
            h = H[s // 8]; t = C.t(b, s); r = nn(RT[h])
            if s % 4 == 0: B.add("i_kick", st(far(kick(47., 70, 120, .024, .006, .05, .05, .3, 1.4, 0., 0., "f"), 190)), t); B.add("i_wood", st(stand(r if s % 8 == 0 else nn(FI[h]), .25, 1., s)), t - .004)
            if s % 4 in (2, 3): B.add("i_bass", elastic(r, C.d(b, s, 1) * .85, None, None, (.9, .65)[s % 4 - 2], 1.6, .06, .4, .95, 1.6), t)
            if s % 4 == 2: B.add("i_pah", low(ns(CH[h])[1:], 1., s, .14, .06), t - .006); B.add("i_pah", accord([x + 12 for x in ns(CH[h])], .08, .5, s, .1), t - .006)
            if s % 4 in (0, 2, 3): B.add("i_shake", st(shaker((.5, 0, 1., .7)[s % 4], s), .4), t)
            if s % 8 == 4: B.add("i_snap", clap(s, 1., .8, .15, 0., .6), t)
            if s in (3, 6, 11): B.add("i_block", st(tick(1., s, -5), .4), t)
    for i, s in enumerate((12, 13, 14, 15)): B.add("i_drum", st(rope(.5 + .15 * i, i, 2)), C.t(-1, s))
SPEC = {"_": dict(t60=1.1), "kick": dict(l=-10.6), "bass": dict(l=-11.3, hp=32, mono=1, dip=(.9, .03, .03)), "wood": dict(l=-21, hp=70, lp=2600, mono=1, dip=(.7, .02, .05)), "impact": dict(l=-26, hp=32), "clap": dict(l=-23.4, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-13), "hats": dict(l=-27.5, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "shake": dict(l=-32.5, hp=3500), "brush": dict(l=-26.5, hp=180, room=-13), "block": dict(l=-31, hp=300, room=-12), "tom": dict(l=-26, hp=60, room=-13), "cym": dict(l=-33, hp=500, hall=-14), "hits": dict(l=-24, hp=60, hall=-13, room=-14),
    "lead": dict(l=-13.3, soft=10, hp=200, eq=(("peak", 2800, .8, -2.), ("highshelf", 6500, .7, -2.)), dip=(.10, .02, .06), hall=-17, room=-14, echo=-26), "shadow": dict(l=-21.5, hp=180, hall=-15), "saw": dict(l=-23, hp=260, lp=5000, wide=2., dip=(.3, .02, .08)), "answer": dict(l=-17.4, soft=10, hp=250, eq=(("peak", 3000, .8, -2.), ("highshelf", 6500, .7, -3.)), hall=-14, room=-14, echo=-22), "tease": dict(l=-21.5, hp=110, room=-13), "pah": dict(l=-27, hp=250, dip=(.4, .02, .06), room=-14), "run": dict(l=-24, hp=110, dip=(.5, .02, .06), room=-13),
    "i_acc": dict(l=-15.5, hp=180, hall=-14), "i_vn": dict(l=-20, hp=250, hall=-13), "i_pizz": dict(l=-22, hp=150, hall=-13), "i_kick": dict(l=-19, hp=30, mono=1), "i_wood": dict(l=-21, hp=50, mono=1), "i_bass": dict(l=-19.5, hp=32, mono=1), "i_pah": dict(l=-23.5, hp=200, hall=-14), "i_shake": dict(l=-31, hp=2500), "i_snap": dict(l=-25, hp=300, hall=-13), "i_block": dict(l=-30, hp=300, hall=-13), "i_drum": dict(l=-25, hp=160, hall=-14)}
