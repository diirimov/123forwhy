"""A - BEAUTIFUL NIGHTMARE DISCO. 126 BPM, E minor that will not stay E minor.

THE GLOW: three notes, D# G B, one every three 16ths, from the first sample to the last. They never change.
THE FLOOR SINKS: Em, Cm, A flat m, back to Em. Each chord is a major third lower than the last and each still contains two of the three glowing notes (the third is its
major seventh), so the same light looks innocent over one chord and poisonous over the next. No chord in the loop is the dominant of another: nothing resolves, it only descends.
THE TUNE keeps one gesture and lets it decay: up a fourth, hang on the wrong note, slide home a little lower each time.
    Em   B . . E . . D# . . . . . B . G .   |  Cm   C . . Eb . . D . . . [violins answer]
    Abm  Cb . . Eb . . Db . . . . . Bb . Ab .  |  Em B7  B . . E . . C . . . . . B . F# .
The long notes, bar after bar, are D#, D, D flat, C: the light goes down by semitones. THE LAST HIT expects E minor and lands on C minor, where the tune's wrong note is suddenly the
sweetest one in the chord.
Bars 7-8: the chords fall twice as fast (a half-life), and the tune climbs instead."""
from band import *
from floor import *

NAME, TITLE, BPM, KEY = "THE_DEADLY_BLUE_GLOW_A", "BEAUTIFUL NIGHTMARE DISCO", 126, "E minor (Em, Cm, A flat m)"
LENGTH = 16.2; DLY = 60 / BPM * .75
TUNE = {0: "0:3:B4 3:3:E5:1.05 6:5.4:D#5:1.05 12:1.9:B4:.9 14:1.9:G4:.88", 1: "0:3:C5 3:3:Eb5:1.05 6:5.4:D5:1.05", 2: "0:3:B4 3:3:E5:1.05 6:5.4:D#5:1.05 12:1.9:B4:.9 14:1.9:G4:.88", 3: "0:3:C5 3:3:Eb5:1.05 6:4.6:D5:1.05",
        4: "0:3:B4 3:3:Eb5:1.05 6:5.4:Db5:1.05 12:1.9:Bb4:.9 14:1.9:Ab4:.88", 5: "0:3:B4 3:3:E5:1.05 6:5.4:C5:1.05 12:1.9:B4:.9 14:1.9:F#4:.88",
        6: "0:3:G4 3:3:E5:1.05 6:4:G5:1.1 10:2:F5 12:2:Eb5 14:2:D5:.95", 7: "0:3:Eb5 3:3:Ab5:1.08 6:4:Gb5:1.08 10:2:A5:1.05 12:2:F#5 14:1.9:E5"}
ANSW = {3: "12:1:G5:.88 13:1:Eb6:1. 14:1:D6:.95 15:1:G5:.85", 1: "12:1:G4:.7 13:1:Ab4:.78 14:1:B4:.88 15:1:D#5:1."}
CH = {"Em": "G3 B3 E4", "Cm": "G3 C4 Eb4 G4", "Abm": "Ab3 B3 Eb4", "B7": "A3 C4 D#4 F#4"}
HI = {"Em": "E4 G4 B4", "Cm": "Eb4 G4 C5", "Abm": "Eb4 Ab4 B4", "B7": "D#4 F#4 A4"}
PLAN = [[(0, "Em")], [(0, "Cm")], [(0, "Em")], [(0, "Cm")], [(0, "Abm")], [(0, "Em"), (8, "B7")], [(0, "Em"), (8, "Cm")], [(0, "Abm"), (8, "B7")]]
#   the bass never touches a kick. It rolls through the three 16ths in between: three low roots to land on, the octave, the fifth, then a chromatic step down into the next floor
def roll(r, o, f, tail, z=14): return " ".join(f"{s}:.92:{n}:{v}" for s, n, v in ((1, r, .92), (2, r, 1.), (3, r, .84), (5, o, .84), (6, r, 1.), (7, r, .84), (9, o, .84), (10, f, 1.), (11, f, .86), (13, r, .84)) if s < z) + "".join(f" {z + i}:.95:{n}" for i, n in enumerate(tail))
def half(a, r, o, tail): return " ".join(f"{a + s}:.92:{n}:{v}" for s, n, v in ((1, r, .92), (2, r, 1.), (3, r, .84), (5, o, .86))) + "".join(f" {a + 6 + i}:.95:{n}" for i, n in enumerate(tail))
BASS = {"Em>": roll("E1", "E2", "B1", ("D2", "C#2")), "stop": roll("C2", "C3", "G1", (), 12), "Cm>": roll("C2", "C3", "G1", ("Bb1", "A1")), "Abm>": roll("Ab1", "Ab2", "Eb2", ("Gb1", "F1")), "EmB7": half(0, "E1", "E2", ("E1", "A1")) + " " + half(8, "B1", "B2", ("F#1", "D#2")),
        "fall1": half(0, "E1", "E2", ("D2", "C#2")) + " " + half(8, "C2", "C3", ("Bb1", "A1")), "fall2": half(0, "Ab1", "Ab2", ("Bb1", "A1")) + " " + half(8, "B1", "B2", ("A1", "B1"))}
