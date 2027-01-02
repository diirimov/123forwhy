"""V2 THE BLOOD PARASITE, revised composition (for MALARIA_FULL_V2): 34 bars at 136 BPM, F Phrygian.
Bars 0-8 are the approved score by its own code (render_revised.py lays the approved recording over 0-15 s). Then:
   9-15  (15.0-28.2 s)  THEME B: a dark wooden flute sings over a log-drum bass in 3+3+2, mallets answer, hand drums and wood
   16    (28.2-30.0 s)  build: the same pulse, rising 3+3+2 figure, toms, claps closing up
   17-25 (30.0-45.9 s)  SECOND DROP, THEME C: a new synth lead over Fm Ebm Db Gb/C, octave-bouncing bass, tropical percussion
   26-30 (45.9-54.7 s)  the first hook and theme C together, theme B above them; the cup breaks on bar 27 (47.647 s)
   31-33 (54.7-60.0 s)  the hook, doubled, and a unison last note at 59.56 s that leads back to the first heartbeat"""
import numpy as np, engine as E
from engine import N
from kit import *
import v2_parasite as P
from v2_parasite import MOTIF, HIGH, SWING, BPM, REVERB, SHELF, pluck, stab, heart, motif

import kit
_inst = kit.inst
def inst(name):                                                            # two more flutes, without touching kit.py
    if name in ("recv", "tenv") and name not in kit._c:
        kit._c[name] = kit.Inst(A + {"recv": "Baroque Alto Recorder", "tenv": "Baroque Tenor Recorder"}[name] + "/SusVib/*.wav")
    return kit._c[name] if name in kit._c else _inst(name)

NAME, BARS = "MALARIA_REVISED_V2_FULL_60S", 34
GAINS = {**P.GAINS, "organic": 0.92, "wood": 0.85, "shaker": 0.72, "low": 0.66, "flute": 1.0, "mallet": 0.72, "synth": 0.98, "hitb": 0.9}
SEND = {**P.SEND, "organic": 0.10, "wood": 0.10, "low": 0.12, "flute": 0.21, "mallet": 0.14, "synth": 0.12}
DELAY = {**P.DELAY, "flute": 0.16, "mallet": 0.14, "synth": 0.10}
DUCK = {**P.DUCK, "low": 2.0, "synth": 2.5, "flute": 1.0}
# level of each chapter against the first drop, dB (bar, dB)
SHAPE = [(0, 0), (9, 0), (9.01, -0.3), (15.9, 0.0), (16, -0.6), (16.97, 0.2), (17, 1.3), (25.9, 1.3), (26, 0.2), (26.98, 0.2), (27, 0.8), (31, 0.8), (31.01, 1.1), (34, 1.1)]

def process(k, x, C):
    t = np.arange(len(x)) / E.SR / C.bar
    return x * E.db(np.interp(t, [a for a, _ in SHAPE], [b for _, b in SHAPE]))[:, None]

