"""C - ONE TOOTH SHORT. 126 BPM, G minor with C sharp, a loose swing: a music-hall piano in a house club.
THE TUNE HAS A GAP: it climbs, bites (the C sharp), falls back - and where the last note should be, there is only a knock: tok. The ear puts the missing tooth in by itself, every bar.
In the fourth bar the teeth fall out one after the other, on the tune's own rhythm: seven notes down in semitones and a knock.
THE RHYTHM of the tune is a clave (long steps on 0, 3, 7, 10, 12), so it dances without drums. The bass guitar pops its octaves on the same steps and fills the hole after every kick. Piano, clarinet in its low register and a saw synth carry the tune together."""
from strike import *
NAME, BPM, SW, UP, NB, LUFS, CEIL = "C_ROTTING_FACTORY_GIRLS", 126., .54, 12, 10, -12.3, -2.0; KEY = "G minor (sharp)"
M0 = "0 1.7 G4 .95 | 2 .9 A#4 .85 | 3 2.7 D5 1. | 6 .9 C#5 .88 s | 7 2.7 D5 1. s | 10 1.7 A#4 .95 | 12 1.7 G4 .95"
M1 = "0 1.7 F#4 .95 | 2 .9 A4 .85 | 3 2.7 C5 1. | 6 .9 B4 .88 s | 7 2.7 C5 1. s | 10 1.7 A4 .95 | 12 1.7 F#4 .95"
M2 = "0 1.7 G4 .95 | 2 .9 C5 .85 | 3 2.7 D#5 1. | 6 .9 D5 .88 s | 7 2.7 D#5 1. s | 10 1.7 C5 .95 | 12 1.7 G4 .95"
M3I = "0 1.7 D5 1. | 2 1.7 C#5 .92 | 4 1.7 C5 .96 | 6 1.7 B4 .92 | 8 1.7 A#4 .96 | 10 1.7 A4 .92 | 12 1.7 G#4 1."
M3 = "0 1.7 D5 1. | 2 .9 C#5 .88 | 3 2.7 C5 1. | 6 .9 B4 .88 s | 7 2.7 A#4 1. s | 10 1.7 A4 .95 | 12 1.7 G#4 1."
TUNE = {b: (M0, M1, M2, M3)[b % 4] for b in range(NB)}
LONG = {4: "0 6.8 D5 .95 | 7 8.6 A#4 1. S", 5: "0 6.8 C5 .95 | 7 8.6 F#4 1. S", 6: "0 6.8 C5 .95 | 7 8.6 D#5 1. S", 7: "0 6.8 A4 .95 S | 7 6.8 F#4 1. S"}
CH = {"Gm": ("G1", "G3 A#3 D4", "A#3 D4 G4"), "D7": ("F#1", "F#3 A3 C4", "A3 C4 F#4"), "Cm": ("C2", "G3 C4 D#4", "C4 D#4 G4")}
PLAN = {b: [(0, ("Gm", "D7", "Cm", "D7")[b % 4])] for b in range(-3, NB + 1)}
at = lambda b, st: at_(PLAN, b, st); low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]
_B = {0: "0 1.6 G1 .92 | 2 .8 G2 .85 | 3 .95 G1 1. | 5 .95 G1 .55 | 6 .8 D2 .85 | 7 .95 G1 1. | 9 .95 G1 .6 | 10 1.6 A#1 .95 | 12 1.6 D2 .95 | 15 .9 G1 .9", 1: "0 1.6 F#1 .92 | 2 .8 F#2 .85 | 3 .95 F#1 1. | 5 .95 F#1 .55 | 6 .8 C2 .85 | 7 .95 D2 1. | 9 .95 D2 .6 | 10 1.6 A1 .95 | 12 1.6 D2 .95 | 15 .9 D2 .9",
      2: "0 1.6 D#2 .92 | 2 .8 D#3 .85 | 3 .95 D#2 1. | 5 .95 D#2 .55 | 6 .8 G1 .85 | 7 .95 C2 1. | 9 .95 C2 .6 | 10 1.6 C2 .95 | 12 1.6 G1 .95 | 15 .9 C#2 .9", 3: "0 1.6 D2 .95 | 2 .8 D3 .8 | 3 .95 D2 1. | 5 .95 D2 .55 | 7 .95 D2 1. | 9 .95 D2 .6 | 10 1.6 D2 .95 | 12 1.6 D2 .95 | 15 .9 F#1 .95"}
BASS = {b: _B[b % 4] for b in range(NB)}


