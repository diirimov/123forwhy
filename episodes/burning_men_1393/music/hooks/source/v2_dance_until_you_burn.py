"""V2 DANCE UNTIL YOU BURN. 136 BPM, A phrygian with the tritone Eb. A stomping ritual: the reeds call, the crowd answers.

HOOK (one bar, then it mutates; the crowd owns beat 4):
   | A . . A C . . Bb A . Bb . HEY! . . . | A . . A C . . D  Eb~~. D HEY! . HEY! . |
   | A . . A C . . Bb A . E .  HEY! . . . | D . . C Bb. . C  A ----- HEY! . HEY! . |
FORM  1-4 over a pedal A | 5-8 the same riff while the floor moves (A - F - D - Bb/A), a burning high reed climbs over it | hit
Groove: rolling 16th bass between the kicks, a barefoot crowd stamping, big hand drums in 3-3-2, iron chains where a club
track has its hi-hats.
"""
import gw_inst as GW, instruments as I, samples as S, kz2_inst as Z, bm_inst as B
from bm_kit import claps, level, phone_bass
from parts import Human
from kz_song import Song
BPM, SW = 136, .53
A = dict(v=1.1, acc=.35, gate=.78); a_ = dict(v=.88, gate=.8); C_ = dict(v=1.1, acc=.3, gate=.9); g_ = dict(v=1., gate=.85)
RIFF = {
    0: [(0, 2.6, 69, A), (3, 1, 69, a_), (4, 3, 72, C_), (7, 1, 70, dict(v=.9)), (8, 2, 69, g_), (10, 2, 70, dict(v=1.06, gate=.75, acc=.2))],
    2: [(0, 2.6, 69, A), (3, 1, 69, a_), (4, 3, 72, C_), (7, 1, 70, dict(v=.9)), (8, 2, 69, g_), (10, 2, 64, dict(v=1.08, gate=.8, scoop=.8))],
    1: [(0, 2.6, 69, A), (3, 1, 69, a_), (4, 3, 72, C_), (7, 1, 74, dict(v=.95)), (8, 3, 75, dict(v=1.14, acc=.3, scoop=1.0, scoop_t=.09, vib=30)), (11, 1, 74, dict(v=.95))],
    3: [(0, 2.6, 74, A), (3, 1, 72, a_), (4, 3, 70, C_), (7, 1, 72, dict(v=.95)), (8, 4, 69, dict(v=1.12, acc=.3, grace=70, vib=24))],
}
for q in range(4): RIFF[q + 4] = RIFF[q]
FLOOR = {0: 33, 1: 33, 2: 33, 3: 34, 4: 33, 5: 41, 6: 38, 7: 34}
NAMES = {0: "A5", 1: "A(b5)", 2: "A5", 3: "Bb-A", 4: "Am", 5: "F7", 6: "D7", 7: "Bb-A"}
UPPER = {0: 52, 1: 57, 2: 52, 4: 52, 5: 57, 6: 52}                                       # upper drone string: never E under Eb or F
KICK = dict(tune=51.0, start=250.0, p_tau=.022, hold=.045, decay=.115, click=.28, knock=.28, knock_hz=1800., drive=2.6, length=.38)


