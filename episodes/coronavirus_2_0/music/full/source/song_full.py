"""CORONAVIRUS 2.0, the whole song: demo A "THE SNEEZE" grown to 37 bars. 134 BPM, D minor -> F major -> D minor -> E flat minor -> (uninstalled) D minor. Loops.

One tune, seven times, and nothing else: it changes its clothes, never its face. Everything that is not the tune is made of its two smallest pieces, the breath ("ah . . ah") and the tiny sneeze (F E D C# . D).
  bars  1-4   the tune, small (the narrator speaks over bars 1-2; the big sneeze in bar 3 is the drop)
        5-8   the tune, full band                                             = the approved demo, note for note
        9-12  LOOT: the low reeds call the sneeze from the cellar, the squeeze-box answers with the tiny one; bass and hands in between
       13-16  NOSTALGIA: the tune in F major on an alto sax: 2020 was lovely, was it not
       17-18  LOADING: everything stops; ah ... ah ... (nothing)
       19-20  DLC: ah ah, ah ah, ah ah: three pairs of breaths, each higher, over a roll; the band vanishes; ah ... ah ...
       21-24  THE DANCE: the tune with everything, brass answers in the holes
       25-28  THE DOCTOR: the tune an octave down, dry, over bass, brushes of hat and fingers
       29-32  VERSION UP: the tune a semitone higher (that is what an update does), everybody
       33-36  UNINSTALL: brass, strings and bongos go in bar 33, guitar and snare in bar 34; there the tape sags back to the old key (that is what uninstalling does); bar 35 everything slams back; last tiny sneeze, last hit
       37     an empty room, one bar, and two low notes: "bless you"; then the file begins again with "ah ... ah"."""
