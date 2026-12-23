"""V3 THE KING'S LAST BALL. 132 BPM, A mixolydian saltarello: 12/8 jig triplets over a straight four-on-the-floor.

HOOK (slots = eighth-note triplets, 12 per bar):
   | A- F# E- C# D E D C#--- | B- C# D- B D E F# G--- | A- F# E- C# D E F# E--- | G F# E D C# B A--- . E G |     HEY! clap-clap
FORM  1-4 the ball: the happiest tune in Paris | 5-8 the same tune, but the floor is wrong: replies come back flat, the king's
      choir slides, then the hook itself curdles (A- F E- C: two notes wrong, F major under it) and the last run falls through Bb | hit
"""
import gw_inst as GW, instruments as I, samples as S, kz2_inst as Z, bm_inst as B
from bm_kit import claps, level, phone_bass
from parts import Human
from kz_song import Song
BPM = 132
def G(g, **k): return dict(grace=g, **k)
def _hook(f, c, tail):          # f, c: the two notes that turn wrong in bar 7
    return [(0, 2, 81, G(83, v=1.12, acc=.25)), (2, 1, f, dict(v=.9)), (3, 2, 76, dict(v=1.04, acc=.1)), (5, 1, c, dict(v=.9)), (6, 1, 74, dict(v=1.08, acc=.2)), (7, 1, 76, dict(v=.92, slur=True)), (8, 1, tail[0], dict(v=.92, slur=True)), (9, 3, tail[1], G(tail[2], v=1.1, acc=.2))]
TUNE = {
    0: _hook(78, 73, (74, 73, 74)),
    1: [(0, 2, 71, G(73, v=1.08, acc=.2)), (2, 1, 73, dict(v=.9)), (3, 2, 74, dict(v=1.04, acc=.1)), (5, 1, 71, dict(v=.9)), (6, 1, 74, dict(v=1.04, acc=.15)), (7, 1, 76, dict(v=.95, slur=True)), (8, 1, 78, dict(v=.98, slur=True)), (9, 3, 79, G(81, v=1.14, acc=.25))],
    2: _hook(78, 73, (78, 76, 78)),
    3: [(0, 1, 79, dict(v=1.1, acc=.2)), (1, 1, 78, dict(slur=True, v=.95)), (2, 1, 76, dict(slur=True, v=.95)), (3, 1, 74, dict(v=1.06, acc=.2)), (4, 1, 73, dict(slur=True, v=.95)), (5, 1, 71, dict(slur=True, v=.95)), (6, 3.6, 69, G(71, v=1.12, acc=.25)), (10, 1, 76, dict(v=.95)), (11, 1, 79, dict(v=1.02))],
    6: _hook(77, 72, (77, 76, 77)),
    7: [(0, 1, 79, dict(v=1.1, acc=.2)), (1, 1, 77, dict(slur=True, v=.95)), (2, 1, 76, dict(slur=True, v=.95)), (3, 1, 74, dict(v=1.06, acc=.2)), (4, 1, 72, dict(slur=True, v=.95)), (5, 1, 70, dict(slur=True, v=.95)), (6, 6, 69, G(70, v=1.14, acc=.25, vib=26))],
}
TUNE[4], TUNE[5] = TUNE[0], TUNE[1]
REPLY = {0: (85, 88, 85), 1: (83, 86, 83), 2: (88, 85, 81), 4: (85, 88, 85), 5: (83, 86, 83), 6: (88, 84, 81), 7: (81, 82, 81)}
BASS = {0: 33, 1: 31, 2: 33, 3: 40, 4: 33, 5: 31, 6: 41, 7: 34}
CH = {0: ((57, 64, 69, 73), "A"), 1: ((55, 62, 67, 71), "G"), 2: ((57, 64, 69, 73), "A"), 3: ((52, 59, 64, 67), "Em-A"), 4: ((57, 64, 69, 73), "A"), 5: ((55, 62, 67, 71), "G"), 6: ((53, 60, 65, 69), "F"), 7: ((58, 62, 65, 70), "Bb-A5")}
KICK = dict(tune=55.0, start=230.0, p_tau=.022, hold=.046, decay=.15, click=.30, knock=.24, knock_hz=1900., drive=2.2, length=.36)


