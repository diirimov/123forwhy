"""V3 - GOLDEN CURSE. 132 BPM, A minor with a sly D sharp, 16ths swung (.575). Written 16 bars long; the preview is its first 15 s (the cut falls inside bar 9, in the middle of the eight-bar drop).

THE TUNE goes down a crooked stair, jumps back up a sixth and grins.  E . D# D . C . A | . . F . E . C .      (violin: the coin rolls away and is caught)
                                                                     A . . C . . /E . | . a c . e d# c a      (three steps up, a slide, and the harpsichord snatches it back)
THE CONVERSATION. Violin: a bar and a half. Harpsichord: half a bar, always in the violin's breath. From bar 9 they change roles.
THE FLOOR. A finger-played bass guitar rolls in swung 16ths and lands ON the kick only at the bar line; everything else leans on the offbeat: hats, chops of the harpsichord (a clavinet of 1660), claps of the crowd.
THE GOLD. The king hung a gold coin round every sick neck. Coins fall in rhythm, tuned to the chord."""
from scrof import *
NAME, BPM, SW, NB, LUFS, CEIL = "SCROFULA_V3_GOLDEN_CURSE", 132, .575, 16, -12.0, -2.0; LENGTH = NB * 240 / BPM
KEY = "A minor (with D sharp and G sharp)"
def stair(ns, v=1.): return " | ".join(f"{s} {l} {n} {a * v:.2f}" for s, l, n, a in zip((0, 2, 3, 5, 7, 10, 12, 14), (1.6, .85, 1.7, 1.7, 2.1, 1.2, 1.5, 1.4), ns.split(), (1., .85, .95, .9, 1., .85, .95, .88)))
VN = {0: stair("E5 D#5 D5 C5 A4 F5 E5 C5"), 1: "0 2.0 A4 1. | 3 2.0 C5 .95 | 6 2.6 E5 1. u", 2: stair("E5 D#5 D5 C5 A4 F5 E5 G#4"), 3: "0 2.0 A4 1. | 3 2.0 C5 .95 | 6 2.6 F5 1. u",
      4: stair("E5 D#5 D5 C5 A4 F5 E5 C5"), 5: "0 1.6 A4 1. | 2 .85 B4 .8 | 3 2.0 C5 .95 | 6 2.6 E5 1. u", 6: stair("G5 F#5 F5 E5 C5 A5 G5 B4"), 7: "0 2.0 C5 1. | 3 2.0 E5 .95 | 6 2.6 G#5 1. u",
      8: "9 .9 A5 .85 | 10 1.5 C6 .95 | 12 .9 E6 1. | 13 .9 D#6 .85 | 14 .9 C6 .9 | 15 .9 A5 .85", 9: "8 .9 G5 .9 | 9 .9 E5 .85 | 10 3.6 A5 1. u", 10: "9 .9 G#5 .85 | 10 1.5 B5 .95 | 12 .9 D6 1. | 13 .9 C6 .85 | 14 .9 B5 .9 | 15 .9 G#5 .85", 11: "0 2.0 A4 1. | 3 2.0 C5 .95 | 6 2.6 F5 1. u | 9 .9 E5 .85 | 10 .9 D5 .9 | 12 .9 C5 .9 | 13 .9 B4 .85 | 14 1.4 G#4 .95",
      12: "0 1.7 A5 1. u | 2 2.7 F5 .9 | 5 2.6 D5 .95 | 8 1.7 G5 1. | 10 2.7 E5 .9 | 13 2.4 D5 .9", 13: "0 1.7 E5 1. u | 2 2.7 C5 .9 | 5 2.6 A4 .95", 14: "0 1.7 F5 1. u | 2 2.7 D5 .9 | 5 2.6 B4 .95 | 8 1.7 E5 1. | 10 2.7 C5 .9 | 13 2.4 B4 .9", 15: "0 2.0 G#4 1. | 3 2.0 B4 .95 | 6 2.6 E5 1. u"}
