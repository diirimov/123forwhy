"""V3 THE SWAMP CURSE: 132 BPM, D harmonic minor. A long flute curse over deep drums and shakers; balafon calls,
kalimba answers; low strings; a bass that bounces on the offbeats. Chords: Dm Dm Bb A."""
import numpy as np, engine as E
from engine import N
from kit import *

NAME, BPM, SWING, BARS = "MALARIA_V3_SWAMP_CURSE", 132, 0.555, 14
GAINS = dict(kick=0.72, bass=0.48, clap=0.95, drums=0.95, shaker=0.85, lead=1.08, call=1.55, resp=1.65, strings=0.85, pad=0.24, atmos=1.0, mosq=0.30)
SHELF = 3.5
SEND = dict(clap=0.14, drums=0.09, lead=0.22, call=0.14, resp=0.17, strings=0.16, pad=0.22, mosq=0.08)
DELAY = dict(lead=0.10, resp=0.20, call=0.08)
DUCK = dict(bass=7.0, pad=6.0, strings=2.5)
REVERB = 1.7

SCALE = {2, 4, 5, 7, 9, 10, 1}           # D harmonic minor
CHORDS = ["Dm", "Dm", "Bb", "A"]
ROOT = dict(Dm="D2", Bb="A#1", A="A1", Gm="G1")
TRIAD = dict(Dm=("D3", "A3", "F4"), Bb=("A#2", "F3", "D4"), A=("A2", "E3", "C#4"))
# flute: (step, note, length, bend)
CURSE = [[(0, "A5", 6), (6, "G5", 2), (8, "F5", 4), (12, "E5", 4)],
         [(0, "D5", 9), (10, "E5", 2), (12, "F5", 4)],
         [(0, "D6", 6), (6, "C6", 2), (8, "A#5", 4), (12, "A5", 4)],
         [(0, "A5", 6), (6, "G5", 2), (8, "E5", 4), (12, "C#5", 4)]]
# balafon calls, kalimba replies (half a bar each), one pair per chord
CALL = dict(Dm=[(0, "D5"), (2, "F5"), (3, "A5"), (5, "F5"), (6, "E5")], Bb=[(0, "D5"), (2, "F5"), (3, "A#5"), (5, "A5"), (6, "F5")], A=[(0, "C#5"), (2, "E5"), (3, "A5"), (5, "G5"), (6, "E5")])
RESP = dict(Dm=[(8, "A4"), (9, "D5"), (11, "F5"), (12, "E5"), (14, "D5")], Bb=[(8, "A#4"), (9, "D5"), (11, "F5"), (12, "D5"), (14, "A#4")], A=[(8, "A4"), (9, "C#5"), (11, "E5"), (12, "G5"), (14, "C#5")])

def flute(m, C, bar, notes, gain=1.0, vel=0.9):
    fl = inst("flute")
    for step, nm, ln in notes:
        t = C.t(bar, step); d = ln * C.s16 * 0.97; mid = N(nm)
        bend = [(0, 0), (d * 0.75, 0), (d, 0.5)] if step + ln >= 16 and ln >= 4 else []
        m.add("lead", fl.note(mid, d, vel, rel=0.10, scoop=1.0 if step in (0, 12) else 0.4, vib=0.22 if ln >= 4 else 0.0, bend=bend, att=0.012), t, gain, p=-0.05, ev="lead", midi=mid, dur=d, jitter=0.003)
        if ln >= 4:   # a grace note from above
            m.add("lead", inst("rec_st").note(next(x for x in range(mid + 1, mid + 4) if x % 12 in SCALE), 0.05, 0.35, rel=0.02), t - 0.045, gain * 0.5)

def mallet(m, C, bar, which, notes, bus, gain, p, shift=0):
    I = inst(which)
    for step, nm in notes:
        t = C.t(bar, step); mid = N(nm) + shift
        m.add(bus, I.note(mid, 0.3, 1.0 if step % 8 in (0, 3) else 0.75, ring=True)[: int(0.7 * E.SR)], t, gain, p=p, ev=bus, midi=mid, jitter=0.002)