LINES = ["Em>", "stop", "Em>", "Cm>", "Abm>", "EmB7", "fall1", "fall2"]
LOWSTR = {2: "0:15:B3", 3: "0:15:C4", 4: "0:8:B3 8:7:Bb3", 5: "0:8:B3 8:7:A3", 6: "0:8:B3 8:8:C4", 7: "0:8:Eb4 8:7:D#4"}


def score():
    D = Desk(NAME, BPM, (0, .26, .5, .765), LENGTH); K = beater(kick(54, 260, .020, .038, .070, .27, 2.0, .42))
    # the glow: one long pattern of dotted eighths, the same three notes throughout
    for k in range(43):
        b, st = divmod(3 * k, 16); m = nn(("D#6", "G5", "B5")[k % 3]); v = (.95, .82, .74)[k % 3] * (1 if b >= 2 else .92); t = D.t(b, st); D.add("glow", vibes(m, .62, v, k), t); D.add("glow_b", bell(m - 12, .5, v, k), t, 1., -.25 + .25 * (k % 3)); D.note("glow", b, st, 3, m, v); D.hit("glow", t)
    for b in range(8):
        full = b >= 2; lift = b >= 6; end = 12 if b == 1 else 16
        for i, (st, c) in enumerate(PLAN[b]): D.chords.append(dict(t=round(D.t(b, st), 4), name={"Em": "Em(maj7)", "Cm": "Cm(maj7)", "Abm": "Abm(maj7)", "B7": "B7b9"}[c])); l = (16 if len(PLAN[b]) == 1 else 8); l = min(l, end - st); D.add("pad", rhodes(ch(CH[c]), D.d(b, st, l) * .96, .8, D.idx("pad"), spread=.012), D.t(b, st)); D.add("choir", strings(ch(HI[c]), D.d(b, st, l) * .94, .85, D.idx("choir"), att=.16, bright=.9), D.t(b, st) - .02) if b in (2, 3, 4, 5) else None
        # the tune
        ribbon(D, b, TUNE[b], ondes, "lead"); mel(D, b, TUNE[b], lambda m, d, v, idx=0: rhodes(m, min(d, .5), v, idx, True), "lead_rh", log="lead", hum=0); mel(D, b, TUNE[b], lambda m, d, v, idx=0: gline(m, min(d, .45), v, idx, "gt_f"), "lead_gt", tr=-12, p=.18, hum=1.5)
        [mel(D, b, TUNE[b], lambda m, d, v, idx=0, **k: strings(m, d, v, idx, att=.05, r=.12, parts=p_, glide=-.8, glide_t=.07), "lead_st", tr=tr, hum=4) for tr, p_ in ([(0, ("vn_su", "va_su"))] if not lift else [(0, ("vn_su", "vn_su")), (-12, ("va_su", "vc_su"))])] if full else None
        if b in ANSW: mel(D, b, ANSW[b], lambda m, d, v, idx=0: spic([m, m - 12], .13, v, idx), "answer", log="answer", p=0)
        if b in LOWSTR: mel(D, b, LOWSTR[b], lambda m, d, v, idx=0: strings(m, d, v, idx, att=.12, r=.3, parts=("vc_su", "va_su")), "low", hum=0)
        # the floor
        bassline(D, b, BASS[LINES[b]], rollbass); kicks(D, b, [x for x in (0, 4, 8, 12) if x < end], K)
        hits(D, b, "clap", lambda v, i: clap(v, i, tail=.085), "....9.......9...", 1. if full else .8, upto=end); hits(D, b, "clapr", "clapb", "....9.......9...", 1., p=.2, upto=end)
        if full: hits(D, b, "snare", "sn_tight", "....9.......9..2" if b % 2 else "....9..2....9...", decay=.09)
        hits(D, b, "hho", "hh_o", "..8...9...8...9.", 1. if full else .8, p=-.12, length=.20, decay=.10, upto=end); hits(D, b, "hhc", "hh_c", "74.574.574.574.5" if full else "5...5...5...5...", p=.22, upto=end)
        hits(D, b, "shk", "egg", "5373537353735373", p=-.42, late=-2, upto=end)
        if full: hits(D, b, "conga", "quinto", "...6..7......6..", p=.38, late=4); hits(D, b, "conga", "tumba", "..........7....6", p=.30, late=4)
        if lift: hits(D, b, "tamb", "pand_f", "6484648464846484", p=.45)
        # the strum: damped strings through a pedal that opens
        pat = "..6..65...6..65." if full else "..5.......5....."
        for st, v in grid(pat):
            if st < end: c = [q for s, q in PLAN[b] if s <= st][-1]; D.add("strum", chop([m + 12 for m in ch(CH[c])], .075 if st % 4 != 2 else .10, v, D.idx("strum"), wah=(700, 2100), up=st % 2 == 1), D.t(b, st) + D.j(3), 1., -.38)
    # joints
    sw = strings(ch("G4 B4 D#5"), .9, .9, 5, att=.01); D.add("fx", reverse(sw, D.beat * 1.0), D.t(2) - D.beat * 1.0); D.add("fx", reverse(strings(ch("G4 C5 D5"), 1.2, .9, 7, att=.01), D.beat * 1.5), D.t(6) - D.beat * 1.5, .8)
    for i, (st, n) in enumerate(((12, "tom_h"), (13, "tom_h"), (14, "tom_m"), (15, "tom_l"))): D.add("tom", S.drum(n, .8 + .05 * i, idx=i), D.t(5, st), 1., -.4 + .27 * i)
    for b, v in ((2, 1.), (6, .9)): D.add("crash", S.drum("crash", .9, idx=b), D.t(b), v, .25); D.add("boom", boom(v), D.t(b))
    # last hit: E minor is expected, C minor is what is there; the light goes on alone
    t = D.final_t = D.t(8); kicks(D, 8, (0,), K); D.add("boom", boom(1.), t); D.add("crash", S.drum("crash", .9, idx=1), t, 1., .25); D.add("clap", clap(1., 9), t); D.add("clapr", S.drum("clapb", 1., idx=3), t); bassline(D, 8, "0:4:C2", rollbass); D.add("pad", rhodes(ch("C3 G3 C4 G4"), .8, .95, 3, spread=.012), t); D.add("lead_st", strings(ch("Eb5 G5 C6"), .30, 1., 3, att=.012, r=.16), t); D.add("choir", strings(ch("Eb4 G4 C5"), .3, 1., 4, att=.012, r=.16), t)
    ribbon(D, 8, "0:5.6:D#5:1.", ondes, "lead"); D.add("lead_rh", rhodes(nn("D#5"), .7, 1., 0, True), t); D.note("lead", 8, 0, 5.6, nn("D#5"), 1.)
    D.sections = [(0, "HOOK + VOICE", "tune, glow, bass and kick from the first sample; the chord turns poisonous under 'radioactive'"), (D.t(1, 12), "HELD BREATH", "one beat without kick and bass, violins run up"), (D.t(2), "FULL GROOVE", "violins double the ribbon, congas, strum"), (D.t(6), "HALF-LIFE", "chords fall twice as fast, tune an octave higher in the violins"), (t, "FINAL", "C minor instead of E minor: the tune's wrong note becomes the sweet one, the glow rings on")]
    return D


