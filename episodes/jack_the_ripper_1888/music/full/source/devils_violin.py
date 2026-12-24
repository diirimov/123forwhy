"""THE DEVIL'S VIOLIN, the whole song. 134 BPM, G minor, 134 beats = 60.000 s. No ending: the last beat is the run that leads back into bar 1.
Bars 1-8 are the approved V1. What was only there because the preview stopped at 15 s is gone (the ring-out chord, the fade, the holes in bar 8).
bars  1-8    0.00  the approved opening                                          the tune, the one-beat stop, the drop
bars  9-12  14.33  FEAR          violin calls, low brass and cellos answer        full drums, the bass gallops in octaves
bars 13-19  21.49  THE WATCH     the tune's tritone becomes tick and tock (3+3+2); a low line for the empty square; the tune comes back at 1:44 (28.66)
bars 20-24  34.03  THE WITNESS   one beat of tape running backwards, then C minor and a tango accent; a question that rises, an answer that falls
bar  25     42.99  half a bar    the run up
bars 26-29  43.88  THE FIFTH     the tune in running sixteenths over a bass that sinks G F# F E Eb D
bars 30-34  51.05  THE QUESTION  everything: tune, its second voice, trumpets, the high line now climbs; bar 34 hangs on D7 and runs into bar 1"""
from ripper import *
import v1_devils_violin as V1
BPM, SW, LUFS, CEIL = 134, .53, -12.5, -2.1
NAME = "JACK_THE_RIPPER_FULL_THE_DEVILS_VIOLIN"; LENGTH = 60.; HALF = 24; LAST = 33; NEW = 7          # bars before NEW are the approved performance itself, note for note and stroke for stroke
T0 = {0: "0 1.5 G5 1. | 2 .85 G5 .9 | 3 1.9 C#5 1. | 5 1.7 D5 .95 g | 7 1.7 Bb4 .9 | 9 2.6 D5 .95 | 12 1.9 G5 1. g | 14 1.8 Bb5 .95",
      1: "0 1.5 F#5 1. | 2 .85 F#5 .9 | 3 1.9 C5 1. | 5 1.7 D5 .95 g | 7 1.7 A4 .9 | 9 2.6 D5 .95 | 12 1.9 F#5 1. g | 14 1.8 A5 .95",
      2: "0 1.5 G5 1. | 2 .85 G5 .9 | 3 1.9 Db5 1. | 5 1.7 Eb5 .95 g | 7 1.7 Bb4 .9 | 9 2.6 Eb5 .95 | 12 1.9 G5 1. g | 14 .95 Bb5 .95",
      3: "0 1.5 A5 1. | 2 .85 A5 .9 | 3 1.9 Eb5 1. | 5 1.7 F#5 .95 g | 7 1.7 C5 .9 | 9 2.2 D5 .95"}
