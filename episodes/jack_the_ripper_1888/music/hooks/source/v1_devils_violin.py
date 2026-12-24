"""V1 - THE DEVIL'S VIOLIN. 134 BPM, G minor (the key of Tartini's Devil's Trill). Eight bars and a last hit.
THE TUNE  one bar long and always the same step: a note struck twice, a drop of a TRITONE (the devil's interval), a slide off it, and a leap home.
          G G C# D Bb D G Bb | F# F# C D A D F# A | G G Db Eb Bb Eb G Bb | A A Eb F# C D ...  In every chord that tritone is native, so it bites and never sounds wrong.
THE FLOOR gallops: the bass answers every kick with two quick notes (da-DUM da-DUM: a cab at full speed) and climbs G A Bb C under the tune, as if it were gaining on you.
THE CLOCK ticks eighths, the real speed of a pocket watch, and is the only thing left when everybody stops."""
from ripper import *
BPM, SW, LUFS, CEIL, LOOP, UP = 134, .53, -12.5, -2.1, False, 0
NAME = "JACK_THE_RIPPER_V1_DEVILS_VIOLIN"; LENGTH = 15.; END = 8
TUNE = {0: "0 1.5 G5 1. | 2 .85 G5 .9 | 3 1.9 C#5 1. | 5 1.7 D5 .95 g | 7 1.7 Bb4 .9 | 9 2.6 D5 .95 | 12 1.9 G5 1. g | 14 1.8 Bb5 .95",
        1: "0 1.5 F#5 1. | 2 .85 F#5 .9 | 3 1.9 C5 1. | 5 1.7 D5 .95 g | 7 1.7 A4 .9 | 9 2.6 D5 .95 | 12 1.9 F#5 1. g | 14 1.8 A5 .95",
        2: "0 1.5 G5 1. | 2 .85 G5 .9 | 3 1.9 Db5 1. | 5 1.7 Eb5 .95 g | 7 1.7 Bb4 .9 | 9 2.6 Eb5 .95 | 12 1.9 G5 1. g | 14 .95 Bb5 .95",
        3: "0 1.5 A5 1. | 2 .85 A5 .9 | 3 1.9 Eb5 1. | 5 1.7 F#5 .95 g | 7 1.7 C5 .9 | 9 2.2 D5 .95"}
TUNE |= {4: TUNE[0].replace("12 1.9 G5 1. g | 14 1.8 Bb5 .95", "12 3.6 G5 1. t"), 5: TUNE[1], 6: TUNE[2].replace("12 1.9 G5 1. g | 14 1.8 Bb5 .95", "12 3.6 Bb5 1. t"), 7: TUNE[3].replace("9 2.2 D5 .95", "9 1.7 D5 .95 | 11 .8 D5 .85 | 12 .9 F#5 .95 | 13 .9 A5 .95 | 14 .9 C6 1. | 15 .9 F#6 1."), 8: "0 5. G6 1."}
RUN = "D4 F#4 A4 C5 Eb5 F#5 A5 C6"                                           # bar 4: one sweep over all four strings in a single beat
ROOT = ("G1", "A1", "Bb1", "C2") * 2
WAY = ("G1 G#1", "A1 A1", "Bb1 B1", "", "G1 G#1", "A1 A1", "Bb1 B1", "")
CHOP = ("G3 D4 Bb4", "F#3 C4 A4", "G3 Db4 Bb4", "F#3 C4 A4") * 2
STAB = ("G2 D3 Bb3 G4", "A2 F#3 C4 F#4", "Bb2 G3 Db4 G4", "C3 F#3 A3 D4") * 2
DROP = (4, 5, 6, 7); CALL = {4: "G2 D3 D4 Bb4", 5: "A2 F#3 C4 A4", 6: "Bb2 G3 Db4 Bb4"}                     # while the violin trills, the brass keeps the call going


