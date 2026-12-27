"""V6 DARK AFRO HOUSE: 130 BPM, F minor, deep swing.
One figure, long, long, short-LONG, short-long, that walks down by thirds, F minor, D flat, B flat minor, and then rests on the wrong floor, G flat. Kalimba and marimba sing it together with a soft synthesizer behind them; balafon and thumb pianos play only in its gaps, so that the two make one line. Four on the floor, a deep bass that leans on the off-beats, layers of skin, wood and gourd."""
from afro import *
NAME, BPM = "NODDING_V6_DARK_AFRO_HOUSE", 130; C = Clock(BPM, 8, 14, .56); LUFS, NARR, UNDER = -10.9, "a", -15.3
LEAD = {0: "0 2.8 C6 1. | 3 2.5 Ab5 .92 | 6 1 Bb5 .85 | 7 3.4 C6 1. | 11 1 F5 .85 | 12 3 G5 .97",
        1: "0 2.8 Ab5 1. | 3 2.5 F5 .92 | 6 1 G5 .85 | 7 3.4 Ab5 1. | 11 1 C5 .85 | 12 3 Eb5 .97",
        2: "0 2.8 F5 1. | 3 2.5 Db5 .92 | 6 1 Eb5 .85 | 7 3.4 F5 1. | 11 1 Bb5 .9 | 12 3 C6 1.",
        3: "0 2.8 Db6 1. | 3 2.5 Bb5 .92 | 6 1 C6 .85 | 7 3.4 Gb5 1. | 11 1 G5 .85 | 12 3 E5 1.",
        4: "0 2.8 Eb6 1. | 3 2.5 C6 .92 | 6 1 Db6 .85 | 7 3.4 Eb6 1. | 11 1 Ab5 .85 | 12 3 Bb5 .97",
        5: "0 2.8 Db6 1. | 3 2.5 Ab5 .92 | 6 1 Bb5 .85 | 7 3.4 Db6 1. | 11 1 F5 .85 | 12 3 Ab5 .97",
        6: "0 2.8 Bb5 1. | 3 2.5 F5 .92 | 6 1 Ab5 .85 | 7 3.4 Bb5 1. | 11 1 Db6 .9 | 12 3 F6 1.",
        7: "0 2.8 Gb5 1. | 3 2.5 Bb5 .92 | 6 1 C6 .85 | 7 3.4 Db6 1. | 11 1 C6 .85 | 12 3 E5 1."}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5]
def bl(r, q, x, y): o = r[:-1] + str(int(r[-1]) + 1); return f"2 1.7 {r} 1. | 6 1.7 {r} 1. | 7.6 .4 {o} .55 | 10 1.7 {q} 1. | 13 .8 {x} .75 | 14 1.9 {y} 1."
BASS = {0: bl("F1", "C2", "Eb2", "C2"), 1: bl("Db2", "Ab1", "Db2", "C2"), 2: bl("Bb1", "F1", "Ab1", "Bb1"), 3: "2 1.7 Gb1 1. | 6 1.7 Gb1 1. | 7.6 .4 Gb2 .55 | 10 1.7 C2 1. | 13 .8 Bb1 .75 | 14 .95 G1 1. | 15 .9 E1 .95"}
BASS |= {4: bl("F1", "C2", "Ab1", "C2"), 5: bl("Db2", "Ab1", "F2", "Eb2"), 6: bl("Bb1", "F1", "Db2", "Bb1"), 7: BASS[3]}
CH = {0: "F4 Ab4 C5 Eb5", 1: "F4 Ab4 Db5 Eb5", 2: "F4 Bb4 Db5 F5", 3: "Gb4 Bb4 Db5 F5"}; CH |= {k + 4: v for k, v in CH.items()}; PD = {0: "F3 C4 Ab4", 1: "F3 Db4 Ab4", 2: "F3 Db4 Bb4", 3: "Gb3 Db4 Bb4"}; PD |= {k + 4: v for k, v in PD.items()}
KICKS = [C.t(b, s) for b in range(C.bars) for s in ((0, 4, 8, 12) if FORM[b] not in (3, 7) else (0, 4, 8, 12, 15))]


