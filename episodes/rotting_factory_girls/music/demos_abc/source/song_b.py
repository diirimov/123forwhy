"""B - THE DIPPING ROOM (where the sticks were lowered into the paste, frame after frame). 130 BPM, C minor with D flat and F sharp, straight.
THE TUNE IS THE DIPPING FRAME: held, held, down into the vat (3 + 3 + 2 steps). First it drops a fourth, the next time it drops too far, into the tritone, and has to be pulled out.
THE FLOOR IS CLOCKWORK: tune, kick and bass interlock like the teeth of two wheels. The bass only ever plays where the other two do not; for three bars they turn over one low C that never moves, while the tune wanders off above it; only the fourth bar pulls the floor away.
THE ROOM: hammers on the backbeat, a steam valve where a disco has its open hat, a piston that turns against the beat (every third eighth). When the lamp goes out, a glass sings."""
from strike import *
NAME, BPM, SW, UP, NB, LUFS, CEIL = "B_ROTTING_FACTORY_GIRLS", 130., .5, 12, 10, -12.3, -2.0; KEY = "C minor"
R0 = "0 2.7 C4 1. | 3 2.7 C4 .95 | 6 1.8 G3 1. S | 8 2.7 C4 .98 | 11 2.7 Db4 1. s | 14 1.8 C4 .95 s"
R1 = "0 2.7 C4 1. | 3 2.7 C4 .95 | 6 1.8 F#3 1. S | 8 6.5 G3 1. s"
R2 = "0 2.7 Eb4 1. | 3 2.7 Eb4 .95 | 6 1.8 Ab3 1. S | 8 2.7 Eb4 .98 | 11 2.7 F4 1. s | 14 1.8 Eb4 .95 s"
R3 = "0 2.7 B3 1. | 3 2.7 D4 .97 | 6 1.8 F4 1. s | 8 3.6 Ab4 1. S"
R7 = "0 2.7 B3 1. | 3 2.7 D4 .97 | 6 1.8 F4 1. s | 8 2.7 Ab4 1. S | 11 2.7 G4 1. s | 14 1.8 D4 .95"
RIFF = {b: (R0, R1, R2, R3, R0, R1, R2, R7)[b % 8] for b in range(NB)}
GLOW = {1: "8 3.8 Eb5 .9 | 12 3.8 D5 1. S", 4: "4 3.8 G5 .9 | 8 7.8 F#5 1. S", 5: "0 5.6 G5 .95 S | 8 3.8 Eb5 .9 S | 12 3.8 D5 .95 S", 6: "4 3.8 C5 .9 | 8 7.8 Eb5 1. S", 7: "0 7.8 D5 1. S | 8 7.8 F5 1. S"}
CH = {"Cm": ("C2", "C3 G3 C4", "Eb4 G4 C5"), "Ab": ("Ab1", "Ab2 Eb3 Ab3", "C4 Eb4 Ab4"), "G7": ("G1", "G2 D3 G3", "B3 D4 F4")}
PLAN = {b: [(0, ("Cm", "Cm", "Ab", "G7")[b % 4])] for b in range(-3, NB + 1)}
at = lambda b, st: at_(PLAN, b, st); low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]
# a machine does not change chords: C stays below three bars, the fourth goes to G
_P = "2 1.1 C2 1. | 5 1.1 C2 .95 | 7 .95 C3 .9 | 9 .95 C2 .85 | 10 1.1 C2 1. | "; _G = "2 1.1 G1 1. | 5 1.1 G1 .95 | 7 .95 G2 .9 | 9 .95 G1 .85 | "
BASS = {b: (_P + "13 1.1 Bb1 .95 | 15 .95 B1 .9", _P + "13 1.1 Bb1 .95 | 15 .95 G1 .9", _P + "13 1.1 C3 .95 | 15 .95 C2 .9", _G + ("10 1.6 G1 1." if b == 3 else "10 1.1 G1 1. | 13 1.1 G2 .95 | 15 .95 B1 .9"))[b % 4] for b in range(NB)}


