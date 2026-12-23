"""02 THE BROKEN MUSIC BOX - 134 BPM, A minor, dead-straight clockwork grid.

A nursery cell of five notes (E E G E A), stepped down (C C E C F), up (D D F D Bb) and stuck (E E G# E B-B-B-B).
Four plain eighths and one long note: a child could sing it. The groove underneath is anything but plain.
The box is out of tune with itself (each note is two tines), and on the second pass a sour bell leans on the long
note from a semitone above. In bar 4 the cylinder sticks, on the same dotted pulse as the laugh; in bar 8 it sticks
and winds DOWN (B Bb A G#) while the beat holds, then snaps back on the final hit at 14.328 s.
"""
import instruments as I
import cp_inst as C
import gs_inst as G
import gs_laughs as L
import samples as S
from parts import melody, doubled, hits, kick4, bassline, Human
from cp_song import Song

BPM = 134
M1 = [(0, 2, 88), (2, 2, 88, .85), (4, 2, 91, .95), (6, 2, 88, .85), (8, 4, 93)]
M2 = [(0, 2, 84), (2, 2, 84, .85), (4, 2, 88, .95), (6, 2, 84, .85), (8, 4, 89)]
M3 = [(0, 2, 86), (2, 2, 86, .85), (4, 2, 89, .95), (6, 2, 86, .85), (8, 4, 94)]
M4 = [(0, 2, 88), (2, 2, 88, .85), (4, 2, 92, .95), (6, 2, 88, .85)]
TUNE = [M1, M2, M3, M4]
STUCK = [(8, 1.5, 95), (9.5, 1.5, 95, .85), (11, 1.5, 95, .95), (12.5, 1.5, 95, .85), (14, 2, 92, .95)]
SOUR = {4: [(9.5, 1, 94), (11, 1, 93)], 5: [(9.5, 1, 90), (11, 1, 89)], 6: [(9.5, 1, 95), (11, 1, 94)]}
CH = {"Am": (33, [64, 69, 72]), "F": (29, [65, 69, 72]), "Bb": (34, [65, 70, 74]), "E7": (28, [64, 68, 74])}
PLAN = ["Am", "F", "Bb", "E7"] * 2
RIFF = [(2, 1.6, 0, 1), (5, 1, 0, .7), (6, 1.6, 12, .85), (10, 1.6, 0, 1), (13, 1, 7, .75), (14, 1, 12, .9), (15, 1, 0, .7)]
RIFF2 = [(2, 1, 0, 1), (3, 1, 0, .7), (5, 1, 12, .75), (6, 1, 0, .95), (7, 1, 7, .7), (10, 1, 0, 1), (11, 1, 12, .75), (13, 1, 7, .75), (14, 1, 12, .95), (15, 1, 10, .75)]
WOOD = [[(0, .7, 0), (3, .95, 5), (6, .8, 0), (7, .5, 5), (10, .95, 5), (13, .8, 0), (15, .6, 5)],
        [(1, .6, 5), (3, .9, 0), (6, .9, 5), (9, .8, 0), (11, .95, 5), (14, .8, 0)]]
ANS = {1: [(12, 1, 76), (13, 1, 77, .85), (14, 1, 76, .9), (15, 1, 72, .85)],
       5: [(12, 1, 76), (13, 1, 77, .85), (14, 1, 81, .9), (15, 1, 84, .95)]}


def pz(m, d, v, **k):
    """Plucked strings: a real concert-harp string (VCSL) for the body, a small modelled pizzicato section for the
    finger. The section alone turns scratchy above C5, so it gets quieter and darker as the line climbs."""
    p = G._norm(C.pizz(m, v, t60=.35, players=4, seed=3, length=.6))
    hi = min(max((m - 66) / 14, 0), 1)
    p = G.butter(p, "low", 5200 - 2200 * hi)
    y = p * (.75 - .5 * hi)
    q = S.harp(m, 1.0, length=.2, release=.16)
    q = G._norm(q)[: len(y)] * (.45 + .4 * hi)
    y[: len(q)] += q
    return G._norm(y) * v


