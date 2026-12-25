"""B - THE EMPTY GRAVE. Medieval rave. 39 bars = exactly 67 s (139.7 BPM), straight 16ths. G minor with the flat second (A flat) and the leading note (F sharp).

THE RIFF (hurdy-gurdy). The wrist of the player gives a limping rhythm, 6 + 6 + 4 sixteenths:    G . G Bb . G | Ab - - . . . | F# . A .    -  three steps that do not fit the four of the kick, like something with too many joints walking.
THE KNOCK. The riff holds its breath in the middle of every bar, and in that hole something knocks three times from under the earth.
Its skeleton is three notes that turn on the spot, G - A flat - F sharp - G: the passing bell tolls exactly those three.
THE FLOOR. A galloping bass in pairs between the kicks (..xx ..xx), a straight club drum; big skins and the bell mark the 6 + 6 + 4 against it."""
from bird import *
NAME, SW, LENGTH, NB, LUFS, CEIL = "BIRD_B_THE_EMPTY_GRAVE", .5, 24., 13, -12.2, -2.4
BPM = bars(39)
KEY = "G minor (flat second, leading note F sharp)"
R1 = "0 1.8 G4 1. | 2 .95 G4 .8 | 3 1.8 Bb4 .95 | 5 .95 G4 .8 | 6 2.6 Ab4 1. m | 12 1.8 F#4 1. | 14 1.9 A4 .95"
R2 = "0 1.8 G4 1. | 2 .95 G4 .8 | 3 1.8 Bb4 .95 | 5 .95 G4 .8 | 6 2.6 D5 1. m | 12 1.8 C5 1. | 14 1.9 Bb4 .95"
R4 = "0 1.8 Eb5 1. | 2 .95 D5 .85 | 3 1.8 C5 .95 | 5 .95 Bb4 .85 | 6 2.8 A4 1. | 10 1.8 F#4 .95 | 12 3.5 G4 1."
R3 = R1
A = [R1, R2, R3, R4]
# second time the riff stays and a slow tune stands up behind it, on the same three steps: reed pipes
SLOW = ["0 5.6 G4 1. | 6 5.6 Ab4 1. | 12 3.6 A4 1.", "0 5.6 Bb4 1. | 6 9.6 D5 1.", "0 5.6 D5 1. | 6 5.6 Eb5 1. | 12 3.6 D5 .95", "0 5.6 G4 1. | 6 5.6 F#4 .95 | 12 3.6 G4 1."]
CH = {"Gm": ("G1", "G2 D3 G3", "G4 Bb4 D5"), "Ab": ("Ab1", "Ab2 Eb3 Ab3", "Ab4 C5 Eb5"), "D7": ("D2", "D3 A3 D4", "F#4 A4 D5"), "Cm": ("C2", "C3 G3 C4", "G4 C5 Eb5"), "Eb": ("Eb2", "Eb3 Bb3 Eb4", "G4 Bb4 Eb5")}
AC = [[(0, "Gm"), (6, "Ab"), (12, "D7")], [(0, "Gm")], [(0, "Gm"), (6, "Ab"), (12, "D7")], [(0, "Cm"), (6, "D7"), (12, "Gm")]]
PLAN = {0: AC[0], 1: AC[1], 2: [(0, "Gm"), (6, "Ab"), (12, "D7")], 11: AC[0], 12: [(0, "Gm"), (6, "D7")], 13: AC[0]}
for i in range(8): PLAN[3 + i] = AC[i % 4]
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]
low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]; root = lambda b, st: nn(CH[at(b, st)][0])
BED, ONE, TWO, TALK = range(0, 3), range(3, 5), range(5, 11), range(11, 13)


def knock(D, b, g=1., sts=(9, 10, 11)):
    """three knocks on the inside of a lid: a board, a boot, a low skin"""
    for i, st in enumerate(sts):
        v = (.85, .8, 1.)[i] * g; t = D.t(b, st) + abs(D.hum(.0015)); D.add("knock", S.drum("wood", .95, pitch=-15, idx=i) * 10, t, v, .05); D.add("knock", S.drum("heel", .95, pitch=-5, idx=i) * 10, t, v * .9, -.1); D.add("knock", S.drum("tom_l", .9, pitch=1, idx=i, length=.2) * 10, t, v * .55, .1); D.note("knock", b, st, 1, 43, v)


