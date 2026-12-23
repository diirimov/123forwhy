"""C - THE TABLECLOTH TANGO. Tango disco. 128 BPM, C minor, eight bars = exactly 15 s, loops without a seam.
A tango already walks four to the floor and already knows how to freeze in the middle of a step. THE WEDGE: one note, G, never stops; above it a second voice pulls away, a
semitone, a third, a fourth, a fifth, a sixth, "almost an octave", until at last it is the full octave: small, less small, as big as you.
    Ab g g  Bb g g  C g  D g g  Eb g g  F# g  |  G! - -  Eb - -  D -  B! . .  C! STOP
In bar 7 it shrinks back to a semitone, there is nothing for half a second, and it grows again twice as fast. The last chord is the wrong one."""
from tiny import *
BPM, SW, UP, LUFS, CEIL, LOOP = 128, .5, 0, -12.5, -2.6, True
NAME = "THE_PEOPLE_WHO_SAW_TINY_HUMANS_C"; LENGTH = 15.
W = ((0, "Ab4"), (3, "Bb4"), (6, "C5"), (8, "D5"), (11, "Eb5"), (14, "F#5"))
WEDGE = " | ".join(f"{s} .8 {n} 1." for s, n in W)
CUT = "0 2.6 G5 1. | 3 2.6 Eb5 .95 | 6 1.7 D5 .95 | 8 1.6 B4 1. | 11 .9 C5 1."
SONG = {4: "0 3.9 Ab4 .85 | 4 1.9 C5 .9 | 6 1.9 F5 .95 | 8 5.8 G5 1. | 14 1.9 F5 .9", 5: "0 3.9 Eb5 .95 | 4 1.9 D5 .9 | 6 1.9 Bb4 .85 | 8 3.9 C5 .95 | 12 1.9 Ab4 .9 | 14 1.9 B4 .95"}
SNARL = "0 2.6 G5 1. | 3 2.6 Eb5 .95 | 6 1.6 D5 .95"; REPLY = "8 2.6 Ab4 .95 | 11 2.6 F4 .9 | 14 1.6 D4 .95"
LEAD = {0: WEDGE, 1: CUT, 2: WEDGE, 3: SNARL + " | " + REPLY, 4: SONG[4], 5: SONG[5], 6: "0 .8 G5 .9 | 2 .8 D5 .8 | 4 .8 Ab4 .7 | 10 .8 Ab4 .8 | 11 .8 Bb4 .85 | 12 .8 C5 .9 | 13 .8 D5 .95 | 14 .8 Eb5 1. | 15 .8 F#5 1.", 7: CUT.replace("11 .9 C5", "12 1.2 C5")}
CH = {"Cm": "Eb4 G4 C5", "G7": "F4 B4 D5", "Ab7": "Gb4 Ab4 C5", "Ab": "Eb4 Ab4 C5", "Fm9": "Eb4 G4 Ab4 C5", "Db": "F4 Ab4 B4 Eb5", "Cm9": "Eb4 G4 Bb4 D5", "D7": "F#4 Ab4 C5", "G7b9": "F4 Ab4 B4 D5"}
PLAN = {0: [(0, "Cm"), (11, "Cm9")], 1: [(0, "Cm"), (6, "D7"), (8, "G7"), (11, "Cm")], 2: [(0, "Cm"), (11, "Cm9")], 3: [(0, "Ab"), (8, "G7b9")], 4: [(0, "Fm9"), (8, "Db")], 5: [(0, "Cm9"), (8, "Ab7"), (12, "G7b9")], 6: [(0, "G7b9")], 7: [(0, "Cm"), (6, "D7"), (8, "G7"), (12, "Ab")]}
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]
chord = lambda b, st: [nn(x) for x in CH[at(b, st)].split()]
BASS = {0: "0 2.7 C2 1. | 3 2.7 G1 .9 | 6 1.8 Bb1 .9 | 8 2.7 C2 1. | 11 2.7 Eb2 .95 | 14 1.8 F#1 .95", 1: "0 2.7 G1 1. | 3 2.7 C2 .95 | 6 1.7 D2 .95 | 8 1.6 G1 1. | 11 .9 C2 1.",
        2: "0 2.7 C2 1. | 3 .9 C2 .8 | 4 .9 C3 .85 | 6 1.8 G1 .95 | 8 1.8 C2 1. | 10 .9 C3 .85 | 11 1.8 Eb2 .95 | 13 .9 Eb2 .8 | 14 1.8 F#1 .95", 3: "0 2.7 Ab1 1. | 3 .9 Ab1 .8 | 4 .9 Ab2 .85 | 6 1.8 F1 .95 | 8 1.8 G1 1. | 10 .9 G2 .85 | 11 1.8 F1 .95 | 13 .9 G1 .9 | 14 .9 B1 .95 | 15 .9 E2 .95",
        4: "0 2.7 F1 1. | 3 .9 F1 .8 | 4 .9 F2 .85 | 6 1.8 C2 .95 | 8 1.8 Db2 1. | 10 .9 Db3 .85 | 11 1.8 Ab1 .95 | 13 .9 Db2 .8 | 14 1.8 D2 .95", 5: "0 2.7 Eb2 1. | 3 .9 Eb2 .8 | 4 .9 G2 .85 | 6 1.8 C2 .95 | 8 1.8 Ab1 1. | 10 .9 Ab2 .85 | 11 .9 Ab1 .9 | 12 1.8 G1 1. | 14 .9 G2 .9 | 15 .9 F1 .95",
        6: "0 1.6 G1 .95 | 10 .9 G1 .9 | 11 .9 G1 .9 | 12 .9 G1 .95 | 13 .9 A1 .95 | 14 .9 B1 1. | 15 .9 D2 1.", 7: "0 2.7 C2 1. | 3 2.7 Eb2 .95 | 6 1.7 D2 .95 | 8 1.6 G1 1. | 12 1.2 Ab1 1."}
