"""C - SEVEN HUNDRED WINTERS. 136.12 BPM (38 bars = 67.000 s), F minor, straight 16ths, gothic disco.
THE TUNE IS A LONG GOODBYE: one held note, a quick turn, and a fall of a fifth that hangs in the air (5 + 1 + 2 + 3 + 5 steps). Every winter it begins one note lower:  A flat ... G ... F ...
and in the fourth bar, instead of sinking on, it lifts off like a great bird and comes down where it started. One bar is one winter; the chords go down with it (F minor, E flat, D flat, C).
THE VOICE: clarinet, bassoon and bass recorder in unison, low and hollow. The strings answer in the holes; after the drop a cello walks an octave below the winds.
THE FLOOR: a cold sequencer in 16ths, a fingered electric bass that jumps octaves and pushes the beat, open hats, congas, a big kick."""
from flock import *
from flock import _s
NAME, BPM, SW, NB, LUFS, CEIL = "C_SEVEN_HUNDRED_WINTERS", tempo(38), .515, 16, -12.0, -2.0; LENGTH = NB * 240 / BPM; KEY = "F minor (harmonic)"
TUNE = {0: "0 4.8 Ab4 1. | 5 .95 G4 .85 | 6 1.9 F4 .9 | 8 2.8 G4 .95 | 11 4.6 C4 1.", 1: "0 4.8 G4 1. | 5 .95 F4 .85 | 6 1.9 Eb4 .9 | 8 2.8 F4 .95 | 11 4.6 Bb3 1.", 2: "0 4.8 F4 1. | 5 .95 Eb4 .85 | 6 1.9 Db4 .9 | 8 2.8 Eb4 .95 | 11 2.8 Ab3 1. | 14 1.9 C4 .9",
        3: "0 2.8 E4 1. | 3 2.8 G4 .92 | 6 1.9 Bb4 .92 | 8 4.8 Db5 1. | 13 .95 C5 .9 | 14 1.9 Bb4 .95",
        6: "0 4.8 F4 1. | 5 .95 Eb4 .85 | 6 1.9 Db4 .9 | 8 1.9 Eb4 .95 | 10 1.9 F4 .9 | 12 1.9 Ab4 .95 | 14 1.9 F4 .9", 7: "0 2.8 E4 1. | 3 2.8 G4 .92 | 6 1.9 Bb4 .92 | 8 2.8 Db5 1. | 11 .95 C5 .95 | 12 .95 Bb4 .9 | 13 .95 Ab4 .9 | 14 1.9 G4 .95"}
