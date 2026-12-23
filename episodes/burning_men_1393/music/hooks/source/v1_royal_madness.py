"""V1 THE ROYAL MADNESS. 134 BPM, C dorian with the double leading tone (F#, B) of 1390s Paris, lightly swung 16ths.

HOOK (an estampie: the same tune twice, first with an open ending, then a closed one):
   | G A G-  Eb- C-- D Eb---- .. | F G F-  D- Bb-- C D---- HEY! |     "diddle dum dum DUM, di-daah"
   | G A G-  Eb- C-- D C- D- Eb-  | B-- D-- F#- G-------- HEY!   |     open:   climbs up the leading tones
   ... second time, last two bars:
   | G A Bb- C-  Bb-- A G----    | F#-- D-- B- C-------- HEY!   |     closed: falls down the same leading tones
The cadence D-F#-B -> C-G-C is the real cadence of Machaut's generation: the sinister note is authentic.
FORM  1-4 the dance | 5-8 the dance goes mad: organum shawm in raw fifths, pipe on top, shouts every bar, busier hands | hit
"""
import gw_inst as GW, instruments as I, samples as S, kz2_inst as Z, bm_inst as B
from bm_kit import claps, level, phone_bass
from parts import Human
from kz_song import Song
BPM, SW = 134, .54
c = dict(slur=True)
TUNE = {
    0: [(0, 1, 79, dict(v=1.08)), (1, 1, 81, dict(slur=True, v=.9)), (2, 2, 79, dict(slur=True)), (4, 2, 75, dict(v=1.02, gate=.8)), (6, 3, 72, dict(v=1.08, acc=.25)), (9, 1, 74, dict(v=.88)), (10, 4, 75, dict(v=1.1, grace=77, acc=.2))],
    1: [(0, 1, 77, dict(v=1.08)), (1, 1, 79, dict(slur=True, v=.9)), (2, 2, 77, dict(slur=True)), (4, 2, 74, dict(v=1.02, gate=.8)), (6, 3, 70, dict(v=1.08, acc=.25)), (9, 1, 72, dict(v=.88)), (10, 4, 74, dict(v=1.1, grace=75, acc=.2, fall=.6))],
    2: [(0, 1, 79, dict(v=1.08)), (1, 1, 81, dict(slur=True, v=.9)), (2, 2, 79, dict(slur=True)), (4, 2, 75, dict(v=1.02, gate=.8)), (6, 3, 72, dict(v=1.08, acc=.25)), (9, 1, 74, dict(v=.9)), (10, 2, 72, dict(v=1.0)), (12, 2, 74, dict(v=.97, gate=.8)), (14, 2, 75, dict(v=1.02, gate=.8))],
    3: [(0, 3, 71, dict(v=1.1, acc=.3, gate=.85)), (3, 3, 74, dict(v=1.1, acc=.3, gate=.85)), (6, 2, 78, dict(v=1.12, acc=.3, scoop=.7)), (8, 5, 79, dict(v=1.12, slur=True, fall=1.2))],
    6: [(0, 1, 79, dict(v=1.08)), (1, 1, 81, dict(slur=True, v=.95)), (2, 2, 82, dict(slur=True)), (4, 2, 84, dict(v=1.08, acc=.2, gate=.85)), (6, 3, 82, dict(v=1.08, acc=.2)), (9, 1, 81, dict(v=.95)), (10, 4, 79, dict(v=1.08, grace=81))],
    7: [(0, 3, 78, dict(v=1.12, acc=.3, gate=.85)), (3, 3, 74, dict(v=1.1, acc=.3, gate=.85)), (6, 2, 71, dict(v=1.1, acc=.3)), (8, 5, 72, dict(v=1.14, slur=True, grace=74))],
}
TUNE[4], TUNE[5] = TUNE[0], TUNE[1]
UNDER = {4: (72, 74, 72, 67, 67, 67, 67), 5: (70, 72, 70, 65, 65, 65, 65), 6: (72, 74, 75, 79, 75, 74, 72), 7: (74, 71, 66, 67)}      # raw fourths, fifths and sixths, as an organum
BASS = {0: 36, 1: 34, 2: 36, 3: 38, 4: 36, 5: 34, 6: 36, 7: 38}
WALK = {0: 34, 1: 41, 2: 39, 4: 34, 5: 41}
KICK = dict(tune=49.0, start=235.0, p_tau=.024, hold=.050, decay=.16, click=.26, knock=.25, knock_hz=1700., drive=2.4, length=.40)
CH = {0: ((60, 67, 72, 75), "Cm"), 1: ((58, 65, 70, 74), "Bb"), 2: ((60, 67, 72, 75), "Cm"), 3: ((62, 66, 71, 74), "D(F#,B)"), 4: ((60, 67, 72, 75), "Cm"), 5: ((58, 65, 70, 74), "Bb"), 6: ((60, 67, 72, 75), "Cm"), 7: ((62, 66, 71, 74), "D(F#,B)")}


