"""V6 DARK EURODANCE: 138 BPM, B minor, straight.
A trance hook that keeps dropping to one low note and jumping back, higher every time; Bm, G, D, F sharp under it, wide saws that breathe with the kick, and a bass that only ever plays off the beat."""
from band import *
from tunes import V6 as T
NAME, BPM = "NODDING_V6_DARK_EURODANCE", T["bpm"]; C = Clock(BPM, 8, 14, .5); LUFS, NARR = -10.8, "a"
LEAD = {**T["lead"], 4: T["lead"][0], 5: T["lead"][1],
        6: "0 1.5 B5 1. | 2 1 G5 .75 | 3 1.5 B5 .95 | 5 1 G5 .75 | 6 1.6 C#6 1. | 8 1.7 E6 1. | 10 1 G5 .75 | 11 1.5 E6 .95 | 13 1 D6 .85 | 14 1.7 B5 .95",
        7: "0 1.5 A#5 1. | 2 1 F#5 .75 | 3 1.5 C#6 .95 | 5 1 F#5 .75 | 6 1.6 D6 1. | 8 1.7 E6 1. | 10 1 F#5 .75 | 11 1.5 E6 .95 | 13 1 D6 .85 | 14 1.7 C#6 .95"}
FORM = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5]; ROOT = {0: "B1", 1: "G1", 2: "D2", 3: "F#1", 4: "B1", 5: "G1", 6: "E2", 7: "F#1"}
up = lambda r: r[:-1] + str(int(r[-1]) + 1)
BASS = {f: " | ".join(f"{s} 1.7 {r} 1. | {s + 2 if s < 14 else 15.9} .01 {r} .01" if False else f"{s} 1.6 {r} 1." for s in (2, 6, 10, 14)) for f, r in ROOT.items()}
ROLL = {f: " | ".join(f"{s} .8 {up(r)} {v}" for s, v in ((3, .8), (5, .6), (7, .8), (9, .6), (11, .8), (13, .6), (15, .9))) for f, r in ROOT.items()}
CH = {0: "B3 D4 F#4 B4", 1: "B3 D4 G4 B4", 2: "A3 D4 F#4 A4", 3: "A#3 C#4 F#4 A#4", 6: "B3 E4 G4 B4", 7: "A#3 C#4 F#4 E4"}; CH |= {4: CH[0], 5: CH[1]}
ARP = {f: " | ".join(f"{s} .8 {(up(x) if s % 8 >= 4 else x)} {.9 if s % 4 == 0 else .65}" for s, x in zip(range(16), (c.split() * 4)[:16])) for f, c in CH.items()}
KICKS = [C.t(b, s) for b in range(C.bars) for s in (0, 4, 8, 12)]
P = dict(lead=[('patches_3rdparty/Zoozither/Leads/Spacious', -1, 0), ('patches_3rdparty/TNMG/Polysynths/Synth Basics', -1, -1)], pluck=[('patches_factory/Polysynths/Notched Saws', 0, 0)], chord=[('patches_factory/Polysynths/Uni Saw FB', 0, 0), ('patches_factory/Polysynths/Megasynth 1', 0, -3)], bass=[('patches_factory/Basses/Bass 1', 0, 0), ('patches_3rdparty/Rozzer/Basses/Trance Seq Bass', 0, -3)], arp=[('patches_3rdparty/Xenofish/Plucks/Cyan Sky', 0, 0)])