M_ = lambda s: [(float(a), b, float(c)) for a, b, c in (x.split(":") for x in s.split())]      # step:note:length in sixteenths
# ---------------------------------------------------------------- theme B, the flute
FLUTE = {
 8:  M_("10:C5:2 12:Db5:1 13:Eb5:1 14:E5:2"),
 9:  M_("0:F5:5 6:Ab5:2 8:Gb5:3 11:F5:1 12:Eb5:2 14:F5:2"),
 10: M_("0:C5:7"),
 11: M_("0:Db5:3 3:F5:3 6:Bb5:5 11:Ab5:1 12:Gb5:2 14:F5:2"),
 12: M_("0:E5:4 4:F5:1 5:E5:3"),
 13: M_("0:F5:5 6:Ab5:2 8:C6:4 12:Bb5:2 14:Ab5:2"),
 14: M_("0:Bb5:3 3:Ab5:3 6:Gb5:6"),
 15: M_("0:Db5:3 3:Gb5:3 6:F5:2 8:E5:4 12:G5:2 14:Bb5:2"),
}
# the mallets answer in the flute's rests
ANSWER = {
 9:  M_("15:C5:1"),
 10: M_("7:C5:1 8:F5:1 10:Ab5:1 11:Gb5:1 13:F5:1 14:C5:1"),
 12: M_("8:C5:1 9:E5:1 11:G5:1 12:Bb5:1 14:G5:1 15:E5:1"),
 13: M_("5:F4:1 7:C5:1"),
 14: M_("11:Bb4:1 12:Db5:1 13:Gb5:1 14:F5:1 15:Db5:1"),
 15: M_("0:Gb4:1 3:Db5:1 6:Bb4:1 8:C5:1 10:E5:1 11:G5:1 13:Bb5:1 14:C6:1"),
}
MALBASS = {9: "F3 C4 Ab3", 10: "F3 C4 Ab3", 11: "Db3 Ab3 F3", 12: "C3 G3 E3", 13: "F3 C4 Ab3", 14: "Gb3 Db4 Bb3", 15: "Gb3 Db4 C4"}
ROOT_B = {9: "F1 F1", 10: "F1 Ab1", 11: "Db2 Db2", 12: "C2 C2", 13: "F1 F1", 14: "Gb1 Gb1", 15: "Gb1 C2"}
BUILD = M_("0:C5:3 3:Db5:3 6:E5:2 8:F5:2 10:G5:2 12:Ab5:1 13:Bb5:1 14:C6:2")
# ---------------------------------------------------------------- theme C, the synth lead of the second drop
THEME = {
 17: M_("0:F5:1 1:F5:1.6 3:F5:1 4:Ab5:2 6:Gb5:1 7:F5:2 9:Eb5:1 10:F5:2 12:C5:2 14:Eb5:2"),
 18: M_("0:Eb5:1 1:Eb5:1.6 3:Eb5:1 4:Gb5:2 6:F5:1 7:Eb5:2 9:Db5:1 10:Eb5:2 12:Bb4:2 14:C5:2"),
 19: M_("0:Db5:1 1:Db5:1.6 3:F5:1 4:Ab5:2 6:C6:1 7:Bb5:2 9:Ab5:1 10:Bb5:2 12:F5:2 14:Ab5:2"),
 20: M_("0:Gb5:3 3:F5:3 6:E5:3"),
 21: M_("0:F5:1 1:F5:1.6 3:F5:1 4:Ab5:2 6:Gb5:1 7:F5:2 9:Eb5:1 10:F5:2 12:C6:3"),
 22: M_("0:Bb5:1 1:Bb5:1.6 3:Bb5:1 4:Db6:2 6:C6:1 7:Bb5:2 9:Ab5:1 10:Gb5:2 12:Eb5:2 14:Gb5:2"),
 23: M_("0:F5:1 1:F5:1.6 3:Ab5:1 4:Db6:2 6:C6:1 7:Ab5:2 9:F5:1 10:Ab5:2 12:Bb5:2 14:Ab5:2"),
 24: M_("0:Gb5:1 1:Gb5:1.6 3:Bb5:1 4:Db6:2 6:Bb5:2 8:C6:1 9:Bb5:1 10:G5:2 12:E5:2 14:C5:2"),
 25: M_("0:F5:3 3:F5:3 6:F5:2"),
 27: M_("0:F5:1 1:F5:1.6 3:F5:1 4:Ab5:2 6:Gb5:1 7:F5:2"),
 28: M_("8:Eb5:1 9:Eb5:1 10:Gb5:2 12:F5:2 14:Eb5:2"),
 29: M_("0:Db5:1 1:Db5:1.6 3:F5:1 4:Ab5:2 6:C6:1 7:Bb5:2"),
 30: M_("8:C6:1 9:Bb5:1 10:G5:2 12:E5:2 14:G5:2"),
}
CALL = {20: M_("9:C5:1 10:E5:1 11:G5:1 12:Bb5:1 13:Ab5:1 14:G5:1 15:E5:1"), 25: M_("8:C5:1 9:F5:1 10:Ab5:1 11:C6:1 12:Bb5:1 13:Ab5:1 14:Gb5:1 15:E5:1")}
HIGHFL = {21: M_("0:C6:7 8:Ab5:6"), 22: M_("0:Gb5:7 8:Bb5:6"), 23: M_("0:Ab5:7 8:F5:6"), 24: M_("0:Bb5:7 8:G5:7"),       # a slow line over the fast one
          26: M_("0:F5:5 6:Ab5:2 8:Gb5:3 11:F5:1 12:Eb5:2 14:F5:2"), 28: M_("0:C5:7"), 29: M_("8:F5:3 11:Ab5:1 12:Gb5:2 14:F5:2"), 30: M_("0:E5:7"),
          31: M_("0:F5:7 8:Gb5:3 11:F5:5"), 32: M_("0:Ab5:7 8:Bb5:3 11:Ab5:5"), 33: M_("0:C6:6 6:Bb5:2 8:Ab5:3 11:E5:1")}
