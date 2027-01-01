"""V2 THE BLOOD PARASITE, full 60 s: 34 bars at 136 BPM. Bars 0-8 are the approved score, unchanged (v2_parasite.py);
bars 9-33 continue it. Render with render_full.py, which lays the approved 15 s recordings over the start.
   9-15  organic percussion joins, the motif is developed          (15.0-28.2 s)
  16-22  the cells burst: stab figures, toms, bass on the move     (28.2-40.6 s)
  23-27  fever: reed lines, wavering plucks, heartbeat, same pulse (40.6-49.4 s)
  28-33  the hook comes back, doubled, with a counter-melody       (49.4-60.0 s)"""
import numpy as np, engine as E
from engine import N
from kit import *
import v2_parasite as P
from v2_parasite import MOTIF, HIGH, SWING, BPM, SEND, DELAY, DUCK, REVERB, SHELF, pluck, stab, heart, reed, motif

NAME, BARS = "MALARIA_V2_FULL_60S", 34
GAINS = {**P.GAINS, "organic": 0.80, "shaker": 0.72, "low": 0.62}
SEND = {**SEND, "organic": 0.10, "low": 0.14}
DELAY = dict(DELAY)
DUCK = {**DUCK, "low": 2.0}

# ---- melody: each bar written out; nothing in 9-33 repeats a whole earlier two-bar phrase
M_ = lambda s: [(float(a), b) for a, b in (x.split(":") for x in s.split())]
LEAD = {
 9:  M_("0:C5 2:C5 3:F5 6:Ab5 8:Gb5 9:F5 11:Db5 12:C5 14:Bb4"),
 10: M_("0:F5 2:F5 3:Ab5 6:Bb5 8:Ab5 11:F5 12:Gb5"),
 11: M_("0:F5 2:Eb5 3:F5 6:Db5 8:C5 11:Ab4 14:C5"),
 12: M_("0:C5 2:C5 3:F5 6:Gb5 8:F5 11:C5 12:Eb5 14:F5"),
 13: M_("0:Ab5 3:Gb5 6:F5 8:Eb5 9:Db5 11:C5 14:Db5"),
 14: M_("0:Db5 2:Db5 3:Gb5 6:Bb5 8:Ab5 11:Gb5 12:F5"),
 15: M_("0:C5 2:Db5 3:E5 6:F5 8:G5 10:Ab5 12:Bb5 14:C6"),
 16: M_("0:C6 3:F5 6:Gb5 8:F5"),
 17: M_("0:C6 3:F5 6:Ab5 8:Gb5 9:F5"),
 18: M_("0:Db6 3:Gb5 6:Bb5 8:Ab5"),
 19: M_("0:C6 2:Bb5 3:Ab5 6:Gb5 8:F5 9:E5 11:F5"),
 20: M_("0:C5 2:C5 3:F5 6:Gb5 8:F5 11:C6"),
 21: M_("0:Eb6 3:Db6 6:C6 8:Bb5 9:Ab5 11:Gb5"),
 22: M_("0:F5 1:Gb5 2:F5 3:Ab5 6:Gb5 7:Ab5 8:Bb5 11:C6 14:Db6"),
 23: M_("3:C5 6:F5 11:Gb5"), 24: M_("3:C5 6:Ab5 11:F5 14:Gb5"), 25: M_("3:Db5 6:Gb5 11:Bb5"),
 26: M_("3:C5 6:E5 8:F5 11:Gb5 14:E5"), 27: M_("0:C5 2:C5 3:Db5 5:Db5 6:E5 8:F5 9:F5 10:Gb5 11:Gb5 12:Ab5 13:Ab5 14:Bb5 15:Bb5"),
 28: MOTIF[0] + [(14, "F5")], 29: MOTIF[1], 30: HIGH[0], 31: M_("0:C6 2:C6 3:F6 6:Ab6 8:Gb6 9:F6 11:Db6 14:C6"),
 32: M_("0:C6 2:C6 3:F6 6:Gb6 8:F6 11:C6 12:Eb6 14:Db6"), 33: M_("0:C6 2:Bb5 3:Gb5 6:E5 8:F5"),
}
# ---- bass: twelve rolling sixteenths (between the kicks), one note name per group of three
BASS = {9: "F1 F1 Gb1 F1", 10: "F1 F1 Ab1 Ab1", 11: "Db2 Db2 C2 Eb1", 12: "F1 F1 F1 Gb1", 13: "Db2 C2 Bb1 Ab1", 14: "Gb1 Gb1 Gb1 F1", 15: "C2 C2 Db2 C2",
        16: "F1 F2 F1 Gb1", 17: "F1 F2 Ab1 Gb1", 18: "Gb1 Gb2 Gb1 Db2", 19: "F1 F2 C2 C2", 20: "F1 Gb1 F1 Ab1", 21: "Ab1 Ab1 Gb1 Eb1", 22: "Db2 Db2 C2 C2",
        23: "F1 F1 F1 F1", 24: "F1 F1 F1 E1", 25: "Gb1 Gb1 Gb1 Gb1", 26: "C2 C2 C2 Db2", 27: "C2 C2 C2 C2",
        28: "F1 F1 F1 F1", 29: "F1 F1 Ab1 Eb1", 30: "F1 F2 F1 Gb1", 31: "Db2 Db2 C2 Gb1", 32: "F1 F1 F2 Gb1", 33: "Db2 C2"}
