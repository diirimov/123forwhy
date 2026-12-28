"""V2 THE LAST CHRISTMAS DANCE: 136 BPM, straight, A minor. A village fiddler over a club kick: a gallop 'DUM da DAAH, didi' that hops up, holds, dips and hops again over Am, G, F, E; the accordion answers; the bass rolls between the kicks.
After the shout (a half bar of 2/4, as in old crooked tunes, so the clap stays on the two) the fifth is bent into a tritone (D sharp), the second chord slides to B flat, and the bow begins to race."""
from hall_inst import *
NAME, BPM = "ITALIAN_HALL_V2_LAST_CHRISTMAS_DANCE", 136
C = Hall(BPM, 3.80, 15, .51, 7, 2)
FIRE = (6, 16)
LUFS = -10.6
VIOLIN = {0: "0 2 A4 .95 | 2 1 E5 .85 | 3 3 E5 1. ~ | 6 1 C5 .85 | 7 1 E5 .9 | 8 2 D5 .95 | 10 1 G5 .85 | 11 3 D5 1. | 14 1 B4 .85 | 15 1 D5 .9", 1: "0 2 C5 .95 | 2 1 F5 .85 | 3 3 F5 1. ~ | 6 1 E5 .85 | 7 1 C5 .9 | 8 2 B4 .95 | 10 1 E5 .85 | 11 3 B4 1. | 14 1 G#4 .85 | 15 1 B4 .9",
          2: "0 2 A4 .95 | 2 1 E5 .85 | 3 3 E5 1. ~ | 6 1 C5 .85 | 7 1 E5 .9", 3: "0 2 C5 .95 | 2 1 F5 .85 | 3 3 F5 1. ~ | 6 1 E5 .85 | 7 1 C5 .9 | 14 1 G#4 .85 | 15 1 B4 .9",
          4: "0 2 D5 .95 | 2 1 A5 .85 | 3 3 A5 1. ~ | 6 1 F5 .85 | 7 1 A5 .9 | 8 2 G5 .95 | 10 1 C6 .85 | 11 3 G5 1. | 14 1 E5 .85 | 15 1 G5 .9", 5: "0 2 F5 .95 | 2 1 A5 .85 | 3 3 A5 1. ~ | 6 1 F5 .85 | 7 1 D5 .95",
          6: "0 2 G#4 .95 | 2 1 E5 .85 | 3 3 E5 1. ~ | 6 1 D5 .85 | 7 1 E5 .9 | 8 2 B4 .95 | 10 1 G#5 .9 | 11 2 G#5 1. | 13 1 E5 .9 | 14 1 G#5 .95 | 15 1 B5 1. | 20 1 F5 .9 | 21 1 E5 .9 | 22 1 D#5 .95 | 23 1 E5 1.",
          7: "0 2 A4 1. | 2 1 D#5 .9 | 3 3 E5 1. <D#5 ~ | 6 1 C5 .9 | 7 1 E5 .95 | 8 2 D5 1. | 10 1 F5 .9 | 11 3 D5 1. ~ | 14 1 Bb4 .9 | 15 1 D5 .95", 8: "0 2 C5 1. | 2 1 F5 .9 | 3 3 D#5 1. ~ | 6 1 C5 .9 | 7 1 D#5 .95 | 8 2 B4 1. | 10 1 E5 .9 | 11 3 B4 1. ~ | 14 1 G#4 .9 | 15 1 B4 .95",
          9: "0 2 A5 1. | 2 1 E5 .9 | 3 3 E5 1. <D#5 ~ | 6 1 C5 .9 | 7 1 E5 .95 | 8 1 D5 1. | 9 1 F5 .85 | 10 1 Bb5 1. | 11 1 F5 .85 | 12 1 D5 .95 | 13 1 F5 .85 | 14 1 D5 .9 | 15 1 Bb4 .95", 10: "0 1 C5 1. | 1 1 A4 .8 | 2 1 C5 .9 | 3 1 F5 1. | 4 1 C5 .85 | 5 1 F5 .85 | 6 1 D#5 1. | 7 1 C5 .85 | 8 2 G#4 1. | 10 1 B4 .9 | 11 3 F5 1. <E5 ~ | 14 1 E5 .9 | 15 1 D5 .95",
          11: "0 2 A5 1. | 2 1 D#5 .9 | 3 3 E5 1. <D#5 ~ | 6 1 C5 .9 | 7 1 E5 .95 | 8 2 D5 1. | 10 1 F5 .9 | 11 3 D5 1. ~ | 14 1 Bb4 .9 | 15 1 D5 .95"}