import re
from corona import *
import song_a_approved as A
BPM, SW, UP, LUFS, CEIL, LOOP = 134, .53, 1.5, -12.5, -2.4, True
NAME = "CORONAVIRUS_2_0_MUSIC"; BARS = 37; LENGTH = BARS * 240 / BPM; IBARS = 2; FINAL = (35, 8)
N_ = "C C# D D# E F F# G G# A A# B".split(); nm = lambda m: N_[m % 12] + str(m // 12 - 1)
tr = lambda tx, k: re.sub(r"(?<![\w.])([A-G][#b]?\d)\b", lambda q: nm(nn(q.group(1)) + k), tx) if tx else tx
AH, S1, S2, S3, S4 = A.AH, A.S1, A.S2, A.S3, A.S4
SEC = dict(intro=range(0, 4), full=range(4, 8), loot=range(8, 12), nost=range(12, 16), load=range(16, 18), dlc=range(18, 20), dance=range(20, 24), doc=range(24, 28), up=range(28, 32), un=range(32, 36), tail=range(36, 37))
sec = lambda b: next((k for k, r in SEC.items() if b in r), "intro")
# ---------------------------------------------------------------- the tune
PICK = "10 1.1 A4 .85 q | 13 1.3 A4 .95 q"
LEAD = {-1: PICK}
def theme(b0, k=0, last=AH, vel=None): LEAD.update({b0: tr(S1 + AH, k), b0 + 1: tr(S2 + AH, k), b0 + 2: tr(S3, k), b0 + 3: tr(S4 + (last or ""), k)})
theme(0); theme(4, last=None); theme(20); theme(28, 1); theme(32, 1)
LEAD[23] = S4                                                                                       # the doctor's version takes its own breaths, low
LEAD[31] = tr(S4 + AH, 1)
LEAD[34] = S3; LEAD[35] = S4.replace("8 1.5 D5 1.", "8 5. D5 1. v")                                 # home again
LOW = {23: tr("10 1.1 A4 .8 q | 13 1.3 A4 .9 q", -12), 24: tr(S1 + AH, -12), 25: tr(S2 + AH, -12), 26: tr(S3, -12), 27: tr(S4, -12)}      # the doctor: chalumeau
LEAD[27] = tr(PICK, 1)
# nostalgia, F major, sax: 5 5 | 3 2 1 7 | 5 5 | 4 3 2 1 | 5 5 | 6 5 4 3 | 4 4 | (nothing) 3 2 1 7 . 1
NOST = {11: "10 1.1 C4 .85 q | 13 1.3 C4 .95 q", 12: "0 2.9 A4 1. s6 S v | 3 2.9 G4 .95 | 6 1.9 F4 .92 | 8 1.5 E4 .95 f1 | 10 1.1 C4 .8 q | 13 1.3 C4 .92 q", 13: "0 2.9 Bb4 1. s7 S v | 3 2.9 A4 .95 | 6 1.9 G4 .92 | 8 1.5 F4 .95 f1 | 10 1.1 C4 .8 q | 13 1.3 C4 .92 q",
        14: "0 2.9 D5 1. s9 S v | 3 2.9 C5 .97 | 6 1.9 Bb4 .93 | 8 1.5 A4 .95 f1 | 10 1.1 Bb3 .8 q | 13 1.3 Bb3 .95 q", 15: "3 .9 A4 1. n | 4 .9 G4 .88 | 5 .9 F4 .9 | 6 1.8 E4 1. | 8 3. F4 1. v"}
# loot: the cellar calls, the squeeze-box answers
CALL = {7: "10 1.1 A3 .85 q | 13 1.3 A3 .95 q", 8: tr(S1, -12), 9: "10 1.1 A3 .85 q | 13 1.3 A3 .95 q", 10: tr(S2, -12)}
TINY = {8: "11 .9 F5 1. | 12 .9 E5 .9 | 13 .9 D5 .9 | 14 1.7 C#5 1.", 9: "0 1.5 D5 1.", 10: "11 .9 G5 1. | 12 .9 F5 .9 | 13 .9 E5 .9 | 14 1.7 D5 1.", 11: "0 1.5 C#5 1. | 3 .9 F5 1. | 4 .9 E5 .9 | 5 .9 D5 .9 | 6 1.8 C#5 1. | 8 1.5 D5 1."}
LOAD = {16: PICK, 17: "10 1.1 E4 .8 q | 13 1.3 E4 .9 q"}
DLC = {18: "2 1.1 A4 .8 q | 5 1.3 A4 .9 q | 10 1.1 C#5 .85 q | 13 1.3 C#5 .95 q", 19: "2 1.1 E5 .92 q | 5 1.3 E5 1. q | 10 1.1 A4 .9 q | 13 1.3 A4 1. q"}
# ---------------------------------------------------------------- harmony
CH = {**A.CH, "Ebm": "F#3 A#3 D#4", "Bb7": "G#3 A#3 D4", "Abm6": "G#3 B3 F4", "Cb": "F#3 B3 D#4", "Abm": "G#3 B3 D#4", "E7": "G#3 D4 E4", "Bb7h": "G#3 D4 F4", "F": "F3 A3 C4", "C7": "G3 Bb3 E4", "Gm7": "G3 Bb3 F4", "BbM": "F3 Bb3 D4", "F/A": "A3 C4 F4", "A7s": "G3 A3 D4"}
def plan(b0, names): PLAN.update({b0 + i: q for i, q in enumerate(names)})
PLAN = {}; DM = [A.PLAN[i] for i in range(4)]; EB = [[(0, "Ebm"), (8, "Bb7")], [(0, "Abm6"), (8, "Ebm")], [(0, "Cb"), (8, "Abm")], [(0, "E7"), (6, "Bb7h"), (8, "Ebm")]]
for b0 in (0, 4, 20, 24): plan(b0, DM)
plan(8, [[(0, "Dm"), (8, "A7")], [(0, "Dm")], [(0, "Gm6"), (8, "Dm")], [(0, "A7"), (8, "Dm")]]); plan(12, [[(0, "F"), (8, "C7")], [(0, "Gm7"), (8, "F")], [(0, "BbM"), (8, "Gm7")], [(0, "C7"), (8, "F"), (12, "A7")]])
plan(16, [[(0, "Dm")], [(0, "Dm")]]); plan(18, [[(0, "A7s"), (8, "A7")], [(0, "A7")]]); plan(28, EB); plan(32, [EB[0], EB[1], DM[2], DM[3]]); plan(36, [[(0, "Dm")]]); PLAN[27] = [(0, "Eb7"), (6, "A7h"), (8, "Dm"), (10, "Bb7")]
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]; chord = lambda b, st: [nn(x) for x in CH[at(b, st)].split()]
# ---------------------------------------------------------------- bass
B0, B1s, B2, B3 = A.BASS[0], A.BASS[1], A.BASS[2], A.BASS[3]; B1 = "0 1.7 G1 1. | 2 .9 G2 .95 | 3 .9 G1 .92 | 4 1.7 Bb1 .95 | 6 .9 G2 .95 | 7 .9 C#2 .92 | 8 1.7 D2 1. | 14 .9 C3 .95 | 15 .9 A1 .95"
LOOT = "0 1.6 D2 1. | 2 .9 D3 .95 | 3 .9 D2 .92 | 5 .9 F2 .9 | 6 1.6 G2 1. | 8 1.6 A1 1. | 10 .9 A2 .95 | 11 1.4 C#2 .95 | 13 .9 E2 .92 | 14 1.6 C#2 .95"
BASS = {0: B0, 1: B1s, 2: B2, 3: B3, 4: B0, 5: B1, 6: B2, 7: B3, 8: LOOT, 9: "0 1.6 D2 1. | 2 .9 D3 .95 | 3 .9 C3 .9 | 5 .9 A2 .9 | 6 1.2 G2 1. | 8 1.6 D2 1. | 11 .9 F2 .92 | 12 .9 G2 .92 | 14 1.6 A2 1.",
        10: "0 1.6 G1 1. | 2 .9 G2 .95 | 3 .9 G1 .92 | 5 .9 Bb1 .9 | 6 1.6 C2 1. | 8 1.6 D2 1. | 10 .9 D3 .95 | 11 1.4 F2 .95 | 13 .9 G2 .92 | 14 1.6 F2 .95", 11: "0 1.6 A1 1. | 2 .9 A2 .95 | 3 .9 G2 .9 | 5 .9 E2 .9 | 6 1.2 A1 1. | 8 1.7 D2 1. | 14 .9 D2 .95 | 15 .9 E2 .95",
        12: "0 1.7 F1 1. | 2 .9 F2 .9 | 3 .9 F1 .92 | 4 1.7 A1 .95 | 6 .9 F2 .95 | 7 .9 A1 .9 | 8 1.7 C2 1. | 11 .9 C2 .92 | 12 1.7 E2 .95 | 14 .9 C3 .95 | 15 .9 F#1 .92", 13: "0 1.7 G1 1. | 2 .9 G2 .9 | 3 .9 G1 .92 | 4 1.7 D2 .95 | 6 .9 G2 .95 | 7 .9 E1 .9 | 8 1.7 F1 1. | 11 .9 F1 .92 | 12 1.7 A1 .95 | 14 .9 F2 .95 | 15 .9 A1 .92",
        14: "0 1.7 Bb1 1. | 2 .9 Bb2 .9 | 3 .9 Bb1 .92 | 4 1.7 D2 .95 | 6 .9 Bb2 .95 | 7 .9 A1 .9 | 8 1.7 G1 1. | 11 .9 G1 .92 | 12 1.7 Bb1 .95 | 14 .9 G2 .95 | 15 .9 B1 .92", 15: "0 1.1 C2 1. | 6 1.6 C2 1. | 8 1.7 F1 1. | 10 .9 F2 .95 | 11 .9 F1 .92 | 12 1.7 E2 .95 | 14 1.7 C#2 .95",
        16: "0 1.4 D2 1.", 17: "", 18: "0 .8 A1 .8 | 2 .8 A1 .85 | 4 .8 A1 .8 | 6 .8 A1 .85 | 8 .8 A1 .85 | 10 .8 A1 .9 | 12 .8 A1 .85 | 14 .8 A1 .9", 19: " | ".join(f"{i} .8 A{1 if i % 4 != 2 else 2} {.85 + .009 * i:.2f}" for i in range(0, 8)),
        24: "0 1.7 D2 1. | 2 .9 D3 .8 | 3 .9 D2 .85 | 4 1.7 A1 .95 | 7 .9 A1 .85 | 8 1.7 A1 1. | 10 .9 A2 .8 | 11 .9 A1 .85 | 12 1.7 C#2 .95 | 15 .9 E2 .85", 25: "0 1.7 G1 1. | 2 .9 G2 .8 | 3 .9 G1 .85 | 4 1.7 Bb1 .95 | 7 .9 C#2 .85 | 8 1.7 D2 1. | 10 .9 D3 .8 | 11 .9 D2 .85 | 12 1.7 C2 .95 | 15 .9 A1 .85", 26: "0 1.7 Bb1 1. | 2 .9 Bb2 .8 | 3 .9 Bb1 .85 | 4 1.7 D2 .95 | 7 .9 A1 .85 | 8 1.7 G1 1. | 10 .9 G2 .8 | 11 .9 G1 .85 | 12 1.7 Bb1 .95 | 15 .9 D2 .85", 27: "0 1.1 Eb2 1. | 6 1.6 A1 1. | 8 1.7 D2 1. | 10 .9 D3 .95 | 11 .9 C3 .92 | 12 1.7 Bb2 .95 | 14 .9 A#1 .95 | 15 .9 D2 .95",
        36: ""}
