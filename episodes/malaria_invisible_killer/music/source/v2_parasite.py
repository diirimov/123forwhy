"""V2 THE BLOOD PARASITE: 136 BPM, F Phrygian. A rolling bass that never lets go, darbuka over an electronic kit,
a plucked motif that circles C-F-Gb, a detuned reed, a heartbeat, and short stabs where red cells can burst."""
import numpy as np, engine as E
from engine import N
from kit import *

NAME, BPM, SWING, BARS = "MALARIA_V2_BLOOD_PARASITE", 136, 0.515, 14
GAINS = dict(kick=0.78, bass=0.50, clap=0.65, drums=0.68, hats=0.60, lead=1.05, reed=0.66, stab=0.78, heart=0.7, mosq=0.24, drone=0.5)
SHELF = 1.0
SEND = dict(clap=0.12, drums=0.08, lead=0.14, reed=0.30, stab=0.22, drone=0.3, mosq=0.1)
DELAY = dict(lead=0.20, stab=0.15)
DUCK = dict(bass=6.0, drone=8.0, reed=2.0)
REVERB = 0.95

MOTIF = [[(0, "C5"), (2, "C5"), (3, "F5"), (6, "Gb5"), (8, "F5"), (11, "C5"), (12, "Eb5")],
         [(0, "C5"), (2, "C5"), (3, "F5"), (6, "Ab5"), (8, "Gb5"), (9, "F5"), (11, "Db5"), (14, "C5")]]
HIGH = [[(0, "C6"), (2, "C6"), (3, "F6"), (6, "Gb6"), (8, "F6"), (11, "C6"), (12, "Eb6"), (14, "F6")],
        [(0, "C6"), (2, "C6"), (3, "Bb5"), (6, "Db6"), (8, "C6"), (9, "Bb5"), (11, "Gb5"), (12, "F5"), (14, "Gb5")]]
# bass: (step, midi) on every sixteenth between the kicks
def bassline(kind):
    base = {0: ["F1"] * 12, 1: ["F1"] * 9 + ["Gb1"] * 3, 2: ["F1"] * 6 + ["Ab1"] * 3 + ["Eb1"] * 3, 3: ["Db2"] * 6 + ["C2"] * 3 + ["Gb1"] * 3}[kind]
    return list(zip([1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15], base))

def pluck(mid, t_seed, vel):
    """dan tranh attack with a short synthetic body under it"""
    y = inst("tranh").note(mid, 0.14, vel, rel=0.09)
    u = E.tt(0.22); f = E.hz(mid); s = E.polysaw(f, len(u)) - E.polysaw(f * 1.006, len(u), 0.5)
    s = E.svf_lp(s, 700 + 3800 * np.exp(-u / 0.035), 2.5) * np.exp(-u / 0.075) * np.minimum(1, u / 0.002)
    out = np.zeros((max(len(y), len(s)), 2)); out[: len(y)] += y; out[: len(s)] += 0.06 * vel * s[:, None]
    return E.lp(out, 6000)

def stab(m, C, t, level=1.0):
    u = E.tt(0.12); y = np.zeros((len(u), 2))
    for i, nm in enumerate(("F4", "C5", "Gb5")):
        for ch, det in enumerate((0.994, 1.007)):
            y[:, ch] += E.polysaw(E.hz(N(nm)) * det, len(u), 0.3 * i + 0.17 * ch)
    y = E.bp(y, 350, 5200) * (np.exp(-u / 0.04) * np.minimum(1, u / 0.0015))[:, None] * 0.16
    m.add("stab", E.fade(y, 0.001, 0.02), t, level, ev="stab")
    for nm in ("F3", "C4", "Gb4"):
        m.add("stab", inst("vc_spic").note(N(nm), 0.16, 0.9, rel=0.06), t, 0.7 * level)
    v = E.tt(0.05); f = 260 + 900 * (v / 0.05) ** 2     # the wet little "pop" of a cell (rising)
    m.add("stab", np.sin(E.TAU * np.cumsum(f) / E.SR) * np.exp(-v / 0.014) * np.minimum(1, v / .001), t, 0.30 * level, ev="cell_burst")
    m.add("stab", claves(int(t * 100)), t, 0.35 * level)

def heart(m, t, level):
    u = E.tt(0.16)
    for dt, a in ((0.0, 1.0), (0.17, 0.7)):
        y = np.sin(E.TAU * (62 * u)) * np.exp(-u / 0.045) + 0.35 * np.sin(E.TAU * 124 * u) * np.exp(-u / 0.03) + 0.15 * np.sin(E.TAU * 196 * u) * np.exp(-u / 0.02)
        m.add("heart", E.fade(y * np.minimum(1, u / .004), 0.002, 0.03), t + dt, a * level, ev="heartbeat")

def reed(m, C, bar, notes, gain=1.0):
    ob = inst("oboe")
    for step, nm, ln in notes:
        t = C.t(bar, step); d = ln * C.s16 * 0.96; mid = N(nm)
        for cents, p, off in ((-16, -0.5, 0.0), (17, 0.5, 0.007)):
            m.add("reed", ob.note(mid, d, 0.75, rel=0.08, scoop=0.7, cents=cents, vib=0.18 if ln > 3 else 0, att=0.018), t + off, gain, p=p)
        m.log.setdefault("reed", []).append(dict(t=round(t, 4), midi=mid, dur=round(d, 4)))
        m.add("reed", inst("bassoon").note(mid - 24, min(d, 0.35), 0.7, rel=0.08), t, 0.55 * gain)

def motif(m, C, bar, notes, gain=1.0, vel=1.0):
    for step, nm in notes:
        t = C.t(bar, step); v = vel * (1.0 if step in (0, 3, 6, 12) else 0.78)
        m.add("lead", pluck(N(nm), bar * 16 + step, v), t, gain, p=0.08 if step % 2 else -0.08, ev="lead", midi=N(nm), dur=C.s16, jitter=0.0015)