HP = {1: "9 .9 A5 .85 | 10 1.6 C6 .95 | 12 .95 E6 1. | 13 .95 D#6 .85 | 14 .95 C6 .9 | 15 .95 A5 .85", 3: "9 .9 G#5 .85 | 10 1.6 B5 .95 | 12 .95 D6 1. | 13 .95 C6 .85 | 14 .95 B5 .9 | 15 .95 G#5 .85", 5: "9 .9 A5 .85 | 10 1.6 C6 .95 | 12 .95 D6 .9 | 13 .95 D#6 .85 | 14 .95 E6 .95 | 15 .95 F#6 1.", 7: "9 .9 B5 .85 | 10 1.6 D6 .95 | 12 .95 F6 1. | 13 .95 E6 .85 | 14 .95 D6 .9 | 15 .95 B5 .85",
      8: " | ".join(stair("E5 D#5 D5 C5 A4 F5 E5 C5").split(" | ")[:5]), 9: "0 2.0 A4 1. | 3 2.0 C5 .95 | 6 1.8 E5 1.", 10: " | ".join(stair("E5 D#5 D5 C5 A4 F5 E5 G#4").split(" | ")[:5]), 13: "9 .9 A5 .85 | 10 1.6 C6 .95 | 12 .95 E6 1. | 13 .95 D#6 .85 | 14 .95 C6 .9 | 15 .95 A5 .85", 15: "9 .9 G#5 .85 | 10 1.6 B5 .95 | 12 .95 D6 1. | 13 .95 C6 .85 | 14 .95 B5 .9 | 15 .95 G#5 .85"}
CH = {"Am": ("A1", "A3 C4 E4 G4", "C5 E5 A5"), "F": ("F1", "F3 A3 C4 E4", "C5 F5 A5"), "E7": ("E1", "G#3 B3 D4 E4", "B4 D5 G#5"), "Dm": ("D2", "A3 C4 D4 F4", "D5 F5 A5"), "C": ("C2", "G3 C4 E4 G4", "C5 E5 G5"), "G": ("G1", "G3 B3 D4 F4", "B4 D5 G5")}
PLAN = {0: [(0, "Am")], 1: [(0, "Am")], 2: [(0, "F"), (12, "E7")], 3: [(0, "Am"), (6, "Dm"), (9, "E7")], 4: [(0, "Am")], 5: [(0, "Am")], 6: [(0, "C"), (12, "G")], 7: [(0, "Am"), (6, "E7")],
        8: [(0, "F"), (9, "Am")], 9: [(0, "Am")], 10: [(0, "F"), (9, "E7")], 11: [(0, "Am"), (6, "Dm"), (12, "E7")], 12: [(0, "Dm"), (8, "G")], 13: [(0, "Am")], 14: [(0, "Dm"), (8, "Am"), (14, "E7")], 15: [(0, "E7")], 16: [(0, "Am")]}
