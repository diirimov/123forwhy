"""V3 THE BROKEN MUSIC BOX: 130 BPM, E minor under a tune that thinks it is in G major. A music box plays a falling lullaby in threes against the four of the kick (3+3+2+2+2+4): B, G, E, F sharp, G ... and stops on a tooth that is wrong, A sharp, which pulls back to the first note: the loop never closes. Elastic bass, plucked bounce, clockwork ticks.
After the shout the cylinder slips: every tooth keeps the fault it has (bent, buzzing), the wrong note becomes the root of a chord, the tune stays."""
from hall_inst import *
NAME, BPM = "ITALIAN_HALL_V3_BROKEN_MUSIC_BOX", 130
C = Hall(BPM, 3.80, 15, .54)
FIRE = (6, 12)
LUFS = -10.6
A = "0 3 B5 1. | 3 3 G5 .92 | 6 2 E5 .92 | 8 2 F#5 .95 | 10 2 G5 .92 | 12 4 A#5 1."
BOX = {0: A, 1: "0 3 B5 1. | 3 3 G5 .92 | 6 2 E5 .92 | 8 2 D5 .95 | 10 2 F#5 .92 | 12 4 E5 1.", 2: A, 3: "0 3 A5 1. | 3 3 F#5 .92 | 6 2 D#5 .92 | 8 2 E5 .95 | 10 2 F#5 .92 | 12 2 B5 1. | 14 2 A#5 .9",
       4: A, 5: "0 3 B5 1. | 3 3 D6 .95 | 6 2 B5 .92 | 8 2 A5 .95 | 10 2 G5 .92 | 12 4 E5 1.", 6: "0 3 B5 1. | 3 3 A5 .92 | 6 2 F#5 .92 | 8 2 E5 .95 | 10 2 D#5 1.",
       7: A, 8: "0 3 A#5 1. | 3 3 G5 .92 | 6 2 F5 .92 | 8 2 D5 .95 | 10 2 F5 .95 | 12 4 A#5 1.", 9: A, 10: "0 3 A5 1. | 3 3 F#5 .92 | 6 2 D#5 .92 | 8 2 F#5 .95 | 10 2 A5 .92 | 12 2 C6 1. | 14 2 A#5 .95"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 7, 8, 9, 10]
HARM = {0: "Em", 1: "G", 2: "C7", 3: "B7", 4: "Em", 5: "G", 6: "B7", 7: "Em", 8: "Bb", 9: "C7", 10: "B7"}
CH = dict(Em="G3 B3 E4", G="G3 B3 D4", C7="G3 B3 E4", B7="F#3 A3 D#4", Bb="F3 Bb3 D4"); RT = dict(Em="E1", G="G1", C7="C2", B7="B1", Bb="Bb1"); FIF = dict(Em="B1", G="D2", C7="G1", B7="F#1", Bb="F2")
KICKS = C.kicks()


