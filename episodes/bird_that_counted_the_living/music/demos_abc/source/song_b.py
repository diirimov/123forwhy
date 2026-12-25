"""B - COUNTDOWN TO ZERO. 139.70 BPM (39 bars = 67.000 s), E phrygian, straight 16ths.
THE RIFF COUNTS DOWN. The fifth, fourth, third, second and first note of the scale:  B  A  G  F  E.  The fifth lasts five 16ths, the fourth four, the third three, the second two, the first one.
5 + 4 + 3 + 2 + 1 = 15. A bar has sixteen. The sixteenth step is zero: nobody plays. So every bar runs faster and faster into a hole and starts again.
THE SAME COUNTDOWN RUNS AT THREE SPEEDS: the riff in one bar, the bells in two, the great drums in four. All three reach zero together, once every four bars.
BAR 4 counts in even steps down to D sharp, one below the last note, and there is a beat of nothing. Then the drop.
THE BAND: a hurdy-gurdy whose loose bridge barks on every number, hammered strings, a heavy bass that lives in the gaps, low bells."""
from flock import *
NAME, BPM, SW, NB, LUFS, CEIL = "B_COUNTDOWN_TO_ZERO", tempo(39), .5, 16, -12.0, -2.0; LENGTH = NB * 240 / BPM; KEY = "E minor (phrygian, with G sharp and D sharp when it falls through)"
ST5, LN5 = (0, 5, 9, 12, 14), (5, 4, 3, 2, 1)
ROW = {"h": "B4 A4 G4 F4 E4", "u": "C5 B4 A4 G4 F4", "H": "E5 D5 C5 B4 A4", "U": "F5 E5 D5 C5 B4", "g": "D5 C5 B4 A4 G4"}
RUN = {3: "B4 A4 G#4 F4 E4 D#4", 7: "B4 A4 G#4 F4 E4 D4 C4 B3", 11: "E5 D5 C5 B4 A4 G#4 F4 D#4", 15: "B4 A4 G#4 F4 E4 D#4"}
WAY = {0: "h", 1: "u", 2: "h", 4: "h", 5: "u", 6: "h", 8: "H", 9: "U", 10: "g", 12: "h", 13: "u", 14: "h"}
CH = {"Em": ("E2", "E3 B3 E4", "E4 G4 B4"), "F": ("F2", "F3 C4 F4", "F4 A4 C5"), "E": ("E2", "E3 B3 E4", "E4 G#4 B4"), "Am": ("A1", "A2 E3 A3", "E4 A4 C5"), "Dm": ("D2", "D3 A3 D4", "F4 A4 D5"), "G": ("G1", "G2 D3 G3", "G4 B4 D5"), "B": ("B1", "B2 F#3 B3", "D#4 F#4 B4")}
_h, _u, _z = [(0, "Em"), (12, "F"), (14, "Em")], [(0, "F"), (12, "G"), (14, "F")], [(0, "E"), (6, "F"), (8, "E"), (10, "B")]
PLAN = {0: _h, 1: _u, 2: _h, 3: _z, 4: _h, 5: _u, 6: _h, 7: [(0, "E"), (6, "F"), (8, "E"), (12, "Am"), (14, "B")], 8: [(0, "Am")], 9: [(0, "F"), (9, "Dm"), (12, "F"), (14, "G")], 10: [(0, "G")], 11: [(0, "Am"), (10, "E"), (12, "F"), (14, "B")], 12: _h, 13: _u, 14: _h, 15: _z, 16: _h}
at = lambda b, st: at_(PLAN, b, st); low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]
def roll_(a, o, x, y): return f"2 .9 {o} .85 | 3 .95 {a} 1. | 6 .9 {o} .85 | 7 .95 {a} 1. | 10 .9 {o} .85 | 11 .95 {x} 1. | 13 1.7 {y} 1."
def fall(tx): return " | ".join(f"{2 * i} 1.6 {n} 1." for i, n in enumerate(tx.split()))
BASS = {0: roll_("E1", "E2", "E1", "F1"), 1: roll_("F1", "F2", "F1", "G1"), 2: roll_("E1", "E2", "G1", "F1"), 3: fall("B1 A1 G#1 F1 E1 D#1"), 4: roll_("E1", "E2", "E1", "F1"), 5: roll_("F1", "F2", "F1", "G1"), 6: roll_("E1", "E2", "G1", "F1"), 7: fall("B1 A1 G#1 F1 E1 D2 C2 B1"),
        8: roll_("A1", "A2", "A1", "E1"), 9: roll_("F1", "F2", "D2", "F1"), 10: roll_("G1", "G2", "G1", "D2"), 11: fall("E2 D2 C2 B1 A1 G#1 F1 D#2")}