def rhythm(D):
    for b in range(8):
        drop = b in DROP; stop = 12 if b == 3 else 16; c = lambda p: "".join(q if i < stop else "." for i, q in enumerate(p.replace(" ", "")))
        kick4(D, b, [s for s in (0, 4, 8, 12) if s < stop], 1., 51, .055, .10, .30, .40)
        backbeat(D, b, [s for s in (4, 12) if s < stop], "sn_rim" if drop else "sn", True, 1. if drop else .85, .75)
        put(D, "ghosts", "sn_g", b, c("..3. ..23 ..3. ..2." if not drop else "..34 ..34 ..34 ..35"), 1., .08)          # the gallop on the snare, very soft
        put(D, "tamb", "tamb", b, c("..7. ..7. ..7. ..7." if not drop else "4.84 4.84 4.84 4.84"), 1., .35)
        put(D, "ohat", "hh_o", b, c("..8. ..8. ..8. ..8."), 1., .15, length=.12)
        if drop: put(D, "hat", "hh_c", b, "6354 6354 6354 6355", 1., -.25)
        clock(D, b, "k.o. k.o. k.o. k.o." if b != 3 else "k.o. k.o. k.o. KoOo")
    for b, st, p_, v in ((7, 12, 0, .8), (7, 13, 0, .85), (7, 14, 0, .9), (7, 15, 0, 1.)): D.add("snare", drum("sn", v) * 10, D.t(b, st), .75, 0)
    kick4(D, 7, [14], .9, 51)
    for b, v in ((0, .7), (4, 1.), (8, 1.)): D.add("crash", drum("crash", v) * 10, D.t(b), 1., -.15)
    for b, st, v in ((3, 4, .8), (4, 0, 1.), (7, 4, .8), (8, 0, 1.)): D.add("whip", drum("slap", .9) * 10, D.t(b, st), v, .3)
    kick4(D, 8, [0], 1.1, 49, .10, .16, .35, .4)
    for b in range(9):                                                        # bass
        if b == 8: L = [(0, 4.6, "G1", 1., None)]
        else:
            r = ROOT[b]; w = WAY[b].split(); L = [(0, 1.3, r, .8, None)] + [(s, l, r, v, None) for s, l, v in ((2, .85, .95), (3, .9, .8), (6, .85, .95), (7, .9, .8), (10, .85, .95), (11, .9, .8))]
            if w: L += [(14, .85, w[0], .95, None), (15, .9, w[1], .85, None)]
            elif b == 7: L[-2:] = [(10, .85, "C2", .95, None), (11, .9, "C#2", .85, None), (12, .85, "D2", .95, None), (13, .85, "D2", .9, None), (14, .85, "D2", .95, None), (15, .85, "F#1", 1., None)]
            if b in DROP: L = [(a_, l_, n_[:-1] + "2" if a_ in ((3, 11) if b != 7 else (3,)) else n_, v_ * (.72 if a_ in (3, 11) else 1), f_) for a_, l_, n_, v_, f_ in L]          # in the drop the gallop kicks up an octave, on the tune's tritone
            if b in DROP and b % 4 == 3: L = [(a_, l_, "C3" if a_ == 3 else n_, v_, f_) for a_, l_, n_, v_, f_ in L]
        S_ = []
        for st, l, n, v, _ in L:
            m = nn(n); d = D.d(b, st, l); t = D.t(b, st); S_.append((t, d, m, v, None)); D.add("bass", growl(m, d, 210, 1500 if b < 4 else 2100, .075, .38, 1.9, v), t); D.add("arco", key("cb_sp", m + 12 if m < 40 else m, min(d, .14), v, D.k("cb")), t - .008, .7); D.add("arco", key("vc_sp", m + 12, min(d, .12), v, D.k("vc")), t - .008, .7, .1); D.note("bass", b, st, l, m, v)
        sub_in_phase(D, S_, bal=.6, harm=.5)
    return D


def tune(D):
    sg = lines(D, {b: t for b, t in TUNE.items()}); T4 = D.t(4); a = [z for z in sg if z[0] < T4 - .01]; z_ = [z for z in sg if z[0] >= T4 - .01]
    fiddle(D, "solo", sg, 1., 0.); section_line(D, "vns", a, v=.8, body=.7)
    section_line(D, "vns", z_, v=1.); section_line(D, "high", [z for z in z_ if z[2] < 82], oct_=12, v=.8, wide=.7); section_line(D, "low", z_, ("vc_su", "vc_sp"), oct_=-12, wide=.2)
    for y, t in saws([z for z in a], 2600, oct_=-12, env=.8, seed=1): D.add("saw", y, t, .8)
    for y, t in saws([(t, d, m, v, [f for f in fl if f != "t"]) for t, d, m, v, fl in z_], 3600, oct_=-12, env=1., seed=2): D.add("saw", y, t, 1.)
    for y, t in saws([(t, d, m, v, [f for f in fl if f != "t"]) for t, d, m, v, fl in z_], 5200, oct_=0, env=.6, seed=3): D.add("saw", y, t, .5)
    R = C(RUN); u = D.t(3, 12); h = (D.t(4) - u) / 8                          # the sweep
    for i, m in enumerate(R): D.add("solo", play("violin", m, h * .95, .8 + .025 * i, i, .03, None, .07, .005, tilt=False) * 7, u + i * h, 1.); D.add("solo", key("vsolo_sp", m, .10, .9, i), u + i * h - .008, .8); D.note("run", 3, 12 + i / 2, .5, m, .9)
    return D


