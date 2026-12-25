"""A - STRIKE ANYWHERE (that is what matches with white phosphorus were called). 136 BPM, E minor with F natural and D sharp, straight.
THE TUNE STRIKES TWICE AND CATCHES FIRE: two short notes, one long one that slides (x x X- x x X-). Four bars: up and down, further down (and home a sixteenth early), high, and a question. The clap falls on the long notes.
THE FLOOR: as in the reference, drum and bass take turns - the kick has the beat, the bass has the hole after it - with a popped octave on beat 2 so that it stays a club and not a polka.
THE CLOCK: two wooden notes, tick - tock, on every eighth. In the reference the violin was alone with the narrator; here too, with the clock and a kick behind the wall."""
from strike import *
NAME, BPM, SW, UP, NB, LUFS, CEIL = "A_ROTTING_FACTORY_GIRLS", 136., .5, 14, 10, -12.3, -2.0; KEY = "E minor (sharp)"
T0 = "0 1.7 B4 .92 | 2 1.7 B4 .92 | 4 3.8 C5 1. S | 8 1.7 A4 .92 | 10 1.8 A4 .92 | 12 3.7 G4 1. s"
T1 = "0 1.7 A4 .92 | 2 1.7 A4 .92 | 4 3.8 B4 1. S | 8 1.7 G4 .92 | 10 .95 F4 .92 | 11 4.6 E4 1. s"
T2 = "0 1.7 C5 .94 | 2 1.7 C5 .94 | 4 3.8 E5 1. S | 8 1.7 D5 .92 | 10 1.8 C5 .92 | 12 3.7 A4 1. s"
T3 = "0 1.7 B4 .94 | 2 1.8 C5 .92 | 4 3.8 D#5 1. S | 8 1.7 C5 .92 | 10 1.8 D#5 .94 | 12 1.6 F#5 1. s"
T7 = "0 1.7 B4 .94 | 2 1.8 C5 .92 | 4 3.8 D#5 1. S | 8 1.7 F#5 .94 | 10 1.8 D#5 .94 | 12 3.7 E5 1. s"
TUNE = {b: (T0, T1, T2, T3, T0, T1, T2, T7)[b % 8] for b in range(NB)}
RUN = "0 .95 B4 .9 | 1 .95 C5 .92 | 2 .95 D#5 .95 | 3 1.1 F#5 1."
ANSW = {4: "4 3.6 E4 .9 | 8 7.6 G4 1. s", 5: "4 6.6 D4 .9 | 11 4.6 G4 1. s", 6: "4 3.6 A4 .9 | 8 7.6 E4 1. s", 7: "4 3.6 F#4 .95 | 8 3.6 A4 1. s | 12 3.6 G4 1. s"}
CH = {"Em": ("E2", "G3 B3 E4", "E4 G4 B4"), "Am": ("A1", "A3 C4 E4", "E4 A4 C5"), "B7": ("B1", "A3 C4 D#4", "D#4 F#4 A4"), "C": ("C2", "G3 C4 E4", "E4 G4 C5"), "F": ("F2", "A3 C4 F4", "F4 A4 C5")}
PLAN = {b: [(0, ("Em", "Em", "Am", "B7")[b % 4])] for b in range(-4, NB + 1)}
for b in range(0, NB, 4): PLAN[b] = [(0, "Em"), (4, "C"), (8, "Em")]
for b in range(1, NB, 4): PLAN[b] = [(0, "Em"), (9, "F"), (11, "Em")]
PLAN[7] = [(0, "B7"), (12, "Em")]
at = lambda b, st: at_(PLAN, b, st); low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]
_B = {0: "2 1.8 E2 1. | 6 .95 E2 .95 | 7 .95 E3 .8 | 10 1.8 E2 1. | 14 1.8 G2 .95", 1: "2 1.8 E2 1. | 6 .95 E2 .95 | 7 .95 E3 .8 | 10 .95 F2 1. | 11 .95 E2 .85 | 14 1.8 E2 1.", 2: "2 1.8 A1 1. | 6 .95 A1 .95 | 7 .95 A2 .8 | 10 1.8 A1 1. | 13 .9 B1 .85 | 14 1.8 C2 1.", 3: "2 1.8 B1 1. | 6 1.8 F#2 .95 | 10 1.6 B1 1."}
BASS = {b: _B[b % 4] for b in range(NB)}; BASS[7] = "2 1.8 B1 1. | 6 1.8 F#2 .95 | 10 1.8 B1 1. | 13 .9 D#2 .9 | 14 1.8 E2 1."