TR = lambda s, a, n: s.replace(a, n)
OPEN = dict(T0) | {4: TR(T0[0], "12 1.9 G5 1. g | 14 1.8 Bb5 .95", "12 3.6 G5 1. t"), 5: T0[1], 6: TR(T0[2], "12 1.9 G5 1. g | 14 .95 Bb5 .95", "12 1.9 G5 1. g | 14 .95 Bb5 .95"), 7: TR(T0[3], "9 2.2 D5 .95", "9 1.7 D5 .95 | 11 .8 D5 .85 | 12 .9 F#5 .95 | 13 .9 A5 .95 | 14 .9 C6 1. | 15 .9 F#6 1.")}
six = lambda s: " | ".join(f"{i} .85 {n} {1. if i in (0, 3, 5, 7, 9, 12, 14) else .8}" for i, n in enumerate(s.split()))
TUNE = OPEN | {
    # FEAR: half a bar of tune, half a bar of answer
    8: "0 1.5 G5 1. | 2 .85 G5 .9 | 3 1.9 C#5 1. | 5 2.7 D5 .95 g", 9: "0 1.5 F#5 1. | 2 .85 F#5 .9 | 3 1.9 C5 1. | 5 2.7 D5 .95 g", 10: "0 1.5 G5 1. | 2 .85 G5 .9 | 3 1.9 Db5 1. | 5 2.7 Eb5 .95 g",
    11: "0 1.5 A5 1. | 2 .85 A5 .9 | 3 1.9 Eb5 1. | 5 1.7 F#5 .95 g | 7 1.7 C5 .9 | 9 .9 D5 .9 | 10 .9 F#5 .9 | 11 .9 A5 .95 | 12 .9 C6 1. | 13 .9 A5 .9 | 14 .9 F#5 .9 | 15 .9 D5 .9",
    # THE WATCH
    12: "0 .8 G5 1. | 3 .8 C#5 .95 | 6 .8 G5 .95 | 8 .8 C#5 .95 | 11 .8 G5 1. | 14 .8 C#5 .95", 13: "0 .8 Ab5 1. | 3 .8 D5 .95 | 6 .8 Ab5 .95 | 8 .8 D5 .95 | 11 .8 Ab5 1. | 14 .8 D5 .95",
    14: "0 3.8 D4 1. u | 4 1.9 Eb4 .9 g | 6 1.9 D4 .9 | 8 3.8 C#4 1. g | 12 1.9 D4 .95 g | 14 1.9 G4 .95", 15: "0 3.8 F#4 1. u | 4 1.9 G4 .9 g | 6 1.9 F#4 .9 | 8 3.8 Eb4 1. g | 12 .9 F#4 .9 | 13 .9 A4 .95 | 14 .9 C5 1. | 15 .9 F#5 1.",
    16: TR(T0[0], "12 1.9 G5 1. g | 14 1.8 Bb5 .95", "12 3.6 G5 1. t"), 17: T0[1], 18: "0 1.5 G5 1. | 2 .85 G5 .9 | 3 1.9 Db5 1. | 5 1.7 Eb5 .95 g | 7 1.7 Bb4 .9 | 9 2.6 Eb5 .95",
    # THE WITNESS
    19: "0 2.8 Eb5 1. | 3 2.8 D5 .9 g | 6 1.8 C5 .95 | 8 2.8 F#4 1. | 11 2.8 G4 .95 g | 14 1.8 C5 .9", 20: "0 2.8 D5 1. | 3 2.8 C#5 .9 g | 6 1.8 D5 .95 g | 8 1.7 Bb4 1. | 10 .9 A4 .9 | 11 1.8 G4 .95 | 13 .9 Bb4 .9 | 14 .9 C#5 .95 | 15 .9 D5 1.", 21: "0 2.8 C5 1. | 3 2.8 Bb4 .9 g | 6 1.8 A4 .95 | 8 2.8 F#4 1. | 11 2.8 A4 .95 | 14 1.8 D5 .95",
    22: "0 1.5 Bb4 1. | 2 .85 Bb4 .9 | 3 1.9 C#5 1. | 5 5.5 D5 1. g", 23: "0 1.5 D5 .9 | 2 .85 D5 .8 | 3 1.9 C5 .9 | 5 2.7 Bb4 .85 g | 8 5.3 A4 .9 g | 14 .9 D4 .85 | 15 .9 F#4 .9",
    24: "0 .9 A4 .9 | 1 .9 C5 .9 | 2 .9 D5 .9 | 3 .9 F#5 .95 | 4 .9 A5 .95 | 5 .9 C6 1. | 6 .9 D6 1. | 7 .9 F#6 1.",
    # THE FIFTH
    25: six("G5 G5 G5 C#5 C#5 D5 D5 Bb4 Bb4 D5 D5 D5 G5 G5 Bb5 Bb5"), 26: six("F#5 F#5 F#5 C5 C5 D5 D5 A4 A4 D5 D5 D5 F#5 F#5 A5 A5"), 27: six("G5 G5 G5 D5 D5 F5 F5 Bb4 Bb4 D5 D5 D5 F5 F5 G5 G5"), 28: six("Bb5 Bb5 Bb5 E5 E5 G5 G5 C#5 Eb5 G5 Bb5 G5 F#5 A5 C6 F#6"),
    # THE QUESTION
    29: T0[0], 30: T0[1], 31: T0[2], 32: "0 1.5 A5 1. | 2 .85 A5 .9 | 3 1.9 Eb5 1. | 5 1.7 F#5 .95 g | 7 1.7 C5 .9 | 9 2.6 D5 .95 | 12 1.9 A5 1. g | 14 .95 C6 .95", 33: "0 1.5 C6 1. | 2 .85 C6 .9 | 3 1.9 F#5 1. | 5 1.7 A5 .95 g | 7 1.7 D5 .9 | 9 2.6 F#5 .95"}