FULL = (2, 3, 4, 5)


def rhythm(D):
    for b in range(8):
        full = b in FULL; stop = {1: 12, 6: 5, 7: 13}.get(b, 16); cut = lambda p: "".join(c if i < stop else "." for i, c in enumerate(p.replace(" ", "")))
        kick4(D, b, [s for s in (0, 4, 8, 12) if s < stop], 1., 52, .05, .085)
        if full or b == 7: backbeat(D, b, [s for s in (4, 12) if s < stop and not (b == 7 and s == 12)], "sn_rim")
        else: [D.add("snare", drum("cross", .9) * 10, D.t(b, s), .9, .1) for s in (4, 12) if s < stop]
        hits(D, b, cut("7..7..6.7..7..6." if full else "6..6..5.6..6..5."), "cross", "cross", 1., -.3)                         # 3 3 2: the tango's own clave
        hits(D, b, cut("..3..32...3.4.35" if full else "................"), "sn_g", "ghosts", 1., .05)
        hats(D, b, cut("..9...9...9...9."), "hh_o", "ohat", .2, .13, 1. if full else .5)
        if full: hats(D, b, cut("6353635363536353"), "hh_c", "hat", -.25); hits(D, b, cut("..7...7...7...75"), "tamb", "tamb", 1., .4)
    kick4(D, 6, [12, 14, 15], .9, 52)                                           # it grows: footsteps, no drum roll
    for b, v in ((2, 1.), (4, .7), (7, .9)): D.add("crash", drum("crash", v) * 10, D.t(b), 1., -.1)
    for b, st in ((7, 8),): backbeat(D, b, (st,), "sn_rim")
    for i, (st, n, q) in enumerate(((14, "tom_h", 2), (15, "tom_l", -2))): D.add("tom", drum(n, .9, pitch=q) * 10, D.t(5, st), 1., (-.3, .3)[i])
    for b, tx in BASS.items():
        for i, (st, l, m, v, fl) in enumerate(line(tx)): D.add("bass", bass_note(dict(jbass=.7, upright=.55), m, D.d(b, st, l), v, D.k("jb"), sub=1.35, bright=1.1), D.t(b, st) + (D.hum(.0015) if st % 4 else 0)); D.note("bass", b, st, l, m, v)
    return D


