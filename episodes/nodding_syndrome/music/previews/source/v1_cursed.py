"""V1 THE CURSED RHYTHM: 134 BPM, A minor with a raised seventh, swung.
The tune: one kalimba figure (E C E-F) that comes back the same every bar and always lands somewhere else: on B (F to B is a tritone, the head drops), on high A, on G sharp, home. The kalimba sings low, with its octave above it; a balafon answers every landing from the side.
Hollow log bass, hand drums of Ghana, wooden bell pattern against the beat."""
from nod import *
NAME, BPM = "NODDING_V1_CURSED_RHYTHM", 134
C = Clock(BPM, 8, 14, .54)
LUFS, NARR = -10.8, "a"
LEAD = {0: "0 3 E5 | 3 3 C5 .88 | 6 1 E5 .82 | 7 3 F5 .97 | 10 4 B4 1.",
        1: "0 3 E5 | 3 3 C5 .88 | 6 1 E5 .82 | 7 3 F5 .97 | 10 4 A5 1.",
        2: "0 3 E5 | 3 3 C5 .88 | 6 1 E5 .82 | 7 3 F5 .97 | 10 4 G#5 1.",
        3: "0 3 A5 1. | 3 3 E5 .88 | 6 1 F5 .85 | 7 3 E5 .95 | 10 4 A4 1.",
        4: "0 3 A5 1. | 3 3 F5 .88 | 6 1 A5 .84 | 7 3 Bb5 1. | 10 4 E5 1.",
        5: "0 3 A5 1. | 3 3 F5 .88 | 6 1 A5 .84 | 7 3 Bb5 1. | 10 4 D6 1.",
        6: "0 3 E5 | 3 3 C5 .88 | 6 1 E5 .82 | 7 3 F5 .97 | 10 4 B4 1.",
        7: "0 1 F5 .9 | 1 2 E5 1. | 3 1 F5 .9 | 4 2 E5 1. | 6 1 F5 .9 | 7 2 E5 1. | 10 4 A4 1."}      # the head that cannot stop
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5]                      # fourteen bars are played; the preview is cut in the seventh
HARM = {0: "A1 E2", 1: "A1 D2", 2: "A1 E2", 3: "D2 A1", 4: "D2 A1", 5: "D2 G1", 6: "A1 E2", 7: "F2 A1"}
REPLY = {0: "12 1 E4 .7 | 13 1 G#4 .8 | 14 1 B4 .9 | 15 1 D5 1.", 1: "12 1 A4 .7 | 13 1 D5 .95 | 14 1 C5 .8 | 15 1 A4 .9", 2: "12 1 E4 .7 | 13 1 G#4 .8 | 14 1 B4 .9 | 15 1 E5 1.", 3: "11 1 E4 .7 | 12 1 A4 .8 | 13 1 B4 .85 | 14 1 C5 .9 | 15 1 E5 1.",
         4: "12 1 A4 .7 | 13 1 C5 .85 | 14 1 E5 1. | 15 1 C5 .85", 5: "12 1 Bb4 .8 | 13 1 D5 .9 | 14 1 G5 1. | 15 1 D5 .85", 6: "12 1 E4 .7 | 13 1 G#4 .8 | 14 1 B4 .9 | 15 1 D5 1.", 7: "12 1 E4 .7 | 13 1 A4 .85 | 14 1 C5 .9 | 15 1 D5 1."}