at = lambda b, st: at_(PLAN, b, st); mid = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]
BASS = {0: "0 .7 A1 .8 | 2 1.0 A1 1. | 3 .75 A2 .85 | 6 .9 G1 .9 | 7 2.6 A1 1. | 10 .9 A1 .95 | 11 .6 A2 .6 | 13 .85 E1 .85 | 14 .95 G1 1. | 15 .85 G#1 .9", 1: "0 .7 A1 .8 | 2 1.0 A1 1. | 3 .75 A2 .85 | 6 .9 C2 .9 | 7 2.6 D2 1. >E2 | 10 1.7 E2 1. | 14 .95 A1 1. | 15 .85 G1 .9",
        2: "0 .7 F1 .8 | 2 1.0 F1 1. | 3 .75 F2 .85 | 6 .9 C2 .9 | 7 2.6 F1 1. | 10 1.7 F1 1. | 12 .7 E1 .9 | 13 .85 E2 .85 | 14 .95 E1 1. | 15 .85 G#1 .9", 3: "0 .7 A1 .8 | 2 1.0 A1 1. | 3 .75 A2 .85 | 6 2.4 D2 1. | 9 .85 E1 .9 | 10 1.7 E1 1. | 12 .85 E2 .9 | 14 .95 F#1 1. | 15 .85 G#1 .9",
        5: "0 .7 A1 .8 | 2 1.0 A1 1. | 3 .75 A2 .85 | 6 .9 C2 .9 | 7 2.6 D2 1. >E2 | 10 .9 A1 .95 | 11 .75 A2 .8 | 13 .85 A1 .85 | 14 .95 B1 1. | 15 .85 B1 .9", 6: "0 .7 C2 .8 | 2 1.0 C2 1. | 3 .75 C3 .85 | 6 .9 G1 .9 | 7 2.6 C2 1. | 10 1.7 C2 1. | 12 .7 G1 .9 | 13 .85 G2 .85 | 14 .95 F1 1. | 15 .85 G#1 .9", 7: "0 .7 A1 .8 | 2 1.0 A1 1. | 3 .75 A2 .85 | 6 1.7 E1 1. | 8 .75 E2 .8 | 9 .85 E1 .9 | 10 1.7 E1 1. | 12 .85 E2 .9 | 13 .85 D2 .85 | 14 .95 B1 1. | 15 .85 E1 .95", 8: "0 .7 F1 .8 | 2 1.0 F1 1. | 3 .75 F2 .85 | 6 .9 C2 .9 | 7 1.8 F1 1. | 9 .7 G1 .85 | 10 1.7 A1 1. | 13 .85 E1 .85 | 14 .95 G1 1. | 15 .85 G#1 .9",
        10: "0 .7 F1 .8 | 2 1.0 F1 1. | 3 .75 F2 .85 | 6 .9 C2 .9 | 7 1.6 F1 1. | 9 .8 E1 .9 | 10 1.7 E1 1. | 13 .85 E2 .85 | 14 .95 D2 1. | 15 .85 B1 .9", 11: "0 .7 A1 .8 | 2 1.0 A1 1. | 3 .75 A2 .85 | 6 2.4 D2 1. | 9 .85 D2 .9 | 10 1.7 C2 1. | 12 .85 E1 1. | 13 .85 E2 .85 | 14 .95 D2 1. | 15 .85 C#2 .9",
        12: "0 .7 D2 .8 | 2 1.0 D2 1. | 3 .75 D3 .85 | 6 .9 C2 .9 | 7 .95 D2 1. | 8 .7 G1 .8 | 10 1.0 G1 1. | 11 .75 G2 .85 | 13 .85 F1 .85 | 14 .95 G1 1. | 15 .85 G#1 .9", 13: "0 .7 A1 .8 | 2 1.0 A1 1. | 3 .75 A2 .85 | 6 .9 G1 .9 | 7 2.6 A1 1. | 10 .9 A1 .95 | 11 .6 A2 .6 | 13 .85 A1 .85 | 14 .95 B1 1. | 15 .85 C#2 .9",
        14: "0 .7 D2 .8 | 2 1.0 D2 1. | 3 .75 D3 .85 | 6 .9 C2 .9 | 7 .95 D2 1. | 8 .7 A1 .8 | 10 1.0 A1 1. | 11 .75 A2 .85 | 13 .85 G1 .85 | 14 .95 F#1 1. | 15 .85 F1 .9", 15: "0 .7 E1 .8 | 2 1.0 E1 1. | 3 .75 E2 .85 | 6 2.4 E1 1. | 9 .85 E1 .9 | 10 1.7 E1 1. | 12 .85 E2 .9 | 14 .95 F#1 1. | 15 .85 G#1 .9"}
BASS |= {4: BASS[0], 9: BASS[1]}
ALL = range(NB)


