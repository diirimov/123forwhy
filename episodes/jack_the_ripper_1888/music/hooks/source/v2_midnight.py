"""V2 - MIDNIGHT IN WHITECHAPEL. 128 BPM, A minor, four-on-the-floor with London swing (the 16ths lean, as in UK garage). Exactly eight bars: it loops without a seam.
THE TUNE  one five-note figure, sung by real women and cut up like a sampler would, E C E F E, that comes back every bar a SEMITONE LOWER while the bass does not move: fog coming down on a street that stays where it is.
          E C E F E | D# B D# E D# | D Bb D Eb D | C# A C# D C#    Am | B7/A | Bb/A | A7 ... and the last C# is the way back up to the first bar.
THE ANSWER a harpsichord: three plucks after every figure. In the second half one long voice sinks through all four bars above it (recorded singers, no voice model).
THE HANDS  a cab horse walks on the cobbles (wood blocks, clip and clop) inside the congas; the bell strikes far away."""
from ripper import *
BPM, SW, LUFS, CEIL, LOOP, UP = 128, .60, -12.5, -2.1, True, 0
NAME = "JACK_THE_RIPPER_V2_MIDNIGHT_IN_WHITECHAPEL"; LENGTH = 15.
FIG = "0 2.6 {0} 1. | 3 2.5 {1} .85 | 6 .9 {0} .9 | 7 2.6 {2} 1. | 10 3. {0} .9"
STEPS = (("E5", "C5", "F5"), ("D#5", "B4", "E5"), ("D5", "Bb4", "Eb5"), ("C#5", "A4", "D5")) * 2
TUNE = {b: FIG.format(*s) for b, s in enumerate(STEPS)}
ANS = ("A4 C5 A5", "B4 D#5 A5", "Bb4 D5 Bb5", "C#5 E5 G5", "A4 C5 A5", "B4 D#5 A5", "Bb4 D5 Bb5", "E5 G5 Bb5")
TUNE[7] = "0 2.6 C#5 1. | 3 2.5 A4 .85 | 6 .9 C#5 .9 | 7 2.6 D5 1. | 10 1.8 C#5 .9 | 12 .9 E5 .9 | 13 .9 G5 .95 | 14 1.6 Bb5 1."          # the way back up
LONG = {4: "0 15.6 A5 1.", 5: "0 15.6 F#5 1. g", 6: "0 15.6 F5 1. g", 7: "0 13.4 E5 1. g"}
PAD = ("C4 E4 A4", "B3 D#4 F#4 A4", "Bb3 D4 F4 Bb4", "Bb3 C#4 E4 G4") * 2
WAY = ("C2", "B1", "Bb1", "G1") * 2
FULL = (4, 5, 6, 7)


def rhythm(D):
    for b in range(8):
        full = b in FULL; stop = {7: 14}.get(b, 16); thin = 12 if b == 3 else stop; c = lambda p: "".join(q if i < stop else "." for i, q in enumerate(p.replace(" ", "")))
        kick4(D, b, [s for s in (0, 4, 8, 12) if s < stop], 1., 54, .05, .10, .25, .36)
        for s in (4, 12):
            if s < stop: t = D.t(b, s); D.add("clap", clap(1., b * 2 + s, (0., .009, .017), .085, 900, 8200, 1150), t, .8); [D.add("clap", drum("clap_g", .9) * 10, t + .002 + D.hum(.003), .5, q) for q in (-.5, .5)]; D.add("clap", drum("snap", .9) * 10, t, .7, .2); D.add("snare", drum("cross", .95) * 10, t, 1., -.1); D.note("snare", b, s, 1, 38, 1.)
        ct = lambda p: "".join(q if i < thin else "." for i, q in enumerate(p.replace(" ", "")))
        put(D, "hat", "hh_c", b, ct("..52 ..53 ..52 ..54" if not full else "4.63 4264 4.63 4265"), 1., -.2)
        for i, v in steps(ct("..8. ..8. ..8. ..8.")): D.add("ohat", hat(v, .075 if full else .05, i + b, .97, 6500, .02, .6), D.t(b, i), 1., .12)
        put(D, "shk", "egg", b, ct("6385 6385 6385 6385"), 1., .4)
        hoof(D, b, ct("..c. .l.. c..l ..c." if b % 2 == 0 else "..c. .l.c ..l. c.l."), 1.)                                    # clip, clop
        put(D, "conga", "conga_m", b, c("5..4 ..3. 5..4 ...."), 1., -.35); put(D, "conga", "conga", b, c(".... .... .... ..8." if b % 2 == 0 else "...6 .... .... ..87"), 1., -.3); put(D, "conga", "tumba", b, c(".... ..7. .... ....") if b % 2 == 0 else c(".... .... ..7. ...."), 1., -.15)
        put(D, "bongo", "bongo_h", b, c(".3.3 .5.3 .3.5 .3.."), 1., .5); put(D, "bongo", "bongo_l", b, c(".... .... .... ...6"), 1., .45)
    for b, v in ((0, .7), (4, 1.)): D.add("crash", drum("crash", v) * 10, D.t(b), 1., .15)
    for b in range(8):                                                        # bass: a pedal that bounces, and one note per bar that leads down
        w = WAY[b]; S_ = []; L = [(0, 1.7, "A1", .85, None), (3, .8, "A1", .75, None), (6, 1.7, "A1", 1., "E1"), (8, 1.2, "A1", .7, None), (10, 1.7, "A1", 1., None), (13, .8, "G1", .75, None), (14, 1.7, w, .95, None)]
        if b in FULL: L = [(0, 1.7, "A1", .85, None), (2, .7, "A1", .7, None), (3, .8, "A1", .8, None), (6, .9, "A1", .9, "E1"), (7, 1.7, "A2", .8, "A1"), (10, 1.7, "A1", 1., None), (13, .8, "G1", .8, None), (14, 1.7, w, .95, None)]
        if b == 3: L = L[:5] + [(12, 3.4, "E2", .9, "A1")]
        if b == 7: L = L[:-2] + [(12, .8, "A1", .8, None), (13, .8, "A1", .8, None), (14, 1.6, "G1", .95, None)]
        if b % 4 == 1: L = [(a_, l_, "F#1" if n_ == "G1" else n_, v_, f_) for a_, l_, n_, v_, f_ in L]
        for st, l, n, v, f in L:
            m = nn(n); d = D.d(b, st, l); t = D.t(b, st); fr = nn(f) if f else None; S_.append((t, d, m, v, fr)); D.add("bass", growl(m, d, 190, 900 if not full_(b) else 1250, .13, .42, 1.7, v, .5, .05, .18, fr, .055), t); D.note("bass", b, st, l, m, v)
        sub_in_phase(D, S_, bal=.6, dec=.6, harm=.5)
    return D