CHORD = {17: ("F", "C", "Ab"), 18: ("Eb", "Bb", "Gb"), 19: ("Db", "Ab", "F"), 20: ("Gb", "Db", "Bb"), 21: ("F", "C", "Ab"), 22: ("Eb", "Bb", "Gb"), 23: ("Db", "Ab", "F"), 24: ("Gb", "Db", "Bb"), 25: ("F", "C", "Ab")}
ROOT_C = {17: "F1 F1", 18: "Eb1 Eb1", 19: "Db2 Db2", 20: "Gb1 C2", 21: "F1 F1", 22: "Eb1 Eb1", 23: "Db2 Db2", 24: "Gb1 C2", 25: "F1 F1"}
HOOK = {26: MOTIF[0], 27: MOTIF[1], 28: MOTIF[0], 29: MOTIF[1], 30: [(0, "C5"), (2, "C5"), (3, "E5"), (6, "G5"), (8, "Gb5"), (11, "E5"), (12, "Db5"), (14, "C5")],
        31: HIGH[0], 32: [(0, "C6"), (2, "C6"), (3, "F6"), (6, "Ab6"), (8, "Gb6"), (9, "F6"), (11, "Db6"), (14, "C6")], 33: [(0, "C6"), (2, "C6"), (3, "F6"), (6, "Gb6"), (8, "F6"), (11, "E6")]}
ROOT_E = {26: "F1 F1 F1 Gb1", 27: "F1 F1 Ab1 Ab1", 28: "F1 F1 Eb1 Eb1", 29: "Db2 Db2 Db2 Db2", 30: "C2 C2 C2 C2", 31: "F1 F1 F1 Gb1", 32: "Db2 Db2 C2 C2", 33: "F1 Gb1 F1"}

def fl(m, C, b, notes, gain=1.0, octave=0):
    """a dark wooden flute: tenor or alto recorder with a scoop into long notes, a late vibrato, breath tuned to the note"""
    hi, lo = inst("recv"), inst("tenv")
    for i, (s, nm, ln) in enumerate(notes):
        t = C.t(b, s); d = ln * C.s16 * (0.97 if ln > 2 else 0.9); mid = N(nm) + octave
        long_ = ln >= 3
        kw = dict(rel=0.09, scoop=1.1 if long_ else 0.45, vib=0.30 if ln >= 4 else 0, vib_rate=5.2, att=0.014)
        m.add("flute", hi.note(mid, d, 0.9, **kw), t, 0.85 * gain, p=-0.1, jitter=0.002)
        m.add("flute", lo.note(mid - 12, d, 0.8, **kw), t + 0.004, 0.55 * gain, p=0.18)
        u = E.tt(min(d, 0.5)); br = E.bp(E.rng("breath", b, s).standard_normal(len(u)), E.hz(mid) * 0.94, E.hz(mid) * 1.06, 1)
        m.add("flute", E.fade(br * (np.exp(-u / 0.05) + 0.25) * np.minimum(1, u / .006), 0.004, 0.05), t, 0.10 * gain)
        m.log.setdefault("flute", []).append(dict(t=round(t, 4), midi=mid, dur=round(d, 4)))

def mal(m, C, b, notes, gain=1.0, both=True):
    if not both:                                                           # low notes: marimba only, the village balafon is not tempered down there
        for s, nm, ln in notes: m.add("mallet", inst("marimba").note(N(nm), 0.24, 0.9, ring=True)[: int(.42 * E.SR)], C.t(b, s), 1.25 * gain, p=0.2, ev="mallet", midi=N(nm), dur=C.s16, jitter=0.002)
        return
    for s, nm, ln in notes:
        t = C.t(b, s); mid = N(nm)
        m.add("mallet", inst("balafon").note(mid, 0.24, 0.95, ring=True)[: int(.42 * E.SR)], t, 0.9 * gain, p=0.34, ev="mallet", midi=mid, dur=C.s16, jitter=0.002)
        if both: m.add("mallet", inst("marimba").note(mid - 12, 0.24, 0.9, ring=True)[: int(.42 * E.SR)], t, 0.62 * gain, p=0.2)