def rhythm(D):
    for b in ALL:
        lift = b >= 4; stop = b in (3, 11)
        thump(D, b, (0, 4, 8) if stop else (0, 4, 8, 12), 1., f1=55, f0=250, tp=.017, hold=.045, dec=.078, length=.30, g=1.9, click=.55, real=.25)
        smack(D, b, (4, 12), 1., .55, 1.1, crowd=.6 if lift else .4, synth=1.); [D.add("snap", S.drum("snap", .95) * 10, D.t(b, st) - .004, 1., p) for st in (4, 12) for p in (-.5, .5)]
        for i, v in steps("6354 6354 6354 6355"): D.add("hat", hat(v, .020 + .012 * (i % 4 == 2), b * 16 + i), D.t(b, i) + D.hum(.001), 1., -.25)
        for i, v in steps("..9. ..9. ..9. ..9." if not stop else "..9. ..9. .... ...."): D.add("ohat", hat(v, .055, b + i, hold=.045, lo=6000, grit=.6), D.t(b, i), 1., .15)
        for i, v in steps("4637 4637 4637 4637"): D.add("shk", shake(v, i), D.t(b, i) - .006, 1., .42)
        for i, v in steps(".... ...7 ..6. ...." if b % 2 == 0 else ".... ...7 ..6. .6.7"): D.add("rim", rim(v, seed=i), D.t(b, i), 1., -.4)
        hits(D, b, ("..45 .... ..4. .5.6" if b % 2 == 0 else "..45 ...4 ..4. 5.56"), "conga", "conga", 1., .3); hits(D, b, ".... ..6. .... ..5." if b % 2 == 0 else ".... ..6. ...5 ..6.", "tumba", "conga", 1., .15)
        if lift: hits(D, b, "4.75 4.75 4.75 4.75", "tamb2", "tamb", 1., .5)
    for b, v, w in ((0, .5, .4), (4, 1., .9), (8, .3, 0), (12, .8, .7)): D.add("crash", S.drum("crash", .95) * 10, D.t(b), v, -.15); w and D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b), w)
    for b, st, n, v, q, p in ((3, 12, "tom_h", .85, 4, .35), (3, 13, "tom_h", .85, 2, .2), (3, 14, "tom_l", .95, 2, -.1), (3, 15, "tom_l", 1., 0, -.3), (7, 14, "tom_h", .7, 3, .3), (7, 15, "tom_h", .7, 0, .1), (11, 14, "tom_h", .8, 3, .3), (11, 15, "tom_l", .9, 0, -.2)): D.add("tom", S.drum(n, v, pitch=q) * 10, D.t(b, st), 1., p)
    for b, d in ((4, 2.), (12, 2.)): D.add("rise", rise(D.beat * d, b), D.t(b) - D.beat * d, .8)
    L = basslines(D, BASS, gate=.95); subline(D, L, bal=.5, g=1.6, dec=.9, punch_=6, harm=.25)
    for i, (t, d, m, to, v) in enumerate(L): D.add("bass", funk(m, d, to, v, i, .5 if m >= 43 else .2, v < .65), t - .002)
    play_bass(D, [(t, d, m, to, v) for t, d, m, to, v in L if v >= .65], oak, "synb", g=2.0, dec=.22, knock=.7)
    return D


def duel(D):
    # the violin: one player, talking; from the lift the section joins him an octave up
    sg = lines(D, VN, "lead"); q = [(t, d * .94, m, v, fl + (["g1"] if (i % 8 == 4 and "u" not in fl) else [])) for i, (t, d, m, v, fl) in enumerate(sg)]
    for y, t in fiddle(q, att=.6): D.add("fiddle", y, t - .012, 1., -.08)
    for t, d, m, v, fl in sg:
        b = int((t + .02) / (4 * D.beat)); k = D.k("vs"); solo = b in (8, 9, 10)
        D.add("vns", vsec(m, d * .72, v, k, body=.45, solo=.4), t - .010); D.add("vns", vsec(m - 12, d * .7, v, k, "va", solo=0.) if m - 12 >= 48 else chug([m - 12], d * .7, v, k), t - .008, .55)
        if 4 <= b < 8 or b >= 11: D.add("top", vsec(m + 12, d * .7, v, k + 1, body=.4, solo=.5), t - .010)
        D.add("pluck", pluck(m, min(d, .2), None, v, fc=650., env=3000., dec=.09), t)
        if b >= 4: D.add("stack", saws7(m - 12 if m >= 72 else m, d * .85, None, v, 4200.), t)
    # the harpsichord answers
    for t, d, m, v, fl in lines(D, {b: HP[b] for b in (8, 9, 10)}, None):       # when it has the tune, the violins stay with it
        k = D.k("vs"); D.add("vns", vsec(m, d * .72, v, k, body=.45, solo=.4), t - .010, .9); D.add("top", vsec(m + 12, d * .7, v, k + 1, body=.4, solo=.5), t - .010)
    for t, d, m, v, fl in lines(D, HP, "answer"):
        b = int((t + .02) / (4 * D.beat)); k = D.k("ha"); D.add("hpsi", royal(m, d, v, k), t); D.add("glock", key("glock", m if m >= 79 else m + 12, .5, v, k), t, 1., .35)
        D.add("pluck", pluck(m, min(d, .15), None, v, fc=700., env=4200., dec=.06), t, .9)
        if b in (8, 9, 10): D.add("stack", saws7(m, d * .8, None, v, 4200.), t); D.add("hpsi", cemb(m, d, v, k, four=.4, low=.0, bite=.8, body=.2), t, .5)
    return D


