"""A - THE JAKE WALK. 130 BPM, G minor blues, 16ths swung 0.61. Dark electro swing / blues house.

THE IDEA: the tune walks. The jake walk was a 'tap-click': the sole slaps down first, then the heel. The hook, the bass
and the feet share that short-long limp (steps 3>4, 7>8, 11>12, 15>0), one step per beat, left, right, left, right.
  Gm  G4 . . Bb C . . Db D~~~ .   [tap-CLICK tap]      climbs the blues scale and stops on the wrong foot
  Gm  F5 . . F D . . C Bb . G .   [brass: bap . bap BAP]
  Eb7 the same climb, one semitone too far (Eb5)       <- the crooked step
  D7  F5 . . F Eb . . C D!        STOP: the feet walk on alone
bars 5-8: + muted trumpet, claps; bar 7 climbs all the way to the top G; bar 8 stop-time with the feet; final hit.
"""
import jl_inst as J
from jl_play import *

DELAY = 60 / 130 * 0.75
CH1 = {"Gm": "F3 Bb3 D4", "Gm6": "E3 Bb3 D4", "Eb7": "G3 Db4 Eb4", "D7": "F#3 C4 Eb4", "C7": "E3 Bb3 C4"}


def build():
    s = Song("JAKE_LEG_A_THE_JAKE_WALK", "THE JAKE WALK", 130, 16.0, swing=0.61, key="G minor blues")
    H = [
        "0:2:G4:sc=.6 3:1:Bb4 4:2:C5:sc=.4 7:1:Db5:k=stac 8:3.6:D5:sc=1:wa=.7:vb=.18",
        "0:2:F5:sc=1:wa=.5 3:1:F5:k=stac 4:2:D5 7:1:C5:k=stac 8:1.4:Bb4:k=stac 10:1.8:G4:sc=.4:fa=.6",
        "0:2:G4:sc=.6 3:1:Bb4 4:2:C5:sc=.4 7:1:Db5:k=stac 8:3.6:Eb5:sc=1:wa=.7:vb=.18",
        "0:2:F5:sc=1:wa=.5 3:1:F5:k=stac 4:2:Eb5 7:1:C5:k=stac 8:1.6:D5:sc=.5:v=1.08",
        "0:2:G4:sc=.6 3:1:Bb4 4:2:C5:sc=.4 7:1:Db5:k=stac 8:3.6:D5:sc=1:wa=.7:vb=.18",
        "0:2:G5:sc=1:wa=.5 3:1:G5:k=stac 4:2:E5 7:1:D5:k=stac 8:1.4:C5:k=stac 10:1.8:Bb4:sc=.4:fa=.6",
        "0:2:G4:sc=.6 3:1:Bb4 4:2:C5:sc=.4 7:1:Db5:k=stac 8:2:Eb5:sc=.6 11:1:F5:k=stac 12:3.2:F#5:sc=.8:wa=.5",
        "0:2.2:G5:sc=1:v=1.1:fa=.8 10:1:F5:k=stac 11:1:D5:k=stac 12:1:Db5:k=stac 13:1:C5:k=stac 14:1:Bb4:k=stac 15:1:F#4:k=stac",
    ]
    B = [
        "0:1.5:G1:v=.85 2:1.7:Bb1 4:1.5:C2:v=.85 6:1.7:Db2 8:1.5:D2:v=.85 10:1.7:F2 12:1.5:D2:v=.85 14:1.2:Bb1 15:.8:A1:v=.7",
        "0:1.5:G1:v=.85 2:1.7:G2 4:1.5:F2:v=.85 6:1.7:D2 8:1.5:Bb1:v=.85 10:1.7:B1 12:1.5:C2:v=.85 14:1.2:D2 15:.8:E2:v=.8",
        "0:1.5:Eb2:v=.85 2:1.7:G2 4:1.5:Bb1:v=.85 6:1.7:Db2 8:1.5:Eb2:v=.85 10:1.7:G2 12:1.5:Bb1:v=.85 14:1.2:Eb2 15:.8:Eb2:v=.7",
        "0:1.5:D2:v=.85 2:1.7:F#2 4:1.5:A1:v=.85 6:1.7:C2 8:1.2:D2 14:1.1:D2:v=.8 15:.9:F#1",
    ]
    B += [B[0],
          "0:1.5:C2:v=.85 2:1.7:E2 4:1.5:G1:v=.85 6:1.7:Bb1 8:1.5:C2:v=.85 10:1.7:Db2 12:1.5:D2:v=.85 14:1.2:D2 15:.8:Eb2:v=.8",
          "0:1.5:Eb2:v=.85 2:1.7:G2 4:1.5:Bb1:v=.85 6:1.7:Db2 8:1.5:Eb2:v=.85 10:1.7:Eb2 12:1.5:D2:v=.85 14:1.2:C2 15:.8:A1:v=.8",
          "0:1.6:G1 10:1:F2 11:1:D2 12:1:Db2 13:1:C2 14:1:Bb1 15:1:F#1"]
    CC = ["Gm", "Gm", "Eb7", "D7", "Gm", "C7", "Eb7", "Gm"]
    for b in range(8):
        two = b >= 4
        s.chord(b, 0, CC[b])
        mel(s, b, H[b], J.harp, "harp", vel=0.95, log="lead", tr=0)
        bass(s, b, B[b], J.bass_upright, gate=0.93)
        # drums
        if b == 3: K = (0, 4, 8)
        elif b == 7: K = (0, 12, 14)
        else: K = (0, 4, 8, 12)
        kicks(s, b, K, bloom=0.21)
        full = b not in (3, 7)
        cl = (4, 12) if full else ((4,) if b == 3 else ())
        claps(s, b, cl, n=4)
        hits(s, b, "snare", "brush", " ".join(map(str, cl)), 1.0, pan=0.05)
        hits(s, b, "ghost", "brush_soft", "2:.5 7:.8 9:.4 15:.9" if full else ("2:.5 7:.8" if b == 3 else "13:.7 14:.8 15:1"), 0.8, pan=0.08)
        hits(s, b, "ohat", "hato", "2 6 10 14" if full else ("2 6" if b == 3 else ""), 0.85, pan=-0.18, length=0.13)
        hits(s, b, "hat", "hatc", "8.258.258.258.25" if full else ("8.258..5........" if b == 3 else "." * 16), 0.8, pan=0.22, length=0.06)
        if two and full: hits(s, b, "tamb", "tamb", "4 12 2:.5 6:.5 10:.5 14:.5", 0.8, pan=0.3)
        # stride piano: short chords on the offbeats
        P = CH1[CC[b]]
        if full:
            stab(s, b, [(2, .9, P, .85), (6, 1.0, P), (10, .9, P, .85), (14, 1.0, P)], lambda m, d, v, idx=0: J.chord("piano", m, d, v, idx), "piano", pan=-0.25)
        elif b == 3:
            stab(s, b, [(2, .9, P, .85), (6, 1.0, P)], lambda m, d, v, idx=0: J.chord("piano", m, d, v, idx), "piano", pan=-0.25)
        # the walk: one foot per beat, sole then heel; louder where the tune leaves room
        if full and b % 2 == 0:
            walk(s, b, "3:Ls:.6 4:Lh:.62 7:Rs:.6 8:Rh:.55 11:Ls:.95 12:Lh:1 14:Rf:.6 15:Rs:.9")
            walk(s, b + 1, "0:Rh:.8")
        elif full:
            walk(s, b, "3:Ls:.6 4:Lh:.62 7:Rs:.6 8:Rh:.6 11:Ls:.7 12:Lh:.7 15:Rs:.7")
            if b + 1 < 8: walk(s, b + 1, "0:Rh:.8")
    # brass answers
    br = lambda m, d, v, idx=0, **k: J.brass(m, d, v, idx, **k)
    stab(s, 1, [(12, .9, "G3 D4 F4 Bb4"), (14, .8, "G3 D4 F4 Bb4", .85), (15, 1.5, "E3 D4 G#4 B4", 1.05, dict(fall=2))], br, "brass", 0.12, log="brass")
    stab(s, 3, [(8, 1.3, "D3 F#4 C5 F5", 1.1)], br, "brass", 0.12, log="brass")
    stab(s, 4, [(12, .9, "G3 D4 F4 Bb4", .8), (14, .9, "G3 D4 F4 Bb4", .9)], br, "brass", 0.12, log="brass")
    stab(s, 5, [(12, .9, "C3 E4 G4 Bb4"), (14, .8, "C3 E4 G4 Bb4", .85), (15, 1.5, "Eb3 Db4 G4 Bb4", 1.05, dict(fall=2))], br, "brass", 0.12, log="brass")
    stab(s, 6, [(12, .8, "D3 F#4 A4 C5"), (13, .8, "D3 F#4 A4 C5", .8), (14, 1.6, "D3 F#4 A4 C5", 1.1)], br, "brass", 0.12, log="brass")
    stab(s, 7, [(0, 1.4, "G3 D4 G4 Bb4", 1.15)], br, "brass", 0.12, log="brass")
    # muted trumpet under the harp an octave below, second half
    tpt = lambda m, d, v, idx=0, kind=None, wah=0, **k: J.play("tpt_straight", m, d, v, idx, rel=0.04, **k)
    for b in (4, 5, 6): mel(s, b, H[b], tpt, "tpt", vel=0.8, tr=0 if b != 5 else -12, pan=0.3)
    # solo feet
    walk(s, 3, "0:Rh:.8 3:Ls:.6 4:Lh:.6 10:Rs:1 10.9:Rh:1.05 12:Ls:1 12.9:Lh:1.08 14:Rs:1 15:Rk:1.1")
    walk(s, 4, "0:Lh:1")
    walk(s, 7, "0:Rk:1 3:Ls:1.05 4:Lh:1.15 7:Rs:1.05 8:Rh:1.15 9:Lf:.8 12:Lh:.8 14:Rh:.8 15:Ls:.8")
    # final hit
    t = s.t(8); s.final_t = t; kicks(s, 8, (0,), 1.05)
    bass(s, 8, "0:5:G1", J.bass_upright)
    s.add("brass", J.brass(ch("G3 D4 F4 Bb4"), 0.42, 1.2, 1, fall=3), t, pan=0.1)
    s.add("harp", J.harp(nn("G4"), 0.62, 1.0, 0, kind="acc", scoop=1, wah=.6, fall=.5), t)
    s.add("piano", J.chord("piano", ch("G2 D3 Bb3 F4"), 0.8, 1.1, 0), t, pan=-0.2)
    walk(s, 8, "0:Rk:1.1 6:Ls:.8 7:Lh:.85")
    claps(s, 8, (0,)); s.add("crash", J.drum("crash", 0.8), t, pan=0.2)
    s.add("crash", J.drum("crash", 0.6, idx=1), s.t(4), pan=0.2)
    for b, n, d in ((0, "HOOK", "harmonica climb + walking feet"), (3, "STOP 1", "feet alone from step 10"), (4, "HOOK+", "muted trumpet, tambourine"), (6, "CLIMB", "to the top G"), (7, "STOP-TIME", "feet solo"), (8, "FINAL", "hit")): s.section(b, n, d)
    return s


MIX = {
    "kick": dict(g=0), "bass": dict(g=3.3, sc=5, rel=0.09), "harp": dict(g=7.0, hp=220, eq=((3000, 1.0, -1.5),), plate=-13, room=-14, dly=-22, sc=1.5),
    "tpt": dict(g=0.7, hp=250, plate=-14, sc=2), "brass": dict(g=1.6, hp=130, plate=-13, room=-12, sc=2),
    "piano": dict(g=0.9, hp=190, room=-12, sc=3), "clap": dict(g=6.6, hp=350, room=-12, plate=-16), "snare": dict(g=1.4, hp=180, room=-12),
    "ghost": dict(g=-1.6, hp=350, room=-14), "ohat": dict(g=0.2, hp=3000, lp=11000), "hat": dict(g=-0.7, hp=3500, lp=11000),
    "tamb": dict(g=-3.2, hp=2500, lp=11000), "steps": dict(g=7.4, hp=95, eq=((2800, 0.8, 4.0),), room=-10), "crash": dict(g=-2.2, hp=500, plate=-14),
}