T = dict(bass=1.6, boom=-13, lead=-8.5, lead_rh=-11.5, lead_gt=-21, lead_st=-5.5, answer=-9.5, glow=-15, glow_b=-17.5, pad=-17, choir=-17, low=-17, clap=-12, clapr=-14.5, snare=-13.5, hho=-9.5, hhc=-17, shk=-21.5, conga=-18.5, tamb=-20, strum=-17.5, tom=-15, crash=-18, fx=-16)
MIX = {"kick": {}, "boom": {}, "bass": dict(hp=34, sc=9, rel=.075, lp=4200, eq=((260, 1., -2.), (1300, .5, -8.))), "lead": dict(hp=280, plate=-13, dly=-15, wide=.25, sc=1), "lead_rh": dict(hp=300, eq=((2600, .8, 2.),), plate=-15, dly=-19), "lead_gt": dict(hp=180, lp=5000, room=-14), "lead_st": dict(hp=320, lp=9500, hall=-12, plate=-14, sc=2, rel=.16),
       "answer": dict(hp=350, lp=10000, plate=-11, room=-12), "glow": dict(hp=500, plate=-10, dly=-9, sc=1.5), "glow_b": dict(hp=500, hall=-8), "pad": dict(hp=190, lp=4500, sc=5, rel=.2, chorus=.3), "choir": dict(hp=300, lp=7500, hall=-9, sc=4, rel=.2), "low": dict(hp=130, lp=3800, hall=-14, sc=3, rel=.18),
       "clap": dict(hp=450, plate=-15, room=-12), "clapr": dict(hp=400, room=-10), "snare": dict(hp=170, punch=3, plate=-16, room=-12), "hho": dict(hp=3500, air=1., room=-20), "hhc": dict(hp=5000), "shk": dict(hp=3500), "conga": dict(hp=140, room=-12), "tamb": dict(hp=3500, room=-16), "strum": dict(hp=350, lp=7000, room=-14, dly=-20, sc=1), "tom": dict(hp=60, room=-10, plate=-14), "crash": dict(hp=500, plate=-16), "fx": dict(hp=300, hall=-12)}
RIDES = [("*", 0, 0, 2, 0, -.6), ("lead", 0, 0, 2, 0, 3.), ("lead_rh", 0, 0, 2, 0, 3.), ("glow", 7, 15.9, 9, 0, 10.), ("glow_b", 7, 15.9, 9, 0, 8.)]
LEAD = ["lead", "lead_rh"]
