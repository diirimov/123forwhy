"""V2 - THE KING'S EVIL. 136 BPM, G minor with an A flat that should not be there, straight 16ths. Written 16 bars long; the preview is its first 15 s (the cut falls in the middle of bar 9, in the middle of a phrase).

THE RIFF is two voices on one instrument: a tune that counts in threes (3 + 3 + 3 + 3 + 2 + 2) and an open string that knocks back after every note.
    G . d Bb . d A . d Eb' . d F# . A .   |   G . d Bb . d A . d C' . d A . F .       the kick counts four, the hands count three: that is the hypnosis.
The leap of a tritone up to E flat and the crooked fall to F sharp is what one remembers; the F sharp of the first bar turns into F natural in the second (the crooked cadence of Purcell's England).
THE FLOOR. The kick plays the first note of every group, a thick bass plays the other two (steps 3, 6 and 11, 14) and kicks up an octave on step 10: the double tresillo, shared between drum and bass.
EVERY FOURTH BAR BREAKS THE SPELL. Bar 4: everybody stops counting and strikes the tune together, falling onto A flat. Bar 8: the whole hall suddenly dances in triplets (the saltarello). Bar 12: the riff is played by the bass.
THE HALL. A ceremonial drum (concert bass drum, frame drum, tom), men who answer with one low syllable, one high voice that falls."""
from scrof import *
NAME, BPM, SW, NB, LUFS, CEIL = "SCROFULA_V2_THE_KINGS_EVIL", 136, .5, 16, -12.0, -2.0; LENGTH = NB * 240 / BPM
KEY = "G minor (harmonic, with the flat second A flat)"
ACC, KNOCK = (0, 3, 6, 9, 12, 14), (2, 5, 8, 11)
def riff(top, dr="D5", v=1.): T = top.split(); K = (dr.split() * 4)[:4]; return " | ".join([f"{s} {1.7 if s < 12 else 1.8} {n} {v * (1. if s in (0, 12) else .95):.2f}" for s, n in zip(ACC, T)] + [f"{s} .9 {n} {v * .62:.2f} k" for s, n in zip(KNOCK, K)])
R = {"a": riff("G5 Bb5 A5 Eb6 F#5 A5"), "b": riff("G5 Bb5 A5 C6 A5 F5"), "h": riff("G5 Bb5 A5 G5 Eb6 D6", "D5 D5 D5 Eb5"), "c": riff("G5 Bb5 A5 C6 F#5 A5"), "d": riff("G5 Bb5 A5 Eb6 F#5 A5", "D5 D5 D5 C5"), "g": riff("G5 Bb5 A5 Eb6 F#5 A5", "Eb5 Eb5 Eb5 D5"), "e": riff("G5 Bb5 Ab5 Eb6 Ab5 C6", "Eb5 Eb5 Eb5 Eb5"), "f": riff("A5 C6 D6 Bb5 A5 G5", "F5 F5 D5 D5")}
WAY = {0: "a", 1: "b", 2: "h", 4: "c", 5: "d", 6: "e", 8: "g", 9: "b", 10: "h", 12: "e", 13: "f", 14: "a"}
BREAK = "0 2.6 Bb5 1. | 3 2.6 C6 1. | 6 2.6 Bb5 1. | 9 3.4 Ab5 1."                       # bar 4
SALT = "D6 C6 Bb5 A5 Bb5 C6 Bb5 A5 G5 F#5 G5 A5".split()                                   # bar 8: twelve notes in the time of sixteen
SONG = {4: "0 5.6 D6 1. | 6 .9 Eb6 .9 | 7 .9 D6 .85 | 8 2.7 C6 1. | 11 .9 Bb5 .85 | 12 3.6 A5 1.", 5: "0 5.6 Bb5 1. | 6 .9 C6 .9 | 7 .9 Bb5 .85 | 8 2.7 A5 1. | 11 .9 G5 .85 | 12 3.6 F#5 1.", 6: "0 5.6 G5 1. | 6 .9 Ab5 .9 | 7 .9 Bb5 .85 | 8 2.7 C6 1. | 11 .9 Bb5 .85 | 12 3.6 Ab5 1.",
        12: "0 5.6 G5 1. | 6 1.8 Bb5 .9 | 8 5.6 C6 1. | 14 1.8 Ab5 .95", 13: "0 5.6 A5 1. | 6 1.8 C6 .9 | 8 5.6 D6 1. | 14 1.8 C6 .95", 14: "0 5.6 Bb5 1. | 6 1.8 D6 .9 | 8 3.7 C6 1. | 12 3.6 A5 1."}