REEDS = {2: "8 2 D5 .95 | 10 1 G5 .85 | 11 3 F5 1. | 14 1 E5 .85 | 15 1 D5 .9", 3: "8 1 E5 .95 | 9 1 D5 .8 | 10 1 E5 .9 | 11 2 B4 1. ", 5: "8 1 E5 .9 | 9 1 F5 .8 | 10 1 E5 .9 | 11 3 C5 1. | 14 1 D5 .85 | 15 1 E5 .9", 9: "3 2 C5 .9 | 11 2 Bb4 .9", 10: "3 2 A4 .9 | 11 2 G#4 .9"}
HARM = {0: "Am G", 1: "F E7", 2: "Am G", 3: "F E7", 4: "Dm C", 5: "Dm Am", 6: "E7 E7", 7: "Am Bb", 8: "F7 E7", 9: "Am Bb", 10: "F7 E7", 11: "Am Bb"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 8, 9, 10]
CH = dict(Am="A3 C4 E4", G="G3 B3 D4", F="A3 C4 F4", E7="G#3 B3 D4", Dm="A3 D4 F4", C="G3 C4 E4", Bb="Bb3 D4 F4", F7="A3 C4 D#4"); ROOT = dict(Am="A1", G="G1", F="F1", E7="E1", Dm="D2", C="C2", Bb="Bb1", F7="F1")
KICKS = C.kicks()


def fiddle(B, bus, q, i, g=1., **k):
    if q: B.add(bus, fiddler(q, i, **k), max(q[0]["t"] - .012, 0), g)