for b0, k in ((20, 0), (28, 1), (32, 1)):
    for i, tx in enumerate((B0, B1, B2, B3)): BASS[b0 + i] = tr(tx, k)
BASS[33] = tr(B1s, 1); BASS[34] = B2; BASS[35] = "0 1.1 Eb2 1. | 6 1.6 A1 1. | 8 6. D2 1."
BASS[31] = tr(B3, 1)
# ---------------------------------------------------------------- where the band holds its breath
STOP = {1: (9, 16), 3: (1, 6), 7: (1, 6), 15: (1, 6), 16: (1, 16), 17: (0, 16), 19: (8, 16), 23: (1, 6), 27: (1, 6), 31: (1, 6), 33: (9, 16), 35: (1, 6), 36: (0, 16)}
END = (35, 8)
free = lambda b, st: not (b in STOP and STOP[b][0] <= st < STOP[b][1]) and not (b == 35 and st > 8)
cut = lambda b, p: "".join(c if free(b, i) else "." for i, c in enumerate(p.replace(" ", "")))


def rhythm(D):
    KK = dict(f1=48.5, f0=225, tp=.021, hold=.055, dec=.095, length=.34, g=1.8, click=.38, real=.4); thump(D, -1, [12], .8, **KK)
    for b in range(BARS):
        s = sec(b); full = b >= 2 and s not in ("load", "dlc", "doc", "tail"); big = s in ("dance", "up", "un"); on = [q for q in (0, 4, 8, 12) if free(b, q)]
        thump(D, b, on, .82 if s in ("doc", "dlc") else 1., **KK)
        if s == "tail": continue
        if b == 33: pass                                                    # uninstalling: the snare is gone too
        elif full: smack(D, b, [q for q in (4, 12) if free(b, q)], 1., .75, 1., crowd=.7 if not big else .9, synth=.45); hits(D, b, cut(b, "..3. .2.3 ..3. .2.4"), "sn_g", "ghosts", 1., .05)
        elif s not in ("load", "dlc"): [D.add("snap", drum("snap", .95) * 10, D.t(b, q) + abs(D.hum(.003)), 1., p) for q in (4, 12) if free(b, q) for p in (-.4, .4)]
        if s not in ("load",): hats(D, b, cut(b, "..9. ..9. ..9. ..9."), "hh_o", "ohat", .15, .15, 1. if full else .55)
        hats(D, b, cut(b, "7354 7354 7354 7355" if full else "6.4. 6.4. 6.4. 6.4."), "hh_c", "hat", -.25)
        if full and s != "loot": hits(D, b, cut(b, "4.84 4.84 4.84 4.85"), "tamb", "tamb", 1., .4)
        if s not in ("nost", "dlc", "load"): hits(D, b, cut(b, "8..6 ..7. 8..." + ".."), "wood", "wood", 1., -.45, pitch=-2)
        if b in (4, 5, 6) or (big and b not in (32, 33)) or s == "loot": hits(D, b, cut(b, "..5. .7.5 ..5. .7.8"), "bongo_h", "bongo", 1., .5); hits(D, b, cut(b, "7... 6... 7... 6..."), "bongo_l", "bongo", .8, .5)
        if s in ("loot", "dance", "up"): hits(D, b, cut(b, "..5. 8..5 ..5. 6.98"), "conga", "conga", 1., -.42)
        if s == "loot":                                                    # hands tug at the same shelf: clap on one side, clap on the other
            for q, p in ((2, -.8), (3, .8), (6, -.8), (10, .8), (11, -.8), (14, .8)): D.add("tug", drum("clap_g", .9) * 10, D.t(b, q) + abs(D.hum(.003)), .8, p)
        if s == "nost":                                                    # balconies: spoons on pans, everybody a little late
            for i, (q, bk, pt) in enumerate(((0, "cow", 7), (3, "cow", 4), (6, "fcym", 0), (8, "cow", 7), (11, "cow", 9), (14, "cow", 4))):
                if free(b, q): D.add("pans", drum(bk, .8, pitch=pt) * 10, D.t(b, q) + .012 + abs(D.hum(.006)), .8, (-.8, .7, -.3, .85, -.6, .4)[i])
    for b0 in (5, 23, 31):
        if b0 == 5: [D.add("tom", drum(n, .85 + .1 * i, pitch=q) * 10, D.t(5, st), .9, (-.35, .35)[i]) for i, (st, n, q) in enumerate(((14, "tom_h", 1), (15, "tom_l", -2)))]
    for b0 in (11, 27): [D.add("tom", drum(n, .8 + .05 * i, pitch=q) * 10, D.t(b0, st), .9, (-.35, .35)[i]) for i, (st, n, q) in enumerate(((14, "tom_h", 1), (15, "tom_l", -2)))]
    # loading: a wooden clock that nobody can hurry
    for b, L in ((16, (2, 4, 6, 8, 10, 12, 14)), (17, (0, 2, 4, 6, 8, 10, 12, 14))): [D.add("clock", drum("wood", .55 if i % 2 else .75, pitch=5 if i % 2 else 1) * 10, D.t(b, q), 1., (-.3, .3)[i % 2]) for i, q in enumerate(L)]
    # DLC: the roll
    for i in range(32):
        if i > 23: break
        v = .25 + .7 * (i / 23) ** 1.3; D.add("roll", drum("sn_g" if v < .5 else "sn", v) * 10, D.t(18, i), .35 + .65 * i / 23, .1 * (-1) ** i)
        if i >= 16: D.add("roll", drum("sn_g", v * .8) * 10, D.t(18, i + .5), .3 + .5 * i / 23, -.1 * (-1) ** i)
    for b, v in ((2, 1.), (4, .7), (6, .9), (8, .8), (12, .8), (16, .8), (20, 1.), (22, .9), (28, 1.), (30, .9), (32, .9), (34, 1.)): D.add("crash", drum("crash", min(v, .99)) * 10, D.t(b), 1., .1); D.add("boom", drum("gran", .8, idx=5) * 10, D.t(b), v)
    for b in range(BARS):
        if b in (0, 1, 2, 4, 5, 6, 20, 21, 22, 28, 29, 30, 32, 33, 34): [D.add("spray", drum("cab", .9 - .07 * i, length=.05) * 10, D.t(b, .5) + .032 * i, 1. - .1 * i, (-.7, .5, -.2, .8, 0., -.9)[i]) for i in range(6)]
    for i, b in enumerate((2, 3, 6, 7, 17, 20, 22, 23, 28, 30, 31, 34, 35)): D.add("rise", swell(.62, 3 + i, 900, 6500, 2.2), D.t(b) - .625, .8 if b not in (2, 20, 28, 34) else 1.)
    smack(D, 35, [8], 1.05, .8, 1.); D.add("crash", drum("crash", .9) * 10, D.t(35, 8), .9, -.1); smack(D, 16, [0], .9, .7, .8)
    L = basslines(D, BASS, .9); subline(D, L, bal=.55, g=1.45, dec=.7, punch_=9, harm=.22)
    for i, (t, d, m, to, v) in enumerate(L): D.add("bass", bass_note(dict(jbass=.8, pick=.55), m, d, v, i, sub=0., bright=1.15, pop=.4 if m >= 45 else 0.), t)
    return D


