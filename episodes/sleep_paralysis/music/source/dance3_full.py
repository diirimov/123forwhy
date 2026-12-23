"""3:33 AM, the full track. 132 BPM, F# minor with its stubborn E#, garage swing .58, 33 bars = 60.000 s, loops without a seam.

Grown from the approved 20 s preview (dance3.py): same music box line, same three clock strikes, same walking bass, organ and clockwork.
 bar   time    section    what is new
  1-4   0.00   hook       the preview's opening: everything from sample 0
  5-8   7.27   skip       2-step kick, organ answers; hook high; everybody in threes, three strikes
  9-12 14.55   drop 1     four-floor, organ and stabs on the offbeats, sparkle answers, tambourine
 13-16 21.82   voices     second theme over D-E-F#m-C#7 (the box climbs, the clock answers), rolling bass, darbuka
 17-20 29.09   weight     dotted stomping bass and toms under the hook
 21    36.36   the face   one bar on C#7: hit, strikes, snare roll
 22-26 38.18   science    16th ostinato, tight hats, rim clave; last bar climbs
 27-30 47.27   payoff     the hook in thirds, octave, saw countermelody, double-time bass, every drum
 31-33 54.55   3:33       deceptive turn to D, the hook again, the box runs downstairs into bar 1
"""
import numpy as np
import av_kit as A
import dk_kit as D
import gw_inst as GW
import instruments as I
import sp_kit as P
from dance3 import BPM, ST, CELL as CELL0, ROOT as ROOT0, CHD as CHD0, THIRD as THIRD0, MIX as MIX0, DELAY
from kz_song import Song
from parts import Human

L4 = ["F#m", "D", "Bm", "C#7"]
PLAN = L4 * 3 + ["D", "E", "F#m", "C#7"] + L4 + ["C#7"] + L4 + ["C#7"] + L4 + ["D", "Bm", "C#7"]
assert len(PLAN) == 33
SEC = ["hook"] * 4 + ["skip"] * 4 + ["drop"] * 4 + ["voices"] * 4 + ["weight"] * 4 + ["face"] + ["science"] * 5 + ["payoff"] * 4 + ["night"] * 3
CELL, ROOT, CHD, THIRD = dict(CELL0), dict(ROOT0, E=40), dict(CHD0, E=(59, 64, 68)), dict(THIRD0, E=4)
B_TH = {12: ((0, 3, 81), (3, 3, 85), (6, 3, 86)), 13: ((0, 3, 83), (3, 3, 86), (6, 3, 88)), 14: ((0, 3, 85), (3, 3, 88), (6, 3, 90)),
        15: ((0, 2, 89), (2, 1, 85), (3, 2, 83), (5, 1, 80), (6, 2, 83), (8, 2, 77), (10, 1, 80), (11, 1, 83), (12, 2, 85), (14, 2, 89))}
CTR = {"F#m": ((0, 6, 73), (6, 4, 76), (10, 5, 73)), "D": ((0, 6, 74), (6, 4, 73), (10, 5, 69)), "Bm": ((0, 6, 71), (6, 4, 74), (10, 5, 78)), "C#7": ((0, 6, 77), (6, 4, 75), (10, 5, 73))}
VEL = (1, .87, .92, .84, .94, 1)


def below(m, c):
    pc = {q % 12 for q in CHD[c]}
    return next(q for q in range(m - 3, m - 13, -1) if q % 12 in pc)


