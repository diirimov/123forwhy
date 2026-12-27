"""V5 JUNGLE GROOVE: 136 BPM, C minor.
Rolling drums that never sit down: a straight kick, the broken low drum of a dance circle across it, djembe and congas in sixteenths, two shakers. An elastic bass that stretches from note to note. A wooden flute flips up a fourth and falls back, G C G B flat, and ends somewhere else in every bar; the marimba pulls in threes against the four of the kick. In bar 5 the flute comes in late on purpose."""
from afro import *
NAME, BPM = "NODDING_V5_JUNGLE_GROOVE", 136; C = Clock(BPM, 8, 14, .53); LUFS, NARR, UNDER = -10.9, "a", -15.3
LEAD = {0: "0 1.7 G5 1. s | 2 1 C6 .9 g | 3 1 G5 .85 | 4 1.7 Bb5 1. | 6 1 G5 .85 | 7 2.6 F5 1. | 10 1 Eb5 .85 | 11 1 C5 .9 | 12 2.6 F5 1. s",
        1: "0 1.7 G5 1. s | 2 1 C6 .9 g | 3 1 G5 .85 | 4 1.7 Bb5 1. | 6 1 G5 .85 | 7 2.6 F5 1. | 10 1 G5 .85 | 11 1 Bb5 .9 | 12 2.6 Eb6 1. s",
        2: "0 1.7 Ab5 1. s | 2 1 C6 .9 g | 3 1 Ab5 .85 | 4 1.7 Bb5 1. | 6 1 Ab5 .85 | 7 2.6 F5 1. | 10 1 Eb5 .85 | 11 1 C5 .9 | 12 2.6 Eb5 1. f",
        3: "0 1.7 Ab5 1. s | 2 1 Db6 .9 g | 3 1 Ab5 .85 | 4 1.7 B5 1. | 6 1 Ab5 .85 | 7 1 G5 .95 | 9 1 F5 .85 | 10 1 G5 .9 | 11 1 B5 .95 | 12 2.4 D6 1. g",
        4: "2 1 C6 1. g | 3 1 G5 .85 | 4 1.7 Bb5 1. | 6 1 C6 .9 | 7 1 Eb6 1. | 8 1.8 C6 .95 <Eb6 | 10 1 G5 .85 | 11 1 Bb5 .9 | 12 1 F5 .85 | 13 1 G5 .9 | 14 1.7 C6 1. s",
        5: "2 1 Eb6 1. g | 3 1 Bb5 .85 | 4 1.7 C6 1. | 6 1 Eb6 .9 | 7 1 F6 1. | 8 1.8 Eb6 .95 <F6 | 10 1 Bb5 .85 | 11 1 C6 .9 | 12 1 G5 .85 | 13 1 Bb5 .9 | 14 1.7 Eb5 1. f",
        6: "0 1.7 Ab5 1. s | 2 1 C6 .9 g | 3 1 Ab5 .85 | 4 1.7 Eb6 1. | 6 1 C6 .85 | 7 2.6 Ab5 1. | 10 1 F5 .85 | 11 1 Ab5 .9 | 12 2.6 C6 1. f",
        7: "0 1.7 Ab5 1. s | 2 1 Db6 .9 g | 3 1 Ab5 .85 | 4 1.7 B5 1. | 6 1 G5 .85 | 7 1 F5 .9 | 8 1 G5 .9 | 9 1 B5 1. | 10 4 C6 1. s"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5]
def bl(r, x, y, z): o = r[:-1] + str(int(r[-1]) + 1); return f"2 .95 {r} 1. | 3 .9 {o} .72 | 6 1.8 {r} 1. >{x} | 10 .95 {r} 1. | 11 .9 {o} .72 | 13 .8 {y} .75 | 14 1.9 {y} 1. >{z}"
BASS = {0: bl("C2", "Bb1", "Bb1", "Eb2"), 1: bl("Eb2", "C2", "C2", "Ab1"), 2: bl("Ab1", "C2", "C2", "Db2"),
        3: "2 .95 Db2 1. | 3 .9 Db3 .72 | 5 .9 Db2 .85 | 7 1.7 Ab1 1. >G1 | 10 1.7 G1 1. | 14 .9 B1 1. | 15 .9 D2 1."}