def build():
    s = Song("BURNING_MEN_V2_DANCE_UNTIL_YOU_BURN", "DANCE UNTIL YOU BURN", BPM, 15.0, swing=SW, key="A phrygian + tritone Eb"); h = Human(28)
    for b in range(8): s.chord(b, 0, NAMES[b])
    for b, n, d in ((0, "the_ring", "reed riff, stomps, chains, HEY from bar 1"), (4, "the_burning", "the floor moves under the same riff, high reed climbs, grunts on the off-beats"), (8, "final_hit", "A5")): s.section(b, n, d)
    lead = B.section(s, "lead", "oboe", B.reed(2.0, .22, .8, 220, 6200), 2, seed=3, width=.3, layer="lead"); sax = B.section(s, "sax", "sax", B.reed(2.2, .40, .7, 170, 5600), 2, seed=6, width=.5, cents=8)
    low = B.section(s, "bombard", "bassoon", B.reed(2.4, .40, .7, 110, 4600), 2, seed=11, width=.35, cents=7); core = B.section(s, "core", "alto", B.wood, 2, seed=15, width=.2); pipe = B.Player(s, "pipe", "soprano", B.wood, pan=-.2, seed=23)
    for b in range(8):
        B.play(lead, b, RIFF[b], octave=0); B.play(sax, b, RIFF[b]); B.play(core, b, RIFF[b]); B.play(low, b, RIFF[b], octave=-12); pipe.play(b, RIFF[b], octave=12)
    burn = B.section(s, "burn", "oboe", B.reed(2.0, .2, .8, 300, 6000), 2, seed=31, width=.7, cents=9, layer="burn")
    for b, m in ((4, 76), (5, 77), (6, 78), (7, 79)):
        if b < 7: B.play(burn, b, [(2, 8, m, dict(v=.95, scoop=1.2, scoop_t=.16, vib=26)), (12, 4, m, dict(v=1.05, turn=2 if b == 5 else 1, slur=False))])
        else: B.play(burn, b, [(2, 6, 79, dict(v=1., scoop=1.2, scoop_t=.16, vib=26)), (8, 2, 77, dict(slur=True)), (10, 2, 76, dict(slur=True)), (12, 4, 73, dict(v=1.1, turn=1, slur=False))])
    B.done(lead, core, sax, low, pipe, burn)
    for b in range(8):
        hot = b >= 4; fl = FLOOR[b]; rt = lambda x: 33 if b in (3, 7) and x >= 8 else fl
        for x in (0, 4, 8, 12): t = s.t(b, x); s.add("kick", Z.kick_l(1., idx=b * 4 + x, frame=.40, **KICK), t); s.kicks.append(t)
        for x, v in ((0, 1.), (8, .95)) + (((4, .6), (12, .6)) if hot else ()): s.add("stomp", Z.stomps(v, idx=b * 4 + x, n=9, spread_ms=18, width=.95), s.t(b, x) - .004)
        for x in (4, 12): claps(s, s.t(b, x) + h.ms(.8), 1., b * 10 + x, tail=.09)
        if b % 2: claps(s, s.t(b, 14) + h.ms(1.), .7, b * 10 + 7, tail=.07, track="clap2")
        # ------------------------------------------------------------ rolling bass: three 16ths between every two kicks
        nb = {0: 0, 1: 0, 2: 0, 3: 0} if b in (3, 7) else {1: -2, 3: -2} if b == 6 else {1: -2, 3: 3} if b % 2 == 0 else {1: -2, 3: -5}
        for q in range(4):
            for k, (x, l, v) in enumerate(((1, .85, .5), (2, .95, .66), (3, .85, .62))):
                p = q * 4 + x; v = 1. if p in (3, 6, 11, 14) else v          # accents with the hand drums, 3-3-2
                m = rt(p); last = q in nb and k == 2; iv = nb.get(q, 0) if last else 12 if (q == 1 and k == 1 and hot) else 0; m = m + iv; m = m + 12 if m < 28 else m
                t, d = s.t(b, p) + h.ms(.5), s.dur(b, p, l) * .95; s.add("bass", GW.bounce(m, d, v, pop=iv == 12, drive0=4.6, drive1=2.2, dtau=.05, lp=2100, glide_from=m - 2 if p in (6, 14) else None, glide=.03), t); s.note("bass", t, m, d, v)
        # ------------------------------------------------------------ big hand drums, 3-3-2 against the stomp
        pat = [(0, 1., 74), (3, .8, 108), (6, .9, 142), (8, .8, 74), (10, .5, 142), (11, .85, 108), (14, .9, 142)]
        if b % 2: pat = [(0, 1., 74), (3, .8, 108), (6, .9, 142), (7, .55, 142), (8, .8, 74), (11, .85, 108), (13, .7, 108), (14, .8, 142), (15, .95, 142)]
        if hot: pat = pat + [(2, .5, 142), (5, .55, 108), (9, .5, 142)]
        if b == 7: pat = [z for z in pat if z[0] < 12]
        for x, v, f in pat: s.add("drum" if f > 80 else "bigdrum", B.drum(v * h.v(), f0=f, idx=b * 7 + x, decay=.13 if f < 80 else .095), s.t(b, x) + h.ms(1.3), pan=0 if f < 80 else -.38 if f > 120 else .38)
        for x in range(16):
            v = (0, .34, .55, .42, 0, .34, .62, .42, 0, .4, .55, .5, 0, .36, .62, .5)[x]
            if v: s.add("darb", GW.perc("darbuka", v * h.v(.88, 1.05), b * 3 + x, pitch=1.5 if x % 4 == 2 else 0, length=.16, decay=.045), s.t(b, x) + h.ms(1.4), pan=.24 if x % 2 else -.12)
        # ------------------------------------------------------------ iron where the hats would be
        for x, v in ((2, .95), (3, .42), (6, 1.), (10, .95), (11, .45), (14, 1.)) + (((7, .4), (15, .45)) if hot else ()): s.add("chain", B.chain(v * h.v(.9, 1.05), idx=b * 16 + x, links=7 if v > .8 else 3, spread=.028 if v > .8 else .012, decay=1. if v > .8 else .6), s.t(b, x) + h.ms(1.2), pan=.35 if x % 8 < 4 else -.35)
        for x in range(0, 16, 2): s.add("hat", I.hat((.7 if x % 4 == 2 else .4) * h.v(.9, 1.05), idx=b * 8 + x), s.t(b, x) + h.ms(1), pan=.1)
        for x, v in ((6, .5), (14, .7)): s.add("tamb", B.tambourine(v * h.v(), idx=b * 5 + x, length=.12), s.t(b, x) + h.ms(1.2), pan=-.15)
        for x, v in ((0, .7), (3, .9), (6, 1.), (8, .7), (11, .9), (14, 1.)): s.add("buzz", B.trompette(45, v * h.v(.9, 1.05), .10, seed=b * 16 + x), s.t(b, x) + h.ms(1.2), pan=.15)
    B.gurdy(s, "drone", sorted(sum([[(b, 0, 8, 46, .8), (b, 8, 8, 45, .8)] if b in (3, 7) else [(b, 0, 16, 45, .8)] for b in range(8)], [])), s.t, seed=5, pan=-.25)
    B.gurdy(s, "drone", sorted(sum([[(b, 0, 8, 53, .7), (b, 8, 8, 52, .7)] if b in (3, 7) else [(b, 0, 16, UPPER[b], .7)] for b in range(8)], [])), s.t, seed=25, pan=.25)
    for b, x in ((1, 12), (3, 12), (5, 12), (7, 12)): d = s.t(b + 1, 0) - s.t(b, x + 1); s.add("drag", B.drag(d, .9, idx=b), s.t(b, x + 1), pan=-.3 if b % 4 == 1 else .3)
    # ---------------------------------------------------------------- the crowd answers
    for b in range(8):
        S1 = 14 if b < 4 else 20; B.shout(s, s.t(b, 12), "hey", 1., men=S1, seed=b * 2 + 1, pitch=146, dur=.23)
        if b % 2: B.shout(s, s.t(b, 14), "hey", .95, men=S1, seed=b * 2 + 40, pitch=160, dur=.20)
        if b >= 4:
            for x in ((2, 6, 14) if b in (4, 6) else (2, 6)): B.shout(s, s.t(b, x), "ho", .72, track="voxh", men=12, seed=b * 16 + x, pitch=118, dur=.12)
        elif b in (1, 3): B.shout(s, s.t(b, 6), "ho", .6, track="voxh", men=9, seed=b * 16 + 6, pitch=118, dur=.12)
    for x, v, f in ((12, .7, 108), (12.5, .55, 108), (13, .8, 125), (13.5, .6, 125), (14, .9, 142), (14.5, .7, 142), (15, 1., 160), (15.5, .85, 160)): s.add("drum", B.drum(v, f0=f, idx=int(x * 2), decay=.07), s.t(7, x), pan=.3 if int(x * 2) % 2 else -.3)
    tf = s.final_t = s.t(8, 0); s.add("kick", Z.kick_l(1., idx=99, frame=.4, **KICK), tf); s.kicks.append(tf); s.add("bass", GW.bounce(33, .5, 1., drive0=4.6, drive1=2.2, lp=2100), tf); s.note("bass", tf, 33, .5, 1.); claps(s, tf, 1., 99)
    for tr, inst, fx, m, sd in (("lead", "oboe", B.reed(2.0, .22, .8, 220, 6200), 69, 50), ("sax", "sax", B.reed(2.2, .4, .7, 170, 5600), 64, 51), ("bombard", "bassoon", B.reed(2.4, .4, .7, 110, 4600), 57, 52), ("burn", "oboe", B.reed(2.0, .2, .8, 300, 6000), 76, 53)):
        q = B.section(s, tr, inst, fx, 2, seed=sd, width=.4, layer="lead" if tr == "lead" else None); B.play(q, 8, [(0, 4, m, dict(v=1.1, acc=.35, fall=1.))]); B.done(q)
    B.shout(s, tf, "hey", 1., men=24, seed=403, pitch=150, dur=.32); s.add("bigdrum", B.drum(1., f0=70, idx=9, length=.6, decay=.2), tf); s.add("stomp", Z.stomps(1., idx=99, n=12, spread_ms=14, width=1.), tf); s.add("chain", B.chain(1., 77, links=12, spread=.05, decay=1.8), tf)
    for b, v in ((0, .5), (4, .8), (8, .7)): s.add("crash", I.crash(v, b, length=.9), s.t(b, 0))
    phone_bass(s); level(s, crest=dict(kick=17, bass=12, clap=15, clap2=16, drum=14, bigdrum=14, stomp=15, darb=15, lead=12, core=12, sax=12, bombard=12, burn=12, vox=13, voxh=13)); return s