CH = {"Gm": ("G1", "G2 D3 G3", "G4 Bb4 D5"), "D": ("D2", "D3 A3 D4", "F#4 A4 D5"), "F": ("F1", "F2 C3 F3", "F4 A4 C5"), "Eb": ("Eb2", "Eb3 Bb3 Eb4", "G4 Bb4 Eb5"), "Ab": ("Ab1", "Ab2 Eb3 Ab3", "Ab4 C5 Eb5"), "Cm": ("C2", "C3 G3 C4", "G4 C5 Eb5")}
PLAN = {0: [(0, "Gm"), (9, "D")], 1: [(0, "Gm"), (9, "F")], 2: [(0, "Gm"), (11, "Eb"), (14, "D")], 3: [(0, "Gm"), (3, "F"), (6, "Eb"), (9, "Ab")], 4: [(0, "Gm"), (8, "F"), (11, "D")], 5: [(0, "Gm"), (8, "D")], 6: [(0, "Eb"), (8, "Ab")], 7: [(0, "Gm"), (8, "Cm"), (12, "D")],
        8: [(0, "Eb"), (11, "D")], 9: [(0, "Gm"), (9, "F")], 10: [(0, "Gm"), (11, "Eb"), (14, "D")], 11: [(0, "Gm"), (12, "D")], 12: [(0, "Eb"), (8, "Ab")], 13: [(0, "F"), (8, "Gm")], 14: [(0, "Gm"), (9, "D")], 15: [(0, "Gm"), (3, "F"), (6, "Eb"), (9, "Ab")], 16: [(0, "Gm")]}
at = lambda b, st: at_(PLAN, b, st); low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]
def tres(a, g, c, d, up=""): return f"3 1.1 {a} 1. | 6 1.9 {a} 1. {up} | 10 .8 {g} .85 | 11 1.1 {c} 1. | 14 1.9 {d} 1."
BASS = {0: tres("G1", "A2", "D2", "F#1", ">Bb1"), 1: tres("G1", "F2", "F1", "F1", ">Bb1"), 2: tres("G1", "G2", "Eb2", "D2", ">Bb1"), 3: "0 2.7 G1 1. | 3 2.7 F1 1. | 6 2.7 Eb2 1. | 9 4.6 Ab1 1. >Ab2 | 14 .95 D2 .9 | 15 .95 F#1 .95",
        4: tres("G1", "F2", "D2", "F#1", ">Bb1"), 5: tres("G1", "D3", "D2", "F#1", ">Bb1"), 6: tres("Eb2", "Ab2", "Ab1", "Ab1", ">C2"), 7: "2.667 1.2 G1 1. | 6.667 1.2 G1 1. | 9.333 1.2 C2 .95 | 10.667 1.2 C2 1. | 13.333 1.2 F#1 .95 | 14.667 1.2 D2 1.",
        8: tres("Eb2", "Eb3", "D2", "F#1"), 11: "0 1.7 G1 1. | 2 .9 D2 .8 | 3 1.7 Bb1 1. | 5 .9 D2 .8 | 6 1.7 A1 1. | 8 .9 D2 .8 | 9 1.7 D2 1. | 11 .9 D2 .8 | 12 1.8 F#1 1. | 14 1.8 A1 1.", 12: tres("Eb2", "Ab2", "Ab1", "Ab1"), 13: tres("F1", "G2", "G1", "G1", ">G1"), 14: tres("G1", "A2", "D2", "F#1", ">Bb1")}