def rhythm(D):
    for b in range(NB):
        bed = b in BED
        thump(D, b, (0, 4, 8, 12) if b != 2 else (0, 4, 8), 1.05, f1=49, f0=250, tp=.019, hold=.060, dec=.095, length=.34, g=2.3, click=.55, real=.25)
        smack(D, b, (4, 12) if b != 2 else (4,), 1., .9, .7 if bed else .95, crowd=.4, synth=.9)
        hat909(D, b, "9..7 ..9. .7.. 9.7." if not bed else "..7. ..7. ..7. ..7.", .9, .07 if not bed else .045, .12)                      # the hats limp with the riff
        hats(D, b, "7.45 7.45 7.45 7.45" if bed else "7345 7345 7345 7345", "hh_c", "hat", -.25, hum=.001)
        # skins and boots: 6 + 6 + 4 against the four of the kick
        for st, v, q in ((0, 1., 0), (6, .95, 1), (12, 1., -1)): D.add("davul", davul(v, D.k("dv"), q), D.t(b, st) + D.hum(.0015), 1., -.1)
        hits(D, b, "..5. 5... 5..5 ..5." if not bed else "..4. 4... 4..4 ....", "rope", "ghosts", 1., .2)
        if b == 2: knock(D, b, 1.1, (13, 14, 15))                              # the only push into the drop
        if b != 2 and b not in TALK and not (b > 2 and (b - 3) % 4 == 3): knock(D, b, .7 if bed else 1.)
        if b in TALK: hits(D, b, "8..8 ..8. .8.. 8.89", "tom_l", "tom", 1., -.15); hits(D, b, "..6. .6.. 6..6 .6..", "tom_h", "tom", .9, .3)
    for b, n, k in ((6, 2, .7), (10, 4, .9)): roll(D, "roll", "rope", b, 16 - n, n, n * 2, .3, .98, .1, 0., k)
    for b, v in ((3, 1.), (7, .8), (11, .7)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, .15); D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b), v)
    for b in (3,): D.add("boom", impact(b, 49.) * .5, D.t(b), .85)
    # the bass: a gallop in pairs, always between the kicks
    P1 = "2 .85 r .9 | 3 .9 r 1. | 6 .85 r .95 | 7 .9 r 1. | 10 .85 r .9 | 11 .9 r 1. | 14 .85 r .95 | 15 .9 r 1."
    P2 = "0 1.6 r .9 | 3 1.6 r 1. | 6 1.6 r 1. | 9 .9 r .95 | 11 .9 r .95 | 12 1.6 r .95 | 15 .9 r 1."                                        # from here the bass limps too
    PT = "0 1.6 r 1. | 3 1.6 r 1. | 6 1.6 r 1. | 9 .9 r .95 | 11 .9 r .95 | 12 1.6 r 1. | 14 .85 o .95 | 15 .9 o 1."
    P0 = P1
    L = []
    for b in range(NB):
        for q in (P0 if b == 2 else PT if b in TALK else P2 if b in TWO else P1).split("|"):
            f = q.split(); st, l, v = float(f[0]), float(f[1]), float(f[3]); r = root(b, st); m = r + 12 * (f[2] == "o"); L.append((D.t(b, st), D.d(b, st, l) * .95, m, None, v)); D.note("bass", b, st, l, m, v)
    subline(D, L, bal=.6, g=1.8, dec=.7, punch_=7, harm=.34); play_bass(D, L, rubber, "synb", fc=260., env=1900., dec=.070, res=.40, g=2.6, snap=5.)
    play_bass(D, [(t, d, m + 12, to, v) for t, d, m, to, v in L], pumpbass, "synh", fc=500., env=3000., dec=.07, g=1.8)
    for t, d, m, to, v in L: D.add("tagel", tagel(m + 12, min(d, .2), v, D.k("tg"), nail=.9), t - .003, 1.)
    return D