MIX = {
    "kick": dict(g=0., hp=34, eq=((62, 1., 1.), (360, 1.2, -2.5))),
    "bass": dict(g=-1.2, sc=6., rel=.08, eq=((800, 1.1, 2.), (230, 1., -1.5))), "bassmid": dict(g=-9.5, sc=5., rel=.07),
    "bigdrum": dict(g=-7., room=-14, hp=70, sc=2., rel=.05), "drum": dict(g=-3.5, room=-13, hp=88, eq=((300, 1., -1.),)), "darb": dict(g=-11., room=-15, hp=250), "stomp": dict(g=-6., room=-13, hp=85, lp=6500),
    "lead": dict(g=-1.8, room=-17, plate=-22, hp=220, eq=((900, .9, 1.5), (3300, 1., -2.))), "core": dict(g=-7., room=-16, plate=-20, hp=300), "sax": dict(g=-5., room=-15, hp=200), "bombard": dict(g=-5., room=-15, hp=130), "pipe": dict(g=-15., plate=-14, hp=600), "burn": dict(g=-9., room=-13, plate=-14, dly=-18, hp=350),
    "drone": dict(g=-15., room=-15, hp=130, sc=5., rel=.10), "buzz": dict(g=-14., room=-15, hp=180),
    "clap": dict(g=-4., room=-14, plate=-19, hp=220), "clap2": dict(g=-10.5, room=-13, hp=300), "chain": dict(g=-11., room=-16, plate=-22, hp=700, lp=9000), "drag": dict(g=-16., room=-14, hp=800, lp=8000), "tamb": dict(g=-17., hp=2500, lp=11000), "hat": dict(g=-19., hp=5000, lp=12000),
    "vox": dict(g=-1.2, plate=-14, hp=120, eq=((3200, .8, -2.), (220, 1., 1.))), "voxh": dict(g=-7.5, plate=-15, hp=110), "crash": dict(g=-17., hall=-18, lp=9500),
}
DELAY = .75 * 60 / BPM