ANSW = {8: "8 .9 D4 1. | 9 .9 C#4 .9 | 10 1.7 D4 1. | 12 1.7 Bb3 .95 | 14 1.7 G3 1.", 9: "8 .9 D4 1. | 9 .9 C4 .9 | 10 1.7 D4 1. | 12 1.7 A3 .95 | 14 1.7 F#3 1.", 10: "8 .9 Eb4 1. | 9 .9 Db4 .9 | 10 1.7 Eb4 1. | 12 1.7 Bb3 .95 | 14 1.7 G3 1.",
        22: "12 .9 D4 .9 | 13 .9 D4 .8 | 14 .9 C#4 .9 | 15 .9 C#4 .8", 23: "0 1.5 D4 1. | 2 .85 D4 .9 | 3 1.9 C4 1. | 5 2.7 Bb3 .95 g | 8 3.7 A3 1. g | 12 3.7 F#3 1. g"}
SEC = {29: "0 1.5 Bb4 1. | 2 .85 Bb4 .9 | 3 1.9 G4 1. | 5 1.7 Bb4 .95 | 7 1.7 G4 .9 | 9 .9 Bb4 .95 | 10 .9 G4 .85 | 11 .9 Bb4 .9 | 12 1.9 D5 1. | 14 1.8 G5 .95", 30: "0 1.5 D5 1. | 2 .85 D5 .9 | 3 1.9 A4 1. | 5 1.7 A4 .95 | 7 1.7 F#4 .9 | 9 .9 A4 .95 | 10 .9 F#4 .85 | 11 .9 A4 .9 | 12 1.9 D5 1. | 14 1.8 F#5 .95",
       31: "0 1.5 Eb5 1. | 2 .85 Eb5 .9 | 3 1.9 Bb4 1. | 5 1.7 G4 .95 | 7 1.7 G4 .9 | 9 .9 G4 .95 | 10 .9 Bb4 .85 | 11 .9 C#5 .9 | 12 1.9 Eb5 1. | 14 1.8 G5 .95", 32: "0 1.5 F#5 1. | 2 .85 F#5 .9 | 3 1.9 C5 1. | 5 1.7 D5 .95 | 7 1.7 A4 .9 | 9 .9 A4 .95 | 10 .9 C5 .85 | 11 .9 D5 .9 | 12 1.9 F#5 1. | 14 1.8 A5 .95", 33: "0 1.5 A5 1. | 2 .85 A5 .9 | 3 1.9 D5 1. | 5 1.7 F#5 .95 | 7 1.7 A4 .9 | 9 2.6 D5 .95"}
