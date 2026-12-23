"""THE WEREWOLF MEDICINE, the full soundtrack. Version B (WEREWOLF FUNK) grown to 31 bars + a last hit: 126 beats at 112 BPM = 67.500 s = 4050 frames.
Bars 1-7 are the approved demo, played by its own frozen code. Everything after is made of its cells: the howl, the question (Bb . Bb' Ab . E F),
the reply (F . Eb Db . B Bb) and the climbing bass.
  1-7  the demo | 8-11 tiptoe verse | 12-15 chorus with strings | 16-19 bridge: the skin (sprouts on the last beat of every bar) | 20-21 the others
  answer, build, silence | 22-27 the drop | 28-31 the same hook with one note changed (Db becomes D): it turns major; the last bar is minor again | hit"""
from song_b_approved import *
import song_b_approved as B
import samp as S
NAME = "THE_WEREWOLF_MEDICINE"; LENGTH = 67.5; REF = 15.0
S.BANKS["tpt_m"] = (f"{S.VS}/Brass/Trumpet/straightM-sus/*_v1_*.wav", rf"_{S.NOTE}_v", .35, .25, 1.2, (.1, .5))
FULLBAR = B.RIFF[6]; REPLY_M = "8 1.2 F4 1. | 10 .8 Eb4 .9 | 11 1.1 D4 1. | 13 .7 C4 .9 | 14 1.2 Bb3 1."
HOWLS = [(11, 0, 6.6, "Bb4", 5, 5, "Db4 F4"), (12, 0, 6.6, "Db5", 5, 5, "G4 Bb4"), (13, 0, 6.6, "F5", 5, 5, "Bb4 Db5"), (14, 0, 7.2, "Eb5", 5, 6, "G4 Bb4"),
         (22, 0, 6.6, "F5", 5, 5, "Bb4 Db5"), (23, 0, 6.6, "G5", 5, 5, "Bb4 Db5"), (24, 0, 3.6, "Db5", 4, 3, "Bb4"), (24, 6, 3.6, "Eb5", 4, 3, "C5"), (24, 12, 3.9, "E5", 4, 0, "Bb4"), (25, 0, 7.4, "F5", 1, 7, "C5 Eb5"),
         (27, 0, 6.6, "Bb4", 5, 5, "D4 F4"), (28, 0, 6.6, "D5", 5, 5, "F4 Bb4"), (29, 0, 5.6, "Eb5", 5, 4, "G4 C5"), (29, 8, 6.4, "F5", 5, 5, "A4 C5")]
FAR = [(19, 0, 3.8, "F5", -.8), (19, 4, 3.8, "Db5", .8), (19, 8, 3.8, "Bb4", -.55), (19, 12, 3.6, "Eb5", .6), (20, 4, 3.4, "Gb5", -.3), (31, 4, 3.6, "Bb4", .5)]
RIFFS = {11: ASK, 12: REPLY, 13: ASK, 14: REPLY2, 21: FULLBAR, 22: ASK, 23: REPLY, 26: FULLBAR, 27: ASK.replace("11 1.1 Ab4", "11 1.1 G4"), 28: REPLY_M, 30: FULLBAR.replace("14 1.4 Bb3", "14 .9 Bb3")}
TIP = {7: ("0 .9 Bb3 | 3 .9 Db4 | 4 1.7 F4 | 7 .8 B3 | 8 1.9 Bb3", "11 .7 Bb4 | 12 .7 Ab4 | 14 .9 F4"), 8: ("0 .9 Bb3 | 3 .9 Db4 | 4 1.7 G4 | 7 .8 E4 | 8 1.9 Eb4", "11 .7 Db5 | 12 .7 Bb4 | 14 .9 G4"),
       9: ("0 .9 Db4 | 3 .9 F4 | 4 1.7 Bb4 | 7 .8 Ab4 | 8 1.9 F4", "11 .7 Db5 | 12 .7 Eb5 | 14 .9 F5"), 10: ("0 .9 C4 | 3 .9 Eb4 | 4 1.7 A4 | 7 .8 Ab4 | 8 1.3 F4", "")}