def rhythm(D):
    for b in range(NB):
        stop = b == 3; Z = lambda p: p.replace(" ", "")[:12] + "...." if stop else p
        thump(D, b, (0, 4, 8) if stop else (0, 4, 8, 12), 1., f1=49, f0=240, hold=.055, dec=.090, length=.32, g=2.7, click=.55, real=.45)
        smack(D, b, (4,) if stop else (4, 12), 1., .8, 1., crowd=.6, synth=.8)
        for st in ((4,) if stop else (4, 12)): D.add("hammer", hammer(55, 1., D.k("hm")), D.t(b, st), 1., .1)
        for st, v in ((7, .35), (15, .42)): not (stop and st > 11) and D.add("hammer", hammer(60, v, D.k("hm")), D.t(b, st), 1., -.35)
        if b % 4 == 1: [D.add("hammer", hammer(m, v, D.k("hm")), D.t(b, st), 1., p) for st, m, v, p in ((10, 62, .8, .4), (13, 58, .7, -.4), (14, 62, .9, .4))]        # the reply in the hole of the tune
        for st in (2, 6, 10, 14): not (stop and st > 11) and D.add("steam", steam(.050, .9, D.k("st")), D.t(b, st) - .004, 1., .18)
        hats(D, b, Z("6353 6353 6353 6354"), "hh_c", "hat", -.3); hits(D, b, Z("5343 5343 5343 5343"), "shaker_s", "shk", 1., .3)
        for i in range(16):
            if (b * 16 + i) % 6 == 0 and not (stop and i > 11): D.add("piston", piston(.9, D.k("pi"), 98.), D.t(b, i), 1., -.4 if (b * 16 + i) % 12 else .4)
    [D.add("hammer", hammer(m, v, D.k("hm")), D.t(3, st), 1.15, p) for st, m, v, p in ((12, 55, 1., -.2), (14, 58, .85, .3), (15, 62, 1., -.3))]                     # the machine jams: three blows
    [D.add("skin", S.drum(k, v) * 10, D.t(7, i), v, -.3 + .1 * (i - 10)) for i, k, v in ((12, "tom_h", .7), (13, "tom_h", .8), (14, "tom_l", .9), (15, "tom_l", 1.))]
    for b, v, w in ((0, 1., 1.), (4, 1., 1.), (8, .8, .8)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12); D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b), w)
    # under the narrator the factory is heard through a door
    for b in (-3, -2, -1):
        e = 12 if b == -1 else 16; heart(D, b, range(0, e, 4), 1.)
        for st in range(2, e, 4): D.add("steam", steam(.045, .55, D.k("st")), D.t(b, st) - .004, 1., .18)
        for st in range(4, e, 8): D.add("hammer", hammer(55, .45, D.k("hm")), D.t(b, st), 1., .1); D.add("snap", S.drum("snap", .9) * 10, D.t(b, st), .8, -.2)
        for i in range(e):
            if ((b + 3) * 16 + i) % 6 == 0: D.add("piston", piston(.8, D.k("pi"), 98.), D.t(b, i), 1., -.4 if ((b + 3) * 16 + i) % 12 else .4)
        hits(D, b, "5343 5343 5343 5343"[: e + e // 4 - 1], "shaker_s", "shk", .8, .3)
    D.add("steam", steam(.16, 1., 77, 900, 5200, .02, .10), D.t(-1, 12), 1.25, 0.); D.add("hammer", hammer(50, 1., 9), D.t(-1, 12), 1.1, 0.)
    L = basslines(D, BASS, gate=.96); subline(D, L, bal=.6, g=1.9, dec=1.0, punch_=5, harm=.36); play_bass(D, L, iron, "synb", fc=260., env=1500., dec=.08, g=3.0)
    for i, (t, d, m, to, v) in enumerate(L): D.add("bass", play("jb_st", m, d, 1., i, .03, tilt=False) * 7 * v, t)
    return D


def tune(D):
    op = part(D, {-3: R0, -2: R1, -1: "0 2.7 B3 1. | 3 2.7 D4 .97 | 6 1.8 F4 1. s | 8 3.6 Ab4 1. S"}, "lead")
    for i, (t, d, m, v, f) in enumerate(op): D.add("keys", cemb(m, max(d, .3), v, i, four=.5, low=.8, body=.5), t); D.add("keys", play("kc_st", m, .24, 1., i, .12, tilt=False) * 4 * v, t - .006, 1., .25); D.add("pluck", gsaw(m - 12, min(d, .16), None, v=v, base=300, env=900, dec=.06, sub=0.), t)
    for a, z in ((0, 4), (4, 8), (8, NB)):
        sg = part(D, {b: RIFF[b] for b in range(a, z)}, "lead")
        saws(D, "stack", sg, base=620, env=3000, dec=.10, drv=.24, spread=.18); saws(D, "stack", up8(sg), .7, base=900, env=2600, dec=.10, sub=0., spread=.12); squeeze(D, "reed", [(t, d * .94, m + 12, v, f) for t, d, m, v, f in sg], 1., .15)
        for i, (t, d, m, v, f) in enumerate(sg): D.add("lead", chug([m, m + 12], .24, v, i), t - .010); D.add("lead", play("tbn", m, d * .8, 1., i, .06, [(0, -.6), (.03, 0)], tilt=False) * 5 * v, t - .004, .8, -.25); D.add("keys", cemb(m + 12, d, v, i, four=.35, low=.6, body=.3), t, .9)
    glass(D, "glow", part(D, GLOW, "glow"))
    return D


def room(D):
    for b in range(NB):
        for st, v in ((2, .8), (10, .9), (14, .7)):
            if b == 3 and st > 11 or b % 4 == 1 and st > 8: continue
            D.add("chank", stab(high(b, st), .10, v, 2300.), D.t(b, st))
        F_ = {0: (60, 67, 72, 67), 1: (60, 66, 72, 67), 2: (56, 63, 68, 63), 3: (59, 62, 65, 68)}[b % 4]
        for i in range(12 if b == 3 else 16):
            if i % 4 and not (b % 4 == 1 and i in (5, 6, 7)): D.add("seq", tiny_seq(F_[(i * 3) % 4], D.beat / 4 * .7, (.7, .8, 1., .75)[i % 4], 420. + 260. * (b % 4)), D.t(b, i), 1., .35 * (-1) ** i)
    return D


tiny_seq = seq


def post(P, D): P["space"] = P["space"] * db(-1.); return P


def song(only=None):
    D = Shop(NAME, BPM, SW, UP, NB); D.t60 = 1.3; D.echo = .75; rhythm(D)
    if only != "db": tune(D); room(D)
    for b, st, w, k in ((-3, 0, "the factory behind a door: the frame goes down", 3), (-2, 0, "too far down: the F sharp", 2), (-1, 0, "climbing out", 1), (-1, 12, "a blow, steam: one beat", 3), (0, 0, "DROP: all wheels turn", 3), (1, 10, "three hammers answer; a glass sings", 2), (3, 12, "the machine jams: three blows", 3), (4, 0, "it runs again, the glass sings above", 3), (8, 0, "the riff again", 2)): D.mark(b, st, w, k)
    return D


TONE = tone_(-.6, 2.2, -1.0, -1.4, pres=1.2, wide=1.5)
PARTS = [("lead", "keys"), ("glow", "glow"), ("bass", "sub")]; LEADS = ["stack", "reed", "lead", "keys"]; TUNES = ["lead"]
INTRO, IBARS = None, 2
RIDES = dict(keys=[(-3, 2.), (0, 0.)], steam=[(-3, -1.), (0, 0.)])
T = dict(kick=-6.8, heart=-21., sub=-10.2, synb=-14.0, bass=-18.5, snare=-24, clap=-22.0, hammer=-25.0, steam=-25.0, piston=-26., hat=-28.5, shk=-28.5, skin=-24, crash=-27.5, boom=-22.5, snap=-28.,
         stack=-13.2, reed=-17.2, lead=-18.2, keys=-20.0, pluck=-26., glow=-22.0, chank=-25.0, seq=-26.5)
FX = dict(kick=dict(mono=1, soft=-1), heart=dict(mono=1), sub=dict(mono=1, lp=400, pump=.7, hold=.03, rel=.06), synb=dict(hp=85, mono=1, lp=4200, pump=.4, hold=.02, rel=.06, soft=-3), bass=dict(hp=100, lp=4000, mono=1, pump=.4, hold=.02, rel=.06, soft=-3), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.25, hp=370), hammer=dict(hp=150, lp=5500, room=.35, plate=.14, soft=-3), steam=dict(hp=900, lp=7000, pump=.3, soft=-5, room=.1), piston=dict(hp=60, lp=1500, room=.15, pump=.3), hat=dict(hp=5000, lp=11500, soft=-5), shk=dict(hp=3000, lp=11000), skin=dict(hp=62, room=.25, pump=.2), crash=dict(hp=350, lp=10500, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.4), snap=dict(hp=500, room=.35, plate=.12),
          stack=dict(ms=2, hp=140, lp=6000, pump=.4, hold=.02, rel=.09, plate=.07, room=.08, eq=[("peak", 420, .9, -1.)]), reed=dict(hp=200, room=.14, plate=.14, pump=.35, sat=1.3, eq=[("peak", 3200, 1., -2.)]), lead=dict(ms=2, hp=120, room=.18, plate=.12, pump=.25), keys=dict(ms=1.5, hp=130, lp=8000, room=.14, plate=.14, soft=-3), pluck=dict(hp=110, lp=2500), glow=dict(hp=300, lp=6000, plate=.35, echo=.12, pump=.25), chank=dict(ms=2, hp=220, lp=5500, soft=-4, pump=.3, room=.1), seq=dict(hp=170, lp=5000, pump=.5, echo=.08, soft=-4))
CHECK = [(0, 4, "drop"), (4, 8, "second round"), (8, 10, "third")]
