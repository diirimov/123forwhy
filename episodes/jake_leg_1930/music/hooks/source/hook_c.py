"""C - THE CROOKED STEP. 128 BPM, A blues, 16ths swung 0.56. Vintage blues / tribal dance.

A conversation. The archtop guitar speaks (steps 0-11), the feet and hands answer (steps 12-15):
  Am  A3 . A C . A . Eb D . C A | sole-HEEL . STOMP        2-1-2-2-1-2-1: it keeps stepping off the beat
  Am  A3 . A C . A . G A~ .     | banjo: E G A . G E
  Am  (bar 1)                   | feet again, the other foot first
  F7-E7  A3 . A C . A . Eb E!   STOP: banjo runs up over the feet
bars 5-8: the banjo joins the riff an octave up; the riff moves to D; stop-time trade; final hit.
"""
import numpy as np
import jl_inst as J
from jl_play import *

DELAY = 60 / 128 * 0.75


def build():
    s = Song("JAKE_LEG_C_THE_CROOKED_STEP", "THE CROOKED STEP", 128, 16.2, swing=0.56, key="A blues")
    R1 = "0:1.7:A3 2:1:A3:v=.8 3:1.8:C4:sc=.7 5:1:A3:v=.8 7:1:Eb4 8:1.8:D4 10:1:C4 11:1.2:A3"
    R2 = "0:1.7:A3 2:1:A3:v=.8 3:1.8:C4:sc=.7 5:1:A3:v=.8 7:1:G3 8:2.4:A3:vb=.25"
    R4 = "0:1.7:A3 2:1:A3:v=.8 3:1.8:C4:sc=.7 5:1:A3:v=.8 7:1:Eb4 8:1.6:E4:v=1.1"
    R7 = "0:1.7:D4 2:1:D4:v=.8 3:1.8:F4:sc=.7 5:1:D4:v=.8 7:1:Ab4 8:1.8:G4 10:1:F4 11:1.2:D4"
    R8 = "0:1.7:C4 2:1:C4:v=.8 3:1.8:Eb4:sc=.7 5:1:C4:v=.8 7:1:Eb4 8:1.6:E4:v=1.1"
    G = [R1, R2, R1, R4, R1, R2, R7, R8]
    B1 = "2:1.3:A1 3:.9:A1:v=.65 6:1.6:A1 9:.9:A1:v=.7 10:1.4:C2 13:.9:D2:v=.75 14:1.7:E2:gl=D2"
    B2 = "2:1.3:A1 3:.9:A1:v=.65 6:1.6:A1 9:.9:A1:v=.7 10:1.4:A1 13:.9:G1:v=.8 14:1.7:G1"
    BL = [B1, B2, B1, "2:1.3:F1 3:.9:F1:v=.65 6:1.4:F1 8:1.3:E2 14:.9:E2:v=.9 15:.9:G1:v=.9", B1, B2,
          "2:1.3:D2 3:.9:D2:v=.65 6:1.6:D2 9:.9:D2:v=.7 10:1.4:F2 13:.9:D2:v=.75 14:1.7:C2:gl=D2", "2:1.3:F1 3:.9:F1:v=.65 6:1.4:F1 8:1.3:E2"]
    gt = lambda m, d, v, idx=0, wah=0, kind=None, **k: J.gtr(m, d, v, idx, **k)
    bj = lambda m, d, v, idx=0, wah=0, kind=None, **k: J.play("banjo", m, max(d, .22), v, idx, rel=0.08, **k)
    for b in range(8):
        s.chord(b, 0, ["Am", "Am", "Am", "F7", "Am", "Am", "D7", "F7"][b]); two = b >= 4; stop = b in (3, 7)
        if stop: s.chord(b, 8, "E7")
        mel(s, b, G[b], gt, "gtr", 1.0, log="lead", pan=-0.12)
        if two: mel(s, b, G[b], bj, "banjo", 0.8, tr=12 if b < 6 else 0, pan=0.28)
        bass(s, b, BL[b], J.bass_bounce, gate=0.92)
        kicks(s, b, (0, 4, 8) if stop else (0, 4, 8, 12), bloom=0.20, tail=52, click=0.16)
        n = 9 if stop else 16
        cut = lambda p: " ".join(x for x in p.split() if float(x.split(":")[0]) < n)
        claps(s, b, [x for x in ((4, 12, 15) if b % 2 else (4, 12)) if x < n], n=5)
        hits(s, b, "shaker", "shaker", "83958395" + ("83958395" if not stop else "8......."), 0.8, pan=0.3)
        hits(s, b, "conga", "conga_m", cut("0:.6 1:.35 4:.5 5:.35 8:.6 9:.35 12:.5"), .8, pan=0.3, late=5)
        hits(s, b, "conga", "conga", cut("2:.8 6:.95 7:.7 10:.8 14:1 15:.8"), .9, pan=0.3, late=5)
        hits(s, b, "conga", "tumba", cut("3:.9 11:1 "), .9, pan=0.12, late=5)
        hits(s, b, "djembe", "djembe", cut("0:.9 6:.7 8:.7 11:.85 13:.6"), .8, pan=-0.3, late=5)
        if two: hits(s, b, "bongo", "bongo", cut("1:.5 3:.8 5:.5 7:.8 9:.5 11:.7 13:.8 14:.6 15:.9"), .8, pan=-0.45, late=5)
        if two: hits(s, b, "ohat", "hato", cut("2 6 10 14"), .8, pan=0.1, length=.12)
        hits(s, b, "wood", "woodblock", cut("3:.6 7:.8 10:.6 13:.9"), .7, pan=0.45)
        if b in (0, 4): walk(s, b, "4:Lh:.5 8:Rh:.5 12:Ls:1 13:Lh:1.05 15:Rk:1.1")
        elif b in (2, 6): walk(s, b, "4:Rh:.5 8:Lh:.5 12:Rs:1 13:Rh:1.05 15:Lk:1.1")
        elif not stop: walk(s, b, "4:Rh:.5 8:Lh:.5 11:Rk:.95 14:Lk:.9 15:Rf:.7")
    for b in (1, 5): mel(s, b, "10:1:E4 11:1:G4 12:1.8:A4 14:1:G4 15:1:E4", bj, "banjo", 1.0, pan=0.28, log="answer")
    mel(s, 3, "10:1:B3 11:1:D4 12:1:E4 13:1:G4 14:1:G#4 15:1:B4", bj, "radio", 1.05, pan=0.28, log="answer")
    walk(s, 3, "4:Rh:.5 8:Lk:.9 10:Rs:.9 11:Rh:1 13:Ls:.95 14:Lh:1.05")
    walk(s, 7, "4:Lh:.5 8:Rk:1 10:Ls:1 11:Lh:1.1 12:Rs:1 13:Rh:1.1 14:Ls:1 15:Lk:1.15")
    claps(s, 7, (10, 11.5, 13), n=5)
    # the radio: a very quiet band of static, and in the first stop the banjo is only heard through the set
    r = np.random.default_rng(1930); n = int(s.t(8) * J.SR); z = J.flt(r.standard_normal(n), 700, 2600)
    pops = np.zeros(n); pops[r.integers(0, n, 60)] = r.uniform(.3, 1, 60); z = z * (0.6 + 0.4 * np.sin(np.arange(n) / J.SR * 2.1)) + 6 * J.flt(pops, 900, 3000)
    s.add("static", z * 0.05, 0.0)
    t = s.t(8); s.final_t = t; kicks(s, 8, (0,), 1.05, tail=52); bass(s, 8, "0:4:A1", J.bass_bounce)
    for i, m in enumerate(ch("A2 E3 A3 C4 E4")): s.add("gtr", J.gtr(m, 0.8, .6, 0, vib=.1), t + i * .009, pan=-0.12)
    s.add("banjo", J.play("banjo", nn("A4"), .6, 1), t, pan=0.28); walk(s, 8, "0:Rk:1.1 5:Ls:.8 6:Lh:.85"); claps(s, 8, (0,), n=6)
    s.add("crash", J.drum("crash", .5), t)
    for b, n, d in ((0, "HOOK", "guitar speaks, feet answer"), (3, "STOP 1", "banjo run over feet"), (4, "HOOK+", "banjo doubles the riff"), (6, "D", "riff on D"), (7, "TRADE", "feet and claps"), (8, "FINAL", "hit")): s.section(b, n, d)
    return s