RUN = "D4 F#4 A4 C5 Eb5 F#5 A5 C6"
#        1-8 as approved                       FEAR                THE WATCH                              THE WITNESS                       half   THE FIFTH                    THE QUESTION
ROOT = "G1 A1 Bb1 C2 G1 A1 Bb1 C2   G1 A1 Bb1 C2   G1 Ab1 G1 A1 G1 A1 Bb1   C2 Bb1 A1 G1 D2   D2   G1 F#1 F1 E1   G1 A1 Bb1 C2 D2".split()
WAY = {0: "G1 G#1", 1: "A1 A1", 2: "Bb1 B1", 4: "G1 G#1", 5: "A1 A1", 6: "Bb1 B1", 8: "G1 G#1", 9: "A1 A1", 10: "Bb1 B1", 11: "C2 F#1", 12: "G1 G1", 13: "Ab1 Ab1", 14: "G1 G#1", 15: "A1 F#1", 16: "G1 G#1", 17: "A1 A1", 18: "Bb1 B1", 22: "G1 C#2", 23: "D2 C#2", 25: "G1 G1", 26: "F#1 F#1", 27: "F1 F1", 29: "G1 G#1", 30: "A1 A1", 31: "Bb1 B1", 32: "C2 C#2", 33: "D2 F#1"}
_a = ["G3 D4 Bb4", "F#3 C4 A4", "G3 Db4 Bb4", "F#3 C4 A4"]
CHOP = _a * 3 + ["G3 D4 Bb4", "Ab3 Eb4 C5", "G3 D4 Bb4", "F#3 C4 A4", "G3 D4 Bb4", "F#3 C4 A4", "G3 Db4 Bb4", "G3 Eb4 C5", "G3 D4 Bb4", "F#3 C4 A4", "G3 D4 Bb4", "F#3 C4 A4", "F#3 C4 A4", "G3 D4 Bb4", "F#3 C4 A4", "G3 D4 Bb4", "G3 Db4 Bb4"] + _a + ["F#3 C4 A4"]
_s = ["G2 D3 Bb3 G4", "A2 F#3 C4 F#4", "Bb2 G3 Db4 G4", "C3 F#3 A3 D4"]
STAB = {b: _s[b % 4] for b in range(12)} | {12: "G2 D3 Bb3 G4", 13: "Ab2 Eb3 C4 Ab4", 16: _s[0], 17: _s[1], 18: _s[2], 19: "C3 G3 C4 Eb4", 25: _s[0], 26: "F#2 D3 C4 F#4", 27: "F2 D3 Bb3 G4", 28: "E2 G3 Db4 G4", 29: _s[0], 30: _s[1], 31: _s[2], 32: _s[3], 33: "D3 F#3 C4 F#4"}
CALL = {4: "G2 D3 D4 Bb4", 5: "A2 F#3 C4 A4", 6: "Bb2 G3 Db4 Bb4"} | {16: "G2 D3 D4 Bb4", 17: "A2 F#3 C4 A4"} | {29: "G2 D3 D4 Bb4", 30: "A2 F#3 C4 A4", 31: "Bb2 G3 Db4 Bb4", 32: "C3 F#3 A3 A4"}
FULL = {4, 5, 6, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 25, 26, 27, 28, 29, 30, 31, 32, 33}; TANGO = {19, 20, 21}; TICK = {12, 13}; ASK = {22, 23}; TOP = set(range(29, 34))


class Song(Band):
    """bar 25 has two beats: everything after it starts half a bar earlier than a plain grid would say"""
    keep = None
    def t(s, bar, st=0.): return super().t(bar, st) - (2 * s.beat if bar > HALF else 0.)
    def add(s, bus, x, t, g=1., p=0.):
        super().add(bus, x, t, g, p)
        if s.keep is not None and t < s.edge: b, s.bus = s.bus, s.keep; super().add(bus, x, t, g, p); s.bus = b
    def approved(s):
        """V1 played once more, exactly as delivered (same seed, same order of players); only what begins before bar 8 is kept"""
        s.edge = s.t(NEW) - .03; s.keep = {}; V1.rhythm(s); V1.tune(s); V1.band_(s); s.bus, s.keep = s.keep, None; s.kicks = [k for k in s.kicks if k < s.edge]; s.log = {k: [q for q in v if q["t"] < s.edge] for k, v in s.log.items()}