def purse(D):
    # chops: a clavinet of 1660. Lute stop and two harpsichords, damped by the hand
    for b in ALL:
        for st, l, v in ((2, .9, .8), (6, 1.3, 1.), (7, .5, .42), (10, .9, .85), (13, .5, .45), (14, 1.3, 1.)):
            if b in HP and st > 8 and b not in (8, 9, 10): continue
            for i, m in enumerate(mid(b, st)): D.add("chop", cemb(m, D.d(b, st, l), v, 0, four=.3, bite=.9, body=0., ring=.15 if l < 1 else .19, rel=.05), D.t(b, st) + .004 * i, .5, .3 * (-1) ** i)
    # disco strings: one long line above, sliding
    ST_ = {4: "0 7.6 A5 .9 | 8 7.6 C6 .85", 5: "0 7.6 C6 .9 | 8 3.6 E6 .9", 6: "0 11.4 C6 .9 | 12 3.6 D6 .9", 7: "0 5.6 E6 .9 | 6 5.6 D6 .95", 8: "0 8.6 C6 .85 | 9 6.6 E6 .85", 9: "0 7.6 D6 .8 | 8 7.6 C6 .85", 10: "0 8.6 C6 .85 | 9 6.6 B5 .9", 11: "0 5.6 C6 .85 | 6 5.6 D6 .9 | 12 3.6 E6 .95", 12: "0 7.6 F6 .9 | 8 7.6 D6 .85", 13: "0 15.4 E6 .9", 14: "0 7.6 F6 .9 | 8 7.6 E6 .9", 15: "0 15.4 D6 .95"}
    sg = lines(D, ST_, "strings"); sg = [(t, d * .98, m, v, f) for t, d, m, v, f in sg]
    soloist(D, "disco", sg, 1., -.45, .8, 1); [D.add("disco", y, t - .008, .7, .5) for y, t in sing(sg, "violin", glide=.12, idx=4, zone=3.)]
    # gold: coins on the offbeats, one that lands and spins when the violin has slid home
    for b in ALL:
        c = high(b, 8)
        for st, i, v in ((2, 1, .5), (10, 2, .5), (14, 0, .7)) if b % 2 == 0 else ((2, 1, .5),): m = c[i] + 24; D.add("coin", coin(m if m <= 105 else m - 12, v, D.k("cn"), .07), D.t(b, st), 1., (-1) ** D.k("cp") * .6)
        if b in (1, 3, 7, 9, 13, 15): D.add("coin", coin(high(b, 9)[1] + 24, 1., b, .22, 1.), D.t(b, 8), 1., .3); D.note("coin", b, 8, 2, high(b, 9)[1] + 24, 1.)
    for b, st, n, v in ((0, 0, "A5", .8), (2, 0, "A5", .7), (4, 0, "E6", 1.), (6, 0, "E6", .9), (10, 0, "A5", .9), (12, 0, "D6", .9), (14, 0, "D6", .9)): D.add("bell", bell(nn(n), v, D.k("be"), .55), D.t(b, st), 1., -.35); D.note("bell", b, st, 4, nn(n), v)
    for b, st, l, v in ((4, 0, 1.4, 1.), (4, 14, 1.2, .9), (6, 0, 1.4, 1.), (6, 10, 1.4, .9), (7, 6, 1.4, 1.), (10, 0, 1.4, .9), (12, 0, 1.4, 1.), (14, 0, 1.4, 1.)): r = nn(CH[at(b, st)][0]) + 12; r += 12 if r < 45 else 0; tromb(D, "brass", b, st, l, [r, r + 7, r + 12], v)
    return D


def post(P, D): P["space"] = P["space"] * db(-1.); return P


def song(only=None):
    D = Court(NAME, BPM, SW, LENGTH, 0); D.t60 = 1.15; D.echo = .75; rhythm(D)
    if only != "db": duel(D); purse(D)
    for b, st, w, k in ((0, 0, "the crooked stair: violin, rolling bass, full drums", 3), (1, 6, "the slide", 2), (1, 8, "a coin lands; the harpsichord answers", 3), (3, 8, "coin, answer over E7", 2), (3, 12, "one beat without a kick", 2), (4, 0, "DROP: violins an octave up, disco strings, brass", 3), (6, 0, "the stair a third higher", 2), (8, 0, "roles change on an F nobody expects: the harpsichord has the tune, the violin answers", 2), (12, 0, "second theme", 3)): D.mark(b, st, w, k)
    return D


