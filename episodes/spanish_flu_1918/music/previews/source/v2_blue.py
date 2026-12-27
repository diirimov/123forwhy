"""V2 THE BLUE DEATH: 134 BPM, B flat minor. The kick stands on every beat, bass, rim and tune pull against it in 3 + 3 + 2: that pull is the groove. The tune rocks on the blue note (F, E natural, F) and circles without an end; the second time it climbs a fourth. Staccato strings, an old upright, low strings that answer."""
from flu import *
NAME, BPM = "SPANISH_FLU_V2_BLUE_DEATH", 134
C = Clock(BPM, 9, 12, .515)
LUFS = -10.6
LEAD = {0: "0 3 F5 1. | 3 3 E5 .9 | 6 2 F5 1. | 8 3 Db5 .85 | 11 1 Bb4 .95 | 12 2 C5 .85 | 14 2 Db5 .95",
        1: "0 3 F5 1. | 3 3 E5 .9 | 6 2 Db5 .95 | 8 3 Bb4 1.",
        2: "0 3 Bb5 1. | 3 3 A5 .9 | 6 2 Bb5 1. | 8 3 Gb5 .85 | 11 1 Eb5 .95 | 12 2 F5 .85 | 14 2 Gb5 .95",
        3: "0 3 A5 1. | 3 3 Gb5 .9 | 6 2 F5 1. | 8 3 Eb5 .85 | 11 1 C5 .9 | 12 2 A4 .9 | 14 2 C5 .95"}
FORM = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3]
CH = {"Bbm": "F4 Bb4 Db5", "Ebm": "Gb4 Bb4 Eb5", "F7": "A4 C5 Eb5"}
HARM = {0: "Bbm", 1: "Bbm", 2: "Ebm", 3: "F7"}; ROOT = dict(Bbm="Bb1", Ebm="Eb2", F7="F1")
REPLY = {1: "10 1 F3 .8 | 11 1 F3 .85 | 12 1 Ab3 .9 | 13 1 A3 1. | 14 2 Bb3 1.", 3: ""}
REPLY2 = {5: "10 1 F5 .8 | 11 1 E5 .85 | 12 1 F5 .9 | 13 1 A5 1. | 14 2 Bb5 1."}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]


def strings(e, i=0):
    """violins, a solo fiddle in front of them, cellos an octave below; everything off the string (a bowed layer underneath made it sound like a synthesizer)"""
    return mixin((spic(e["m"], 1., i, "vn"), 1., 0), (st(S.play("vsolo_sp", e["m"], .4, 1., i, .1, tilt=False), .05), .7, 0), (spic(e["m"] - 12, 1., i, "vc", p=.3), .55, 60)) * e["v"]