def rhythm(D):
    for b in range(NEW, LAST + 1):
        drop = b >= 7; stop = 12 if b == 3 else 8 if b == HALF else 16; c = lambda p: "".join(q if i < stop else "." for i, q in enumerate(p.replace(" ", "")))
        kick4(D, b, [s for s in (0, 4, 8, 12) if s < stop], 1., 51, .055, .10, .30, .40)
        backbeat(D, b, [s for s in (4, 12) if s < stop], "sn_rim" if drop else "sn", True, 1. if drop else .85, .75)
        put(D, "ghosts", "sn_g", b, c("..3. ..23 ..3. ..2." if not drop else "..34 ..34 ..34 ..35" if b not in TANGO else "...4 ..5. ...4 ..5."), 1., .08)
        put(D, "tamb", "tamb", b, c("..7. ..7. ..7. ..7." if not drop else "4.84 4.84 4.84 4.84" if b not in TOP else "5695 5695 5695 5696"), 1., .35)
        put(D, "ohat", "hh_o", b, c("..8. ..8. ..8. ..8."), 1., .15, length=.12)
        if drop: put(D, "hat", "hh_c", b, c("6354 6354 6354 6355"), 1., -.25)
        clock(D, b, "k.o. k.o. k.o. KoOo" if b == 3 else c("KoOo KoOo KoOo KoOo") if b in TICK else c("K.O. K.O. K.O. K.O.") if b in ASK or b in (14, 15) else c("k.o. k.o. k.o. k.o."), 1.25 if b in TICK else 1.)
    for b, st, v in ((7, 14, .75), (7, 15, .85), (11, 14, .7), (11, 15, .8), (15, 12, .7), (15, 13, .75), (15, 14, .85), (15, 15, .95), (24, 0, .6), (24, 1, .55), (24, 2, .65), (24, 3, .65), (24, 5, .8), (24, 6, .85), (24, 7, .95), (28, 14, .8), (28, 15, .9), (32, 14, .7), (32, 15, .8), (33, 13, .75), (33, 14, .85), (33, 15, .95)): D.add("snare", drum("sn", v) * 10, D.t(b, st), .75, 0)
    kick4(D, 7, [14], .9, 51)
    for b in (15, 28, 33): kick4(D, b, [14], .85, 51)
    for b, v in ((8, .75), (12, .6), (16, 1.), (19, .7), (25, .9), (29, 1.), (31, .6)): D.add("crash", drum("crash", v) * 10, D.t(b), 1., -.15)
    for b, st, v in ((7, 4, .8), (11, 4, .8), (16, 0, 1.), (17, 4, .8), (21, 4, .7), (25, 0, 1.), (27, 4, .8), (29, 0, 1.), (32, 4, .8)): D.add("whip", drum("slap", .9) * 10, D.t(b, st), v, .3)
    S_ = []
    for b in range(NEW, LAST + 1):
        r = ROOT[b]; up = lambda n: n[:-1] + str(int(n[-1]) + 1)
        if b == HALF: L = [(0, 1.3, r, .85), (2, .85, r, .95), (3, .9, r, .85), (4, .85, r, .9), (5, .85, r, .9), (6, .85, r, .95), (7, .85, "F#1", 1.)]
        elif b in TANGO: f = {19: "G1", 20: "D2", 21: "D2"}[b]; L = [(0, 1.6, r, .95), (3, .95, up(r) if b != 19 else "C2", .8), (4, .8, r, .8), (6, .9, f, .95), (7, .8, f, .8), (8, 1.6, r, .95), (11, .95, up(r) if b != 19 else "C2", .8), (12, .8, r, .8), (14, .85, f, .95), (15, .85, {19: "B1", 20: "Bb1", 21: "G#1"}[b], .85)]
        else:
            L = [(0, 1.3, r, .8)] + [(s, l, r, v) for s, l, v in ((2, .85, .95), (3, .9, .8), (6, .85, .95), (7, .9, .8), (10, .85, .95), (11, .9, .8))]
            if b in WAY and b != 7: w = WAY[b].split(); L += [(14, .85, w[0], .95), (15, .9, w[1], .85)]
            if b == 7: L[-2:] = [(10, .85, "C2", .95), (11, .9, "C#2", .85), (14, .85, "D2", .95), (15, .85, "F#1", 1.)]
            if b == 28: L = L[:5] + [(8, 1.3, "Eb2", .85), (10, .85, "Eb2", .95), (11, .9, "Eb2", .8), (12, 1.3, "D2", .85), (14, .85, "D2", .95), (15, .85, "F#1", 1.)]
            if b == 18: L[-2:] = [(14, .85, "D2", .95), (15, .9, "B1", .85)]
            if b in FULL or b in TICK: L = [(a_, l_, up(n_) if a_ in ((3, 11) if b not in (7, 28) else (3,)) else n_, v_ * (.72 if a_ in (3, 11) else 1)) for a_, l_, n_, v_ in L]
            if b in FULL and r == "C2": L = [(a_, l_, "C3" if a_ == 3 else n_, v_) for a_, l_, n_, v_ in L]
        for st, l, n, v in L:
            m = nn(n); d = D.d(b, st, l); t = D.t(b, st); S_.append((t, d, m, v, None)); D.add("bass", growl(m, d, 210, 1500 if b < 4 else 1800 if b in TICK or b in ASK else 2100, .075, .38, 1.9, v), t); D.add("arco", key("cb_sp", m + 12 if m < 40 else m, min(d, .14), v, D.k("cb")), t - .008, .7); D.add("arco", key("vc_sp", m + 12, min(d, .12), v, D.k("vc")), t - .008, .7, .1); D.note("bass", b, st, l, m, v)
    sub_in_phase(D, S_, bal=.6, harm=.5); return D