WAY = {0: 0, 1: 1, 2: 2, 3: 3, 4: 0, 5: 1, 6: 6, 7: 7, 12: 0, 13: 1, 14: 2, 15: 3}
# the strings answer while the winds hold their last note
ANSW = {0: "12 .9 F4 .8 | 13 .9 G4 .85 | 14 .9 Ab4 .9 | 15 .9 Bb4 .95", 1: "12 .9 Eb4 .8 | 13 .9 F4 .85 | 14 .9 G4 .9 | 15 .9 Ab4 .95", 4: "2 .9 C5 .8 | 3 .9 Db5 .85 | 4 .9 C5 .8 | 12 .9 F4 .8 | 13 .9 G4 .85 | 14 .9 Ab4 .9 | 15 .9 Bb4 .95", 5: "2 .9 Bb4 .8 | 3 .9 C5 .85 | 4 .9 Bb4 .8 | 12 .9 Eb4 .8 | 13 .9 F4 .85 | 14 .9 G4 .9 | 15 .9 Ab4 .95", 6: "2 .9 Ab4 .8 | 3 .9 Bb4 .85 | 4 .9 Ab4 .8"}
ANSW |= {12: ANSW[4], 13: ANSW[5], 14: ANSW[6]}
# second idea (bars 9-12): the strings hold a line that sinks a step a bar, the winds knock in the rhythm of the bass
LONG = {8: "0 7.8 C5 1. | 8 5.8 Db5 .95 | 14 1.9 C5 .9", 9: "0 7.8 Bb4 1. | 8 5.8 C5 .95 | 14 1.9 Bb4 .9", 10: "0 7.8 Ab4 1. | 8 5.8 Bb4 .95 | 14 1.9 Ab4 .9", 11: "0 2.8 G4 1. | 3 2.8 Bb4 .95 | 6 1.9 Db5 .95 | 8 7.4 E5 1."}
REPLY = {8: "2 .9 F4 .85 | 3 1.8 Ab4 1. | 6 1.8 C4 .95 | 10 .9 F4 .85 | 11 1.8 G4 1. | 14 .95 F4 .9", 9: "2 .9 Eb4 .85 | 3 1.8 G4 1. | 6 1.8 Bb3 .95 | 10 .9 Eb4 .85 | 11 1.8 F4 1. | 14 .95 Eb4 .9", 10: "2 .9 Db4 .85 | 3 1.8 F4 1. | 6 1.8 Ab3 .95 | 10 .9 Db4 .85 | 11 1.8 Eb4 1. | 14 .95 Db4 .9", 11: "0 2.8 E4 1. | 3 2.8 G4 .92 | 6 1.9 Bb4 .92 | 8 2.8 Db5 1. | 11 .95 C5 .95 | 12 .95 Bb4 .9 | 13 .95 Ab4 .9 | 14 1.9 G4 .95"}
CH = {"Fm": ("F1", "F2 C3 F3", "F4 Ab4 C5"), "Eb": ("Eb2", "Eb3 Bb3 Eb4", "Eb4 G4 Bb4"), "Db": ("Db2", "Db3 Ab3 Db4", "F4 Ab4 Db5"), "C": ("C2", "C3 G3 C4", "E4 G4 Bb4")}
PLAN = {b: [(0, ("Fm", "Eb", "Db", "C")[b % 4])] for b in range(NB + 1)}
at = lambda b, st: at_(PLAN, b, st); low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]
def octs(r, o, f, fo, p, last): return f"0 1.5 {r} 1. | 2 .9 {o} .88 | 3 1.7 {r} 1. | 6 1.5 {o} .95 | 8 .9 {r} .9 | 9 .9 {f} .92 | 10 .9 {fo} .88 | 11 1.7 {f} 1. | 14 .9 {p} .98 | 15 .9 {last} .92"
_B = {0: octs("F1", "F2", "C2", "C3", "Eb2", "E2"), 1: octs("Eb2", "Eb3", "Bb1", "Bb2", "Db2", "D2"), 2: octs("Db2", "Db3", "Ab1", "Ab2", "Bb1", "B1"), 3: octs("C2", "C3", "G1", "G2", "Bb1", "E2")}
BASS = {b: _B[b % 4] for b in range(NB)}; BASS[7] = "0 1.5 C2 1. | 2 .9 C3 .88 | 3 1.7 C2 1. | 6 1.5 C3 .95 | 8 1.7 G1 1. | 10 .9 G2 .88 | 11 .9 C2 .95 | 12 .9 Db2 .92 | 13 .9 D2 .94 | 14 1.8 E2 1."
ALL = range(NB)
HOLLOW = (("rec_b", 0, 1., -.12), ("clar", 0, .85, .18), ("bsn", 0, .45, -.02))          # the recorder leads: hollow, not a saxophone


def rhythm(D):
    for b in ALL:
        full = b >= 4; f = b % 4 == 3
        thump(D, b, (0, 4, 8, 12), 1., f1=46, f0=225, hold=.056, dec=.094, length=.34, g=2.3, click=.46, real=.42)
        smack(D, b, (4, 12), 1., .7, 1., crowd=.8, synth=.7)
        hats(D, b, "5353 5353 5353 5354", "hh_c", "hat", -.3); hats(D, b, "..9. ..9. ..9. ..9.", "hh_o", "ohat", .22, .12)
        if full: hits(D, b, "..6. ..6. ..6. ..65", "tamb2", "tamb", 1., .46)
        hits(D, b, "5343 5343 5343 5343", "shaker_s", "shk", 1., .3)
        hits(D, b, "...5 .64. ...5 .64.", "conga", "hands", 1., -.34); hits(D, b, "..6. ...6 ..6. ....", "tumba", "hands", 1., -.2)
        if f and b != 11:                                                         # the wings: skins answer the lift
            for i, v in ((10, .6), (11, .7), (13, .8), (14, .9), (15, 1.)): D.add("skin", S.drum("tom_h" if i < 13 else "tom_l", v) * 10, D.t(b, i), v, -.3 + .1 * (i - 10)); i > 12 and D.add("skin", S.drum("frame", v) * 10, D.t(b, i), v, .2)
    for b, v, w in ((0, .5, .6), (4, 1., 1.), (8, .7, .7), (12, .9, .9)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12); D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b), w)
    D.add("rise", rise(D.beat * 2, 4), D.t(4) - D.beat * 2, .8)
    L = basslines(D, BASS, gate=.92); subline(D, L, bal=.55, g=1.8, dec=1.0, punch_=5, harm=.32)
    for i, (t, d, m, to, v) in enumerate(L): D.add("ebass", funk(m, d, to, v, i, slap=.18 if round((t / (D.beat / 4))) % 16 in (2, 6, 10) else 0.), t)
    # the sequencer: cold 16ths around the chord, its filter opens towards the end of every four bars
    for b in ALL:
        r = low(b, 0); r0 = r[0] if r[0] >= 48 else r[0] + 12; F_ = (r0, r0 + 7, r0 + 12, r0 + 7, r0, r0 + 12, r0 + 7, r0 + (10 if at(b, 0) != "Db" else 11))
        for i in range(16):
            if i % 4 == 0: continue
            D.add("seq", seq(F_[i % 8], D.beat / 4 * .8, (.7, .8, 1., .75)[i % 4], 500. + 220. * (b % 4) + (500. if b >= 4 else 0.) + 25 * i), D.t(b, i), 1., .3 * (-1) ** i)
    return D