def synth(m, C, b, notes, gain=1.0, octave=0, soft=False):
    """theme C: two detuned saws and a hollow square through a low-pass that speaks on every note, doubled by plucked zither"""
    for i, (s, nm, ln) in enumerate(notes):
        t = C.t(b, s); d = ln * C.s16 * 0.9; mid = N(nm) + octave; u = E.tt(d + 0.05); n = len(u)
        f = E.hz(mid) * 2 ** ((-0.35 * np.exp(-u / 0.016) + 0.12 * np.clip((u - 0.14) / 0.1, 0, 1) * np.sin(E.TAU * 5.6 * u)) / 12)
        env = np.minimum(1, u / 0.003) * np.clip((d + 0.045 - u) / 0.045, 0, 1) * (0.72 + 0.28 * np.exp(-u / 0.09))
        cut = (900 if soft else 1250) + (1900 if soft else 2900) * np.exp(-u / 0.075)
        y = np.zeros((n, 2)); sq = np.sin(E.TAU * np.cumsum(f) / E.SR); sq = np.tanh(3 * sq) * 0.5
        for ch, dt in enumerate((0.9962, 1.0041)):
            o = 0.55 * E.polysaw(f * dt, n, 0.13 + 0.4 * ch) + 0.30 * E.polysaw(f * (2 - dt) * 0.5, n, 0.3) + sq
            y[:, ch] = E.svf_lp(o, cut, 1.5) * env
        m.add("synth", E.lp(y, 6500) * 0.30, t, gain, ev="theme_c", midi=mid, dur=d)
        if not soft: m.add("lead", pluck(mid, b * 16 + int(s), 0.9), t, 0.62 * gain, p=0.0)

def toms(m, C, b, hits):
    for s, w, g in hits:
        y = {"L": bassdrum(int(s)), "M": conga(int(s), "Tumba_HitN_v3"), "H": conga(int(s), "Conga_HitN_v3"), "Q": conga(int(s), "Quinto_HitN_v3")}[w]
        m.add("low", y, C.t(b, s), g, p={"L": 0, "M": -.35, "H": .1, "Q": .4}[w], ev="tom", jitter=0.002)

def perc(m, C, b, bus, hits, fn, p, ev):
    for s, g in hits: m.add(bus, fn(b * 3 + int(s)), C.t(b, s), g, p=p, ev=ev, jitter=0.003)

def chop(m, C, b, s, ch, g=1.0):
    """a short chord accent: celli and a muted saw, no bend"""
    u = E.tt(0.15); y = np.zeros((len(u), 2)); t = C.t(b, s)
    for i, nm in enumerate((ch[0] + "4", ch[2] + "4", ch[1] + "4")):
        for c, d in enumerate((.996, 1.005)): y[:, c] += E.polysaw(E.hz(N(nm)) * d, len(u), .3 * i + .2 * c)
        m.add("stab", inst("vc_spic").note(N(nm), 0.15, 0.9, rel=0.05), t, 0.55 * g)
    m.add("stab", E.fade(E.bp(y, 300, 3800) * (np.exp(-u / 0.05) * np.minimum(1, u / .002))[:, None] * .14, .001, .02), t, g, ev="chop")

def sub_note(m, C, b, s, mid, ln, g=1.0, cut=560, env=1500):
    m.add("bass", E.synbass(mid, C.s16 * ln, g, cut=cut, q=2.3, env=env, etau=0.045, sub=0.85 if mid < 40 else 0.5, g=2.4), C.t(b, s), 1.0, ev="bass", midi=mid, dur=C.s16 * ln)

def log(m, C, b, s, mid, ln, g=1.0):
    m.add("bass", E.logbass(mid + 12, C.s16 * ln, 0.62 * g), C.t(b, s), 1.0, ev="bass", midi=mid + 12, dur=C.s16 * ln)
    m.add("bass", E.fade(E.pan(np.sin(E.TAU * E.hz(mid) * E.tt(C.s16 * ln)) * np.minimum(1, E.tt(C.s16 * ln) / .004)), .003, .03), C.t(b, s), 0.42 * g)