LOWER = {7: "Gb4 F4 Db4", 8: "G4 F4 Db4", 9: "Bb4 Bb4 Db5"}          # second muted trumpet
CLIMB = "10 .8 F4 .8 | 11 .9 A4 .85 | 13 .8 C5 .95 | 14 1.7 Eb5 1."
SOLO = {15: "0 2.9 Db5 1. | 3 .9 Bb4 .85 | 4 1.9 Db5 .95 | 6 .95 Eb5 .9 | 7 4.6 F5 1. | 13 .9 Eb5 .85 | 14 1.7 Db5 .9", 16: "0 2.9 C5 1. | 3 .9 Ab4 .85 | 4 1.9 C5 .95 | 6 .95 Db5 .9 | 7 4.6 Eb5 1. | 13 .9 Db5 .85 | 14 1.7 C5 .9",
        17: "0 .95 Bb4 1. | 2 .95 Db5 .95 | 3 1.6 F5 1. | 5 .95 E5 .9 | 6 5.8 F5 1. | 13 .9 Eb5 .85 | 14 1.7 Db5 .9", 18: "0 1.8 G4 .9 | 2 1.8 Bb4 .9 | 4 1.8 Db5 .95 | 6 1.8 E5 1. | 8 1.8 A4 .9 | 10 1.8 C5 .95 | 12 1.8 Eb5 1. | 14 1.7 Gb5 1."}
SPROUT = {15: "F5 Gb5 Ab5 Bb5", 16: "Gb5 Ab5 Bb5 C6", 17: "Ab5 Bb5 C6 Db6", 18: "A5 C6 Eb6 Gb6"}
half = lambda b: "|".join(q for q in B.BASS[b].split("|") if float(q.split()[0]) < 8); late = lambda b: "|".join(q for q in B.BASS[b].split("|") if float(q.split()[0]) >= 8)
BR = lambda lo, hi, fi, nx: f"0 2.8 {lo} 1. | 3 .95 {hi} .95 p | 5 .95 {lo} .8 | 6 1.9 {fi} .95 | 8 2.8 {lo} 1. | 11 .95 {hi} .95 p | 13 .95 {fi} .85 | 14 .95 {nx} .95 | 15 .95 {nx} .95"
BASS2 = {7: half(0) + "| 8 1.9 Bb1 1. | 10 .95 F2 .9 | 11 .9 Ab2 .95 p | 13 .95 F2 .9 | 14 .95 Eb2 .95 | 15 .95 Db2 .9", 8: half(1) + "| 8 1.9 Eb2 1. | 10 .95 Bb1 .9 | 11 1.9 Db2 .95 | 13 .95 D2 .85 | 14 .95 Eb2 .95 | 15 .95 F2 .9",
         9: "0 1.9 Gb2 1. | 2 .95 Gb2 .75 | 3 .9 Gb3 .95 p | 4 .95 Gb2 .85 | 5 .95 Gb2 .75 | 6 .95 F2 .95 | 7 .95 Gb2 .9 | 8 1.9 Gb1 1. | 10 .95 Db2 .9 | 11 1.9 Bb1 .95 | 13 .95 Db2 .85 | 14 .95 C2 .95 | 15 .95 E2 .9",
         10: "0 1.9 F2 1. | 2 .95 F2 .75 | 3 .9 F1 .95 | 4 .95 F1 .8 | 5 .95 F1 .8 | 6 .95 C2 .9 | 7 .95 Eb2 .9 | 8 1.9 F2 1. | 10 .95 Eb2 .95 | 11 .95 C2 .9 | 12 .95 A1 .95 | 13 .95 C2 .9 | 14 .95 Eb2 .95 | 15 .95 A1 .95",
         11: B.BASS[2], 12: B.BASS[1], 13: B.BASS[2], 14: B.BASS[3].replace("15 .95 D2", "15 .95 F1"), 15: BR("Gb1", "Gb2", "Db2", "G1"), 16: BR("Ab1", "Ab2", "Eb2", "A1"), 17: BR("Bb1", "Bb2", "F2", "Db2"),
         18: "0 2.8 Eb2 1. | 3 .95 Eb3 .95 p | 5 .95 Eb2 .8 | 6 1.9 E2 .95 | 8 2.8 F2 1. | 11 .95 F1 .95 | 13 .95 A1 .9 | 14 .95 C2 .95 | 15 .95 A1 .95",
         19: "0 1.9 Bb1 1. | 3 .9 Bb2 .95 p | 6 .95 Ab1 .95 | 7 .95 B1 .9 | " + late(0), 20: "0 .95 F2 .9 | 2 .95 F2 .8 | 3 .95 F2 .8 | 4 .95 F2 .95 | 6 .95 F2 .85 | 7 .95 F2 .85 | 8 .95 Eb2 1. | 9 .95 Eb2 .8 | 10 .95 E2 1. | 11 .95 E2 .85 | 12 1.2 F2 1.",
         21: B.BASS[6], 22: B.BASS[2], 23: B.BASS[3], 24: B.BASS[4], 25: "|".join(q for q in B.BASS[5].split("|") if float(q.split()[0]) < 8) + "| 8 .8 F1 1. | 9 .7 F2 .95 p | 10 .8 Eb2 .95 | 11 .7 F2 .9 p | 15 .9 A1 .95", 26: B.BASS[6].replace("14 1.8 Bb1 1.", "14 .95 F1 1. | 15 .95 A1 1."), 27: half(0).replace("7 .95 B1", "7 .95 A1") + "|" + late(0).replace("Db2", "D2"),
         28: "0 1.9 G1 1. | 2 .95 G1 .75 | 3 .9 G2 .95 p | 4 .95 G1 .85 | 5 .95 G1 .75 | 6 .95 A1 .9 | 7 .95 B1 .9 | 8 1.95 C2 1. | 10 .95 C2 .9 | 11 1.95 F2 1. | 13 .95 F1 .9 | 14 .95 Bb1 1. | 15 .95 B1 .9",
         29: "0 1.9 C2 1. | 2 .95 C2 .75 | 3 .9 C3 .95 p | 4 .95 C2 .85 | 5 .95 G1 .8 | 6 .95 A1 .9 | 7 .95 C2 .9 | 8 1.95 F2 1. | 10 .95 F1 .9 | 11 .95 F2 .95 p | 13 .95 Eb2 .9 | 14 .95 C2 .95 | 15 .95 A1 .95", 30: B.BASS[6].replace("14 1.8 Bb1 1.", "14 .95 Bb1 1. | 15 .95 A1 .95"), 31: "0 3 Bb1 1."}