def play():
    B = Bus(C.n); k = kick(51., 110, 380, .021, .005, .066, .062, .34, 2., .42, .30, "h2")
    for t in KICKS: B.add("kick", k, t, 1. if t < C.t(7) - .01 else 1.06)
    for b in range(C.bars):
        f = FORM[b]; H = HARM[f].split(); dark = b >= 7; Q = range(4 if b != 6 else 6)
        for q in Q:                                                    # rolling bass: three strokes behind every kick, the last one lifts an octave now and then
            r = nn(ROOT[H[min(q // 2, 1)]]); r = r + 12 if r < 28 else r
            for s, v in ((1, .62), (2, 1.), (3, .85)):
                if b == 6 and q == 4: continue
                m = r + (12 if s == 3 and q % 2 == 1 else 0) + (7 if dark and s == 3 and q % 2 == 0 else 0); B.add("bass", roller(m, C.d(b, q * 4 + s, 1) * .84, None, None, v, 230 if not dark else 290, 1500 if not dark else 2300, .036, .32, 2.1 if not dark else 2.7, .85), C.t(b, q * 4 + s))
                if s > 1: B.add("wood", st(S.play("cb_pz", m, .13, 1., s + b + q, .05, tilt=False)), C.t(b, q * 4 + s) - .005, v)
        L = line(C, b, VIOLIN[f]); fiddle(B, "lead_d" if dark else "lead", L if b != 6 else L[:-4], b * 5, grit=.35 if dark else 0., bite=.95 if dark else .8, sect=.45 if dark else .35)
        if b == 6: fiddle(B, "lead", L[-4:], 77, grit=.35, bite=1.1)
        for i, e in enumerate(L): B.add("saw", saws(e["m"], e["d"] * .8, e["v"], e["frm"], 480, 2300 if not dark else 3200, .09, .2), e["t"])
        if dark: [B.add("low", spic(e["m"] - 12, e["v"], b + i, ("va_sp", "vn_sp") if e["m"] - 12 >= 55 else ("va_sp",), 0.), e["t"] - .012) for i, e in enumerate(L)]
        if f in REEDS: q = line(C, b, REEDS[f]); B.add("reeds", squeeze(q, b), q[0]["t"] - .006); [B.add("reeds", accord([x for x in ns(CH[H[int(e["s"] // 8)]]) if abs(x - e["m"] + 12) > 2], e["d"] * .7, e["v"] * .8, i, .2), e["t"] - .006) for i, e in enumerate(q)]
        for s, v in grid("..8...8...8...8." if not dark else "..8..58...8..58."):
            B.add("acc", accord([x + 12 for x in ns(CH[H[s // 8]])], .10 if not dark else .085, v, s + b, .15), C.t(b, s) - .006)
        if f in (0, 1, 4, 5):
            for s, v in grid("7..7..7.7..7..7."): h = ns(CH[H[s // 8]]); B.add("pizz", st(pizz(h[(s + b) % 3] + 12, v, s + b).mean(1), (-.5, .5)[s % 2]), C.t(b, s) - .006)
        if dark:
            for s, v in grid("8669866986698669" if f not in (9, 10) else "8..98..98..98..9"): h = ns(CH[H[s // 8]]); x = h[(0, 1, 2, 1)[s % 4]]; B.add("run", st(S.play("kc_st", x - 12, .15, 1., s + b, .08, tilt=False), (.45, -.45)[s % 2]), C.t(b, s) - .010, v)
        for s in (4, 12) + ((20,) if b == 6 else ()): B.add("clap", clap(b * 2 + s // 12, 1. if dark else .95, .9, .85, .35 if dark else .15, 0.), C.t(b, s))
        for s in range(16 if b != 6 else 24):
            if b == 6 and 16 <= s < 18: continue
            v = (.5, .32, 0., .42)[s % 4]
            if v: B.add("hats", st(hat(v, s + b, False, 1.05), -.2), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(1., s + b, True, 1.05), .15), C.t(b, s))
            B.add("tamb", st(tam((.35, .35, 1., .45)[s % 4], s + b), .5), C.t(b, s) - .004)
        if not dark or b % 2:
            for s, v in grid("9..............." if not dark else "7.......5......."): B.add("bell", st(bell(nn("E6") if H[0] == "Am" else nn("C6") if H[0] in ("F", "F7") else nn("D6"), v, b, .45), .35), C.t(b, s)); B.add("bell", st(bell(nn("A6") if H[0] in ("Am", "F") else nn("G#6") if H[0] == "E7" else nn("A6"), v * .7, b, .45), -.35), C.t(b, s + 3))
        for s, v in grid({3: "..3...4...3.5678", 5: "..3...4...4.4.57", 6: "3.4.4.5.5.565678", 10: "4.5.4.6.5.677889"}.get(f, "..3..3.4..3..3.4" if not dark else "5.6656765.665676")): B.add("snare", st(rope(v, s + b, 1), (-.2, .2)[s % 2]), C.t(b, s))
        if dark:
            for s, v in grid("9.....8...9..8.."): B.add("tom", st(S.drum("tom_l" if s % 4 == 0 else "tom_h", .95, pitch=(0, 2, -2)[s % 3], idx=s, length=.24) * v, (-.3, .3)[s % 2]), C.t(b, s)); B.add("tom", st(big(v * .5, s, 3, .22)), C.t(b, s))
        if b in (0, 4, 7, 11): B.add("cym", cym(1., b), C.t(b, 0))
    for s, v in ((20, .7), (21, .75), (22, .9), (22.5, .8), (23, 1.), (23.5, .95)): B.add("snare", st(rope(v, int(s * 2), 1), 0), C.t(6, s), 1.3)
    for b in (0, 7): B.add("impact", boom(50, .8), C.t(b)); B.add("impact", st(big(1., 0, 0, .8)), C.t(b))
    opening(B); return B


def opening(B):
    """under the narrator: the fiddler has already begun, the accordion squeezes the off-beat, boots on the floor"""
    fiddle(B, "i_lead", line(C, -3, "14 1 B4 .85 | 15 1 G#4 .85"), 5); fiddle(B, "i_lead", line(C, -2, VIOLIN[0]), 11); fiddle(B, "i_lead", line(C, -1, "0 2 C5 .95 | 2 1 F5 .85 | 3 3 F5 1. ~ | 6 1 E5 .85 | 7 1 C5 .9 | 8 2 B4 .95 | 10 1 E5 .85 | 11 1 B4 1. | 12 1 G#4 .9 | 13 1 B4 .9 | 14 1 D5 .95 | 15 1 G#5 1."), 17)
    for b, h in ((-2, "Am G"), (-1, "F E7")):
        H = h.split()
        for s in range(16):
            t = C.t(b, s); x = H[s // 8]; r = nn(ROOT[x]); r = r + 12 if r < 28 else r
            if s % 4 == 2: B.add("i_acc", accord([q + 12 for q in ns(CH[x])], .11, .9, s, .1), t - .006)
            if s % 4 == 0: B.add("i_kick", st(far(kick(51., 70, 120, .024, .006, .05, .05, .3, 1.4, 0., .0, "f"), 170)), t); B.add("i_wood", st(S.play("cb_pz", r if s % 8 == 0 else r + 7, .3, 1., s, .08, tilt=False)), t - .005)
            if s % 4 in (2, 3): B.add("i_bass", roller(r, C.d(b, s, 1) * .8, None, None, (.9, .7)[s % 4 - 2], 200, 700, .04, .2, 1.7, .9), t)
            if s % 2 == 0: B.add("i_hat", st(tam((.5, 1., .5, 1.)[s // 2 % 4], s), .35), t - .004)
            if s % 8 == 4: B.add("i_snap", clap(s, 1., .8, .3, 0., 0.), t)
    for i, s in enumerate((12, 13, 14, 15)): B.add("i_drum", st(rope(.5 + .15 * i, i, 1), .1), C.t(-1, s))
    B.add("i_bell", st(bell(nn("E6"), 1., 1, .5), .3), C.t(-2, 0)); B.add("i_bell", st(bell(nn("A6"), .7, 1, .5), -.3), C.t(-2, 3)); B.add("i_bell", st(bell(nn("C6"), 1., 1, .5), .3), C.t(-1, 0))


SPEC = {"_": dict(t60=1.2),
    "kick": dict(l=-11.9), "bass": dict(l=-13.4, hp=32, mono=1, dip=(.92, .035, .035), eq=(("peak", 190, .8, 1.), ("highshelf", 1500, .7, -1.5))), "wood": dict(l=-24, hp=80, dip=(.6, .02, .05)), "impact": dict(l=-23, hp=32),
    "clap": dict(l=-22.2, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-13), "hats": dict(l=-27.5, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "tamb": dict(l=-33, hp=3500), "snare": dict(l=-26.5, hp=180, room=-13), "tom": dict(l=-23.5, hp=60, room=-12), "cym": dict(l=-32, hp=500, hall=-14), "bell": dict(l=-31, hp=900, hall=-11),
    "lead_d": dict(l=-12.6, soft=9, hp=230, eq=(("peak", 500, .8, -1.5), ("peak", 1700, .8, 1.), ("peak", 3200, .7, -2.), ("highshelf", 6500, .7, -2.5)), dip=(.12, .02, .06), hall=-17, room=-14, echo=-25),
    "lead": dict(l=-13.6, soft=10, hp=230, eq=(("peak", 500, .8, -1.5), ("peak", 1700, .8, 1.5), ("peak", 3200, .7, -2.), ("highshelf", 6500, .7, -2.5)), dip=(.12, .02, .06), hall=-17, room=-14, echo=-25), "low": dict(l=-20, hp=170, room=-14, dip=(.3, .02, .06)), "saw": dict(l=-21.5, hp=300, lp=6000, wide=2., dip=(.3, .02, .08)),
    "reeds": dict(l=-15.6, hp=200, eq=(("peak", 2800, .8, -2.),), hall=-17, room=-14), "acc": dict(l=-24, hp=260, dip=(.4, .02, .06), room=-14, eq=(("peak", 2800, .8, -2.),)), "pizz": dict(l=-25, hp=260, hall=-14), "run": dict(l=-22.5, hp=120, room=-13, dip=(.6, .02, .07)),
    "i_lead": dict(l=-15.0, hp=200, eq=(("highshelf", 5000, .7, 2.),), hall=-14), "i_acc": dict(l=-23, hp=260, hall=-14), "i_wood": dict(l=-20.5, hp=50, hall=-18), "i_bass": dict(l=-20.5, hp=32, mono=1), "i_kick": dict(l=-19.5, hp=30, mono=1), "i_hat": dict(l=-31, hp=2500), "i_snap": dict(l=-26, hp=300, hall=-13), "i_drum": dict(l=-26, hp=160, hall=-14), "i_bell": dict(l=-29, hp=900, hall=-11)}
