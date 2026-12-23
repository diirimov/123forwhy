"""V3 - THE MAD FIDDLER. 130 BPM, C sharp minor (harmonic, with G and D natural). Straight triplets over four on the floor.

THE HOOK, and the thing that copies it:   fiddle   C# . G# E D# B#          accordion   C# . G# E D# B#
                                          fiddle   D# . G# F# E D#          accordion   D# . G# F# E D#
Whatever the fiddle plays, the accordion must repeat. Bar 3: the copy goes wrong. Bars 5-6: it cannot wait any more and
comes in one beat late, on top of the tune (a round). Bar 7: they snatch three notes from each other, creeping up by semitones.
Bar 8: they are one instrument. Final hit on beat 4.
Grid: 12 triplet steps per bar (0, 3, 6, 9 = the beats)."""
from jf_play import *

DELAY = 60 / 130 * 2 / 3
A = ":v=1.12"
a_ = lambda o=0, x="", y="": [f"{0 + o}:1.7:C#5{A}:sl=C5", f"{2 + o}:.9:G#4", f"{3 + o}:.95:E5{A}", f"{4 + o}:.9:D#5", f"{5 + o}:.95:C5"]
b_ = lambda o=0: [f"{0 + o}:1.7:D#5{A}:sl=C#5", f"{2 + o}:.9:G#4", f"{3 + o}:.95:F#5{A}", f"{4 + o}:.9:E5", f"{5 + o}:.95:D#5"]
c_ = lambda o=0: [f"{0 + o}:1.7:E5{A}:sl=D#5", f"{2 + o}:.9:G#4", f"{3 + o}:.95:G#5:v=1.18", f"{4 + o}:.9:G5", f"{5 + o}:.95:E5"]
J_ = " ".join
FID = [J_(a_()), J_(b_()), J_(c_()),
       "0:.9:G#5:v=1.15 1:.9:G5 2:.9:G#5 3:.9:A5:v=1.15 4:.9:G#5 5:.9:F#5 6:.9:E5:v=1.15 7:.9:D#5 8:.9:C#5 9:1.6:C5:v=1.2:sc=.6 11:.95:G#4",
       J_(a_()[:3]) + " 3:.95:E5" + A + " 4:.45:D#5 4.5:.45:E5 5:.95:C5 " + J_(a_(6)),
       J_(c_()[:3]) + " 3:.95:G#5:v=1.18 4:.45:G5 4.5:.45:G#5 5:.95:E5 6:1.7:G#5:v=1.18:sl=G5 8:.9:C#5 9:.95:C#6:v=1.2 10:.9:C6 11:.95:A5",
       "0:.95:E5:v=1.15 1:.9:D#5 2:.95:C#5 6:.95:F5:v=1.18 7:.9:E5 8:.95:D5",
       "0:.95:F#5:v=1.18 1:.9:F5 2:.95:D#5 3:.95:G5:v=1.2 4:.9:F#5 5:.95:E5 6:.9:G#5:v=1.22 7:.9:A5 8:.9:C6:v=1.22"]
nosl = lambda q: " ".join(":".join(x for x in tok.split(":") if not x.startswith("sl=")) for tok in q.split())
ACC = [J_(a_(6)), J_(b_(6)), "6:1.7:E5" + A + " 8:.9:G#4 9:.95:G#5:v=1.18 10:.9:F#5 11:.95:D5:v=1.1",
       "0:.9:G#5 1:.9:G5 2:.9:G#5 3:.9:A5 4:.9:G#5 5:.9:F#5 6:.9:E5 7:.9:D#5 8:.9:C#5 9:1.6:C5:v=1.1",
       J_(a_(3)) + " 9:1.7:C#5" + A + " 11:.9:G#4", "0:.95:E5 1:.9:D#5 2:.95:C5 3:1.7:E5" + A + " 5:.9:G#4 6:.95:G#5 7:.9:G5 8:.95:E5 9:1.7:G#5" + A + " 11:.95:C#5",
       "3:.95:E5:v=1.15 4:.9:D#5 5:.95:C#5 9:.95:F5:v=1.18 10:.9:E5 11:.95:D5", "0:.95:F#5 1:.9:F5 2:.95:D#5 3:.95:G5 4:.9:F#5 5:.95:E5 6:.9:G#5 7:.9:A5 8:.9:C6"]