STABS = {9: (14,), 10: (6, 14), 11: (11,), 12: (14,), 13: (6, 13), 14: (14,), 15: (4, 10, 13, 14.5),
         16: (0, 6, 10, 14), 17: (0, 3, 6, 11, 14), 18: (0, 6, 10, 13), 19: (0, 3, 6, 10, 12, 14), 20: (0, 6, 10, 14, 15), 21: (0, 3, 6, 9, 12, 14), 22: (0, 2, 4, 6, 8, 10, 12, 14),
         23: (0,), 24: (14,), 25: (6,), 26: (10, 14), 27: (), 28: (0, 14), 29: (6, 14), 30: (0, 6, 14), 31: (6, 11, 14), 32: (0, 6, 10, 14), 33: (0, 3, 6)}
REED = {9: [(8, "F4", 4), (12, "Gb4", 4)], 11: [(0, "Ab4", 6), (6, "Gb4", 2), (8, "F4", 7)], 13: [(0, "F5", 3), (3, "Eb5", 3), (6, "Db5", 6)], 14: [(0, "Bb4", 8), (8, "Db5", 7)],
        15: [(0, "C5", 8), (8, "E5", 6)], 19: [(8, "C5", 7)], 22: [(0, "Db5", 8), (8, "C5", 7)],
        23: [(0, "F5", 6), (6, "Gb5", 2), (8, "F5", 6)], 24: [(0, "C5", 6), (6, "Db5", 2), (8, "E5", 4), (12, "F5", 4)], 25: [(0, "Gb5", 8), (8, "F5", 2), (10, "Db5", 5)], 26: [(0, "C5", 6), (6, "E5", 2), (8, "G5", 4), (12, "Ab5", 4)], 27: [(0, "G5", 14)],
        29: [(8, "Ab4", 4), (12, "Gb4", 4)], 30: [(0, "F4", 6), (6, "Ab4", 2), (8, "C5", 8)], 31: [(0, "Db5", 6), (6, "C5", 2), (8, "Bb4", 7)], 32: [(0, "Ab4", 6), (6, "Bb4", 2), (8, "C5", 7)]}

def toms(m, C, b, hits):
    for s, which, g in hits:
        y = {"L": bassdrum(int(s)), "M": conga(int(s), "Tumba_HitN_v3"), "H": conga(int(s), "Conga_HitN_v3"), "Q": conga(int(s), "Quinto_HitN_v3")}[which]
        m.add("low", y, C.t(b, s), g, p={"L": 0, "M": -.35, "H": .1, "Q": .4}[which], ev="tom", jitter=0.002)

