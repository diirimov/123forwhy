"""A - THE SONG THAT NEVER GETS HOME. 116 BPM, D major, a light samba swing: Brazilian nostalgic disco.
THE TUNE lies on the bossa clave (3 3 4 3 3): five notes that fall and come half way back. Then the same five notes again, and two of them have gone dark (F sharp to F, B to B flat). Then it climbs; then it stands one step higher and holds.
THE HARMONY is always on its way to D major, the home chord, and never arrives: G, G minor, C9, F sharp minor, B7, E minor, A7 and round again. The soldiers were promised houses; the song never gets to its own.
Nylon guitar alone with the narrator. Drop: an accordion and the guitar sing in unison, a cavaquinho chatters, electric bass, disco drums with surdo, pandeiro and tamborim. Second round: a third below, and the violins."""
from hill import *
NAME, BPM, SW, UP, NB, LUFS, CEIL = "THE_FIRST_FAVELA_A", 116., .545, 9, 10, -12.3, -2.0; KEY = "D major (sharp)"
PK = "12 1.9 C#5 .85 | 14 1.9 E5 .92"
M0 = "0 2.9 F#5 1. | 3 2.9 E5 .92 | 6 3.7 D5 .98 | 10 2.8 B4 .92 | 13 2.8 D5 .96"
M1 = "0 2.9 F5 1. | 3 2.9 E5 .92 | 6 3.7 D5 .98 | 10 2.8 A#4 .95 | 13 2.8 D5 .96"
M2 = "0 2.9 E5 1. | 3 2.9 C#5 .92 | 6 3.7 B4 .95 | 10 2.8 D#5 .96 | 13 2.9 F#5 1."
M3 = "0 2.9 G5 1. | 3 2.9 F#5 .95 | 6 5.4 E5 1. | 12 1.9 C#5 .86 | 14 1.9 E5 .94"
TUNE = {b: (M0, M1, M2, M3)[b % 4] for b in range(NB)}
H0 = "0 2.9 D5 1. | 3 2.9 C#5 .92 | 6 3.7 B4 .98 | 10 2.8 G4 .92 | 13 2.8 B4 .96"
H1 = "0 2.9 D5 1. | 3 2.9 C5 .92 | 6 3.7 A#4 .98 | 10 2.8 G4 .95 | 13 2.8 A#4 .96"
H2 = "0 2.9 C#5 1. | 3 2.9 A4 .92 | 6 3.7 F#4 .95 | 10 2.8 B4 .96 | 13 2.9 D#5 1."
H3 = "0 2.9 E5 1. | 3 2.9 D5 .95 | 6 2. B4 1. | 8 3.4 C#5 1. | 12 1.9 A4 .86 | 14 1.9 C#5 .94"
THIRD = {b: (H0, H1, H2, H3)[b % 4] for b in range(4, NB)}
SONG = {2: "0 7.6 A4 .8 | 8 7.4 B4 .85", 3: "0 7.6 B4 .9 | 8 7.4 C#5 .95", 4: "0 15 B4 .9", 5: "0 15 A#4 .95", 6: "0 15 A4 .95", 7: "0 15 G4 1.", 8: "0 15 B4 .9", 9: "0 15 A#4 .95"}
CH = {"G": ("G1", "B3 D4 F#4", "D4 F#4 B4"), "Gm": ("G1", "A#3 D4 F4", "D4 F4 A#4"), "C9": ("C2", "A#3 D4 E4", "E4 A#4 D5"), "F#m": ("F#1", "A3 C#4 E4", "E4 A4 C#5"), "B7": ("B1", "A3 B3 D#4", "D#4 A4 B4"), "Em": ("E2", "G3 B3 D4", "D4 G4 B4"), "A7": ("A1", "G3 B3 C#4", "C#4 G4 B4")}
_P = ([(0, "G")], [(0, "Gm"), (8, "C9")], [(0, "F#m"), (8, "B7")], [(0, "Em"), (8, "A7")])
PLAN = {b: _P[b % 4] for b in range(NB + 1)}; PLAN.update({-3: [(0, "A7")], -2: _P[0], -1: _P[1]})
at = lambda b, st: at_(PLAN, b, st); lowv = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; highv = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]
_B = {0: "0 1.4 G1 .95 | 2 .9 G1 .8 | 3 2.4 D2 .95 | 6 .9 B1 .85 | 7 1.6 G1 1. | 10 .9 G1 .9 | 11 2.4 D2 .95 | 14 1.7 G2 .85",
      1: "0 1.4 G1 .95 | 2 .9 G1 .8 | 3 2.4 D2 .95 | 6 .9 A#1 .85 | 7 .9 B1 .85 | 8 1.6 C2 1. | 10 .9 C2 .9 | 11 2.4 E2 .95 | 14 1.7 G1 .9",
      2: "0 1.4 F#1 .95 | 2 .9 F#1 .8 | 3 2.4 C#2 .95 | 6 .9 A1 .85 | 7 .9 A#1 .85 | 8 1.6 B1 1. | 10 .9 B1 .9 | 11 2.4 F#1 .95 | 14 1.7 D#2 .9",
      3: "0 1.4 E2 .95 | 2 .9 E2 .8 | 3 2.4 B1 .95 | 6 .9 G1 .85 | 7 .9 G#1 .85 | 8 1.6 A1 1. | 10 .9 A1 .9 | 11 2.4 E2 .95 | 14 1.7 A1 .95"}
