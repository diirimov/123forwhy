"""A - THE SNEEZE. Absurd disco. 134 BPM, D minor (harmonic, with an E flat that does not belong).
THE TUNE is a sneeze, and it is the whole song:   ah . . ah . . | CHOO . . oo . . oo . oo     two short breaths on the same A, then the clarinet jumps and tumbles down the scale.
Every sneeze is bigger than the last: a sixth (F), a seventh (G), a ninth (B flat). The fourth time it takes its two breaths, the whole band ducks ... and out comes a tiny one: the first sneeze again, played three times as fast.
    A . . A . . | F . . E . . D . C#  | A . . A . . | G . . F . . E . D  | A . . A . . | Bb . . A . . G . F  | G . . G . . | (nothing) F E D C# . D
All of it moves in threes over a kick in four. The narrator speaks over the first two; the third one, the big one, falls on the bar after the line."""
from corona import *
BPM, SW, UP, LUFS, CEIL, LOOP = 134, .53, 1.5, -12.5, -2.4, False
NAME = "CORONAVIRUS_2_0_A"; LENGTH = 15.; IBARS = 2; FINAL = (7, 8)
AH = " | 10 1.1 A4 .8 q | 13 1.3 A4 .92 q"
S1 = "0 2.9 F5 1. s6 S v | 3 2.9 E5 .95 | 6 1.9 D5 .92 | 8 1.5 C#5 .95 f1"; S2 = "0 2.9 G5 1. s7 S v | 3 2.9 F5 .95 | 6 1.9 E5 .92 | 8 1.5 D5 .95 f1"
S3 = "0 2.9 Bb5 1. s9 S v | 3 2.9 A5 .97 | 6 1.9 G5 .93 | 8 1.5 F5 .95 f1 | 10 1.1 G4 .8 q | 13 1.3 G4 .95 q"; S4 = "3 .9 F5 1. n | 4 .9 E5 .88 | 5 .9 D5 .9 | 6 1.8 C#5 1. | 8 1.5 D5 1."
LEAD = {-1: "10 1.1 A4 .85 q | 13 1.3 A4 .95 q", 0: S1 + AH, 1: S2 + AH, 2: S3, 3: S4 + AH, 4: S1 + AH, 5: S2 + AH, 6: S3, 7: S4.replace("8 1.5 D5 1.", "8 4.5 D5 1. v")}
CH = {"Dm": "F3 A3 D4", "A7": "G3 A3 C#4", "Gm6": "G3 Bb3 E4", "Bb": "F3 Bb3 D4", "Gm": "G3 Bb3 D4", "Eb7": "G3 C#4 Eb4", "A7h": "G3 C#4 E4"}
PLAN = {0: [(0, "Dm"), (8, "A7")], 1: [(0, "Gm6"), (8, "Dm")], 2: [(0, "Bb"), (8, "Gm")], 3: [(0, "Eb7"), (6, "A7h"), (8, "Dm")]}
for b in range(4): PLAN[b + 4] = PLAN[b]
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]; chord = lambda b, st: [nn(x) for x in CH[at(b, st)].split()]
BASS = {0: "0 1.7 D2 1. | 2 .9 D3 .95 | 3 .9 D2 .92 | 4 1.7 A2 .95 | 6 .9 D3 .95 | 7 .9 D2 .92 | 8 1.7 A1 1. | 10 .9 A2 .95 | 11 .9 A1 .92 | 12 1.7 C#2 .95 | 14 .9 A2 .95 | 15 .9 A1 .92",
        1: "0 1.7 G1 1. | 2 .9 G2 .95 | 3 .9 G1 .92 | 4 1.7 Bb1 .95 | 6 .9 G2 .95 | 7 .9 C#2 .92 | 8 1.5 D2 1.",
        2: "0 1.7 Bb1 1. | 2 .9 Bb2 .95 | 3 .9 Bb1 .92 | 4 1.7 D2 .95 | 6 .9 Bb2 .95 | 7 .9 A1 .92 | 8 1.7 G1 1. | 10 .9 G2 .95 | 11 .9 G1 .92 | 12 1.7 Bb1 .95 | 14 .9 C2 .95 | 15 .9 D2 .95",
        3: "0 1.1 Eb2 1. | 6 1.6 A1 1. | 8 1.7 D2 1. | 10 .9 D3 .95 | 11 .9 D2 .92 | 12 1.7 F2 .95 | 14 .9 E2 .95 | 15 .9 C#2 .95",
        7: "0 1.1 Eb2 1. | 6 1.6 A1 1. | 8 6. D2 1."}
