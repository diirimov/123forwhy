"""C - THE SUNNY SIDE EFFECT. 130 BPM, G major that turns into G minor, one upbeat + 7 bars.
A Latin disco: real piano montuno, trumpets on the clave (steps 0 3 6 10 12), congas, a bass that never plays the downbeat. One line creeps through
everything: D - Eb - E - Eb - D (G | Cm | A7 | D7b9 | Gm). The piano says the tune twice as fast under the voice, the trumpets make it the hook. In bar 6
the same tune comes back with two notes flattened: the sun goes out."""
from band import *
BPM, SW, UP, LUFS, CEIL = 130, .51, 1, -12.5, -2.4
NAME = "THE_WEREWOLF_MEDICINE_C"
P = {"G": ("D4", "G4 B4"), "Cm": ("Eb4", "G4 C5"), "A7": ("E4", "G4 C#5"), "D7": ("Eb4", "F#4 C5"), "Gm": ("D4", "G4 Bb4"), "D": ("D4", "F#4 C5")}
MONT = "0P 2d 3P 5d 6P 8d 10P 11d 12P 14d 15P"; CHORD = {2: "G", 3: "Cm", 4: "A7", 5: "D7", 6: "Gm"}; NX = {2: "Cm", 3: "A7", 4: "D7", 5: "Gm", 6: "Cm"}
INTRO_TUNE = {0: [(0, "G", "D5 G5 E5"), (8, "Cm", "Eb5 G5 F5")], 1: [(0, "A7", "E5 A5 G5"), (8, "D7", "Eb5 A5 F#5")]}        # the hook, squeezed to twice the speed, under the voice
HOOK = {2: "0 1.5 D5 | 3 1.5 D5 | 6 2.7 G5 | 10 1.3 E5 | 12 1.8 B4", 3: "0 1.5 Eb5 | 3 1.5 Eb5 | 6 2.7 G5 | 10 1.3 F5 | 12 1.8 C5", 4: "0 1.5 E5 | 3 1.5 E5 | 6 2.7 A5 | 10 1.3 G5 | 12 1.8 E5",
        5: "0 1.5 Eb5 | 3 1.5 Eb5 | 6 2.7 A5 | 10 1.3 F#5 | 12 1.8 D5", 6: "0 1.5 D5 | 3 1.5 D5 | 6 2.7 G5 | 10 1.3 Eb5 | 12 1.8 Bb4", 7: "0 1.5 Eb5 | 3 1.5 D5 | 6 1.4 F#5 | 8 4 G5"}
UNDER = {2: "G4 B4|G4 B4|B4 D5|G4 B4|D4 G4", 3: "G4 C5|G4 C5|C5 Eb5|A4 C5|Eb4 G4", 4: "A4 C#5|A4 C#5|C#5 E5|A4 C#5|G4 C#5", 5: "F#4 C5|F#4 C5|C5 Eb5|A4 C5|F#4 C5", 6: "G4 Bb4|G4 Bb4|Bb4 D5|G4 C5|D4 G4", 7: "G4 C5|F#4 C5|C5 Eb5|Bb4 D5"}
BONES = {2: "C3 G3 Eb4", 3: "A2 G3 C#4", 4: "D3 F#3 C4", 5: "G2 D3 Bb3", 6: "C3 G3 Eb4"}
TUM = lambda fi, oc, r, ld, nx, one="": (f"0 1.9 {r} 1. | " if one else "") + f"3 1.6 {fi} .9 | 5 .9 {fi} .7 | 6 2.4 {oc} 1. | 9 .8 {r} .7 | 10 .95 {r} .9 | 11 1.7 {fi} .9 | 13 .9 {ld} .8 | 14 1.9 {nx} 1."        # the bass leaves the downbeat to the kick
BASS = {0: "-4 1.8 D2 1. | -2 .9 D2 .8 | -1 .9 F#1 .9 | 0 1.9 G1 1. | 3 1.6 D2 .9 | 5 .9 B1 .7 | 6 2.4 C2 1. | 9 .8 C2 .7 | 11 1.7 G1 .9 | 13 .9 Ab1 .8 | 14 1.9 A1 1.", 1: "3 1.6 E2 .9 | 5 .9 C#2 .7 | 6 2.4 D2 1. | 9 .8 D2 .7 | 11 1.7 A1 .9 | 13 .9 A1 .8 | 14 .95 D2 .95 | 15 .95 F#1 .95",
        2: TUM("D2", "G2", "G1", "B1", "C2", "x"), 3: TUM("G1", "C3", "C2", "Ab1", "A1"), 4: TUM("E2", "A2", "A1", "C#2", "D2"), 5: TUM("A1", "D2", "D2", "F#1", "G1"), 6: TUM("D2", "G2", "G1", "Bb1", "C2"), 7: "0 1.6 C2 1. | 3 1.6 D2 1. | 6 1.5 D2 1. | 8 4 G1 1."}