def build():
    s = Song("SLEEP_PARALYSIS_333AM_FINAL", "3:33 AM", BPM, 60.0, swing=.58, key="F# minor (E#)")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, c)
    for b in range(33):
        if b == 0 or SEC[b] != SEC[b - 1]:
            s.section(b, SEC[b], SEC[b])
    h = Human(333)
    box = lambda b, x, l, m, v, seed=0, tr="lead": (s.add(tr, D.box(m, s.dur(b, x, l), v, seed=seed), s.t(b, x)), s.note("lead", s.t(b, x), m, s.dur(b, x, l), v))
    for b, c in enumerate(PLAN):
        S, k4 = SEC[b], b % 4
        three, two, pay = b == 7, b == 4, S in ("payoff", "night")
        big = pay or S == "drop"
        late = b in (25,)                                                   # the climb before the payoff
        # ------------------------------------------------------------------ kick and backbeat
        ks = {4: (0, 6, 10), 7: (0, 3, 6, 10, 14), 20: (0, 4, 8, 10, 12, 14), 25: (0, 4, 8, 10, 12, 13, 14)}.get(b, (0, 4, 8, 12))
        if b in (1, 5, 9, 13, 17, 22, 27, 30):
            ks += (15,)
        if b in (11, 18, 29):
            ks += (7,)
        for x in ks:
            v = 1.0 if x in (0, 4, 8, 12) or b in (4, 7) else .8
            s.add("kick", D.kick(v, decay=.15 if v == 1 else .1, tune=48), s.t(b, x)); s.kicks.append(s.t(b, x))
        for x in ((0, 3, 6, 12) if three else (4, 12)):
            A.claps(s, s.t(b, x), h.v(.96, 1.02), b * 5 + x)
            s.add("rim", I.rim(h.v(), idx=b + x), s.t(b, x), pan=.15)
            if S in ("weight", "face") or pay:
                s.add("snare", I.snare_layer(.95 * h.v(), idx=b + x, length=.16), s.t(b, x))
        # ------------------------------------------------------------------ the sixteen steps
        for x in range(16):
            t = s.t(b, x)
            if three and 7 <= x < 10:
                continue
            if x % 4 == 2 and not three:
                s.add("ohat", I.ohat(h.v(.92, 1.02), idx=b + x, length=(.17 if not two else .09) if S != "science" else .11), t, pan=-.1)
                s.add("offbeat", I.hat(.9, idx=x, length=.05), t)
                if b >= 8:
                    s.add("offbeat", I.tamb(h.v(.85, 1), idx=b + x, length=.12), t, pan=.35)
            else:
                s.add("hat", I.hat((.5, .42, .5, .7)[x % 4] * h.v(.9, 1.06) * (1.25 if S == "science" else 1), idx=b * 16 + x, length=.035), t + h.ms(.7), pan=.2)
            if not three and x in ((7, 9, 15) if b % 2 == 0 else (6, 9, 11)):
                s.add("ghost", I.snare_layer((.6, .5, .75)[x % 3] * h.v(), idx=b + x, length=.07), t + h.ms(1.2), pan=-.12)
            if x % 2 == 0:
                s.add("tick", P.tick((1, .75)[x % 4 == 2] * h.v(), idx=x, hi=x % 4 == 0), t, pan=(-.55, .55)[x % 4 == 2])
            wood = {"science": (0, 3, 6, 10, 12), "voices": (3, 6, 11, 14)}.get(S, (3, 7, 11, 13) if b % 2 == 0 else (3, 5, 11, 15))   # science: a 3-2 clave
            if x in wood:
                s.add("wood", A.woodblock(h.v(.8, 1), idx=2, pitch=(3, -2, 5, 0)[(x // 2 + b) % 4]), t + h.ms(1), pan=(.45, -.45)[x % 4 == 3])
            if (b in (5, 6) or big or S == "science") and x in (2, 5, 7, 10, 13, 15):
                s.add("bongo", GW.perc("bongo_h" if x % 2 else "bongo_l", (.75, .95)[x % 4 == 2] * h.v(), idx=b + x, length=.18, decay=.07), t + h.ms(1.5), pan=.35)
            if x % 4 == 2 or big or S in ("weight", "face"):
                s.add("shaker", I.shaker((.4, .5, 1, .6)[x % 4] * h.v(), idx=b * 16 + x), t + h.ms(1.3), pan=-.4)
            if (S == "voices" or pay) and x in (0, 3, 6, 7, 10, 11, 13, 15):
                k = "dum" if x in (0, 6) else ("tek" if x in (3, 10, 13) else "ka")
                s.add("darb", D.dk(k, {"dum": .8, "tek": .95, "ka": .5}[k] * h.v(), idx=b * 5 + x), t + h.ms(1.3), pan=(-.4, -.1)[k == "dum"])
            if S in ("weight", "face") and x in (3, 6, 9, 12, 14):
                i = (3, 6, 9, 12, 14).index(x)
                s.add("tom", D.dk("tom", (.85, 1, .85, .95, 1)[i] * h.v(), idx=x, tune=(2, -1, 0, -3, -5)[i]), t + h.ms(1.0), pan=(-.4, .4, -.2, .2, 0)[i])
            if pay and x in (0, 3, 6, 10, 12):
                s.add("agogo", GW.perc("agogo_hi" if x in (0, 6, 12) else "agogo_lo", .8 * h.v(), idx=x, pitch=1, length=.18, decay=.05), t, pan=-.5)
        # ------------------------------------------------------------------ fills: every phrase ends its own way
        if b in (11, 25):                                                   # a roll that tightens
            for i, x in enumerate((12, 13, 14, 14.5, 15, 15.5) if b == 11 else (8, 9, 10, 11, 12, 13, 14, 14.5, 15, 15.5)):
                s.add("roll", I.snare_layer(.5 + .05 * i, idx=i, length=.07), s.t(b, x), pan=-.15)
        if b in (15, 29):                                                   # bongos in triplets, downstairs
            for i in range(6):
                s.add("bongo", GW.perc("bongo_h" if i % 2 else "bongo_l", .9, idx=i, pitch=2 - i, length=.18, decay=.07), s.t(b, 12 + i * 2 / 3), pan=.5 - .2 * i)
        if b in (19, 20, 32):
            for i, x in enumerate((11, 12, 13, 14, 15)):
                s.add("tom", D.dk("tom", .8 + .05 * i, idx=i, tune=4 - 2 * i), s.t(b, x), pan=-.5 + .25 * i)
        # ------------------------------------------------------------------ bass
        r, q = ROOT[c], THIRD[c]
        nx = ROOT[PLAN[(b + 1) % 33]]
        ap = nx + 1 if nx < r else nx - 1
        if two:
            ln = ((0, 1.6, 0, 1, None), (3, .8, 12, .85, None), (5, .8, 10, .8, None), (6, 1.4, 7, 1, 10), (9, .8, 0, .85, None), (10, 1.4, 0, 1, None), (13, .8, 7, .85, None), (14, 1, 12, .95, 7), (15, .8, 10, .85, None))
        elif three:
            ln = ((0, 2, 0, 1, None), (3, 2, 12, 1, None), (6, 1.6, 7, 1, None), (10, 1.2, 0, 1, None), (13, .8, 12, .85, None), (14, 1, 7, .95, 12), (15, .8, ap - r, .9, None))
        elif S == "voices":                                                 # rolls: three sixteenths after every kick
            ln = tuple((x, .75 if x % 4 != 2 else .95, (0, 0, 12, 0, 0, 7, 0, 12, 0, 0, 10 if c != "D" else 9, 7)[i], (.8, 1, .86)[x % 4 - 1], None) for i, x in enumerate(y for y in range(16) if y % 4))
            ln = ln[:-1] + ((15, .8, ap - r, .9, None),)
        elif S == "weight" or S == "face":                                  # dotted: it steps on him
            ln = ((0, 1.6, 0, 1, None), (2, .8, 0, .8, None), (3, 1.5, 12, .95, None), (6, 1.5, 0, 1, None), (8, .7, 0, .75, None), (9, 1.5, 12, .95, None), (12, 1.2, 7, 1, 12), (14, .9, 0, 1, None), (15, .8, ap - r, .9, None))
        else:
            ln = ((1.98, 1.1, 0, 1, None), (3, .8, 12, .85, None), (6, 1.2, 0, 1, None), (7, .8, q, .82, None), (9, .8, 7, .85, None), (10, 1.2, 12, 1, 7), (11, .8, 7, .82, None), (14, 1.1, 0, 1, None), (15, .8, ap - r, .9, None))
            if big or b % 2:
                ln = ((0, .7, 0, .7, None),) + ln + ((13, .7, 12, .8, None),)
            if pay:
                ln += ((5, .7, 12, .8, None),)
        for x, l, iv, v, g in ln:
            t, d = s.t(b, x) + h.ms(.5), s.dur(b, x, l) * .82                # shorter notes: the air between them is the bounce
            s.add("bass", D.garage_punch(r + iv, d, v, r + g if g is not None else None), t); s.note("bass", t, r + iv, d, v)
            s.add("bite", D.rubber(r + iv, d, v, growl=.5 if b < 4 else (.95 if pay else .7)), t)
        # ------------------------------------------------------------------ the music box
        strikes = (10, 12, 14)
        if S == "voices":
            for i, (x, l, m) in enumerate(B_TH[b]):
                v = h.v(.93, 1.0)
                box(b, x, l, m, v, seed=b * 9 + i); s.add("dbl", D.hypno(m - 12, s.dur(b, x, l), v, seed=i, bright=.8), s.t(b, x))
                if b < 15:                                                  # the box still turns underneath, inside the long notes
                    s.add("sparkle", D.box((CHD[c][i % 3]) + 24, .12, .9, seed=i + 70), s.t(b, x + 2), pan=(-.6, .6)[i % 2])
            strikes = strikes if b < 15 else ()
        elif b == 32:                                                       # downstairs, three strikes, and it is bar 1 again
            for i, (x, m) in enumerate(((0, 89), (1, 85), (2, 83), (3, 80), (4, 83), (5, 80), (6, 77), (7, 73))):
                box(b, x, 1, m, .97, seed=i); s.add("dbl", D.hypno(m - 12, .1, .9, seed=i), s.t(b, x)); s.add("harm", D.box(below(m, c), .1, .8, seed=i + 40), s.t(b, x))
            for i, x in enumerate((13, 15)):
                box(b, x, 1, (80, 83)[i], .9, seed=i)
        elif three:
            for x, ms in ((0, (77, 85)), (3, (80, 87)), (6, (83, 89))):
                for m in ms:
                    s.add("lead", D.box(m, .25, .95, seed=m), s.t(b, x))
                s.note("lead", s.t(b, x), ms[1], .25, 1); s.add("dbl", D.hypno(ms[0], .2, 1, seed=x), s.t(b, x)); s.add("org", D.org(CHD["C#7"], .16, 1), s.t(b, x)); s.add("crash", I.crash(.35, x, length=.4), s.t(b, x))
        elif b == 25:                                                       # the climb: the head of the hook, three times, higher
            for i, (x, m) in enumerate(((0, 77), (2, 73), (3, 77), (4, 80), (6, 77), (7, 80), (8, 83), (10, 80), (11, 83), (12, 85), (13, 87), (14, 89), (15, 91))):
                box(b, x, 1, m, .85 + .01 * i, seed=i); s.add("dbl", D.hypno(m - 12, .1, .9, seed=i, bright=.6 + .05 * i), s.t(b, x))
            strikes = ()
        else:
            n = 3 if two else 6
            for k, ((x, l), m) in list(enumerate(zip(ST, CELL[c])))[:n]:
                t, d, v = s.t(b, x) + h.ms(.8), s.dur(b, x, l), VEL[k] * h.v(.97, 1.02)
                s.add("lead", D.box(m, d, v, seed=b * 7 + k), t); s.note("lead", t, m, d, v)
                s.add("dbl", D.hypno(m - 12, d, v * (.8 if b < 6 else 1), seed=k, bright=.7 + .35 * big), t)
                if big:
                    s.add("sparkle", D.box(m + 12 if m < 86 else m, d * .5, v, seed=k + 50), s.t(b, x + 1), pan=(-.6, .6)[k % 2])
                if pay:
                    s.add("harm", D.box(below(m, c), d, v, seed=k + 40), t); s.add("harm", D.hypno(below(m, c), d, v * .8, seed=k + 41), t)
            if b in (3, 19, 24):                                            # the box jams, a different way each time
                strikes = ()
                pat = {3: ((10, 85), (11 + 1 / 3, 83), (12 + 2 / 3, 80), (14, 77), (14.5, 77), (15, 77), (15.5, 77)), 19: ((10, 83), (11, 83), (12, 80), (13, 80), (14, 77), (15, 77)),
                       24: ((10, 77), (10 + 2 / 3, 80), (11 + 1 / 3, 83), (12, 85), (12 + 2 / 3, 83), (13 + 1 / 3, 85), (14, 87), (15, 89))}[b]
                for i, (x, m) in enumerate(pat):
                    box(b, x, .9, m, .84 + .02 * i, seed=i)
        for i, x in enumerate(strikes):
            s.add("clock", D.chime(85, (.9, .85, 1)[i]), s.t(b, x), pan=(-.4, 0, .4)[i]); s.note("lead", s.t(b, x), 85, .1, .9); s.cue(s.t(b, x), "STRIKE", str(i + 1), 2)
            if pay:
                s.add("clock", D.chime(97, .45), s.t(b, x), pan=(.4, 0, -.4)[i])
        if b == 30:                                                         # 3:32 turns to 3:33 on beat 3 of this bar
            s.add("clock", D.chime(73, 1), s.t(b, 8)); s.add("tick", P.tick(1, idx=1), s.t(b, 8)); s.cue(s.t(b, 8), "CLOCK", "3:33", 3)
        # ------------------------------------------------------------------ science: sixteen notes that never stop
        if S == "science" and b < 25:
            lad = [CHD[c][0] + 12, CHD[c][1] + 12, CHD[c][2] + 12, CHD[c][0] + 24]
            for x in range(16):
                s.add("osti", D.hypno(lad[(0, 2, 1, 3, 2, 1, 0, 2, 3, 1, 2, 0, 3, 2, 1, 2)[x]], .1, (1, .6, .8, .65)[x % 4] * h.v(), seed=x, bright=.45 + .1 * (b - 21)), s.t(b, x) + h.ms(1), pan=(-.45, .45)[x % 2])
        # ------------------------------------------------------------------ organ, stabs, saw
        if two:
            for x, l, ms in ((5, 1, (66, 69, 73)), (8, 2, (66, 69, 74)), (11, 1, (65, 68, 73)), (12, 1.5, (66, 69, 73))):
                s.add("org", D.org(ms, s.dur(b, x, l) * .8, .95, seed=x), s.t(b, x))
        elif not three:
            for x in ((2, 6, 7, 10, 14) if b % 2 == 0 else (2, 6, 10, 11, 14)) if S != "weight" else (3, 6, 9, 12, 14):
                s.add("org", D.org(CHD[c], .09, (.8, 1)[x % 4 == 2] * h.v(), seed=x), s.t(b, x))
        if big or S == "face" or late:
            for x in (2, 6, 10, 14):
                s.add("stab", D.stab(tuple(m + 12 for m in CHD[c]), .1, .9, 1.0 + .3 * pay, seed=x), s.t(b, x))
        if pay and b != 32:
            p = None
            for x, l, m in CTR[c]:
                s.add("saw", D.sawlead(m, s.dur(b, x, l) * .92, h.v(.95, 1), p, seed=x), s.t(b, x)); s.note("counter", s.t(b, x), m, s.dur(b, x, l), 1); p = m
    # ---------------------------------------------------------------------- section turns
    for b, L in ((7, 2), (19, 4), (25, 8)):
        s.add("rise", D.rise(s.dur(b, 16 - L, L), 1.0, b), s.t(b, 16 - L))
    s.add("rise", D.rise(s.dur(20, 8, 8), .7, 2), s.t(20, 8))
    for b in (0, 4, 8, 12, 16, 20, 21, 26, 30):
        s.add("crash", I.crash(.8 if b != 20 else 1, b, length=1.0), s.t(b, 0)); s.add("boom", I.sub_boom(.8 if b not in (20, 26) else 1, decay=.2 if b not in (20, 26) else .3, length=.6), s.t(b, 0))
    s.add("stab", D.stab((61, 65, 68, 71), .35, 1.3, 1.3, seed=1), s.t(20, 0))   # its face
    s.stop_marks, s.final_t = [], s.length
    for b, n in ((8, "DROP 1"), (20, "THE FACE"), (26, "PAYOFF"), (30, "NEXT NIGHT")):
        s.cue(s.t(b, 0), "ACCENT", n, 3)
    A.level(s, crest={"kick": 16, "bass": 11.5, "bite": 11, "clap": 14, "rim": 14, "snare": 13, "ghost": 13, "roll": 12, "offbeat": 14, "tick": 14, "wood": 14, "bongo": 14, "darb": 14, "tom": 14, "agogo": 13, "lead": 13, "clock": 13, "org": 12})
    return s


MIX = dict(MIX0)
MIX.update({
    "kick": dict(g=2.9, hp=32, eq=((55, 1, 1.0), (320, 1.2, -3))),
    "bass": dict(g=2.0, sc=7.0, rel=.065, eq=((44, .9, -2.0), (105, .9, 1.5), (240, 1, -1.0), (800, .9, 3.5)), lp=5000), "bite": dict(g=-1.0, sc=6, rel=.065, hp=170, lp=5200),
    "lead": dict(g=2.2, room=-17, plate=-15, dly=-20, hp=350, lp=12000, eq=((2700, .9, 1.5),)), "dbl": dict(g=-5.5, room=-16, plate=-19, hp=250), "harm": dict(g=-5.5, plate=-15, hp=350),
    "osti": dict(g=-7.5, plate=-17, dly=-20, hp=350), "saw": dict(g=-8.5, plate=-15, dly=-20, hp=280, lp=8500, sc=4),
    "offbeat": dict(g=-6, room=-17, hp=2500, lp=11000), "snare": dict(g=-8, room=-15, hp=170, lp=9000), "roll": dict(g=-7, room=-15, hp=220, lp=9000),
    "darb": dict(g=-7, room=-14, hp=90), "tom": dict(g=-6, room=-14, hp=60), "agogo": dict(g=-9, room=-13, hp=500, lp=8000), "rise": dict(g=-13, plate=-14, hp=500),
})
# the level of the whole band, bar by bar (dB): it leans back before the payoff, then steps forward; bar 33 hands over to bar 1
RIDE = ((0, 0), (4, -.3), (8, .2), (12, -.4), (16, -.2), (19, -.2), (20, .3), (21, -1.0), (24.9, -1.2), (25.9, -.4), (26, 1.7), (29.9, 1.7), (30, 1.3), (32, 1.2), (33, 0))