BASS = {b: _B[b % 4] for b in range(NB)}


def rhythm(D):
    for b in range(NB):
        thump(D, b, (0, 4, 8, 12), 1., f1=49, f0=205, hold=.045, dec=.075, length=.29, g=1.9, click=.38, real=.55)
        smack(D, b, (4, 12), 1., 1., .8, crowd=1., synth=.30)
        hats(D, b, "..9. ..9. ..9. ..9.", "hh_o", "ohat", .22, .12); hats(D, b, "6.4. 6.4. 6.4. 6.4.", "hh_c", "hat", -.3)
        hits(D, b, "..6. 7..6 ..6. 7.65", "chuck", "scr", 1., -.55)
        hits(D, b, "7... 7... 7... 7...", "shk_d", "shk", 1., .34); hits(D, b, "..85 ..85 ..85 ..85", "shk_u", "shk", 1., .34)
        hits(D, b, "7..5 .... ..5. ....", "pand_d", "pand", 1.2, -.38); hits(D, b, ".54. 7.54 7.4. 7.55", "pand_f", "pand", 1., -.38)
        hits(D, b, "...... ......" if 0 else "............9..6", "surdo", "surdo", 1., .05); hits(D, b, "....6...........", "surdo_m", "surdo", .7, .05)
    tamborim(D, range(NB), ".6.8 .86. 8.6. 86.8", g=1., p=.42)
    for b in range(NB):
        for pat, k, p in (("7..6 .... 7... ....", "ago_h", -.5), (".... 6.6. ..6. ....", "ago_l", -.45)):
            if b >= 4: hits(D, b, pat, k, "ago", 1., p)
    for b, v, w in ((0, 1., 1.), (4, 1., .9), (8, .8, .7)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12); D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b), w)
    for b in (-2, -1):                                                          # under the narrator: a hand drum far away
        far(D, b, (0, 4, 8, 12) if b == -2 else (0, 4, 8), .9)
        hits(D, b, "7..5 ..4. 6.5. ..4." if b == -2 else "7..5 ..4. 6.5. ....", "pand_d", "pandi", 1., -.3); hits(D, b, "..5. 7..4 ..5. 7.45", "pand_f", "pandi", .8, -.3)
    roll(D, "pandi", "pand_f", -1, 12, 4, 8, .4, .95, -.2)
    L = basslines(D, BASS, gate=.95); subline(D, L, bal=.55, g=1.6, dec=1.6, punch_=5, harm=.30)
    for i, (t, d, m, to, v) in enumerate(L): D.add("bass", funk(m, d, to, v, i, slap=.26 if m >= 43 else .05), t); D.add("synb", round_bass(m, d, to, v, 260., 900., .06), t)
    return D