def build():
    s = Song("02_THE_BROKEN_MUSIC_BOX", "THE BROKEN MUSIC BOX", BPM, key="A minor (B flat, E7)")
    KW = dict(tune=55.0, start=230, p_tau=.02, hold=.035, decay=.13, drive=2.1, click=.28, knock=.2, knock_hz=1900)
    h = Human(22)
    for b, nm in enumerate(PLAN):
        root, tri = CH[nm]
        s.chord(b, 0, nm)
        up, wind = b >= 4, b == 7
        kick4(s, b, **KW)
        hits(s, "clap", I.clap, b, [4, 12], seed=1, tail=.075, tone=1550)
        hits(s, "rim", I.rim, b, [(4, .9), (12, .9), (7, .5), (14.0, .45)], seed=2)
        hits(s, "hat", I.hat, b, [(x, .9 if x % 4 == 2 else (.35 if x % 2 == 0 else .5)) for x in (range(16) if up else range(0, 16, 2))], seed=3, length=.05)
        hits(s, "ohat", I.ohat, b, [(x, .8) for x in (2, 6, 10, 14)], seed=4, length=.11)
        for x, v, p in WOOD[b % 2]:
            s.add("wood", G.perc(v, b + x, "wood", length=.16, decay=.045, hp=350, lp=5500, pitch=p - 2), s.t(b, x) + h.ms(1.5), pan=.4 if p else -.4)
        if up:
            hits(s, "clave", I.clave, b, [(x, .75) for x in (2, 5, 8, 11, 14)], seed=6, pitch=3)
            hits(s, "shaker", I.shaker, b, [(x, .8 if x % 4 == 2 else .4) for x in range(16)], seed=5)
        rf = [r for r in (RIFF2 if up else RIFF)]
        if wind:
            rf = [(2, 1, 0, 1), (3, 1, 0, .7), (5, 1, 12, .75), (6, 1.6, 0, .95), (10, 1.6, 0, .9), (14, 1.6, 4, .9)]
        bassline(s, "bass", G.bass_bounce, b, rf, root, hum=h)
        for x in (2, 6, 10, 14):                       # pizzicato "chick"
            for i, m in enumerate(tri):
                s.add("pizz", pz(m, .2, .75 if x % 8 == 2 else .6), s.t(b, x) + i * .004 + h.ms(1.5), pan=-.35 + .15 * i)
        # ---- the tune
        ph = TUNE[b % 4] + (STUCK if b == 3 else [])
        melody(s, "box", G.music_box, b, ph, legato=1.0, hum=Human(b), glide=False, layer="lead")
        doubled(s, "box_low", pz, b, ph, vel=.85, transpose=-12, pan=.15)
        if up:
            doubled(s, "vibes", G.bell_sour, b, ph, vel=.7, transpose=-12, pan=-.2, cents=0)
            doubled(s, "sour", G.bell_sour, b, SOUR.get(b, []), vel=.9, transpose=-12, pan=.35)
        if b in ANS:
            doubled(s, "pizz_ans", pz, b, ANS[b], vel=1.0, pan=-.3, layer="answer")
    # bar 8: the spring runs down, a semitone per turn, on the laugh's own pulse
    for x, m, v in ((8, 95, 1), (9.5, 94, .95), (11, 93, .95), (12.5, 92, .95)):
        s.add("box", G.music_box(m, .16, v, slump=.55, sour=14), s.t(7, x)); s.note("lead", s.t(7, x), m, .16, v)
        s.add("box_low", pz(m - 12, .2, .8 * v), s.t(7, x), pan=.15)
    # ---- laughter: small, answering the long note
    L.run(s, "laugh_a", ["l2", "l3", "l4"], 0, [12, 13.5, 15], .8, [.9, 1, .8], label="answers the first phrase", pan=.15)
    L.run(s, "laugh_a", ["l4", "l5", "l6"], 2, [12, 13.5, 15], .8, [1, .9, .8], label="answers the third phrase", pan=.15)
    L.run(s, "laugh_a", ["l2", "l3", "l4"], 4, [12, 13.5, 15], .9, [.9, 1, .9], label="the same answer again", pan=.15)
    L.run(s, "laugh_a", ["l5", "l6", "l8"], 6, [12, 13.5, 15], .9, [1, .9, .9], pan=.15)
    L.run(s, "laugh_a", ["l2", "l3", "l4", "l5"], 7, [8, 9.5, 11, 12.5], .9, [.9, 1, .95, .9], label="laughs in unison with the stuck cylinder", pan=.15)
    for i, x in enumerate((13, 14, 14.5, 15, 15.5)):
        s.add("fill", I.snare_layer(.5 + .1 * i, i, length=.14), s.t(3, x))
        s.add("fill", I.snare_layer(.55 + .1 * i, i, length=.14), s.t(7, x))
    t8 = s.t(8, 0)
    s.add("rev", I.reverse_cymbal(s.t(4, 0) - s.t(3, 13), .55), s.t(3, 13)); s.add("rev", I.reverse_cymbal(t8 - s.t(7, 13), .55), s.t(7, 13))
    for t in (s.t(4, 0), t8):
        s.add("impact", I.sub_boom(.75, f0=105, f1=55), t); s.add("crash", I.crash(.7, idx=0), t)
    s.add("kick", I.kick(1.0, **KW), t8); s.kicks.append(t8)
    s.add("clap", I.clap(1.0, idx=5), t8)
    s.add("bass", G.bass_bounce(33, .42, 1.0), t8)
    for m in (93, 88, 84):
        s.add("box", G.music_box(m, .5, .8, sour=12), t8)
    for m in (69, 72, 76, 81):
        s.add("pizz", pz(m, .3, .8), t8)
    s.final_t = t8
    return s


MIX = {
    "kick": dict(g=-1.2), "bass": dict(g=-4, sc=6, rel=.075, hp=42, eq=((240, 1, -2.5), (800, .9, 2.0)), ld=1),
    "clap": dict(g=0, room=-15, plate=-17), "rim": dict(g=-4.5, room=-14), "hat": dict(g=-8.5), "ohat": dict(g=-9.5, sc=2.5, rel=.1),
    "wood": dict(g=-2.5, room=-13, plate=-20, ld=3), "clave": dict(g=-12, room=-13), "shaker": dict(g=-15),
    "pizz": dict(g=-9.5, sc=2, rel=.1, hp=180, room=-12, plate=-19, ld=3), "pizz_ans": dict(g=-9, room=-12, plate=-17, ld=3),
    "box": dict(g=-7.7, sc=1, rel=.1, plate=-15, dly=-20, hall=-24, ld=6), "box_low": dict(g=-4, plate=-16, ld=5),
    "vibes": dict(g=-12, plate=-15, sc=2, rel=.1, ld=5), "sour": dict(g=-13.5, plate=-15, dly=-20, ld=5),
    "laugh_a": dict(g=8, plate=-14, dly=-21, hp=160),
    "fill": dict(g=-8, room=-14), "impact": dict(g=-9), "crash": dict(g=-15, hall=-18), "rev": dict(g=-15, hall=-15),
}
DELAY = .75 * 60 / BPM