def rhythm(D):
    for b in range(-1, 7):
        up = b < 0; cut = lambda p: "".join("." if up and i < 12 else c for i, c in enumerate(p)); full = b >= 2
        kick4(D, b, [s for s in (0, 4, 8, 12) if cut("x" * 16)[s] == "x"], 1., 51, .045, .08)
        if not up: (backbeat(D, b, (4, 12), "sn", True, .9) if full else [D.add("clap", drum("clap_g", .9) * 10, D.t(b, s) + .003, .8, p) for s in (4, 12) if cut("x" * 16)[s] == "x" for p in (-.5, .45)])
        hits(D, b, cut("....9.......9..." if b % 2 else "....8.......9..5"), "conga_m", "conga", 1., -.35); hits(D, b, cut("......78......89" if b % 2 == 0 else "......78..5...89"), "conga", "conga", 1., -.35); hits(D, b, cut("...7......57...." if b % 2 else "...6......6....."), "tumba", "conga", 1., -.1)
        hits(D, b, cut("3.4.3.4.3.4.3.4."), "bongo_h", "bongo", 1., .5); hits(D, b, cut("8364836483648364"), "maraca", "maraca", 1., .55, hum=.003)
        if full or up: hits(D, b, cut("9...8..79...8.7."), "cow", "cow", 1., .25)
        hits(D, b, cut("8.548.548.548.54"), "guiro", "guiro", 1., -.55)
        if full: hats(D, b, "..9...9...9...9.", "hh_o", "ohat", .1, .15)
        if full and b % 2: hits(D, b, "9..7..8.7..8..7.", "timb_h", "timb", .5, .4, 4)
    for i, (s, v) in enumerate(((12, .6), (12.5, .6), (13, .7), (13.5, .7), (14, .8), (14.5, .85), (15, .95), (15.5, .95))): D.add("timb", drum("timb_h" if i < 5 else "timb_l", v, pitch=5 if i < 5 else 2) * 10, D.t(1, s), .5 + .07 * i, .4)
    for i, s in enumerate((13, 14, 15)): D.add("timb", drum("timb_l", .9, pitch=3) * 10, D.t(5, s), .8, .4)
    for s in (0, 3, 6, 8): kick4(D, 7, [s], 1., 51, .05, .10); backbeat(D, 7, (s,), "sn_rim")
    for b, st, v in ((2, 0, .9), (6, 0, .7), (7, 8, 1.)): D.add("crash", drum("crash", v) * 10, D.t(b, st), 1., .1)
    for b, tx in BASS.items():
        for st, l, m, v, fl in line(tx): D.add("bass", bass_note(dict(upright=.7, finger=.6), m, D.d(b, st, l), v, D.k("ub"), bright=.9, fall=4 if b == 7 and st == 8 else 0), D.t(b, st) + (D.hum(.002) if st % 4 else 0)); D.note("bass", b, st, l, m, v)
    return D


def pno(D, b, st, l, c, kind, v=1., top=None):
    p, dy = P[c]; m = nn(p); t = D.t(b, st) + abs(D.hum(.003)); d = D.d(b, st, l); ms = [nn(x) for x in dy.split()] if kind == "d" else [m, m + 12] if not top else [nn(top) - 12, nn(top)]
    for x in ms: D.add("piano", piano([x], d, v * (1. if kind == "P" else .82)), t + abs(D.hum(.0015)), .8, np.clip((x - 66) / 40, -.4, .4))
    if kind == "P" and c != "D7": D.add("piano", piano([ms[0] - 12], d, v * .8), t, .7, -.35)