def tune(D):
    op = part(D, {-3: PK, -2: M0, -1: "0 2.9 F5 1. | 3 2.9 E5 .92 | 6 3.7 D5 .98 | 10 1.9 A#4 .95"}, "lead")
    for i, (t, d, m, v, f) in enumerate(op): D.add("nylon", violao(m, d * 1.15, v, i), t)
    for b, tx in {-3: "12 3.5 A2 .8", -2: "0 5.5 G2 .95 | 6 3.5 D3 .7 | 10 5.5 G2 .85", -1: "0 5.5 G2 .95 | 6 1.8 D3 .7 | 8 3.6 C3 .95"}.items():
        for i, (t, d, m, v, f) in enumerate(part(D, {b: tx}, "bass")): D.add("nylon", violao(m, d, v * .75, i, True), t)
    for b in (-2, -1):
        for st, v in ((2, .5), (5, .6), (8, .5), (12, .6)) if b == -2 else ((2, .5), (5, .6), (8, .5)): [D.add("nylon", violao(m, D.d(b, st, 2.5), v * .6, i), D.t(b, st) + .010 * i) for i, m in enumerate(lowv(b, st))]
    pk = part(D, {-1: PK}, "lead")
    for a, z in ((0, 4), (4, 8), (8, NB)):
        sg = (pk if a == 0 else []) + part(D, {b: TUNE[b] for b in range(a, z)}, "lead")
        sanfona(D, "acc", sg); [D.add("nyl2", violao(m, d, v, i), t) for i, (t, d, m, v, f) in enumerate(sg)]
        saws(D, "stack", up8(sg, -12), base=420, env=1500, dec=.12, sub=.3)
    sg = part(D, THIRD, "third"); sanfona(D, "acc2", sg, p=.3); blow(D, "flute", sg, "flute_v", "flute", p=-.3, bite=.3)
    lg = part(D, SONG, "song")
    for bk, g, p, o in (("vn_su", 1., -.5, 12), ("vn_su", .8, .5, 0), ("va_su", .8, .3, 0)):
        for y, t in sing([(t, d, m + o if m + o <= 84 else m, v, f) for t, d, m, v, f in lg], bk, glide=.09, idx=2, start=.14, att=.05, rel=.15): D.add("vns", y, t - .012, g, p)
    runup(D, "run", -1, 12, "A4 B4 C#5 D5 E5 F#5 G5 A5".split(), .5); runup(D, "run", 3, 12, "A4 B4 C#5 D5 E5 F#5 G5 A5".split(), .5); runup(D, "run", 7, 12, "A4 B4 C#5 D5 E5 F#5 G5 A5".split(), .5)
    return D


def street(D):
    pat = ((1, .85, 1), (3, .7, 0), (4, .95, 0), (6, .6, 0), (7, .85, 1), (9, .55, 1), (10, .95, 0), (12, .55, 0), (13, .9, 1), (15, .7, 0))
    for b in range(NB):
        for st, v, u in pat: D.add("cavaco", cavaco(highv(b, min(st + (st == 15), 15)) + [highv(b, st)[0] + 12], D.d(b, st, .85), v, bool(u), D.k("cv")), D.t(b, st) + D.hum(.0015), 1., .5)
        for q, (st, c) in enumerate(PLAN[b]): e = PLAN[b][q + 1][0] if q + 1 < len(PLAN[b]) else 16; [D.add("rhod", key("rhodes", nn(x), D.d(b, st, e - st) * .96, 1., 0, rel=.12), D.t(b, st), .6, p) for x, p in zip(CH[c][1].split(), (-.5, 0., .5))]
    return D


