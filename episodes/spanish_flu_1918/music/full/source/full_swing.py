"""THE FULL SONG, 60.000 s = 136 beats: an upbeat, two bars of opening, 31 bars and three beats. Bars 0 to 7 are V1.1 note for note. New: a second tune over F minor (bars 8-15), the piano takes the tune (20-23), the players hand it round (24-27), everybody (28-31); the last bar runs back into the upbeat.
V1.1: the refined DEADLY SWING. Tune, second voice, brass hits, chords, form and opening are those of V1 (v1_original.py); new are the first downbeat, the bass figure and its rubber, the way the brass is blown, and the light percussion.
V1 DEADLY SWING: 136 BPM, C minor, every sixteenth swung (.60). Call and answer: the call climbs the chord by pushes that land a sixteenth BEFORE the beat (Eb, F#-G, B-C) up to a shaken high C, the answer knocks twice on the beat and swings back down over A flat and G. Trumpet, low brass, stride piano, a bass that jumps with the tune."""
from brass import *
import brass
brass.FC, brass.FLOOR, brass.TONGUE = 2200, .70, .85
NAME, BPM = "SPANISH_FLU_FULL_SOUNDTRACK", 136
C = Clock(BPM, 9, 32, .60)
LUFS = -10.4
UP = "0 1 C5 .9 | 2 1 C5 .8 | 3 2 Eb5 1. | 6 1 F#5 .8 | 7 2 G5 1. | 10 1 B5 .85 | 11 3 C6 1. s"
DOWN = "0 2 Ab5 1. | 3 1 Ab5 .85 | 4 2 Gb5 1. | 7 3 F5 1. ~ | 11 1 D5 .85 | 12 2 F5 .95 | 14 1 D5 .85 | 15 1 B4 .9"
LEAD = {0: UP, 1: DOWN, 2: UP, 3: "0 2 Ab5 1. | 3 1 Ab5 .85 | 4 2 Gb5 1. | 7 2 F5 1. | 10 1 D5 .85 | 11 2 F5 1. | 14 1 Ab5 .9 | 15 1 G5 1.", 4: UP, 5: DOWN,
        6: "0 1 F5 .9 | 2 1 F5 .8 | 3 2 Ab5 1. | 6 1 B5 .8 | 7 2 C6 1. | 10 1 Ab5 .85 | 11 2 F5 1. | 14 1 D5 .8 | 15 1 Eb5 .9", 7: "2 1 F5 .85 | 3 2 Eb5 1. | 6 1 F#5 .8 | 7 3 G5 1. s | 11 1 F5 .9 | 12 1 D5 .85 | 14 1 Ab5 .9 | 15 1 G5 1."}
ALTO = {4: "0 1 Eb5 .9 | 2 1 Eb5 .8 | 3 2 G5 1. | 6 1 B5 .8 | 7 2 C6 1. | 10 1 D6 .85 | 11 3 Eb6 1. ~", 5: "0 2 C6 .9 | 3 1 C6 .8 | 4 2 Bb5 .9 | 7 3 B5 .95 | 11 1 G5 .8 | 12 2 B5 .9 | 14 1 G5 .8 | 15 1 D5 .85", 6: "0 1 Ab5 .9 | 2 1 Ab5 .8 | 3 2 C6 1. | 6 1 D6 .8 | 7 2 Eb6 1. | 10 1 C6 .8 | 11 2 Ab5 .9"}
# ---- the rest of the minute. Keys 8.. are new bars; everything is built from the tune's own pushes and its lip shake
LEAD.update({8: "0 3 C6 1. | 3 1 Ab5 .85 | 4 2 F5 .95 | 7 3 Ab5 1. ~ | 11 1 F5 .85 | 12 2 Ab5 .95 | 14 1 Bb5 .85 | 15 1 B5 .9", 9: "0 3 C6 .95 | 3 1 G5 .85 | 4 2 Eb5 .95 | 7 3 G5 1. ~ | 11 1 Eb5 .85 | 12 2 C5 .95 | 14 1 F#5 .85 | 15 1 G5 .95",
             10: "0 3 C6 1. | 3 1 Ab5 .85 | 4 2 F5 .95 | 7 2 Ab5 1. | 10 1 B5 .85 | 11 3 C6 1. s", 15: "0 2 Ab5 1. | 3 1 Ab5 .85 | 4 2 Gb5 1. | 7 1 F5 1. | 8 1 B4 .8 | 9 1 D5 .85 | 10 1 F5 .9 | 11 1 Ab5 .95 | 12 2 B5 1.",
             24: "0 1 C5 .9 | 2 1 C5 .8 | 3 2 Eb5 1. | 6 1 F#5 .8 | 7 2 G5 1.", 25: "11 1 D5 .85 | 12 2 F5 .95 | 14 1 D5 .85 | 15 1 B4 .9", 31: "0 2 Ab5 1. | 3 1 Ab5 .85 | 4 2 Gb5 1. | 7 2 F5 1. | 10 1 D5 .85 | 11 1 F5 1."})
