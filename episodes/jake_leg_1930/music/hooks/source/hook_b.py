"""B - POISON BOOTLEG. 134 BPM, C minor (Phrygian Db), light swing 0.53. Dark dance / bass house.

CALL (muted trumpet + pluck)   Cm  Eb5 . . C5 . . Db5 . C5 . G4~      3+3+2, a zigzag down; the Db is the poison
ANSWER (blues harp)            Cm  G5 . F#5 G5 . . Eb5 . C5~ [feet + bottles]
                               Ab  the same call, only its last note sinks to Ab4 | G7  Ab5 . G5 Ab5 . . F5 . B4! STOP
BASS  never on the beat: & of every beat, a push on the 'e' of 2, an octave pop, and a drunken slide Db>C into the bar line
FEET  heavy, half-time: sole-STOMP on 2 (left) and 4 (right), doubling the clap. BOTTLES tuned to the key on the 'a's.
"""
import jl_inst as J
from jl_play import *

DELAY = 60 / 134 * 0.75


def pluck(m, d, v, idx=0, **k):
    return J.bass_house(m, min(d, 0.13), v, cut=1.5, growl=0.6)


def build():
    s = Song("JAKE_LEG_B_POISON_BOOTLEG", "POISON BOOTLEG", 134, 15.6, swing=0.53, key="C minor / Phrygian")
    CALL = {"Cm": "0:2.6:Eb5:sc=1 3:2.6:C5 6:1.6:Db5:sc=.5 8:1.6:C5 10:2.4:G4:vb=.2",
            "Ab": "0:2.6:Eb5:sc=1 3:2.6:C5 6:1.6:Db5:sc=.5 8:1.6:C5 10:2.4:Ab4:vb=.2",
            "Db": "0:2.6:F5:sc=1 3:2.6:Db5 6:1.6:Eb5:sc=.5 8:1.6:Db5 10:2.4:Ab4:vb=.2"}
    ANS = {"Cm": "0:1.6:G5:sc=1:wa=.4 2:1:F#5:k=stac 3:2.6:G5 6:1.6:Eb5:sc=.5 8:2.8:C5:sc=.4:wa=.6:fa=.7",
           "G7": "0:1.6:Ab5:sc=1:wa=.4 2:1:G5:k=stac 3:2.6:Ab5 6:1.6:F5:sc=.5 8:1.3:D5:sc=.4"}
    BB = {"Cm": "2:1.6:C2 5:.9:C2:v=.7 6:1.5:C3:v=.5 10:1.6:C2 13:1:Db2:v=.85 14:1.7:C2:gl=Db2",
          "Cm2": "2:1.6:C2 5:.9:C2:v=.7 6:1.5:C3:v=.5 10:1.6:Bb1 13:1:G1:v=.85 14:1.7:Bb1:gl=G1",
          "Ab": "2:1.6:Ab1 5:.9:Ab1:v=.7 6:1.5:Ab2:v=.5 10:1.6:Ab1 13:1:Bb1:v=.85 14:1.7:Ab1:gl=Bb1",
          "Db": "2:1.6:Db2 5:.9:Db2:v=.7 6:1.5:Db3:v=.5 10:1.6:Db2 13:1:C2:v=.85 14:1.7:Ab1:gl=C2",
          "G7": "2:1.6:G1 5:.9:G1:v=.7 6:1.5:G2:v=.5 8:1.4:G1 14:.9:G1:v=.9 15:.9:B1:v=.9",
          "G7b": "2:1.6:G1 5:.9:G1:v=.7 6:1.5:G2:v=.5 8:1.4:G1 "}
    seq = [("Cm", "c", "Cm"), ("Cm", "a", "Cm2"), ("Ab", "c", "Ab"), ("G7", "a", "G7"), ("Cm", "c", "Cm"), ("Cm", "a", "Cm2"), ("Db", "c", "Db"), ("G7", "a", "G7b")]
    tpt = lambda m, d, v, idx=0, wah=0, kind=None, **k: J.play("tpt_straight", m, d, v, idx, rel=0.04, **k)
    for b, (c, w, bl) in enumerate(seq):
        s.chord(b, 0, c); two = b >= 4; stop = b in (3, 7)
        if w == "c":
            mel(s, b, CALL[c], tpt, "tpt", 0.95, log="lead", gate=.88); mel(s, b, CALL[c], pluck, "pluck", 0.9, tr=-12)
            if two: mel(s, b, CALL[c], J.harp, "harp", 0.7)
        else:
            mel(s, b, ANS[c], J.harp, "harp", 1.0, log="lead"); mel(s, b, ANS[c], pluck, "pluck", 0.9, tr=-12)
            if two: mel(s, b, ANS[c], tpt, "tpt", 0.75, tr=-12)
        bass(s, b, BB[bl], J.bass_house, gate=0.9)
        kicks(s, b, (0, 4, 8) if stop else (0, 4, 8, 12), bloom=0.19, tail=50)
        cl = (4,) if stop else (4, 12)
        claps(s, b, cl, n=4); hits(s, b, "snare", "snare", " ".join(map(str, cl)), 0.9)
        n = 8 if stop else 16
        hits(s, b, "ohat", "hato", " ".join(str(x) for x in (2, 6, 10, 14) if x < n), 0.9, pan=-0.12, length=0.14)
        hits(s, b, "shaker", "shaker", "84958495" + ("84958495" if not stop else "........"), 0.8, pan=0.25)
        if two and not stop: hits(s, b, "tamb", "tamb", "1:.4 3:.7 5:.4 7:.7 9:.4 11:.7 ", 0.8, pan=-0.35)
        hits(s, b, "darbuka", "darbuka", " ".join(x for x in "1:.4 3:.8 6:.9 9:.45 11:.85 14:1 15:.8".split() if int(x.split(":")[0]) < n), .9, pan=-0.28, late=5)
        if not stop: hits(s, b, "tamb", "tamb", "13:.8 15:.8", .9, pan=-0.35)
        G = {"Cm": ("C6", "G5", "Eb6"), "Ab": ("C6", "Ab5", "Eb6"), "Db": ("Db6", "Ab5", "F6"), "G7": ("B5", "G5", "D6")}[c]
        bt = [(3, 0, .6), (7, 1, .7), (11, 0, .7), (13, 2, .9), (14, 0, .75), (15, 1, .9)] if not stop else [(3, 0, .6), (7, 1, .7), (10, 0, .9), (11, 1, .7), (13, 0, .9), (14, 1, .8), (15, 2, 1)]
        for i, (st, g, v) in enumerate(bt):
            s.add("bottle", J.bottle(nn(G[g]), v, s.idx("btl")), s.t(b, st) + s.j(2), pan=0.4 if i % 2 else -0.4)
        if not stop: walk(s, b, "3:Ls:.8 4:Lk:1 11:Rs:.9 12:Rk:1.05 14:Lh:.75", width=1.2)
        else: walk(s, b, "3:Ls:.8 4:Lk:1 10:Rs:1 11:Rk:1.1 13:Ls:1 14:Lk:1.15", width=1.2)
    br = lambda m, d, v, idx=0, **k: J.brass(m, d, v, idx, **k)
    stab(s, 3, [(8, 1.2, "G3 F4 Ab4 B4", 1.1)], br, "brass", log="brass"); stab(s, 7, [(8, 1.2, "G3 F4 Ab4 B4", 1.15)], br, "brass", log="brass")
    for b in (4, 5): stab(s, b, [(12, .8, "C3 Eb4 G4 C5", .85), (14, 1.2, "C3 Eb4 Gb4 C5", 1.0)], br, "brass", log="brass")
    stab(s, 6, [(12, .8, "Db3 F4 Ab4 Db5", .9), (14, 1.2, "Db3 F4 Ab4 Db5", 1.0)], br, "brass", log="brass")
    t = s.t(8); s.final_t = t; kicks(s, 8, (0,), 1.05, tail=50)
    bass(s, 8, "0:4:C2", J.bass_house); s.add("brass", J.brass(ch("C3 Eb4 G4 C5"), 0.4, 1.2, 1, fall=3), t)
    s.add("harp", J.harp(nn("C5"), 0.6, 1.0, scoop=1, wah=.6, fall=.5), t); walk(s, 8, "0:Rk:1.1 6:Ls:.8 7:Lh:.8")
    s.add("bottle", J.bottle(nn("C6"), 1), t); claps(s, 8, (0,)); s.add("crash", J.drum("crash", .8), t); s.add("crash", J.drum("crash", .6, idx=1), s.t(4))
    for b, n, d in ((0, "HOOK", "trumpet call / harp answer"), (3, "STOP 1", "stomps + bottles"), (4, "HOOK+", "both leads, brass"), (6, "DB", "Neapolitan call"), (7, "STOP 2", "stomps + bottles"), (8, "FINAL", "hit")): s.section(b, n, d)
    return s


MIX = {
    "kick": dict(g=0), "bass": dict(g=12.5, sc=7, rel=0.08), "tpt": dict(g=7.2, hp=230, plate=-13, room=-14, dly=-20, sc=1.5), "harp": dict(g=8.0, hp=220, plate=-13, dly=-20, sc=1.5),
    "pluck": dict(g=2.5, hp=180, plate=-18, sc=3), "brass": dict(g=1.1, hp=140, plate=-13, room=-12, sc=2), "clap": dict(g=7.9, hp=350, plate=-15, room=-13), "snare": dict(g=2.4, hp=200, room=-13),
    "ohat": dict(g=2.5, hp=3500, lp=11000), "shaker": dict(g=3.9, hp=3000, lp=11000), "tamb": dict(g=-1.8, hp=3000, lp=11000), "bottle": dict(g=2.1, hp=500, plate=-16, dly=-20),
    "darbuka": dict(g=3.8, hp=110, room=-14, sc=3),
    "steps": dict(g=7.1, hp=80, eq=((2800, 0.8, 4.0),), room=-11), "crash": dict(g=-2.1, hp=500, plate=-14),
}