r_ = lambda n, p=None, o=0: f"{1 + o}:.9:{n}:v=.68 {2 + o}:.95:{p or n}"
B = [J_([r_("C#2"), r_("C#2", "G#2", 3), r_("C#2", None, 6), r_("G#1", "C2", 9)]), J_([r_("G#1"), "4:1.85:G#2", r_("G#1", None, 6), r_("A1", "C2", 9)]),
     J_([r_("C#2"), r_("C#2", "C#3", 3), r_("A1", None, 6), r_("A1", "A2", 9)]), J_([r_("F#2"), r_("F#2", "D2", 3), r_("G#1", None, 6)]) + " 10:.9:G#1 11:.9:C2",
     J_([r_("C#2"), r_("C#2", "G#2", 3), r_("C#2", None, 6), r_("G#1", "C2", 9)]), J_([r_("C#2"), "4:1.85:C#3", r_("A1", "A2", 6), r_("A1", "B1", 9)]),
     J_([r_("C#2"), r_("C#2", "C#3", 3), r_("D2", None, 6), r_("D2", "D2", 9)]), J_([r_("D#2"), r_("E2", None, 3), r_("G#1", "G#1", 6)])]
CH = [("C#m", "C#m"), ("G#7", "G#7"), ("C#m", "A"), ("F#m", "G#7"), ("C#m", "C#m"), ("C#m", "A"), ("C#m", "D"), ("D#dim", "G#7")]
P = {"C#m": ("G#4 C#5", "E5 G#5", "C#4 G#4"), "G#7": ("F#4 C5", "D#5 G#5", "C4 F#4"), "A": ("E4 C#5", "C#5 E5", "C#4 E4"), "A#dim": ("E4 A#4", "E5 G5", "C#4 G4"), "F#m": ("F#4 C#5", "F#5 A5", "C#4 F#4"), "D": ("F4 D5", "F5 A5", "D4 F4"), "D#dim": ("F#4 C5", "D#5 A5", "C4 F#4")}
CHQ = {(0, 3): "G#7", (4, 3): "G#7", (7, 1): "A#dim"}            # beats where the bass has already moved on