def fiddles(D, b, st, m, v, big, acc):
    d = .15 if not acc else .2
    D.add("solo", key("vsolo_sp", m, d, v, D.k("so")), D.t(b, st) - .010, 1. if acc else .5, .1)
    spic(D, "vns", b, st, m, v * (1. if acc else .5), "vn_sp", d);
    if big: spic(D, "vns", b, st, m - 12, v * (1. if acc else .45), "va_sp", d)
    if acc: spic(D, "vns", b, st, m - 12 if not big else m + 12, v * .7, "va_sp" if not big else "vn_sp", d)


def tune(D):
    G4 = nn("G4"); acc = {s for s, _ in W}
    for b in (0, 2):
        for st in range(16):
            m = dict(W).get(st); fiddles(D, b, st, nn(m) if m else G4, 1. if m else .8, b == 2, bool(m))
            if m: pub(D, "pno", b, st, 1.4, nn(m) - 12, 1., .8); pub(D, "pno", b, st, 1.4, nn(m), 1., .8); bando(D, "bando", b, st, 1.2 if b == 0 else 1.6, [nn(m) - 12, nn(m)], .75 if b == 0 else 1.)
        for st, l, m, v, fl in line(WEDGE): D.note("lead", b, st, l, m, v)
        D.note("pedal", b, 0, 16, G4, .7)
    def slam(b, tx):
        for st, l, m, v, fl in line(tx):
            d = D.d(b, st, l); D.note("lead", b, st, l, m, v); hot = l < 2
            D.add("solo", play("violin", m, d, v, 0, .035, None, .05, .008, frm=m - (5 if st == 0 else 1.), glide=.05, tilt=False) * 7, D.t(b, st), 1.1, .1)
            for q in (m, m - 12): D.add("vns", play("vn_su" if q > 60 else "va_su", q, d, v, 0, .035, None, .08, .01, tilt=False) * 7, D.t(b, st), .7, (-.4, .4)[q == m]); spic(D, "vns", b, st, q, v, "vn_sp" if q > 60 else "va_sp", .2)
            bando(D, "bando", b, st, l, chord(b, st)[-2:] + [m] if hot else [m - 12, m], v); pub(D, "pno", b, st, l, m, v); pub(D, "pno", b, st, l, m - 12, v)
    slam(1, CUT); slam(3, SNARL); slam(7, LEAD[7])
    for st, l, m, v, fl in line(REPLY): bando(D, "bando", 3, st, l, [m - 12 + 12, m + 12], v * 2.1, .15, "harm_v"); D.note("lead", 3, st, l, m, v); [D.add("low", play("vc_su", q, D.d(3, st, l), v, 0, .04, None, .08, .012, tilt=False) * 7, D.t(3, st), 1., -.2) for q in (m, m - 12)]
    # bars 5-6: it can sing, and that is worse
    sg = lines(D, SONG)
    for y, t in legato("violin", sg, rel=.08, glide=.07, start=.05, att=.02): D.add("sing", y, t - .015, 1., .25)
    for y, t in legato("harm_v", [(a, d, m - 12, v, f) for a, d, m, v, f in sg], rel=.05, glide=.05, start=.03, att=.012): D.add("reed", y, t - .005, 1., -.25)
    for y, t in legato("harm", [(a, d, m + .07, v, f) for a, d, m, v, f in sg], rel=.05, glide=.05, start=.03, att=.012): D.add("reed", y, t - .005, .5, -.1)
    for y, t in legato("vn_su", sg, rel=.10, glide=.08, start=.10, att=.03): D.add("wide", y, t - .02, 1., -.4)
    # bar 7: it shrinks, it is gone, it grows
    for i, (st, m) in enumerate(((0, "G5"), (1, "G4"), (2, "D5"), (3, "G4"), (4, "Ab4"), (5, "G4"))): D.add("shrink", key("vsolo_sp", nn(m), .15, 1., i, zone=(0, 0, -5, -5, -12, -12)[i]), D.t(6, st) - .008, (1., .6, .85, .5, .7, .45)[i], .16 * i); D.add("shrink", key("kpno", nn(m), .12, 1., 0, zone=(0, 0, -5, -5, -12, -12)[i]), D.t(6, st), (1., .6, .85, .5, .7, .45)[i], .16 * i)
    for i, q in enumerate(LEAD[6].split("|")):
        s, l, n, v = q.split(); D.note("lead", 6, float(s), float(l), nn(n), float(v))
        if i >= 3: fiddles(D, 6, float(s), nn(n), float(v), True, True); pub(D, "pno", 6, float(s), .9, nn(n) - 12, float(v))
    tiny(D, 1, 13, [79] * 3, 1., .9, .85, ("kpno",), (1.,), gate=.5)               # fingernails on the table, counting you in
    tiny(D, 7, 13, [79] * 3, 1., .9, -.85, ("kpno",), (1.,), gate=.5)
    return D