def tune(D):
    sg = lines(D, {b: t for b, t in TUNE.items() if b >= NEW}); bar = lambda b: D.t(b) - .01; part = lambda a, b: [z for z in sg if bar(a) <= z[0] < bar(b)]; nt = lambda L: [(t, d, m, v, [f for f in fl if f != "t"]) for t, d, m, v, fl in L]
    B_, W, E_, N, Q, P, F_ = part(NEW, 12), part(12, 14), part(14, 16), part(16, 19), part(19, 22), part(22, 25), part(25, 34)
    fiddle(D, "solo", sg, 1., 0.)
    big = B_ + N + F_
    section_line(D, "vns", big, v=1.); section_line(D, "high", [z for z in big if z[2] < 82], oct_=12, v=.8, wide=.7); section_line(D, "low", big, ("vc_su", "vc_sp"), oct_=-12, wide=.2)
    section_line(D, "vns", Q, v=.8); section_line(D, "low", Q, ("vc_su", "vc_sp"), oct_=-12, wide=.2, v=.9); section_line(D, "high", [z for z in Q if z[0] > bar(21)], oct_=12, v=.6, wide=.7); section_line(D, "vns", E_, ("va_su", "va_sp"), v=.9, wide=.6); section_line(D, "high", [z for z in E_ if z[0] < D.t(15, 12) - .01], oct_=12, v=.7, wide=.7); section_line(D, "vns", P, v=.7, body=.7)
    for t, d, m, v, fl in W:                                                  # tick and tock: plucked violins in octaves, left and right
        s = -.5 if m in (79, 80) else .5; D.add("vns", key("vn_pz", m, .3, v, D.k("pz")), t - .006, 1.3, s); D.add("high", key("vn_pz", m + 12 if m + 12 < 93 else m, .25, v, D.k("pz")), t - .006, 1.2, -s); D.add("vns", key("vn_sp", m, .12, v, D.k("vn_sp")), t - .012, .8, s)
    for q, cut in ((B_, 3600), (N, 3600), (F_, 3900)):
        for y, t in saws(nt(q), cut, oct_=-12, env=1., seed=2): D.add("saw", y, t, 1.)
        for y, t in saws(nt(q), cut + 1600, oct_=0, env=.6, seed=3): D.add("saw", y, t, .5)
    for y, t in saws(nt(sorted(Q + W + E_ + P, key=lambda z: z[0])), 2400, oct_=-12, env=.9, seed=4): D.add("saw", y, t, .8)
    an = lines(D, ANSW, log="answer")                                         # the answer: cellos and trombones as one voice
    section_line(D, "low", an, ("vc_su", "vc_sp"), v=1.25, wide=.35)
    for t, d, m, v, fl in an:
        if m >= 50: D.add("brass", horn("tbn" if d < .3 else "tbn_s", m, d, v, D.k("tbn"), .3), t, .75, .15); D.add("brass", horn("tbn" if d < .3 else "tbn_s", max(m - 12, 40), d, v, D.k("tbn"), .3), t, .45, -.2)
    for y, t in saws(an, 2300, oct_=0, env=1., seed=5): D.add("saw", y, t, .9)
    s2 = lines(D, SEC, log="second"); section_line(D, "vns", s2, v=.75, wide=.8)                                   # the second voice of the finale
    for t, d, m, v, fl in part(29, 34):                                       # and trumpets on the tune's first notes
        if m <= 82 and d < .34: D.add("brass", horn("tpt", m, min(d, .2), v, D.k("tpt"), .3), t, .42, .25)
    def sweep(b, back=False):
        R = C(RUN); R = R[::-1] if back else R; u = D.t(b, 12); h = D.beat / 8
        for i, m in enumerate(R):
            y = play("violin", m, h * .95, .8 + .025 * i, i, .03, None, .07, .005, tilt=False) * 7; z = key("vsolo_sp", m, .10, .9, i)
            if back: y = rev(y, min(h * 1.6, len(y) / SR), .01); z = rev(z, .10, .01)
            D.add("solo", y, u + i * h, 1.); D.add("solo", z, u + i * h - .008, .8); D.note("run", b, 12 + i / 2, .5, m, .9)
    sweep(18, True); sweep(33); return D


