"""V4 AFRICAN FUNK: 134 BPM, E minor with a flat fifth that turns up where it should not.
The drums speak the funk of Rio, boom . . cha . . cha . boom . boom . cha, on African skins and wood; the bass falls exactly into the holes between the booms. The kalimba shouts the same rhythm, tat-tat-TUM, da-DAH: two knocks up high, a drop to the bottom, two steps up again, and the second time the climb ends on the wrong note; two balafons answer it before the bar is over. From the fifth bar a straight kick joins and everything lifts by a third."""
from afro import *
NAME, BPM = "NODDING_V4_AFRICAN_FUNK", 134; C = Clock(BPM, 8, 14, .535); LUFS, NARR, UNDER = -10.9, "a", -15.3
LEAD = {0: "0 1 B5 1. | 1 1 B5 .78 | 3 2 E5 1. | 6 1 F#5 .88 | 7 1.8 A5 .97",
        1: "0 1 B5 1. | 1 1 B5 .78 | 3 2 E5 1. | 6 1 G5 .88 | 7 1.8 Bb5 .97",
        2: "0 1 D6 1. | 1 1 D6 .78 | 3 2 G5 1. | 6 1 A5 .88 | 7 1.8 C6 .97",
        3: "0 1 C6 1. | 1 1 C6 .78 | 3 2 F5 1. | 6 1 A5 .88 | 7 1.8 Bb5 .97 | 9 1 F5 .9",
        4: "0 1 E6 1. | 1 1 E6 .78 | 3 2 G5 1. | 6 1 B5 .88 | 7 1.8 D6 .97",
        5: "0 1 E6 1. | 1 1 E6 .78 | 3 2 G5 1. | 6 1 Bb5 .88 | 7 1.8 D6 .97 | 9 1 B5 .9",
        6: "0 1 D6 1. | 1 1 D6 .78 | 3 2 E5 1. | 6 1 A5 .88 | 7 1.8 C6 .97 | 9 1 A5 .9",
        7: "0 1 C6 1. | 1 1 C6 .78 | 3 2 F5 1. | 6 1 A5 .88 | 7 1.8 B5 .97 | 9 3 E5 1."}
REPLY = {0: "10 1 B4 .9 | 12 1 D5 1. | 13 1 B4 .75 | 14 1 A4 .95 | 15 1 G4 .85", 1: "10 1 Bb4 .9 | 12 1 D5 1. | 13 1 Bb4 .75 | 14 1 A4 .95 | 15 1 G4 .85", 2: "10 1 C5 .9 | 12 1 E5 1. | 13 1 C5 .75 | 14 1 B4 .95 | 15 1 A4 .85", 3: "",
         4: "10 1 E5 .95 | 11 1 D5 .8 | 12 1 B4 1. | 14 1 G4 .85 | 15 1 A4 .95", 5: "10 1 D5 .95 | 11 1 Bb4 .8 | 12 1 A4 1. | 14 1 G4 .85 | 15 1 Bb4 .95", 6: "10 1 C5 .95 | 11 1 E5 .85 | 12 1 G5 1. | 14 1 E5 .85 | 15 1 D5 .95", 7: ""}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5]
BASS = {0: "2 1.7 E2 1. | 4 1.6 E1 1. | 6 1.8 G1 1. >E1 | 11 .9 E2 .95 | 12.5 1.2 D2 .95 | 14 1.9 B1 1. >E1",
        1: "2 1.7 E2 1. | 4 1.6 E1 1. | 6 1.8 Bb1 1. >G1 | 10 1.7 E2 1. | 13 .9 F2 .95 | 14 1.9 E2 1. >B1",
        2: "2 1.7 C2 1. | 4 1.6 C2 1. | 6 1.8 A1 1. >C2 | 11 .9 G2 .9 | 12.5 1.2 E2 .95 | 14 1.9 C2 1. >A1",
        3: "2 1.7 F2 1. | 4 1.6 F1 1. | 6 1.8 A1 1. >F1 | 10 1.8 B1 1. >F1 | 13 .9 B1 .95 | 14 .9 B1 1. | 15 .9 D2 1."}
BASS |= {4: "2 1.6 E1 1. | 3.5 .5 E2 .6 | 6 1.7 E1 1. | 7.5 .5 E2 .6 | 10 1.7 G1 1. | 13 .9 D2 .85 | 14 1.9 B1 1. >E1", 5: "2 1.6 E1 1. | 3.5 .5 E2 .6 | 6 1.7 G1 1. | 7.5 .5 G2 .6 | 10 1.7 Bb1 1. | 13 .9 F2 .9 | 14 1.9 E2 1. >C2",
         6: "2 1.6 C2 1. | 3.5 .5 C3 .6 | 6 1.7 C2 1. | 7.5 .5 G1 .7 | 10 1.7 A1 1. | 13 .9 A1 .85 | 14 1.9 B1 1. >F1", 7: BASS[3]}