BASS |= {9: BASS[1], 10: BASS[2], 15: BASS[3]}
ALL = range(NB); HARD = [b for b in ALL if b >= 2]; HIT = (3, 15)


def rhythm(D):
    for b in ALL:
        thump(D, b, (0, 4, 8) if b in HIT else (0, 4, 8, 12), 1., f1=49, f0=225, hold=.060, dec=.098, length=.36, g=2.3, click=.42, real=.42)
        smack(D, b, (4,) if b in HIT else (4, 12), 1., .7, 1.1, rim_=1., crowd=.7, synth=.9)
        hats(D, b, "3.63 3.63 3.63 3.64", "hh_c", "hat", -.3); hats(D, b, "..9. ..9. ..9. ..9." if b not in HIT else "..9. ..9. .... ....", "hh_o", "ohat", .22, .11)
        hits(D, b, "7446 4474 4644 7464", "shaker_s", "shk", 1., .38)
        # the hall drums: three against four, like the hands
        if b not in HIT: [doom(D, b, st, v, q) for st, v, q in (((0, .95, 0), (6, .9, 0), (10, .7, 5), (14, .85, 0)) if b % 2 == 0 else ((0, .95, 0), (6, .9, 0), (11, .75, 5), (13, .7, 5), (14, .9, 0)))]
        else: [doom(D, b, st, v, q) for st, v, q in ((0, 1., 0), (3, 1., 0), (6, 1., 0), (9, 1., 0), (12, .8, 5), (13, .85, 5), (14, .9, 2), (15, 1., 0))]
        hits(D, b, "..5. .4.. 5..4 ..5." if b % 2 == 0 else "..5. .4.. 5..4 .565", "frame_sm", "skin", 1., .32); hits(D, b, "...5 ..6. .4.. ...6", "rope_l", "ghosts", 1., -.15)
        if b >= 4 and b not in HIT: hits(D, b, "5.65 5.65 5.65 5.65", "tamb2", "tamb", 1., .48)
    for b, v, w in ((0, .6, .6), (3, .6, .6), (4, 1., 1.), (8, .3, 0), (12, .9, .9)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.12); w and D.add("boom", S.drum("gran", .95, idx=5) * 10, D.t(b), w)
    for i in range(6): D.add("skin", S.drum("frame_s", .6 + .06 * i) * 10, D.t(7, 12 + i * 2 / 3) + D.hum(.001), .7 + .1 * i, .2)
    D.add("rise", rise(D.beat * 2, 4), D.t(4) - D.beat * 2, .8); D.add("rise", rise(D.beat * 2, 8), D.t(12) - D.beat * 2, .9)
    L = basslines(D, BASS); subline(D, L, bal=.6, g=2.0, dec=1.2, punch_=7, harm=.34); play_bass(D, L, iron, "synb"); play_bass(D, [(t, d, m + 12, None if to is None else to + 12, v) for t, d, m, to, v in L], iron, "synh", fc=420., env=3200., dec=.10, g=2.2, mouth=900.)
    for i, (t, d, m, to, v) in enumerate(L): q = m + 12; D.add("arco", tagel(q, min(d, .3), v, i), t - .003, 1.)
    return D