BASS |= {4: "2 .95 C2 1. | 3 .9 C3 .8 | 6 1.8 Bb1 1. >C2 | 8.5 .5 C2 .6 | 10 .95 C2 1. | 11 .9 Eb2 .85 | 13 .9 F2 .85 | 14 1.9 G2 1. >Eb2", 5: "2 .95 Eb2 1. | 3 .9 Eb3 .8 | 6 1.8 C2 1. >Eb2 | 8.5 .5 Eb2 .6 | 10 .95 Eb2 1. | 11 .9 F2 .85 | 13 .9 Eb2 .85 | 14 1.9 C2 1. >Ab1", 6: BASS[2], 7: BASS[3]}
CH = {0: "C4 Eb4 G4 C5", 1: "Bb3 Eb4 G4 Bb4", 2: "C4 Eb4 Ab4 C5", 3: "C#4 F4 Ab4 C5"}; CH |= {4: CH[0], 5: CH[1], 6: CH[2], 7: CH[3]}
MAR = {0: "0 2 | 3 3 | 6 1 | 8 2 | 11 3 | 14 2 | 15 1", 1: "0 2 | 3 3 | 6 1 | 8 3 | 10 2 | 11 3 | 14 1 | 15 2", 2: "0 3 | 3 2 | 5 1 | 6 3 | 9 2 | 11 1 | 14 3 | 15 3", 3: "0 3 | 3 3 | 6 2 | 9 3 | 12 3"}
K = {0: (0, 4, 8, 12), 1: (0, 4, 8, 12, 15), 2: (0, 4, 8, 12), 3: (0, 3, 6, 9, 12), 4: (0, 4, 8, 12), 5: (0, 4, 8, 11, 12), 6: (0, 4, 8, 12, 14), 7: (0, 3, 6, 9)}
KICKS = [C.t(b, s) for b in range(C.bars) for s in K[FORM[b]]]


def play():
    B = Bus(C.n); FO = FORM[: C.bars]; H = Hands(B, C, "v5c"); k = kick(54, .24, .45, .30, g=1.6)
    for t in KICKS: B.add("kick", k, t)
    bassline(B, C, BASS, FO, FB + "Rubber Bass", -4.)
    for b, f in enumerate(FO):
        for j, s in enumerate((4, 12) if f not in (3, 7) else (4,)): B.add("clap", back(b * 2 + j, 1., .55, .5, .8), C.t(b, s))
        for s, v in {1: ((7, .35), (15, .4)), 4: ((7, .4),), 5: ((7, .4), (10, .4), (15, .55))}.get(f, ((7, .35),)): B.add("ghost", hp(S.drum("sn", v, idx=b + s, length=.12), 250), C.t(b, s), v)
        # the circle: low broken drum, two djembes in relay, congas with open tones, the high Ghana drum on top
        H("low", "ftom", b, ("9..7..5...8.7...", "9..7..5...8..7.6", "9..7..7..5.8..7.", "9..9..9..9..", "9..7..5.7.8.7...", "9..7..5.7.8..7.7")[f % 6], 0., -2, .9); H("low", "bob_bass", b, ("...7..6....7..7.", "..6..7..6..7.6..")[b % 2], -.2, 1, .8)
        H("skin", "djembe", b, ("6353735363537357", "6353735365537378", "6335733563357335", "8338338338337789", "6353735367537357", "6553735365737878")[f % 6], -.4, 2.)
        H("skin", "bob_ten", b, ("..7..5.7..7..57.", ".5.7..75.5.7..76", "..7..77..7..7.7.")[b % 3], .5, 2); H("conga", "conga", b, ("..7...76..7...78", "..7..6.7..7..678")[b % 2], .3); H("conga", "conga_m", b, "5..45...5..45...", .3, 0, .8)
        H("slaps", "bob_slap", b, ("....6..6....6.6.", "..6....6.6..6..7")[b % 2], -.55)
        H("gourd", "egg", b, "8465846584658467", .4, 0, 1., 0, .002); H("gourd", "shekere", b, "..7...7...7...7.", -.2, 1., 1., 0, .003); H("gourd", "cab", b, "5.355.355.355.35", -.5, 0, .8, 0, .003)
        H("wood", "claves", b, "7..7..7...7.7...", .45, -6); H("wood", "log_h", b, ("..6..6.6..6..6.6", ".6.6..6..6.6..6.")[b % 2], -.45, 5, .9); H("wood", "agogo_h", b, ("7...7.6.7...7.66", "7.6.7...7.6.7.6.")[b % 2], .2, 0, .5)
        for s in range(16):
            if s % 4 == 2: B.add("hats", st(ohh(1., d=.10), .1), C.t(b, s))
            elif s % 2: B.add("hats", st(chh(s + b, .5), -.3), C.t(b, s))
        if f == 3: fill(B, C, b, "12 tom_h 4 .95 -.4 | 13 tom_h 1 .9 -.2 | 14 ftom 5 .95 .15 | 14.5 ftom 5 .7 .15 | 15 ftom 1 1. .35")
        elif f == 7: fill(B, C, b, "10 djembe 4 .9 -.4 | 11 djembe 4 .8 -.4 | 12 tom_h 4 .95 -.3 | 12.67 tom_h 2 .9 -.1 | 13.33 ftom 6 .95 .1 | 14 ftom 3 .95 .3 | 14.67 ftom 0 1. .4 | 15.33 ftom -3 1. .4")
        elif f in (1, 5): fill(B, C, b, "14 tom_h 5 .8 -.3 | 15 tom_h 1 .9 0")
        for i, e in enumerate(line(C, b, LEAD[f])): B.add("lead", lowflute(e["m"], e["d"] * .93, e["v"], b * 5 + i, e["frm"], e["fl"]), max(e["t"] - .004, 0)); B.add("dub", st(balafon(e["m"] - 12, .12, e["v"], b + i), .1), e["t"] + .002)
        c = ns(CH[f])
        for i, q in enumerate(MAR[f % 4].split("|")): s, x = q.split(); x = int(x); [B.add("mar", st(marimba(c[z], .16, .95 - .25 * (j == 1), i + b, ring=.24), p), C.t(b, float(s)) + .004 * j) for j, (z, p) in enumerate(((x, .35), (x - 1, -.35)))]
        web(B, C, b, CH[f], ("1.3.2.1.3.2.1.32", ".2.13.2.13.2.1.3")[b % 2], v=.8, oct=1)
    B.add("impact", boom(49, .7), C.t(0)); B.add("impact", crash(), C.t(0), .5); B.add("impact", S.drum("ftom", .99, pitch=-4), C.t(0), 1.2, 0.)
    bassline(B, C, BASS, [0, 1], FB + "Rubber Bass", -7., -2, "i_bass"); B["i_bass"] = opened(B["i_bass"], C, 350, 1800)
    for b, f in ((-2, 0), (-1, 3)):
        for i, e in enumerate(line(C, b, LEAD[f])): B.add("i_lead", lowflute(e["m"], e["d"] * .93, e["v"], b * 5 + i, e["frm"], e["fl"]), max(e["t"] - .004, .001)); B.add("i_dub", st(balafon(e["m"] - 12, .12, e["v"], i), .1), max(e["t"], .002))
        c = ns(CH[f])
        for i, q in enumerate(MAR[0].split("|")): s, x = q.split(); B.add("i_mar", st(marimba(c[int(x)], .16, .9, i, ring=.24), .3), max(C.t(b, float(s)), .001))
        H("i_skin", "djembe", b, "6..5..6.6..5..6." if b == -2 else "6353735363537789", -.35, 2.); H("i_skin", "bob_ten", b, "..6..5.6..6..56.", .4, 2); H("i_low", "ftom", b, "9..7..5...8.7...", 0., -2); H("i_wood", "egg", b, "8465846584658467", .4); H("i_wood", "claves", b, "7..7..7...7.7...", .3, -6)
        for s in (0, 4, 8, 12) if b == -2 else (0, 4, 8): B.add("i_kick", lp(k, 700), C.t(b, s))
        for s in (4, 12): B.add("i_clap", back(s, .8), C.t(b, s))
    fill(B, C, -1, "12 tom_h 4 .85 -.4 | 13 tom_h 1 .9 -.2 | 14 ftom 5 .95 .15 | 15 ftom 1 1. .35", "i_fill"); B.add("i_rise", rise(C.d(-1, 8, 8) - .01), C.t(-1, 8)); return B