def tune(D):
    sg = lines(D, LEAD); low = lines(D, LOW, "lead"); nost = lines(D, NOST, "lead"); extra = sorted(lines(D, LOAD, "lead") + lines(D, DLC, "lead"), key=lambda z: z[0]); inb = lambda L, a, b: [z for z in L if D.t(a) - .7 <= z[0] < D.t(b) - .7]
    dn = lambda L, k=12: [(t, d, m - k, v, f) for t, d, m, v, f in L]
    for L, off, g in ((sg, -.012, 1.), (extra, -.012, .85)):
        lay(D, "clar", blow(L, "clar", bite="clar_st", bg=.55, vib=.26, wake=.12), g, 0., off); lay(D, "clar", blow(L, "clar", idx=1, bite="clar_st", bg=.4, vib=.2, wake=.16, zone=3.3, rate=4.8), .42 * g, .3, .004)
    lay(D, "clar", blow(low, "clar", bite="clar_st", bg=.6, vib=.16, wake=.18, scoop=.5), 1.05, 0., -.010); lay(D, "clar", blow(low, "clar", idx=1, bite="clar_st", bg=.4, vib=.12, zone=3.3), .4, -.3, .004)                       # the doctor
    lay(D, "sax", blow(nost, "sax", vib=.30, wake=.13, rate=5.2, scoop=1.4), 1., 0., -.012); lay(D, "sax", blow(nost, "sax_g", vib=.30, wake=.13, rate=5.2), .4, .2, -.006); lay(D, "reed8", blow([(t, d, m + 12, v, f) for t, d, m, v, f in nost], "harm", vib=.08, scoop=.4), .45, .35)
    # version up: a second singer, a third below or so; and in bar 32 the update makes the tiny sneeze enormous
    TWO = {28: "0 2.9 D#5 .9 s5 S v | 3 2.9 D5 .85 | 6 1.9 A#4 .85 | 8 1.5 A#4 .85", 29: "0 2.9 F5 .9 s5 S v | 3 2.9 D#5 .85 | 6 1.9 D5 .85 | 8 1.5 A#4 .85", 30: "0 2.9 G#5 .9 s5 S v | 3 2.9 F#5 .85 | 6 1.9 D#5 .85 | 8 1.5 D#5 .85"}
    lay(D, "second", blow(lines(D, TWO, "second"), "sax", idx=2, vib=.22, wake=.14), 1., .35, .002)
    for st, n in ((3, "F#4"), (4, "F4"), (5, "D#4")): section(D, "brass", ["tpt", "tbn", "tbn"], 31, st, .8, [nn(n) + 12 if n == "F#4" and False else nn(n), nn(n) - 12, nn(n)], 1.15, .3, 0., "brass")
    # second players of the full rounds
    for a, b, h in ((2, 4, 0), (3, 8, 1), (20, 24, 1), (28, 32, 1), (32, 36, 1)):
        two = [z for z in sg if D.t(a) - .7 <= z[0] < D.t(b) - (.7 if b < 36 else 0)]
        if h: lay(D, "reed8", blow(dn(two), "sax", vib=.2, scoop=.8), 1., -.25, -.004); lay(D, "reed8", blow(dn(two), "harm", vib=.08, scoop=.4), .55, .3)
        else: lay(D, "reed8", blow(dn([z for z in two if z[0] < D.t(3, 9)]), "harm", vib=.08, scoop=.4), .5, .3)
    for a, b in ((28, 36),): [spic(D, "vns", int((t - D.t(0)) / (4 * D.beat) + 1e-6), round(((t - D.t(0)) / D.beat * 4) % 16, 2), m, v * .8, "vn_sp", .17) for t, d, m, v, f in sg if D.t(a) - .7 <= t < D.t(b)]
    # loot: the cellar and the squeeze-box
    call, tiny_ = lines(D, CALL, "call"), lines(D, TINY, "tiny")
    lay(D, "low", blow(call, "clar", bite="clar_st", bg=.6, vib=.2, wake=.14), 1., -.2, -.012); lay(D, "low", blow(dn(call), "bsn", bite="bsn_st", bg=.6, vib=.12), .9, -.35); lay(D, "low", blow(call, "sax", idx=1, vib=.2), .7, .1, -.006)
    lay(D, "box2", blow(tiny_, "harm", vib=.05, scoop=.3, rel=.03), 1., .35); lay(D, "box2", blow(dn(tiny_), "harm", vib=.05, scoop=.3, rel=.03), .7, .5); [D.add("pizz", pizz(m, min(d, .2), v, D.k("pz"), solo=.5), t - .004, .8) for t, d, m, v, f in tiny_]
    # everybody takes the breath
    allb = [z for z in sg + extra + nost + low if "q" in z[4]]
    for t, d, m, v, f in allb:
        if t < D.t(-1, 15) or True: D.add("pizz", pizz(m if m >= 57 else m + 12, .2, v, D.k("pz"), solo=.4), t - .004); D.add("bsn", ST(play("bsn_st", m - (24 if m >= 64 else 12), .14, v, D.k("bs"), .05, tilt=False) * 7), t - .008, 1., .2)
    for b in range(BARS):
        s = sec(b); d_ = 1 if s in ("up",) or b in (32, 33) else 0
        if s in ("load", "tail"): continue
        for st in (2, 6, 14) if b not in (8, 10) else (2, 6, 10):
            if not free(b, st) or b in STOP and STOP[b] == (1, 6) and st < 8 or b == 35: continue
            if s == "dlc": reeds(D, "box", b, st, .7, chord(b, st), .7 + .01 * (st + 16 * (b - 18))); continue
            if s == "doc" and st != 6: continue
            reeds(D, "box", b, st, .95, chord(b, st), 1. if st % 8 == 6 else .85)
            if b >= 2 and s != "doc" and b != 33: D.add("gtr", gtr_chord([m + 12 for m in chord(b, st)], D.d(b, st, .7), 1., st % 8 == 6, st, strum=.006), D.t(b, st), 1., -.5)
        if b in STOP and STOP[b] == (1, 6): [reeds(D, "box", b, st, l, chord(b, st), 1.) for st, l in ((0, 1.), (6, 1.4), (8, 1.2 if b != 35 else 4.))]
        if s in ("nost", "dance", "up") or b == 34:                                   # the disco guitar proper
            for st, v, u in ((0, 0, 0), (1, .5, 1), (3, .5, 1), (4, 1., 0), (7, .9, 1), (9, .5, 1), (11, .6, 1), (12, 1., 0), (15, .8, 1)):
                if not v or not free(b, st) or b in STOP and st < 9: continue
                x = gtr_chord([m + 12 for m in chord(b, st)], D.d(b, st, .75), v, bool(u), st, strum=.005) if v > .7 else drum("chuck", .7) * 6 * v; D.add("gtr", x, D.t(b, st) + abs(D.hum(.0015)), .8, -.55)
    reeds(D, "box", 16, 0, 1.2, chord(16, 0), 1.)
    # brass: out of its seat on every sneeze, and in the dance it answers in the holes with the tiny one
    J = {0: ("A3 D4 F4", 1.3), 1: ("Bb3 E4 G4", 1.3), 2: ("D4 F4 Bb4", 1.6), 3: ("C#4 G4", .9)}
    for b0, k, which in ((0, 0, (2, 3)), (4, 0, (0, 1, 2, 3)), (20, 0, (0, 1, 2, 3)), (28, 1, (0, 1, 2, 3)), (32, 0, (2, 3))):
        for i in which: ms, l = J[i]; section(D, "brass", ["tbn", "tpt", "tpt"], b0 + i, 0, l, [nn(x) + k for x in ms.split()], 1., .6, 2.5 if l > 1 else 0, "brass")
    for b, k in ((3, 0), (7, 0), (23, 0), (31, 1), (35, 0)): section(D, "brass", ["tbn", "tpt", "tpt"], b, 8, 1.1 if b != 35 else 2.6, [nn(x) + k for x in "A3 D4 F4".split()], .8 if b == 3 else 1., .5, 0, "brass"); section(D, "brass", ["tbn", "tpt", "tpt"], b, 6, 1.2, [nn(x) + k for x in "G3 C#4 E4".split()], .8 if b == 3 else 1., .5, 0, "brass")
    for b in (8, 9, 10, 11): section(D, "brass", ["tbn", "tbn"], b, 6, 1.1, [chord(b, 6)[0], chord(b, 6)[2]], .8, .5, 1., "brass")
    section(D, "brass", ["tbn", "tpt", "tpt"], 16, 0, 1.2, [nn(x) for x in "A3 D4 F4".split()], 1., .5, 1., "brass")
    ANS = {20: "11 .9 A4 | 12 .9 G4 | 14 1.5 E4", 21: "11 .9 A4 | 12 .9 G4 | 14 1.5 F4", 22: "11 .9 Bb4 | 12 .9 A4 | 14 1.5 G4"}; ANS.update({28 + i: tr(ANS[20 + i], 1) for i in range(3)}); ANS[34] = ANS[22]
    for b, tx in ANS.items():
        for q in tx.split("|"): st, l, n = q.split(); section(D, "answer", ["tpt", "tbn"] if b >= 28 else ["tbn", "tbn"], b, float(st), float(l), [nn(n), nn(n) - 12] if b >= 28 else [nn(n) - 12, nn(n) - 24 + 12], 1., .4, 0., "answer", .7)
    RUN = {1: "A4 B4 C#5 D5 E5 F5 G5 A5", 4: "A4 B4 C#5 D5 E5 F5", 5: "A4 Bb4 C5 D5 E5 F5 G5 A5", 27: "Bb4 C5 D5 Eb5 F5 F#5 G#5 Bb5", 33: "Bb4 B4 C#5 D#5 F5 F#5 G#5 Bb5", 11: "C5 D5 E5 F5 G5 A5"}
    for b, tx in RUN.items(): ns = tx.split(); k = len(ns); [D.add("vns", vsec(nn(m), .12, .75 + .25 * i / k, D.k("vr")), D.t(b + 1) - (k - i) * D.beat / 4 * .72, .6 + .4 * i / k) for i, m in enumerate(ns)]
    for b in list(range(4, 7)) + list(range(12, 15)) + [20, 21, 22, 28, 29, 30, 34]:
        for st, l in ((0, 7.6), (8, 1.8)): strings(D, "str", b, st, l, [m + (12 if sec(b) != "nost" else 0) for m in chord(b, st)][:2], .85, att=.06)
        if sec(b) != "nost": [D.add("chug", chug((chord(b, st)[0] - 12, chord(b, st)[1] - 12), .18, .9, D.k("cg")), D.t(b, st) - .008) for st in (0, 3, 6, 8, 11, 14) if free(b, st)]
    for st, l, n in ((2, 1.6, "A2"), (4, 2.6, "D2")): D.add("bless", ST(play("bsn", nn(n), D.d(36, st, l), 1., 0, .08, tilt=False) * 7), D.t(36, st) - .01); D.add("bless", pizz(nn(n) + 12, .3, .8, 2, solo=0.), D.t(36, st), .5); D.add("bless", ST(play("bsn", nn(n) + 12, D.d(36, st, l), 1., 0, .08, tilt=False) * 7), D.t(36, st) - .01, .8); D.note("bless", 36, st, l, nn(n), 1.)       # "bless you"
    strings(D, "str", 18, 0, 23.5, [nn("A4"), nn("E5")], .8, att=.3, swell=.8)                                                      # the shelf rises
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.0; D.echo = .75; rhythm(D)
    if only != "db": tune(D)
    for b, st, w, k in ((-1, 10, "ah ... ah ...", 2), (0, 0, "sneeze 1", 2), (1, 0, "sneeze 2", 2), (1, 10, "the band holds its breath", 3), (2, 0, "DROP: the big sneeze", 3), (3, 0, "everybody ducks", 3), (3, 3, "tiny sneeze", 3), (4, 0, "full band", 3), (7, 3, "tiny sneeze", 3), (8, 0, "LOOT", 3), (12, 0, "NOSTALGIA, F major", 3), (15, 3, "tiny, in major", 2), (16, 0, "LOADING: stop", 3), (17, 0, "nothing", 3), (18, 0, "DLC: breaths climb", 2), (20, 0, "THE DANCE", 3), (23, 3, "tiny sneeze", 3), (24, 0, "THE DOCTOR", 3), (27, 3, "tiny, low", 2), (28, 0, "VERSION UP: a semitone higher", 3), (31, 3, "tiny sneeze", 3), (32, 0, "UNINSTALL", 3), (33, 9, "the tape sags", 3), (34, 0, "home: the big one", 3), (35, 3, "tiny sneeze", 3), (35, 8, "last hit", 3), (36, 0, "an empty room", 2)): D.mark(b, st, w, k)
    return D