def compose(C, m):
    full = C.bars; C.bars = 9; P.compose(C, m); C.bars = full
    kick = E.kick(47, 210, 0.017, 0.12, 0.6, 2.1); kick2 = E.kick(48, 230, 0.019, 0.145, 0.7, 2.3)
    fl(m, C, 8, FLUTE[8], 0.95)                                            # the flute walks in before the old chapter is over
    toms(m, C, 8, [(10, "Q", .4), (11, "H", .45), (13, "M", .5), (14, "H", .55), (15, "M", .6)])
    for b in range(9, full):
        B, BU, D, EE, F_ = b < 16, b == 16, 17 <= b < 26, 26 <= b < 31, b >= 31
        last = b == 33; stop = 12 if last else 16
        # ---- pulse: four on the floor, always
        for s in (0, 4, 8, 12):
            if s < stop or last: m.add("kick", kick2 if D or F_ else kick, C.t(b, s), 1.0, ev="kick")
        if b in (18, 20, 22, 24, 28, 32): m.add("kick", kick, C.t(b, 14.99 if b % 4 else 11), 0.55, ev="kick")
        for s in (4, 12):
            if s < stop:
                g = 0.55 if B else 1.0
                m.add("clap", clap(b + s), C.t(b, s), 0.75 * g, ev="clap"); m.add("clap", E.snap(1.0, b * 16 + s), C.t(b, s), g)
        for s in range(stop):
            k = s % 4
            if k == 2: m.add("hats", E.noise_hat(0.045 if B else 0.055, 0.85 if B else 1.15 if D else 0.95, b * 16 + s, 6000, 10500), C.t(b, s), 1.0, p=0.25, ev="open_hat")
            elif not B: m.add("hats", E.noise_hat(0.018, (0.55, 0.3, 0, 0.38)[k], b * 16 + s), C.t(b, s), 1.0, p=0.3 if s % 2 else -0.15, ev="hat", jitter=0.0015)
            m.add("shaker", (cabasa if D and k == 2 else lambda q: shk(q, "Down" if s % 2 == 0 else "Up"))(b * 16 + s), C.t(b, s), (0.5, 0.28, 0.8, 0.4)[k] * (2.0 if B else 1.5 if D else 1.1), p=-0.45, ev="shaker", jitter=0.003)
        # ---- hands and wood
        if B:
            perc(m, C, b, "organic", [(0, .35), (3, .75), (7, .45), (10, .6), (11, .8), (14, .55)], lambda k: conga(k, "Conga_HitN_v2"), .25, "conga")
            perc(m, C, b, "organic", [(6, .8), (13, .6)] + ([(15, .5)] if b % 2 else []), lambda k: conga(k, "Tumba_HitN_v2"), -.2, "conga")
            perc(m, C, b, "organic", [(2, .6), (5, .45), (9, .5), (12.5, .35)], lambda k: conga(k, "Quinto_HitN_v2"), .5, "conga")
            perc(m, C, b, "wood", [(0, .75), (3, .9), (6, .8), (10, .65), (12, .8)] if b % 2 else [(2, .7), (4, .8), (8, .75), (11, .9), (14, .8)], claves, -.5, "wood")
            perc(m, C, b, "wood", [(1, .7), (4.5, .5), (7, .9), (9, .6), (15, .9)], lambda k: slit(k, "Hi" if k % 2 else "Lo", 1.0, (0, 3, -2)[k % 3]), -.3, "wood")
            if b >= 11: perc(m, C, b, "wood", [(5, .5), (13, .6), (13.5, .35)], wood, .55, "wood")
            perc(m, C, b, "drums", [(6, .6), (14, .55)], lambda k: darb(k, 3, 2), -.35, "darbuka")
        if D or F_ or (EE and b >= 27):
            g = 1.0 if D else 0.8
            perc(m, C, b, "organic", [(2, .7 * g), (3, .55 * g), (6, .9 * g), (10, .75 * g), (11, .6 * g), (14, .9 * g)], lambda k: conga(k, "Conga_HitN_v3"), .3, "conga")
            perc(m, C, b, "organic", [(7, .8 * g), (15, .85 * g)], lambda k: conga(k, "Tumba_HitN_v3"), -.25, "conga")
            perc(m, C, b, "organic", [(0, .45 * g), (1, .55 * g), (3, .6 * g), (5, .7 * g), (8, .5 * g), (9, .6 * g), (12, .5 * g), (13, .75 * g)], lambda k: bongo(k, "BongoH_Hit1_v2" if k % 3 else "BongoL_Hit1_v2"), .55, "bongo")
            perc(m, C, b, "wood", [(0, .8), (3, .8), (6, .8), (10, .8), (12, .8)] if b % 2 else [(2, .7), (4, .8), (8, .75), (11, .8), (14, .8)], claves, -.55, "wood")
            perc(m, C, b, "wood", [(1, .6), (4, .7), (7, .8), (9, .6), (12, .7), (15, .8)], lambda k: slit(k, "Lo" if k % 2 else "Hi"), -.35, "wood")
        if not B and not BU:
            for s, n_, v, g in [(0, 2, 1, .35), (3, 1, 1, .45), (6, 3, 2, .8), (7, 1, 1, .4), (10, 2, 2, .7), (13, 3, 1, .45), (14, 1, 2, .75)]:
                if s < stop: m.add("drums", darb(b + s, n_, v), C.t(b, s), g, p=-0.35 if s < 8 else 0.35, ev="darbuka", jitter=0.002)
        if D: toms(m, C, b, {0: [(3, "M", .5), (6, "L", .7), (14, "L", .65)], 1: [(6, "L", .7), (9, "M", .5), (10, "H", .5), (14, "L", .7)]}[b % 2])
        if b in (12, 29): toms(m, C, b, [(13, "H", .55), (14, "M", .65), (15, "L", .6)])
        if b in (20, 24): toms(m, C, b, [(12, "Q", .7), (13, "H", .7), (14, "M", .8), (15, "M", .8)])
        if b in (25, 30): toms(m, C, b, [(s, "QHQMHMML"[i], .5 + .05 * i) for i, s in enumerate((8, 9, 10, 11, 12, 13, 14, 15))])
        # ---- chapters
        if B:
            r1, r2 = [N(x) for x in ROOT_B[b].split()]
            for s, ln, h, g in ((0, 2.3, 0, .8), (3, 2.2, 0, 1), (6, 1.6, 0, .9), (8, 2.0, 1, .7), (11, 1.4, 1, 1), (14, 1.5, 1, .95)):
                log(m, C, b, s, (r2 if h else r1) + (12 if s == 14 and b % 2 else 0), ln, g)
            if b % 2 == 0: log(m, C, b, 13, r2 + 7, .8, .7)
            if b >= 13:                                                    # the rolling bass creeps back under it
                for s in (2, 5, 7, 10, 13, 15): sub_note(m, C, b, s, (r2 if s >= 8 else r1), .7, .42 + .05 * (b - 13), 360 + 90 * (b - 13), 600 + 200 * (b - 13))
            fl(m, C, b, FLUTE[b]); mal(m, C, b, ANSWER.get(b, []), 1.0)
            a, c, e = MALBASS[b].split()
            mal(m, C, b, [(s, x, 1) for s, x in ((0, a), (3, c), (6, e), (8, a), (11, c), (14, e))], 0.42, False)
            if b in (9, 11, 13): stab(m, C, C.t(b, 0), 0.6)
            heart(m, C.t(b, 14.5), 0.25)
        if BU:
            for s, nm, ln in BUILD: pass
            fl(m, C, b, BUILD, 1.0); mal(m, C, b, BUILD, 0.9); motif(m, C, b, [(s, nm) for s, nm, _ in BUILD], 0.5)
            up = [(0, "Q"), (3, "H"), (6, "Q"), (8, "H"), (9, "Q"), (10, "H"), (11, "M")] + [(12 + k * .5, "QHQHMMLL"[k]) for k in range(8)]
            toms(m, C, b, [(s, w, .5 + .035 * s) for s, w in up])
            for i, s in enumerate((8, 10, 12, 13, 14, 14.5, 15, 15.5)): m.add("clap", E.snap(0.35 + .07 * i, 777 + i), C.t(b, s), 1.0, ev="roll")
            for s in range(0, 16): perc(m, C, b, "drums", [(s, .3 + .03 * s)], lambda k: darb(k, 1 + k % 3, 2), -.4 + .05 * s, "darbuka")
            for s in (1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14): sub_note(m, C, b, s, N("C2"), .8, .85, 400 + 90 * s, 900 + 130 * s)
            heart(m, C.t(b, 6.5), 0.4)
        if D:
            r1, r2 = [N(x) for x in ROOT_C[b].split()]; half = b in (20, 24)
            for s, o, ln, g in ((0, 0, 1.5, .7), (2, 0, .9, 1), (3, 12, 1.0, .95), (6, 0, .9, 1), (7, 12, .9, .9), (8, 0, 1.4, .7), (10, 0, .9, 1), (11, 12, 1.0, .95), (13, 7, .8, .8), (14, 0, .9, 1), (15, 12, .8, .9)):
                r = r2 if s >= 8 else r1
                if o == 7 and half: o = 4 if s >= 8 else 7
                sub_note(m, C, b, s, r + o, ln, g, 640 + 60 * (b - 17), 2000)
                if s in (3, 6, 11, 14): log(m, C, b, s, r, 1.2, .55)
            synth(m, C, b, THEME[b]); mal(m, C, b, CALL.get(b, []), 0.9)
            if b in (21, 22, 23, 24): synth(m, C, b, THEME[b], 0.34, -12, True)
            if b in HIGHFL: fl(m, C, b, HIGHFL[b], 0.55)
            ch = CHORD[b]
            for s, g in ((0, 1.0), (6, .7), (10, .6)) if b % 2 else ((0, .9), (3, .6), (11, .7)): chop(m, C, b, s, ch if not (half and s >= 8) else ("C", "G", "E"), g)
            if b in (17, 18, 19, 21, 23): stab(m, C, C.t(b, 0), 1.0 if b == 17 else 0.6)
            if b in (17, 21): m.add("low", bassdrum(0), C.t(b, 0), 0.9); m.add("low", bongo(3, "BongoL_Hit1_v3"), C.t(b, 0), 0.5)
        if EE or F_:
            names = [x for x in ROOT_E[b].split() for _ in range(3)]
            for s, nm in zip([1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15], names):
                if s >= stop: break
                o = 12 if s % 4 == 3 and (b % 2 or F_) else 0
                br = 1 + .4 * np.sin(2 * np.pi * (b * 16 + s) / 64)
                sub_note(m, C, b, s, N(nm) + o, .86, {1: .75, 2: 1.0, 3: .85}[s % 4], 560 * br + 150, 1600 * br)
                if F_ and s in (3, 6, 11, 14): log(m, C, b, s, N(nm), 1.1, .45)
            motif(m, C, b, HOOK[b], 1.0 if EE else .95)
            if F_: motif(m, C, b, [(s, nm[:-1] + str(int(nm[-1]) - 1)) for s, nm in HOOK[b]], .8, .95); mal(m, C, b, [(s, nm[:-1] + str(int(nm[-1]) - 1), 1) for s, nm in HOOK[b]], .55, False)
            if b in THEME: synth(m, C, b, THEME[b], .72)
            if b in HIGHFL: fl(m, C, b, HIGHFL[b], .8 if EE else .6)
            if b == 31: synth(m, C, b, M_("8:F5:1 9:Eb5:1 10:F5:2 12:C5:2 14:Eb5:2"), .5)
            if b == 32: synth(m, C, b, M_("8:Gb5:1 9:F5:1 10:Gb5:2 12:E5:2 14:C5:2"), .5)
            for s in {26: (14,), 27: (0, 14), 28: (6, 14), 29: (11,), 30: (6, 10), 31: (0, 6, 14), 32: (6, 11), 33: (0, 6)}[b]: stab(m, C, C.t(b, s), 1.15 if (b, s) == (27, 0) else .8)
            if b in (27, 31): m.add("low", bassdrum(0), C.t(b, 0), 1.0); m.add("low", bongo(3, "BongoL_Hit1_v3"), C.t(b, 0), .6)
            if b == 27: [m.add("hitb", claves(k), C.t(b, 0) + .012 * k, .5 - .1 * k, p=.3 - .3 * k) for k in range(3)]
            if b < 33: heart(m, C.t(b, 14.5), .3)
    # the last note: everyone on F, and the heart that opens the film
    t = C.t(33, 12)
    motif(m, C, 33, [(12, "F6"), (12, "F5")], 1.0); mal(m, C, 33, [(12, "F5", 1)], 1.0); synth(m, C, 33, [(12, "F5", 1.6)], .8); stab(m, C, t, 1.1)
    m.add("low", bassdrum(0), t, 1.0); log(m, C, 33, 12, N("F1"), 2.2, 1.0); fl(m, C, 33, [(12, "F5", 2.5)], .8)
    for s in (13, 14, 15): m.add("hats", E.noise_hat(.018, .6, 9000 + s), C.t(33, s), 1.0, p=.2, ev="hat")
    for k, s in enumerate((13, 14, 14.5, 15, 15.5)): m.add("drums", darb(k, 1 + k % 3, 2), C.t(33, s), .3 + .06 * k, p=-.3 + .12 * k, ev="fill")
    m.add("mosq", E.mosquito(.34, N("F5"), 5), 60.0 - .37, .8, ev="mosquito", dur=.34)