full_ = lambda b: b in FULL


def sing(bank, m, d, start=.30, att=.012, rel=.09, frm=None, glide=.09, idx=0, zone=0., bend=None): return play(bank, m, d, 1., idx, rel, bend, start, att, zone=zone, frm=frm, glide=glide, tilt=False) * 7


def tune(D):
    """the women ARE the hook: the figure is cut out of real sung vowels like a sampler would, dry and close, one syllable per note"""
    L = lines(D, TUNE)
    for i, (t, d, m, v, fl) in enumerate(L):
        d = max(min(d, .30), .10); k = (i % 5) if i < 40 else 9; f = m + 1.6 if k == 3 else (m - 1. if k == 0 else None)                     # the fourth syllable falls into its note, the first climbs into it
        for bk, g, p, z in (("sop_ah", 1., -.22, 0), ("sop_ah", .85, .25, 2), ("alt_ah", .9, 0., -2)): D.add("vox", sing(bk, m, d, .30 + .04 * (i % 3), .006, .05, f, .05, i, z), t + D.hum(.002), g * v, p)
        D.add("vox", sing("alt_ah", m - 12, d, .34, .006, .05, f and f - 12, .05, i), t, .55 * v, 0.)
    for y, t in saws([(t, min(d, .16), m - 12, v, fl) for t, d, m, v, fl in L], 1700, port=.01, voices=3, det=.09, vib=0., rel=.06, env=2.2, res=.25, seed=5): D.add("pluck", y, t, 1.)
    return D


def harpsichord(D):
    """three plucks after every figure, and a chord under its two strong notes"""
    for b in range(8):
        for i, (st, l, m) in enumerate(zip((11, 13, 14) if b not in (3, 7) else (12, 13, 14), (.9, .9, 1.9), C(ANS[b]))):
            for bk, q, g, p in (("harpsi", m, 1., -.3), ("harpsi_i", m + .06, .8, .35), ("harpsi", m - 12, .7, 0.)): D.add("harpsi", key(bk, q, max(D.d(b, st, l), .14), 1., 0, rel=.08), D.t(b, st) + D.hum(.0015), g, p)
            D.note("harpsi", b, st, l, m, 1.)
        if b in FULL:                                                         # in the second half it also strikes the tune with the voices
            for q, (st, l, m, v, fl) in enumerate(line(TUNE[b])[:5]): D.add("harpsi", key("harpsi", m, max(min(D.d(b, st, l), .3), .12), 1., 0, rel=.07), D.t(b, st) + D.hum(.0015), .55 * v, -.15); D.add("harpsi", key("harpsi_i", m + .06, max(min(D.d(b, st, l), .3), .12), 1., 0, rel=.07), D.t(b, st) + D.hum(.0015), .45 * v, .25)
        for st in (0, 7) if b not in FULL else (0, 7, 10):
            for i, m in enumerate(C(PAD[b])): D.add("hstab", key(("harpsi", "harpsi_i")[i % 2], m, .11, 1., 0, rel=.05), D.t(b, st) + .003 * i, .6, (-.5, .5, -.2, .2)[i % 4])