def hands(D):
    for b, w in WAY.items():
        big = b >= 8
        for st, l, m, v, fl in line(R[w]):
            t = D.t(b, st) + (D.hum(.001) if st else 0); d = D.d(b, st, l); k = D.k("ly"); kn = "k" in fl; D.note("knock" if kn else "lead", b, st, l, m, v)
            D.add("lyre", courses(m, d, v, k), t, 1., .22 if kn else -.05)
            D.add("pluck", pluck(m, min(d, .16), None, v, fc=600., env=3800., dec=.06), t)
            if b >= 2: D.add("bows", vsec(m - 12, d * .62, v, k, "va", solo=0.), t - .008, .9 if not kn else .7); not (b == 8 and st == 6) and D.add("bows", chug([m - 24], d * .6, v, k), t - .008, .8)
            if big and not kn: D.add("bows", vsec(m, d * .62, v, k, body=.4, solo=.5), t - .010, .8); D.add("stack", saws7(m - 12, d, None, v, 4200.), t)
    # bar 4 and 16: everybody strikes the tune together
    for b in HIT:
        for t, d, m, v, fl in lines(D, {b: BREAK}, "lead"):
            k = D.k("ly"); st = (t - D.t(b)) / (D.beat / 4)
            D.add("lyre", courses(m, d, v, k), t); D.add("lyre", lyre(m - 5, d, v, k, body=0., shine=0.), t, .5)
            D.add("pluck", pluck(m, .25, None, v), t); D.add("bows", vsec(m, d * .55, v, k, body=.8, solo=.7), t - .010, 1.); D.add("bows", vsec(m - 12, d * .55, v, k, "va", solo=0.), t - .008, 1.); D.add("bows", chug(low(b, st)[:2], d * .7, v, k), t - .008, 1.3); D.add("stack", saws7(m, d * .8, None, v), t); D.add("stack", saws7(m - 12, d * .8, None, v), t)
            c = low(b, st); r = c[0] + (12 if c[0] < 43 else 0); tromb(D, "brass", b, st, 2.4, [r, r + 7, r + 12], 1.)
        for i, (st, n) in enumerate(((12, "C6"), (13, "Bb5"), (14, "Ab5"), (15, "F#5"))): D.add("lyre", courses(nn(n), .2, .9, i), D.t(b, st), 1., -.3 + .2 * i); D.add("pluck", pluck(nn(n), .12, None, .9), D.t(b, st)); D.note("lead", b, st, .9, nn(n), .9)
    # bar 8: the saltarello, three notes to a beat
    for i, n in enumerate(SALT):
        st = i * 4 / 3; m = nn(n); t = D.beat * 4 * 7 + D.beat * i / 3; v = 1. if i % 3 == 0 else .8; d = D.beat / 3; k = D.k("ly"); D.note("lead", 7, st, 1.25, m, v)
        D.add("lyre", courses(m, d, v, k), t); D.add("pluck", pluck(m, .14, None, v), t); D.add("bows", vsec(m, d * .6, v, k, body=.5, solo=.8), t - .010); D.add("bows", vsec(m - 12, d * .6, v, k, "va", solo=0.), t - .008); D.add("skin", S.drum("frame_s", .95 if i % 3 == 0 else .6) * 10, t, .8, -.3)
        if i % 3 == 0: D.add("bows", chug(low(7, st)[:2], .16, 1., k), t - .008, 1.2)
    # bar 12: the riff belongs to the bass, the plucks laugh above it
    for st, n in ((2, "D6"), (5, "D6"), (8, "D6"), (11, "D6"), (13, "C6"), (15, "Bb5")): m = nn(n); D.add("lyre", courses(m, .2, .9, D.k("ly")), D.t(11, st)); D.add("pluck", pluck(m, .1, None, .9), D.t(11, st)); D.note("lead", 11, st, .9, m, .9)
    for t, d, m, to, v in basslines(D, {11: BASS[11]}, log="low riff"): D.add("bows", chug([m + 12, m + 24], d * .8, v, D.k("ch")), t - .008, 1.4)
    # a bowed voice over the riff: one player, his shadow, and a cello far below
    sg = lines(D, SONG, "song"); sg = [(t, d * .98, m, v, f) for t, d, m, v, f in sg]
    soloist(D, "sing", sg)
    for y, t in sing([(a, d, m - 12, v, f) for a, d, m, v, f in sg], "kc_su", glide=.08, idx=2, bite="kc_st"): D.add("celli", y, t - .010, 1., .25)
    return D


