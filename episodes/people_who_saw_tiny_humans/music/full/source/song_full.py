"""THE PEOPLE WHO SAW TINY HUMANS, the full song. ONE CLAP TOO MANY (demo A, approved 2026-12-23) developed to 34 bars. 124 BPM, F sharp minor, 65.800 s, loops without a seam.
Bars 1-8 are the approved demo, note for note, fader for fader (song_a_approved.py is called unchanged). Everything after bar 8 is made of its material:
   9-12  THEY MULTIPLY     the cell in canon: the tiny ones answer before the big one has finished; it moves to B minor, F sharp minor, E minor, and climbs
  13-16  CLOSER            low strings and a heartbeat; call and whispered answer; a string gallop that climbs a step every half bar; slam; four taps in the silence
  17-20  EVERYBODY         the theme with the whole band and a high counter-melody
  21-23  THE MIRROR        the cell upside down (C C D C#), over a chord that turns sweet at the wrong moment; clapping game; stop
  24-27  THE NAME          the same notes at half speed, electric piano, almost calm; then the four climbing notes as four blows
  28-31  THEY DO NOT LEAVE the theme a semitone higher; then only hands, all of them, together with yours
  32-34  THE ROOM IS EMPTY slam, silence, one clap; the tune alone over D major, nearly kind; final hit on the wrong note; the tiny ones have the last word"""