def compose(C, m):
    kick = E.kick(47, 210, 0.017, 0.12, 0.6, 2.1)
    for b in range(C.bars):
        intro = b < C.drop_bar
        for s in range(16):
            v = (0.55, 0.3, 0.9, 0.35)[s % 4] * (0.75 if intro else 1)
            if s % 4 == 2 and not intro:
                m.add("hats", E.noise_hat(0.055, 0.85, b * 16 + s, 6000, 10500), C.t(b, s), 1.0, p=0.25, ev="open_hat")
            else:
                m.add("hats", E.noise_hat(0.018, v, b * 16 + s), C.t(b, s), 1.0, p=0.3 if s % 2 else -0.15, ev="hat", jitter=0.0015)
        for s, n_, v, g in [(0, 2, 1, .35), (3, 1, 1, .45), (6, 3, 2, .8), (7, 1, 1, .4), (10, 2, 2, .7), (13, 3, 1, .45), (14, 1, 2, .75)]:
            m.add("drums", darb(b + s, n_, v), C.t(b, s), g, p=-0.35 if s < 8 else 0.35, ev="darbuka", jitter=0.002)
        if b % 2:
            for s in (11, 15): m.add("drums", frame(b + s, "HDrumS_Hit_v2"), C.t(b, s), 0.55, p=-0.2, ev="frame")
    # ---- intro: heartbeat, the motif already circling, a low reed holding the note
    for b in (0, 1):
        for s in (0, 8): heart(m, C.t(b, s), 1.0)
        motif(m, C, b, MOTIF[b] if b == 0 else MOTIF[1][:6], 0.55, 0.75)
        for s in (0, 4, 8, 12):
            if b == 1 and s > 8: continue
            m.add("kick", E.lp(E.kick(48, 100), 300), C.t(b, s), 0.36, ev="soft_kick")
    reed(m, C, 0, [(0, "F4", 14)], 0.35)
    reed(m, C, 1, [(0, "Gb4", 10)], 0.4)
    # pick-up: a run of darbuka, then the mosquito owns the last gap
    for k, s in enumerate((12, 12.5, 13, 13.5, 14, 14.5)):
        m.add("drums", darb(k, 1 + k % 3, 2), C.t(1, s), 0.4 + 0.11 * k, p=-0.4 + 0.16 * k, ev="fill")
    m.add("mosq", E.mosquito(0.40, N("F5"), 2), C.drop - 0.40, 1.0, ev="mosquito", dur=0.40)
    # ---- the groove
    for b in range(C.drop_bar, C.bars):
        i = (b - C.drop_bar) % 8
        for s in (0, 4, 8, 12): m.add("kick", kick, C.t(b, s), 1.0, ev="kick")
        for s in (4, 12):
            m.add("clap", clap(b + s), C.t(b, s), 0.75, ev="clap"); m.add("clap", E.snap(1.0, b * 16 + s), C.t(b, s), 1.0)
        kind = {0: 0, 1: 1, 2: 0, 3: 2, 4: 0, 5: 1, 6: 3, 7: 2}[i]
        for s, nm in bassline(kind):
            pos = s % 4; acc = {1: 0.75, 2: 1.0, 3: 0.85}[pos]
            breathe = 1 + 0.45 * np.sin(2 * np.pi * (b * 16 + s) / 64)     # the filter opens and shuts over four bars
            m.add("bass", E.synbass(N(nm), C.s16 * 0.86, acc, cut=520 * breathe + 150, q=2.6, env=1500 * breathe, etau=0.035, sub=0.8, g=2.4),
                  C.t(b, s), 1.0, ev="bass", midi=N(nm), dur=C.s16 * 0.86)
        if i in (4, 5):   # the lift: motif an octave up, stabs answering
            motif(m, C, b, HIGH[i - 4], 0.9, 0.9); motif(m, C, b, MOTIF[i - 4], 0.55, 0.8)
        else:
            motif(m, C, b, MOTIF[i % 2])
        if i == 2: reed(m, C, b, [(0, "C5", 6), (6, "Db5", 2), (8, "C5", 4), (12, "Bb4", 2), (14, "Ab4", 2)], 0.9)
        if i == 3: reed(m, C, b, [(0, "Bb4", 3), (3, "C5", 3), (6, "Gb4", 4), (10, "F4", 5)], 0.9)
        if i == 7: reed(m, C, b, [(0, "F5", 6), (6, "Gb5", 6), (12, "F5", 4)], 0.75)
        for s in {0: (14,), 1: (14,), 2: (), 3: (13, 14.5), 4: (6, 14), 5: (6, 10, 14), 6: (14,), 7: (10, 12, 14)}[i]:
            stab(m, C, C.t(b, s), 0.85 if s != 14 else 1.0)
        heart(m, C.t(b, 14.5), 0.30)
    stab(m, C, C.drop, 1.1); m.add("drums", bassdrum(0), C.drop, 0.5)
    # a thin, dark drone an octave above the bass
    n = C.n; u = np.arange(n) / E.SR; r = E.rng("drone")
    y = sum(E.polysaw(E.hz(N(nm)) * d, n, p) for nm, d, p in (("F2", 1.0, 0.1), ("F2", 1.005, 0.6), ("C3", 0.997, 0.3)))
    y = E.bp(E.svf_lp(y, 420 + 220 * np.sin(2 * np.pi * u / (4 * C.bar)), 3.0), 140, 1200)
    m.add("drone", np.stack([y, np.roll(y, int(0.011 * E.SR))], 1) * 0.022, 0.0)