def play():
    B = Bus(C.n); FO = FORM[: C.bars]; H = Hands(B, C, "v6c"); k = kick(50, .30, .32, .24, g=1.4)
    for t in KICKS: B.add("kick", k, t)
    bassline(B, C, BASS, FO, "patches_3rdparty/Nick Moritz/Basses/Striply Saw", -6.)
    L = evs(C, LEAD, FO); B.add("soft", stack([("patches_factory/Plucks/Woody", 0, 0), ("patches_factory/Polysynths/Megasynth 2", 0, -4)], L, C, BPM), 0); B.add("stab", stack([("patches_factory/Polysynths/Reset", 0, 0)], chords(C, PD, FO, ((3, .9, .8), (6, .9, 1.), (10, 1.6, .9))), C, BPM), 0)
    for b, f in enumerate(FO):
        for j, s in enumerate((4, 12)): B.add("clap", back(b * 2 + j, 1., .45, .5, .7), C.t(b, s))
        H("conga", "conga", b, ("..7..5.7..7...78", "..7...75.57..5.8", "..7..5.7..75..78")[b % 3], .35); H("conga", "conga_m", b, "5..4..5.4..45...", .35, 0, .8); H("conga", "tumba", b, (".......6......7.", "......6.......76")[b % 2], .1)
        H("skin", "djembe", b, ("5..4.35.5.4..3.5", "5.34..5.5.34.6.6", "5..4.35.5.34.5.7", "5.34.35.5.346788")[f % 4], -.4, 0.); H("skin", "bob_ten", b, ("...6..5....6..5.", "..5..6...5..6..5")[b % 2], .55, 1); H("low", "bob_bass", b, ("7.....6...7..5..", "7..5..6...7...6.")[b % 2], 0., -2)
        H("wood", "cross", b, "7..7..7...7.7...", -.2, 1, .9); H("wood", "log_h", b, ("..6..5....6..5.6", ".5..6..5.6..5...")[b % 2], .5, 1); H("wood", "agogo_l", b, ("......6.......5.", "..5.......6.....")[b % 2], -.5, 0, .5)
        H("gourd", "egg", b, "5386538653865387", -.35, 0, 1., 0, .003); H("gourd", "shekere", b, "..6...7...6...7.", .3, 0., 1., 0, .004); H("gourd", "cab", b, ("...5..5....5..5.", ".5...5...5...5.5")[b % 2], .55, 0, .8)
        for s in (2, 6, 10, 14): B.add("hats", st(ohh(1., d=.14), .1), C.t(b, s))
        if b % 2: B.add("talk", talk(53, 60, .28, .9, b), C.t(b, 9), 1., -.3); B.add("talk", talk(60, 53, .26, .8, b + 1), C.t(b, 13), 1., -.3)
        if f == 3: fill(B, C, b, "13 ftom 4 .8 .3 | 14 ftom 1 .85 .2 | 15 ftom -2 .95 0")
        elif f == 7: fill(B, C, b, "11 tom_h 3 .8 -.3 | 12.67 tom_h 0 .85 -.1 | 13.33 ftom 4 .9 .1 | 14 ftom 2 .9 .2 | 15 ftom -2 1. .3")
        elif f == 5: fill(B, C, b, "14 tom_h 2 .7 -.3 | 15 ftom 2 .8 .2")
        for i, e in enumerate(line(C, b, LEAD[f])): B.add("lead", thumbs(e["m"], e["d"], e["v"], b * 5 + i), e["t"]); B.add("dub", st(marimba(e["m"] - 12, e["d"], e["v"], b + i, body=.3), -.1), e["t"] + .002); B.add("dub", st(marimba(e["m"], e["d"], e["v"] * .6, b + i + 1), .15), e["t"] + .003)
        c = ns(CH[f])                                                  # the gaps of the tune, and only the gaps
        for i, (s, q, v) in enumerate(((2, 2, .8), (5, 3, .85), (9, 1, .85), (10, 2, .95), (14, 3, .8), (15, 1, .95)) if b % 2 == 0 else ((2, 3, .8), (5, 1, .85), (8, 2, .7), (10, 3, .95), (14, 2, .85), (15, 0, .95))): B.add("bal", st(balafon(c[q], .12, v, i + b), .35), C.t(b, s)); B.add("bal", st(balafon(c[q] - 5 if c[q] - 5 in c else c[max(q - 1, 0)], .12, v * .6, i + b + 1), -.35), C.t(b, s) + .005)
        web(B, C, b, CH[f], ("0.21.32.0.21.32.", ".13.2.10.13.2.12")[b % 2], v=.8, oct=1 if f > 3 else 0)
    B.add("impact", boom(44, .8), C.t(0)); B.add("impact", crash(1.8), C.t(0), .45)
    bassline(B, C, {0: BASS[0], 1: BASS[3]}, [0, 1], "patches_3rdparty/Nick Moritz/Basses/Striply Saw", -9., -2, "i_bass"); B["i_bass"] = opened(B["i_bass"], C, 300, 1500)
    for b, f in ((-2, 0), (-1, 3)):
        for i, e in enumerate(line(C, b, LEAD[f])): B.add("i_lead", thumbs(e["m"], e["d"], e["v"], b * 5 + i), max(e["t"], .002)); B.add("i_dub", st(marimba(e["m"] - 12, e["d"], e["v"], i, body=.3), -.1), max(e["t"], .002))
        c = ns(CH[f])
        for i, (s, q, v) in enumerate(((2, 2, .8), (5, 3, .85), (9, 1, .85), (10, 2, .95), (14, 3, .8), (15, 1, .95))): B.add("i_bal", st(balafon(c[q], .12, v, i), .35), C.t(b, s))
        H("i_skin", "djembe", b, "5..4.35.5.4..3.5" if b == -2 else "5.34.35.5.346788", -.35, 0.); H("i_skin", "conga", b, "..7..5.7..7...78", .35); H("i_wood", "cross", b, "7..7..7...7.7...", -.2, 1); H("i_wood", "egg", b, "5386538653865387", .35)
        for s in (0, 4, 8, 12) if b == -2 else (0, 4, 8): B.add("i_kick", lp(k, 600), C.t(b, s))
        for s in (4, 12): B.add("i_clap", back(s, .8), C.t(b, s))
    fill(B, C, -1, "13 ftom 4 .85 .3 | 14 ftom 1 .9 .2 | 15 ftom -2 1. 0", "i_fill"); B.add("i_rise", rise(C.d(-1, 8, 8) - .01), C.t(-1, 8)); return B