STABS2 = {8: [(4, .7, "G3 Db4 F4")], 10: [(4, .8, "A3 Eb4 G4")], 15: [(2, .9, "Bb3 Db4 F4"), (10, .9, "Bb3 Db4 F4")], 16: [(2, .9, "C4 Eb4 Gb4"), (10, .9, "C4 Eb4 Gb4")], 17: [(2, .9, "Ab3 Db4 F4"), (10, .9, "Ab3 Db4 F4")], 18: [(2, .9, "G3 Db4 F4"), (6, .9, "G3 Db4 E4"), (10, .9, "A3 Eb4 Gb4"), (14, .9, "A3 Eb4 Gb4")],
          20: [(8, .8, "G3 Db4 Gb4 Bb4"), (10, .8, "Ab3 D4 G4 B4"), (12, .9, "A3 Eb4 Ab4 C5")], 24: B.STABS[4], 25: B.STABS[5], 29: [(6, .8, "A3 Eb4 G4 C5"), (15, .8, "A3 Eb4 G4 C5")], 31: [(0, 2.6, "Ab3 D4 Ab4 Db5")]}
GTR2 = {7: ("F3 Ab3 Db4", "2 5"), 8: ("G3 Db4 F4", "2 5"), 9: ("Bb3 Db4 F4", "2 5"), 10: ("A3 Eb4 G4", "2 5"), 11: B.GTR[0], 12: B.GTR[1], 13: B.GTR[0], 14: B.GTR[1], 15: ("Bb3 Db4 F4", "2 6 10 14"), 16: ("C4 Eb4 Gb4", "2 6 10 14"), 17: ("Ab3 Db4 F4", "2 6 10 14"), 18: ("G3 Db4 F4", "2"),
        21: (None, ""), 22: B.GTR[0], 23: B.GTR[1], 24: B.GTR[4], 25: B.GTR[5], 27: ("Ab3 D4 F4", "2 5"), 28: ("F3 Bb3 D4", "2 5"), 29: ("G3 C4 Eb4", "2 10")}