BASS |= {12: BASS[4], 13: BASS[5], 14: BASS[6], 15: BASS[3]}
ALL = range(NB); STOP = (3, 15); FALLS = (3, 7, 11, 15)
ECHO = {0: ((2, .50), (3, .40)), 5: ((7, .46),), 9: ((11, .42),)}                 # the number rings on inside its own length


def rhythm(D):
    for b in ALL:
        s = b in STOP; full = b >= 4; z = b not in FALLS                            # z: step 15 is empty
        thump(D, b, (0, 4, 8) if s else (0, 4, 8, 12), 1., f1=49, f0=235, hold=.056, dec=.092, length=.34, g=2.4, click=.50, real=.35)
        smack(D, b, (4,) if s else (4, 12), 1., .8, 1., rim_=1., crowd=.45, synth=1.)
        k = lambda p: (p.replace(" ", "")[:12] + "....") if s else (p.replace(" ", "")[:15] + ".") if z else p
        hats(D, b, k("5363 5363 5363 5363"), "hh_c", "hat", -.3); hats(D, b, k("..9. ..9. ..9. ..9."), "hh_o", "ohat", .22, .12)
        hits(D, b, k("7446 4474 4644 7464"), "shaker_s", "shk", 1., .38)
        hits(D, b, k("...5 .5.6 .5.4 .6.."), "rope_l", "ghosts", 1., -.15); hits(D, b, k(".... ..5. ...5 ...."), "frame_sm", "skin", 1., .3)
        # iron: a short hand bell answers the numbers
        for st, v in ((5, .8), (9, .85), (12, .9), (14, 1.)) if z else ():
            if full: D.add("iron", S.drum("fcym", .9, pitch=-14, length=.09) * 10, D.t(b, st), v, .35); D.add("iron", tick(v, -9, st), D.t(b, st), .6 * v, .1)
    # the great drums count down over four bars: 20, 16, 12, 8, 4 steps, then nothing
    for b0 in range(0, NB, 4):
        for g, v in ((0, 1.), (20, .9), (36, .93), (48, .96), (56, 1.)): doom(D, b0 + g // 16, g % 16, v * (1. if b0 else .85), 0); D.add("skin", S.drum("frame", .95) * 10, D.t(b0 + g // 16, g % 16) + .011, .7, .3)
    for b, v, w in ((0, .5, .6), (4, 1., 1.), (8, .6, .6), (12, .9, .9)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12); D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b), w)
    for b in (7, 11):
        for i, v in ((8, .5), (10, .6), (11, .6), (12, .75), (13, .8), (14, .9), (15, 1.)): D.add("skin", S.drum("tom_l" if i > 11 else "tom_h", v) * 10, D.t(b, i), v, .2)
    D.add("rise", rise(D.beat * 3, 4)[: int(D.beat * 3 * SR)], D.t(4) - D.beat * 4, .9)
    L = basslines(D, BASS, gate=.90); subline(D, L, bal=.6, g=2.0, dec=1.0, punch_=7, harm=.36); play_bass(D, L, iron, "synb", fc=280., env=1900., dec=.10, mouth=250.); play_bass(D, [(t, d, m + 12, None if to is None else to + 12, v) for t, d, m, to, v in L], iron, "synh", fc=420., env=3400., dec=.09, g=2.4, mouth=700.)
    for i, (t, d, m, to, v) in enumerate(L): q = m + 12 if m < 38 else m; D.add("arco", tagel(q, min(d, .22), v, i), t - .003, 1.)
    return D