def winds(D):
    for a, z in ((0, 4), (4, 8), (12, 16)):
        sg = lines(D, {b: TUNE[WAY[b]] for b in range(a, z)}, "lead"); sg = [(t, d * .99, m, v, f) for t, d, m, v, f in sg]
        low_winds(D, "winds", sg, idx=a, glide=.07, bite=.35, banks=HOLLOW)
        for i, (t, d, m, v, f) in enumerate(sg):                                    # a plucked shadow keeps the front of every note sharp under the breath
            k = D.k("sh"); D.add("shadow", pizz(m, .3, v, k, solo=.3), t, 1., -.15); D.add("shadow", play("nyl", m, .4, 1., 0, .12, tilt=False) * 7 * v, t, .9, .2); D.add("pluck", pluck(m, min(d, .18), None, v, fc=450., env=3600., dec=.07), t)
        if a:                                                                       # a cello walks an octave below
            for y, t in sing([(t, d, m - 12, v, f) for t, d, m, v, f in sg], "kc_su", glide=.08, idx=2, bite="kc_st"): D.add("celli", y, t - .010, 1., .2)
            for i, (t, d, m, v, f) in enumerate(sg): D.add("stack", saws7(m, d * .85, None, v, 2600., dec=.2), t); D.add("stack", saws7(m - 12, d * .85, None, v, 2600., dec=.2), t, .8)
    an = lines(D, ANSW, "answer"); [D.add("vns", vsec(m + 12, d * .8, v, i, body=.8, solo=.6), t - .010) or D.add("vns", vsec(m, d * .8, v, i + 1, "va", solo=0.), t - .008, .9) or D.add("pluck", pluck(m, .09, None, v), t, .7) for i, (t, d, m, v, f) in enumerate(an)]
    sg = [(t, d * .99, m, v, f) for t, d, m, v, f in lines(D, LONG, "song")]
    for bk, o, g, p, bt in (("vn_su", 0, 1.3, -.4, "vn_sp"), ("va_su", 0, 1.1, .4, "va_sp"), ("violin", 0, .8, 0., "vsolo_sp"), ("kc_su", -12, .9, .15, "kc_st")):
        for y, t in sing([(t, d, m + o, v, f) for t, d, m, v, f in sg], bk, glide=.09, idx=1, bite=bt): D.add("vns", y, t - .012, 1.2 * g, p)
    for i, (t, d, m, v, f) in enumerate(sg): D.add("stack", saws7(m, d * .9, None, v, 2600., dec=.3), t); D.add("stack", saws7(m - 12, d * .9, None, v, 2600., dec=.3), t, .8)
    rp = [(t, d * .95, m, v, f) for t, d, m, v, f in lines(D, REPLY, "reply")]; low_winds(D, "winds", rp, .95, idx=8, bite=.7, banks=HOLLOW); [D.add("shadow", pizz(m, .25, v, D.k("sh"), solo=.3), t, .9, .2) or D.add("pluck", pluck(m, .12, None, v), t) for t, d, m, v, f in rp]
    return D


def hall(D):
    # the lute scratches the offbeats, muted, like a disco guitar; low strings dig in where the bass pushes
    for b in ALL:
        for st, v, up in ((2, .9, 0), (6, .95, 0), (7, .5, 1), (10, .9, 0), (14, 1., 0), (15, .55, 1)):
            q = high(b, st); o = np.zeros((int(.2 * SR), 2)); [_s(o, play("nyl", m, .07, v, i, .05, tilt=False), (-.35, .1, .35)[i], 1., int(i * .005 * SR)) for i, m in enumerate(q[::-1] if up else q)]; D.add("chank", o * 5 * v, D.t(b, st) + D.hum(.0015))
        for st, v in ((3, .9), (6, .85), (11, 1.), (14, .95)) if b >= 4 else (): D.add("chug", chug(low(b, st)[:2], .18, v, D.k("ch")), D.t(b, st) - .008)
    # one bell a winter, one note lower every time
    for b in ALL: m = {"Fm": 65, "Eb": 63, "Db": 61, "C": 60}[at(b, 0)]; D.add("bell", tower(m, 1., .8, b, crack=6.), D.t(b), 1., .2); D.add("bell", play("tube", m, .9, 1., b, .4, tilt=False) * 5, D.t(b), .8, .1); D.note("bells", b, 0, 4, m, .9)
    return D