SPEC = {"_": dict(t60=1.6),
    "kick": dict(l=-12.4), "bass": dict(l=-11.4, hp=30, mono=1, dip=(.90, .03, .035)), "impact": dict(l=-23, hp=34), "clap": dict(l=-18.3, soft=13, hp=170, room=-14, hall=-20),
    "conga": dict(l=-22.5, hp=110, room=-15), "skin": dict(l=-24.5, hp=140, room=-14, dip=(.25, .02, .05)), "low": dict(l=-25, hp=55, lp=2500, dip=(.6, .03, .07)), "wood": dict(l=-27, hp=400, room=-12, hall=-18), "gourd": dict(l=-26, hp=2500, lp=12000), "hats": dict(l=-25.5, hp=5500, lp=13500), "talk": dict(l=-27, hp=100, hall=-15), "fill": dict(l=-19.5, hp=65, soft=14, room=-13),
    "lead": dict(l=-13.6, soft=10, hp=200, eq=(("peak", 300, .8, -3.), ("peak", 1500, .8, 1.5)), dip=(.12, .02, .06), hall=-19, echo=-18), "dub": dict(l=-18.5, hp=180, hall=-16), "soft": dict(l=-21, hp=250, lp=6000, wide=2, hall=-14, echo=-15, dip=(.3, .03, .12)), "bal": dict(l=-19, hp=220, room=-14, hall=-19), "web": dict(l=-27, hp=350, lp=7000, room=-14, echo=-18, dip=(.3, .02, .08)), "stab": dict(l=-21, hp=180, lp=3500, wide=2, dip=(.6, .03, .14), hall=-16),
    "i_lead": dict(l=-15., hp=180, hall=-11, echo=-14), "i_dub": dict(l=-20, hp=160, hall=-13), "i_bal": dict(l=-22, hp=200, hall=-13), "i_bass": dict(l=-18.5, hp=30, mono=1), "i_skin": dict(l=-24, hp=110, room=-12), "i_wood": dict(l=-29, hp=500, room=-10), "i_kick": dict(l=-19.5), "i_clap": dict(l=-27, hp=200, room=-10), "i_fill": dict(l=-25, hp=65, room=-10), "i_rise": dict(l=-30, hp=300)}
GROOVE = ("kick", "bass", "clap", "conga", "skin", "low", "wood", "gourd", "hats", "talk", "fill", "impact")