STR = {11: "0 15.6 F5", 12: "0 7.8 G5 | 8 7.6 F5", 13: "0 15.6 Ab5", 14: "0 7.8 G5 | 8 4 Ab5", 21: "0 15.6 F5", 22: "0 15.6 Bb5", 23: "0 7.8 G5 | 8 7.6 Ab5", 25: "0 7.6 C6", 26: "0 7.8 Bb5 | 8 7.6 Ab5", 27: "0 15.6 D5", 28: "0 15.6 F5", 29: "0 7.8 G5 | 8 7.6 A5", 30: "0 7.8 Bb5 | 8 7.6 Ab5"}
RUNS = {10: (12, "F4 A4 Bb4 C5 Db5 Eb5 F5 A5"), 12: (12, "F4 Ab4 Bb4 Db5"), 14: (12, "Bb4 B4 Db5 Eb5 E5 F5"), 20: (8, "F4 Gb4 Ab4 A4 B4 C5 D5 Eb5 F5 Gb5"), 23: (12, "F4 Ab4 Bb4 D5"), 26: (12, "F4 A4 C5 Eb5 F5 A5 C6 Eb6"), 28: (12, "Bb4 C5 D5 F5"), 30: (12, "Bb4 Db5 Eb5 E5 F5 Ab5 Bb5 Db6")}
VERSE, CHORUS, BRIDGE, DROP, MAJOR = range(7, 11), range(11, 15), range(15, 19), range(21, 27), range(27, 31)