CH = {0: "E4 G4 B4 D5", 1: "E4 G4 Bb4 D5", 2: "E4 G4 A4 C5", 3: "F4 A4 B4 D5"}; CH |= {k + 4: v for k, v in CH.items()}
K = {0: (0, 8, 10), 1: (0, 8, 11), 2: (0, 8, 10), 3: (0, 8, 12), 4: (0, 4, 8, 10, 12), 5: (0, 4, 8, 11, 12), 6: (0, 4, 8, 10, 12), 7: (0, 4, 8)}; CLP = {0: (3, 6, 12), 1: (3, 6, 12, 14), 2: (3, 6, 12), 3: (3, 6)}; CLP |= {4: (3, 6, 12), 5: (3, 6, 12, 15), 6: (3, 6, 12), 7: (3, 6)}
KICKS = [C.t(b, s) for b in range(C.bars) for s in K[FORM[b]]]


def play():
    B = Bus(C.n); FO = FORM[: C.bars]; H = Hands(B, C, "v4c"); k = kick(52, .27, .45, .30, g=1.55)
    for t in KICKS: B.add("kick", k, t)
    bassline(B, C, BASS, FO, FB + "FM Slap", -5.)
    for b, f in enumerate(FO):
        for j, s in enumerate(CLP[f]): B.add("clap", back(b * 4 + j, 1. if s in (3, 6, 12) else .55, .75, .5, .7), C.t(b, s))
        # skins: djembe and the three drums of Ghana talk in sixteenths, never the same two bars running
        H("skin", "djembe", b, ("5.37.5358.37.537", "5.37.5358.35.878", "53.7.53.8.375.37", "5.37.53.........", "5.37.5378.37.578", "7.37.5378.375878", "53.7.5378.37.537", "5.37.53.........")[f], -.35, 1.)
        H("skin", "bob_ten", b, ("..6..4..6..5..6.", "..6..4..6.5..7.5", ".5..6..5..6..67.", "..6..4..")[b % 3 if f % 4 < 3 else 3], .45); H("low", "bob_bass", b, ("7..5......7..5..", "7..5.......7..6.")[b % 2] if f % 4 < 3 else "7..5....", 0., -1)
        H("bell", "agogo_h", b, ("8..6....6..7....", "8..6....6...7.6.")[b % 2], .4, 0, .8); H("bell", "agogo_l", b, ("......7......6.7", "......7...6....7")[b % 2], .4, 0, .8)
        H("wood", "claves", b, "..5..6....6..5..", -.4, -7); H("wood", "log_h", b, ("....6..6...6....", ".6..6....6.6..6.")[b % 2], -.3, 3); H("wood", "wood", b, ".4.4.4.4.4.4.4.5", .55, -3, .6)
        H("gourd", "shekere", b, "4.7.4.7.4.7.4.7.", .2, 2., 1., 0, .003); H("gourd", "egg", b, "6365636563656367", -.35, 0, .9, 0, .003)
        for s in (2, 6, 10, 14): B.add("hats", st(ohh(1., d=.09), .15), C.t(b, s))
        if f == 3: fill(B, C, b, "9 tom_h 3 .9 -.4 | 10 tom_h 3 .7 -.4 | 11 tom_h -1 .95 -.1 | 12 sn 0 1. 0 | 12 djembe 5 .9 .3 | 13 ftom 4 .85 .2 | 14 sn 0 .9 0 | 14.5 sn 0 .6 0 | 15 ftom -1 1. .35")
        elif f == 7: fill(B, C, b, "9 sn 0 .6 0 | 9.5 sn 0 .7 0 | 10 tom_h 4 .95 -.4 | 11 tom_h 0 .95 -.2 | 12 sn 0 1. 0 | 12.67 ftom 5 .85 .1 | 13.33 ftom 2 .9 .25 | 14 ftom -2 1. .4 | 15 sn 0 1. 0")
        elif f in (1, 5): fill(B, C, b, "13 ftom 5 .7 .3 | 15 ftom 0 .9 .3")
        for i, e in enumerate(line(C, b, LEAD[f])): B.add("lead", thumbs(e["m"], e["d"], e["v"], b * 5 + i), e["t"]); B.add("dub", st(balafon(e["m"], .12, e["v"], b + i), .1), e["t"] + .002)
        for i, e in enumerate(line(C, b, REPLY[f])): mallet2(B, "reply", e, i + b, second=12 if f < 4 else 5)
        web(B, C, b, CH[f], ("0.2.31.20.2.31.2", "02.1.32.0.21.3.2")[b % 2], v=.8)
    B.add("impact", boom(46, .7), C.t(0)); B.add("impact", crash(), C.t(0), .5); B.add("impact", S.drum("ftom", .99, pitch=-4), C.t(0), 1., 0.)
    # under the narrator: the hook itself, the wood and the skins, the bass already bouncing
    ib = {0: BASS[0], 1: BASS[1]}; bassline(B, C, ib, [0, 1], FB + "FM Slap", -8., -2, "i_bass"); B["i_bass"] = opened(B["i_bass"], C, 350, 1800)
    for b, tx, rp in ((-2, LEAD[0], REPLY[0]), (-1, LEAD[1], "10 1 Bb4 .9 | 11 1 D5 1.")):
        for i, e in enumerate(line(C, b, tx)): B.add("i_lead", thumbs(e["m"], e["d"], e["v"], 9 + 5 * b + i), max(e["t"], .002))
        for i, e in enumerate(line(C, b, rp)): mallet2(B, "i_reply", e, i, second=12)
        H("i_skin", "djembe", b, "5..5..5.6..5.5.5" if b == -2 else "5.35.35.6.5.....", -.3, 1.); H("i_skin", "bob_ten", b, "..6..4..6..5..6.", .4); H("i_wood", "claves", b, "7..7..7...7.7...", .3, -7); H("i_wood", "shekere", b, "4.7.4.7.4.7.4.7.", -.3, 2.); H("i_wood", "egg", b, "6365636563656367", .4)
        for s in (0, 8, 10): B.add("i_kick", lp(k, 700), C.t(b, s))
        for s in (3, 6, 12) if b == -2 else (3, 6): B.add("i_clap", back(s, .8), C.t(b, s))
    fill(B, C, -1, "12 tom_h 3 .8 -.4 | 13 tom_h -1 .85 -.1 | 14 ftom 4 .9 .2 | 15 ftom 0 1. .3", "i_fill"); roll(B, C, -1, 12, 16, "sn", .4, 1., 1., "i_fill", g=.8)
    B.add("i_rise", rise(C.d(-1, 8, 8) - .01), C.t(-1, 8)); return B