def numbers(b):
    """-> [(step, length, midi)] of a bar: the five numbers, or the even fall"""
    if b in WAY: return [(s, l, nn(n)) for s, l, n in zip(ST5, LN5, ROW[WAY[b]].split())]
    return [(2 * i, 2, nn(n)) for i, n in enumerate(RUN[b].split())]


def riff(D):
    for b in ALL:
        N = numbers(b); big = b >= 4
        for j, (st, l, m) in enumerate(N):
            t = D.t(b, st); d = D.d(b, st, l); k = D.k("nu"); v = 1.; D.note("lead", b, st, l * .92, m, v)
            D.add("wire", cimbalom(m, max(min(d, .42), .20), v, k), t, 1., -.08); D.add("wire", play("stick", m, max(min(d, .4), .2), 1., k, .10, tilt=False) * 7, t, .8, .25); D.add("glass", frost(m, min(d, .30), 1., 2.6, (2., 5.), .16), t)
            D.add("pluck", pluck(m, min(d, .20), None, v, fc=520., env=4600., dec=.07, pw=.16), t); D.add("bows", chug([m - 12] if m - 12 >= 48 else [m], min(d, .2), 1., k), t - .008, 1.)
            if big: D.add("stack", saws7(m, d * .80, None, v, 4200.), t); D.add("stack", saws7(m - 12, d * .80, None, v, 4200.), t, .9); D.add("bows", vsec(m, d * .6, v, k, body=.6, solo=.5), t - .010, .9)
            for q, e in ECHO.get(st, ()) if b in WAY else (): D.add("wire", cimbalom(m, .12, e, k), D.t(b, q), 1., .15); D.add("pluck", pluck(m, .07, None, e, fc=420., env=2600., dec=.05), D.t(b, q)); D.note("echo", b, q, .8, m, e)
    # the wheel: one unbroken bow per bar, the bridge barks on every number
    for b in ALL:
        N = numbers(b); ns = [(D.t(b, s), D.d(b, s, l) * (.98 if i < len(N) - 1 else .80), m, 1., []) for i, (s, l, m) in enumerate(N)]
        gurdy(D, "gurdy", ns, [(D.t(b, s), 1.) for s, l, m in N] + [(D.t(b, q), .55) for s, l, m in N for q, e in (ECHO.get(s, ()) if b in WAY else ())], 1., (52,) if at(b, 0) in ("Em", "E") else (nn(CH[at(b, 0)][1].split()[0]),), buzz=.55, oct_=.45 if b >= 4 else .25)
    return D


def tower_(D):
    # the bells tell the same number at half speed: ten, eight, six, four, two steps; then nothing
    for b0 in range(4, NB, 2):
        w = {4: "B3 A3 G3 F3 E3", 6: "B3 A3 G3 E3 B3", 8: "C4 B3 A3 A3 F3", 10: "D4 C4 B3 A3 F3", 12: "B3 A3 G3 F3 E3", 14: "B3 A3 G3 E3 B3"}[b0].split()
        for i, (g, n) in enumerate(zip((0, 10, 18, 24, 28), w)):
            b, st = b0 + g // 16, g % 16
            if b in STOP and st > 8: continue
            D.add("bell", tower(nn(n) + 12, .9, .42, i, crack=9.), D.t(b, st), 1., (-.25, .3, -.15, .2, 0.)[i]); D.add("bell", play("tube", nn(n) + 12, .5, 1., i, .3, tilt=False) * 5, D.t(b, st), .6); D.note("bells", b, st, 2, nn(n) + 12, .9)
    for b, st, n in ((0, 0, "E4"), (3, 10, "D#4")): D.add("bell", tower(nn(n), 1., .6, 3, crack=14.), D.t(b, st)); D.note("bells", b, st, 3, nn(n), 1.)
    # drones of the bag, breathing with the kick
    for b in range(4, NB):
        if b in FALLS: continue
        r = low(b, 0); D.add("drone", np.zeros(10), 0.); bagdrone(D, "drone", D.t(b), D.d(b, 0, 14.8), [x if x > 54 else x + 12 for x in r[:2]])
    for b in (0, 1, 2): bagdrone(D, "drone", D.t(b), D.d(b, 0, 14.8), [64, 59 if b != 1 else 60], .8)
    return D