def build():
    s = Song("BURNING_MEN_V3_KINGS_LAST_BALL", "THE KING'S LAST BALL", BPM, 15.0, swing=.5, key="A mixolydian -> A phrygian"); h = Human(6); T = lambda b, p: (b * 4 + p / 3) * s.beat; D = lambda b, p, l: T(b, p + l) - T(b, p)
    for b in range(8): s.chord(b, 0, CH[b][1])
    for b, n, d in ((0, "the_ball", "fiddle jig over shuffled house, hurdy-gurdy buzz, flat echoes"), (4, "something_is_wrong", "choir slides, flute octave, then C natural over F and a run through Bb"), (8, "final_hit", "A5")): s.section(b, n, d)
    fid = B.section(s, "lead", "violin", B.rosin, 3, seed=2, width=.5, cents=7, spread=.006, layer="lead", tmap=T); low = B.section(s, "vielle", "violin", B.rosin, 2, seed=12, width=.4, tmap=T)
    fl = B.Player(s, "flute", "soprano", B.wood, pan=.22, seed=33, tmap=T, hum=2.); al = B.Player(s, "alto", "alto", B.wood, pan=-.25, seed=35, tmap=T, hum=2.); echo = B.Player(s, "echo", "soprano", B.wood, pan=-.55, seed=44, tmap=T, hum=3., detune=-28, layer="echo")
    for b, nt in TUNE.items():
        B.play(fid, b, nt); B.play(low, b, [n for n in nt if n[1] >= 1], octave=-12)
        nog = [(p, l, m, {k: v for k, v in o.items() if k != "grace"}) for p, l, m, o in nt]; al.play(b, nog)
        if b >= 4: fl.play(b, nog, octave=12)
    for b, r in REPLY.items(): echo.play(b, [(9 + k, 1, m, dict(v=(1., .85, .7)[k], slur=k > 0, bend=-.25 if k == 2 else 0)) for k, m in enumerate(r)])
    B.done(fid, low, fl, al, echo)
    for b in range(8):
        wrong = b >= 4; root = BASS[b]
        for p in (0, 3, 6, 9): t = T(b, p); s.add("kick", Z.kick_l(1., idx=b * 4 + p, frame=.3, **KICK), t); s.kicks.append(t)
        for p in (3, 9): claps(s, T(b, p) + h.ms(.7), 1., b * 10 + p, tail=.09)
        for p in (10, 11): claps(s, T(b, p) + h.ms(1.), .8 if p == 10 else .95, b * 10 + p, tail=.05, track="clap2")                  # HEY! clap-clap: the gesture of the track
        for p in range(12):
            v = (.45, .28, .95)[p % 3]; s.add("hat", I.hat(v * h.v(.9, 1.05), idx=b * 12 + p, length=.085 if p % 3 == 2 else .05), T(b, p) + h.ms(.9), pan=-.2)
        for p, v in ((2, 1.), (5, .8), (8, 1.), (9, .4), (11, .85)): s.add("tamb", B.tambourine(v * h.v(), idx=b * 7 + p, length=.13), T(b, p) + h.ms(1.2), pan=.3)
        for p, v, f in ((0, .9, 88), (2, .6, 132), (3, .55, 110), (5, .8, 132), (6, .75, 88), (8, .65, 132), (10, .5, 150), (11, .85, 132)): s.add("drum", B.drum(v * h.v(), f0=f, idx=b * 7 + p, decay=.085), T(b, p) + h.ms(1.2), pan=.28 if f > 120 else -.15)
        for p, v in ((1, .35), (2, .6), (4, .35), (5, .5), (7, .4), (8, .6), (10, .5), (11, .65)): s.add("tabor", B.tabor(v * h.v(.9, 1.05), idx=b * 5 + p, tune=3, decay=.045), T(b, p) + h.ms(1.4), pan=-.3)
        # ------------------------------------------------------------ bouncing triplet bass: (kick) DUM (kick) da-DUP
        rt = lambda p: 33 if b in (3, 7) and p >= 6 else root
        for p, l, iv, v in ((1, 1.7, 0, 1.), (4, .85, 0, .8), (5, .9, 12, .95), (7, 1.7, 0, 1.), (10, .85, 7, .85), (11, .9, 12 if b % 2 == 0 or b == 1 else -2, .95)):
            m = rt(p) + iv; m = m - 12 if m > 53 else m; m = m + 12 if m < 29 else m; t, d = T(b, p) + h.ms(.6), D(b, p, l) * .92; s.add("bass", GW.bounce(m, d, v, pop=iv == 12, drive0=5., drive1=2., dtau=.07, lp=2400, glide_from=m - 4 if p in (1, 7) else None), t); s.note("bass", t, m, d, v)
        ch = CH[b][0]; cx = lambda p: ((57, 64, 69, 73) if b == 3 else (57, 64, 69, 76)) if b in (3, 7) and p >= 6 else ch
        for p in (2, 5, 8, 11): B.strum(s, "lute", T(b, p) + h.ms(1.4) - .004, cx(p)[1:], .10, .9 if p in (5, 11) else .8, up=p in (5, 11), pan=.4, seed=b * 12 + p)
        for p, k in ((0, 0), (1, 2), (3, 1), (4, 3), (6, 0), (7, 2), (9, 1), (10, 3)): s.add("harp", B.lute(cx(p)[k] + 12, .16, .8, seed=b * 12 + p, ring=.09), T(b, p) + h.ms(1.6), pan=-.42)
        for p, v in ((0, .8), (2, .7), (3, 1.), (5, .7), (6, .8), (8, .7), (9, 1.), (11, .8)): s.add("buzz", B.trompette(58 if b == 7 and p < 6 else {1: 55, 5: 55, 6: 53}.get(b, 57), v * h.v(.92, 1.05), .11 if p % 3 == 0 else .07, seed=b * 12 + p), T(b, p) + h.ms(1.), pan=.12)
    dr = [(b, 0, 12, {1: 55, 5: 55, 6: 53}.get(b, 57), .8) for b in range(7)] + [(7, 0, 6, 58, .8), (7, 6, 6, 57, .8)]; B.gurdy(s, "gurdy", dr, T, seed=7, pan=-.2); B.gurdy(s, "gurdy", [(b, p, l, m + 7, v * .85) for b, p, l, m, v in dr], T, seed=8, pan=.2)
    B.gurdy(s, "gurdy2", [(b, p, l * .96, m, o.get("v", 1) * .8) for b in range(4, 8) for p, l, m, o in TUNE[b]], T, seed=9, pan=.35)
    # ---------------------------------------------------------------- the voices behind the wall
    for b, mm, bd, d in ((2, (57, 64, 69), 0., 1.6), (4, (57, 64, 69), 0., 1.7), (5, (55, 59, 62), -2., 1.7), (6, (53, 57, 60), 0., 1.7), (7, (58, 62, 65), -1., 1.0)): s.add("voxt", B.choir(mm, d, .7 if b < 4 else 1., men=12, seed=b, att=.35, rel=.3, bend=bd, detune=.16), T(b, 0)); s.cue(T(b, 0), "CHOIR", "oh" + (" (sliding down)" if bd else ""), 1)
    ooh = B._rs(B.cc0("ooh1"), 2.5)[::-1]; ooh = ooh[-int(1.1 * 48000):]; import numpy as np
    for b in (4, 8): s.add("voxt", ooh * np.linspace(0, 1, len(ooh)) ** 1.5 * .8, T(b, 0) - len(ooh) / 48000, pan=.3 if b == 4 else -.3)
    for b, p, k, v in ((1, 9, "hey", 1.), (3, 9, "hey", 1.), (5, 9, "hey", 1.), (6, 9, "hey", .8), (7, 9, "hey", 1.)): B.shout(s, T(b, p), k, v, men=12, seed=b * 12 + p, pitch=158, dur=.22)
    tf = s.final_t = T(8, 0); s.add("kick", Z.kick_l(1., idx=99, frame=.35, **KICK), tf); s.kicks.append(tf); s.add("bass", GW.bounce(33, .28, 1., drive0=5., drive1=2., lp=2400), tf); s.note("bass", tf, 33, .28, 1.); claps(s, tf, 1., 99)
    f1 = B.section(s, "lead", "violin", B.rosin, 3, seed=62, width=.5, tmap=T, layer="lead"); B.play(f1, 8, [(0, 1.6, 81, dict(v=1.15, acc=.3))]); f2 = B.section(s, "vielle", "violin", B.rosin, 2, seed=66, width=.4, tmap=T); B.play(f2, 8, [(0, 1.6, 76, dict(v=1.1, acc=.3))]); f3 = B.Player(s, "echo", "soprano", B.wood, pan=-.5, seed=68, tmap=T, detune=-28); f3.play(8, [(0, 1.5, 93, dict(bend=-1.))]); B.done(f1, f2, f3)
    B.strum(s, "lute", tf, (57, 64, 69, 76), .3, 1., pan=.3, ring=.09); s.add("drum", B.drum(1., f0=88, idx=9), tf)
    for b, v in ((0, .55), (4, .75), (8, .7)): s.add("crash", I.crash(v, b, length=.9), T(b, 0))
    phone_bass(s); level(s, crest=dict(kick=17, bass=12, clap=15, clap2=16, drum=14, lead=13, vielle=13, flute=12, alto=12, vox=13, voxt=11, lute=15, harp=15)); return s