SPEC = {"_": dict(t60=.9),
    "kick": dict(l=-12.6), "bass": dict(l=-11.6, hp=32, mono=1, dip=(.90, .03, .035)), "impact": dict(l=-23, hp=34),
    "clap": dict(l=-17.0, soft=13, hp=170, room=-15), "skin": dict(l=-22.5, hp=140, room=-15, dip=(.3, .02, .05)), "low": dict(l=-25, hp=60, lp=2500, dip=(.5, .03, .06)), "bell": dict(l=-28.5, hp=600, lp=9000, room=-12, hall=-18), "wood": dict(l=-28, hp=400, room=-12), "gourd": dict(l=-27, hp=2500, lp=12000), "hats": dict(l=-27, hp=5500, lp=13500), "fill": dict(l=-16.5, hp=65, soft=14, room=-13),
    "lead": dict(l=-13.6, soft=10, hp=200, eq=(("peak", 300, .8, -3.), ("peak", 1600, .8, 2.)), dip=(.10, .02, .05), room=-16, echo=-20, hall=-21), "dub": dict(l=-19, hp=300, room=-15), "reply": dict(l=-17.6, hp=220, room=-13, hall=-19, echo=-20), "web": dict(l=-30, hp=350, lp=6500, room=-14, dip=(.25, .02, .08)),
    "i_lead": dict(l=-15., hp=180, hall=-14, echo=-16), "i_reply": dict(l=-20, hp=200, hall=-13), "i_bass": dict(l=-18.5, hp=32, mono=1), "i_skin": dict(l=-23, hp=120, room=-12), "i_wood": dict(l=-28, hp=500, room=-10), "i_kick": dict(l=-20), "i_clap": dict(l=-25, hp=200, room=-10), "i_fill": dict(l=-25, hp=70, room=-10), "i_rise": dict(l=-30, hp=300)}
GROOVE = ("kick", "bass", "clap", "skin", "low", "bell", "wood", "gourd", "hats", "fill", "impact")