def compose(C, m):
    for b in range(C.bars):
        intro = b < C.drop_bar
        for s in range(16):
            if s % 2 == 0: m.add("shaker", lshk(b * 8 + s // 2), C.t(b, s), 0.75 if s % 4 == 2 else 0.4, p=-0.4, ev="shaker", jitter=0.004)
            m.add("shaker", shk(b * 16 + s, "Down" if s % 2 == 0 else "Up"), C.t(b, s), (0.5, 0.25, 0.7, 0.35)[s % 4] * (0.7 if intro else 1), p=0.4, jitter=0.003)
        for s in (2, 10, 14): m.add("shaker", cabasa(b + s), C.t(b, s), 0.5, p=0.15, ev="cabasa")
        for s, snd, g, p in [(3, "HDrumL_Hit_v2", .8, -.2), (7, "HDrumS_Hit_v2", .55, .25), (11, "HDrumL_Hit_v3", .95, -.15), (14, "HDrumS_Hit_v3", .6, .2)]:
            m.add("drums", frame(b + s, snd), C.t(b, s), g * (0.6 if intro else 1), p=p, ev="frame", jitter=0.003)
        for s, g in [(6, .45), (9, .35), (15, .55)]:
            m.add("drums", conga(b + s, "Tumba_HitN_v2" if s == 15 else "Conga_HitN_v2"), C.t(b, s), g, p=0.35, ev="conga", jitter=0.003)
    # ---- intro: the curse is already being sung, the balafon calls once
    flute(m, C, 0, [(0, "D5", 6), (6, "F5", 2), (8, "E5", 7)], 0.6, 0.8)
    flute(m, C, 1, [(0, "F5", 4), (4, "E5", 2), (6, "D5", 2), (8, "C#5", 6)], 0.6, 0.8)
    mallet(m, C, 0, "balafon", CALL["Dm"], "call", 0.7, -0.35); mallet(m, C, 0, "kalimba", RESP["Dm"], "resp", 0.7, 0.35)
    mallet(m, C, 1, "balafon", CALL["A"], "call", 0.75, -0.35)
    for b, root in ((0, "D3"), (1, "A2")):
        m.add("pad", inst("vc_sus").note(N(root), C.bar * 0.92, 0.6, rel=0.2, att=0.15), C.t(b, 0), 0.8, p=-0.2)
        for s in (0, 4, 8, 12):
            if b == 1 and s > 8: continue
            m.add("kick", E.lp(E.kick(46, 100), 320), C.t(b, s), 0.38, ev="soft_kick")
    for k, s in enumerate((12, 13, 14, 14.5)):
        m.add("drums", frame(k, "HDrumL_Hit_v3" if k % 2 else "HDrumS_Hit_v3"), C.t(1, s), 0.5 + 0.17 * k, p=-0.3 + 0.2 * k, ev="fill")
    m.add("mosq", E.mosquito(0.44, N("A4"), 3), C.drop - 0.44, 1.0, ev="mosquito", dur=0.44)
    # ---- the groove
    kick = E.kick(45, 165, 0.026, 0.17, 0.3, 1.6)
    for b in range(C.drop_bar, C.bars):
        i = (b - C.drop_bar) % 4; ch = CHORDS[i]; root = N(ROOT[ch])
        for s in (0, 4, 8, 12):
            m.add("kick", kick, C.t(b, s), 1.0, ev="kick")
        m.add("drums", bassdrum(b), C.t(b, 0), 0.45)
        for s in (4, 12):
            m.add("clap", clap(b + s), C.t(b, s), 0.95, ev="clap"); m.add("clap", E.snap(0.8, b * 16 + s), C.t(b, s), 0.6)
        for s, semi, ln, v in [(2, 0, 1.6, 1.0), (6, 0, 1.5, .9), (7, 12, .8, .6), (10, 0, 1.6, 1.0), (14, 12, 1.1, .85), (15, 7 if ch != "A" else 4, .8, .7)]:
            mid = root + semi
            m.add("bass", E.synbass(mid, ln * C.s16, v, cut=420, q=1.3, env=1100, etau=0.07, sub=1.0, g=1.7), C.t(b, s), 1.0, ev="bass", midi=mid, dur=ln * C.s16)
        tri = TRIAD[ch]
        for s in (6, 11, 14):
            for k, nm in enumerate(tri):
                m.add("strings", inst("vc_spic").note(N(nm), 0.22, 0.95 if s == 14 else 0.7, rel=0.08), C.t(b, s), 0.75, p=(-0.5, 0.0, 0.5)[k])
            m.log.setdefault("strings", []).append(dict(t=round(C.t(b, s), 4)))
        for k, nm in enumerate(tri[:2]):
            m.add("pad", inst("vc_sus").note(N(nm), C.bar * 0.97, 0.7, rel=0.2, att=0.08), C.t(b, 0), 0.8, p=(-0.4, 0.4)[k])
        mallet(m, C, b, "balafon", CALL[ch], "call", 1.0, -0.35); mallet(m, C, b, "kalimba", RESP[ch], "resp", 1.0, 0.35)
        if (b - C.drop_bar) // 4 >= 1:    # second time round the marimba doubles the call an octave down
            mallet(m, C, b, "marimba", CALL[ch], "call", 0.6, -0.15, -12)
        flute(m, C, b, CURSE[i])
    m.add("clap", clap(2), C.drop, 0.8); m.add("drums", bassdrum(1), C.drop, 0.4)
    # swamp air: water and wind kept very low
    n = C.n; r = E.rng("air3"); air = E.bp(r.standard_normal((n, 2)), 200, 1800, 2) * (0.5 + 0.5 * np.clip(E.smooth_noise(n, 0.5, r), -1, 1))[:, None]
    m.add("atmos", air * 0.006, 0.0)
    for k, t in enumerate(np.arange(0.3, C.end, 1.93)):
        u = E.tt(0.09); f = 500 + 220 * (k % 4) + 500 * (u / 0.09)
        m.add("atmos", np.sin(E.TAU * np.cumsum(f) / E.SR) * np.exp(-u / 0.022) * np.minimum(1, u / .003) * 0.016, float(t), p=[.7, -.6, .3, -.2][k % 4])