def post(P, D): return P


def song(only=None):
    D = Hill(NAME, BPM, SW, UP, NB); D.t60 = 1.3; D.echo = .75; rhythm(D)
    if only != "db": tune(D); street(D)
    for b, st, w, k in ((-3, 12, "a nylon guitar starts the tune on an upbeat", 3), (-1, 0, "the same five notes, darker", 2), (-1, 12, "violins run up, the accordion takes the upbeat", 2), (0, 0, "DROP: everybody", 3), (1, 0, "the light goes out of two notes", 2), (2, 0, "it climbs", 2), (3, 6, "the held note", 2), (4, 0, "second round: a third below, violins, agogo", 3), (8, 0, "again", 2)): D.mark(b, st, w, k)
    return D


TONE = tone_(.8, 2.0, -.8, -1.4, pres=1.2, wide=1.5)
PARTS = [("lead", "acc"), ("third", "acc2"), ("bass", "sub")]; LEADS = ["acc", "nyl2", "stack"]; TUNES = ["lead"]
RIDES = dict(acc=[(0, 0.), (4, .5)], cavaco=[(0, 0.), (4, .5)])
T = dict(kick=-8.4, heart=-23., sub=-8.4, bass=-13.4, synb=-16.5, snare=-20.0, clap=-22., hat=-31., ohat=-21.4, shk=-28., pand=-26.0, surdo=-21., tbr=-27., ago=-30., crash=-28., boom=-23., pandi=-22.5,
         nylon=-12.0, acc=-9.4, nyl2=-14.2, stack=-16.8, acc2=-20.0, flute=-20.5, vns=-19.4, run=-23., cavaco=-19.2, rhod=-25.0, scr=-25.0)
FX = dict(kick=dict(mono=1, soft=-1), heart=dict(mono=1), sub=dict(mono=1, lp=400, pump=.45, hold=.015, rel=.05), bass=dict(hp=85, lp=4200, mono=1, pump=.4, hold=.02, rel=.07, soft=-3), synb=dict(hp=90, mono=1, lp=2500, pump=.4, hold=.02, rel=.07), snare=dict(soft=-3, room=.25, punch=2), clap=dict(soft=-4, room=.3, hp=370), hat=dict(hp=5000, lp=11500, soft=-5), ohat=dict(hp=4000, lp=11000, soft=-6, pump=.35), shk=dict(hp=2500, lp=11000), pand=dict(hp=120, lp=10000, room=.15, soft=-4), surdo=dict(hp=55, lp=2500, mono=1, room=.12, pump=.3), tbr=dict(hp=500, lp=7500, room=.2, soft=-4), ago=dict(hp=500, lp=6500, room=.25), crash=dict(hp=350, lp=10500, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.4), pandi=dict(hp=90, lp=8500, room=.25),
          scr=dict(hp=700, lp=8000, soft=-4, room=.08), nylon=dict(hp=75, room=.18, plate=.2, soft=-2, eq=[("peak", 2600, .8, 1.5)]), acc=dict(hp=170, lp=7500, room=.16, plate=.14, pump=.18, soft=-3, eq=[("peak", 3200, 1., -2.), ("peak", 900, .8, 1.)]), nyl2=dict(hp=200, room=.1, plate=.1), stack=dict(ms=2, hp=150, lp=4200, pump=.5, plate=.05), acc2=dict(hp=200, lp=7000, room=.16, plate=.18, pump=.2), flute=dict(hp=250, room=.15, plate=.25), vns=dict(ms=2, hp=220, lp=8000, room=.2, plate=.3, pump=.35), run=dict(ms=2, hp=220, lp=8500, room=.2, plate=.2), cavaco=dict(ms=1, hp=280, lp=8000, soft=-4, room=.14, plate=.06), rhod=dict(ms=1, hp=160, lp=4500, pump=.4, room=.1))
CHECK = [(0, 4, "drop"), (4, 8, "second round"), (8, 10, "third")]