MIX = {
    "kick": dict(g=0., hp=34, eq=((62, 1., 1.), (360, 1.2, -2.5))),
    "bass": dict(g=.3, sc=4.5, rel=.075, eq=((800, 1.1, 2.), (230, 1., -1.5))), "bassmid": dict(g=-9.5, sc=5., rel=.075),
    "drum": dict(g=-6.5, room=-13, hp=85, sc=1.5, rel=.05, eq=((300, 1., -1.5),)), "tabor": dict(g=-14.5, room=-15, hp=220, lp=8500),
    "lead": dict(degrit=7, g=.7, room=-17, plate=-22, hp=280, eq=((800, .9, 1.5), (3400, .8, -4.))), "vielle": dict(degrit=7, g=-7., room=-15, hp=180), "flute": dict(g=-10., plate=-15, hp=500), "alto": dict(g=-5.5, plate=-19, hp=350), "echo": dict(g=-11., plate=-12, dly=-14, hp=600),
    "gurdy": dict(g=-14.5, room=-15, hp=150, sc=3., rel=.09), "gurdy2": dict(g=-8.5, room=-15, hp=300), "buzz": dict(g=-13.5, room=-15, hp=220), "lute": dict(g=-9.5, room=-15, hp=200), "harp": dict(g=-10.5, room=-15, hp=300),
    "clap": dict(g=-4., room=-14, plate=-19, hp=220), "clap2": dict(g=-9., room=-13, hp=300), "tamb": dict(g=-13.5, room=-17, hp=2500, lp=11500), "hat": dict(g=-15.5, hp=5000, lp=12500),
    "vox": dict(g=-3.5, plate=-15, hp=120, eq=((3200, .8, -2.),)), "voxt": dict(g=-10., plate=-10, dly=-20, hp=180), "crash": dict(g=-17., hall=-18, lp=9500),
}
DELAY = 2 / 3 * 60 / BPM
