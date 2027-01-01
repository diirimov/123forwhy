"""V1 THE JUNGLE FEVER: 134 BPM, A minor with the Dorian F sharp. Bouncing log-drum bass against hand drums,
wooden recorder hook in 3+3+2, balafon answering in the holes, slit drum and claves."""
import numpy as np, engine as E
from engine import N
from kit import *

NAME, BPM, SWING, BARS = "MALARIA_V1_JUNGLE_FEVER", 134, 0.54, 14
MOSQ = N("E5")
GAINS = dict(kick=0.64, bass=0.47, clap=0.95, drums=0.88, wood=0.90, shaker=1.05, lead=1.18, answer=1.45, atmos=1.0, mosq=0.24)
SHELF = 4.0
SEND = dict(clap=0.16, drums=0.10, wood=0.14, lead=0.20, answer=0.26, mosq=0.1)
DELAY = dict(lead=0.13, answer=0.16)
DUCK = dict(bass=7.0, atmos=5.0, answer=2.5)
LEAD_BUSES = ("lead",)

HOOK = [[(0, "E5", 2), (3, "G5", 2.2), (6, "A5", 1.8), (8, "C6", 1.4), (10, "A5", 1), (11, "G5", 1), (12, "A5", 3.2)],
        [(0, "E5", 2), (3, "G5", 2.2), (6, "D5", 2.6), (10, "E5", 1), (11, "G5", 1), (12, "F#5", 1.6), (14, "E5", 1.8)],
        [(0, "E5", 2), (3, "G5", 2.2), (6, "A5", 1.8), (8, "C6", 1.4), (10, "A5", 1), (11, "C6", 1), (12, "D6", 3.2)],
        [(0, "C6", 2), (3, "A5", 2.2), (6, "G5", 1.8), (8, "E5", 1), (10, "G5", 2), (12, "A5", 3.6)]]
LIFT = [[(0, "A5", 1), (2, "A5", 1), (3, "C6", 2.4), (6, "A5", 1.8), (8, "F5", 2), (11, "A5", 2.4), (14, "C6", 1.8)],
        [(0, "B5", 1), (2, "B5", 1), (3, "D6", 2.4), (6, "B5", 1.8), (8, "G5", 2), (11, "B5", 1), (12, "D6", 1.2), (14, "E6", 2)]]
ROOT = ["Am", "Am", "F", "G"]          # chord loop of the continuation
PROG = {2: "Am", 3: "Am", 4: "Am", 5: "Am", 6: "F", 7: "G", 8: "Am", 9: "Am", 10: "F", 11: "G", 12: "Am", 13: "Am"}
BASS = {  # (step, semitones above the root, length in 16ths, vel)
    0: [(2, 0, 1, .7), (3, 0, 1.8, 1.0), (6, 0, .9, .8), (7, 12, 1.4, .85), (10, 3, 1, .8), (11, 5, 1.6, .95), (14, 7, 1.8, .9)],
    1: [(2, 0, .9, .7), (3, 0, 1.8, 1.0), (7, 3, 1.4, .8), (9, -2, 1.5, .85), (11, -2, .9, .75), (12.5, 0, .9, .7), (14, -2, 1, .9), (15, -1, .9, .7)]}
ROOTS = dict(Am=N("A1"), F=N("F1"), G=N("G1"))
CHORD = dict(Am=("A4", "C5", "E5"), F=("A4", "C5", "F5"), G=("B4", "D5", "G5"))

def play_lead(m, C, bar, notes, gain=1.0, level=1.0):
    rec, st_ = inst("rec"), inst("rec_st")
    for step, nm, ln, *_ in notes:
        d = ln * C.s16 * 0.93; t = C.t(bar, step); mid = N(nm)
        accent = 1.0 if step in (0, 3, 6, 12) else 0.82
        long_ = ln >= 1.8
        y = (rec if long_ else st_).note(mid, d, accent * level, rel=0.05, scoop=0.9 if step in (0, 12) else 0.35, vib=0.16 if ln >= 3 else 0.0, att=0.006)
        if long_:  # the tongue: a short staccato on top of the sustained tone gives the bite
            a = st_.note(mid, 0.07, accent * level * 0.6, rel=0.03)
            y = y.copy(); y[: len(a)] += a[: len(y)]
        m.add("lead", y, t, gain, p=0.06, ev="lead", midi=mid, dur=d, jitter=0.002)
        if bar >= 6 and step in (0, 3, 6, 12):   # the lift is doubled by the marimba, an octave below
            m.add("answer", inst("marimba").note(mid - 12, 0.25, 0.8 * level, ring=True)[: int(.5 * E.SR)], t, 0.7, p=-0.35, ev="marimba", midi=mid - 12)