CLAR = {12: LEAD[8], 13: LEAD[9], 14: LEAD[10], 24: "10 1 B5 .85 | 11 1 C6 .95 | 12 1 D6 .9 | 13 1 Eb6 1. | 14 1 D6 .85 | 15 1 C6 .9"}                          # the clarinet sings the second tune, later it answers
PIANO = {20: "0 1 C5 .9 | 1 1 Eb5 .7 | 2 1 C5 .8 | 3 2 Eb5 1. | 6 1 F#5 .8 | 7 2 G5 1. | 10 1 B5 .85 | 11 1 C6 1. | 12 1 B5 .8 | 13 1 Bb5 .75 | 14 1 A5 .8 | 15 1 Ab5 .85", 21: "0 2 Ab5 1. | 2 1 Gb5 .8 | 3 2 Eb5 1. | 6 1 Gb5 .8 | 7 2 F5 1. | 10 1 D5 .85 | 11 2 F5 1. | 14 1 D5 .8 | 15 1 B4 .9",
         22: "0 1 C5 .9 | 1 1 Eb5 .7 | 2 1 C5 .8 | 3 2 Eb5 1. | 6 1 F#5 .8 | 7 2 G5 1. | 10 1 G5 .8 | 11 1 B5 .9 | 12 1 C6 1. | 13 1 D6 .8 | 14 1 Eb6 .95 | 15 1 D6 .8", 23: "0 2 C6 1. | 2 1 Ab5 .8 | 3 2 Gb5 1. | 6 1 Eb5 .8"}