def compose(C, m):
    full = C.bars; C.bars = 9; P.compose(C, m); C.bars = full        # the approved nine bars, by their own code
    kick = E.kick(47, 210, 0.017, 0.12, 0.6, 2.1)
    for b in range(9, full):
        dev, burst, fever, last = b < 16, 16 <= b < 23, 23 <= b < 28, b >= 28
        stop = 8 if b == 33 else 16                                  # the last two beats belong to the heart and the mosquito
        # drums ------------------------------------------------------------
        for s in (0, 4, 8, 12):
            if s < stop: m.add("kick", kick, C.t(b, s), 1.0, ev="kick")
        if b in (12, 19, 21, 30): m.add("kick", kick, C.t(b, 15), 0.5, ev="kick")
        for s in (4, 12):
            if s < stop: m.add("clap", clap(b + s), C.t(b, s), 0.75, ev="clap"); m.add("clap", E.snap(1.0, b * 16 + s), C.t(b, s), 1.0)
        for s in range(stop):
            v = (0.55, 0.3, 0.9, 0.35)[s % 4]
            if s % 4 == 2: m.add("hats", E.noise_hat(0.055 if not fever else 0.03, 0.85, b * 16 + s, 6000, 10500), C.t(b, s), 1.0, p=0.25, ev="open_hat")
            elif not (fever and s % 4 == 3): m.add("hats", E.noise_hat(0.018, v, b * 16 + s), C.t(b, s), 1.0, p=0.3 if s % 2 else -0.15, ev="hat", jitter=0.0015)
            if not burst or s % 2 == 0:
                m.add("shaker", shk(b * 16 + s, "Down" if s % 2 == 0 else "Up"), C.t(b, s), (0.45, 0.25, 0.75, 0.35)[s % 4] * min(1, 0.4 + 0.2 * (b - 9)), p=-0.45, ev="shaker", jitter=0.003)
        for s, n_, v, g in [(0, 2, 1, .35), (3, 1, 1, .45), (6, 3, 2, .8), (7, 1, 1, .4), (10, 2, 2, .7), (13, 3, 1, .45), (14, 1, 2, .75)]:
            if s < stop: m.add("drums", darb(b + s, n_, v), C.t(b, s), g, p=-0.35 if s < 8 else 0.35, ev="darbuka", jitter=0.002)
        # organic percussion, one more voice every two bars -----------------
        org = []
        if b >= 9: org += [(3, lambda k: conga(k, "Conga_HitFM_v2"), .5, .3), (7, lambda k: conga(k, "Quinto_HitN_v2"), .7, .35), (11, lambda k: conga(k, "Conga_HitN_v2"), .75, .2), (15 if b % 2 else 13, lambda k: conga(k, "Tumba_HitN_v2"), .7, .1)]
        if b >= 11 and not fever: org += [(s, lambda k: claves(k), .42, -.5) for s in ((0, 3, 6) if b % 2 else (2, 10, 12))]
        if b >= 13: org += [(5, lambda k: slit(k, "Lo"), .7, -.4), (9, lambda k: slit(k, "Hi"), .55, -.4), (14, lambda k: slit(k, "Lo", 1, 3), .6, -.4)]
        if burst or last: org += [(s, lambda k: bongo(k, "BongoH_Hit1_v2" if k % 2 else "BongoL_Hit1_v2"), .4 + .1 * (s % 3), .5) for s in ((1, 2, 5, 9, 10, 13) if b % 2 else (2, 6, 7, 11, 13, 15))]
        for s, f, g, p in org:
            if s < stop: m.add("organic", f(b + s), C.t(b, s), g, p=p, ev="organic", jitter=0.003)
        if b in (12, 20): toms(m, C, b, [(13, "H", .6), (14, "M", .7), (15, "L", .7)])
        if b == 15: toms(m, C, b, [(8, "Q", .5), (9, "H", .5), (10, "Q", .6), (11, "M", .7), (12, "H", .7), (13, "M", .8), (14, "L", .9), (15, "L", .9)])
        if burst: toms(m, C, b, {0: [(3, "M", .7), (6, "L", .9), (11, "H", .6), (14, "L", .8)], 1: [(2, "H", .6), (6, "L", .9), (9, "M", .7), (10, "M", .6), (13, "Q", .6), (14, "L", .9)]}[b % 2])
        if b == 22: toms(m, C, b, [(s, "QHML"[i % 4], .55 + .04 * i) for i, s in enumerate((8, 9, 10, 11, 12, 13, 14, 15))])
        if fever: toms(m, C, b, [(2.5, "L", .45), (10.5, "L", .45)])
        if b == 27: toms(m, C, b, [(s, "MHQ"[i % 3], .35 + .05 * i) for i, s in enumerate((6, 7, 8, 9, 10, 11, 12, 13, 14, 15))])
        if b in (29, 31): toms(m, C, b, [(13, "Q", .6), (14, "M", .7), (15, "L", .8)])
        # bass ---------------------------------------------------------------
        names = [x for x in BASS[b].split() for _ in range(3)]
        for s, nm in zip([1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15], names):
            if s >= stop: break
            acc = {1: 0.75, 2: 1.0, 3: 0.85}[s % 4]; br = 1 + 0.45 * np.sin(2 * np.pi * (b * 16 + s) / 64)
            if fever: br = 0.62 + 0.13 * (b - 23) * (1 if b < 27 else 1.5)      # shut, then slowly opening
            if burst: br = br * 1.15 + 0.15
            m.add("bass", E.synbass(N(nm), C.s16 * 0.86, acc, cut=520 * br + 150, q=2.6, env=1500 * br, etau=0.035, sub=0.8 if N(nm) < 40 else 0.5, g=2.4), C.t(b, s), 1.0, ev="bass", midi=N(nm), dur=C.s16 * 0.86)
        # melody --------------------------------------------------------------
        notes = LEAD[b]
        if fever and b < 27:       # each fever note shivers: three quick repeats that fade
            for s, nm in notes:
                for k in range(3): motif(m, C, b, [(s + 0.75 * k, nm)], (0.95, 0.55, 0.3)[k], 0.9)
        else: motif(m, C, b, notes)
        if b in (10, 11, 14, 15) or b in (28, 29):     # marimba shadow, an octave under
            for s, nm in notes: m.add("organic", inst("marimba").note(N(nm) - 12, 0.2, 0.9, ring=True)[: int(.4 * E.SR)], C.t(b, s), 0.55, p=-0.3, ev="marimba", midi=N(nm) - 12)
        if b in (30, 31, 32): motif(m, C, b, [(s, nm[:-1] + str(int(nm[-1]) - 1)) for s, nm in notes], 0.6, 0.85)
        if b in REED: reed(m, C, b, REED[b], 1.0 if fever else 0.75)
        for s in STABS[b]: stab(m, C, C.t(b, s), (1.05 if burst else 0.9) * (1.0 if s % 4 in (0, 2) else 0.85))
        # heart ---------------------------------------------------------------
        if fever:
            for s in (2.4, 10.4): heart(m, C.t(b, s), 0.75)
        elif b < 33: heart(m, C.t(b, 14.5), 0.30)
        if b in (16, 28): m.add("low", bassdrum(0), C.t(b, 0), 0.8); m.add("low", bongo(3, "BongoL_Hit1_v3"), C.t(b, 0), 0.5)
    for s in (8, 12): heart(m, C.t(33, s), 1.5)                       # the last gap: heart, hats, mosquito, and round again
    for s in (8, 10, 11, 12, 13, 14, 15): m.add("hats", E.noise_hat(0.018, 0.6, 9000 + s), C.t(33, s), 1.0, p=0.2, ev="hat")
    for k, s in enumerate((13, 13.5, 14, 14.5, 15, 15.5)): m.add("drums", darb(k, 1 + k % 3, 2), C.t(33, s), 0.35 + 0.07 * k, p=-0.3 + 0.12 * k, ev="fill")
    m.add("mosq", E.mosquito(0.62, N("F5"), 5), 60.0 - 0.68, 1.0, ev="mosquito", dur=0.62)
