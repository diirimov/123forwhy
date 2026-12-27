"""V4 DARK BOUNCE: 134 BPM, F sharp minor with the raised seventh, swung.
A sly little tune: the same six-note wink at the start of every bar, and each time it falls somewhere else. The bass never lands with the kick: a short pick-up, then the note on the off-beat (ba-DUM, ba-DUM), and in bar 4 it takes over the hole the tune leaves."""
from band import *
from tunes import V4 as T
NAME, BPM = "NODDING_V4_DARK_BOUNCE", T["bpm"]; C = Clock(BPM, 8, 14, T["sw"]); LUFS, NARR = -10.8, "a"
LEAD = {**T["lead"], 4: T["lead"][0], 5: T["lead"][1],
        6: "0 1 C#5 1. | 3 1 C#5 .8 | 4 1.6 D5 1. | 6 1 C#5 .85 | 8 1.6 A5 1. | 10 1 G#5 .85 | 11 1.5 F#5 .9 | 13 2 E5 .95",
        7: "0 1 B4 1. | 3 1 B4 .8 | 4 1.6 D5 1. | 6 1 F5 .85 | 8 1.6 G#5 1. | 10 1 F5 .9 | 11 1 D5 .9 | 12 3 C#5 1."}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5]
BASS = {0: "2 1.7 F#1 1. | 5 .8 F#2 .75 | 6 1.7 F#1 1. | 9 .8 F#1 .7 | 10 1.7 A1 1. | 13 .8 B1 .8 | 14 1.7 C2 1.",
        1: "2 1.7 C#2 1. | 5 .8 C#2 .75 | 6 1.7 G#1 1. | 9 .8 C#2 .7 | 10 1.7 C#2 1. | 13 .8 B1 .8 | 14 1.7 G#1 1.",
        2: "2 1.7 D2 1. | 5 .8 D2 .75 | 6 1.7 A1 1. | 9 .8 D2 .7 | 10 1.7 D2 1. | 13 .8 C#2 .8 | 14 1.7 B1 1.",
        3: "2 1.7 G#1 1. | 5 .8 G#1 .75 | 6 1.7 C#2 1. | 9 .8 C#2 .7 | 10 .8 C#2 .9 | 11 .8 E2 .9 | 12 1.2 F2 1. | 13.5 .9 G#2 1. | 15 .8 C#2 1."}
BASS |= {4: BASS[0], 5: BASS[1], 6: BASS[2], 7: "2 1.7 G#1 1. | 5 .8 G#1 .75 | 6 1.7 C#2 1. | 9 .8 C#2 .7 | 10 1.7 C#2 1. | 13 .8 C#2 .9 | 14 .8 B1 .9 | 15 .8 G#1 1."}
CH = {0: "C#4 F#4 A4", 1: "B3 F4 G#4", 2: "C#4 F#4 A4", 3: "B3 F4 G#4"}; CH |= {k + 4: v for k, v in CH.items()}; CH[2] = CH[6] = "A3 D4 F#4"
KICKS = [C.t(b, s) for b in range(C.bars) for s in ((0, 4, 8) if FORM[b] in (3, 7) else (0, 4, 8, 12))]
P = dict(lead=[('patches_factory/Polysynths/Tarnce', 0, 0), ('patches_factory/Plucks/Mol', 0, -4), ('patches_3rdparty/Argitoth/Leads/Trance Lead 2', 0, -5)], top=[('patches_factory/Plucks/Woody', 1, 0)], bass=[('patches_factory/Basses/FM Slap', 0, 0)], stab=[('patches_factory/Polysynths/Reset', 0, 0)])