def tune(D):
    for st, l in ((-4, 1.6), (-2, .8), (-1, .8)): pno(D, 0, st, l, "D", "P"); D.note("lead", 0, st, l, 74, 1.)
    for b, h in INTRO_TUNE.items():
        for s0, c, tn in h:
            for st, x in zip((0, 3, 6), tn.split()): pno(D, b, s0 + st, 1.6 if st < 6 else 1.8, c, "P", 1., x); D.note("lead", b, s0 + st, 1.6, nn(x), 1.)
            for st in (2, 5, 7): pno(D, b, s0 + st, .8, c, "d", .8)
    for b, c in CHORD.items():
        for q in MONT.split(): st = int(q[:-1]); pno(D, b, st, 1.1 if st < 14 else .9, NX[b] if st >= 14 else "D" if (b, st) == (5, 12) else "Cm" if b == 6 and st in (10, 11) else c, q[-1], 1. if st in (0, 6, 10) else .86)
    for st, l, c in ((0, 1.4, "Cm"), (3, 1.4, "D"), (6, 1.4, "D7"), (8, 4, "Gm")): pno(D, 7, st, l, c, "P"); pno(D, 7, st, l, c, "d")
    for b, tx in HOOK.items():
        for (st, l, m, v, fl), un in zip(line(tx), UNDER[b].split("|")):
            long_ = l > 1.6; section(D, "tpt", ["tpt_s" if long_ else "tpt"], b, st, l, [nn(x) for x in un.split()] + [m], 1., .5, 3. if (b, st) == (7, 8) else 0, width=.35); D.add("tpt", horn("tpt", m, D.d(b, st, min(l, 1.6)), 1., D.k("tpt"), .3), D.t(b, st), .7, 0); D.note("lead", b, st, l, m, 1.); D.note("hook", b, st, l, m, 1.)
            if b >= 4: spic(D, "vhook", b, st, m, .9, "vn_sp", .16); strings(D, "vhook", b, st, l, [m], .8, ("vn_su",), .01, .12, .06)
    for b, c in BONES.items():
        for st, v in ((14, .85), (15, 1.)): section(D, "bones", ["tbn"], b, st, .75, [nn(x) for x in c.split()], v, .3, key="answer")
    for b, m in ((2, 86), (3, 87), (4, 88), (5, 87), (6, 86)): nx = {2: 87, 3: 88, 4: 87, 5: 86, 6: 87}[b]; d = D.d(b, 0, 16); strings(D, "high", b, 0, 15.8, [m], .8, ("vn_su",), .10, bend=[(0, 0), (d * .8, 0), (d, nx - m)], swell=.35)
    for b, r in ((1, "D5 Eb5 F#5 G5 A5 Bb5 C6 Eb6"), (3, "C5 Eb5 E5 G5"), (5, "D5 F#5 G5 Bb5")):
        n = r.split()
        for i, x in enumerate(n): st = 12 + 4 * i / len(n); spic(D, "run", b, st, nn(x), .7 + .3 * i / len(n), "vn_sp", .11, 12 if b == 3 else None)
        if b > 1:
            for i, x in enumerate(n): D.add("flute", play("flute", nn(x) + (12 if b == 3 else 0), D.d(b, 12, .9), .9, i, .05, tilt=False) * 7, D.t(b, 12 + i), 1., -.2)
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, 15., UP); D.t60 = 1.1; rhythm(D)
    if only != "db": tune(D)
    for b, st, w, k in ((0, 0, "piano: the hook at double speed, D", 2), (0, 8, "E flat", 1), (1, 0, "E", 2), (1, 8, "E flat over D7", 1), (1, 12, "timbale roll and string run, no stop", 2), (2, 0, "FULL GROOVE, trumpets on the clave", 3), (3, 0, "the cloud: C minor", 2), (4, 0, "A7, violins join", 2), (5, 0, "D7 flat 9, tritone leap", 3), (6, 0, "THE SUN GOES OUT: same tune, two notes flattened, G minor", 3), (7, 0, "hit 1", 3), (7, 3, "hit 2", 3), (7, 6, "hit 3", 3), (7, 8, "FINAL HIT", 3)): D.mark(b, st, w, k)
    return D


PARTS = [("hook", "tpt"), ("lead", "piano"), ("bass", "bass")]
INTRO = dict(kick=-1., bass=-1., conga=-1.5, maraca=-1.5, guiro=-1.5, clap=-2)
LEADS = ["tpt", "piano", "vhook"]
T = dict(kick=-17, bass=-13.7, snare=-20.5, clap=-20.5, conga=-20.5, bongo=-29, maraca=-29.5, cow=-27, guiro=-31, ohat=-25, timb=-23, crash=-28, piano=-18.8, tpt=-17.4, vhook=-23.5, bones=-23, high=-28, run=-24.5, flute=-28)
FX = dict(kick=dict(mono=1, soft=-1), bass=dict(mono=1, squash=(-24, 4., .004, .08, .55, 5), pump=.25, hold=.015, rel=.06, eq=[("peak", 700, .9, 2.)]), snare=dict(soft=-3, room=.2, punch=3), clap=dict(soft=-4, room=.3, hp=350), conga=dict(soft=-3, room=.15, punch=2), bongo=dict(room=.15), maraca=dict(hp=3500), cow=dict(hp=350, room=.2, lp=7500), guiro=dict(hp=1500, lp=9000), ohat=dict(hp=3500, pump=.3), timb=dict(soft=-3, hp=200, room=.25), crash=dict(hp=500, pump=.4),
          piano=dict(hp=150, room=.10, pump=.12, eq=[("peak", 2600, .8, 2.)]), tpt=dict(hp=180, room=.18, plate=.10, eq=[("peak", 3000, 1., -2.), ("highshelf", 5000, .7, -3.)]), vhook=dict(hp=300, plate=.2), bones=dict(hp=90, room=.18), high=dict(hp=600, plate=.3, pump=.4, lp=10000), run=dict(hp=300, plate=.2), flute=dict(hp=500, plate=.2))