def post(P, D): P["space"] = P["space"] * db(-.6); return P


def song(only=None):
    D = Court(NAME, BPM, SW, LENGTH, 0); D.t60 = 1.8; D.echo = .75; rhythm(D)
    if only != "db": winds(D); hall(D)
    for b, st, w, k in ((0, 0, "low winds: the goodbye begins on A flat", 3), (1, 0, "one winter lower", 1), (2, 0, "and lower", 1), (3, 0, "it lifts off instead", 2), (4, 0, "DROP: the cello an octave below, saws, low strings, tambourine", 3), (7, 11, "the lift tumbles back", 1), (8, 0, "one long line sinks a step a bar, the winds knock", 3), (12, 0, "the tune again", 2)): D.mark(b, st, w, k)
    return D


TONE = tone_(-1.8, 2.4, -1.4, -1.4, pres=1.4, wide=1.5)
PARTS = [("lead", "winds"), ("song", "vns"), ("bass", "sub")]; LEADS = ["winds", "shadow", "pluck", "vns", "stack", "celli"]; TUNES = ["lead", "song"]
INTRO, IBARS = None, 2
RIDES = dict(winds=[(0, .3), (4, 0.), (8, .5), (12, 0.)], sub=[(0, -.4), (4, .4)], ebass=[(0, -.3), (4, .6)], clap=[(0, -.5), (4, .7)], snare=[(0, -.5), (4, .7)], chank=[(0, 0.), (4, -1.)], hands=[(0, 0.), (4, -.5)], seq=[(0, -1.), (4, .8)])
T = dict(kick=-8.0, sub=-11.2, ebass=-14.0, seq=-18.4, snare=-24, clap=-20.8, hat=-30, ohat=-24.8, shk=-30, tamb=-29, hands=-25, skin=-24, crash=-27.5, boom=-22.5, rise=-28,
         winds=-15.2, shadow=-24.0, pluck=-22, vns=-22.5, celli=-24, stack=-22, chank=-26.5, chug=-24, bell=-24.5)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=400, pump=.7, hold=.03, rel=.07), ebass=dict(hp=90, mono=1, pump=.4, hold=.02, rel=.07, soft=-3), seq=dict(hp=150, lp=6000, pump=.5, plate=.06, echo=.08, soft=-4), snare=dict(soft=-3, room=.25, punch=2), clap=dict(soft=-4, room=.3, hp=370), hat=dict(hp=5000, lp=12000, soft=-5), ohat=dict(hp=4000, lp=11500, soft=-6, pump=.4), shk=dict(hp=3000, lp=11500), tamb=dict(hp=3500, lp=11500), hands=dict(hp=90, room=.2, soft=-3, punch=2), skin=dict(hp=62, room=.25, pump=.2), crash=dict(hp=350, lp=11000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=500, lp=10000),
          winds=dict(hp=130, room=.14, plate=.24, echo=.08, sat=1.3, pump=.32, hold=.02, rel=.10, eq=[("peak", 1400, .8, 1.5), ("peak", 420, .9, -1.), ("peak", 3200, 1., -1.5)]), shadow=dict(ms=1.5, hp=150, soft=-3, punch=2, room=.12, plate=.10), pluck=dict(hp=200, lp=7000, plate=.08, pump=.2), vns=dict(ms=2, hp=200, room=.2, plate=.26, pump=.2, eq=[("peak", 2900, 1., -2.5)]), celli=dict(hp=120, room=.2, plate=.16, pump=.25), stack=dict(ms=2, hp=170, lp=6500, pump=.6, plate=.06), chank=dict(ms=2, hp=260, lp=7500, soft=-4, room=.08), chug=dict(hp=110, soft=-3, punch=2, room=.12, pump=.35), bell=dict(hp=170, lp=8000, room=.15, plate=.4, pump=.25))
CHECK = [(0, 4, "low winds"), (4, 8, "drop"), (8, 12, "long line"), (12, 16, "return")]