def build():
    s = Song("JUMPING_FRENCHMEN_V3_MAD_FIDDLER", "THE MAD FIDDLER", 130, swing=2 / 3, key="C# minor", div=12)
    for b in range(8):
        full = b >= 4; end = 9 if b in (3, 7) else 12; cut = lambda p: "".join(c if i < end else "." for i, c in enumerate(p))
        for q in (0, 1): s.chord(b, 6 * q, CH[b][q])
        mel(s, b, FID[b], F.fiddle, "fiddle", 1.14 if b < 3 else 1., log="lead", pan=-.26, hum=4)
        mel(s, b, nosl(FID[b]), F.low_strings, "low", 1., tr=-12, pan=-.05, gate=.8, hum=5)
        mel(s, b, nosl(ACC[b]), F.accordion, "acc", 1.12 if b < 3 else 1., log="copy", pan=.34, hum=4, gate=.95, tr=-12 if b == 7 else 0); mel(s, b, nosl(ACC[b]), F.pizz_one, "accpz", 1.1 if b < 3 else 1., pan=.42, hum=3)
        if full: mel(s, b, nosl(FID[b]), lambda m, d, v, idx=0, **k: F.section([m], d, v, idx, rel=.05), "vls", 1., pan=-.6, hum=7, late=6)
        bass(s, b, B[b], gate=.95, cut=1.0, snap=2.2); kicks(s, b, [x for x in (0, 3, 6, 9) if x < end or b == 3], tail=52, bloom=.27, click=.20)
        for q in range(4):                                                        # pizzicato: um-PAH-pah, the PAH on the swung step
            if 3 * q >= end: break
            lo, hi, bs = P[CHQ.get((b, q), CH[b][q // 2])]
            for d, c, v in ((1, lo, .65), (2, hi, .95)): s.add("pizz", F.pizz([x - 12 for x in ch(c)], .16, v * float(s.r.uniform(.92, 1.05)), s.idx("pizz")), s.t(b, 3 * q + d) + s.j(3), pan=.38 if d == 1 else -.36); [s.midi("pizz", s.t(b, 3 * q + d), x - 12, .1, v) for x in ch(c)]
            s.add("chords", F.accordion([x - 12 for x in ch(bs)], .12, .9, s.idx("chords")), s.t(b, 3 * q + 2) + s.j(3), pan=.12); [s.midi("chords", s.t(b, 3 * q + 2), x - 12, .1, .8) for x in ch(bs)]
        claps(s, b, "...9.....9.6" if b == 3 else cut("...9.....9.." if b % 2 == 0 else "...9.....9.7"), 1., n=6)
        hits(s, b, "axe", F.knock, cut("...8.....8.."), .9, pitch=-3, pan=.05)
        hits(s, b, "djembe", "djembe", cut("9.6..89.6.78"), .95, pan=-.3, late=4); hits(s, b, "tumba", "tumba", cut("..8..7..8.79" if b % 2 else "..8..7..8..9"), .95, pan=.28, late=4)
        hits(s, b, "conga", "conga_m", cut(".5.5.5.5.5.5"), .8, pan=.34, late=3)
        hits(s, b, "bell", "woodblock", cut("8.7.86.8.7.8"), .8, pan=.46); hits(s, b, "tamb", "tamb", cut("4.84.84.84.8"), .8, pan=-.42, length=.11); hits(s, b, "shaker", "shaker", cut("836836836836"), .8, pan=.34)
        hits(s, b, "ohat", "hato", cut("..8..8..8..8"), .8, pan=-.06, length=.10); hits(s, b, "frame", "frame", cut("8..6..8..6.7"), .9, pan=-.12, pitch=-2)
        if full: hits(s, b, "tom", "tomf", cut("..8..6.78.89" if b != 6 else "..7..8..7889"), .95, pan=.2, late=3); hits(s, b, "bongo", "bongo", cut("65.65.65.658"), .85, pan=-.46, late=3)
        jb = {1: "11:.9", 3: "9 11:.95", 4: "0:1.05", 5: "11:.9", 6: "3:.6 5:.65 9:.8 11:.9", 7: "0:.8 3:.9 6 7:.9 8"}.get(b, "")
        if jb: hits(s, b, "boots", F.boots, jb, 1., hum=2, n=6); [s.move(b, st, "SWAP_JERK" if b == 6 else "STOMP", strength=3 if v > .9 else 2) for st, v in grid(jb)]
        for st in ((6,) if b < 4 else (3,) if b < 6 else (3, 9) if b == 6 else ()): s.move(b, st, "COPY_STARTS", "accordion", 2)
    stab(s, 1, [(11, .9, "C4 F#4 A4 D#5", 1.)], F.section, "stab", 1.); stab(s, 3, [(9, 1.2, "C4 F#4 A4 D#5", 1.1), (11, .9, "C4 F#4 G#4 D#5", .9)], F.section, "stab", 1.); stab(s, 5, [(11, .9, "C#4 F#4 A4 D#5", 1.)], F.section, "stab", 1.)
    stab(s, 7, [(0, .9, "C4 F#4 A4 D#5", .9), (3, .9, "C#4 G4 A#4 E5", 1.), (6, .8, "C4 F#4 G#4 D#5", 1.1)], F.section, "stab", 1.)
    for st, c, v in ((0, "C#4 D4 G#4", .5), (6, "D4 D#4 A4", .75)): s.add("cluster", F.accordion(ch(c), s.dur(6, st, 5.8), v, s.idx("cl")) * np.linspace(.35, 1, len(F.accordion(ch(c), s.dur(6, st, 5.8), v))), s.t(6, st), pan=-.2)
    s.add("crash", J.drum("crash", .85), s.t(4)); s.add("boom", F.boom(.95, 52), s.t(4))
    t = s.t(7, 9); s.final_t = t; kicks(s, 7, (9,), 1.05, tail=52, bloom=.30); bass(s, 7, "9:3.4:C#2"); hits(s, 7, "boots", F.boots, "9:1.15", 1., hum=0, n=9); s.add("boom", F.boom(1.05, 52), t); s.add("crash", J.drum("crash", .85), t); claps(s, 7, "9", 1.05, n=7); hits(s, 7, "axe", F.knock, "9", .9, pitch=-3)
    mel(s, 7, "9:2.6:C#6:v=1.2:sl=C6:fa=1.0", F.fiddle, "fiddle", 1., log="lead", pan=-.14); mel(s, 7, "9:2.4:C#5", F.accordion, "acc", 1.05, pan=.22); mel(s, 7, "9:2:C#4 9:2:C#3", F.low_strings, "low", 1.1); stab(s, 7, [(9, 1.6, "C#4 G#4 E5 G#5", 1.15)], F.section, "stab", 1.); s.add("pizz", F.pizz(ch("C#4 G#4 E5 C#6"), .3, 1.1, 3), t)
    s.move(7, 9, "FINAL_LANDING", strength=3)
    for b, n, d in ((0, "HOOK", "the fiddle calls, the accordion copies"), (2, "WRONG", "the first bad copy"), (3, "RUN", "unison run into the stop"), (4, "CANON", "the copy comes in a beat late, on top of the tune"), (6, "SNATCH", "three notes each, creeping up"), (7, "ONE", "unison climb, final hit on beat 4")): s.section(b, n, d)
    return s


MIX = {
    "kick": dict(g=0), "boom": dict(g=0), "bass": dict(g=0, sc=5, rel=.09, eq=((380, .8, -5.5),)), "fiddle": dict(g=0, hp=180, lp=9500, eq=((480, .9, -1.5), (1500, .7, 2.), (2900, .9, -1.5)), plate=-15, room=-16, sc=1.5, degrit=(7, 1800)), "vls": dict(g=0, hp=220, lp=8000, plate=-14, room=-16, sc=1.5, degrit=(7, 1800)), "low": dict(g=0, hp=170, lp=5000, room=-17, sc=3),
    "acc": dict(g=0, hp=240, lp=8500, eq=((450, .8, -2.5), (1600, .8, 2.)), room=-16, plate=-17, sc=1.5), "accpz": dict(g=0, hp=250, lp=8000, room=-16), "chords": dict(g=0, hp=170, lp=6000, room=-17, sc=2), "cluster": dict(g=0, hp=200, lp=5000, room=-14, plate=-13, sc=4), "pizz": dict(g=0, hp=320, lp=8500, room=-16, sc=1), "stab": dict(g=0, hp=150, lp=8500, room=-15, plate=-15, degrit=(5, 1800)),
    "clap": dict(g=0, hp=400, lp=9500, room=-14, plate=-16), "axe": dict(g=0, hp=140, room=-15), "djembe": dict(g=0, hp=90, room=-17, sc=3), "tumba": dict(g=0, hp=90, room=-17, sc=2), "conga": dict(g=0, hp=150, room=-17), "tom": dict(g=0, hp=75, room=-17, sc=3), "bongo": dict(g=0, hp=220, room=-17), "frame": dict(g=0, hp=200, lp=5000, room=-17, sc=4),
    "bell": dict(g=0, hp=400, room=-16), "tamb": dict(g=0, hp=3000, lp=11000), "shaker": dict(g=0, hp=3200, lp=11000), "ohat": dict(g=0, hp=3500, lp=11000), "boots": dict(g=0, hp=70, room=-15), "crash": dict(g=0, hp=600, lp=10000, plate=-14),
}
T = dict(boom=-12, bass=-.5, fiddle=-4, vls=-13, low=-14, acc=-5, accpz=-14, chords=-19, cluster=-19, pizz=-13.5, stab=-12, clap=-11, axe=-13, djembe=-14, tumba=-15, conga=-18, tom=-16, bongo=-18, frame=-17, bell=-19, tamb=-22, shaker=-23, ohat=-22, boots=-10.5, crash=-24)