def build():
    s = Song("BURNING_MEN_V1_ROYAL_MADNESS", "THE ROYAL MADNESS", BPM, 15.0, swing=SW, key="C dorian + double leading tones F#/B"); h = Human(1393)
    for b in range(8): s.chord(b, 0, CH[b][1])
    s.chord(3, 8, "C5"); s.chord(7, 8, "C5")
    for b, n, d in ((0, "the_dance", "shawm hook, four-on-the-floor, bounce bass from sample 0"), (4, "the_madness", "second shawm in raw fifths, pipe on top, crowd every bar"), (8, "final_hit", "C-G-C")): s.section(b, n, d)
    lead = B.section(s, "lead", "oboe", B.reed(1.6, .18), 3, seed=1, width=.45, layer="lead")
    low = B.Player(s, "bombard", "bassoon", B.reed(1.7, .35, .7, 150, 5200), pan=.06, seed=5, hum=2.0)
    und = B.section(s, "under", "oboe", B.reed(1.6, .2, .9), 2, seed=9, width=.5, layer="under")
    core = B.section(s, "core", "alto", B.wood, 2, seed=15, width=.2)                     # recorders in unison: they carry the note itself, the shawms its bite
    pipe = B.Player(s, "pipe", "soprano", B.wood, pan=.25, seed=21, hum=2.0)
    for b, nt in TUNE.items():
        B.play(lead, b, nt); B.play(core, b, nt); low.play(b, nt, octave=-12)
        if b in UNDER: B.play(und, b, [(p, l, m, {k: v for k, v in o.items() if k not in ("grace",)}) for (p, l, _, o), m in zip(nt, UNDER[b])]); pipe.play(b, [(p, l, m, {k: v for k, v in o.items() if k != "fall"}) for p, l, m, o in nt], octave=12)
    B.play(und, 0, [(10, 4, 67, dict(acc=.2))]); B.play(und, 1, [(10, 4, 65, dict(acc=.2, fall=.6))])                     # the raw fourth/sixth already bites under the first held notes
    for b in range(8):
        mad = b >= 4; cad = b in (3, 7); root = BASS[b]
        # ------------------------------------------------------------ feet
        for x in (0, 4, 8, 12): t = s.t(b, x); s.add("kick", Z.kick_l(1., idx=b * 4 + x, frame=.35, **KICK), t); s.kicks.append(t)
        for x in (4, 12): claps(s, s.t(b, x) + h.ms(.7), 1., b * 10 + x, tail=.10)
        for x, v in (((7, .42), (15, .5)) if b % 2 == 0 else ((7, .42), (14, .6), (15, .45))): claps(s, s.t(b, x) + h.ms(1.2), v, b * 10 + x, tail=.06, track="clap2")
        # ------------------------------------------------------------ hands
        for x, v in ((2, 1.), (3, .5), (5, .42), (6, 1.), (8, .38), (10, 1.), (11, .52), (13, .5), (14, .95)) + (((1, .35), (7, .5), (9, .4), (15, .55)) if mad else ()): s.add("tamb", B.tambourine(v * h.v(.92, 1.05), idx=b * 9 + x, length=.16 if v > .8 else .09), s.t(b, x) + h.ms(1.3), pan=.32 if x % 4 == 2 else .12)
        for x in range(0, 16, 1 if mad else 2): s.add("hat", I.hat((.8 if x % 4 == 2 else .5 if x % 2 == 0 else .3) * h.v(.9, 1.05), idx=b * 8 + x), s.t(b, x) + h.ms(1), pan=-.28)
        for x, v, f in ((0, .9, 84), (3, .75, 124), (6, .85, 124), (8, .6, 84), (11, .8, 124), (14, .7, 104)) + (((9, .5, 140), (13, .6, 140), (15, .6, 140)) if mad else ()): s.add("drum", B.drum(v * h.v(), f0=f, idx=b * 7 + x, decay=.10), s.t(b, x) + h.ms(1.2), pan=-.3 if f > 120 else .2)
        for x, v in ((1, .3), (3, .55), (7, .5), (9, .32), (11, .55), (14, .4), (15, .62)): s.add("tabor", B.tabor(v * h.v(.9, 1.05), idx=b * 5 + x, tune=1.5, decay=.05), s.t(b, x) + h.ms(1.5), pan=.22)
        # ------------------------------------------------------------ bass: ba-DUM, ba-DUM
        rt = lambda x: 36 if cad and x >= 8 else {0: 36, 1: 39, 2: 41, 3: 39}[x // 4] if b == 6 else root
        run = mad and not cad; riff = [(1, .85, 0, .55), (2, .95 if run else 1.75, 0, 1.), (5, .8, 12, .72), (6, 1.75, 0, 1.), (9, .85, 0, .55), (10, 1.75, 0, 1.), (13, .8, 12, .78)] + ([(3, .85, 7, .62)] if run else [])
        for x, l, iv, v in riff:
            m = rt(x) + iv; m = m - 12 if m > 52 else m; t, d = s.t(b, x) + h.ms(.6), s.dur(b, x, l) * .92
            s.add("bass", GW.bounce(m, d, v, pop=iv == 12, drive0=5.2, drive1=2.1, dtau=.065, lp=2500, glide_from=m - 3 if (x in (2, 10) and iv == 0) else None), t); s.note("bass", t, m, d, v)
        for x, l, m, v in (((14, .9, 43, .9), (15, .9, 47 - 12, .9)) if cad and b == 3 else () if b == 7 else ((14, 1.8, 38 if b == 6 else WALK[b], .95),)):
            t, d = s.t(b, x) + h.ms(.6), s.dur(b, x, l) * .92; s.add("bass", GW.bounce(m, d, v, drive0=5.2, drive1=2.1, lp=2500), t); s.note("bass", t, m, d, v)
        # ------------------------------------------------------------ lute: off-beat up-strokes and running plucks
        ch = CH[b][0]; cx = lambda x: (60, 67, 72, 76 - 1) if cad and x >= 8 else ch
        for x in (2, 6, 10, 14): B.strum(s, "lute", s.t(b, x) + h.ms(1.5) - .004, cx(x)[1:], .085, .95 if x % 8 == 6 else .8, up=x % 8 == 6, pan=-.35, seed=b * 16 + x)
        for x, v in ((3, .8), (6, 1.), (11, .8), (14, 1.)): s.add("stab", I.stab(cx(x)[:3], s.dur(b, x, 1.1), v, bright=.8, seed=b * 16 + x), s.t(b, x))
        for x, k in (((0, 0), (3, 1), (4, 0), (7, 2), (8, 0), (11, 1), (12, 0), (15, 3)) if not mad else ((0, 0), (1, 1), (3, 2), (4, 0), (5, 1), (7, 3), (8, 0), (9, 1), (11, 2), (12, 0), (13, 2), (15, 3))): s.add("lute2", B.lute(cx(x)[k], .10, .7 + .2 * (x % 4 == 3), seed=b * 31 + x), s.t(b, x) + h.ms(1.8), pan=.38)
    B.done(lead, core, low, und, pipe)
    # ---------------------------------------------------------------- the wheel: open-fifth drone and its buzzing bridge
    g = [(b, 0, 16, CH[b][0][0] - 12 if False else CH[b][0][0], .8) for b in (0, 1, 2, 4, 5, 6)] + [(3, 0, 8, 62, .8), (3, 8, 8, 60, .8), (7, 0, 8, 62, .8), (7, 8, 8, 60, .8)]
    B.gurdy(s, "gurdy", sorted(g), s.t, seed=3, pan=.15); B.gurdy(s, "gurdy", [(b, p, l, m + 7 if not (b in (3, 7) and p == 0) else m + 9, v * .8) for b, p, l, m, v in sorted(g)], s.t, seed=4, pan=-.15)
    for b in range(8):
        for x, v in ((3, .7), (6, 1.), (11, .7), (14, 1.)) if b < 4 else ((2, .6), (3, .8), (6, 1.), (10, .6), (11, .8), (14, 1.), (15, .7)): s.add("buzz", B.trompette(50 if b in (3, 7) and x < 8 else 53 if b in (1, 5) else 55, v * h.v(.9, 1.05), .085, seed=b * 16 + x), s.t(b, x) + h.ms(1.2), pan=-.2)
    # ---------------------------------------------------------------- the court shouts
    for b, x, k, v in ((0, 14, "hey", 1.), (1, 14, "hey", .95), (2, 4, "ho", .5), (2, 12, "ho", .5), (3, 12, "hey", 1.), (4, 14, "hey", .9), (5, 4, "ho", .7), (5, 12, "ho", .7), (5, 14, "hey", 1.), (6, 4, "ho", .75), (6, 12, "ho", .75), (6, 14, "hey", .95), (7, 0, "ho", .5), (7, 12, "hey", 1.)):
        B.shout(s, s.t(b, x), k, v, men=10 if b < 4 else 16, seed=b * 16 + x, pitch=150 if k == "hey" else 128, dur=.22 if k == "hey" else .15)
    for x, v in ((8, .45), (9, .5), (10, .6), (11, .7), (12, .8), (13, .85), (14, .95), (15, 1.)): s.add("tabor", B.tabor(v, idx=x, tune=1.5, decay=.05), s.t(3, x), pan=-.2)
    # ---------------------------------------------------------------- last hit
    tf = s.final_t = s.t(8, 0); s.add("kick", Z.kick_l(1., idx=99, frame=.4, **KICK), tf); s.kicks.append(tf); s.add("bass", GW.bounce(36, .42, 1., drive0=5.2, drive1=2.1, lp=2500), tf); s.note("bass", tf, 36, .42, 1.); claps(s, tf, 1., 99)
    end = B.section(s, "lead", "oboe", B.reed(1.6, .18), 3, seed=41, width=.45, layer="lead"); B.play(end, 8, [(0, 3.4, 84, dict(v=1.1, acc=.3, fall=.8))]); e2 = B.section(s, "under", "oboe", B.reed(1.6, .2, .9), 2, seed=49, width=.5); B.play(e2, 8, [(0, 3.4, 79, dict(acc=.3))]); e3 = B.Player(s, "bombard", "bassoon", B.reed(1.7, .35, .7, 150, 5200), seed=45); e3.play(8, [(0, 3.4, 60, dict(acc=.3))]); B.done(end, e2, e3)
    B.shout(s, tf, "hey", 1., men=20, seed=401, pitch=155, dur=.3); s.add("drum", B.drum(1., f0=84, idx=9), tf); B.strum(s, "lute", tf, (60, 67, 72, 79), .3, 1., pan=-.3, ring=.09); s.add("tamb", B.tambourine(1., 4, .3), tf, pan=.2)
    for b, v in ((0, .55), (4, .75), (8, .7)): s.add("crash", I.crash(v, b, length=.9), s.t(b, 0))
    phone_bass(s); level(s, crest=dict(kick=17, bass=12, clap=15, clap2=16, drum=14, lead=12, under=12, bombard=12, vox=13, core=12, stab=14, lute=15, lute2=15)); return s


MIX = {
    "kick": dict(g=0., hp=34, eq=((62, 1., 1.), (360, 1.2, -2.5))),
    "bass": dict(g=.3, sc=4.5, rel=.075, eq=((800, 1.1, 2.), (230, 1., -1.5))), "bassmid": dict(g=-9., sc=5., rel=.075),
    "drum": dict(g=-5., room=-13, hp=78, sc=1.5, rel=.05, eq=((300, 1., -1.5),)), "tabor": dict(g=-13.5, room=-15, hp=190, lp=8500),
    "lead": dict(g=-1.5, room=-17, plate=-22, hp=260, eq=((900, .9, 1.5), (3300, 1., -2.))), "core": dict(g=-5., room=-16, plate=-20, hp=350), "stab": dict(g=-13., room=-16, hp=260, lp=5000, sc=3., rel=.08), "under": dict(g=-6.5, room=-14, plate=-18, hp=230), "bombard": dict(g=-7.5, room=-15, hp=150, eq=((420, 1., -1.5),)),
    "pipe": dict(g=-14., plate=-14, hp=600), "gurdy": dict(g=-14., room=-15, hp=180, sc=3., rel=.09), "buzz": dict(g=-15., room=-15, hp=250),
    "lute": dict(g=-7.5, room=-15, hp=200), "lute2": dict(g=-10., room=-15, hp=200),
    "clap": dict(g=-4., room=-14, plate=-19, hp=220), "clap2": dict(g=-10.5, room=-13, hp=300), "tamb": dict(g=-12., room=-17, hp=2500, lp=11500), "hat": dict(g=-17., hp=5000, lp=12000),
    "vox": dict(g=-4.8, plate=-15, hp=120, eq=((3200, .8, -2.), (220, 1., 1.))), "crash": dict(g=-17., hall=-18, lp=9500),
}
DELAY = .75 * 60 / BPM