def answers(D):
    # marcato: piano, basses and cellos stamp the four beats
    for b in range(8):
        for i, st in enumerate((0, 4, 8, 12)):
            if (b == 1 and st >= 8) or b in (6, 7): continue
            r = {"Cm": 36, "Cm9": 39, "G7": 43, "G7b9": 43, "Ab7": 44, "Ab": 44, "Fm9": 41, "Db": 37, "D7": 38}[at(b, st)]; v = (1., .75, .95, .75)[i]
            for q in (r, r + 12): D.add("stamp", key("kpno", q, D.d(b, st, 1.5), v, 0), D.t(b, st), .8, -.15)
            D.add("stamp", key("cb_sp", r if r >= 40 else r + 12, .2, v, i), D.t(b, st) - .01, 1., .1); spic(D, "stamp", b, st, r + 12, v, "vc_sp", .2)
        if b in FULL:                                                          # squeeze-box and guitar push between the stamps
            for st, l in ((2, .8), (6, .8), (10, .8), (14, .8)) if b < 4 else ((2, .8), (5, .8), (10, .8), (13, .8)):
                D.add("gtr", gtr_chord(chord(b, st)[:3], D.d(b, st, l), 1., st % 8 == 6, st, strum=.006), D.t(b, st) + D.hum(.002), 1., .5)
                if b >= 4: bando(D, "push", b, st, l, [m - 12 if m > 71 else m for m in chord(b, st)][:3], .8, p=-.4)
            for st in range(16):
                if st % 4 in (1, 3): D.add("gtr", drum("chuck", .8) * 7, D.t(b, st) + D.hum(.002), .5, .5)
    for b, st, l, a in ((2, 11, 1.4, "Eb3 G3"), (2, 14, 1.4, "F#3 C4"), (3, 0, 2.4, "Ab2 Eb3"), (3, 8, 2.4, "G2 F3"), (4, 8, 5.6, "Db3 Ab3"), (5, 8, 3.6, "Ab2 Gb3"), (5, 12, 3.4, "G2 F3"), (7, 0, 2.4, "C3 G3"), (7, 3, 2.4, "Eb3 C4"), (7, 6, 1.6, "D3 C4"), (7, 8, 1.6, "G2 F3 B3"), (7, 12, 1.2, "Ab2 Eb3")): section(D, "bones", ["tbn" if l < 2 else "tbn_s"], b, st, l, [nn(x) for x in a.split()], .95, .5, 0, "bones", .5)
    # arrastre: the basses drag themselves up into the beat
    for b, st, m in ((2, 0, 36), (4, 0, 41), (7, 0, 36)): d = .34; D.add("drag", play("vc_su", m + 12, d, 1., 0, .02, [(0, -5), (d, 0)], .10, .22, tilt=False) * 7, D.t(b, st) - d - .005, 1., -.1)
    x = sum(key("harm", nn(q), 1.5, 1.) for q in "F4 Ab4 B4 D5".split()); D.add("rev", rev(verb(x, 1.0, 0, .9, 9), .42, .3), D.t(6, 10) - .43)
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.2; D.echo = .75; rhythm(D)
    if only != "db": tune(D); answers(D)
    for b, st, w, k in ((0, 0, "THE WEDGE: a semitone, growing", 2), (1, 0, "the full octave", 3), (1, 8, "chan", 2), (1, 11, "chan. STOP; three fingernails on the table", 3), (2, 0, "FULL GROOVE", 3), (3, 0, "the cut again, higher stakes: the floor moves to A flat", 2), (3, 8, "the squeeze-box replies", 2), (4, 0, "it sings", 3), (5, 8, "falling", 2), (6, 0, "it shrinks", 2), (6, 6, "NOTHING", 3), (6, 10, "it grows, twice as fast", 3), (7, 0, "as big as you", 3), (7, 8, "chan", 3), (7, 12, "chan: the tune comes home, the floor does not. Loops", 3)): D.mark(b, st, w, k)
    return D