BEAT = {(28, 3): "F#3 C4 A4", (18, 3): "F#3 C4 A4", (14, 2): "G3 C#4 Bb4"}                     # (bar, beat): another chord for chops and violas


def band_(D):
    for b in range(NEW, LAST + 1):
        n = C(CHOP[b]); st = (2, 6, 10) if b == 3 else (2, 6) if b == HALF else (0, 3, 6, 8, 11, 14) if b in TANGO else (2, 6, 10, 14); [chops(D, "chops", b, (x,), C(BEAT.get((b, x // 4), CHOP[b])), 1., log="chops") for x in st]
        if b not in TICK:
            for x in range(8 if b == HALF else 16): k = C("G3 Eb4 Bb4" if (b, x // 4) == (28, 2) else BEAT.get((b, x // 4), CHOP[b])); q = [k[0], k[1], k[2], k[1]]; D.add("chase", key("va_sp", q[x % 4], .10, (.95, .6, .75, .6)[x % 4], D.k("va_sp"), rel=.04), D.t(b, x) + D.hum(.0015) - .010, 1. if b in FULL or b == HALF else .7, -.45 + .1 * (x % 2))
    top = {7: "0 15.5 A5"} | {8: "0 15.5 G5", 9: "0 15.5 F#5", 10: "0 15.5 G5", 11: "0 15.5 A5"} | {16: "5 10.5 D6", 17: "0 15.5 C6", 18: "0 11.5 Bb5"} | {25: "0 15.5 G5", 26: "0 15.5 A5", 27: "0 15.5 Bb5", 28: "0 11.6 C#6 | 12 3.6 C6"} | {29: "0 15.5 D6", 30: "0 15.5 F#6", 31: "0 15.5 G6", 32: "0 15.5 A6", 33: "0 15.5 F#6"}
    for b, tx in top.items():
        for st, l, m, v, _ in line(tx):
            for q, g in ((m, 1. if m < 88 else .8), (m - 12 if b != 16 else nn("Bb4"), .8 if m < 88 else 1.)): s0, l0 = (st, l) if b != 16 or q > 80 else (0, 15.5); strings(D, "wide", b, s0, l0, [q], g, ("vn_tr", "vn_tr") if q > 70 else ("vn_su", "va_su"), .03, .10)
            D.note("top", b, st, l, m, 1.)
    hit = []
    for b in (16, 17, 29, 30, 31, 32): hit += [(b, 0, 1.4, 1.), (b, 12, 1.4, .9), (b, 14, .9, .95)]
    hit += [(7, 0, 1.4, 1.), (7, 3, 1.4, 1.), (7, 12, .85, .9)] + [(b, 0, 1.4, .95) for b in (8, 9, 10)] + [(11, 0, 1.4, 1.), (11, 3, 1.4, 1.), (12, 0, 1.4, .9), (13, 0, 1.4, .95), (18, 0, 1.4, 1.), (18, 8, 1.4, 1.), (19, 0, 1.4, .8)] + [(b, s, 1.4, v) for b in (25, 26, 27) for s, v in ((0, 1.), (3, .85), (9, .85))] + [(28, 0, 1.4, 1.), (28, 3, 1.4, .9), (33, 0, 1.4, 1.), (33, 3, 1.4, .95)]
    for b, st, l, v in hit:
        brass(D, "brass", b, st, l, C("C3 F#3 A3 Eb4" if (b, st) in ((3, 3), (7, 3), (11, 3)) else "D3 F#3 A3 F#4" if (b, st) == (7, 12) else CALL[b] if st == 14 and b in CALL else STAB[b]), v); D.add("timp", drum("timp", v, pitch=((nn(ROOT[b]) - 31) % 12), length=.35) * 10, D.t(b, st), .9 * v)
    for b in (16, 25, 29): D.add("rise", riser(D.beat, 900, 8000), D.t(b) - D.beat, 1.)
    return D


def song(only=None):
    D = Song(V1.NAME, BPM, SW, LENGTH, 0); D.t60 = 1.1; D.echo = .75; D.approved(); rhythm(D)
    if only != "db": tune(D); band_(D)
    for b, st, w, k in ((0, 0, "the tune, the gallop and the clock, all at once", 3), (3, 12, "the clock, and one sweep over four strings", 3), (4, 0, "DROP", 3), (4, 12, "the devil's trill", 2), (7, 12, "four steps up", 2), (8, 0, "FEAR: call", 3), (8, 8, "answer", 2), (9, 0, "call", 2), (9, 8, "answer", 2), (10, 0, "call", 2), (10, 8, "answer", 2), (11, 0, "the whole phrase, climbing", 2), (12, 0, "THE WATCH: tick, tock", 3), (13, 0, "a semitone up", 2), (14, 0, "the empty square, low line", 3), (15, 0, "climbing", 2), (15, 12, "run up", 2), (16, 0, "1:44, the tune is back", 3), (17, 0, "second phrase", 2), (18, 0, "first of two hits", 3), (18, 8, "second of two hits", 3), (18, 12, "the tape runs backwards", 3), (19, 0, "THE WITNESS: tango", 3), (20, 0, "tango 2", 2), (21, 0, "tango 3", 2), (22, 0, "the question", 3), (23, 0, "the answer", 3), (24, 0, "run up, half a bar", 2), (25, 0, "THE FIFTH: running sixteenths", 3), (26, 0, "the bass sinks", 2), (27, 0, "sinks again", 2), (28, 0, "lowest", 3), (28, 8, "turn", 2), (29, 0, "THE QUESTION: everything", 3), (30, 0, "second phrase", 2), (31, 0, "third phrase", 2), (32, 0, "top of the climb", 3), (33, 0, "hangs on D7", 2), (33, 12, "the sweep that leads back to bar 1", 3)): D.mark(b, st, w, k)
    return D


TONE = tone(-2.5, 2., wide=4.)
T, FX = V1.T, V1.FX
RIDE = [(0, 0.), (42.9, 0.), (43.0, -.6), (43.85, -.6), (43.95, .3), (50.9, .3), (51.05, 1.), (60., 1.)]          # dB: the finale is the loudest part