def tok(D, b, v=1.):
    """the missing tooth"""
    D.add("tok", S.drum("wood", .99, pitch=-6, idx=0) * 10, D.t(b, 14), v, 0.); D.add("tok", tock(67, .8, 0, .035), D.t(b, 14), v, 0.); D.add("tok", S.drum("cross", .95, pitch=-3) * 10, D.t(b, 14), .8 * v, 0.); D.note("tok", b, 14, 1, 67, v)


def rhythm(D):
    for b in range(NB):
        full = b >= 0; f = b % 4 == 3
        thump(D, b, (0, 4, 8, 12), 1., f1=49, f0=215, hold=.050, dec=.088, length=.31, g=2.0, click=.42, real=.50)
        smack(D, b, (4, 12), 1., 1., .9, crowd=.9, synth=.45)
        hats(D, b, "4252 4252 4252 42.3", "hh_c", "hat", -.3); hats(D, b, "..9. ..9. ..9. ..5.", "hh_o", "ohat", .22, .13)
        hits(D, b, ".1.2 .... .2.1 ....", "sn_g", "ghost", 1.6, .1); hits(D, b, "...3 .... ...4 ....", "conga", "hands", 1., -.34); hits(D, b, "7..6 .... 7... ....", "tumba", "hands", 1., -.2)
        hits(D, b, "..8. ..8. ..8. ....", "tamb", "tamb", 1., .4); tok(D, b)
    for b, v, w in ((0, 1., 1.), (4, 1., 1.), (8, .8, .8)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12); D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b), w)
    for b in (-3, -2, -1):
        heart(D, b, (0, 4, 8) if b == -1 else (0, 4, 8, 12), 1.); tok(D, b, .9 if b > -3 else .7)
        [D.add("snap", S.drum("snap", .95) * 10, D.t(b, st), .9, p) for st in ((4,) if b == -1 else (4, 12)) for p in (-.35, .3)]
        hits(D, b, "4.6. 4.6. 4.6. ....", "egg", "shk", 1., .3)
    L = basslines(D, BASS, gate=.94); subline(D, L, bal=.55, g=1.7, dec=1.6, punch_=5, harm=.32)
    for i, (t, d, m, to, v) in enumerate(L): D.add("bass", funk(m, d, to, v, i, slap=.30 if m >= 50 or m % 12 == 7 and m > 36 else .06), t); D.add("synb", round_bass(m, d, to, v, 300., 1200., .06), t)
    for b, tx in {-3: "0 3.4 G2 1. | 7 2.6 G2 .9 | 10 3.4 A#2 .95", -2: "0 3.4 F#2 1. | 7 2.6 D2 .9 | 10 3.4 A2 .95", -1: "0 3.4 D2 1. | 7 2.6 D2 .9 | 10 2.4 F#2 .95"}.items():
        for i, (t, d, m, v, f) in enumerate(part(D, {b: tx}, "bass")): D.add("pbass", hp(play("upright", m, d, 1., i, .06, tilt=False) * 7 * v, 70), t)
    return D


def tune(D):
    op = part(D, {-3: M0, -2: M1, -1: M3I}, "lead")
    for i, (t, d, m, v, f) in enumerate(op): D.add("piano", tack(m, d, v), t)
    for a, z in ((0, 4), (4, 8), (8, NB)):
        sg = part(D, {b: TUNE[b] for b in range(a, z)}, "lead")
        for i, (t, d, m, v, f) in enumerate(sg): D.add("piano", tack(m, d, v), t); D.add("pluck", pluck(m, min(d, .2), None, v, fc=520., env=3400., dec=.07), t); D.add("pluck", pluck(m - 12, min(d, .2), None, v, fc=420., env=2400., dec=.07), t, .8); D.add("lead", vsec(m, min(d, .24), v, i, "va" if m < 67 else "vn", solo=.2), t - .008)
        reeds(D, "reeds", [(t, d * .98, m - 12, v, f) for t, d, m, v, f in sg], 1., (("cl_sus", "cl_st", 0, 1., -.2), ("cl_sus", "cl_st", 12, .55, .2)), idx=a)
        saws(D, "stack", up8(sg, -12), base=480, env=2200, dec=.12, sub=.4)
    lg = [(t, d, m, v, f) for t, d, m, v, f in part(D, LONG, "song")]
    for bk, g, p in (("vn_sus", 1., -.4), ("va_sus", .9, .4)):
        for y, t in sing(lg, bk, glide=.10, idx=1): D.add("vns", y, t - .012, g, p)
    saws(D, "vns", lg, .35, base=500, env=900, sub=0., vib=.1)
    return D