def rhythm2(D):
    for b in range(7, 31):
        if b in (19, 20): continue
        big = b in CHORUS or b in DROP or b in MAJOR; brk = (lambda s: b == 24 and s >= 13); cut = lambda p: "".join("." if brk(i) else c for i, c in enumerate(p))
        kick4(D, b, [s for s in (0, 4, 8, 12) if not brk(s)], 1., 53, .05, .085)
        if big and b != 24: kick4(D, b, [10.], .55, 53)
        if b in (21, 26, 30): kick4(D, b, [6., 14.], .6, 53)
        bb = [s for s in (4, 12) if not brk(s)]
        if big: backbeat(D, b, bb, "sn_rim")
        elif b in BRIDGE: [D.add("clap", clap(1., b * 3 + s), D.t(b, s), .5) for s in bb]; [D.add("clap", drum("clap_g", .9) * 10, D.t(b, s) + .003, .7, p) for s in bb for p in (-.5, .45)]; [D.note("snare", b, s, 1, 38, .8) for s in bb]
        else: [D.add("snap", drum("snap", .9) * 10, D.t(b, s) + D.hum(.003), 1., p) for s in bb for p in (-.4, .4)]; backbeat(D, b, bb, "sn", True, .45, .4)
        hits(D, b, cut(".......4.5....35" if b % 2 else ".......4.4.....4"), "sn_g", "ghosts", 1., .05)
        hats(D, b, cut("8364836483648.64" if big else "7.5.7.5.7.5.7.5." if b in VERSE else "7565756575657565"), "hh_c", "hat", -.28, hum=.0025)
        for i, v in steps("..8...8...8...8." if big or b in BRIDGE else "..............9." if b % 2 else "................"):
            if not brk(i): D.add("ohat", drum("hh_h", v, length=.16) * 10, D.t(b, i), 1., -.28)
        hits(D, b, cut("5387538753875387"), "egg", "egg", 1., .5, hum=.003)
        if big: hits(D, b, cut("8...7...8..67..."), "cow", "cow", 1., .3, 2)
        if b in VERSE: hits(D, b, "...6..7...6..7.." if b % 2 else "...6..7...6.6.7.", "cross", "tick", 1., -.35, key="tick")
        if b in BRIDGE or b in MAJOR: hits(D, b, "......78..5...89", "conga", "conga", 1., -.35, key="conga"); hits(D, b, "....8.......9..5", "conga_m", "conga", 1., -.35); hits(D, b, "...7......57....", "tumba", "conga", 1., -.1)
        if b in DROP or b in MAJOR: hits(D, b, cut("..7...7...7...7."), "tamb", "tamb", 1., .4)
    # the breakdown: a clock, snaps, the others howl; then the build and one beat and a half of nothing
    hits(D, 19, "8.5.6.5.8.5.6.5.", "cross", "tick", 1., .2, key="tick"); hits(D, 19, "....9.......9...", "snap", "snap", 1., -.4, key="snare"); hits(D, 19, "....9.......9...", "snap", "snap", 1., .4); hits(D, 19, "5.8.5.8.5.8.5.8.", "egg", "egg", 1., .5); kick4(D, 19, [0], 1., 53)
    kick4(D, 20, [0, 4, 8, 10, 12], .9, 53); hits(D, 20, "7.5.7.5.7.7.7...", "cross", "tick", 1., .2, key="tick")
    for i in range(16): st = 8 + i * .3; D.add("snare", drum("sn", .5 + .03 * i) * 10, D.t(20, st), .35 + .035 * i, 0)
    D.note("roll", 20, 8, 5, 38, 1.)
    for b in (10, 14, 26): [D.add("snare", drum("sn", .7 + .06 * i) * 10, D.t(b, s), .5 + .07 * i, 0) for i, s in enumerate((13, 14, 14.5, 15, 15.5))]
    for b in (18, 23): [D.add("tom", drum(t_, .8 + .05 * i, pitch=3 - 2 * i) * 10, D.t(b, s), 1., -.4 + .27 * i) for i, (s, t_) in enumerate(((12, "tom_h"), (13, "tom_h"), (14, "tom_l"), (15, "tom_l")))]
    for b, v in ((11, .9), (15, .6), (21, 1.), (22, .7), (27, .9), (30, .7), (31, 1.)): D.add("crash", drum("crash", v) * 10, D.t(b), 1., .15)
    for s in (0, 8): D.add("stomp", drum("stomp", .95) * 10, D.t(21, s), 1., 0)
    kick4(D, 31, [0], 1., 53, .07, .13); backbeat(D, 31, (0,), "sn_rim")
    for b, tx in BASS2.items():
        for st, l, m, v, fl in line(tx): D.add("bass", bass_note(dict(jbass=.9, pick=.35), m, D.d(b, st, l), v, D.k("jb"), sub=1.35, bright=1.15, pop=.5 if "p" in fl else 0., fall=4 if b == 31 else 0), D.t(b, st) + (D.hum(.002) if st % 4 else 0)); D.note("bass", b, st, l, m, v)
    return D


def riff(D, b, tx, hi=True, top=False, th=None):
    for st, l, m, v, fl in line(tx):
        d = D.d(b, st, l); t = D.t(b, st); D.note("lead", b, st, l, m, v); D.note("riff", b, st, l, m, v)
        for bk, o, p, g in (("sax_g", 0, -.15, .8), ("tbn", 0, .3, .9)) + ((("tpt", 12, -.35, 1.),) if hi else ()): D.add("riff", horn(bk, m + o, d, v, D.k(bk), .5 if bk != "sax_g" else .8, 1.5 if l > 1.4 else 0, 0, .004 if bk != "sax_g" else .03), t + abs(D.hum(.003)), g, p)
        if top: D.add("riff", horn("sax", m + 12, d, v, D.k("sax"), .8, 0, 0, .03), t, .8, .1); spic(D, "run", b, st, m + 24 if m < 62 else m + 12, .9, "vn_sp", .14)
        D.add("gtr", play("gtr", m, d, 1., D.k("gt"), .03, tilt=False) * 7, t, .9, .45); D.add("gtr", play("gtr", m + 12, d, 1., D.k("gt"), .03, tilt=False) * 7, t + .004, .5, .45)