def compose(C, m):
    bal = inst("balafon")
    # ---- perpetual hand percussion (from sample 0, thinner under the voice)
    for b in range(C.bars):
        intro = b < C.drop_bar; odd = b % 2
        for s in range(16):
            acc = (0.95 if s % 4 == 2 else 0.6 if s % 2 else 0.42) * (0.8 if intro else 1)
            m.add("shaker", shk(b * 16 + s, "Down" if s % 2 == 0 else "Up"), C.t(b, s), acc, p=0.35, ev="shaker", jitter=0.003)
        for s, snd, g, p in [(2, "Conga_HitFM_v1", .45, -.25), (6, "Quinto_HitN_v2", .95, -.3), (7, "Conga_HitN_v2", .8, -.25), (10, "Conga_HitFM_v1", .5, -.25),
                             (11, "Quinto_HitFM1_v1", .35, -.3), (14, "Tumba_HitN_v2", .95, -.15), (15, "Tumba_HitN_v2", .7, -.15)]:
            m.add("drums", conga(b * 3 + s, snd), C.t(b, s), g, p=p, ev="conga", jitter=0.003)
        for s, g in [(3, .55), (9, .7), (13, .5)]:
            m.add("drums", darb(b + s, 1 + s % 3, 2), C.t(b, s), g * 0.7, p=0.4, ev="darbuka", jitter=0.003)
        for s in ((0, 6, 12) if not odd else (4, 8)):
            m.add("wood", claves(b + s), C.t(b, s), 0.55, p=0.5, ev="claves")
        for s, w, g in [(3, "Lo", .8), (10, "Hi", .65), (11, "Lo", .5), (14, "Hi", .55)]:
            m.add("wood", slit(b + s, w), C.t(b, s), g, p=-0.45, ev="logdrum", jitter=0.002)
    # ---- intro: the signature recorder under the voice, a soft pulse
    for b, notes in [(0, [(0, "E5", 2), (3, "G5", 2), (6, "A5", 4)]), (1, [(0, "A5", 2), (3, "C6", 2), (6, "D6", 3), (10, "E6", 2)])]:
        play_lead(m, C, b, notes, 0.62, 0.8)
    for b in (0, 1):
        for s in (0, 4, 8, 12):
            if b == 1 and s > 8: continue
            m.add("kick", E.lp(E.kick(50, 110), 380), C.t(b, s), 0.42, ev="soft_kick")
        for s, mid in [(3, "A4"), (6, "C5"), (11, "E5"), (14, "C5")]:
            m.add("answer", bal.note(N(mid), 0.3, 0.7, ring=True)[: int(.6 * E.SR)], C.t(b, s), 0.7, p=-0.3, ev="balafon", midi=N(mid))
        m.add("clap", clap(b), C.t(b, 12), 0.35 if b == 0 else 0.0)
    # pick-up into the drop: bongos and darbuka roll up, the last sixteenth is left to the mosquito
    for k, s in enumerate((12, 13, 13.5, 14, 14.5)):
        m.add("drums", bongo(k, "BongoH_Hit1_v2" if k % 2 else "BongoL_Hit1_v2"), C.t(1, s), 0.4 + 0.14 * k, p=-0.4 + 0.2 * k, ev="fill")
    m.add("mosq", E.mosquito(0.42, MOSQ), C.drop - 0.42, 1.0, ev="mosquito", dur=0.42)
    # ---- the groove
    kick = E.kick(49, 180, 0.022, 0.15, 0.4, 1.7)
    for b in range(C.drop_bar, C.bars):
        ch = PROG[b]
        for s in (0, 4, 8, 12):
            m.add("kick", kick, C.t(b, s), 1.0, ev="kick")
        if b % 4 == 1: m.add("kick", kick, C.t(b, 15), 0.45, ev="kick")
        for s in (4, 12):
            m.add("clap", clap(b + s), C.t(b, s), 1.0, ev="clap"); m.add("clap", E.snap(1.0, b * 16 + s), C.t(b, s) - 0.002, 0.65)
        for s, semi, ln, v in BASS[b % 2]:
            mid = ROOTS[ch] + semi
            m.add("bass", E.logbass(mid, ln * C.s16, v), C.t(b, s), 1.0, ev="bass", midi=mid, dur=ln * C.s16)
        a, c, e = CHORD[ch]
        for s, nm, v in [(2, a, .55), (5, c, .45), (8, e, .75), (10, c, .45), (13, e, .6), (15, c, .5)]:
            m.add("answer", bal.note(N(nm), 0.25, v, ring=True)[: int(.45 * E.SR)], C.t(b, s), 0.75, p=-0.3, ev="balafon", midi=N(nm), jitter=0.002)
        i = (b - C.drop_bar) % 8
        play_lead(m, C, b, LIFT[i - 4] if i in (4, 5) else HOOK[{0: 0, 1: 1, 2: 2, 3: 3, 6: 0, 7: 3}[i]])
        if b % 4 == 1:
            for k, s in enumerate((13, 13.5, 14.5, 15, 15.5)):
                m.add("drums", bongo(k, "BongoH_Hit1_v3" if k % 2 else "BongoL_Hit1_v2"), C.t(b, s), 0.45 + 0.08 * k, p=0.15, ev="fill")
    m.add("drums", bassdrum(0), C.drop, 0.6); m.add("clap", clap(3), C.drop, 0.8); m.add("drums", conga(1, "Tumba_HitN_v3"), C.drop, 1.0)
    # ---- humid night: warm moving air and a few drops of water, very low
    n = C.n; r = E.rng("air1"); air = E.bp(r.standard_normal((n, 2)), 300, 2400, 2)
    air *= (0.55 + 0.45 * np.clip(E.smooth_noise(n, 0.7, r), -1, 1))[:, None]
    m.add("atmos", air * 0.006, 0.0)
    for k, t in enumerate(np.arange(0.55, C.end, 1.37)):
        u = E.tt(0.07); f = 900 + 500 * (k % 3) + 900 * (u / 0.07)
        m.add("atmos", np.sin(E.TAU * np.cumsum(f) / E.SR) * np.exp(-u / 0.018) * np.minimum(1, u / .002) * 0.014, float(t), p=[-.7, .6, .1][k % 3])
