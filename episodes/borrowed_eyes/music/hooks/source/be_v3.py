"""V3 THE WRONG EYES. 128 BPM, G major, 16th swing 0.60. Eight bars are exactly 15.000 s: the file is a seamless loop.

A four-note doorbell of a tune, and somebody who repeats it with exactly one note wrong. Never the same one:
   step  0  1  2      5   | 8  9  10     13
         D5 G5 B5~~   A5  | D4 G4 Bb4~~  A4      call (marimba, music box)  |  copy (clarinet, hollow pulse)
The chord under each copy is the one in which the wrong note is right, so the mistake keeps dragging the harmony with it:
   1 G | Eb   (B -> Bb)     2 Em | E7  (G -> G#)     3 C | A7  (D -> C#)     4 Am | D7b5  (A -> Ab)
In bar 5 the two change places: the clarinet now has the innocent tune and the music box gets it wrong.
   5 G | G7#9 (A -> Bb)     6 C | Cm   (D -> Eb)     7 Am | D7#9 (G -> F)     8 both together, for once in unison, and the tune
finally comes home to G; then one wrong note.
"""
import numpy as np
import be_kit as B
import instruments as I
import kz2_inst as Z
import gw_inst as GW
from dsp import SR
from kz_song import Song
from parts import Human

BPM, SW, LOOP = 128, .60, True
STEP = [(0, .85), (1, .85), (2, 2.5), (5, 1.7)]
CALL = (74, 79, 83, 81)
COPY = [(74, 79, 82, 81), (74, 80, 83, 81), (73, 79, 83, 81), (74, 79, 83, 80), (74, 79, 83, 82), (75, 79, 83, 81), (74, 77, 83, 81), None]
WRONG = (2, 1, 0, 3, 3, 0, 1, 2)
#        two chords per bar: name, bass root, voicing
HARM = [(("G", 31, (59, 62, 67)), ("Eb", 39, (58, 63, 67))), (("Em7", 40, (59, 62, 67)), ("E7", 40, (56, 62, 64))),
        (("Cmaj7", 36, (59, 64, 67)), ("A7", 33, (57, 61, 67))), (("Am7", 33, (60, 64, 67)), ("D7b5", 38, (56, 62, 66))),
        (("G", 31, (59, 62, 67)), ("G7#9", 35, (59, 65, 70))), (("C", 36, (60, 64, 67)), ("Cm6", 36, (60, 63, 69))),
        (("Am7", 33, (60, 64, 67)), ("D7#9", 38, (60, 62, 66))), (("G", 31, (59, 62, 67)), ("D7", 38, (60, 62, 66)))]
KICK = dict(tune=49.0, start=215.0, p_tau=.026, hold=.05, decay=.16, click=.16, knock=.22, knock_hz=1250.0, drive=1.9, length=.44)
V = (.84, .80, 1.0, .88)