def tune2(D):
    for i, (b, st, l, n, up, fall, co) in enumerate(HOWLS):
        m = nn(n); d = D.d(b, st, l); lg = d > .6; D.add("howl", howl(m, d, up, .17 if lg else .11, fall, .26 if lg else .12, 1., i + 8, vib=.55 if b == 25 else .28), D.t(b, st) - .02, 1., 0.); D.note("lead", b, st, l, m, 1.); D.note("howl", b, st, l, m, 1.)
        for j, h in enumerate(co.split()): D.add("pack", howl(nn(h), d - .06, up, .20 if lg else .12, fall, .24 if lg else .12, 1., i + 11 + j, seed=j), D.t(b, st) + .035 * (j + 1), 1., (-.6, .6)[j])
    for i, (b, st, l, n, p) in enumerate(FAR): D.add("far", howl(nn(n), D.d(b, st, l), 5, .14, 5, .22, 1., i + 30, vib=.3), D.t(b, st), 1. if b != 31 else .8, p); D.note("far", b, st, l, nn(n), 1.); D.note("lead", b, st, l, nn(n), .7)
    for b, tx in RIFFS.items(): riff(D, b, tx, True, b in (21, 26, 30))
    for b, (a, r) in TIP.items():
        for st, l, m, v, fl in line(a): D.add("tip", horn("sax", m, D.d(b, st, l), .8, D.k("sax"), .9, .8 if l > 1.5 else 0, 0, .03), D.t(b, st), 1., -.1); D.add("tip", play("gtr", m, D.d(b, st, l), .9, D.k("gt"), .03, tilt=False) * 5, D.t(b, st), .6, .4); D.note("lead", b, st, l, m, v); D.note("tip", b, st, l, m, v)
        for st, l, m, v, fl in line(r): D.add("mute", horn("tpt_m", m, D.d(b, st, l), 1., D.k("tm"), .4, 0, 0, .03), D.t(b, st), 1., .35); D.add("mute", horn("tpt_m", nn(LOWER[b].split()[{11: 0, 12: 1, 14: 2}[int(st)]]), D.d(b, st, l), .8, D.k("tm"), .4, 0, 0, .03), D.t(b, st) + .004, .55, .5); D.note("mute", b, st, l, m, v)
    riff(D, 10, CLIMB); riff(D, 25, "12 .8 Ab4 1. | 13 .8 F4 .95 | 14 .9 Eb4 1.")                       # the horns finish what the bass began
    seg = [(D.t(b, st), D.d(b, st, l), m, v, fl) for b, tx in sorted(SOLO.items()) for st, l, m, v, fl in line(tx)]
    for (b, st, l, m, v) in [(b, *q[:4]) for b, tx in SOLO.items() for q in line(tx)]: D.note("lead", b, st, l, m, v); D.note("solo", b, st, l, m, v)
    for bk, g in (("sax", 1.), ("sax_g", .25)):
        for y, t in legato(bk, seg, glide=.05, start=.03): n_ = len(y); k = np.arange(n_) / SR; y = y * (1 + .10 * np.clip((k - .25) / .2, 0, 1) * np.sin(TAU * 5.2 * k)); D.add("solo", y, t, g, -.05)
    for y, t in legato("violin", [(a, d, m + 12 if m < 74 else m, v, f) for a, d, m, v, f in seg], glide=.06, start=.08): D.add("soloV", y, t - .02, 1., .3)
    for b, tx in SPROUT.items():
        for i, n in enumerate(tx.split()): spic(D, "run", b, 12 + i, nn(n), .75 + .08 * i, "vn_sp", .12); spic(D, "run", b, 12 + i, nn(n) - 12, .7, "va_sp", .12); D.note("sprout", b, 12 + i, 1, nn(n), .7 + .1 * i)
    for b, l_ in STABS2.items():
        for st, l, c in l_: section(D, "stabs", ["tbn", "tbn", "sax_g", "tpt"], b, st, l, [nn(x) for x in c.split()], 1., .6, 2. if l > 1 else 0, "answer")
    for b, (c, sts) in GTR2.items():
        w = np.zeros(int(D.d(b, 0, 16) * SR) + 9600)
        for st in range(8 if b in CHORUS or b in (22, 23, 27, 28) else 16):
            if (b == 24 and st >= 12) or b == 21: continue
            if c and str(st) in sts.split(): x = gtr_chord([nn(q) for q in c.split()], D.d(b, st, .9), 1., False, st, strum=.007)
            else: x = drum("chuck", .8) * 7 * (.75 if st % 4 in (0, 3) else .5)
            i = int((D.t(b, st) - D.t(b, 0) + max(D.hum(.002), 0)) * SR); w[i:i + len(x)] += x[: len(w) - i]
        D.add("wah", wah(w, D.t(b, 0), BPM, 480, 2300, 2.6, 1., .1), D.t(b, 0), 1., -.45)
    for b, tx in STR.items():
        for st, l, m, v, fl in line(tx): strings(D, "strs", b, st, l, [m, m - 12], .8, ("vn_su", "va_su"), .06, .10, swell=.3); D.note("strings", b, st, l, m, v)
    for b, (st, tx) in RUNS.items():
        n = tx.split(); sp = 4 if st == 12 else 5
        for i, x in enumerate(n): q = st + sp * i / len(n); spic(D, "run", b, q, nn(x), .6 + .35 * i / len(n), "vn_sp", .11, 12 if nn(x) < 72 else None); D.note("run", b, q, 1, nn(x), .6 + .35 * i / len(n))
    return D