BONE = {12: "4 3 F3 .9 <E3 | 7 1 Ab3 .8 | 8 6 C4 .95 <B3", 13: "4 3 Eb3 .9 <D3 | 7 1 G3 .8 | 8 6 C4 .9 <B3", 14: "4 3 F3 .9 <E3 | 7 1 Ab3 .8 | 8 6 C4 .95 <B3", 25: "0 2 Ab3 1. | 3 1 Ab3 .85 | 4 2 Gb3 1. | 7 3 F3 1. <Eb3"}                              # a trombone of its own
ALTO.update({16: ALTO[4], 17: ALTO[5], 18: ALTO[4], 28: ALTO[4], 29: ALTO[5], 30: ALTO[4], 26: ALTO[6], 10: "0 3 Ab5 .8 | 3 1 F5 .7 | 4 2 C5 .8 | 7 2 F5 .85 | 10 1 G#5 .75 | 11 3 Ab5 .9 ~"})
LEAD.update({11: LEAD[3], 16: UP, 17: DOWN, 18: UP, 19: LEAD[3], 23: "7 2 F5 .95 | 10 1 D5 .85 | 11 2 F5 1. | 14 1 Ab5 .9 | 15 1 G5 1.", 26: LEAD[6], 27: LEAD[7], 28: UP, 29: DOWN, 30: UP})
FORM = list(range(32)); AIR = {(15, 12)}                               # one single beat without a kick, before everybody comes back
CH = {"Cm": "G3 C4 Eb4", "Ab7": "Gb3 C4 Eb4", "G7": "F3 B3 D4", "Fm": "Ab3 C4 F4"}
HARM = {0: "Cm Cm", 1: "Ab7 G7", 2: "Cm Cm", 3: "Ab7 G7", 4: "Cm Cm", 5: "Ab7 G7", 6: "Fm Fm", 7: "Ab7 G7"}
HARM.update({8: "Fm Fm", 9: "Cm Cm", 10: "Fm Fm", 11: "Ab7 G7", 12: "Fm Fm", 13: "Cm Cm", 14: "Fm Fm", 15: "Ab7 G7", 24: "Cm Cm", 25: "Ab7 G7", 26: "Fm Fm", 27: "Ab7 G7"}); HARM.update({b: "Cm Cm" if b % 2 == 0 else "Ab7 G7" for b in (16, 17, 18, 19, 20, 21, 22, 23, 28, 29, 30, 31)})
# the bass of V1 on its own steps (2 3, 6, 10 11, 14 15); new: ghost notes ('g', a muted thumb), octaves that are PULLED up from the root ('<'), the last note leaning into the next bar ('>')
BASS = {0: "2 .85 C2 1. | 3 .7 C3 .8 <C2 | 5 .4 C2 .34 g | 6 1.5 G1 1. | 10 .85 C2 1. | 11 .7 C3 .8 <C2 | 13 .4 C2 .34 g | 14 .8 Eb2 .92 | 15 .8 Bb1 .85",
        1: "2 .85 Ab1 1. | 3 .7 Ab2 .8 <Ab1 | 6 .8 Eb2 1. | 7 .75 D2 .85 | 9 .4 G1 .34 g | 10 .85 G1 1. | 11 .7 G2 .8 <G1 | 13 .4 G1 .3 g | 14 .8 B1 .9 | 15 .85 B1 .82 >C2",
        2: "2 .85 C2 1. | 3 .7 C3 .8 <C2 | 5 .4 C2 .34 g | 6 .8 G1 1. | 7 .6 G2 .62 <G1 | 9 .4 C2 .3 g | 10 .85 C2 1. | 11 .7 C3 .8 <C2 | 14 .8 Eb2 .92 | 15 .8 Bb1 .85",
        3: "2 .85 Ab1 1. | 3 .7 Ab2 .8 <Ab1 | 5 .4 Ab1 .3 g | 6 .8 Eb2 1. | 7 .75 D2 .85 | 10 .85 G1 1. | 11 .7 G2 .8 <G1 | 13 .5 D2 .45 | 14 .8 B1 .9 | 15 .85 B1 .82 >C2",
        "Fm": "2 .85 F2 1. | 3 .7 F3 .7 <F2 | 5 .4 F2 .3 g | 6 1.5 C2 1. | 10 .85 F2 1. | 11 .7 F3 .7 <F2 | 14 .8 Ab1 .95 | 15 .8 Bb1 .82"}