BASS[4] = BASS[0]; BASS[5] = BASS[1].replace("8 1.5 D2 1.", "8 1.7 D2 1. | 14 .9 C3 .95 | 15 .9 A1 .95"); BASS[6] = BASS[2]
STOP = {1: (9, 16), 3: (1, 6), 7: (1, 6)}
free = lambda b, st: not (b in STOP and STOP[b][0] <= st < STOP[b][1]) and not (b == 7 and st > 8)
cut = lambda b, p: "".join(c if free(b, i) else "." for i, c in enumerate(p.replace(" ", "")))


def rhythm(D):
    KK = dict(f1=48.5, f0=225, tp=.021, hold=.055, dec=.095, length=.34, g=1.8, click=.38, real=.4)
    thump(D, -1, [12], .8, **KK)
    for b in range(8):
        full = b >= 2; thump(D, b, [s for s in (0, 4, 8, 12) if free(b, s)], 1., **KK)
        if full: smack(D, b, [s for s in (4, 12) if free(b, s)], 1., .75, 1., crowd=.7, synth=.45); hits(D, b, cut(b, "..3. .2.3 ..3. .2.4"), "sn_g", "ghosts", 1., .05)
        else: [D.add("snap", drum("snap", .95) * 10, D.t(b, s) + abs(D.hum(.003)), 1., p) for s in (4, 12) if free(b, s) for p in (-.4, .4)]
        hats(D, b, cut(b, "..9. ..9. ..9. ..9."), "hh_o", "ohat", .15, .15, 1. if full else .7)
        hats(D, b, cut(b, "7354 7354 7354 7355" if full else "6.4. 6.4. 6.4. 6.4."), "hh_c", "hat", -.25)
        if full: hits(D, b, cut(b, "4.84 4.84 4.84 4.85"), "tamb", "tamb", 1., .4)
        # wooden blocks count the threes of the tune against the four of the floor
        hits(D, b, cut(b, "8..6 ..7. 8..." + ".."), "wood", "wood", 1., -.45, pitch=-2)
        if b in (4, 5, 6): hits(D, b, cut(b, "..5. .7.5 ..5. .7.8"), "bongo_h", "bongo", 1., .5); hits(D, b, cut(b, "7... 6... 7... 6..."), "bongo_l", "bongo", .8, .5)
    for i, (st, n, q) in enumerate(((14, "tom_h", 1), (15, "tom_l", -2))): D.add("tom", drum(n, .85 + .1 * i, pitch=q) * 10, D.t(5, st), .9, (-.35, .35)[i])
    for b, v in ((2, 1.), (4, .7), (6, .9)): D.add("crash", drum("crash", v) * 10, D.t(b), 1., .1); D.add("boom", drum("gran", .8, idx=5) * 10, D.t(b), v)
    # the droplets: a dry spray after every sneeze
    for b in (0, 1, 2, 4, 5, 6): [D.add("spray", drum("cab", .9 - .07 * i, length=.05) * 10, D.t(b, .5) + .032 * i, 1. - .1 * i, (-.7, .5, -.2, .8, 0., -.9)[i]) for i in range(6)]
    # the air going in
    D.add("rise", swell(.62, 3, 900, 6500, 2.2), D.t(2) - .625); D.add("rise", swell(.62, 4, 900, 6500, 2.2), D.t(3) - .625, .8); D.add("rise", swell(.62, 5, 900, 6500, 2.2), D.t(6) - .625, .7); D.add("rise", swell(.62, 6, 900, 6500, 2.2), D.t(7) - .625, .8)
    smack(D, 7, [8], 1.05, .8, 1.); D.add("crash", drum("crash", .9) * 10, D.t(7, 8), .9, -.1)
    L = basslines(D, BASS, .9); subline(D, L, bal=.55, g=1.45, dec=.7, punch_=9, harm=.22)
    for i, (t, d, m, to, v) in enumerate(L): D.add("bass", bass_note(dict(jbass=.8, pick=.55), m, d, v, i, sub=0., bright=1.15, pop=.4 if m >= 45 else 0.), t)
    return D


