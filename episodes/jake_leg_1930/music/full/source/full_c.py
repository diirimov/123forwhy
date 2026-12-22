"""JAKE LEG - THE CROOKED STEP, the complete 60.000 s score: 32 bars, 128 BPM, A blues, loops bar 32 -> bar 1.
Bars 1-8 are hook_c.build() (the approved VERSION C) line for line and in the same order, so every humanised offset and
sample take is the same; only its final hit is left out. Everything after develops the same riff with the same players."""
import numpy as np
import jl_inst as J
from jl_play import *
from hook_c import MIX, BUS as _RADIO, DELAY  # noqa: F401  the approved mix, untouched

R1 = "0:1.7:A3 2:1:A3:v=.8 3:1.8:C4:sc=.7 5:1:A3:v=.8 7:1:Eb4 8:1.8:D4 10:1:C4 11:1.2:A3"
R2 = "0:1.7:A3 2:1:A3:v=.8 3:1.8:C4:sc=.7 5:1:A3:v=.8 7:1:G3 8:2.4:A3:vb=.25"
R4 = "0:1.7:A3 2:1:A3:v=.8 3:1.8:C4:sc=.7 5:1:A3:v=.8 7:1:Eb4 8:1.6:E4:v=1.1"
R7 = "0:1.7:D4 2:1:D4:v=.8 3:1.8:F4:sc=.7 5:1:D4:v=.8 7:1:Ab4 8:1.8:G4 10:1:F4 11:1.2:D4"
R8 = "0:1.7:C4 2:1:C4:v=.8 3:1.8:Eb4:sc=.7 5:1:C4:v=.8 7:1:Eb4 8:1.6:E4:v=1.1"
B1 = "2:1.3:A1 3:.9:A1:v=.65 6:1.6:A1 9:.9:A1:v=.7 10:1.4:C2 13:.9:D2:v=.75 14:1.7:E2:gl=D2"
B2 = "2:1.3:A1 3:.9:A1:v=.65 6:1.6:A1 9:.9:A1:v=.7 10:1.4:A1 13:.9:G1:v=.8 14:1.7:G1"
B4 = "2:1.3:F1 3:.9:F1:v=.65 6:1.4:F1 8:1.3:E2 14:.9:E2:v=.9 15:.9:G1:v=.9"
B7 = "2:1.3:D2 3:.9:D2:v=.65 6:1.6:D2 9:.9:D2:v=.7 10:1.4:F2 13:.9:D2:v=.75 14:1.7:C2:gl=D2"
B8 = "2:1.3:F1 3:.9:F1:v=.65 6:1.4:F1 8:1.3:E2"
BT = "2:1.3:F1 3:.9:F1:v=.65 6:1.4:F1 9:.9:E2:v=.7 10:1.4:E2 13:.9:E2:v=.8 14:1.7:G#1"      # F7-E7 without a stop
# later variations of the riff: always its rhythm and its shape (root root b3 root, b5-4-b3-root)
RT = "0:1.7:C4 2:1:C4:v=.8 3:1.8:Eb4:sc=.7 5:1:C4:v=.8 7:1:Eb4 8:1.8:E4:v=1.05 10:1:D4 11:1.2:B3"            # over F7-E7
RF = "0:1.7:C4 2:1:C4:v=.8 3:1.8:Eb4:sc=.7 5:1:C4:v=.8 7:1:A4 8:1.8:G4 10:1:Eb4 11:1.2:C4"                    # over F7
RE = "0:1.7:B3 2:1:B3:v=.8 3:1.8:D4:sc=.7 5:1:B3:v=.8 7:1:F4 8:1.8:E4 10:1:D4 11:1.2:B3"                     # over E7(b9)
RS = "0:1.7:A3 2:1:A3:v=.8 3:1.8:C4:sc=.7 5:1:A3:v=.8 7:1.3:Eb4:v=1.05"                                       # half a riff: the feet finish it
RD = "0:1.7:D4 2:1:D4:v=.8 3:1.8:F4:sc=.7 5:1:D4:v=.8 7:1.3:Ab4:v=1.05"
H1 = "0:1.7:C5 2:1:C5:v=.8 3:1.8:E5 5:1:C5:v=.8 7:1:G5 8:1.8:F5 10:1:E5 11:1.2:C5"                             # a third above the riff
H7 = "0:1.7:F5 2:1:F5:v=.8 3:1.8:A5 5:1:F5:v=.8 7:1:C6:v=.8 8:1.8:A5 10:1:A5 11:1.2:F5"