def play():
    B = Bus(C.n); FO = FORM[: C.bars]; k = kick(50, .25, .40, .28)
    for t in KICKS: B.add("kick", k, t)
    L = evs(C, LEAD, FO); I = evs(C, {0: LEAD[0], 1: LEAD[1]}, [0, 1], -2)
    B.add("lead", stack(P["lead"], L, C, BPM), 0); B.add("top", stack(P["top"], [e for e in L if e["bar"] % 8 >= 4 or e["s"] in (0, 4, 8)], C, BPM), 0)
    b = evs(C, BASS, FO); B.add("bass", stack(P["bass"], b, C, BPM), 0); B.add("sub", synth("patches_factory/Basses/Sub 3", b, C, BPM), 0)
    B.add("stab", stack(P["stab"], chords(C, CH, FO, ((0, .9, 1.), (8, .9, .8), (11, .9, .9))), C, BPM), 0)
    for b_ in range(C.bars):
        f = FORM[b_]
        for i, s in enumerate((4, 12)): B.add("clap", clap(2 * b_ + i), C.t(b_, s))
        if f in (3, 7):
            for s, v in ((13, .5), (14, .7), (15, .95)): B.add("clap", clap(b_ + s, snare=1.2, bite=.8), C.t(b_, s), v)
        for s in range(16):
            if s % 4 == 2: B.add("hats", st(ohh(1.), .15), C.t(b_, s))
            elif s % 2: B.add("hats", st(chh(s + b_, .55 + .2 * (s % 4 == 3)), -.25), C.t(b_, s))
            else: B.add("hats", st(chh(s + b_, .4), -.1), C.t(b_, s))
        for s, v in ((3, .8), (6, .6), (11, 1.), (14, .5)): B.add("tick", st(rms1(hp(smp("elec_wood", 7 if s != 11 else 12, .09, .05), 500), .04), .4 if s % 2 else -.4), C.t(b_, s), v)
    B.add("impact", boom(46, .7), C.t(0)); B.add("impact", crash(), C.t(0), .5); B.add("impact", crash(), C.t(8), .3) if C.bars > 8 else None
    # under the narrator: the same tune behind a filter that opens, the bass already bouncing, fingers on two and four
    B.add("i_lead", opened(stack(P["lead"], I, C, BPM), C, 900, 6000), 0); B.add("i_top", opened(stack(P["top"], I, C, BPM), C, 1200, 7000), 0)
    ib = evs(C, BASS, [0, 1], -2); B.add("i_bass", opened(stack(P["bass"], ib, C, BPM), C, 300, 1200), 0); B.add("i_sub", synth("patches_factory/Basses/Sub 3", ib, C, BPM), 0)
    for b_ in (-2, -1):
        for s in (4, 12): B.add("i_snap", st(rms1(hp(smp("perc_snap", 0, .12, .06), 400), .03)), C.t(b_, s))
        for s in range(1 if b_ == -1 else 2, 16, 2 if b_ == -1 else 4): B.add("i_hats", st(chh(s, .6 + .3 * (s % 4 == 2)), -.2), C.t(b_, s))
        for s in (0, 4, 8, 12) if b_ == -2 else (0, 4, 8): B.add("i_kick", lp(k, 900), C.t(b_, s))
    for s, v in ((12, .5), (13, .6), (14, .8), (15, 1.)): B.add("i_snap", clap(s, snare=1.2), C.t(-1, s), v * .8)
    B.add("i_rise", rise(C.d(-1, 8, 8) - .01), C.t(-1, 8)); return B


SPEC = {"_": dict(t60=.8),
    "kick": dict(l=-13.), "sub": dict(l=-19.5, lp=110, mono=1, dip=(.92, .035, .06)), "bass": dict(l=-15.5, hp=85, dip=(.75, .03, .06), eq=(("peak", 250, .8, -1.),)), "impact": dict(l=-23, hp=34),
    "clap": dict(l=-19.5, soft=13, hp=180, room=-16), "hats": dict(l=-26.5, hp=5000, lp=14000), "tick": dict(l=-31, hp=400, room=-12), "stab": dict(l=-23, hp=250, dip=(.4, .02, .08), room=-14, hall=-18),
    "lead": dict(l=-11.2, soft=10, hp=200, dip=(.12, .02, .05), room=-16, echo=-21, hall=-24), "top": dict(l=-20, hp=500, hall=-14, echo=-15),
    "i_lead": dict(l=-15.5, hp=140, room=-12, echo=-14, hall=-16), "i_top": dict(l=-23, hp=400, hall=-10, echo=-12), "i_bass": dict(l=-20, hp=70), "i_sub": dict(l=-20.5, lp=120, mono=1), "i_kick": dict(l=-21), "i_snap": dict(l=-25, hp=200, room=-10), "i_hats": dict(l=-32, hp=5000), "i_rise": dict(l=-29, hp=300)}