def tune(D):
    sg = lines(D, LEAD); one = [z for z in sg if z[0] < D.t(3, 9)]; two = [z for z in sg if z[0] >= D.t(3, 9)]
    lay(D, "clar", blow(sg, "clar", bite="clar_st", bg=.55, vib=.26, wake=.12), 1., 0., -.012)
    lay(D, "clar", blow(sg, "clar", idx=1, bite="clar_st", bg=.4, vib=.2, wake=.16, zone=3.3, rate=4.8), .42, .3, .004)          # a second player at the next desk
    dn = lambda L: [(t, d, m - 12, v, f) for t, d, m, v, f in L]
    lay(D, "reed8", blow(dn(two), "sax", vib=.2, scoop=.8), 1., -.25, -.004); lay(D, "reed8", blow(dn(two), "harm", vib=.08, scoop=.4), .55, .3)
    lay(D, "reed8", blow(dn([z for z in one if z[0] >= D.t(2)]), "harm", vib=.08, scoop=.4), .5, .3)
    # the breaths are picked up by everybody: plucked strings and a bassoon hold theirs too
    for b in range(-1, 7):
        for st, v in ((10, .85), (13, 1.)):
            m = nn("G4") if b in (2, 6) else nn("A4"); D.add("pizz", pizz(m, .2, v, D.k("pz"), solo=.4), D.t(b, st) - .004); D.add("bsn", ST(play("bsn_st", m - 24, .14, v, D.k("bs"), .05, tilt=False) * 7), D.t(b, st) - .008, 1., .2)
    # squeeze-box and guitar on the off-beats
    for b in range(8):
        for st in (2, 6, 14):                                             # not on 10: that is where the breath is
            if not free(b, st) or b == 7 and st > 6 or b == 3 and st < 8: continue
            reeds(D, "box", b, st, .95, chord(b, st), 1. if st % 8 == 6 else .85)
            if b >= 2: D.add("gtr", gtr_chord([m + 12 for m in chord(b, st)], D.d(b, st, .7), 1., st % 8 == 6, st, strum=.006), D.t(b, st), 1., -.5)
        if b in (3, 7): [reeds(D, "box", b, st, l, chord(b, st), 1.) for st, l in ((0, 1.), (6, 1.4))]; reeds(D, "box", b, 8, 1.2 if b == 3 else 3.5, chord(b, 8), 1.)
    # the orchestra jumps out of its seat on every sneeze from the third one on
    for b, ms, l in ((2, "D4 F4 Bb4", 1.5), (4, "A3 D4 F4", 1.3), (5, "Bb3 E4 G4", 1.3), (6, "D4 F4 Bb4", 1.6), (3, "C#4 G4", .9), (7, "C#4 G4", .9)): section(D, "brass", ["tbn", "tpt", "tpt"], b, 0, l, [nn(x) for x in ms.split()], 1., .6, 2.5 if l > 1 else 0, "brass")
    section(D, "brass", ["tbn", "tpt", "tpt"], 7, 8, 2.6, [nn(x) for x in "A3 D4 F4".split()], 1., .5, 0, "brass"); section(D, "brass", ["tbn", "tpt", "tpt"], 7, 6, 1.2, [nn(x) for x in "G3 C#4 E4".split()], 1., .5, 0, "brass")
    RUN = {1: "A4 B4 C#5 D5 E5 F5 G5 A5", 4: "A4 B4 C#5 D5 E5 F5", 5: "A4 Bb4 C5 D5 E5 F5 G5 A5"}
    for b, tx in RUN.items():
        ns = tx.split(); k = len(ns); [D.add("vns", vsec(nn(m), .12, .75 + .25 * i / k, D.k("vr")), D.t(b + 1) - (k - i) * D.beat / 4 * .72, .6 + .4 * i / k) for i, m in enumerate(ns)]
    # disco strings under the second round: long, low, out of the clarinet's way
    for b in (4, 5, 6):
        for st, l in ((0, 7.6), (8, 1.8)): strings(D, "str", b, st, l, [m + 12 for m in chord(b, st)][:2], .85, att=.06)
    for b in (4, 5, 6): [D.add("chug", chug((chord(b, st)[0] - 12, chord(b, st)[1] - 12), .18, .9, D.k("cg")), D.t(b, st) - .008) for st in (0, 3, 6, 8, 11, 14)]
    return D


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60 = 1.0; D.echo = .75; rhythm(D)
    if only != "db": tune(D)
    for b, st, w, k in ((-1, 10, "ah ... ah ...", 2), (0, 0, "first sneeze, a sixth", 2), (1, 0, "second sneeze, a seventh", 2), (1, 9, "the band holds its breath: ah ... ah ...", 3), (2, 0, "THE BIG SNEEZE / title, full groove", 3), (3, 0, "everybody ducks", 3), (3, 3, "a tiny one", 3), (4, 0, "second round, full band", 3), (6, 0, "the big one again", 3), (7, 0, "everybody ducks again", 2), (7, 8, "final hit", 3)): D.mark(b, st, w, k)
    return D