def post(P, D):
    """uninstalling an update takes you back a semitone: bar 34, second half, the tape sags"""
    t0, d = D.t(33, 9), D.t(34) - D.t(33, 9); return {k: slowdown_soft(v, t0, d) if k not in ("kick", "sub") else v for k, v in P.items()}


def slowdown_soft(x, t0, d, semis=1.):
    """only the pitch goes down by one semitone, smoothly, and is there when the new bar starts in the old key"""
    i0 = int(t0 * SR); n = int(d * SR); u = np.arange(n) / n; r = 2 ** (-semis * 1.35 * np.sin(np.pi * np.clip(u, 0, 1) * .5) ** 2 / 12); pos = i0 + np.cumsum(r) - r[0]; y = x.copy()
    for c in range(2): y[i0:i0 + n, c] = S.interp(x[:, c].copy(), pos)
    k = int(.02 * SR); y[i0 + n - k:i0 + n] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None]; return y


TONE = A.TONE; PARTS = [("lead", "clar"), ("bass", "sub")]; LEADS = ["clar", "sax", "reed8", "low", "box2"]; RIDES = dict(clar=[(0, 0), (24, 1.8), (27.6, 0)], box=[(0, 0), (8, -2.5), (12, 0), (24, -1.5), (27.6, 0)], tug=[(0, 0)], brass=[(0, 0), (8, -2.), (12, 0)], gtr=[(0, 0), (8, -2.), (12, 0)]); TUNED = [("clar", 0)]
INTRO = dict(A.INTRO); T = dict(A.T); FX = {k: dict(v) for k, v in A.FX.items()}
T.update(kick=-12.9, clar=-13.4, sax=-13.6, low=-12.2, box2=-14.2, conga=-25, tug=-23.5, pans=-25, clock=-20, roll=-20, answer=-21, second=-19.5, bless=-18)
FX.update(sax=dict(hp=150, plate=.18, room=.12, echo=.08, eq=[("peak", 1300, .8, 1.5), ("peak", 3200, 1., -1.5)]), low=dict(hp=80, room=.16, plate=.10, eq=[("peak", 900, .8, 2.)]), box2=dict(hp=250, lp=6000, room=.14, plate=.1), conga=dict(hp=90, room=.12, punch=2), tug=dict(hp=350, room=.2, soft=-4), pans=dict(hp=350, lp=7500, room=.35, plate=.1), clock=dict(hp=300, room=.4, plate=.15), roll=dict(hp=120, room=.18, soft=-3), answer=dict(hp=140, room=.2, plate=.1, soft=-3), second=dict(hp=180, plate=.14, room=.12), bless=dict(hp=60, room=.3, plate=.15))
