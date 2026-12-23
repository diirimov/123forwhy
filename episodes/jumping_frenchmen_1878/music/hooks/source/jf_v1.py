"""V1 - THE LUMBERJACK DANCE. 134 BPM, E minor, 16ths swung .54.

THE HOOK IS A JUMP THAT MISSES:   B E Bb' .  |  B E B' . . F# G .  E .  E''
  a leap up that falls a semitone short of the octave; the same leap, corrected; a little turn; and the startle (step 14:
  fiddle, banjo, axe, claps and boots at once), landing on the next downbeat. Every bar tries the jump again somewhere else:
  E minor  B-Bb' B-B' | C major  C-B' C-C' | B7  B-A#' B-B' | A minor  E-D#' E-E''.   A wrong note, corrected, for ever.
The long notes fall BETWEEN the kicks, together with the bass: the tune itself makes the body bounce.
bars 1-2 E minor | 3 C major / A minor | 4 B7, stop-time: fiddle over axe, boots and kick in 3+3+2 | 5 two startles | 6 A minor, a
fourth up | 7 STUCK: the leap loops in threes against the beat and never once reaches the octave | 8 last call, final hit."""
from jf_play import *

DELAY = 60 / 134 * .75
W, R_ = ":v=1.12:sc=.7", ":v=1.12"
OP = "0:.9:B4 1:.9:E5 2:1.7:A#5" + W + " 4:.9:B4 5:.9:E5 "
H = [OP + "6:2.6:B5" + R_ + ":dr=B4 9:.9:F#5 10:1.6:G5 12:1.4:E5:dr=B4 14:1.5:E6:v=1.25:dr=B5",
     OP + "6:1.75:B5" + R_ + ":dr=B4 8:.9:D6 9:.9:B5 10:.9:A5 11:.9:F#5 12:1.5:E5:dr=B4",
     "0:.9:C5 1:.9:E5 2:1.7:B5" + W + " 4:.9:C5 5:.9:E5 6:2.6:C6" + R_ + ":dr=E5 9:.9:B5 10:1.6:A5 12:1.4:E5 14:1.5:E6:v=1.25:dr=B5",
     "0:.9:B4 1:.9:D#5 2:1.7:A#5" + W + " 4:.9:B4 5:.9:D#5 6:1.75:B5" + R_ + ":dr=B4 8:.9:C6:v=1.2 9:.9:A5 10:.9:F#5 11:.9:B5:v=1.2 12:.9:F#5 13:.9:D#5 14:.9:A5:v=1.2 15:.9:F#5",
     OP + "6:2.6:B5" + R_ + ":dr=B4 9:.9:F#5 10:.9:G5 11:1.5:E6:v=1.25:dr=B5 13:.9:E5 14:1.5:E6:v=1.3:dr=B5",
     "0:.9:E5 1:.9:A5 2:1.7:D#6" + W + " 4:.9:E5 5:.9:A5 6:1.75:E6" + R_ + ":dr=E5 8:.9:D6 9:.9:C6 10:.9:A5 11:.9:F#5 12:1.5:E5:dr=B4",
     "0:.9:B4 1:.9:E5 2:.95:A#5:v=1.2:sc=.4 3:.9:B4 4:.9:E5 5:.95:A#5:v=1.2:sc=.4 6:.9:B4 7:.9:E5 8:.95:A#5:v=1.25:sc=.4 9:.9:B4 10:.9:E5 11:.95:A#5:v=1.3:sc=.4 12:.9:B4 13:.9:E5 14:1.7:A#5:v=1.35:sc=.5",
     OP + "6:1.75:B5" + R_ + ":dr=B4 8:1.6:G5:v=1.15:dr=B4 10:1.6:F#5:v=1.15:dr=B4 12:.9:D#5 13:.9:F#5 14:.9:A5 15:.9:D#6:v=1.1"]
B0 = "2:1.5:E2 5:.8:E2:v=.6 6:1.5:E3 9:.8:E2:v=.6 10:1.5:C2 13:.8:D#2:v=.7 14:1.6:E2:gl=D#2"
B = [B0, "2:1.5:E2 5:.8:E2:v=.6 6:1.5:E3 9:.8:E2:v=.6 10:.9:D2 11:.8:D#2:v=.7 13:.8:E2:v=.75 14:.9:E2 15:.8:B1:v=.85",
     "2:1.5:C2 5:.8:C2:v=.6 6:1.5:C3 9:.8:C2:v=.6 10:1.5:A2 13:.8:A2:v=.6 14:1.6:E2:gl=A2",
     "2:1.5:B1 5:.8:B1:v=.6 6:1.4:F#2 9:.9:B1 10:.85:B1:v=.7 12:1.6:B1 15:.8:D#2:v=.9",
     B0, "2:1.5:A2 5:.8:A2:v=.6 6:1.5:A2:gl=E3 9:.8:A2:v=.6 10:1.5:D2 13:.8:E2:v=.75 14:.9:E2 15:.8:E2:v=.8",
     "2:1.5:E2 5:1.:E2:v=.8 6:1.5:F2 9:.8:F2:v=.7 10:1.5:F#2 13:.8:F#2:v=.7 14:1.6:G2:gl=F#2",
     "2:1.5:E2 5:.8:E2:v=.6 6:1.5:E3 9:.9:C2:v=.8 10:1.5:B1 13:.8:D#2:v=.75 14:.9:B1 15:.8:D#2:v=.85"]