def play():
    B = Bus(C.n); k = kick(47., 88, 270, .028, .007, .092, .085, .44, 1.75, .26, .22, "h3"); kd = kick(46., 104, 320, .028, .007, .096, .088, .45, 2.2, .34, .26, "h3d")
    for t in KICKS: B.add("kick", k if t < C.t(7) - .01 else kd, t)
    for b in range(C.bars):
        f = FORM[b]; h = HARM[f]; dark = b >= 7; w = .0 if not dark else min(.55 + .09 * (b - 7), 1.); stop = 12 if b == 6 else 99; nx = RT[HARM[FORM[min(b + 1, C.bars - 1)]]]; r, q = RT[h], FIF[h]; up = "%s%d" % (r[:-1], int(r[-1]) + 1)
        bl = f"2 1.8 {r} 1. <{q} | 5 .7 {up} .75 | 6 2.4 {r} 1. | 10 2.7 {q} 1. | 14 1.9 {r} 1. >{nx}" if not dark else f"2 1.7 {r} 1. | 5 .7 {up} .85 | 6 1.7 {r} 1. >{q} | 9 .7 {up} .75 | 10 1.7 {q} 1. >{r} | 13 .7 {up} .85 | 14 1.9 {r} 1. >{nx}"
        for i, e in enumerate(line(C, b, bl)):
            if e["s"] >= stop: continue
            m = e["m"] + 12 if e["m"] < 28 else e["m"]; sh = m - e["m"]
            B.add("bass", elastic(m, e["d"] * .93, None if e["to"] is None else e["to"] + (12 if e["to"] < 28 else 0), None if e["frm"] is None else m - 5, e["v"], 2.7 if not dark else 3.8, .075, .5, 1.0, 1.9 if not dark else 2.5), e["t"]); B.add("wood", st(stand(m, e["d"] * .8, e["v"], i + b)), e["t"] - .004)
        L = line(C, b, BOX[f])
        for i, e in enumerate(L):
            sag = 0. if not dark else (.9 if e["s"] in (3, 12) else .35) * w; B.add("lead" if not dark else "lead_d", box(e["m"], min(e["d"] * 1.7, 1.0), e["v"], b * 3 + i, w, sag), e["t"] - .001)
            B.add("pluck", pizz(e["m"] - 12, e["v"], b + i, .30), e["t"] - .007)
            B.add("saw", saws(e["m"] - 12, e["d"] * .75, e["v"], e["m"] - 11 if dark and e["s"] == 12 else None, 420, 1900 if not dark else 3100, .10, .3), e["t"])
            if dark and e["l"] >= 3: B.add("harm", box(e["m"] - 6 if e["s"] == 0 and f == 7 else e["m"] - 12, .6, .7, i, w, .5), C.t(b, e["s"] + 1.5 if e["l"] == 3 else e["s"] + 2))       # the broken mechanism plucks a second time
        if f in (1, 5) or dark and b % 2 == 0:                         # somebody answers the box
            for i, e in enumerate(line(C, b, "13 1 G4 .8 | 14 1 B4 .9 | 15 1 D5 1." if not dark else "13 1 D4 .9 | 14 1 F4 .9 | 15 1 Bb4 1.")): B.add("harp", st(S.play("harp", e["m"], .35, 1., i, .2, tilt=False), (-.4, 0, .4)[i]), e["t"] - .003); B.add("harp", pizz(e["m"], .8, i, .3), e["t"] - .006)
        c = ns(CH[h]); arp = [c[0] + 12, c[2] + 12, c[1] + 12, c[2] + 12]
        for i, (s, v) in enumerate(grid("..7..67...7..67." if not dark else "..7.67.7..7.67.7")):
            if s < stop: x = arp[(i + b) % 4]; B.add("kal", st(S.play("kal", x, .22, v, s + b, .12, [(0, .5 * w), (.05, 0)], tilt=False), (-.55, .55)[i % 2]), C.t(b, s) - .003); B.add("kal", st(S.play("harp", x, .22, v, s + b, .12, tilt=False), (.5, -.5)[i % 2]), C.t(b, s) - .003, .6)
        for s, v in grid("...8..8....8..8."):
            if s < stop: B.add("stab", stab([x + 12 for x in c], .09, v * .9, 2200 if not dark else 3400, .06, 420), C.t(b, s))
        if b in (3, 4, 5) or dark:                                     # the orchestra peeps through the door
            for s, v in grid({3: "............7.8.", 4: "7.....6.........", 5: "7.....6.....7.8."}.get(b, "..8..7....8..7.." if b % 2 else "..8..7....7..89.")):
                for j, x in enumerate(c): B.add("str", spic(x + (12 if not dark else 0), v, s + j, ("va_sp", "vn_sp") if x + 12 * (not dark) < 74 and x + 12 * (not dark) >= 55 else ("va_sp",), .3), C.t(b, s) - .012)
                if dark: B.add("str", st(S.play("kc_st", c[0] - 12, .22, 1., s + b, .1, tilt=False)), C.t(b, s) - .012, v * 1.6)
        for s in (4, 12):
            if s < stop: B.add("clap", clap(b * 2 + s // 12, 1. if dark else .95, .8, .55 if not dark else .9, 0., .6 if not dark else .2), C.t(b, s))
        for s in range(min(16, stop)):
            if s % 4 == 2: B.add("hats", st(hat(1., s + b, True, .95), .2), C.t(b, s))
            elif s % 2 == 1 and (dark or s % 4 == 3): B.add("hats", st(hat(.42 if s % 4 == 1 else .55, s + b, False, .95), -.25), C.t(b, s))
            B.add("shaker", st(shaker((.4, .3, .8, .5)[s % 4], s + b), -.45), C.t(b, s) - .004)
            if s % 2 == 0: B.add("clock", st(tick((.9, .5, .7, .5)[s % 8 // 2], s // 2 % 2, (7, 3)[s // 2 % 2]), (-.6, .6)[s // 2 % 2]), C.t(b, s))
        for s, v in grid(".....7.......7.5" if not dark else ".5...7.5.5...757"):
            if s < stop: B.add("cog", st(cog(v, s + b, (0, 4, -3)[s % 3]), (.5, -.5)[s % 2]), C.t(b, s))
        for s, v in grid({3: "..........4.4567", 6: "..4...4.4.6.7890", 10: "..5..5..5.6.6788"}.get(f, "..3....4..3....4" if not dark else "..5..5.6..5..5.6")):
            if s < stop: B.add("ghost", st(hp(S.drum("sn_g" if v < .62 else "sn", v, idx=s + b), 180) * v, (-.2, .2)[s % 2]), C.t(b, s))
        if dark:
            for s, v in grid("..........7..8.." if b % 2 else "......7.......8."): B.add("tom", st(S.drum("tom_l", .95, pitch=(-1, 1)[s % 2], idx=s, length=.28) * v, .2), C.t(b, s))
        if b in (0, 4, 7, 11): B.add("cym", cym(1., b), C.t(b, 0))
        if not dark and b % 2 == 0: B.add("sleigh", st(sleigh(1., 2), -.4), C.t(b, 14)); B.add("sleigh", st(sleigh(.7, 0), -.4), C.t(b, 15))
    for i, s in enumerate((14, 14.5, 15, 15.5)): B.add("cogf", st(cog(1., i, 3 * i)), C.t(6, s)); B.add("cogf", st(tick(1., i, 7 - 2 * i)), C.t(6, s))
    if "lead_d" in B: B["lead_d"] = wobble(ringmod(B["lead_d"], 31., .10), .0010, .9, .00016, 8.7)
    for b in (0, 7): B.add("impact", boom(47, .9), C.t(b)); B.add("impact", st(big(1., 0, 0, .8)), C.t(b))
    opening(B); return B


def opening(B):
    """under the narrator: the box turns, the clockwork ticks, a soft kick and the elastic bass already bounce"""
    for b, tx in {-3: "15 1 A#5 .8", -2: A, -1: "0 3 A5 1. | 3 3 F#5 .92 | 6 2 D#5 .92 | 8 2 E5 .95 | 10 2 F#5 .92 | 12 2 D#5 .95 | 14 2 A#5 1."}.items():
        for i, e in enumerate(line(C, b, tx)): B.add("i_lead", box(e["m"], min(e["d"] * 1.8, 1.0), e["v"], i + 9), max(e["t"], 0)); B.add("i_pluck", pizz(e["m"] - 12, e["v"], i, .30), max(e["t"] - .007, 0))
    for b, h, r, q in ((-2, "Em", "E2", "B1"), (-1, "B7", "B1", "F#2")):
        for i, e in enumerate(line(C, b, f"2 1.6 {r} 1. | 6 1.6 {r} .9 | 10 1.6 {q} 1. | 14 1.6 {r} .9")): B.add("i_bass", elastic(e["m"], e["d"] * .9, None, None, e["v"], 1.6, .09, .6, 1.), e["t"]); B.add("i_wood", st(stand(e["m"], e["d"], 1., i)), e["t"])
        for s in range(16):
            t = C.t(b, s)
            if s % 2 == 0: B.add("i_clock", st(tick((.9, .5, .7, .5)[s % 8 // 2], s // 2 % 2, (7, 3)[s // 2 % 2]), (-.5, .5)[s // 2 % 2]), t)
            if s in (5, 13): B.add("i_clock", st(cog(.8, s), .4), t)
            if s % 4 == 2: B.add("i_hat", st(hat(.8, s, True, .95), .2), t); [B.add("i_kal", st(S.play("kal", x + 12, .2, .8, s + j, .12, tilt=False), (-.4, 0, .4)[j]), t) for j, x in enumerate(ns(CH[h]))]
            if s % 4 == 0: B.add("i_kick", st(far(kick(47., 70, 120, .024, .006, .05, .05, .3, 1.4, 0., .0, "f"), 170)), t)
            if s % 8 == 4: B.add("i_snap", clap(s, 1., .2, .2, 0., 1.), t)
    for i, s in enumerate((12, 13, 14, 15)): B.add("i_hat", st(hp(S.drum("sn", .45 + .12 * i, idx=i), 180), .1), C.t(-1, s), .4 + .12 * i)


SPEC = {"_": dict(t60=1.2),
    "kick": dict(l=-11.6), "bass": dict(l=-13.2, hp=30, mono=1, dip=(.90, .035, .05), eq=(("peak", 210, .8, 1.), ("highshelf", 1200, .7, -1.5))), "wood": dict(l=-23, hp=70, dip=(.8, .02, .05)), "impact": dict(l=-23, hp=32),
    "clap": dict(l=-22, soft=13, hp=170, eq=(("highshelf", 6000, .7, -3.),), room=-13), "hats": dict(l=-28, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "shaker": dict(l=-35, hp=4000), "clock": dict(l=-32, hp=600, room=-14), "cog": dict(l=-32, hp=700, room=-14), "cogf": dict(l=-25, hp=500, room=-12), "harp": dict(l=-22, hp=180, hall=-13, room=-14), "sleigh": dict(l=-34, hp=2600), "ghost": dict(l=-28.5, hp=180, room=-13), "tom": dict(l=-25, hp=60, room=-12), "cym": dict(l=-33, hp=500, hall=-14),
    "lead": dict(l=-16.4, soft=9, hp=260, eq=(("peak", 900, .7, 1.5), ("peak", 3200, .8, -2.), ("highshelf", 7000, .7, -3.)), hall=-16, room=-15, echo=-21), "lead_d": dict(l=-14.0, soft=8, hp=240, eq=(("peak", 900, .7, 2.), ("highshelf", 6000, .7, -3.)), hall=-16, room=-14, echo=-21), "harm": dict(l=-25, hp=300, hall=-14),
    "pluck": dict(l=-18, soft=10, hp=180, room=-14, eq=(("peak", 1400, .8, 2.),)), "saw": dict(l=-20.5, hp=250, lp=5000, wide=2., dip=(.3, .02, .08)), "kal": dict(l=-21.5, hp=250, room=-13, echo=-22, dip=(.3, .02, .06)), "stab": dict(l=-24, hp=260, wide=2., dip=(.5, .02, .08), room=-16), "str": dict(l=-20, hp=150, hall=-13, eq=(("highshelf", 5500, .7, -2.),)),
    "i_lead": dict(l=-17.4, hp=240, eq=(("peak", 3200, .8, -1.),), hall=-14), "i_pluck": dict(l=-20.5, hp=180, hall=-15), "i_kal": dict(l=-25, hp=250, hall=-14), "i_wood": dict(l=-21.5, hp=50), "i_bass": dict(l=-18.8, hp=32, mono=1), "i_kick": dict(l=-19.5, hp=30, mono=1), "i_hat": dict(l=-31, hp=2500), "i_snap": dict(l=-27, hp=400, hall=-13), "i_clock": dict(l=-29, hp=600, hall=-16)}