def post(P, D):
    g = np.ones(D.n)                                                               # zero is zero: the rooms hold their breath too
    for b in STOP: i0, i1 = int(D.t(b, 13) * SR), int(D.t(b + 1) * SR); g[i0:i1] = np.linspace(1, .12, i1 - i0)
    P["space"] = P["space"] * db(-1.0) * g[:, None]; return P


def song(only=None):
    D = Court(NAME, BPM, SW, LENGTH, 0); D.t60 = 1.5; D.echo = .75; rhythm(D)
    if only != "db": riff(D); tower_(D)
    for b, st, w, k in ((0, 0, "5 4 3 2 1 - : the riff counts the bar down", 3), (3, 0, "six even steps, everybody together", 2), (3, 12, "ZERO: a beat of nothing", 3), (4, 0, "DROP: all three countdowns start together", 3), (7, 0, "eight even steps", 2), (8, 0, "the count starts higher", 2), (11, 0, "eight even steps from above", 2), (12, 0, "home again", 2)): D.mark(b, st, w, k)
    return D


TONE = tone_(-1.8, 2.4, -1.4, -1.2, pres=1.6, wide=1.)
PARTS = [("lead", "wire"), ("bass", "sub")]; LEADS = ["wire", "glass", "pluck", "bows", "stack", "gurdy"]; TUNES = ["lead"]
INTRO, IBARS = None, 2
RIDES = dict(wire=[(0, 0.), (4, .6)], gurdy=[(0, 0.), (4, .5)], sub=[(0, -.4), (4, .4)], synb=[(0, -.6), (4, .7)], synh=[(0, -1.), (4, 1.)], clap=[(0, -.5), (4, .7)], snare=[(0, -.5), (4, .7)], doom=[(0, -.5), (4, .5)], drone=[(0, -2.), (4, 0.)])
T = dict(kick=-9.0, sub=-12.0, synb=-14.6, synh=-21.0, arco=-25, snare=-21, clap=-21, ghosts=-27.5, hat=-28, ohat=-24, shk=-28, skin=-25.5, iron=-28, doom=-21, crash=-26.5, boom=-22, rise=-27,
         wire=-17.0, glass=-23.5, pluck=-20.5, bows=-22, stack=-21.5, gurdy=-17.6, bell=-24, drone=-27)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=400, pump=.75, hold=.03, rel=.07), synb=dict(hp=88, mono=1, pump=.6, hold=.025, rel=.07), synh=dict(hp=240, lp=7000, pump=.45, wide=.7), arco=dict(hp=120, room=.1, pump=.25), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.25, hp=370), ghosts=dict(hp=200, room=.14), hat=dict(hp=5000, lp=12500, soft=-5), ohat=dict(hp=4000, lp=12000, soft=-6, pump=.4), shk=dict(hp=3000, lp=12000), skin=dict(hp=80, room=.2), iron=dict(hp=400, lp=9000, room=.2, plate=.12), doom=dict(hp=62, lp=5000, soft=-3, room=.30, pump=.25, punch=2), crash=dict(hp=350, lp=11000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=500, lp=10000),
          wire=dict(ms=1.5, hp=180, soft=-3, punch=2, room=.10, plate=.12, echo=.05, eq=[("peak", 900, .8, 1.), ("peak", 3300, 1., -1.5)]), glass=dict(hp=300, lp=8000, plate=.16), pluck=dict(hp=200, lp=7500, plate=.08, pump=.2), bows=dict(ms=2, hp=120, soft=-3, punch=2, room=.16, plate=.08, pump=.2, eq=[("peak", 2900, 1., -1.5)]), stack=dict(ms=2, hp=170, lp=7500, pump=.45, plate=.06), gurdy=dict(hp=150, soft=-3, room=.16, plate=.12, pump=.15, eq=[("peak", 2600, 1., -2.)]), bell=dict(hp=180, lp=8500, room=.15, plate=.34, pump=.2), drone=dict(hp=150, lp=4500, pump=.65, room=.1))
CHECK = [(0, 3, "riff"), (3, 4, "to zero"), (4, 7, "drop"), (7, 8, "even fall"), (8, 12, "higher"), (12, 16, "home")]