TONE = tone_(-4.0, 2.8, -1.8, 0., wide=1.5)
PARTS = [("lead", "fiddle"), ("answer", "hpsi"), ("bass", "sub")]
LEADS = ["fiddle", "vns", "top", "pluck", "stack", "hpsi", "glock"]; TUNES = ["lead", "answer"]
INTRO, IBARS = None, 2
RIDES = dict(fiddle=[(0, 0.), (4, 1.), (6, 1.8), (8, 1.)], disco=[(0, 0.), (6, -1.5), (8, 0.)], hpsi=[(0, 0.), (4, 1.), (8, 2.)], stack=[(0, 0.), (4, 1.5)], sub=[(0, -.4), (4, .4)], bass=[(0, -.5), (4, .6)], clap=[(0, -.5), (4, .8)], chop=[(0, 0.), (4, 1.)], tamb=[(0, 0.), (4, 1.)], ohat=[(0, -1.), (4, .5)])
T = dict(kick=-9.4, sub=-9.4, synb=-17.5, bass=-13.8, snare=-22., clap=-18.8, snap=-25, hat=-28.5, ohat=-25, shk=-28, rim=-26, conga=-27, tamb=-28, tom=-22, crash=-27, boom=-23, rise=-26,
         fiddle=-17.4, vns=-19.4, top=-22.5, pluck=-22.5, stack=-22, hpsi=-17.0, glock=-30, chop=-19.5, disco=-23.5, coin=-26, bell=-25, brass=-23.5)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=380, pump=.5, hold=.018, rel=.05), synb=dict(hp=85, mono=1, pump=.55, hold=.02, rel=.07), bass=dict(mono=1, hp=80, soft=-3, pump=.35, hold=.018, rel=.06, eq=[("peak", 800, .9, 2.5)]), snare=dict(soft=-3, room=.18, punch=2), clap=dict(soft=-4, room=.26, hp=370), snap=dict(hp=700, room=.2), hat=dict(hp=6000, lp=13000, soft=-5), ohat=dict(hp=5000, lp=12500, soft=-6, pump=.4), shk=dict(hp=4000, lp=12000), rim=dict(hp=400, room=.15), conga=dict(hp=130, room=.14), tamb=dict(hp=3500, lp=12000), tom=dict(soft=-2, room=.2, punch=3), crash=dict(hp=400, lp=11000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=500, lp=10000),
          fiddle=dict(hp=210, soft=-3, room=.14, plate=.10, echo=.05, eq=[("peak", 2900, 1., -1.5), ("peak", 700, .9, 1.5)]), vns=dict(ms=1.5, hp=200, soft=-3, punch=2, room=.2, plate=.12, eq=[("peak", 2900, 1., -1.5)]), top=dict(hp=500, lp=10500, room=.2, plate=.18, soft=-4), pluck=dict(hp=200, lp=8000, plate=.08, echo=.08, pump=.15), stack=dict(ms=2, hp=170, lp=8000, pump=.45, room=.06, plate=.06), hpsi=dict(hp=190, soft=-3, punch=2, room=.12, plate=.14, echo=.08, eq=[("peak", 3200, 1., -1.5)]), glock=dict(hp=700, lp=10500, plate=.2, echo=.1), chop=dict(hp=240, lp=9000, soft=-4, punch=3, room=.10, plate=.05, pump=.15), disco=dict(ms=2, hp=350, room=.12, plate=.26, pump=.35, eq=[("highshelf", 6000, .7, -2.)]), coin=dict(hp=1500, lp=11000, plate=.16, echo=.12), bell=dict(hp=500, lp=10500, plate=.24, echo=.1), brass=dict(hp=110, room=.18, plate=.08, pump=.25))
CHECK = [(0, 2, "stair"), (2, 4, "stair on F"), (4, 6, "drop"), (6, 8, "a third higher"), (8, 12, "roles change"), (12, 16, "second theme")]