def build():
    s = Song("BORROWED_EYES_V3_THE_WRONG_EYES", "THE WRONG EYES", BPM, 15.0, swing=SW, key="G major")
    for b, (p, q) in enumerate(HARM):
        s.chord(b, 0, p[0])
        s.chord(b, 8, q[0])
    for b, n, d in ((0, "call", "tune and wrong copy from the first second"), (2, "lift", "claps, piano chords, bongos"), (4, "swap", "the two instruments change places"),
                    (6, "peak", "whistle on top"), (7, "unison", "both together; stop; one wrong note; loops to bar 1")):
        s.section(b, n, d)
    h = Human(37)
    out = lambda b, x: b == 7 and x >= 8

    def mallet(b, k, x, ln, m, v, sp=0):
        t, d = s.t(b, x) + h.ms(1.0), s.dur(b, x, ln)
        s.add("mar", Z.marimba(m, d, v, seed=b * 8 + k, bright=.7), t, pan=-.14 + sp)
        s.add("kal", GW.kalimba(m, d, v * .9), t + .002, pan=.22 + sp)
        s.add("box", B.box(m + 12, d, v), t + .003)
        s.note("call" if b < 4 or b == 7 else "copy", t, m, d, v)

    def reed(b, k, x, ln, m, v, prev=None, layer="copy"):
        t, d = s.t(b, x) + h.ms(1.4), s.dur(b, x, ln)
        s.add("clar", B.clar(m, d, v, idx=b * 8 + k), t, pan=.16)
        s.add("hollow", B.hollow(m, d, v, glide=prev if k == 2 else None, scoop=.8 if k != 2 else 0, seed=k), t, pan=-.05)
        s.note(layer, t, m, d, v)
        if k == 2:                                         # a real cat, in tune, hidden inside the longest note
            y = B.sing("low" if m < 74 else "five_4", m, d, 1.0, keep=.15, start=.12, scoop=1.0, att=.02, lead=False)[0]
            s.add("animal", y, t, pan=.05)

    for b, (p, q) in enumerate(HARM):
        lift, swap, peak = b >= 2, b >= 4, b >= 6
        # ------------------------------------------------ drums
        for x in (0, 4, 8, 12):
            if not out(b, x):
                t = s.t(b, x)
                s.add("kick", Z.kick_l(1.0 if x % 8 == 0 else .95, idx=b * 4 + x, frame=.36, **KICK), t)
                s.kicks.append(t)
        for x in (4, 12):
            if not out(b, x):
                t, v = s.t(b, x) + h.ms(1.0), (1.0 if lift else .8) * h.v(.95, 1.02)
                s.add("clap", I.clap(v, idx=b * 10 + x, synth=.4, real=1.0, tail=.09, tone=1150), t)
                s.add("clap", B.drum("clap_solo", .6 * v, b * 5 + x + 1, pitch=1), t + .008, pan=-.45)
                s.add("clap", B.drum("clap_solo", .6 * v, b * 5 + x + 2, pitch=-1), t + .013, pan=.45)
        for x in range(16):
            if out(b, x):
                continue
            s.add("shaker", I.shaker((.55, .34, .80, .62)[x % 4] * h.v(.88, 1.08), idx=b * 16 + x), s.t(b, x) + h.ms(1.8), pan=.35)
            if x % 4 == 2:
                s.add("ohat", B.drum("ohat", (.8 if lift else .6) * h.v(), idx=b * 4 + x // 4, length=.17, decay=.06, hp=5000), s.t(b, x), pan=-.1)
            if x % 4 == 3 or (lift and x % 8 == 1):
                s.add("hat", I.hat((.75 if x % 4 == 3 else .45) * h.v(.9, 1.06), idx=b * 16 + x, length=.045), s.t(b, x) + h.ms(1.2), pan=-.3)
        # ghost rims skip around the backbeat (garage shuffle), bongos talk, wood keeps a 3-3-2
        for x, v in ((3, .35), (7, .7), (9, .5), (11, .35), (15, .6)):
            if not out(b, x):
                s.add("rim", I.rim(v * h.v(), idx=b + x), s.t(b, x) + h.ms(1.5), pan=.25)
        for x, nm, v, pan in ((1, "bongo_hm", .4, .4), (3, "bongo_h", .75, .4), (6, "bongo_l", .7, .2), (7, "bongo_hm", .4, .4), (10, "bongo_h", .5, .4), (11, "bongo_l", .7, .2),
                              (13, "bongo_h", .7, .4), (14, "bongo_hm", .4, .4), (15, "bongo_l", .75, .2)):
            if not out(b, x) and not (b == 3 and x >= 12) and (lift or x in (3, 6, 11, 15)):
                s.add("bongo", B.drum(nm, v * h.v(.9, 1.05), idx=b * 9 + x, length=.26), s.t(b, x) + h.ms(1.8), pan=pan)
        for x, ps, v in ((0, 0, .7), (3, 0, .55), (6, 0, .7), (8, -3, .7), (11, -3, .55), (14, -3, .7)):
            if not out(b, x) and lift:
                s.add("wood", B.drum("woodblock", v * h.v(), idx=b + x, pitch=ps, length=.14, decay=.035, hp=350, lp=7000), s.t(b, x) + h.ms(1.2), pan=-.45)
        if lift and not out(b, 14):
            for x in (6, 14):
                s.add("tamb", I.tamb(.7 * h.v(), idx=b + x, length=.14), s.t(b, x), pan=.5)
        # ------------------------------------------------ bass: rubber, between the kicks and off the tune; it stretches into the next chord
        for o, (nm, r, _), nxt in ((0, p, q[1]), (8, q, HARM[(b + 1) % 8][0][1])):
            up = 12 if r < 38 else 7
            snap, pull = [(0, -3.0), (.06, 0), (1, 0)], lambda a, z: [(0, 0), (a, 0), (z, float(nxt - r)), (1, float(nxt - r))]
            cell = ((2, .95, 0, 1.0, snap, 1.0), (3, .6, up, .82, None, 1.2), (6, .9, 0, .95, None, .8), (7, .95, 0, .9, pull(.03, .085), 1.1)) if o == 0 else \
                   ((2, .95, 0, 1.0, snap, 1.0), (3, .6, up, .82, None, 1.2), (5, .5, up, .6, None, .9), (6, 1.9, 0, 1.0, pull(.07, .20), 1.1))
            for x, ln, iv, v, bend, wow in cell:
                if b == 7 and o + x > 3:
                    continue
                t, d = s.t(b, o + x) + h.ms(1.0), s.dur(b, o + x, ln)
                sub, mid = B.bass_elastic(r + iv, d, v, bend=bend, glide=r + iv if bend else None, wow=wow)
                s.add("sub", sub, t)
                s.add("bass", mid, t)
                s.note("bass", t, r + iv, d, v)
        # ------------------------------------------------ tune and copy
        bad = COPY[b]
        if b < 7:
            for k, (x, ln) in enumerate(STEP):
                if not swap:
                    mallet(b, k, x, ln, CALL[k], V[k])
                    reed(b, k, 8 + x, ln, bad[k] - 12, V[k], prev=bad[k - 1] - 12)
                else:
                    reed(b, k, x, ln, CALL[k] - 12, V[k], prev=CALL[k - 1] - 12, layer="call")
                    mallet(b, k, 8 + x, ln, bad[k], V[k])
                    if peak:
                        s.add("whistle", Z.flute(CALL[k] + 0, s.dur(b, x, ln) * .92, V[k], art="tongue", scoop=.5 if k == 2 else .15, vib=14 if k == 2 else None, seed=k), s.t(b, x), pan=.0)
            s.cue(s.t(b, 8 + STEP[WRONG[b]][0]), "WRONG NOTE", f"{'copy' if not swap else 'music box'}: note {WRONG[b] + 1} of 4", 2)
        # ------------------------------------------------ chords: piano pushes, organ stab behind
        for o, (nm, r, ch) in ((0, p), (8, q)):
            if b == 7 and o == 8:
                continue
            for x, ln, v in ((2, .8, .9), (3, .5, .5), (6, .9, 1.0)):
                if b == 7 and x > 3:
                    continue
                if lift or x != 3:
                    t = s.t(b, o + x)
                    if (b, o + x) == (1, 14):                             # the push must not make the right note sound wrong
                        ch = (57, 62, 64)
                    for j, m in enumerate(ch):
                        s.add("keys", B.piano(m, s.dur(b, o + x, ln), v * h.v(.94, 1.04) * .8, kind="grand"), t + .003 * j, pan=-.3 + .3 * j)
                    if lift:
                        s.add("stab", B.stab(ch, s.dur(b, o + x, ln), v, bright=.7, wide=14), t)
            s.note("chords", s.t(b, o), ch[0], s.bar / 2, .6)
    # ---------------------------------------------------- the swap
    s.add("crash", I.crash(.7, 0, length=1.0), s.t(4, 0))
    s.add("crash", I.crash(.5, 1, length=.8), s.t(2, 0))
    s.cue(s.t(4, 0), "SWAP", "the instruments change places", 3)
    for k, (x, v) in enumerate(((12.0, .5), (13, .5), (14, .7), (14.6, .6), (15, .85), (15.5, .7))):
        s.add("bongo", B.drum(("bongo_h", "bongo_l")[k % 2], v, idx=k, length=.2), s.t(3, x), pan=.3 - .1 * k)
    y = B.suck(B.box(95, .8, 1.0), s.dur(3, 13, 3))
    s.add("fx", y, s.t(4, 0) - len(y) / SR)
    # ---------------------------------------------------- bar 8: in unison at last, stop, one wrong note, loop
    home = CALL[:3] + (79,)
    for k, (x, ln) in enumerate(STEP):
        mallet(7, k, x, ln, home[k], V[k])
        reed(7, k, x, ln, home[k] - 12, V[k], prev=home[k - 1] - 12, layer="call")
        s.add("whistle", Z.flute(home[k], s.dur(7, x, ln) * .92, V[k], art="tongue", scoop=.15, seed=k), s.t(7, x))
    t = s.t(7, 8)
    s.add("kick", Z.kick_l(1.0, idx=77, frame=.36, **KICK), t)
    s.kicks.append(t)
    s.add("clap", I.clap(.9, idx=77, synth=.4, real=1.0, tail=.09), t)
    s.cue(t, "STOP", "everything stops but the wrong note", 3)
    sub, mid = B.bass_elastic(38, .30, 1.0, bend=[(0, 0), (.12, 0), (.28, -7), (1, -7)], glide=38, wow=1.0)
    s.add("sub", sub, t)
    s.add("bass", mid, t)
    s.note("bass", t, 38, .30, 1.0)
    s.add("stab", B.stab((60, 62, 66), .14, 1.0, bright=.8, wide=14), t)
    for m, v in ((82, 1.0),):
        s.add("box", B.box(m, .9, v), t)
        s.add("mar", Z.marimba(m, .5, .9, seed=70, bright=.5), t, pan=-.14)
        s.add("clar", B.clar(m - 12, .55, .9, idx=5), t, pan=.16)
        s.add("hollow", B.hollow(m - 12, .55, .9, glide=71), t)
        y = B.sing("low", m - 12, .62, 1.0, keep=.3, start=.05, scoop=1.2, fall=3.0, fall_t=.25, att=.02, lead=False)[0]
        s.add("animal", y * 1.2, t, pan=.05)
        s.note("copy", t, m - 12, .55, 1.0)
    # two knocks, like a blink; the silence after them is the loop point
    for x, nm, v in ((11, "bongo_h", .8), (12, "bongo_h", .8)):
        s.add("bongo", B.drum(nm, v, idx=4, length=.2), s.t(7, x), pan=.3)
        s.add("wood", B.drum("woodblock", .8, idx=2, pitch=-3, length=.14, decay=.035, hp=350, lp=7000), s.t(7, x), pan=-.2)
    s.cue(s.t(7, 11), "BLINK", "two knocks", 1)
    B.level(s, crest={"kick": 15, "clap": 15, "sub": 9, "bass": 11, "mar": 14, "box": 13, "keys": 13, "animal": 11})
    return s


MIX = {
    "kick": dict(g=2.3, hp=30, eq=((58, 1.0, 1.0), (330, 1.1, -3.0), (3500, 1.0, 1.0))),
    "sub": dict(g=1.2, sc=7.0, rel=.065, hp=30, lp=170),
    "bass": dict(g=-2.8, sc=4.0, rel=.07, hp=90, eq=((800, 1.0, 1.5), (260, 1.0, -2.0)), chorus=.12),
    "mar": dict(g=-4.0, room=-15, plate=-19, hp=240, eq=((2800, .9, 1.5),)),
    "kal": dict(g=-10.0, plate=-16, hp=300, lp=9000),
    "box": dict(g=-8.0, plate=-13, dly=-19, hp=500, lp=9500),
    "clar": dict(g=-5.0, room=-15, plate=-18, hp=180, lp=8000, eq=((1600, .9, 1.5),)),
    "hollow": dict(g=-6.0, plate=-18, hp=180, lp=6500, chorus=.25),
    "animal": dict(g=-10.0, plate=-13, dly=-20, hp=350, lp=6500, tape=1.5),
    "whistle": dict(g=-6.5, plate=-13, dly=-20, hp=450, lp=9000),
    "keys": dict(g=-9.0, room=-16, plate=-20, hp=170, lp=8500, sc=3.0, rel=.08),
    "stab": dict(g=-13.0, plate=-16, hp=220, lp=6000, sc=4.0, rel=.10),
    "clap": dict(g=-5.5, room=-15, plate=-18, hp=230),
    "shaker": dict(g=-13.0, hp=3000, lp=11500),
    "hat": dict(g=-15.0, hp=6500, lp=12000),
    "ohat": dict(g=-13.5, hp=5000, lp=12000),
    "rim": dict(g=-12.5, room=-14, hp=500, lp=8000),
    "bongo": dict(g=-7.5, room=-16, hp=130),
    "wood": dict(g=-11.5, room=-15, hp=350),
    "tamb": dict(g=-15.5, hp=3500, lp=11500),
    "crash": dict(g=-15.5, hall=-18, lp=10500),
    "fx": dict(g=-13.0, plate=-14, hp=500),
}
DELAY = .75 * 60 / BPM