LINE = {0: 0, 1: 1, 2: 2, 3: 3, 4: 2, 5: 1, 6: "Fm", 7: 3}
LINE.update({b: "Fm" if HARM[b][0] == "F" else (0, 2)[b // 2 % 2] if HARM[b][0] == "C" else (1, 3)[b // 2 % 2] for b in range(8, 32)})
HITS = {1: [(0, 1.6, "Ab2 Eb3", 1., -1, False)], 3: [(0, 1.6, "Ab2 Eb3", 1., -1, False), (8, 1., "G2 D3", .9, None, False), (9, 1., "G2 D3", .7, None, False)], 2: [(15, .9, "Eb2 Bb2", .6, None, False)], 5: [(0, 1.6, "Ab2 Eb3", 1., -1, False), (8, 1., "G2 D3", .8, None, False)], 0: [(15, .9, "Eb2 Bb2", .6, None, False)], 4: [(8, 1.2, "C3 G3", .7, None, False)], 7: [(0, 1.6, "Ab2 Eb3", 1., -1, False)]}
HITS.update({8: [(0, 1.4, "F2 C3", 1., -1, False)], 10: [(0, 1.4, "F2 C3", 1., -1, False), (8, 1., "F2 C3", .7, None, False)], 11: HITS[3], 12: [(0, 1., "F2 C3", .8, None, False)], 15: [(0, 1.2, "Ab2 Eb3", 1., None, False), (3, 1., "Ab2 Eb3", .9, None, False), (6, 1., "Ab2 Eb3", .9, None, False)], 16: [(0, 1.8, "C2 G2 C3", 1.1, -1, False)], 17: HITS[1], 19: HITS[3], 21: HITS[5], 23: [(8, 1., "G2 D3", .9, None, False), (11, 1., "G2 D3", .9, None, False)], 24: [(0, 1.4, "C2 G2 C3", 1., -1, False)], 26: [(0, 1.4, "F2 C3", 1., -1, False)], 27: HITS[7], 28: [(0, 1.8, "C2 G2 C3", 1.15, -1, False), (15, .9, "Eb2 Bb2", .7, None, False)], 29: HITS[5], 30: [(8, 1.2, "C3 G3", .8, None, False), (15, .9, "Eb2 Bb2", .7, None, False)], 31: HITS[1]})
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12) if (b, s) not in AIR]


def rubber(e, i):
    """V1's two basses with a little less drive and a quicker belly: loud in front, gone before the next kick; a ghost is only thumb and wood"""
    ghost_ = "g" in e["fl"]; d = e["d"] * (.8 if ghost_ else .93); k = dict(frm=e["frm"], to=e["to"], v=e["v"]); a = bounce(e["m"], d, g=1.8, bark=3.2 if not ghost_ else 1.6, wood=.30 if not ghost_ else .7, i=i, **k); b = pump(e["m"], d, g=1.7, i=i, **k); y = both((a, .50), (b, .55)); t = np.arange(len(y)) / SR; return y * (.80 + .20 * np.exp(-t / .085))
def punch(v=1., first=False):
    """the kick of V1 with a harder front: a knuckle at 150 Hz, a clean click, a body that ends sooner"""
    y = kick(49, 126, 400, .020, .0052, .078, .044, .30, 1.45, 1.15, .75, "f1"); t = np.arange(len(y)) / SR; y = y + .30 * np.sin(TAU * np.cumsum(150 + 60 * np.exp(-t / .01)) / SR) * np.exp(-t / .022)
    if first: b = hp(S.drum("gran", .9, idx=1, length=.28), 45); n = min(len(y), len(b)); y[:n] += .22 * unit(b[:n])          # one real bass drum under the very first one
    return y * v
def play():
    B = Bus(C.n)
    for i, t in enumerate(KICKS): B.add("kick", punch(1.14 if i == 0 else 1., i == 0), t)
    lead = []
    for b in range(C.bars):
        f = FORM[b]; h = HARM[f].split(); R = rng("groove", b)
        for i, e in enumerate(line(C, b, BASS[LINE[f]])): B.add("bass", rubber({**e, "v": e["v"] * (1.14 if b == 0 and i < 3 else 1.)}, b + i), e["t"])
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12), C.t(b, s)); B.add("snare", st(ghost(.32, s + b), .1), C.t(b, s) - .036)          # a drag in front of the backbeat
        for s in range(16):
            v = (.5, 0, .95, .62)[s % 4]
            if v: B.add("ride", st(ride(v * R.uniform(.92, 1.06), s + b), .3), C.t(b, s) + R.uniform(-.002, .002))
            v = (.36, .22, .78, .58)[s % 4] * R.uniform(.93, 1.05); B.add("hats", st(hat(v, s + b), -.3), C.t(b, s) + R.uniform(-.002, .003))
            if s % 4 == 2: B.add("hats", st(hat(.8 * R.uniform(.94, 1.04), s + b, True), -.1), C.t(b, s))
            B.add("shaker", st(shaker((.45, .22, .85, .62)[s % 4] * R.uniform(.88, 1.1), s + b), .5), C.t(b, s) + R.uniform(-.002, .004))          # new: a soft swung shaker on the right
        for s, v in grid((".2.4.3.5.2.4.3.5", ".2.4.3.5.2.4.346", ".2.4.3.5.2.4.3.5", ".2.4.3.5..45.678")[b % 4]): B.add("snare", st(ghost(v * R.uniform(.9, 1.1), s + b), .12), C.t(b, s))
        for s, v in grid("...6...6...6...6"): B.add("tamb", st(tamb(v, s + b), .55), C.t(b, s))                                                  # new: a tambourine leans on the pushes of the tune
        for s, v in grid("7..5..7...6.5..." if b % 2 == 0 else "..6..7..5..6..7."): B.add("block", st(block(v, s + b, (0, 4, -3)[s % 3]), (.55, -.5)[s % 2]), C.t(b, s))
        q = line(C, b, LEAD.get(f, "")); lead += q
        if f in PIANO:                                                 # the old upright takes the tune: octaves, the club layer behind it
            for i, e in enumerate(line(C, b, PIANO[f])): B.add("solo", upright(e["m"], max(e["d"] * .95, .17), e["v"], i + b, .24, .35, .4, under=.55), e["t"]); q = q + [e]
        if f in CLAR: k = line(C, b, CLAR[f]); B.add("reed", clarinet(k, b, .14, .8), k[0]["t"], 1., .1); q = q + k
        for i, e in enumerate(line(C, b, BONE.get(f, ""))): B.add("bone", low_brass([e["m"]], e["d"], e["v"], b + i, e["frm"] and e["frm"] - e["m"]), e["t"], 2.5 if f == 25 else 1.4)
        for e in q: B.add("weight", pluck(e["m"] - 12, e["d"] * .8, e["v"], 2700, .07), e["t"])
        if f in ALTO: q = line(C, b, ALTO[f]); B.add("alto", clarinet(q, b), q[0]["t"], 1., -.45)
        for s, l, ms, v, frm, fall in HITS.get(f, ()): B.add("brass", low_brass(ns(ms), C.d(b, s, l), v, b + s, frm), C.t(b, s))
        for s, v in ((2, .95), (6, .85), (7, .45), (10, .95), (14, .85), (15, .5)):
            for j, m in enumerate(ns(CH[h[s >= 7]])): B.add("piano", upright(m, C.d(b, s, .8), v * R.uniform(.92, 1.05), s + j + b, .09, .5), C.t(b, s) + .004 * j + R.uniform(0, .003))
        for s in (3, 7, 11): B.add("stab", stab([m + 12 for m in ns(CH[h[s >= 7]])], C.d(b, s, 1.2), (1., .85, .9)[s // 4], 2600, .075), C.t(b, s))
        if f in (3, 7, 11, 15, 19, 23, 27): press(lambda y, t, g: B.add("rope", y, t, g), C.t(b, 12), C.t(b + 1, 0), .35, .9, 6)
        elif f % 2 == 1: [B.add("rope", st(rope(1., k + b), (-.2, .2)[k % 2]), C.t(b, 14) + C.d(b, 14, 2) * k / 3, (.22, .3, .42)[k]) for k in range(3)]          # new: three soft strokes into the next bar
    for a in sorted({e["bar"] for e in lead}): section(lambda y: B.add("lead", y, 0.), [e for e in lead if e["bar"] == a], C, seats=((1., 0.), (.45, -.65), (.40, .65)), low=.24)
    B["lead"] = soft_top(B["lead"], most=2.2, ref=slice(int(C.drop * SR), None))
    B.add("impact", boom(49, .42), C.t(0)); B.add("impact", crash(.52), C.t(0)); B.add("clap", clap(9, v=.55), C.t(0)); B.add("impact", crash(.24, 2.), C.t(4)); [B.add("impact", crash(v, p), C.t(x)) for x, v, p in ((8, .30, 0.), (12, .20, 2.), (16, .46, 0.), (20, .16, 3.), (24, .30, 1.), (28, .50, 0.))]; B.add("brass", low_brass(ns("C2 G2 C3"), .34, 1.9, 0, -1), C.t(0))
    opening(B); return B


def opening(B):
    """an upbeat and two bars: the dance hall next door. Stride piano, plucked bass, fingers, a trumpet behind a wall that already knows the tune"""
    B.add("i_brass", tuba(nn("C2"), .16, 1.), .002); B.add("i_bass", slap(nn("C2"), .3, 1., 1), .002); B.add("i_ride", crash(.35), .002)
    for s, x in ((12, "C4 Eb4 G4"), (14, "C4 Eb4 F#4"), (15, "B3 D4 F4")):
        for j, m in enumerate(ns(x)): B.add("i_piano", upright(m, .16, .95, s + j, .14, .5), max(C.t(-3, s), .002) + .003 * j)
    for b, tx in ((-2, UP.replace(" s", " ~")), (-1, LEAD[1])):
        for i, e in enumerate(line(C, b, tx)): e = {**e, "m": e["m"] - (12 if b == -2 else 0)}; B.add("i_trumpet", trumpet(e, i + b, side=.25), e["t"])          # low first; the second bar answers at full height (a mute was tried: heard as a mouth organ)
        h = HARM[b + 2].split()
        for s, m in zip((0, 4, 8, 12), ns({-2: "C3 G2 C3 Eb3", -1: "Ab2 Eb2 G2 B2"}[b])): B.add("i_bass", slap(m - 12, C.d(b, s, 3), 1., s), C.t(b, s)); B.add("i_piano", upright(m, C.d(b, s, 1.6), .9, s, .2, .2), C.t(b, s))
        for s, v in ((2, .9), (6, .85), (7, .4), (10, .9), (14, .85), (15, .5)):
            for j, m in enumerate(ns(CH[h[s >= 7]])): B.add("i_piano", upright(m + 12, C.d(b, s, .9), v * .8, s + j, .11, .35), C.t(b, s) + .004 * j)
        for s in (4, 12): B.add("i_snap", st(snap(1., s), .3), C.t(b, s)); B.add("i_snap", st(S.drum("clap_1", .9, idx=s), -.35), C.t(b, s) + .006, .6)
        for s in range(16):
            v = (.5, 0, .9, .55)[s % 4]
            if v: B.add("i_ride", st(ride(v, s), .4), C.t(b, s)); B.add("i_ride", st(ghost(v * .5, s), -.4), C.t(b, s))
        for s in (0, 8): B.add("i_drum", bdrum(1., s, 0, .4), C.t(b, s))
    for i, e in enumerate(line(C, -1, "12 1 G4 .7 | 13 1 B4 .75 | 14 1 D5 .8 | 15 1 F5 .9")): B.add("i_run", upright(e["m"], e["d"], e["v"], i, .12, .4), e["t"])
    press(lambda y, t, g: B.add("i_roll", y, t, g), C.t(-1, 12), C.t(0), .25, 1., 8)


SPEC = {"_": dict(t60=1.2),
    "kick": dict(l=-11.8), "bass": dict(l=-12.0, hp=36, mono=1, dip=(.92, .035, .05), eq=(("peak", 85, .7, 1.), ("peak", 210, .8, 1.), ("peak", 520, .8, 4.))), "impact": dict(l=-22, hp=32),
    "clap": dict(l=-17.3, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-14), "shaker": dict(l=-35.7, hp=4000), "tamb": dict(l=-35.7, hp=3000), "hats": dict(l=-27.0, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "ride": dict(l=-29.7, hp=2500, eq=(("highshelf", 9000, .7, -3.),)), "snare": dict(l=-24.7, hp=200, room=-12), "block": dict(l=-30.7, hp=500, room=-12), "rope": dict(l=-24.7, hp=180, room=-12),
    "lead": dict(l=-11.7, soft=10, hp=240, eq=(("peak", 480, .8, -1.5), ("peak", 1500, .8, 2.), ("peak", 3000, .7, 1.5), ("highshelf", 6500, .7, -3.)), dip=(.30, .022, .06), hall=-17, room=-11, echo=-22), "weight": dict(l=-23.0, hp=180, dip=(.55, .03, .08)), "alto": dict(l=-18.5, hp=400, room=-13, hall=-16),
    "brass": dict(l=-18.5, hp=70, room=-11, hall=-17, dip=(.4, .025, .08)), "piano": dict(l=-23.2, hp=220, eq=(("peak", 700, .8, -1.5),), room=-14, dip=(.5, .03, .08)), "stab": dict(l=-30.0, hp=350, dip=(.5, .03, .1), hall=-14),
    "solo": dict(at=(20, 23), l=-12.6, soft=10, hp=200, eq=(("peak", 480, .8, -2.), ("peak", 2300, .8, 1.5)), dip=(.2, .02, .06), hall=-19, room=-12), "reed": dict(at=(12, 15), l=-13.6, soft=10, hp=300, dip=(.2, .02, .06), hall=-17, room=-11, echo=-22), "bone": dict(at=(12, 15), l=-17.5, hp=90, dip=(.25, .02, .07), room=-11, hall=-17),
    "i_piano": dict(l=-18, hp=140, lp=7500, room=-10, hall=-16), "i_trumpet": dict(l=-19.5, hp=260, lp=3800, room=-10, hall=-13), "i_bass": dict(l=-18.5, hp=45, room=-16), "i_brass": dict(l=-26, hp=80, room=-10), "i_snap": dict(l=-27, hp=400, room=-8), "i_ride": dict(l=-30, hp=1500, room=-14), "i_drum": dict(l=-26, hp=40, room=-12), "i_run": dict(l=-26, hp=250, room=-10), "i_roll": dict(l=-28, hp=150, room=-10)}