def hall(D):
    for b, st, l, ms, v, vow, sc, fa in ((0, 14, 1.6, "D3 A3 D4", .7, "oh", 0, 0), (1, 14, 1.8, "F3 A3 C4", .9, "oh", 2, 0), (2, 6, 1.6, "G3 D4", .8, "oh", 0, 0), (2, 14, 1.6, "D3 A3 D4", .9, "oh", 0, 0), (3, 0, 1.4, "G3 D4 Bb4", 1., "ah", 0, 0), (3, 3, 1.4, "F3 C4 A4", 1., "ah", 0, 0), (3, 6, 1.4, "Eb3 Bb3 G4", 1., "ah", 0, 0), (3, 9, 5.5, "Ab3 Eb4 C5", 1., "ah", 0, 7),
                                     (4, 14, 1.6, "F#3 A3 C4", .8, "oh", 0, 0), (5, 14, 1.6, "D3 F#3 A3", .85, "oh", 0, 0), (6, 14, 1.6, "Ab3 C4 Eb4", .9, "oh", 0, 0), (7, 8, 2.4, "G3 C4 Eb4", .9, "ah", 0, 0), (7, 12, 2.4, "F#3 A3 D4", 1., "ah", 0, 0), (8, 0, 7.6, "Eb3 G3 Eb4 G4", .75, "oh", 0, 0), (8, 14, 1.6, "D3 A3 D4", .9, "oh", 0, 0), (9, 14, 1.8, "F3 A3 C4", .9, "oh", 2, 0), (10, 6, 1.6, "G3 D4", .8, "oh", 0, 0), (10, 14, 1.6, "D3 A3 D4", .9, "oh", 0, 0),
                                     (12, 0, 7.5, "Eb3 Bb3 Eb4", .8, "oh", 0, 0), (13, 0, 7.5, "F3 C4 A4", .8, "oh", 0, 0), (13, 8, 7.5, "G3 D4 Bb4", .8, "oh", 0, 0), (15, 0, 1.4, "G3 D4 Bb4", 1., "ah", 0, 0), (15, 3, 1.4, "F3 C4 A4", 1., "ah", 0, 0), (15, 6, 1.4, "Eb3 Bb3 G4", 1., "ah", 0, 0), (15, 9, 5.5, "Ab3 Eb4 C5", 1., "ah", 0, 7)):
        q = [nn(x) for x in ms.split()]; D.add("vox", vox(q, D.d(b, st, l) * .92, v, vow, fa, sc, rel=.10 if l < 3 else .16, idx=D.k("vx")), D.t(b, st) - .012); D.note("voices", b, st, l, q[-1], v)
    for b, st, n, v in ((1, 4, "D5", .8), (5, 4, "F5", .7), (9, 4, "G5", .8), (13, 4, "F5", .7)): D.add("high", vox([nn(n)], D.d(b, st, 3.2), v, "ah", 2.5, .5, .25, idx=D.k("hi")), D.t(b, st) - .01, 1., .4); D.note("high voice", b, st, 3, nn(n), v)
    # open fifths of the bowed strings: they never stop, they only lean
    for b in ALL:
        if b in HIT or b == 11: continue
        for st, v in ((0, 1.), (2, .6), (3, .95), (5, .6), (6, .95), (8, .6), (9, .95), (11, .7), (12, 1.), (14, .9)) if b != 7 else (): ms = low(b, st)[:2] if b != 8 else low(b, st)[:1]; D.add("chug", chug([x + (12 if x < 43 else 0) for x in ms], D.d(b, st, .8) * .8, v, D.k("ch")), D.t(b, st) - .008)
    return D


def post(P, D): P["space"] = P["space"] * db(-1.2); return P


def song(only=None):
    D = Court(NAME, BPM, SW, LENGTH, 0); D.t60 = 1.6; D.echo = .75; rhythm(D)
    if only != "db": hands(D); hall(D)
    for b, st, w, k in ((0, 0, "the riff: hands in three, kick in four, the bass on 3 and 6", 3), (2, 0, "violas and cellos dig in; the men answer", 2), (3, 0, "BREAK 1: everybody strikes together", 3), (3, 9, "A flat: the evil; the voices fall", 3), (4, 0, "DROP: a bowed voice over the riff, tambourine, all drums", 3), (7, 0, "BREAK 2: the saltarello, three to a beat", 3), (8, 0, "the riff goes on over E flat, in three octaves", 2), (11, 0, "BREAK 3: the bass plays the riff", 3), (12, 0, "second theme", 3)): D.mark(b, st, w, k)
    return D