def play():
    B = Bus(C.n); k = kick(43.7, 112, 380, .022, .0055, .058, .052, .31, 1.95, .38, .28, "f2")
    for t in KICKS: B.add("kick", k, t)
    for b in range(C.bars):
        f = FORM[b]; c = HARM[f]; r = nn(ROOT[c]); up = r + 12; fifth = nn(dict(Bbm="F4", Ebm="Bb4", F7="C5")[c])
        P = [(2, .8, r, .5), (3, 1.5, r, 1.), (5, .8, up, .72), (6, 1.7, r, 1.), (10, .8, r, .5), (11, 1.4, r, 1.), (13, .8, r + 10, .75), (14, 1.7, up, .95)] if b % 2 == 0 else [(2, .8, r, .5), (3, 1.5, r, 1.), (6, 1., r, 1.), (7, .8, up, .75), (10, .8, r, .6), (11, 1.4, up, .95), (14, .9, r + 7, .9), (15, .8, r + 10 if f == 1 else r + 4, .85)]
        for s, l, m, v in P: d = C.d(b, s, l) * .92; B.add("bass", both((deep(m, d, v=v), .8), (donk(m, d, v=v), .55)), C.t(b, s))
        for s in (4, 12): B.add("clap", clap(b * 2 + s // 12), C.t(b, s))
        for s, v in ((3, .9), (6, 1.), (11, .9), (14, 1.)): B.add("rim", st(cross(v, s + b, 2), (.4, -.4)[s % 2]), C.t(b, s)); B.add("rim", st(block(v * .55, s, -5), (.4, -.4)[s % 2]), C.t(b, s))
        for s in range(16):
            v = (.45, .30, .0, .55)[s % 4]
            if v: B.add("hats", st(hat(v, s + b), -.28), C.t(b, s))
            if s % 4 == 2: B.add("hats", st(hat(.95, s + b, True), .15), C.t(b, s))
            B.add("shaker", st(shaker((.45, .3, .85, .5)[s % 4], s + b), .5), C.t(b, s) - .005)
        for s, v in grid(".......4.4.....5" if b % 4 != 3 else ".......4.4..5.68"): B.add("snare", st(ghost(v, s + b), .1), C.t(b, s))
        for i, e in enumerate(line(C, b, LEAD[f])):
            B.add("lead", strings({**e, "m": e["m"] - 12}, b * 2 + i), e["t"]); b < 4 or B.add("lead", spic(e["m"], e["v"], b + i, "vn", .42, .6), e["t"], .8);          # low and dark first; from the second phrase on the violins open the octave above
            B.add("keys", upright(e["m"], e["d"] * .85, e["v"], i + b, .2, .7, .5, .1, .03), e["t"]); B.add("weight", pluck(e["m"], e["d"] * .82, e["v"], 5000, .095, 480, .10, .3, .2), e["t"])
        for i, e in enumerate(line(C, b, REPLY.get(f, "") if b not in REPLY2 else REPLY2[b])):
            if b in REPLY2: B.add("reply", upright(e["m"] + 12, e["d"], e["v"], i, .22, 0., .6, .1, .03), e["t"], .9)
            else: B.add("reply", spic(e["m"], e["v"], i, "vc", .45, .35), e["t"]); B.add("reply", spic(e["m"] + 12, e["v"], i, "va", .4, .5), e["t"], .7)
        for s, v in grid("..75..75..75..76"):                              # the engine of the strings: two short strokes after every kick
            for j, m in enumerate(ns(CH[c])): s == 3 and f < 3 and m == fifth or B.add("engine", spic(m - 12, v, s + j + b, ("vc", "va", "va")[j], .26, (-.5, .1, .55)[j], False), C.t(b, s) + .002 * j)
        for s in (3, 6, 11, 14): B.add("stab", stab([m for m in ns(CH[c]) if not (s == 3 and f < 3 and m == fifth)], C.d(b, s, 1.3), (.9, 1.)[s % 2 == 0], 3400, .08), C.t(b, s))
        if b % 4 == 3: press(lambda y, t, g: B.add("rope", y, t, g), C.t(b, 13), C.t(b + 1, 0), .4, .9, 5, lambda v, i, p: rope(v, i, -3, True))
    B.add("impact", boom(45, .9), C.t(0)); B.add("impact", crash(.45), C.t(0)); B.add("impact", crash(.22, 2.), C.t(4)); B.add("brass", bones(ns("Bb1 F2 Bb2"), .34, 1., 1, False, None), C.t(0)); B.add("brass", bones(ns("Bb1 F2"), .25, .8, 2, False, None), C.t(4))
    opening(B); return B


def opening(B):
    """an upbeat and two bars: an old upright in an empty ballroom plays the tune, low strings breathe in eighths, a tick that never stops"""
    for j, m in enumerate(ns("Bb1 F2 Bb2")): B.add("i_low", spic(m + 12 if m < 36 else m, 1., j, "vc", .5, .3), .002)
    for i, (s, x) in enumerate(((12, "Bb4"), (14, "C5"), (15, "Db5"))): B.add("i_keys", upright(nn(x), .2, .95, i, .3, .5, .5, .0, .04), max(C.t(-3, s), .002))
    for b, tx in ((-2, LEAD[0]), (-1, "0 3 F5 1. | 3 3 E5 .9 | 6 2 F5 1. | 8 2 A5 .9 | 10 2 Bb5 1. | 12 2 C6 1. | 14 1 Eb6 .95 | 15 1 E6 1.")):
        for i, e in enumerate(line(C, b, tx)): B.add("i_keys", upright(e["m"], e["d"], e["v"], i, .34, .5, .5, .0, .04, .35), e["t"])
        for s in range(0, 16, 2):
            c = "Bbm" if b == -2 or s < 8 else "F7"
            for j, m in enumerate(ns(CH[c])): B.add("i_strings", spic(m - 12, (.95, .6)[s % 4 // 2] * (1 if b == -2 else 1 + .03 * s), s + j, ("vc", "va", "vn")[j], .3, (-.6, .2, .6)[j], False), C.t(b, s))
            if s % 8 == 0: m = nn(ROOT[c]); B.add("i_low", spic(m + 12 if m < 36 else m, 1., s, "vc", .5, .25), C.t(b, s)); B.add("i_bass", slap(m, C.d(b, s, 6), 1., s), C.t(b, s))
            B.add("i_tick", st(block(.9 if s % 4 else 1., s, 3 if s % 4 else 8), .45), C.t(b, s)); B.add("i_tick", st(shaker(.8, s), -.45), C.t(b, s + 1))
        for s, v in ((0, 1.), (6, .7), (8, .9), (14, .7)): B.add("i_drum", bdrum(v, s, 0, .4), C.t(b, s))
    press(lambda y, t, g: B.add("i_roll", y, t, g), C.t(-1, 12), C.t(0), .25, 1., 8, lambda v, i, p: rope(v, i, -3, True))


SPEC = {"_": dict(t60=1.3),
    "kick": dict(l=-13.0), "bass": dict(l=-13.0, hp=34, mono=1, dip=(.92, .035, .06), eq=(("peak", 210, .8, .5),)), "impact": dict(l=-22, hp=30),
    "clap": dict(l=-20.8, soft=13, hp=160, eq=(("highshelf", 6000, .7, -3.),), room=-14), "rim": dict(l=-25, hp=350, room=-13), "hats": dict(l=-27, hp=5000, eq=(("highshelf", 11000, .7, -3.),)), "shaker": dict(l=-35, hp=4000), "snare": dict(l=-28, hp=200, room=-12), "rope": dict(l=-26, hp=110, room=-12), "brass": dict(l=-21, hp=50, room=-12),
    "lead": dict(l=-11.6, soft=11, hp=230, eq=(("peak", 470, .8, -3.), ("peak", 2300, .7, 2.), ("highshelf", 6500, .7, -3.)), dip=(.12, .02, .06), hall=-16, room=-15, echo=-22), "keys": dict(l=-18.5, hp=300, eq=(("peak", 600, .8, -2.),), hall=-14, echo=-18, dip=(.12, .02, .06)), "weight": dict(l=-17.5, hp=300, dip=(.3, .02, .08)),
    "reply": dict(l=-19.5, hp=140, room=-13, hall=-15), "engine": dict(l=-23.5, hp=160, eq=(("peak", 400, .8, -2.),), room=-15, dip=(.35, .03, .09)), "stab": dict(l=-25.5, hp=350, dip=(.4, .03, .1), hall=-14),
    "i_keys": dict(l=-18.5, hp=180, lp=8000, room=-10, hall=-11, echo=-18), "i_strings": dict(l=-18.3, hp=150, room=-12, hall=-13), "i_low": dict(l=-22, hp=55, hall=-14), "i_bass": dict(l=-22, hp=40), "i_tick": dict(l=-31, hp=500, room=-10), "i_drum": dict(l=-26.5, hp=36, room=-12), "i_roll": dict(l=-27, hp=100, room=-10)}