TONE = house(-4.4, 2.2)
PARTS = [("lead", "solo"), ("bass", "bass")]
INTRO = dict(kick=-1., bass=-1., solo=-.5, vns=-1., pno=-1.5, bando=-1.5, stamp=-1.5, ohat=-2)
LEADS = ["solo", "vns", "pno", "bando", "sing", "reed", "wide", "shrink"]
T = dict(kick=-15.2, bass=-12.7, snare=-18.4, clap=-17.8, cross=-22.8, ghosts=-27, hat=-26, ohat=-22, tamb=-26, tom=-19.5, crash=-26, castan=-24, solo=-20.2, vns=-19.2, pno=-21.4, bando=-19.4, sing=-18.8, reed=-19.2, wide=-23, low=-21, shrink=-19.5, tiny=-20, stamp=-20, gtr=-23.5, push=-23, bones=-22, drag=-22, rev=-25)
FX = dict(kick=dict(mono=1, soft=-1), bass=dict(mono=1, squash=(-24, 4., .004, .08, .5, 5), pump=.28, hold=.015, rel=.07, eq=[("peak", 800, .9, 2.5), ("peak", 2200, 1., 1.)]), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.3, hp=350), cross=dict(hp=300, room=.2), ghosts=dict(room=.15), hat=dict(hp=5000, lp=11500, soft=-5), ohat=dict(hp=3500, lp=10500, soft=-6, pump=.35), tamb=dict(hp=3500), tom=dict(soft=-2, room=.3, punch=3), crash=dict(hp=500, pump=.4), castan=dict(hp=600, room=.1),
          solo=dict(hp=220, room=.12, plate=.14, eq=[("peak", 2900, 1., -2.)]), vns=dict(hp=200, room=.15, plate=.12, eq=[("peak", 2900, 1., -2.)]), pno=dict(hp=120, room=.12, soft=-5), bando=dict(hp=170, room=.14, plate=.06, eq=[("peak", 2600, 1., -2.5), ("highshelf", 5000, .7, -4.)]), sing=dict(hp=220, plate=.22, echo=.10, eq=[("peak", 2900, 1., -2.5)]), reed=dict(hp=170, plate=.12, eq=[("peak", 2600, 1., -2.), ("highshelf", 5000, .7, -4.)]), wide=dict(hp=300, plate=.25, pump=.2, lp=9000), low=dict(hp=90, room=.12), shrink=dict(hp=250, room=.05), tiny=dict(hp=500, soft=-6, room=.04, lp=9000), stamp=dict(hp=60, soft=-4, room=.15, pump=.25, eq=[("peak", 250, .9, -2.)]), gtr=dict(hp=240, room=.08, eq=[("peak", 2400, .8, 2.5)]), push=dict(hp=250, room=.12, eq=[("highshelf", 4500, .7, -4.)]), bones=dict(hp=85, room=.15, eq=[("peak", 1500, .9, 2.)]), drag=dict(hp=60, room=.1), rev=dict(hp=250))
