"""V5 HYPNOTIC DANCE: 132 BPM, D minor, straight.
One note that will not move. The first synth hammers a pinned F, each time with a soft pick-up a sixteenth early, in groups of five, five and six over a floor that counts in fours; underneath, the bass walks down D, C sharp, C, B, and every step gives the same F another meaning. The second synth, wide and gliding, answers: it climbs a major chord as if everything were fine, and comes down a diminished one."""
from band import *
from tunes import V5 as T
NAME, BPM = "NODDING_V5_HYPNOTIC_DANCE", T["bpm"]; C = Clock(BPM, 8, 14, .5); LUFS, NARR = -10.8, "a"
LEAD = {**T["lead"], 4: T["lead"][0], 5: T["lead"][1],
        6: "0 1.5 F5 1. | 2 .9 A#4 .7 | 3 .9 D5 .8 | 4 .8 F5 .55 | 5 1.5 F5 1. | 7 .9 A#4 .7 | 8 .9 D5 .8 | 9 .8 F5 .55 | 10 1.5 F5 1. | 12 .9 A#4 .7 | 13 1.5 G5 .95 | 15 .9 D5 .7",
        7: "0 1.5 E5 1. | 2 .9 A4 .7 | 3 .9 C#5 .8 | 4 .8 E5 .55 | 5 1.5 E5 1. | 7 .9 A4 .7 | 8 .9 C#5 .8 | 9 .8 E5 .55 | 10 1.5 E5 1. | 12 .9 A4 .7 | 13 1.5 G5 .95 | 15 .9 E5 .7"}
ANSWER = {2: T["lead2"][0], 3: T["lead2"][1], 6: "0 4.6 A#4 1. | 5 4.6 D5 1. | 10 6 F5 1.", 7: "0 4.6 E5 1. | 5 4.6 C#5 1. | 10 3 A4 1. | 13 1.4 A#4 .8 | 14.5 1.4 A4 .9"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5]; ROOT = {0: "D2", 1: "C#2", 2: "C2", 3: "B1", 4: "D2", 5: "C#2", 6: "A#1", 7: "A1"}; FIFTH = {0: "A1", 1: "A#1", 2: "A1", 3: "G#1", 4: "A1", 5: "A#1", 6: "F2", 7: "E2"}
CH = {0: "F3 A3 D4", 1: "F3 A#3 C#4", 2: "F3 A3 C4", 3: "F3 G#3 B3 D4", 6: "F3 A#3 D4", 7: "G3 A3 C#4"}; CH |= {4: CH[0], 5: CH[1]}
def bassline(f):
    r, q = ROOT[f], FIFTH[f]; up = r[:-1] + str(int(r[-1]) + 1); return f"1 .9 {r} .6 | 2 .9 {r} 1. | 3 .9 {r} .75 | 5 .9 {r} .6 | 6 .9 {up} .9 | 7 .9 {r} .75 | 9 .9 {r} .6 | 10 .9 {r} 1. | 11 .9 {q} .8 | 13 .9 {r} .6 | 14 .9 {up} .95 | 15 .9 {q} .85"
BASS = {f: bassline(f) for f in ROOT}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
P = dict(lead=[('patches_3rdparty/Vospi/Plucks/Popcorn Pluck', 0, 0), ('patches_factory/Polysynths/Megasynth 2', 0, -2)], lead2=[('patches_factory/Leads/Later', 0, 0), ('patches_3rdparty/Giana Brotherz/Leads/Synth Surfer', 0, -2)], bass=[('patches_3rdparty/Nick Moritz/Basses/Striply Saw', 0, 0), ('patches_3rdparty/Luna/Basses/Chonky Analog Bass 1', 0, -5)], pad=[('patches_factory/Polysynths/Juno-60 Strings', 0, 0)])