def hall(D):
    for b in range(NB):
        for st, v, up in ((2, .95, 0), (6, .9, 0), (10, .95, 0)):
            if b % 4 == 3: continue
            q = low(b, st); D.add("chank", gtr_chord(q, .07, v, bool(up), D.k("g"), strum=.006, rel=.02), D.t(b, st) + D.hum(.0015), 1., .45)
        for st, v in ((2, .9), (6, .85), (10, .9)) if b % 4 < 3 else (): D.add("chank2", sum(key("kpno", m - 0, .10, 1., 0, rel=.04)[: int(.14 * SR)] for m in low(b, st)) * v, D.t(b, st), .6, -.4)
    return D


def post(P, D): P["space"] = P["space"] * db(-.8); return P


def song(only=None):
    D = Shop(NAME, BPM, SW, UP, NB); D.t60 = 1.2; D.echo = .75; rhythm(D)
    if only != "db": tune(D); hall(D)
    for b, st, w, k in ((-3, 0, "an old piano behind the bar; a knock where the last note should be", 3), (-1, 0, "the teeth fall out one by one", 2), (-1, 14, "only the knock", 3), (0, 0, "DROP: the whole house", 3), (3, 0, "the teeth fall out one by one", 2), (4, 0, "again, with long strings", 3), (7, 0, "the teeth fall out", 2), (8, 0, "again", 2)): D.mark(b, st, w, k)
    return D


TONE = tone_(1.2, 2.2, -1.0, -1.4, pres=1.6, wide=1.5)
PARTS = [("lead", "piano"), ("song", "vns"), ("bass", "sub")]; LEADS = ["piano", "pluck", "lead", "reeds", "stack"]; TUNES = ["lead"]
INTRO, IBARS = None, 2
RIDES = dict(piano=[(-3, .5), (0, 0.)], tok=[(-3, 0.), (0, 2.)])
T = dict(kick=-5.6, heart=-21.5, sub=-8.2, bass=-14.0, synb=-14.5, pbass=-22., snare=-20.5, clap=-22., ghost=-31, hat=-29, ohat=-20.5, shk=-30, tamb=-26.5, hands=-25.5, crash=-27.5, boom=-22.5, snap=-26., tok=-24.0,
         piano=-16.4, pluck=-18.6, lead=-23.0, reeds=-15.2, stack=-13.6, vns=-23.0, chank=-21.5, chank2=-24.)
FX = dict(kick=dict(mono=1, soft=-1), heart=dict(mono=1), sub=dict(mono=1, lp=400, pump=.7, hold=.03, rel=.07), bass=dict(hp=85, lp=4500, mono=1, pump=.4, hold=.02, rel=.07, soft=-3), synb=dict(hp=90, mono=1, lp=3500, pump=.4, hold=.02, rel=.07), pbass=dict(hp=65, lp=2500, room=.1), snare=dict(soft=-3, room=.25, punch=2), clap=dict(soft=-4, room=.3, hp=370), ghost=dict(hp=200, room=.15), hat=dict(hp=5000, lp=11500, soft=-5), ohat=dict(hp=4000, lp=11000, soft=-6, pump=.4), shk=dict(hp=2500, lp=11000), tamb=dict(hp=3500, lp=11000), hands=dict(hp=90, room=.2, soft=-3, punch=2), crash=dict(hp=350, lp=10500, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.4), snap=dict(hp=500, room=.35, plate=.12), tok=dict(hp=180, lp=6500, room=.3, echo=.22, plate=.1),
          piano=dict(ms=1.5, hp=150, soft=-3, room=.16, plate=.12, echo=.05, pump=.15, eq=[("peak", 1500, .8, 1.5), ("peak", 420, .9, -1.)]), pluck=dict(hp=170, lp=6500, pump=.3, plate=.06), lead=dict(ms=2, hp=170, room=.2, plate=.16, pump=.2, eq=[("peak", 2900, 1., -2.)]), reeds=dict(hp=130, room=.14, plate=.18, pump=.3, hold=.02, rel=.1, sat=1.2), stack=dict(ms=2, hp=130, lp=5000, pump=.5, plate=.05), vns=dict(ms=2, hp=200, lp=8000, room=.2, plate=.28, pump=.35), chank=dict(ms=1, hp=260, lp=7000, soft=-4, room=.1), chank2=dict(hp=220, lp=6000, soft=-4, room=.12))
CHECK = [(0, 4, "drop"), (4, 8, "second round"), (8, 10, "third")]