def voices(D):
    sg = lines(D, LONG, log="long")
    for i, (t, d, m, v, fl) in enumerate(sg):
        fr = sg[i - 1][2] if i else m - 2; gl = .16 if i < 4 else .22
        for bk, g, p, z in (("sop_oo", 1., -.35, 0), ("sop_ah", .55, .35, 0), ("sop_mm", .7, .1, -1)): D.add("long", sing(bk, m, d, .15 if i else .05, .05, .16, fr if abs(fr - m) < 7 else m - 3, gl, i, z), t - .02, g, p)
    y = sum(sing("sop_ah", m, 1.3, .2, .05, .1) for m in C("C#5 E5 G5")); r = rev(verb(y, 1.6, 0, .9, 9), D.beat * 1.0, .25); D.add("rev", r, D.t(4) - len(r) / SR)
    r = rev(verb(sum(sing("sop_ah", m, 1.3, .2, .05, .1) for m in C("C#5 E5 G5")), 1.6, 0, .9, 9), D.beat * .6, .15); D.add("rev", r, D.N / SR - len(r) / SR)
    return D


def rest(D):
    for b in range(8):
        for q in C(PAD[b]): strings(D, "pad", b, 0, 15.8 if b != 7 else 13.5, [q], 1., ("vn_su", "va_su"), .05, .10)
        if b in FULL:                                                         # offbeat stabs
            for s in (2, 6, 10): [D.add("stab", y, D.t(b, s), 1.) for y in [sum(saws([(0, .10, m, 1., [])], 1200, voices=3, det=.10, env=2.5, res=.2, seed=m)[0][0] for m in C(PAD[b]))]]
        else: chops(D, "stab2", b, (6,), C(PAD[b]), 1., .10)
    for b in (0, 2, 4, 6):                                                    # the bell, far away: a tube struck once, an octave under itself
        D.add("bell", play("tbell", 57, 3.2, 1., 0, .4, zone=5, tilt=False) * 7, D.t(b), 1. if b % 4 == 0 else .6, -.2 if b % 4 == 0 else .3)
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.8; D.echo = .75; rhythm(D)
    if only != "db": tune(D); harpsichord(D); voices(D); rest(D)
    for b, st, w, k in ((0, 0, "voices, harpsichord and the whole groove at once; the bell", 3), (0, 11, "the breaths answer", 2), (1, 0, "a semitone lower", 2), (2, 0, "lower", 2), (3, 0, "lowest", 2), (3, 12, "the hats stop for one beat, the bass slides up, the voices breathe in", 3), (4, 0, "FULL: the long voice, stabs, rolling bass; the bell", 3), (7, 12, "voices and harpsichord run up together", 2), (7, 14, "half a beat of air, then it loops", 3)): D.mark(b, st, w, k)
    return D


TONE = tone(-2.)
PARTS = [("lead", "vox"), ("harpsi", "harpsi"), ("long", "long"), ("bass", "sub")]; LEADS = ["vox", "pluck", "long"]
T = dict(kick=-12.6, sub=-16.8, bass=-17, clap=-17.8, snare=-21, hat=-24.5, ohat=-21.5, shk=-28, hoof=-23.5, conga=-25, bongo=-27, crash=-27, harpsi=-22, hstab=-25, pluck=-22, vox=-17, long=-21.5, rev=-24, pad=-25.5, stab=-24, stab2=-26, bell=-24)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=230, pump=.5, hold=.015, rel=.08), bass=dict(mono=1, hp=80, eq=[("peak", 120, .9, 3.)], squash=(-24, 4., .004, .08, .4, 4), pump=.4, hold=.015, rel=.08), clap=dict(soft=-4, room=.3, hp=350), snare=dict(soft=-6, room=.2, hp=300), hat=dict(hp=5000, lp=12500, soft=-5), ohat=dict(hp=4000, lp=12000, soft=-6), shk=dict(hp=3500, lp=11000), hoof=dict(hp=300, soft=-6, room=.25), conga=dict(hp=130, soft=-4, room=.15), bongo=dict(hp=250, soft=-5, room=.12), crash=dict(hp=500, pump=.3),
          harpsi=dict(hp=180, room=.12, plate=.14, echo=.10, soft=-6, eq=[("peak", 3500, 1., -1.5)]), hstab=dict(hp=250, room=.15, plate=.1, soft=-6), pluck=dict(hp=200, echo=.12, plate=.08, pump=.25), vox=dict(hp=220, plate=.12, echo=.10, room=.08, soft=-6, pump=.15, eq=[("highshelf", 2500, .7, 4.), ("peak", 1100, 1., 2.)]), long=dict(hp=300, plate=.45, echo=.12, pump=.35, rel=.14, eq=[("highshelf", 3000, .7, 3.)]), rev=dict(hp=300, plate=.2), pad=dict(hp=250, lp=6000, plate=.2, pump=.6, rel=.2), stab=dict(hp=220, plate=.15, echo=.10, pump=.2), stab2=dict(hp=250, room=.2, echo=.15), bell=dict(hp=120, plate=.5, lp=6000))