def play():
    B = Bus(C.n); FO = FORM[: C.bars]; k = kick(55, .27, .28, .22, g=1.25)
    for t in KICKS: B.add("kick", k, t)
    L = evs(C, LEAD, FO); I = evs(C, {0: LEAD[0], 1: LEAD[1]}, [0, 1], -2); y = stack(P["lead"], L, C, BPM); g = np.ones(C.n)
    for b in range(C.bars):                                        # while the other one speaks, the first one steps back
        if FORM[b] in ANSWER: g[int(C.t(b) * SR):int(C.t(b + 1) * SR)] = db(-5.)
    g = lp(np.pad(g, (0, 0)), 30, 1); B.add("lead", y * g[:, None], 0)
    B.add("lead2", stack(P["lead2"], [e for b, f in enumerate(FO) if f in ANSWER for e in line(C, b, ANSWER[f])], C, BPM), 0)
    b = evs(C, BASS, FO); B.add("bass", stack(P["bass"], b, C, BPM), 0); B.add("sub", synth("patches_factory/Basses/Sub 3", b, C, BPM), 0); B.add("pad", stack(P["pad"], chords(C, CH, FO, ((0, 15.5, .8),)), C, BPM), 0)
    for b_ in range(C.bars):
        for i, s in enumerate((4, 12)): B.add("clap", clap(2 * b_ + i, snare=.35, bite=.35), C.t(b_, s))
        for s in range(16):
            if s % 4 == 2: B.add("hats", st(ohh(1., "hat_raw", -1, .15), .1), C.t(b_, s))
            else: B.add("hats", st(chh(s + b_, (.35, .55, 0, .7)[s % 4], "hat_yosh"), (-.3, .3)[s // 2 % 2]), C.t(b_, s))
        for s in (0, 5, 10): B.add("tick", st(rms1(hp(smp("elec_wood", 3 if s else 8, .10, .05), 400), .04), (-.5, 0., .5)[s // 5]), C.t(b_, s), 1.)        # the drums mark the fives as well
        for s in (3, 13): B.add("tick", st(rms1(hp(smp("tbd_perc_blip", 2, .06, .03), 500), .03), .2), C.t(b_, s), .5)
        if FORM[b_] in (3, 7):
            for s, v in ((11, .45), (14, .7), (15, .9)): B.add("clap", clap(b_ + s, snare=1., bite=.8), C.t(b_, s), v)
    B.add("impact", boom(46, .9), C.t(0)); B.add("impact", crash(2.), C.t(0), .45)
    B.add("i_lead", opened(stack(P["lead"], I, C, BPM), C, 800, 6500), 0); ib = evs(C, BASS, [0, 1], -2); B.add("i_bass", opened(stack(P["bass"], ib, C, BPM), C, 250, 1100), 0); B.add("i_sub", synth("patches_factory/Basses/Sub 3", ib, C, BPM), 0)
    B.add("i_pad", opened(stack(P["pad"], chords(C, CH, [0, 1], ((0, 15.5, .8),), -2), C, BPM), C, 700, 4000), 0)
    for b_ in (-2, -1):
        for s in (0, 5, 10): B.add("i_tick", st(rms1(hp(smp("elec_wood", 3 if s else 8, .10, .05), 400), .04), (-.5, 0., .5)[s // 5]), C.t(b_, s))
        for s in range(16) if b_ == -1 else range(2, 16, 4): B.add("i_hats", st(chh(s, .5 + .4 * (s % 4 == 2), "hat_yosh"), (-.3, .3)[s // 2 % 2]), C.t(b_, s))
        for s in (0, 4, 8, 12) if b_ == -2 else (0, 4, 8): B.add("i_kick", lp(k, 700), C.t(b_, s))
    for s, v in ((10, .4), (13, .6), (14, .8), (15, 1.)): B.add("i_snap", clap(s, snare=1.), C.t(-1, s), v)
    B.add("i_rise", rise(C.d(-1, 8, 8) - .01), C.t(-1, 8)); return B


SPEC = {"_": dict(t60=1.3),
    "kick": dict(l=-13.), "sub": dict(l=-19.5, lp=120, mono=1, dip=(.92, .035, .06)), "bass": dict(l=-15.5, hp=90, dip=(.8, .03, .06)), "impact": dict(l=-23, hp=34),
    "clap": dict(l=-20.5, soft=13, hp=200, room=-14, hall=-22), "hats": dict(l=-26, hp=5000, lp=14000), "tick": dict(l=-28, hp=350, room=-12, echo=-16), "pad": dict(l=-24, hp=220, wide=2, dip=(.75, .04, .20)),
    "lead": dict(l=-12., soft=10, hp=220, dip=(.12, .02, .05), echo=-17, hall=-19), "lead2": dict(l=-12.2, hp=200, dip=(.2, .02, .08), hall=-15, echo=-18),
    "i_lead": dict(l=-15.5, hp=160, echo=-13, hall=-14), "i_bass": dict(l=-20, hp=70), "i_sub": dict(l=-21, lp=120, mono=1), "i_pad": dict(l=-23, hp=200, wide=2), "i_kick": dict(l=-21), "i_tick": dict(l=-29, hp=350, room=-10), "i_snap": dict(l=-27, hp=200, room=-10), "i_hats": dict(l=-32, hp=5000), "i_rise": dict(l=-29, hp=300)}