WEB = {"A1": "A4 C5 E4", "E2": "G#4 B4 E4", "D2": "A4 D5 F4", "G1": "G4 Bb4 D4", "F2": "A4 C5 F4"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def play():
    B = Bus(C.n); k = kick(50, 105, 320, .026, .006, .070, .070, .38, 1.8, .30, .30, "v1"); H = Hands(B, C, "v1")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; r1, r2 = HARM[f].split(); a, c = nn(r1), nn(r2); nx = nn(HARM[FORM[(b + 1) % C.bars]].split()[0]); up = lambda m: m + 12 if m < 40 else m
        P = [(2, 1.6, a, None, None, 1.), (5, 1, a, None, None, .8), (6, 2.2, up(a), None, a, .95), (10, 1.7, c, None, None, 1.), (13, 1, up(c), None, None, .75), (14, 1.8, c, nx if abs(nx - c) < 8 else None, None, .95)] if b % 2 == 0 else \
            [(2, 1, a, None, None, .95), (3, 1.8, up(a), None, None, .8), (6, 2.2, a, None, None, 1.), (9, 1, c, None, None, .8), (10, 1.6, c, None, None, 1.), (12.99, 1, c, None, None, .7), (14, 1.8, up(c), nx if abs(nx - c) < 8 else None, None, .95)]
        for s, l, m, to, frm, v in P: B.add("bass", logbass(m, C.d(b, s, l) * .92, to, frm, v), C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12, wood=.45), C.t(b, s))
        # hands of three players, the gourd, the wooden bell
        H("low", "bob_bass", b, ("...7..5...8....." if b % 2 == 0 else "...7..5..6....8."), -.12, 0, .9)
        H("mid", "bob_ten", b, ("..6..8.4....5.7." if b % 2 == 0 else ".4...8.5..6....7"), -.45)
        H("mid", "bob_ten2", b, ("......6..7.4..5." if b % 2 == 0 else "...5....7..6.5.."), .40)
        H("slaps", "bob_slap", b, ("....7...4..7...5" if b % 4 != 3 else "....7..67..7.678"), .5)
        H("slaps", "bob_tre", b, "7..4..5..4..6..3", -.55, 1., .7)
        H("bell", "claves", b, "8..6..8...7.6...", .35, -7); H("bell", "log_h", b, "..5..6..6..6..5.", -.35, 4, .8)
        H("gourd", "shekere", b, "..8...8...8...8.", .15, 2., 1., 0, .003); H("gourd", "cab", b, "5363536353635363", -.3, 0., .8, 0, .003)
        for s in (2, 6, 10, 14): B.add("hats", st(hat(.8, s + b, True), .2), C.t(b, s))
        if b % 2: B.add("talk", talk(50, 57, .30, .9, b), C.t(b, 8), 1., -.25); B.add("talk", talk(57, 49, .26, .7, b + 1), C.t(b, 15), 1., -.25)
        for i, e in enumerate(line(C, b, LEAD[f])): B.add("lead", kalimba(e["m"] - 12, e["d"], e["v"], b * 5 + i), e["t"]); B.add("lead", kalimba(e["m"], e["d"], e["v"] * .55, b * 5 + i + 2, low=0.), e["t"] + .002)
        for i, e in enumerate(line(C, b, REPLY[f])): B.add("reply", st(balafon(e["m"], .12, e["v"], i + b), .25), e["t"]); B.add("reply", st(balafon(e["m"] + 12, .12, e["v"] * .5, i + b + 1), -.25), e["t"] + .004)
        w = [nn(x) for x in (WEB[r1] + " " + WEB[r2]).split()]
        for s, q, v in ((0, 2, .8), (2, 0, .6), (3, 1, .7), (5, 2, .5), (6, 0, .7), (8, 5, .8), (9, 3, .6), (11, 4, .7), (13, 3, .5), (14, 5, .6)): B.add("web", st(thumb(w[q] + 12, .2, v, s + b), (-.7, .7)[s % 2]), C.t(b, s) + .005)
        for s in (2, 10) if b % 2 else (6,): B.add("night", cricket(.8, s + b), C.t(b, s), 1., (-.8, .8)[(s + b) % 2])
    B.add("impact", boom(55, .9), C.t(0)); B.add("impact", S.drum("bob_bass", .99, pitch=-5), C.t(0), 1.2, 0.); B.add("impact", S.drum("ftom", .99, pitch=-3), C.t(0), .9, .2)
    opening(B, H); return B