TONE = tone_(-1.6, 2.4, -1.5, -1.0, pres=1.8, wide=1.)
PARTS = [("lead", "lyre"), ("song", "sing"), ("bass", "sub")]
LEADS = ["lyre", "pluck", "bows", "stack", "sing"]; TUNES = ["lead", "song"]
INTRO, IBARS = None, 2
RIDES = dict(lyre=[(0, 0.), (3, 1.), (4, .6), (7, 1.5), (8, 1.)], pluck=[(0, 0.), (4, 1.)], sub=[(0, -.4), (4, .4)], synb=[(0, -.8), (2, 0.), (4, .8)], synh=[(0, -1.), (4, 1.)], clap=[(0, -.5), (4, .7)], snare=[(0, -.5), (4, .7)], chug=[(0, -2.), (4, 1.)], doom=[(0, -.6), (4, .5)], stack=[(0, 0.), (8, 1.5)], sing=[(0, 0.), (4, .5)])
T = dict(kick=-9.2, sub=-11.8, synb=-14.6, synh=-21.5, arco=-24, snare=-20.5, clap=-20.6, ghosts=-28, hat=-29, ohat=-24.5, shk=-28, tamb=-28.5, doom=-21.5, skin=-26, crash=-26, boom=-22, rise=-26,
         lyre=-15.8, pluck=-21, bows=-22.3, stack=-21.5, sing=-19.0, celli=-25, chug=-24.5, vox=-21.5, high=-25.5, brass=-22.5)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=400, pump=.75, hold=.03, rel=.08), synb=dict(hp=88, mono=1, pump=.6, hold=.025, rel=.08), synh=dict(hp=240, lp=7000, pump=.45, wide=.7), arco=dict(hp=120, room=.1, pump=.25), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.3, hp=370), ghosts=dict(hp=200, room=.14), hat=dict(hp=5000, lp=12500, soft=-5), ohat=dict(hp=4000, lp=12000, soft=-6, pump=.4), shk=dict(hp=3000, lp=12000), tamb=dict(hp=3500, lp=12000), doom=dict(hp=62, lp=5000, soft=-3, room=.30, pump=.35, punch=2), skin=dict(hp=160, room=.2), crash=dict(hp=350, lp=11000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=500, lp=10000),
          lyre=dict(ms=1.5, hp=180, soft=-3, punch=2, room=.12, plate=.12, echo=.06, eq=[("peak", 900, .8, 1.5), ("peak", 3200, 1., -1.)]), pluck=dict(hp=200, lp=8000, plate=.10, echo=.08, pump=.2), bows=dict(ms=2, hp=140, soft=-3, punch=2, room=.2, plate=.10, pump=.2, eq=[("peak", 2900, 1., -1.5)]), stack=dict(ms=2, hp=170, lp=8000, pump=.45, room=.06, plate=.06), sing=dict(hp=170, room=.22, plate=.28, echo=.07, eq=[("peak", 2900, 1., -2.)]), celli=dict(hp=120, room=.2, plate=.2, pump=.2), chug=dict(hp=110, soft=-3, punch=2, room=.12, pump=.35), vox=dict(ms=2, hp=130, room=.22, plate=.34, echo=.12, pump=.2, eq=[("highshelf", 6000, .7, -2.)]), high=dict(hp=350, room=.2, plate=.5, echo=.2, lp=9000), brass=dict(hp=90, room=.22, plate=.1, pump=.2))
CHECK = [(0, 2, "riff"), (2, 3, "strings"), (3, 4, "break 1"), (4, 7, "drop"), (7, 8, "saltarello"), (8, 11, "full hall"), (11, 12, "bass riff"), (12, 16, "second theme")]