SPEC = {"_": dict(t60=1.0),
    "kick": dict(l=-12.6), "bass": dict(l=-11.6, hp=32, mono=1, dip=(.90, .03, .035)), "impact": dict(l=-23, hp=34), "clap": dict(l=-17.5, soft=13, hp=170, room=-15), "ghost": dict(l=-31, room=-14),
    "low": dict(l=-22.5, hp=60, lp=4000, dip=(.6, .03, .06), room=-17), "skin": dict(l=-22.5, hp=150, room=-15, dip=(.25, .02, .05)), "conga": dict(l=-23.5, hp=110, room=-16), "slaps": dict(l=-27, hp=300, room=-13), "wood": dict(l=-28, hp=450, lp=9500, room=-12), "gourd": dict(l=-26., hp=2500, lp=12000), "hats": dict(l=-26, hp=5500, lp=13500), "fill": dict(l=-18.0, hp=65, soft=14, room=-13),
    "lead": dict(l=-13.2, soft=10, hp=300, eq=(("peak", 3000, .8, -1.5),), dip=(.08, .02, .05), room=-17, hall=-16, echo=-18), "dub": dict(l=-19, hp=300, room=-15), "mar": dict(l=-19, hp=200, room=-15, dip=(.25, .02, .06)), "web": dict(l=-27, hp=500, lp=7000, room=-14),
    "i_lead": dict(l=-15.2, hp=280, hall=-12, echo=-14), "i_dub": dict(l=-22.5, hp=280, hall=-13), "i_mar": dict(l=-21, hp=180, room=-12), "i_bass": dict(l=-18.5, hp=32, mono=1), "i_skin": dict(l=-22.5, hp=130, room=-12), "i_low": dict(l=-23, hp=60, room=-14), "i_wood": dict(l=-28, hp=600, room=-10), "i_kick": dict(l=-20), "i_clap": dict(l=-26, hp=200, room=-10), "i_fill": dict(l=-25, hp=70, room=-10), "i_rise": dict(l=-30, hp=300)}
GROOVE = ("kick", "bass", "clap", "ghost", "low", "skin", "conga", "slaps", "wood", "gourd", "hats", "fill", "impact")