def BUS(s, m):
    """AM-radio shadow under everything (parallel, -16 dB): 500-2800 Hz, small-speaker saturation"""
    r = np.stack([J.flt(m[:, i], 500, 2800, 3) for i in (0, 1)], 1)
    return m + 0.08 * np.tanh(4 * r) / 2


MIX = {
    "radio": dict(g=-2.3, hp=600, lp=2600, eq=((1500, 1.0, 5.0),), room=-14, dly=-16), "static": dict(g=-6.7, sc=6),
    "kick": dict(g=0), "bass": dict(g=9.4, sc=7, rel=0.10), "gtr": dict(g=11.8, hp=110, eq=((235, 0.9, 3.5), (1180, 0.9, -6.0)), plate=-17, room=-12, sc=1.5), "banjo": dict(g=4.8, hp=200, room=-12, plate=-18, dly=-22, sc=1),
    "clap": dict(g=7.5, hp=350, room=-10, plate=-17), "shaker": dict(g=0.2, hp=3000, lp=11000), "conga": dict(g=3.3, hp=110, room=-13, sc=2), "djembe": dict(g=7.0, hp=90, room=-13, sc=3),
    "bongo": dict(g=0.3, hp=200, room=-13), "ohat": dict(g=-2.7, hp=3500, lp=11000), "wood": dict(g=0.2, hp=400, room=-12), "steps": dict(g=8.7, hp=80, eq=((2800, 0.8, 4.0),), room=-10), "crash": dict(g=-1.6, hp=500, plate=-14),
}