MARKS = [(7, 0, "VERSE: tiptoe", 3), (9, 0, "G flat", 1), (10, 10, "horns climb", 2), (11, 0, "CHORUS, strings", 3), (12, 0, "howl", 2), (13, 0, "highest howl of the chorus", 3), (14, 0, "howl", 2), (15, 0, "BRIDGE: solo, sprouts on beat 4 of each bar", 3), (16, 0, "A flat", 2), (17, 0, "B flat minor", 2), (18, 0, "solo climbs", 2),
         (19, 0, "THE OTHERS: far howls, clock", 3), (20, 8, "build", 2), (20, 13, "SILENCE", 3), (21, 0, "THE DROP", 3), (22, 0, "howl", 2), (23, 0, "howl", 2), (24, 0, "short howl 1", 2), (24, 6, "short howl 2", 2), (24, 12, "BREAK: the wolf alone", 3), (25, 0, "longest howl", 3), (25, 8, "bass solo", 2), (26, 0, "tutti", 3),
         (27, 0, "MAJOR: one note changed", 3), (28, 0, "sunny howl", 2), (29, 0, "howl", 2), (29, 8, "highest sunny howl", 2), (30, 0, "last tutti, minor again", 3), (31, 0, "LAST HIT", 3), (31, 4, "one far howl, loops to bar 1", 2)]


def song(only=None):
    D = Band(B.NAME, BPM, SW, LENGTH, UP); D.t60 = 1.0; D.echo = .75; B.rhythm(D); B.tune(D)
    for q in ((0, 0, "first howl", 3), (0, 8, "the pack asks", 2), (1, 0, "second howl, higher", 3), (1, 8, "the pack replies", 2), (2, 0, "FULL GROOVE", 3), (3, 0, "second howl", 2), (4, 0, "short howl 1", 2), (4, 6, "short howl 2", 2), (4, 12, "BREAK: the wolf alone", 3), (5, 0, "longest howl", 3), (5, 8, "bass solo", 2), (6, 0, "tutti", 3)): D.mark(*q)
    rhythm2(D); tune2(D); [D.mark(*q) for q in MARKS]; return D


PARTS = [("howl", "howl"), ("riff", "riff"), ("solo", "solo"), ("tip", "tip"), ("bass", "bass")]; LEADS = ["howl", "riff", "solo", "tip", "far"]
T = {**B.T, "tip": -18.6, "mute": -21, "solo": -15.9, "soloV": -22.5, "strs": -26, "run": -22.5, "far": -19.5, "conga": -24.5, "tamb": -30, "tick": -28, "stomp": -20}
FX = {**B.FX, "tip": dict(hp=120, room=.14, plate=.06), "mute": dict(hp=250, plate=.16, room=.1, lp=8000), "solo": dict(B.FX["howl"], pump=.12), "soloV": dict(hp=300, plate=.25, pump=.25, lp=8500), "strs": dict(hp=280, plate=.3, pump=.45, lp=9500), "run": dict(hp=250, plate=.18, room=.1), "far": dict(hp=300, lp=4500, plate=1.1, echo=.5), "conga": dict(soft=-3, room=.15, punch=2), "tamb": dict(hp=3500), "tick": dict(hp=500, room=.25), "stomp": dict(room=.3)}