TONE = house(-3., 1.5); TUNED = [("clar", 0), ("reed8", -12)]; PARTS = [("lead", "clar"), ("bass", "sub")]; LEADS = ["clar", "reed8"]
INTRO = dict(kick=-.8, sub=-1., bass=-1.5, box=-2.5, wood=-1., clar=-1.)
T = dict(kick=-12.9, sub=-11.5, bass=-17.5, snare=-20, clap=-20.3, ghosts=-28, snap=-22, hat=-27, ohat=-24.5, tamb=-27, wood=-25.5, bongo=-26, tom=-21, crash=-27, boom=-22, spray=-27, rise=-26,
         clar=-13.6, reed8=-21.5, pizz=-23, bsn=-22.5, box=-23.5, gtr=-24.8, brass=-21.5, vns=-23.5, str=-25, chug=-25)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=420, pump=.5, hold=.02, rel=.07), bass=dict(hp=90, mono=1, pump=.35, hold=.015, rel=.06, squash=(-24, 4., .004, .08, .5, 5), eq=[("peak", 900, .9, 2.5)]), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.28, hp=380), ghosts=dict(hp=250, room=.12), snap=dict(hp=500, room=.25), hat=dict(hp=5000, lp=11500, soft=-5), ohat=dict(hp=3800, lp=11000, soft=-6, pump=.4), tamb=dict(hp=3500, lp=11500), wood=dict(hp=350, room=.2, soft=-5), bongo=dict(hp=150, room=.12, punch=2), tom=dict(soft=-2, room=.25, punch=3), crash=dict(hp=350, lp=9500, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), spray=dict(hp=2500, lp=11000, room=.15), rise=dict(hp=700, lp=8000),
          clar=dict(hp=200, room=.16, plate=.14, echo=.05, eq=[("peak", 1500, .8, 2.5), ("peak", 420, .8, -1.5)]), reed8=dict(hp=150, room=.14, plate=.08), pizz=dict(hp=200, room=.25, plate=.1, soft=-4), bsn=dict(hp=90, room=.15), box=dict(hp=220, lp=5500, room=.12, pump=.2), gtr=dict(hp=250, room=.08, eq=[("peak", 2600, .8, 3.)]), brass=dict(hp=130, room=.2, plate=.1, soft=-3), vns=dict(hp=300, room=.2, plate=.16), str=dict(hp=250, plate=.2, pump=.35), chug=dict(hp=90, room=.12, pump=.3))