def tune(D):
    L = lines(D, {3 + i: A[i % 4] for i in range(8)} | {11: R1, 12: "0 1.8 G4 1. | 2 .95 G4 .8 | 3 1.8 Bb4 .95 | 5 .95 G4 .8 | 6 2.6 D5 1. | 12 1.8 F#5 1. | 14 1.9 A4 1."}, "lead")
    jerk = lambda q: [(t, v) for t, d, m, v, f in q]
    for b in sorted({int(q[0] / (4 * D.beat) + 1e-3) for q in L}):             # the drone string is let go wherever it would rub
        q = [z for z in L if D.t(b) - .01 <= z[0] < D.t(b + 1) - .01]; j = jerk(q) + [(D.t(b, s), .45) for s in (8, 10)]; [D.add("wheel", y, t, 1.) for y, t in scu.nyckel(q, b, psb=0.)]; wheel(D, "dog", q, j, (43, 50) if at(b, 6) == "Gm" else (50,) if at(b, 6) == "D7" else (), b, buzz=.5, oct_=.5, reed=.3, dr=.55, bite=.0, mix=(.8, .3, 0.), s0_=(.05, .05, .1), swing_=.45)
    for t, d, m, v, fl in L:
        k = D.k("w"); D.add("stack", rave_(m, d * .85, v), t, 1.); D.add("low", chug([m - 12, m - 24] if m - 24 >= 38 else [m - 12], d * .8, v, k), t - .008, 1.); D.add("low", tagel(m - 12, max(d, .16), v, k, nail=.8) if m - 12 <= 65 else np.zeros(9), t - .003, .8)
    # in front of the narrator the riff is only plucked, an octave down, with the wheel far behind
    I = lines(D, {0: A[0], 1: A[1]}, "lead")
    for t, d, m, v, fl in I: k = D.k("w"); D.add("open", tagel(m - 12, max(d, .18), v, k, nail=.9), t - .003, 1., -.2); D.add("open", hpsi(m, d * .8, v, four=.25), t, .55, .2); D.add("open", chug([m - 12], d * .8, v, k), t - .008, .55)
    SL = lines(D, {b: SLOW[(b - 3) % 4] for b in TWO}, "slow")
    for i, (t, d, m, v, fl) in enumerate(SL):
        bd = [(0, -1.2), (.05, 0)]; D.add("reeds", play("reed", m, d, 1., i, .07, bd, .012, .006, tilt=False) * 7, t - .008, 1., -.35); D.add("reeds", play("bagp", m, d, 1., i, .07, bd, .05, .01, tilt=False) * 7, t - .008, .8, .35); D.add("reeds", play("kc_su", m, d, 1., i, .08, bd, .1, .02, tilt=False) * 7, t - .01, .7, .05); D.add("reeds", org(m - 12, d, v, i, (("renf", 0, .8, 0.),)), t - .006, .6)


def rave_(m, d, v): return scu.rave(m, d, v, fc=800., env=4300., dec=.09, det=.10, res=.16)


def band_(D):
    # the passing bell: the three notes under everything
    for b in range(NB):
        q = ((0, "G3", 1.), (6, "Ab3", .9), (12, "F#3", .95)) if PLAN[b] == AC[0] else ((0, "G3", 1.),)
        for st, n, v in q: m = nn(n); D.add("bell", toll(m + 12, v, .34 if len(q) > 1 else .8, D.k("tl")), D.t(b, st), 1.); D.note("bell", b, st, 2, m, v)
    for b in range(3, NB):
        for st, v in ((9, 1.), (11, .9)) if (b - 3) % 4 != 3 else ((3, .9), (8, .9), (14, .95)):       # rave stabs of a church organ: with the knocks, in the hole of the riff
            t_ = D.t(b, st); on = [q["midi"] for q in D.log["lead"] + D.log.get("slow", []) if q["t"] - .02 <= t_ < q["t"] + q["dur"]]; c = [m for m in high(b, st) if not any((m - q) % 12 in (1, 11) for q in on)] or high(b, st)[:1]
            D.add("stab", scu.organstab_(c, D.d(b, st, .9), v), t_ - .003, 1.)
        if b in TWO or b in TALK:
            for st, ln in zip([s for s, c in PLAN[b]], np.diff([s for s, c in PLAN[b]] + [16])): D.add("wall", wall([m + 12 for m in low(b, st)[:2]], D.d(b, st, float(ln)) * .97, 1.), D.t(b, st), 1.)


