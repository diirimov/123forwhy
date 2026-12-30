"""SET 2, V1 THE CURSED CANDY SHOP: 134 BPM, D minor. A fairground that has gone wrong.

The voice of this one is the shop's detuned piano with short violins; the carousel organ pumps the chords, a real
tuba walks under them. Under the narrator the music box plays the tune in D MAJOR; on "kill" its notes turn minor,
and at the drop it comes back in D minor with an E flat where the ear does not expect one.

The hook, one bar, a syncopated chant that spins on its first note, jumps a fifth and winds down:
D E D  A . . G E . . F D C#.
Bars 4-5 the crank slows the tune to half speed on the music box and plucked strings."""
from candy import *

NAME, BPM = "POISONED_CANDY_V1_CURSED_SHOP_SET2", 134
C = Clock(BPM, 14, 16, .54)
GAP = .040
LUFS = -10.5
MUSIC = -16.7

LEAD = {
    "A": "0 1 D5 | 1 1 E5 .8 | 3 1 D5 .85 | 4 2 A5 | 7 1 G5 .85 | 8 2 E5 | 11 1 F5 .85 | 12 2 D5 | 14 2 C#5 .95",
    "B": "0 1 G5 | 1 1 A5 .8 | 3 1 G5 .85 | 4 2 D6 | 7 1 C6 .85 | 8 2 A5 | 11 1 Bb5 .85 | 12 2 G5 | 14 2 E5 .95",
    "D": "0 1 Eb5 | 1 1 F5 .8 | 3 1 Eb5 .85 | 4 2 Bb5 | 7 1 G5 .85 | 8 2 A5 | 11 1 C#6 .9 | 12 2 Bb5 | 14 2 A5 .95",
    "E": "0 4 D6 | 4 4 F6 .9 | 8 4 D6 | 12 4 Bb5 .9",
    "F": "0 4 E6 | 4 4 C#6 .9 | 8 2 G5 | 10 2 Bb5 .85 | 12 4 A5 .9",
}
FORM = "A B D A E F A B D A E F A B".split()
HARM = {"A": "Dm Dm Dm A7", "B": "Gm Gm A7 A7", "D": "Eb Eb A7 A7", "E": "Dm Dm Bb Bb", "F": "A7 A7 Gm A7"}
ROOT = {"Dm": 38, "A7": 33, "Gm": 31, "Eb": 39, "Bb": 34, "D": 38, "G": 31}
FIFTH = {"Dm": 33, "A7": 40, "Gm": 38, "Eb": 34, "Bb": 41, "D": 33, "G": 38}
CHORD = {"Dm": "A3 D4 F4", "A7": "G3 C#4 E4", "Gm": "Bb3 D4 G4", "Eb": "Bb3 Eb4 G4", "Bb": "Bb3 D4 F4", "D": "A3 D4 F#4", "G": "B3 D4 G4"}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def below(m, chord):
    pcs = {nn(x) % 12 for x in CHORD[chord].split()}
    q = m - 3
    while q % 12 not in pcs:
        q -= 1
    return q