def play():
    B = Bus(C.n); FO = FORM[: C.bars]; k = kick(58, .22, .50, .35, g=1.6)
    for t in KICKS: B.add("kick", k, t)
    L = evs(C, LEAD, FO); I = evs(C, {0: LEAD[0], 1: LEAD[3]}, [0, 1], -2)
    B.add("lead", stack(P["lead"], L, C, BPM), 0); B.add("pluck", stack(P["pluck"], L, C, BPM), 0); B.add("chord", stack(P["chord"], chords(C, CH, FO, ((0, 5.6, 1.), (6, 5.6, 1.), (12, 3.8, 1.))), C, BPM), 0)
    b = evs(C, BASS, FO); B.add("bass", stack(P["bass"], b, C, BPM), 0); B.add("sub", synth("patches_factory/Basses/Sub 3", b, C, BPM), 0); B.add("roll", stack(P["bass"], evs(C, ROLL, FO), C, BPM), 0); B.add("arp", stack(P["arp"], evs(C, ARP, FO), C, BPM), 0)
    for b_ in range(C.bars):
        for i, s in enumerate((4, 12)): B.add("clap", clap(2 * b_ + i, snare=.8, bite=.6), C.t(b_, s))
        for s in range(16):
            if s % 4 == 2: B.add("hats", st(ohh(1., d=.12), .1), C.t(b_, s))
            else: B.add("hats", st(chh(s + b_, (.4, .6, 0, .6)[s % 4], "hat_gem"), (-.3, .3)[s % 2]), C.t(b_, s), .8)
        if FORM[b_] in (3, 7):
            for s, v in ((10, .4), (13, .6), (14, .8), (15, 1.)): B.add("clap", clap(b_ + s, snare=1.4, bite=.8), C.t(b_, s), v)
    B.add("impact", boom(49, .8), C.t(0)); B.add("impact", crash(2.), C.t(0), .6); B.add("impact", crash(1.6), C.t(4), .3) if C.bars > 4 else None
    B.add("i_lead", opened(stack(P["pluck"], I, C, BPM), C, 1100, 8000), 0); B.add("i_saw", opened(stack(P["lead"], I, C, BPM), C, 500, 3500), 0); B.add("i_chord", opened(stack(P["chord"], chords(C, CH, [0, 3], ((0, 5.6, 1.), (6, 5.6, 1.), (12, 3.8, 1.)), -2), C, BPM), C, 400, 3000), 0)
    ib = evs(C, BASS, [0, 3], -2); B.add("i_bass", opened(stack(P["bass"], ib, C, BPM), C, 300, 1200), 0); B.add("i_sub", synth("patches_factory/Basses/Sub 3", ib, C, BPM), 0)
    for b_ in (-2, -1):
        for s in range(2, 16, 4): B.add("i_hats", st(ohh(.8, d=.10), .1), C.t(b_, s))
        for s in (0, 4, 8, 12) if b_ == -2 else (0, 4, 8): B.add("i_kick", lp(k, 800), C.t(b_, s))
    for s in range(8, 16): B.add("i_snap", clap(s, snare=1.4), C.t(-1, s), .25 + .75 * ((s - 8) / 7) ** 1.3)
    B.add("i_rise", rise(C.d(-1, 0, 16) - .01), C.t(-1, 0)); return B


SPEC = {"_": dict(t60=1.5),
    "kick": dict(l=-12.8), "sub": dict(l=-19.5, lp=130, mono=1, dip=(.92, .03, .06)), "bass": dict(l=-15.5, hp=90, dip=(.8, .03, .05)), "roll": dict(l=-23, hp=150, dip=(.6, .02, .05)), "impact": dict(l=-22, hp=34),
    "clap": dict(l=-19.5, soft=13, hp=180, room=-14, hall=-20), "hats": dict(l=-25.5, hp=5000, lp=14500), "chord": dict(l=-18.5, hp=230, wide=2.5, dip=(.7, .035, .16), hall=-18), "arp": dict(l=-25, hp=400, wide=2, dip=(.4, .02, .1), echo=-14, hall=-16),
    "lead": dict(l=-11.3, soft=10, hp=220, dip=(.18, .02, .07), echo=-18, hall=-17), "pluck": dict(l=-18.5, hp=400, echo=-16, hall=-17),
    "i_lead": dict(l=-15.5, hp=200, echo=-13, hall=-13), "i_saw": dict(l=-21, hp=200, hall=-14), "i_chord": dict(l=-21.5, hp=200, wide=2, hall=-16), "i_bass": dict(l=-21, hp=80), "i_sub": dict(l=-21.5, lp=130, mono=1), "i_kick": dict(l=-21), "i_snap": dict(l=-25, hp=200, room=-11), "i_hats": dict(l=-31, hp=5000), "i_rise": dict(l=-28, hp=300)}