gt = lambda m, d, v, idx=0, wah=0, kind=None, **k: J.gtr(m, d, v, idx, **k)
bj = lambda m, d, v, idx=0, wah=0, kind=None, **k: J.play("banjo", m, max(d, .22), v, idx, rel=0.08, **k)
SECTIONS = [(0, 3, "HOOK"), (3, 4, "STOP1"), (4, 7, "HOOK2"), (7, 8, "STOP2"), (8, 12, "MYSTERY"), (12, 16, "SPEAKEASY"),
            (16, 20, "POISON"), (20, 24, "CONSEQUENCES"), (24, 28, "CLIMAX"), (28, 32, "LEGACY")]


def band(s, b, *, end=16, two=True, cl=(4, 12), conga=1.0, djembe=1.0, shaker=0.8, bongo=.8, ohat=.8, wood=.7, kick=None, kv=1.0):
    """the approved rhythm section, one bar, cut at step `end`"""
    cut = lambda p: " ".join(x for x in p.split() if float(x.split(":")[0]) < end)
    kicks(s, b, [x for x in (kick or (0, 4, 8, 12)) if x < end], kv, bloom=0.20, tail=52, click=0.16)
    claps(s, b, [x for x in cl if x < end], n=5)
    hits(s, b, "shaker", "shaker", "".join(c if i < end else "." for i, c in enumerate("8395839583958395")), shaker, pan=0.3)
    if conga:
        hits(s, b, "conga", "conga_m", cut("0:.6 1:.35 4:.5 5:.35 8:.6 9:.35 12:.5"), .8 * conga, pan=0.3, late=5)
        hits(s, b, "conga", "conga", cut("2:.8 6:.95 7:.7 10:.8 14:1 15:.8"), .9 * conga, pan=0.3, late=5)
        hits(s, b, "conga", "tumba", cut("3:.9 11:1"), .9 * conga, pan=0.12, late=5)
    if djembe: hits(s, b, "djembe", "djembe", cut("0:.9 6:.7 8:.7 11:.85 13:.6"), .8 * djembe, pan=-0.3, late=5)
    if two and bongo: hits(s, b, "bongo", "bongo", cut("1:.5 3:.8 5:.5 7:.8 9:.5 11:.7 13:.8 14:.6 15:.9"), bongo, pan=-0.45, late=5)
    if two and ohat: hits(s, b, "ohat", "hato", cut("2 6 10 14"), ohat, pan=0.1, length=.12)
    if wood: hits(s, b, "wood", "woodblock", cut("3:.6 7:.8 10:.6 13:.9"), wood, pan=0.45)


def approved(s):
    """bars 1-8 of hook_c.py, same calls in the same order"""
    G = [R1, R2, R1, R4, R1, R2, R7, R8]; BL = [B1, B2, B1, B4, B1, B2, B7, B8]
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


def static(s):
    """the radio's static: the approved 15 s, then the same noise carried on with new crackles"""
    out = np.zeros(int(s.t(32) * J.SR)); a = int(s.t(8) * J.SR); at = 0; seed = 1930; f = int(.05 * J.SR)
    while at < len(out):
        n = a if at == 0 else a + f
        r = np.random.default_rng(seed); z = J.flt(r.standard_normal(n), 700, 2600)
        pops = np.zeros(n); pops[r.integers(0, n, 60)] = r.uniform(.3, 1, 60)
        z = z * (0.6 + 0.4 * np.sin(np.arange(n) / J.SR * 2.1)) + 6 * J.flt(pops, 900, 3000)
        if at: z[:f] *= np.linspace(0, 1, f); i = at - f
        else: i = 0
        m = min(n, len(out) - i); out[i:i + m] += z[:m]; at = i + m; seed += 1
    s.add("static", out * 0.05, 0.0)