def opening(B, H):
    """two bars under the narrator: the figure alone, twice, falling on B both times; hands that wake up, a hollow note below"""
    for b, tx in {-2: "0 3 E5 1. | 3 3 C5 .9 | 6 1 E5 .85 | 7 3 F5 1. | 10 5 B4 1.", -1: "0 3 E5 1. | 3 3 C5 .9 | 6 1 E5 .85 | 7 3 F5 1. | 10 3 G#5 1. | 13 1 G#5 .8 | 14 1 A5 .9 | 15 1 B5 1."}.items():
        for i, e in enumerate(line(C, b, tx)): B.add("i_lead", kalimba(e["m"] - 12, e["d"], e["v"], 9 * b + i, ring=.8), max(e["t"], .003)); B.add("i_lead", kalimba(e["m"], e["d"], e["v"] * .6, 9 * b + i + 2, low=0., ring=.8), max(e["t"], .003))
        for s, v, m in ((12, .7, "E4"), (13, .8, "G#4"), (14, .9, "B4")) if b == -2 else (): B.add("i_reply", st(balafon(nn(m), .2, v, s), .3), C.t(b, s))
        H("i_low", "bob_bass", b, "9.....6...7....." if b == -2 else "9..6..7...8.7.8.", 0., -2); H("i_hands", "bob_ten", b, "..4..5......4.5." if b == -2 else "..5..6.4.5.6.7.8", -.35); H("i_hands", "bob_slap", b, "............4..." if b == -2 else "....5...5..56789", .4)
        H("i_wood", "claves", b, "6..5..6...5.5...", .4, -7); H("i_wood", "shekere", b, "..5...5...5...5." if b == -2 else "..5.4.5.4.5.6677", -.4, 2.)
        for s, l, x in (((0, 9.5, "A1"), (10, 5.5, "E2")) if b == -2 else ((0, 9.5, "A1"), (10, 5.2, "E2"))): B.add("i_bass", logbass(nn(x), C.d(b, s, l), v=.8, knock=.5), max(C.t(b, s), .002))
        for s in (2, 6, 10, 14): B.add("i_night", cricket(.8 + .2 * (s % 4), s - b), C.t(b, s), 1., (-.8, .75)[s // 4 % 2])
    for s, p in ((9, 50), (15, 50)): B.add("i_talk", talk(p, p + 7, .32, .9, s), C.t(-1, s) if s > 9 else C.t(-2, s), 1., -.2)
    B.add("i_rise", riser(C.d(-1, 8, 8) - .01, 350, 3800), C.t(-1, 8))


SPEC = {"_": dict(t60=1.2),
    "kick": dict(l=-12.8), "bass": dict(l=-14.4, hp=32, mono=1, dip=(.90, .03, .07), eq=(("peak", 260, .9, -2.5), ("peak", 800, .8, 1.5))), "impact": dict(l=-23, hp=34),
    "clap": dict(l=-20.5, soft=13, hp=180, eq=(("highshelf", 6000, .7, -3.),), room=-14), "low": dict(l=-24, hp=70, eq=(("peak", 280, .8, -4.),), room=-16, dip=(.4, .02, .06)), "mid": dict(l=-24.5, hp=180, eq=(("peak", 300, .8, -5.),), room=-15), "slaps": dict(l=-26.5, hp=260, room=-13), "bell": dict(l=-28.5, hp=400, room=-12), "gourd": dict(l=-29, hp=2500, lp=11000), "hats": dict(l=-32, hp=5500, lp=12000), "talk": dict(l=-25, hp=100, hall=-16),
    "lead": dict(l=-10.4, soft=10, hp=190, eq=(("peak", 300, .8, -3.5), ("peak", 1400, .8, 2.5), ("highshelf", 6500, .7, -2.)), dip=(.12, .02, .06), hall=-17, room=-17, echo=-19), "reply": dict(l=-19.5, hp=200, eq=(("peak", 1200, .8, 1.5),), hall=-16, room=-14, echo=-18), "web": dict(l=-27, hp=280, lp=6000, room=-14, dip=(.25, .02, .08)), "night": dict(l=-40, hp=2500, lp=7000, hall=-6),
    "i_lead": dict(l=-15.5, hp=180, eq=(("highshelf", 5000, .7, 2.),), hall=-10, echo=-14), "i_reply": dict(l=-21, hp=180, hall=-9, echo=-12), "i_low": dict(l=-20, hp=45, hall=-15), "i_hands": dict(l=-22.5, hp=110, hall=-13), "i_wood": dict(l=-27, hp=500, room=-10), "i_bass": dict(l=-18.5, hp=32, mono=1), "i_night": dict(l=-35, hp=2500, lp=7000, hall=-6), "i_talk": dict(l=-23, hp=90, hall=-12), "i_rise": dict(l=-27, hp=300)}