def band_(D):
    for b in range(8):
        n = C(CHOP[b]); st = (2, 6, 10, 14) if b != 3 else (2, 6, 10); chops(D, "chops", b, st if b != 7 else (2, 6, 10), n, 1., log="chops")
        if b in DROP:                                                         # the chase: violas never stop running
            r = nn(CHOP[b].split()[0]); a = [r, n[1], n[2], n[1]]
            for s in range(16 if b != 7 else 12): bk = "va_sp"; D.add("chase", key(bk, a[s % 4], .10, (.95, .6, .75, .6)[s % 4], D.k(bk), rel=.04), D.t(b, s) + D.hum(.0015) - .010, 1., -.45 + .1 * (s % 2))
    top = {4: "D6", 5: "C6", 6: "Bb5", 7: "A5"}                                 # above: a line that comes down while the bass climbs
    for b, n in top.items():
        for q, g in ((nn(n), 1.), (nn(n) - 12 if b != 4 else nn("Bb4"), .8)): strings(D, "wide", b, 5 if b == 4 and q > 80 else 0, 10.5 if b == 4 and q > 80 else 15.5 if b < 6 else 11.5, [q], g, ("vn_tr", "vn_tr") if q > 70 else ("vn_su", "va_su"), .03, .10)
        D.note("top", b, 0, 15.5, nn(n), 1.)
    for b, st, l, v in ((0, 0, 1.3, .8), (3, 0, 1.3, .9), (3, 3, 1.4, .9), (4, 0, 1.4, 1.), (4, 12, 1.4, .9), (4, 14, .9, .95), (5, 0, 1.4, .95), (5, 12, 1.4, .85), (5, 14, .9, .95), (6, 0, 1.4, 1.), (6, 12, 1.4, .95), (6, 14, .9, 1.), (7, 0, 1.4, 1.), (7, 3, 1.4, 1.), (7, 12, .85, .9), (7, 14, .85, .95), (7, 15, .85, 1.)):
        brass(D, "brass", b, st, l, C("C3 F#3 A3 Eb4" if (b % 4, st) == (3, 3) else CALL[b] if st == 14 and b in CALL else STAB[b]), v); D.add("timp", drum("timp", v, pitch=(0, 2, 3, 5)[b % 4], length=.35) * 10, D.t(b, st), .9 * v)
    brass(D, "brass", 8, 0, 5., C("G2 D3 G3 Bb3 D4 G4 Bb4"), 1., .3); D.add("timp", drum("timp", 1.) * 10, D.t(8), 1.); D.add("solo", play("violin", nn("D5"), .55, 1., 0, .06, None, .05, .006, tilt=False) * 7, D.t(8), .7); D.add("solo", play("violin", nn("Bb5"), .55, 1., 0, .06, None, .05, .006, tilt=False) * 7, D.t(8), .7)
    D.add("rise", riser(D.beat, 900, 8000), D.t(4) - D.beat, 1.)
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.1; D.echo = .75; rhythm(D)
    if only != "db": tune(D); band_(D)
    for b, st, w, k in ((0, 0, "the tune, the gallop and the clock, all at once", 3), (1, 0, "the floor climbs", 2), (2, 0, "climbs again", 2), (3, 0, "top step", 2), (3, 12, "STOP: the clock, and one sweep over four strings", 3), (4, 0, "DROP: whole orchestra", 3), (4, 12, "the devil's trill", 2), (6, 12, "the trill, higher", 2), (7, 0, "the last chase", 2), (7, 12, "four steps up", 2), (8, 0, "last hit", 3)): D.mark(b, st, w, k)
    return D


TONE = tone(-2.5, 2., wide=4.)
PARTS = [("lead", "solo"), ("bass", "sub")]; LEADS = ["solo", "vns", "high", "low", "saw"]
T = dict(kick=-11.3, sub=-17.5, bass=-16., arco=-19.5, snare=-15.2, clap=-20., ghosts=-27, hat=-25, ohat=-22, tamb=-26, clock=-23.5, crash=-25, whip=-25, timp=-22, solo=-16.2, vns=-20, high=-23, low=-21, saw=-24, chops=-27, chase=-24, wide=-24, brass=-20.5, rise=-27)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=230, pump=.45, hold=.012, rel=.06), bass=dict(mono=1, hp=80, eq=[("peak", 120, .9, 3.)], squash=(-24, 4., .004, .08, .4, 4), pump=.35, hold=.012, rel=.06), arco=dict(hp=130, pump=.2, room=.08), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.3, hp=350), ghosts=dict(room=.12), hat=dict(hp=5000, lp=12500, soft=-5), ohat=dict(hp=3500, lp=11500, soft=-6), tamb=dict(hp=3500, soft=-6), clock=dict(hp=1200, soft=-8, room=.06), crash=dict(hp=500, pump=.3), whip=dict(hp=300, room=.25, soft=-6), timp=dict(hp=50, soft=-3, room=.2),
          solo=dict(hp=200, room=.10, plate=.08, eq=[("peak", 2900, 1., -1.5)]), vns=dict(hp=250, room=.12, plate=.08, eq=[("peak", 3000, 1., -2.)]), high=dict(hp=500, plate=.2, eq=[("highshelf", 6000, .7, -2.)]), low=dict(hp=110, room=.1), saw=dict(hp=160, plate=.08, pump=.3, rel=.10), chops=dict(hp=180, room=.15, pump=.15), chase=dict(hp=200, room=.1, pump=.3), wide=dict(hp=350, plate=.25, pump=.4, eq=[("highshelf", 6000, .7, -3.)]), brass=dict(hp=90, room=.18, eq=[("peak", 1500, .9, 2.)]), rise=dict(hp=500))