def build():
    s = Song("JAKE_LEG_C_THE_CROOKED_STEP", "THE CROOKED STEP", 128, 60.0, swing=0.56, key="A blues")
    approved(s); static(s)
    LD = lambda b, p, v=1.0, bjo=None, tr=0, **k: (mel(s, b, p, gt, "gtr", v, log="lead", pan=-0.12, **k),
                                                   bjo and mel(s, b, p, bj, "banjo", bjo, tr=tr, pan=0.28))
    AN = lambda b, p, v=1.0, trk="banjo": mel(s, b, p, bj, trk, v, pan=0.28, log="answer")
    LO = lambda b, p: bass(s, b, p, J.bass_bounce, gate=0.92)
    FT = 1.18      # feet a little firmer where the band is fuller
    crash = lambda b, v=.5: s.add("crash", J.drum("crash", v), s.t(b))

    # 9-12 MYSTERY: the guitar has the riff alone again, the banjo picks the holes between its notes
    crash(8, .45)
    HK = "1:1:E4:v=.75 4:1:G4:v=.8 6:1:A4:v=.9 9:1:G4:v=.75"
    for b, ch_, g, lo, cl, hk in ((8, "Am", R1, B1, (4, 12), HK), (9, "Am", R2, B2, (4, 12, 15), HK),
                                  (10, "Am", R1, B1, (4, 12), "1:1:E4:v=.75 4:1:G4:v=.8 6:1:C5:v=.95 9:1:A4:v=.8"), (11, "F7", RT, BT, (4, 12, 14, 15), "1:1:F4:v=.75 4:1:A4:v=.8 6:1:C5:v=.95")):
        s.chord(b, 0, ch_); LD(b, g); AN(b, hk, .95); LO(b, lo); band(s, b, cl=cl, bongo=.65, ohat=.7)
    s.chord(11, 8, "E7"); AN(9, "12:1.8:A4 14:1:C5 15:1:A4", .95); AN(11, "12:1:E4 13:1:G#4 14:1:B4 15:1:D5", 1.0)
    walk(s, 8, "4:Rh:.5 8:Lh:.5 12:Rs:1 13:Rh:1.05 15:Lk:1.1", FT); walk(s, 9, "4:Rh:.5 8:Lh:.5 11:Rk:.95 14:Lk:.9 15:Rf:.7", FT)
    walk(s, 10, "4:Lh:.5 8:Rh:.5 12:Ls:1 13:Lh:1.05 15:Rk:1.1", FT); walk(s, 11, "4:Lh:.6 8:Rk:.9 11:Ls:.9 12:Lh:1 14:Rk:1", FT)

    # 13-16 SPEAKEASY: the bounce. Banjo strums the offbeats, octaves in the bass, extra claps, answers every bar
    crash(12, .45)
    O1 = "0:.9:A1:v=.8 2:1.2:A2:v=.7 3:.9:A1:v=.7 6:1.6:A1 9:.9:A2:v=.6 10:1.4:C2 13:.9:D2:v=.75 14:1.7:E2:gl=D2"
    O7 = "0:.9:D2:v=.8 2:1.2:D3:v=.6 3:.9:D2:v=.7 6:1.6:D2 9:.9:D3:v=.55 10:1.4:F2 13:.9:E2:v=.75 14:1.7:D2:gl=E2"
    for b, c, g, lo, st, cl in ((12, "Am", R1, O1, "E4 A4 C5", (4, 7, 12)), (13, "D7", R7, O7, "F#4 A4 C5", (4, 12, 15)), (14, "Am", R1, O1, "E4 A4 C5", (4, 7, 12)), (15, "F7", R8, B8, "F4 A4 C5", (4,))):
        s.chord(b, 0, c); LD(b, g); LO(b, lo); band(s, b, end=12 if b == 15 else 16, cl=cl, shaker=.9, wood=.8)
        for q in (2, 6) if b == 15 else (2, 6, 10): stab(s, b, [(q, 1.1, st, 1.0)], lambda m, d, v, idx=0: J.chord("banjo", m, max(d, .16), v, idx, spread=.004), "banjo", pan=0.28, vel=.62)
    s.chord(15, 8, "E7"); AN(12, "12:1:A4 13:1:C5 14:1:D5 15:1:C5"); AN(13, "12:1:A4 13:1:C5 14:1.4:A4"); AN(14, "12:1:C5 13:1:A4 14:1:G4 15:1:E4")
    AN(15, "10:1:E4 11:1:G#4 12:1:B4 13:1:D5 14:1:E5 15:1:D5", 1.05); LO(15, "10:1.3:E2:v=.9 14:.9:E2:v=.9 15:.9:C2:v=.9"); claps(s, 15, (12, 13.5, 15), n=5)
    walk(s, 12, "4:Lh:.6 8:Rh:.6 12:Ls:1 13:Lh:1.05 15:Rk:1.1", FT); walk(s, 13, "4:Rh:.6 8:Lh:.6 11:Rk:.95 14:Lk:.95 15:Rf:.7", FT)
    walk(s, 14, "4:Rh:.6 8:Lh:.6 12:Rs:1 13:Rh:1.05 15:Lk:1.1", FT); walk(s, 15, "4:Rh:.6 8:Lk:.9 12:Rk:1 13:Lh:.8 14:Rs:.95 15:Rh:1.05", FT)

    # 17-20 POISON: down to D and F; the riff is on the radio and in the room at once; the bass will not sit still
    crash(16, .4)
    Z7 = "0:.9:D2:v=.75 2:.9:D2 3:.9:D2:v=.65 5:.9:C2:v=.7 6:1.6:D2 9:.9:D2:v=.7 10:.9:F2 11:.9:E2:v=.7 13:.9:D2:v=.8 14:1.7:C2:gl=D2"
    ZF = "0:.9:F1:v=.75 2:.9:F1 3:.9:F1:v=.65 5:.9:G1:v=.7 6:1.6:A1 9:.9:A1:v=.7 10:.9:C2 11:.9:A1:v=.7 13:.9:F1:v=.8 14:1.7:G1:gl=F1"
    ZE = "0:.9:E2:v=.8 2:.9:E2 3:.9:E2:v=.65 5:.9:D2:v=.7 6:1.6:E2 9:.9:E2:v=.7 10:.9:B1 11:.9:D2:v=.7 13:.9:E2:v=.85 14:.9:B1 15:.9:G#1"
    for b, c, g, lo, cl in ((16, "Dm", R7, Z7, (4, 12)), (17, "Dm", R7, Z7, (4, 12, 15)), (18, "F7", RF, ZF, (4, 12)), (19, "E7", RE, ZE, (4, 12, 14, 15))):
        s.chord(b, 0, c); LD(b, g, .97); mel(s, b, g, gt, "radio", .9, pan=0.28); LO(b, lo)
        band(s, b, cl=cl, bongo=0 if b < 18 else .7, ohat=.6, djembe=1.15, wood=.6)
    AN(17, "12:1.8:D5 14:1:C5 15:1:A4", 1.1, "radio"); AN(19, "12:1:E5 13:1:F5 14:1:G#5 15:1:B5", 1.2, "radio")
    walk(s, 16, "4:Lh:.6 8:Rh:.6 12:Ls:1 13:Lh:1.05 15:Rk:1.1", FT); walk(s, 17, "4:Rh:.6 8:Lh:.6 11:Rk:.95 14:Lk:.95", FT)
    walk(s, 18, "4:Rh:.6 8:Lh:.6 12:Rs:1 13:Rh:1.05 15:Lk:1.1", FT); walk(s, 19, "4:Rh:.6 8:Lh:.7 10:Rs:.9 11:Rh:1 13:Lk:1 15:Rf:.7", FT)

    # 21-24 CONSEQUENCES: half a riff, and the feet have to finish the sentence. Kick and bass go on; the rest steps back
    crash(20, .35)
    W = {20: "2:Rf:.5 4:Lh:.7 8:Ls:1.1 9:Lh:1.15 11:Rk:1.1 13:Ls:1.05 14:Lh:1.15", 21: "2:Lf:.5 4:Rh:.7 8:Rs:1.1 9:Rh:1.15 11:Lk:1.1 14:Rk:1.1 15:Lf:.8",
         22: "2:Rf:.5 4:Lh:.7 8:Ls:1.1 9:Lh:1.15 11:Rk:1.1 13:Ls:1.05 14:Lh:1.15", 23: "2:Lf:.5 4:Rh:.7 8:Rk:1.15 10:Ls:1.05 11:Lh:1.15 12:Rs:1.05 13:Rh:1.15 14:Ls:1.1 15:Lk:1.2"}
    for b, c, g, lo in ((20, "Am", RS, B1), (21, "Am", RS, B2), (22, "D7", RD, B7), (23, "F7", R8, B8)):
        s.chord(b, 0, c); LD(b, g, 1.0, bjo=.7, tr=12 if b < 22 else 0); LO(b, lo)
        band(s, b, end=9 if b == 23 else 16, cl=(4, 12), conga=.75, djembe=.8, bongo=0, ohat=0, shaker=.65, wood=1.0)
        walk(s, b, W[b])
    s.chord(23, 8, "E7"); AN(21, "12:1.8:A4 14:1:G4 15:1:E4", .85); claps(s, 23, (10, 11.5, 13, 15), n=5)

    # 25-28 CLIMAX: everything, the riff in three octaves, answers over the top
    crash(24, .6); crash(26, .45)
    for b, c, g, lo, cl in ((24, "Am", R1, O1, (4, 7, 12)), (25, "Am", R1, O1, (4, 7, 12, 15)), (26, "D7", R7, O7, (4, 7, 12)), (27, "F7", RT, BT, (4, 12, 13, 14, 15))):
        s.chord(b, 0, c); LD(b, g, 1.28, bjo=.95, tr=12 if b in (24, 25) else 0); mel(s, b, g, gt, "radio", .75, tr=12 if b in (24, 25) else 0, pan=0.28); LO(b, lo)
        band(s, b, cl=cl, conga=1.1, djembe=1.15, bongo=.95, ohat=1.0, shaker=1.0, wood=.85, kv=1.03)
    s.chord(27, 8, "E7"); AN(24, "12:1:A4 13:1:C5 14:1:D5 15:1:Eb5", 1.05); AN(25, "12:1.8:E5 14:1:D5 15:1:C5", 1.05); AN(26, "12:1:A4 13:1:C5 14:1.6:D5", 1.05); AN(27, "12:1:E4 13:1:G#4 14:1:B4 15:1:D5", 1.05)
    walk(s, 24, "4:Lh:.7 8:Rh:.7 12:Ls:1.05 13:Lh:1.1 15:Rk:1.15", FT); walk(s, 25, "4:Rh:.7 8:Lh:.7 11:Rk:1.05 14:Lk:1.05 15:Rf:.8", FT)
    walk(s, 26, "4:Rh:.7 8:Lh:.7 12:Rs:1.05 13:Rh:1.1 15:Lk:1.15", FT); walk(s, 27, "4:Rh:.7 8:Lk:1 11:Rs:1 12:Rh:1.1 14:Lk:1.1", FT)

    # 29-32 LEGACY: the song they wrote about it. The riff in two-part harmony, then the last bar is only feet
    crash(28, .5)
    for b, c, g, h, lo, cl in ((28, "Am", R1, H1, B1, (4, 12)), (29, "D7", R7, H7, B7, (4, 12, 15)), (30, "Am", R1, H1, B1, (4, 7, 12)), (31, "F7", R8, None, B8, (4,))):
        s.chord(b, 0, c); LD(b, g, 1.25); LO(b, lo)
        mel(s, b, h or g, bj, "banjo", .85, tr=0, pan=0.28); band(s, b, end=9 if b == 31 else 16, cl=cl, bongo=.75, ohat=.75)
    s.chord(31, 8, "E7"); AN(29, "12:1.8:A4 14:1:G4 15:1:E4"); AN(30, "12:1:C5 13:1:A4 14:1:G4 15:1:E4")
    walk(s, 28, "4:Lh:.6 8:Rh:.6 12:Ls:1 13:Lh:1.05 15:Rk:1.1", FT); walk(s, 29, "4:Rh:.6 8:Lh:.6 11:Rk:.95 14:Lk:.95 15:Rf:.7", FT)
    walk(s, 30, "4:Rh:.6 8:Lh:.6 12:Rs:1 13:Rh:1.05 15:Lk:1.1", FT); walk(s, 31, "4:Rh:.6 8:Lk:1 10:Rs:.95 11:Rh:1.05 13:Ls:1 14:Lh:1.1 15:Rk:1.0")
    for a, b, n in SECTIONS: s.section(a, n, "")
    return s


# bus level rides in dB, one value per section start, 60 ms ramps; bars 1-8 stay at 0
RIDE = {8: 0.0, 12: 0.0, 16: 0.0, 20: -0.3, 24: 0.6, 28: 0.0}


def ride(s, m, pre):
    g = np.zeros(len(m)); k = sorted(RIDE); w = int(.06 * J.SR); t = np.arange(len(m))
    edges = [(0, 0.0)] + [(s.t(b) * J.SR, RIDE[b]) for b in k] + [(s.N, 0.0)]
    xs, ys = [-1e9], [RIDE[k[-1]]]
    for i, (e, v) in enumerate(edges):
        prev = RIDE[k[-1]] if i == 0 else edges[i - 1][1]; xs += [e - w, e]; ys += [prev, v]
    g = np.interp(t - pre, xs, ys)
    return m * (10 ** (g / 20))[:, None]