RH = {"c": "E4 G4 B4 E5", "a": "E4 G4 C5 E5", "f": "A4 C5 E5 E4", "g": "D#4 F#4 A4 B4", "b": "D4 F#4 A4 D5", "o": "E4 G4 A#4 C#5"}
NAMES = {"c": "Em", "a": "C", "f": "Am", "g": "B7", "b": "D", "o": "Edim"}
CH = ["ccac", "ccbc", "aaff", "gggg", "ccac", "ffbc", "oooo", "ccgg"]
ROLL = [0, 2, 0, 3, 0, 2, 3, 1, 2, 0, 3, 1, 2, 3, 1, 2]


def build():
    s = Song("JUMPING_FRENCHMEN_V1_LUMBERJACK_DANCE", "THE LUMBERJACK DANCE", 134, swing=.54, key="E minor")
    for b in range(8):
        full, stop, stuck = b >= 4, b == 3, b == 6
        for q, c in enumerate(CH[b]):
            if q == 0 or c != CH[b][q - 1]: s.chord(b, 4 * q, NAMES[c])
        mel(s, b, H[b], F.fiddle, "fiddle", 1., log="lead", pan=-.10)
        mel(s, b, " ".join(":".join(x for x in tok.split(":") if not x.startswith("dr=")) for tok in H[b].split()), F.banjo, "banjo", .95, tr=-12, pan=.32, hum=3)
        mel(s, b, " ".join(":".join(x for x in tok.split(":") if not x.startswith(("dr=", "sc="))) for tok in H[b].split()), F.low_strings, "low", .95, tr=-12, pan=.06, hum=5, gate=.8)
        if full: mel(s, b, " ".join(":".join(x for x in tok.split(":") if not x.startswith("dr=")) for tok in H[b].split()), F.fiddle, "fid2", .8, tr=0 if b != 6 else 1, pan=.62, hum=8, late=9)
        # banjo roll: forward rolls on the chord, 3+3+2 accents
        for i in range(16):
            if stop and i >= 8: break
            n = ch(RH[CH[b][i // 4]])[ROLL[i]]; v = .9 if i % 8 in (0, 3, 6) else .6
            s.add("roll", F.banjo(n, .15, v * float(s.r.uniform(.9, 1.05)), idx=s.idx("roll%d" % n)), s.t(b, i) + (s.j(3) if b or i else 0), pan=-.62); s.midi("roll", s.t(b, i), n, .12, v)
        bass(s, b, B[b]); kicks(s, b, (0, 4, 8, 11, 14) if stop else (0, 4, 8, 12), tail=49, bloom=.28, click=.20)
        # axe = the snare. big axe on 2 and 4, a lighter one answering
        hits(s, b, "axe", F.axe, "4 8:1.05 11:1.05 14:1.1" if stop else ("4 12 2:.55 5:.7 8:.75 11:.8 14:1.05" if stuck else "4 12" + (" 14:.95" if b in (0, 2, 4) else "") + (" 11:.9" if b == 4 else "")), 1., hum=1)
        hits(s, b, "axe2", F.axe, {1: "7:.8 13:.7", 5: "7:.8 13:.7 15:.8"}.get(b, "7:.7" if not (stop or stuck) else ""), .8, pan=.45, pitch=5, deep=.4)
        claps(s, b, "4 8:.9 11:.9 14" if stop else ("2:.9 5:.9 8:.9 11:.95 14" if stuck else "4 12" + (" 15:.5" if b % 2 else "")), 1., n=6)
        # boots: the reel-foot gallop under everything (heel, toe-toe), and the whole camp on the jumps
        for st, k in zip(range(0, 16, 4), "LRLR"):
            if stop and st >= 8: break
            for d, kd, v in ((0, "heel", .7), (2, "slap", .75), (3, "slap", .9)):
                pool = J._cut("feet", f"{kd}_{k if d < 3 else 'LR'[k == 'L']}_"); x, a = pool[s.idx("foot" + kd) % len(pool)]; s.midi("feet", s.t(b, st + d), 42, .05, v)
                s.add("feet", J.tame(x, .33) * v * float(s.r.uniform(.9, 1.05)), max(s.t(b, st + d) - a / SR + (s.j(3) if b or st or d else 0), 0), pan=-.35 if k == "L" else .3)
        jb = {0: "14", 1: "14:.9 15:1", 2: "14", 3: "8 11 14:1.05", 4: "11:.95 14:1.05", 5: "14:.95 15:1.05", 6: "2:.6 5:.7 8:.8 11:.9 14:1.05", 7: "8:.95 10:.95 14:.9 15"}[b]
        hits(s, b, "boots", F.boots, jb + (" 0:.9" if b else ""), 1., hum=2, n=6)
        for st, v in grid(jb): s.move(b, st, "STUCK_JERK" if stuck else ("STOMP" if st == 15 or b in (3, 7) else "STARTLE_JUMP"), strength=3 if v >= 1 else 2)
        cut = lambda p: p if not stop else p[:8] + "." * 8
        hits(s, b, "shaker", "shaker", cut("7395739573957395"), .8, pan=.35)
        hits(s, b, "tamb", "tamb", cut("..6...6...6...6." if not full else "..8..58...8..58."), .8, pan=-.4, length=.12)
        hits(s, b, "log", lambda v, i, **k: F._w("log", i, 0, .2) * v, cut("9..6..8...7..6.."), .9, pan=-.28)
        hits(s, b, "cajon", lambda v, i, **k: F._w("cajon", i, -1, .22) * v, cut("..6..5.7..8..6.7"), .9, pan=.2, late=4)
        if full: hits(s, b, "conga", "quinto", "..7.7..8..7.7.89", .9, pan=-.45, late=4); hits(s, b, "ohat", "hato", "..8...8...8...8.", .8, pan=.1, length=.10)
        if b in (4, 7): s.add("crash", J.drum("crash", .8), s.t(b))
    s.add("boom", F.boom(.9, 49), s.t(4)); t = s.t(8); s.final_t = t; kicks(s, 8, (0,), 1.05, tail=49, bloom=.30); bass(s, 8, "0:4:E2")
    mel(s, 8, "0:3.2:E5:dr=B4:v=1.1 0.02:3.2:E6:v=1.0:dr=B5:fa=1.5", F.fiddle, "fiddle", 1., log="lead", pan=-.1); mel(s, 8, "0:3:E4 0.05:3:B4 0.1:3:E5", F.banjo, "banjo", 1., pan=.32); mel(s, 8, "0:2:E4 0:2:E3", F.low_strings, "low", 1.)
    hits(s, 8, "axe", F.axe, "0", 1.1, hum=0); hits(s, 8, "boots", F.boots, "0:1.1", 1., hum=0, n=8); claps(s, 8, "0", 1.1, n=7); s.add("boom", F.boom(1., 49), t); s.add("crash", J.drum("crash", .8), t); s.move(8, 0, "FINAL_LANDING", strength=3)
    for b, n, d in ((0, "HOOK", "fiddle and banjo, axe on 2 and 4; startle on the last offbeat"), (3, "STOP", "fiddle break over axe, boots and claps, 3+3+2"), (4, "HOOK+", "two startles, second fiddle, congas"), (5, "UP", "the hook a fourth higher"), (6, "STUCK", "three notes loop against the beat"), (7, "LAST CALL", "hook, two hits, run"), (8, "FINAL", "everyone lands")): s.section(b, n, d)
    return s


MIX = {
    "kick": dict(g=0), "boom": dict(g=-3), "bass": dict(g=0, sc=6, rel=.10, eq=((380, .9, -3.),)), "fiddle": dict(g=0, hp=170, eq=((480, .9, -1.5), (1500, .7, 2.), (2900, .9, -1.5)), lp=9500, plate=-16, room=-17, sc=1.5, degrit=(7, 1800)), "fid2": dict(g=0, hp=250, lp=8000, plate=-13, room=-16, sc=1.5, degrit=(8, 1800)),
    "banjo": dict(g=0, hp=170, eq=((420, 1., -2.),), lp=9000, room=-17, plate=-20, sc=1), "roll": dict(g=0, hp=330, lp=8500, room=-17, sc=1), "low": dict(g=0, hp=170, lp=5000, room=-17, sc=3),
    "axe": dict(g=0, hp=120, eq=((420, 1., -2.5),), room=-14, plate=-18), "axe2": dict(g=0, hp=250, room=-13, dly=-20), "clap": dict(g=0, hp=400, lp=9500, room=-14, plate=-16), "boots": dict(g=0, hp=75, room=-15), "feet": dict(g=0, hp=180, lp=9000, room=-17),
    "shaker": dict(g=0, hp=3200, lp=11000), "tamb": dict(g=0, hp=3000, lp=11000, room=-19), "log": dict(g=0, hp=150, room=-15), "cajon": dict(g=0, hp=110, room=-17, sc=2), "conga": dict(g=0, hp=150, room=-16, sc=1), "ohat": dict(g=0, hp=3500, lp=11000), "crash": dict(g=0, hp=600, lp=10000, plate=-14),
}
T = dict(boom=-12, bass=-1.0, fiddle=-3.5, fid2=-13, banjo=-9, roll=-17.5, low=-13, axe=-7.5, axe2=-16, clap=-11.5, boots=-9.5, feet=-16, shaker=-23, tamb=-23, log=-16.5, cajon=-17.5, conga=-18, ohat=-23, crash=-24)