def play():
    B = Bus(C.n)
    k = kick(55, 105, 330, .020, .006, .046, .066, .33, 1.9, .40, .24, "shop2")
    for t in KICKS:
        B.add("kick", k, t)
        B.hit("kick", t)
    for b in range(C.bars):
        f = FORM[b]
        h = HARM[f].split()
        var, full = f in "EF", b >= 2
        ch = lambda s: h[s // 4]
        nxt = ROOT[HARM[FORM[(b + 1) % len(FORM)]].split()[0]]
        # ---- the tuba walks: oom-pah on the off-beats, root and fifth, two quick steps into the next bar
        P = ((2, 1.7, ROOT[ch(2)], 1.), (6, 1.7, FIFTH[ch(6)], .9), (10, 1.7, ROOT[ch(10)], .95), (13, .9, ROOT[ch(13)] + 12, .7),
             (14, 1.0, FIFTH[ch(14)], .9), (15, .9, nxt - 1 if nxt > 31 else nxt + 1, .75))
        for s, l, m, v in P:
            B.add("bass", tuba_bass(m, C.d(b, s, l) * .9, v, b + s), C.t(b, s))
            B.note("bass", C.t(b, s), m, C.d(b, s, l), v)
        # ---- drums
        for s in (4, 12):
            B.add("clap", clap(b * 2 + s // 12 + 7, snare=.9), C.t(b, s))
            B.hit("clap", C.t(b, s))
        for s in range(16):
            v = (.30, .24, 0., .42)[s % 4]
            if v:
                B.add("hats", st(hat(v, s + b + 3), -.3), C.t(b, s))
            if s % 4 == 2:
                B.add("ohat", st(hat(.9, s + b, True), .28), C.t(b, s))
            B.add("shaker", st(shaker((.34, .22, .62, .30)[s % 4] * (1. if full else .6), s + b), .55), C.t(b, s) - .004)
        for s, v in grid(".......6..5....." if b % 2 == 0 else "...4...6..5..3.."):             # rim against the tune
            B.add("rim", st(kit("cross", v, s + b, 1), (-.4, .4)[s % 2]), C.t(b, s))
        for s, v in grid("..6...6...6...6."):
            B.add("tamb", st(kit("tamb", v, s + b, 0, 2000), .5), C.t(b, s) + .003)
        if full:
            for s, v in grid("...5.......5...." if b % 2 == 0 else "...5.......5..34"):
                B.add("wood", st(kit("wood", v, s + b, 3), (-.5, .5)[s % 2]), C.t(b, s))
        if b in (3, 9):
            for j, s in enumerate((12, 13, 14, 15)):
                B.add("fill", st(kit("sn_o", .35 + .15 * j, j + 20, 1), (-.3, .3)[j % 2]), C.t(b, s))
        # ---- the tune: the old piano in two octaves with short violins
        for i, e in enumerate(line(C, b, LEAD[f])):
            e = dict(e, t=e["t"] + float(rng("hum2", b, i).normal(0, .004)), v=e["v"] * float(rng("vel2", b, i).uniform(.92, 1.06)))
            gate = e["d"] * (.90 if e["l"] >= 2 else .82)
            B.note("melody", e["t"], e["m"], e["d"], e["v"])
            if not var:
                B.add("pno_mel", upright(e["m"], gate, e["v"], b * 5 + i, 11., oct_=.0), e["t"])
                B.add("pno_mel", upright(e["m"] - 12, gate, e["v"] * .75, b * 3 + i, 8.), e["t"] + .004)
                B.add("violins", violins_short(e["m"], gate, e["v"], b * 7 + i), e["t"] - .012)
                B.add("mbox_top", musicbox(e["m"] + 12, e["v"], b + i, .26), e["t"] + .002)
                B.add("pluck", pluck_lead(e["m"] - 12, gate * .8, e["v"], b + i), e["t"])     # a club pluck under the old piano
                if full and e["l"] >= 2:
                    B.add("violins2", violins_short(below(e["m"], ch(int(e["s"]))), gate, e["v"] * .85, b + i + 60), e["t"] - .008)
                if b >= 6 and e["l"] >= 2:                          # second time round the organ sings with them
                    B.add("organ", carousel(e["m"] - 12, gate, e["v"], b + i, .18, .18), e["t"] - .004)
            else:                                                   # the crank: half speed, box and plucked strings
                B.add("mbox_lead", musicbox(e["m"], e["v"], b * 3 + i, .60), e["t"])
                B.add("mbox_lead", musicbox(e["m"] - 12, e["v"] * .6, b * 3 + i + 1, .50), e["t"] + .008)
                B.add("pizz_lead", pizz(e["m"] - 12, e["v"], b + i), e["t"] - .004)
                B.add("violins2", violins_short(below(e["m"], ch(int(e["s"]))) , e["d"] * .5, e["v"] * .8, b + i + 80), e["t"])
        # ---- the organ pumps: short chords on the off-beats; the piano's left hand on the beat
        for s in (2, 6, 10, 14):
            for j, x in enumerate(CHORD[ch(s)].split()):
                B.add("organ_ch", carousel(nn(x), C.d(b, s, 1.1), .85, s + j + b, .22, .16), C.t(b, s) + .002 * j)
        for s in (0, 8):
            B.add("pno_low", upright(ROOT[ch(s)] + 12, .2, .9, s + b, 8.), C.t(b, s))
        if full:                                                    # plucked strings climb through the chord
            x = [nn(y) + 12 for y in CHORD[ch(8)].split()]
            for j, s in enumerate((7, 9, 11) if b % 2 == 0 else (1, 7, 9, 11, 15)):
                xs = [nn(y) + 12 for y in CHORD[ch(s)].split()]
                B.add("pizz", st(pizz(xs[j % 3], .75, j + b).mean(1), (-.65, .65)[j % 2]), C.t(b, s))
        if f == "D":
            B.add("bells", tingle(nn("Eb7"), .9, b), C.t(b, 10))
    B.add("impact", boom(55., .65, 1.), C.t(0))
    B.add("impact", crash(.32, 3, .40), C.t(0))
    for j, m in enumerate(("D7", "A6")):
        B.add("bells", tingle(nn(m), 1., j + 30), C.t(0) + .01 * j)
    opening(B)
    return B


def opening(B):
    """pick-up and two bars under the narrator: the music box in D major, turning minor on the last two notes"""
    up = [dict(t=C.t(-3, s), d=C.d(-3, s, 2), m=nn(x), v=v) for s, x, v in ((12, "A4", .95), (14, "C#5", 1.))]
    for i, e in enumerate(up):
        B.add("i_mbox", musicbox(e["m"], e["v"], i + 3), max(e["t"], 0.))
        B.add("i_mbox", musicbox(e["m"] + 12, e["v"] * .4, i + 9, .4), max(e["t"], 0.) + .006)
        B.note("melody", e["t"], e["m"], e["d"], e["v"])
    box = ("0 1 D5 | 1 1 E5 .8 | 3 1 D5 .85 | 4 2 A5 | 7 1 G5 .9 | 8 2 E5 | 11 1 F#5 .9 | 12 2 D5 | 14 2 C#5",
           "0 1 G5 | 1 1 A5 .8 | 3 1 G5 .85 | 4 2 D6 | 7 1 C6 .9 | 8 2 A5 | 11 1 Bb5 .95 | 12 2 G5 | 14 2 E5")
    for k, bar in enumerate((-2, -1)):
        for i, e in enumerate(line(C, bar, box[k])):
            B.add("i_mbox", musicbox(e["m"], e["v"], k * 16 + i, .62), e["t"])
            B.add("i_mbox", musicbox(e["m"] - 12, e["v"] * .30, k * 16 + i + 5, .45), e["t"] + .007)
            B.note("melody", e["t"], e["m"], e["d"], e["v"])
    harm = ((-2, 0, 16, "D", "D3 A2"), (-1, 0, 8, "G", "G2 D3"), (-1, 8, 8, "A7", "A2 E3"))
    for bar, s, length, name, low in harm:
        r, f = (nn(x) for x in low.split())
        B.add("i_pizz", pizz(r, 1., bar + s, .0, 0.), C.t(bar, s))
        if length >= 8:
            B.add("i_pizz", pizz(f, .8, bar + s + 1, .0, 0.), C.t(bar, s + length // 2))
        for j, x in enumerate(CHORD[name].split()):
            B.add("i_organ", carousel(nn(x), C.d(bar, s, length) * .96, .8, s + j, .18, .14), C.t(bar, s))
    B.add("i_bells", tingle(nn("Eb7"), .85, 3), C.t(-1, 11))                       # the wrong bell, as the tune turns
    for j, s in enumerate((12, 13, 14, 15)):                                       # the drummer's roll into the drop
        B.add("i_run", st(kit("sn_o", .25 + .2 * j, j + 40, 1), (-.25, .25)[j % 2]), C.t(-1, s))
    B.add("i_sw", swell(C.beat, 1., 8), C.t(-1, 12))


SPEC = {
    "_": dict(t60=1.3),
    "kick": dict(l=-11.8, soft=10),
    "bass": dict(l=-12.0, hp=32, mono=1, soft=10, dip=(.85, .045, .06), eq=(("peak", 180, .8, 1.5), ("highshelf", 1500, .7, -2.))),
    "clap": dict(l=-19.0, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-14),
    "hats": dict(l=-28, soft=9, hp=5200, eq=(("highshelf", 10500, .7, -3.),)),
    "ohat": dict(l=-28.5, soft=10, hp=4600, eq=(("highshelf", 10500, .7, -3.),), room=-18),
    "shaker": dict(l=-33, hp=3800),
    "rim": dict(l=-29, soft=10, hp=300, room=-12, echo=-20),
    "tamb": dict(l=-33, hp=2500, room=-16),
    "wood": dict(l=-29, hp=300, room=-12, echo=-18),
    "fill": dict(l=-24, soft=10, hp=150, room=-10),
    "pno_mel": dict(l=-13.6, hp=200, soft=11, dip=(.10, .02, .06), hall=-20, room=-17),
    "violins": dict(l=-14.6, hp=300, soft=10, eq=(("peak", 3200, .9, -1.5),), dip=(.10, .02, .06), hall=-13, room=-15),
    "violins2": dict(l=-23.5, hp=320, eq=(("highshelf", 6000, .7, -3.),), hall=-13, wide=2.),
    "organ": dict(l=-20.0, hp=250, soft=10, eq=(("peak", 3500, .9, -3.), ("highshelf", 5500, .7, -3.)), hall=-15, dip=(.2, .02, .07)),
    "organ_ch": dict(l=-21.0, hp=300, soft=10, eq=(("peak", 1800, .8, -1.5), ("highshelf", 5500, .7, -3.)), room=-14, hall=-18, dip=(.3, .02, .08), wide=3.),
    "pluck": dict(l=-19.5, hp=260, soft=10, eq=(("highshelf", 6000, .7, -3.),), dip=(.22, .02, .08), hall=-18, wide=2.),
    "mbox_top": dict(l=-28, hp=700, eq=(("highshelf", 7000, .7, -3.),), hall=-12, echo=-20),
    "mbox_lead": dict(l=-14.0, hp=420, soft=10, eq=(("peak", 3200, .9, -2.), ("highshelf", 8000, .7, -3.)), hall=-12, echo=-18, room=-15),
    "pizz_lead": dict(l=-18.0, hp=220, hall=-14, room=-14),
    "pno_low": dict(l=-22.0, hp=70, dip=(.55, .03, .10), room=-16, eq=(("peak", 300, .8, -2.),)),
    "pizz": dict(l=-23.0, hp=260, hall=-14, room=-14, dip=(.2, .02, .08)),
    "bells": dict(l=-29, hp=1500, eq=(("highshelf", 9000, .7, -4.),), hall=-10),
    "impact": dict(l=-24, soft=8, hp=30),
    # under the narrator
    "i_mbox": dict(l=-19.5, hp=360, soft=10, eq=(("peak", 1800, .8, -3.), ("highshelf", 7500, .7, -2.)), hall=-12, echo=-19, room=-16),
    "i_organ": dict(l=-22.5, hp=240, hall=-10, eq=(("peak", 1500, .8, -2.), ("highshelf", 4500, .7, -3.))),
    "i_pizz": dict(l=-20.5, hp=120, hall=-12, room=-15),
    "i_bells": dict(l=-27, hp=1500, hall=-9),
    "i_run": dict(l=-24, soft=9, hp=250, hall=-12),
    "i_sw": dict(l=-31, hp=600),
}