def _organstab(ms, d, v=1., fc=3600.):
    y = sum(play("renf", m, d, 1., 0, .02, start=.05, att=.003, tilt=False) for m in ms) * 9 / len(ms) ** .5; n = len(y); t = np.arange(n) / SR; y = hp(over(y * .9, lambda u: np.tanh(1.9 * u) / 1.5), 180); L = ladder(y * .5, fc * (.35 + .65 * np.exp(-t / .12)), .1, 1.2) * 2; return fade(np.stack([L, np.roll(L, 9 * 48) * .9], 1), .001, .015) * v
scu.organstab_ = _organstab


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, 0); D.t60 = 1.2; D.echo = .75; rhythm(D)
    if only != "db": tune(D); band_(D)
    for b, st, w, k in ((0, 0, "kick, gallop bass, riff plucked low, passing bell (the narrator speaks)", 3), (2, 0, "the riff is withheld: bell, bass and drum only", 3), (3, 0, "DROP: hurdy-gurdy riff, 6 + 6 + 4", 3), (3, 9, "three knocks from below", 3), (5, 0, "reed pipes stand up behind the riff; the bass limps with it", 3), (6, 0, "the riff falls down the stairs", 2), (11, 0, "drums, wheel and bell alone", 3)): D.mark(b, st, w, k)
    return D


TONE = house(-1.2, 1.4, -1.8)
PARTS = [("lead", "wheel"), ("bass", "sub")]
LEADS, TUNES = ["wheel", "dog", "stack", "low", "open", "reeds"], ["lead", "slow"]
INTRO, IBARS = dict(kick=-.4, sub=-.4, synb=-1., synh=-3., clap=-1.), 3
CHECK = [(0, 3, "voice bed"), (3, 5, "drop"), (5, 11, "pipes"), (11, 13, "talk")]
T = dict(kick=-10.4, sub=-12.6, synb=-15.0, synh=-23.5, tagel=-26, snare=-20., clap=-20.5, ohat=-23.5, hat=-27., davul=-20.5, ghosts=-26.5, knock=-19., tom=-19., roll=-22.5, crash=-26, boom=-22,
         wheel=-15.6, dog=-20., stack=-20., low=-20.5, open=-17.4, reeds=-19.1, bell=-21.5, stab=-22.5, wall=-24.5)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=420, pump=.8, hold=.03, rel=.06), synb=dict(hp=90, mono=1, pump=.6, hold=.02, rel=.06), synh=dict(hp=250, lp=6500, wide=.6, pump=.5), tagel=dict(hp=130, mono=1, pump=.2), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.28, hp=400), ohat=dict(hp=5000, lp=12000, soft=-6, pump=.35), hat=dict(hp=5000, lp=12500, soft=-5), davul=dict(hp=55, soft=-3, room=.22, pump=.35, punch=2), ghosts=dict(hp=250, room=.14), knock=dict(hp=60, soft=-3, room=.3, plate=.08, punch=3), tom=dict(soft=-2, room=.28, punch=3), roll=dict(hp=200, room=.25), crash=dict(hp=350, lp=12000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5),
          dog=dict(hp=120, lp=6500, room=.12, pump=.2, soft=-3), wheel=dict(ms=1.5, hp=170, room=.12, plate=.10, soft=-3, pump=.15, eq=[("peak", 1300, .9, 1.5), ("peak", 3000, 1., -2.)]), stack=dict(ms=2, hp=200, lp=8000, pump=.4, plate=.06), low=dict(hp=110, soft=-3, punch=2, room=.12, pump=.2), open=dict(hp=130, room=.14, plate=.10, soft=-3), reeds=dict(ms=2, hp=250, lp=7000, room=.18, plate=.22, pump=.2, eq=[("peak", 2700, 1., -2.5)]), bell=dict(hp=150, lp=6500, plate=.2, room=.1), stab=dict(ms=2, hp=250, lp=7000, pump=.4, room=.1, plate=.08), wall=dict(ms=2, hp=160, lp=5000, pump=.7))