def rhythm(D):
    for b in range(NB):
        stop = b == 3; f = b % 4 == 3 and not stop; Z = lambda p: p.replace(" ", "")[:12] + "...." if stop else p
        thump(D, b, (0, 4, 8) if stop else (0, 4, 8, 12), 1., f1=49, f0=225, hold=.055, dec=.092, length=.33, g=2.3, click=.48, real=.44)
        smack(D, b, (4, 12), 1., .7, 1., crowd=.8, synth=.7)
        hats(D, b, Z("4252 4252 4252 4253"), "hh_c", "hat", -.3); hats(D, b, Z("..9. ..9. ..9. ..9."), "hh_o", "ohat", .22, .12)
        hits(D, b, Z("..6. ..6. ..6. ..65"), "tamb2", "tamb", 1., .46)
        for i in range(0, 12 if stop else 16, 2): D.add("clock", tock(88 if i % 4 == 0 else 83, .9, i), D.t(b, i), 1., -.25 if i % 4 == 0 else .25)
        for i, v in ((3, .7), (7, .55), (11, .75), (15, .9)): not (stop and i > 11) and D.add("box", rattle(v, D.k("box")), D.t(b, i) - .012, 1., .3)
        hits(D, b, Z("...4 .... ...5 ..4."), "conga", "hands", 1., -.34)
        if f: [D.add("skin", S.drum("tom_h" if i < 14 else "tom_l", v) * 10, D.t(b, i), v, -.25 + .12 * (i - 12)) for i, v in ((13, .7), (14, .85), (15, 1.))]
    for b, v, w in ((0, 1., 1.), (4, 1., 1.), (8, .8, .8)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12); D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b), w)
    # the opening: a clock, a matchbox, a kick behind the wall. bar -4 starts at step 8
    for i in range(0, 50, 2): b, s = -4 + (8 + i) // 16, (8 + i) % 16; D.add("clock", tock(88 if i % 4 == 0 else 83, .9, i), D.t(b, s), 1.25, -.25 if i % 4 == 0 else .25)
    for i in range(0, 48, 4): heart(D, -4 + (8 + i) // 16, [(8 + i) % 16], .85 if i % 8 else 1.)
    for i in range(6, 48, 8): D.add("box", rattle(.9, D.k("box")), D.t(-4 + (8 + i) // 16, (8 + i) % 16) - .012, 1.1, .3); D.add("snap", S.drum("snap", .9) * 10, D.t(-4 + (6 + i) // 16, (6 + i) % 16), .9, -.2)
    D.add("match", ignite(.8, 1, .05, .8), 0., 1., .1); D.add("match", ignite(1., 2, .18, .5), D.t(-1, 12) - .0, 1.2, -.05); D.add("match", ignite(1., 3, .20, .5), D.t(3, 12), 2.0, .05); D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(0), .3)
    L = basslines(D, BASS, gate=.95); subline(D, L, bal=.6, g=1.8, dec=1.2, punch_=5, harm=.34)
    for i, (t, d, m, to, v) in enumerate(L): D.add("bass", upbass(m, d, v, i), t); D.add("synb", oak(m, d, to, v, g=1.9, knock=.6), t)
    return D


def tune(D):
    # alone with the narrator: one violin, sliding
    op = part(D, {-4: T0, -3: T1, -2: T2}, "lead", 8); soloist(D, "solo", [(t, d * 1.02, m, v, f) for t, d, m, v, f in op], 1., -.05, .3); rn = part(D, {-1: RUN}, "lead", 8); soloist(D, "solo", rn, 1.1, -.05, .3, 2)
    for i, (t, d, m, v, f) in enumerate(rn): D.add("lead", vsec(m, d, v, i, solo=.6), t - .008, .8)
    for k in range(3): [D.add("drone", play("vc_sus", m, 3.6 * D.beat + .1, 1., k, .12, None, .2, .08, tilt=False) * 7 * (.9 if m < 45 else .7), D.t(-4 + k, 8) + .0, 1., p) for m, p in ((40, -.3), (47, .3), (52, .1))]
    # the drop: the whole street has the tune
    for a, z in ((0, 4), (4, 8), (8, NB)):
        sg = part(D, {b: TUNE[b] for b in range(a, z)}, "lead"); lg = [(t, d * 1.02, m, v, f) for t, d, m, v, f in sg]
        soloist(D, "solo", lg, 1., -.05, .5, a); squeeze(D, "reed", [(t, d * .96, m, v, f) for t, d, m, v, f in sg]); saws(D, "stack", sg, base=700, env=3200, dec=.13); saws(D, "stack", up8(sg, -12), .8, base=600, env=2600, sub=0.)
        for i, (t, d, m, v, f) in enumerate(sg): D.add("lead", vsec(m, d * .9, v, i, "va" if m < 66 else "vn", solo=.4), t - .010, 1.); D.add("lead", chug([m - 12], .2, v, i), t - .008, .8)
    an = part(D, ANSW, "answer")
    for bk, g, p in (("vc_sus", 1., .25), ("va_sus", .9, -.35)):
        for y, t in sing(an, bk, glide=.10, idx=1, bite="kc_st" if bk == "vc_sus" else None): D.add("celli", y, t - .012, g, p)
    return D


def yard(D):
    for b in range(NB):
        for st in (2, 6, 10, 14):                                                 # the squeezebox pants on the offbeat
            if b == 3 and st > 11: continue
            q = low(b, st); [D.add("chank", key("harm", m, .13, 1., 0, rel=.03, start=.015), D.t(b, st), .6, (-.45, .45, .1)[i]) for i, m in enumerate(q)]; D.add("chank", pizz(q[0], .18, .9, D.k("pz"), solo=0.) + pizz(q[2], .18, .9, D.k("pz"), solo=0.), D.t(b, st) - .004, .8)
        P_ = [low(b, i)[2 if i % 4 == 0 else 1] for i in range(0, 16, 2)]                                       # a pendulum in eighths under everything
        for i in range(0, 12 if b == 3 else 16, 2): D.add("pend", pluck(P_[i // 2] + 0, .10, None, .9, fc=420., env=1700., dec=.05), D.t(b, i), 1., .35 * (-1) ** (i // 2))
    return D


def song(only=None):
    D = Shop(NAME, BPM, SW, UP, NB); D.t60 = 1.5; D.echo = .75; rhythm(D)
    if only != "db": tune(D); yard(D)
    for b, st, w, k in ((-4, 8, "a match is struck; one violin, a clock, a kick behind the wall", 3), (-3, 8, "further down, the F natural", 1), (-2, 8, "up", 1), (-1, 8, "four quick steps up", 2), (-1, 12, "one beat: only a match", 3), (0, 0, "DROP: the whole street has the tune", 3), (2, 0, "the tune climbs", 2), (3, 14, "half a beat: only a match", 3), (4, 0, "back in, the cellos answer", 3), (8, 0, "the tune again", 2)): D.mark(b, st, w, k)
    return D


TONE = tone_(-2.0, 2.2, -1.0, -1.2, pres=1.0, wide=1.5)
PARTS = [("lead", "solo"), ("bass", "sub")]; LEADS = ["solo", "reed", "stack", "lead"]; TUNES = ["lead"]
INTRO, IBARS = None, 2
RIDES = dict(solo=[(-4, -2.), (0, 0.)], clock=[(-4, .5), (0, -2.)], match=[(-4, -2.), (-1, 0.)], drone=[(-4, -1.)])
T = dict(kick=-7.0, heart=-22., sub=-9.3, bass=-14.6, synb=-16.0, snare=-24, clap=-21.3, hat=-30, ohat=-24.8, tamb=-29, clock=-27., box=-29, hands=-28, skin=-24, crash=-27.5, boom=-22.5, match=-25., snap=-27., drone=-27.,
         solo=-13.6, reed=-15.2, stack=-14.0, lead=-19.0, celli=-22.5, chank=-23.5, pend=-28.5)
FX = dict(kick=dict(mono=1, soft=-1), heart=dict(mono=1), sub=dict(mono=1, lp=400, pump=.75, hold=.03, rel=.07), bass=dict(hp=90, lp=3200, mono=1, pump=.4, hold=.02, rel=.07, soft=-3), synb=dict(hp=80, mono=1, lp=2600, pump=.4, hold=.02, rel=.07), snare=dict(soft=-3, room=.25, punch=2), clap=dict(soft=-4, room=.3, hp=370), hat=dict(hp=5000, lp=11500, soft=-5), ohat=dict(hp=4000, lp=11000, soft=-6, pump=.4), tamb=dict(hp=3500, lp=11000), clock=dict(hp=400, lp=7000, plate=.12, room=.15), box=dict(hp=700, lp=7500, room=.2), hands=dict(hp=90, room=.2, soft=-3, punch=2), skin=dict(hp=62, room=.25, pump=.2), crash=dict(hp=350, lp=10500, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.4), match=dict(hp=60, lp=8000, room=.25, plate=.2), snap=dict(hp=500, room=.35, plate=.12), drone=dict(hp=70, room=.15, plate=.2, lp=2500),
          solo=dict(hp=190, room=.14, plate=.16, echo=.05, pump=.2, hold=.02, rel=.09, eq=[("peak", 2900, 1., -2.5), ("peak", 900, .8, 1.)]), reed=dict(hp=130, room=.10, plate=.08, pump=.35, hold=.02, rel=.10, sat=1.3, eq=[("peak", 3200, 1., -2.)]), stack=dict(ms=2, hp=150, lp=6500, pump=.5, plate=.08), lead=dict(ms=2, hp=170, room=.12, plate=.10, pump=.25, eq=[("peak", 2900, 1., -2.)]), celli=dict(hp=120, room=.2, plate=.2, pump=.3), chank=dict(ms=2, hp=210, lp=7000, soft=-4, room=.12), pend=dict(hp=180, lp=5000, echo=.08))
CHECK = [(0, 4, "drop"), (4, 8, "second round"), (8, 10, "third")]