from tiny import *
import json, os, band as _b, song_a_approved as A
BPM, SW, UP, LUFS, CEIL, LOOP = 124, .53, 0, -12.5, -2.6, True
NAME = "THE_PEOPLE_WHO_SAW_TINY_HUMANS"; LENGTH = 65.8
_f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "faders.json")
if os.path.exists(_f): _b.FIXED.update({(b, n): g for b, n, g in json.load(open(_f))})
up = lambda tx, k: "|".join(" ".join(p[:2] + [N_(nn(p[2]) + k)] + p[3:]) for p in (q.split() for q in tx.split("|")))
N_ = lambda m: "C C# D D# E F F# G G# A A# B".split()[m % 12] + str(m // 12 - 1)
R = lambda a, b, c, v=1.: f"0 1.7 {a} {v} | 2 .8 {a} {.85*v:.2f} | 3 2.5 {b} {v} | 6 1.7 {c} {.9*v:.2f}"                       # the cell: two, one step past, back
def at(tx, s): return "|".join(" ".join([str(float(p[0]) + s)] + p[1:]) for p in (q.split() for q in tx.split("|")))
CELL2 = lambda a, b, c: R(a, b, c) + " | " + at(R(a, b, c, .95), 8)
# ---------------------------------------------------------------- the tune, bars counted from 0
LEAD = {8: CELL2("G4", "F4", "F#4"), 9: CELL2("D5", "C5", "C#5"), 11: "0 2.6 D5 1. | 3 2.6 F5 1. | 6 1.7 G#5 1. | 8 3.6 B5 1. s",
        13: R("D5", "C5", "C#5"), 14: R("G5", "F5", "F#5") + " | " + at(R("A5", "G5", "G#5"), 8), 15: R("B5", "A5", "A#5"),
        16: A.A1, 17: A.LEAD[1], 18: A.A1, 19: A.LEAD[3], 20: CELL2("C5", "D5", "C#5"), 21: "0 1.7 C5 1. | 2 .8 C5 .85 | 3 2.5 A4 1. | 6 1.7 C#5 .95 | 8 6.5 D5 .95 s",
        27: up(A.A1, 1), 28: up(A.LEAD[1].replace(" s", ""), 1) + " s", 29: "0 1.7 D#5 1. | 2 .8 D#5 .85 | 3 2.5 F#5 1. | 6 1.7 A5 1. | 8 3.6 C6 1. | 12 1.7 A5 1. | 14 1.7 F#5 1."}
SLOW = {23: "0 3.6 D5 .9 | 4 1.8 D5 .8 | 6 5.6 C5 .9 | 12 3.8 C#5 .85", 24: "0 3.6 D5 .9 | 4 1.8 D5 .8 | 6 5.6 F5 .95 | 12 3.8 C#5 .85"}                # the same notes at half speed
SOLO = {32: A.A1, 33: "0 1.7 D5 1. | 2 .8 D5 .85 | 3 2.5 F5 1. | 6 1.7 C#5 .95 | 8 3.4 C5 1. s"}
BASS = {8: "0 1.9 B1 1. | 2 .9 B2 1. | 3 .9 B1 .95 | 4 1.7 B1 .95 | 6 .9 B2 1. | 7 .9 A2 .9 | 8 1.9 B1 1. | 10 .9 B2 1. | 11 .9 B1 .95 | 12 1.7 F2 1. | 14 .9 F#2 .95 | 15 .9 E1 .95", 9: A.BASS[0].replace("15 .9 E1 .95", "15 .9 F1 .95"),
        10: "0 1.9 E1 1. | 2 .9 E2 1. | 3 .9 E1 .95 | 4 1.7 E1 .95 | 6 .9 E2 1. | 7 .9 D2 .9 | 8 1.9 E1 1. | 10 .9 E2 1. | 11 .9 E1 .95 | 12 1.7 A#1 1. | 14 .9 B1 .95 | 15 .9 C2 .95", 11: "0 1.7 C#2 1. | 2 .8 C#3 1. | 3 1.7 B1 1. | 5 .8 B1 .9 | 6 1.7 G#1 1. | 8 3.2 C#2 1.",
        12: "0 1.7 F#1 1. | 3 1.7 F#1 .85 | 6 .9 F#2 .9 | 7 .9 E2 .85 | 8 1.7 F#1 1. | 11 1.7 F#1 .85 | 13 .9 F#2 .9 | 14 1.7 F1 .95", 13: "0 1.9 D2 1. | 2 .9 D3 1. | 3 .9 D2 .95 | 4 1.7 D2 .95 | 6 1.7 C2 .95 | 8 1.9 D2 1. | 10 .9 D3 1. | 11 .9 D2 .95 | 12 1.7 D2 .95 | 14 .9 A1 .95 | 15 .9 A#1 .95",
        14: "0 1.7 B1 1. | 2 .9 B1 .9 | 3 .9 B2 1. | 4 1.7 B1 .95 | 6 .9 B1 .9 | 7 .9 B2 1. | 8 1.7 C#2 1. | 10 .9 C#2 .9 | 11 .9 C#3 1. | 12 1.7 C#2 .95 | 14 .9 C#2 .9 | 15 .9 D2 1.", 15: "0 1.7 D#2 1. | 2 .9 D#2 .9 | 3 .9 D#3 1. | 4 .9 D#2 .95 | 5 .9 D#2 .9 | 6 .9 E2 .95 | 7 .9 F2 1. | 8 1.4 C#2 1.",
        16: A.BASS[0], 17: A.BASS[1], 18: A.BASS[6], 19: A.BASS[3], 20: "0 2.6 F#1 1. | 3 .9 F#1 .9 | 4 1.7 F#2 .9 | 6 1.7 C2 .95 | 8 2.6 B1 1. | 11 .9 B1 .9 | 12 1.7 B2 .9 | 14 1.7 F2 .95", 21: "0 2.6 A1 1. | 3 .9 A1 .9 | 4 1.7 A2 .9 | 6 1.7 A1 .95 | 8 2.6 D2 1. | 11 .9 D2 .85 | 12 .9 D3 .9 | 14 1.7 F1 .95",
        22: A.BASS[5], 23: "0 3.6 F#1 .95 | 4 1.7 F#2 .8 | 6 1.8 C#2 .85 | 8 3.6 F#1 .95 | 12 1.7 F#2 .8 | 14 1.8 E1 .9", 24: "0 3.6 D2 .95 | 4 1.7 D3 .8 | 6 1.8 A1 .85 | 8 3.6 D2 .95 | 12 1.7 C3 .8 | 14 1.8 C2 .9",
        25: "0 1.9 B1 1. | 2 .9 B2 .95 | 3 .9 B1 .9 | 4 1.7 B1 .95 | 6 .9 B2 .95 | 7 .9 B1 .9 | 8 1.9 C#2 1. | 10 .9 C#3 .95 | 11 .9 C#2 .9 | 12 .9 C#2 .95 | 13 .9 C#3 .95 | 14 .9 C#2 .95 | 15 .9 C#2 1.", 26: "0 1.6 D2 1. | 2 .9 D3 .9 | 4 1.6 F2 1. | 6 .9 F1 .9 | 8 1.6 G#1 1. | 10 .9 G#2 .9 | 12 1.6 B1 1. | 14 .9 C#2 1. | 15 .9 D2 1.",
        27: up(A.BASS[0], 1), 28: up(A.BASS[1], 1) + " | 12 1.7 D#2 1. | 14 .9 C2 .95 | 15 .9 D2 1.", 29: up(A.BASS[3], 1), 30: "0 1.7 G1 1. | 2 .8 G2 1. | 3 2.5 F2 1. | 6 1.6 C#2 1. | 8 1.7 G1 1. | 10 .8 G2 1. | 11 2.5 F2 1. | 14 1.6 C#2 1.",
        31: "0 .9 F#1 1.", 32: "0 2.4 D2 .95 | 3 .9 D2 .85 | 4 1.7 D3 .8 | 6 1.7 A1 .9 | 8 1.9 D2 .95 | 10 .9 D3 .85 | 11 .9 C#3 .85 | 12 1.7 A1 .85 | 14 1.7 C#2 .9", 33: "0 1.9 D2 1. | 2 .9 D3 .9 | 3 .9 D2 .85 | 4 1.7 D2 .95 | 6 .9 C#2 .95 | 7 .9 F1 .95 | 8 3. F#1 1."}
CH = dict(A.CH, **{"Bm": "A3 B3 D4 F#4", "Em": "G3 B3 D4 E4", "C#m": "G#3 B3 C#4 E4", "D#": "G3 A#3 C#4 D#4", "F#h": "E3 A3 C4 F#4", "B7": "A3 C4 D#4 F#4", "A7": "G3 A3 C#4 E4", "D": "A3 D4 F#4 A4", "Gm": "F3 G3 A#3 F4", "D#m9": "A#3 C#4 F4 F#4", "D7g": "C4 D4 F#4 A4", "Dmaj": "A3 C#4 E4 F#4", "E7": "G#3 D4 E4 B4", "dim": "G#3 B3 D4 F4"})
PLAN = {8: [(0, "Bm")], 9: [(0, "F#m")], 10: [(0, "Em")], 11: [(0, "Dm9"), (6, "C#7")], 12: [(0, "F#m")], 13: [(0, "D7")], 14: [(0, "Bm"), (8, "C#m")], 15: [(0, "D#"), (8, "C#7")], 16: A.PLAN[2], 17: A.PLAN[1], 18: A.PLAN[6], 19: A.PLAN[3], 20: [(0, "F#h"), (8, "B7")], 21: [(0, "A7"), (8, "D")],
        23: [(0, "F#m")], 24: [(0, "Dm9")], 25: [(0, "Bm"), (8, "C#7")], 26: [(0, "Dm9"), (4, "dim"), (8, "E7"), (12, "C#7")], 27: [(0, "Gm")], 28: [(0, "D#m9")], 29: [(0, "D#m9"), (6, "D7g")], 30: [(0, "Gm")], 32: [(0, "Dmaj")], 33: [(0, "Dm9"), (6, "C#7"), (8, "F#m")]}
chord = lambda b, st: [nn(x) for x in CH[[c for s, c in PLAN[b] if s <= st][-1]].split()]
FULL = (9, 10, 16, 17, 18, 19, 27, 28, 29)
STOP = {11: 12, 15: 9, 17: 12, 22: 8, 30: 16, 31: 1, 33: 9}


def rhythm(D):
    for b in range(8, 34):
        stop = STOP.get(b, 16); cut = lambda p: "".join(c if i < stop else "." for i, c in enumerate(p.replace(" ", ""))); full = b in FULL; mid = b in (8, 11, 12, 13, 14, 15, 20, 21, 25, 26); soft = b in (23, 24, 32, 33)
        ks = [s for s in (0, 4, 8, 12) if s < stop]; kick4(D, b, ks, .92 if soft else 1., 48, .05, .075)
        if b in (12,): kick4(D, b, [3, 11], .55, 48)                          # lub-dub
        if b in (18, 28): kick4(D, b, [14.], .7, 48)
        if full or b in (8, 11, 13, 14): backbeat(D, b, [s for s in (4, 12) if s < stop], "sn_rim" if b >= 16 or b in (8, 9, 14) else "sn"); hits(D, b, cut("..3..2.3.32..2.4"), "sn_g", "ghosts", 1., .05)
        elif b in (20, 21, 23, 24, 32, 33): [D.add("snap", drum("snap", .9) * 10, D.t(b, s) + abs(D.hum(.003)), 1., p) for s in (4, 12) if s < stop for p in (-.4, .4)]; [D.add("snare", drum("cross", .8) * 10, D.t(b, s), .7, .1) for s in (4, 12) if s < stop]
        if b == 26: backbeat(D, b, (0, 4, 8, 12), "sn_rim")
        if b in (20, 21, 23, 24, 32, 33): backbeat(D, b, [s for s in (4, 12) if s < stop], "sn", True, .62, .5); hits(D, b, cut("..3..2.3.32..2.4"), "sn_g", "ghosts", .8, .05)
        if b == 25: backbeat(D, b, (4, 12), "sn"); [D.add("snare", drum("sn", .5 + .06 * i) * 10, D.t(b, 8 + i), .35 + .07 * i) for i in range(8)]
        if b not in (31, 30, 22): hats(D, b, cut("..9...9...9...9."), "hh_o", "ohat", .15, .15, .8 if soft or b in (20, 21, 12) else 1.)
        if b not in (31, 30): hats(D, b, cut("7364736473647364" if (full or mid or b == 22 or soft) else "5.4.5.4.5.4.5.4."), "hh_c", "hat", -.25, g=.8 if soft else 1.)
        if full or b in (8, 13, 14, 25, 20, 21, 23, 24, 32, 33): hits(D, b, cut("4.7.4.7.4.7.4.75"), "tamb", "tamb", 1., .4)
        if full or b in (8, 13, 14, 15, 20, 21, 23, 24, 32): hits(D, b, cut("..6..5.7..6..5.."), "conga_m", "conga", .8, -.35); hits(D, b, cut("......6......67."), "conga", "conga", 1., -.35)
        # little shoes: they march behind the cups (bars 9-10), run beside her (15), tap under the door (16)
        if b in (8, 9): hits(D, b, "8.6.8.6.8.6.8.6.", "wood", "march", 1., (-.7, .7)[b - 8], 5, .08); hits(D, b, "8.6.8.6.8.6.8.6.", "clap_t", "march", .4, (-.7, .7)[b - 8], 9, .05)
        if b in (14,): hits(D, b, "8.76" * 4, "wood", "march", .9, .6, 7, .06)
        for st, p in {16: ((5, .9), (13, -.9)), 18: ((5, -.9), (13, .9)), 20: ((13, -.9),), 27: ((5, .9), (13, -.9)), 29: ((5, -.9),), 9: ((13, .9),), 12: ((6, -.8),)}.get(b, ()): [D.add("knock", drum("wood", .55 + .3 * i, pitch=3 - 2 * i) * 10, D.t(b, st + 2 * i), 1., p) for i in (0, 1) if st + 2 * i < stop]
    for b, L in {10: ((13, "tom_h", 1), (14, "tom_l", 0), (15, "tom_l", -3)), 14: ((14, "tom_h", 2), (15, "tom_l", 0)), 15: ((4, "tom_h", 3), (5, "tom_h", 1), (6, "tom_l", 0), (7, "tom_l", -3)), 19: ((12, "tom_h", 3), (13, "tom_h", 1), (14, "tom_l", 0), (15, "tom_l", -3)), 26: ((14, "tom_l", 0), (15, "tom_l", -2)), 29: ((14, "tom_h", 1), (15, "tom_l", -2))}.items():
        for i, (st, n, q) in enumerate(L): D.add("tom", drum(n, .78 + .05 * i, pitch=q) * 10, D.t(b, st), 1., (-.4, -.15, .15, .4)[i % 4])
    for b, st, v in ((8, 0, .8), (10, 0, .6), (16, 0, 1.), (18, 0, .8), (20, 0, .5), (27, 0, 1.), (29, 0, .8), (31, 0, 1.)): D.add("crash", drum("crash", v) * 10, D.t(b, st), 1., -.1)
    for b, st in ((15, 8), (22, 8), (31, 0), (33, 8)): backbeat(D, b, (st,), "sn_rim"); D.add("crash", drum("crash", .8) * 10, D.t(b, st), .7, .1) if b != 31 else None
    for b, tx in BASS.items():
        for i, (st, l, m, v, fl) in enumerate(line(tx)):
            if st >= STOP.get(b, 16): continue
            D.add("bass", bass_note(dict(jbass=.8, pick=.5) if b not in (23, 24, 32) else dict(jbass=.6, finger=.7), m, D.d(b, st, l), v, D.k("jb"), sub=1.4 if m < 41 else 1.75, bright=1.15, pop=.35 if m >= nn("E2") and b not in (23, 24, 32) else 0), D.t(b, st) + (D.hum(.0015) if st % 4 else 0)); D.note("bass", b, st, l, m, v)
    for b in (8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 23, 24, 25, 26, 27, 28, 29, 30):
        for st in range(16):
            if st >= STOP.get(b, 16): break
            r = chord(b, st)[0] - 12 + (12 if st % 4 == 2 else 0); D.add("seq", seq(r, D.d(b, st, .6), 420 if b not in (25, 26) else 420 + 60 * (st + 16 * (b - 25)), 1500 if st % 4 == 2 else 700, .05, .3, 1. if st % 4 == 2 else .75), D.t(b, st), 1. if b not in (23, 24) else .7, (-.5, .5)[st % 2])
    return D


def clapping(D):
    big = lambda b, L, g=.7: [D.add("clap", drum("clap_g", .9) * 10, D.t(b, st) + abs(D.hum(.003)), g, p) for st in L for p in (-.35, .35)]
    big(22, (0, 2, 3)); [tclap(D, 22, st, 1., p) for st in (4, 6, 7) for p in (.75, -.75)]; D.note("calls", 22, 0, 8, 40)
    # bar 31: nobody asks any more. All hands, the small ones and yours, eight blows, growing
    L = (0, 2, 3, 6, 8, 10, 11, 14); 
    for i, st in enumerate(L): big(30, (st,), .7 + .05 * i); tclap(D, 30, st, .9 + .06 * i, -.7, 5, 6); tclap(D, 30, st, .9 + .06 * i, .7, 4, 6); backbeat(D, 30, (st,), "sn", True, .5 + .06 * i)
    tclap(D, 31, 4, 1.6, 0., 5, 6, .001)                                        # the room is empty. One clap
    return D


def tune(D):
    for b, tx in LEAD.items():
        big = b in FULL; mir = b in (20, 21)
        for st, l, m, v, fl in line(tx):
            D.note("lead", b, st, l, m, v); low = b == 8
            if not mir or True: pub(D, "pub", b, st, l, m, v); pub(D, "pub", b, st, l, m - 12 if not low else m + 12, v, .8, .2)
            D.add("clavi", key("clavi", m - 12, D.d(b, st, min(l, 1.6)), v), D.t(b, st), 1., .3)
            if big or b in (11, 14, 15): spic(D, "vns", b, st, m, v, "vn_sp", .17, 12 if b in (18, 28) else None); spic(D, "vns", b, st, m - 12, v, "va_sp", .17); spic(D, "low", b, st, m - 24, v, "vc_sp", .2)
            if mir:                                                             # the mirror: every note arrives backwards first
                x = key("chime", m + 12, .5, v) * .8 + key("kpno", m + 12, .5, v) * .5; D.add("glass", rev(x, .20, .08), D.t(b, st) - .20, 1., (-.7, .7)[int(st) % 2]); D.add("glass", x, D.t(b, st), .7, (.7, -.7)[int(st) % 2])
            if "s" in fl:
                for bk, o, p, g in (("vn_tr", 0, -.5, .8), ("violin", 0, .2, 1.)): d = D.d(b, st, l); D.add("stare", play(bk, m + o, d, v, 0, .05, [(0, 0), (d * .3, 0), (d, -.45 if b != 21 else .5)], .08, .03, tilt=False) * 7, D.t(b, st), g, p)
    # bars 9-10: they do not wait for you to finish: the canon, half a bar behind, then a quarter
    for b, (a, c, d), off in ((8, ("G5", "F5", "F#5"), 4), (9, ("D6", "C6", "C#6"), 4)):
        for h in (0, 8):
            for i, (s, n) in enumerate(((0, a), (2, a), (3, c), (6, d))): 
                if h + s + off < 16: tiny(D, b, h + s + off, [nn(n)], .9, .65, (-.8, .8)[(h // 8 + b) % 2], log="canon")
    # bar 11: the shadow on the wall: the cell in the trombones, two octaves down
    for h in (0, 8):
        for s, l, n in ((0, 1.7, "C3"), (2, .8, "C3"), (3, 2.5, "A#2"), (6, 1.7, "B2")):
            section(D, "bones", ["tbn" if l < 2 else "tbn_s"], 10, h + s, l, [nn(n), nn(n) + 12], 1., .6, 0, "lowlead", .4); spic(D, "low", 10, h + s, nn(n) + 12, 1., "vc_sp", .2); D.add("shade", play("vc_su", nn(n) + 12, D.d(10, h + s, l), 1., 0, .05, None, .08, .02, tilt=False) * 7, D.t(10, h + s), 1., -.2); D.note("lead", 10, h + s, l, nn(n) + 24, 1.)
    # bar 13: the eye. Low strings breathe the cell; over them one long tremolo
    for h in (0, 8):
        for s, l, n in ((0, 1.7, "D4"), (2, .8, "D4"), (3, 2.5, "C4"), (6, 1.7, "C#4")):
            for bk, o, p in (("va_su", 0, .3), ("vc_su", -12, -.3)): D.add("shade", play(bk, nn(n) + o, D.d(12, h + s, l), 1., 0, .05, None, .08, .02, tilt=False) * 7, D.t(12, h + s), 1., p)
            pub(D, "pub", 12, h + s, l, nn(n), .9, .8); D.note("lead", 12, h + s, l, nn(n) + 12, .9)
    strings(D, "creep", 12, 0, 15.6, [nn("C#6")], .8, ("vn_tr",), .04, .08, .06, .5, bend=[(0, 0), (1.2, 0), (1.9, .9)])
    for i, m in enumerate(("D6", "D6", "C6", "C#6")): tiny(D, 13, 8 + (0, 2, 3, 6)[i], [nn(m)], 1.2, .95, -.92, log="whisper")          # bar 14: the answer, at the left ear
    # bar 15-16: the gallop
    for b in (14, 15):
        for st in range(16 if b == 14 else 8):
            if st % 4 == 1: continue
            c = chord(b, st)
            for m, bk in ((c[0], "vc_sp"), (c[2], "va_sp"), (c[3], "va_sp")): spic(D, "gallop", b, st, m, .95 if st % 4 == 0 else .75, bk, .12)
    for i, m in enumerate((73, 74, 76, 77, 80, 82, 83, 85)): spic(D, "run", 15, i, m, .6 + .05 * i, "vn_sp", .12)
    for i, (st, p) in enumerate(((12, -.5), (13, -.15), (14, .2), (15, .55))): D.add("taps", drum("wood", .8, pitch=-3) * 10 + 0, D.t(15, st), 1., p); D.add("taps", drum("clap_t", .7, pitch=-2) * 6, D.t(15, st), 1., p); D.note("taps", 15, st, 1, 60, .8)
    for b in (17, 33): tiny(D, b, 12, A.CELL, 1.)
    for st, l, m, v, fl in line(A.A1): tiny(D, 18, st, [m + 12], min(l, 1.5), .75 * v, (-.7, .7)[int(st >= 8)], log=None); tiny(D, 27, st, [m + 13], min(l, 1.5), .75 * v, (-.7, .7)[int(st >= 8)], log=None)
    # bars 24-25: the clinic. Half speed, electric piano and a flute that has all the time in the world
    for b, tx in SLOW.items():
        for st, l, m, v, fl in line(tx):
            D.note("lead", b, st, l, m, v); D.add("calm", key("fmp", m, D.d(b, st, l), v, 0, rel=.2), D.t(b, st), .9, -.15); D.add("calm", key("fmp", m - 12, D.d(b, st, l), v, 0, rel=.2), D.t(b, st), .6, .15); D.add("flute", play("flute_v", m, D.d(b, st, l), v, 0, .09, None, .05, .04, tilt=False) * 7, D.t(b, st) - .015, 1., .25)
    # bar 26: neurons: the cell goes round and round, faster, and draws a man
    seqn = [nn(x) for x in "B4 D5 F#5 A5 B4 D5 F#5 B5 C#5 F5 G#5 B5 C#6 G#5 B5 D6".split()]
    for i, m in enumerate(seqn): tiny(D, 25, i, [m], 1., .6 + .025 * i, .8 * np.sin(i * 1.3), ("chime", "vibe"), (1., .8), "spark", "spark", .9); D.note("lead", 25, i, 1, m, .6)
    # bar 27: the climbing notes as four blows
    for i, (st, m) in enumerate(((0, "D5"), (4, "F5"), (8, "G#5"), (12, "B5"))):
        m = nn(m); D.note("lead", 26, st, 3, m, 1.)
        for q in (m, m - 12): pub(D, "pub", 26, st, 3., q, 1.); spic(D, "vns", 26, st, q, 1., "vn_sp" if q > 60 else "va_sp", .2)
        spic(D, "low", 26, st, m - 24, 1., "vc_sp", .22); section(D, "bones", ["tbn"], 26, st, 1.6, [m - 36, m - 24], 1., .6, 0, None, .5); D.add("stare", play("vn_tr", m, D.d(26, st, 3.6), 1., 0, .05, None, .05, .02, tilt=False) * 7, D.t(26, st), .8, -.4)
    # the counter-melody: everybody's strings
    for tx, k in ({16: "0 5.6 C#6 .8 | 6 1.9 B5 .8 | 8 7.6 A5 .85", 17: "0 5.6 A5 .8 | 6 1.9 G5 .8 | 8 3.6 F5 .9", 18: "0 5.6 C#6 .85 | 6 1.9 E6 .85 | 8 7.6 D6 .9", 19: "0 5.6 D6 .9 | 6 1.9 C#6 .85 | 8 3.6 D6 .95"}, 0), ({27: "0 5.6 D6 .8 | 6 1.9 C6 .8 | 8 7.6 A#5 .85", 28: "0 5.6 A#5 .8 | 6 1.9 G#5 .8 | 8 7.4 F#5 .9", 29: "0 5.6 A#5 .9 | 6 1.9 C6 .9 | 8 7.4 D#6 .95"}, 0):
        for br in breaths(lines(D, tx, "counter"), .06):
            for y, t in legato("vn_su", br, rel=.10, glide=.08, start=.10, att=.04): D.add("high", y, t - .02, 1., -.35)
            for y, t in legato("va_su", [(a, d, m - 12, v, f) for a, d, m, v, f in br], rel=.10, glide=.08, start=.10, att=.04): D.add("high", y, t - .02, .8, .4)
    # bar 31: the riff of the hands
    for i, (st, l, n) in enumerate(((0, 1.7, "D#4"), (2, .8, "D#4"), (3, 2.5, "C#4"), (6, 1.6, "D4"), (8, 1.7, "D#4"), (10, .8, "D#4"), (11, 2.5, "C#4"), (14, 1.6, "D4"))):
        m = nn(n) + (12 if i >= 4 else 0); D.note("lead", 30, st, l, m + (12 if i < 4 else 0), 1.); pub(D, "pub", 30, st, l, m, 1.); pub(D, "pub", 30, st, l, m - 12, 1.); section(D, "bones", ["tbn"], 30, st, min(l, 1.6), [m - 24, m - 12], .8 + .03 * i, .6, 0, None, .5); spic(D, "low", 30, st, m - 12, 1., "vc_sp", .2); spic(D, "vns", 30, st, m + 12, .7 + .04 * i, "vn_sp", .17)
    strings(D, "creep", 30, 0, 15.4, [nn("D5"), nn("D6")], .9, ("vn_tr",), .04, .08, .04, .7, bend=[(0, 0), (.5, 0), (1.85, 3.)])
    # bars 33-34: alone, over a chord that is nearly kind
    for b, tx in SOLO.items():
        for st, l, m, v, fl in line(tx):
            D.note("lead", b, st, l, m, v); pub(D, "pub", b, st, l, m, .95 * v); pub(D, "pub", b, st, l, m - 12, v, .6, .2); D.add("calm", key("fmp", m, D.d(b, st, l), v * .8, 0, rel=.15), D.t(b, st), .7, -.15)
            if "s" in fl: D.add("stare", play("violin", m, D.d(b, st, l), v, 0, .05, [(0, 0), (.15, 0), (D.d(b, st, l), -.45)], .08, .03, tilt=False) * 7, D.t(b, st), 1., .2); D.add("clavi", key("clavi", m - 12, .3, v), D.t(b, st), 1., .3)
    return D


def answers(D):
    for b in FULL + (8, 11, 13, 14, 20, 21, 23, 24, 25, 32):
        cell = b in (8, 9, 10, 16, 18, 20, 27, 13, 23, 24, 32)
        for st, l, v in ((4, 1.2, .95), (7, .8, .8), (12, 1.2, .95), (15, .7, .85)) if cell else ((1, .7, .7), (4, 1.6, 1.), (7, .8, .9)):
            if st >= STOP.get(b, 16) or (b == 18 and st == 15): continue
            ms = chord(b, st); D.add("comp", gtr_chord(ms[:3], D.d(b, st, l), v, False, st, strum=.006), D.t(b, st) + D.hum(.002), 1., .5)
            for m in ms: D.add("comp", key("clavi", m, D.d(b, st, l), v) * .45, D.t(b, st), 1., -.45)
        for st in range(16):
            if st % 4 in (1, 2, 3) and st < STOP.get(b, 16): D.add("comp", drum("chuck", .8) * 7, D.t(b, st) + D.hum(.002), .5 if b != 21 else .35, .5)
    for b, st, l, ms_ in ((8, 8, 3.4, "B2 F#3"), (9, 8, 3.4, "F#2 E3"), (11, 0, 2.4, "D3 F3"), (11, 3, 2.4, "F3 B3"), (11, 6, 1.6, "C#3 G#3"), (11, 8, 3.2, "C#3 F3 B3"), (15, 8, 1.4, "C#3 F3 B3"), (16, 0, 7.4, "F#2 E3"), (16, 8, 7.4, "F#2 E3"), (17, 0, 5.4, "D3 A3"), (17, 8, 3.4, "D3 F3"), (18, 0, 7.4, "F#2 E3"), (18, 8, 5.4, "D3 A3"), (19, 0, 5.4, "D3 F3"), (19, 6, 1.8, "C#3 F3"), (19, 8, 7., "C#3 G#3"),
                          (22, 8, 1.2, "F#2 C3"), (27, 0, 7.4, "G2 F3"), (27, 8, 7.4, "G2 F3"), (28, 0, 5.4, "D#3 A#3"), (28, 8, 5.4, "D#3 F#3"), (29, 0, 5.4, "D#3 F#3"), (29, 6, 1.8, "D3 F#3"), (29, 8, 7., "D3 A3"), (31, 0, 1., "F#2 C3 F#3"), (33, 8, 3., "F#2 C#3 F#3")): section(D, "bones", ["tbn_s" if l > 2 else "tbn"], b, st, l, [nn(x) for x in ms_.split()], .95, .5, 2. if (b, st) == (33, 8) else 0, "bones", .5)
    # calm chords
    for b, st, l in ((23, 0, 7.6), (23, 8, 7.6), (24, 0, 7.6), (24, 8, 7.6), (25, 0, 7.6), (25, 8, 7.6), (31, 8, 7.8), (32, 0, 7.6), (32, 8, 7.6), (33, 0, 5.6)):
        ms_ = [nn(x) for x in CH["Dmaj" if b in (31, 32) else [c for s, c in PLAN[b] if s <= st][-1]].split()]
        for i, m in enumerate(ms_): D.add("pads", key("fmp", m, D.d(b, st, l), .8, 0, rel=.2), D.t(b, st) + .006 * i, .5, (-.4, .4, -.2, .2)[i]); D.add("pads", play(("va_su", "vn_su")[m >= 62], m, D.d(b, st, l), .8, 0, .15, None, .15, .15, tilt=False) * 7, D.t(b, st), .35, (-.6, .6, -.3, .3)[i])
    for i, m in enumerate((54, 61, 64, 69, 73, 76)): pub(D, "calmpub", 31, 8 + i * 1.2, 5, m, .55 + .05 * i, .8, .3)                    # light comes in
    for b, st, l, m in ((22, 0, 1.6, "F#1"), (22, 8, 1.2, "F#1"), (15, 8, 1.4, "C#1"), (30, 0, 6, "G1"), (30, 8, 6, "G1"), (31, 0, 1., "F#1"), (10, 0, 7, "E1"), (10, 8, 7, "E1"), (16, 0, 6, "F#1"), (27, 0, 6, "G1")): pub(D, "giant", b, st, l, nn(m), 1., 1., .2, 5); pub(D, "giant", b, st, l, nn(m) + 18, .8, .5, .2, 5)
    # one glass note grows out of the silence of bar 23: the lamp becomes a doctor's light
    x = verb(key("vibe_b", 81, 1.6, 1., 0, start=.1) + .7 * key("chime", 88, 1.6, 1.), 1.6, 0, 1., 9); D.add("rev", rev(x, .85, .5), D.t(23) - .86, 1.1)
    x = sum(key("kpno", nn(q), 1.6, 1.) for q in "F#3 C4 D4 F4 C5".split()); y = verb(x[:int(1.6 * SR)], 1.4, .0, .9, 9)
    for b, d, g in ((8, .45, .9), (12, .45, .8), (16, .30, 1.1), (20, .6, .8), (27, .6, 1.1)): D.add("rev", rev(y, d, d * .4), D.t(b) - d - .005, g)
    x = sum(key("fmp", nn(q), 1.6, 1.) for q in "A3 C#4 E4 F#4 A4".split()); D.add("rev", rev(verb(x, 1.4, 0, .9, 9), .42, .2), D.t(31, 8) - .43, .8)
    return D


def song(only=None):
    D = Band(A.NAME, BPM, SW, LENGTH, UP); D.t60 = 1.5; D.echo = .75
    A.rhythm(D); A.clapping(D); A.tune(D); A.answers(D)                         # the approved demo, unchanged
    D.name = NAME; rhythm(D); clapping(D); tune(D); answers(D)
    M = D.mark
    for b, st, w, k in ((0, 0, "HOOK", 3), (1, 8, "STARE", 2), (1, 12, "THEIRS", 3), (2, 0, "TITLE", 3), (3, 0, "CLIMB", 2), (3, 8, "STARE", 2), (3, 12, "THEIRS", 2), (4, 0, "CALL", 3), (4, 8, "ANSWER", 3), (5, 0, "CALL", 2), (5, 4, "ANSWER", 2), (5, 8, "FREEZE", 3), (5, 12, "ONECLAP", 3), (6, 0, "DROP", 3), (7, 0, "CLIMB", 2), (7, 8, "HIT", 3), (7, 12, "THEIRS", 2),
                        (8, 0, "MARCH", 3), (9, 0, "MARCH", 2), (10, 0, "SHADOW", 3), (11, 0, "POINT", 3), (11, 3, "POINT", 3), (11, 6, "POINT", 3), (11, 8, "STARE", 3), (12, 0, "EYE", 2), (13, 0, "CALL", 2), (13, 8, "WHISPER", 3), (14, 0, "RUN", 3), (14, 8, "RUN", 2), (15, 0, "RUN", 2), (15, 8, "SLAM", 3), (15, 12, "THEIRS", 3), (16, 0, "DROP", 3), (17, 8, "STARE", 3), (17, 12, "THEIRS", 3), (18, 0, "DROP", 2), (19, 0, "CLIMB", 2), (19, 8, "STARE", 3),
                        (20, 0, "MIRROR", 3), (21, 0, "MIRROR", 2), (21, 8, "SMILE", 3), (22, 0, "CALL", 3), (22, 4, "ANSWER", 3), (22, 8, "FREEZE", 3), (23, 0, "LIGHT", 3), (24, 0, "INSIDE", 2), (25, 0, "NEURONS", 2), (26, 0, "BLOW", 3), (26, 4, "BLOW", 3), (26, 8, "BLOW", 3), (26, 12, "BLOW", 3), (27, 0, "DROP", 3), (28, 8, "STARE", 2), (29, 0, "FACES", 3), (29, 8, "HERFACE", 3), (30, 0, "ALLHANDS", 3), (31, 0, "SLAM", 3), (31, 4, "ONECLAP", 3), (31, 8, "MORNING", 3), (32, 0, "ALONE", 2), (33, 0, "CLIMB", 2), (33, 8, "HIT", 3), (33, 12, "THEIRS", 3)): M(b, st, w, k)
    return D


TONE = A.TONE; PARTS = A.PARTS; INTRO = A.INTRO; LEADS = A.LEADS + ["glass", "calm", "flute", "spark", "calmpub", "shade"]
T = dict(A.T, march=-30, glass=-22, shade=-19.5, gallop=-22, run=-22.5, taps=-19, high=-24.5, calm=-19.5, flute=-22.5, spark=-21, pads=-24.5, calmpub=-23)
FX = dict(A.FX, march=dict(hp=400, room=.08, lp=8000), glass=dict(hp=350, plate=.35, pump=.15), shade=dict(hp=80, room=.12, plate=.10, pump=.15), gallop=dict(hp=120, room=.12, pump=.35, eq=[("peak", 2500, 1., 1.5)]), run=dict(hp=250, plate=.2), taps=dict(hp=120, room=.3, soft=-5), high=dict(hp=350, plate=.3, pump=.35, lp=9500), calm=dict(hp=170, plate=.22, echo=.10, pump=.15), flute=dict(hp=250, plate=.28, pump=.1), spark=dict(hp=350, plate=.28, echo=.12), pads=dict(hp=180, plate=.25, pump=.4, lp=8000), calmpub=dict(hp=120, plate=.3))
