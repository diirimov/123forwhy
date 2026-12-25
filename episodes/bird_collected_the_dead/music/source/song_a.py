"""A - THE COLLECTOR. Dark disco. 38 bars = exactly 67 s (136.1 BPM), a hair of swing. F, "Ukrainian dorian": minor with a raised fourth (B natural).

THE CALL. A death-bird hoots: one long note, two short ones and a leap:   C . . . C C F - - . Eb - - . C .    It is the call of an owl (hoo ... hu-hu-HOO ... hoo ... hoo) put on a dance floor.
Three bars out of four are this one rhythm; only the notes under it creep: first a semitone down (the wrong note, B), then up. The fourth bar is the villagers' dance answer.
THE BILL. In the holes of the call a great wooden beak rattles (clappers): that is where the creature moves its head in the film. It also leads into the drop, alone.
THE FLOOR. Disco: the bass jumps in octaves around the kick; open hat between the kicks; disco strings answer in octaves; they fly up in 32nds at the end of a line."""
from bird import *
NAME, SW, LENGTH, NB, LUFS, CEIL = "BIRD_A_THE_COLLECTOR", .53, 24., 13, -12.2, -3.0
BPM = bars(38)
KEY = "F minor with a raised fourth (F G Ab B C D Eb)"
H = "0 1.8 C5 1. h | 4 .8 C5 .85 | 5 .8 C5 .9 | 6 2.7 F5 1. | 10 2.5 Eb5 1. h | 14 1.6 C5 .95 h"
A = [H, "0 1.8 B4 1. h | 4 .8 B4 .85 | 5 .8 B4 .9 | 6 2.7 D5 1. | 10 2.5 C5 1. h | 14 1.6 Ab4 .95 h",
     "0 1.8 C5 1. h | 4 .8 C5 .85 | 5 .8 C5 .9 | 6 2.7 Ab5 1. | 10 2.5 F5 1. h | 14 1.6 Eb5 .95 h", "0 2.5 F5 1. | 3 .9 Eb5 .9 | 4 1.7 C5 .95 | 6 1.7 B4 1. | 8 1.7 C5 .95 | 10 1.7 Ab4 .95 | 12 2.6 F4 1. h",
     H, "0 1.8 B4 1. h | 4 .8 B4 .85 | 5 .8 B4 .9 | 6 2.7 D5 1. | 10 2.5 F5 1. h | 14 1.6 D5 .95 h",
     "0 1.8 Eb5 1. h | 4 .8 Eb5 .85 | 5 .8 Eb5 .9 | 6 2.7 Ab5 1. | 10 2.5 G5 1. h | 14 1.6 Eb5 .95 h", "0 2.5 F5 1. | 3 .9 D5 .9 | 4 1.7 B4 1. | 6 1.7 D5 .95 | 8 1.7 C5 .95 | 10 .9 Ab4 .9 | 11 .9 G4 .9 | 12 2.6 F4 1. h"]
CH = {"Fm": ("F1", "F3 C4 F4", "Ab4 C5 F5"), "G": ("G1", "G2 D3 G3", "G4 B4 D5"), "Ab": ("Ab1", "Ab2 Eb3 Ab3", "Ab4 C5 Eb5"), "Cm": ("C2", "C3 G3 C4", "G4 C5 Eb5"), "Bd": ("G1", "G2 D3 F3", "F4 B4 D5")}
AC = [[(0, "Fm")], [(0, "G"), (10, "Fm")], [(0, "Fm"), (10, "Ab")], [(0, "Fm"), (6, "G"), (8, "Fm")], [(0, "Fm")], [(0, "G")], [(0, "Ab"), (10, "Cm")], [(0, "Bd"), (8, "Fm")]]
PLAN = {0: AC[0], 1: AC[1], 2: [(0, "Fm")], 11: [(0, "Fm")], 12: [(0, "G"), (8, "Fm")], 13: AC[0]}
for i in range(8): PLAN[3 + i] = AC[i]
at = lambda b, st: [c for s, c in PLAN[b] if s <= st][-1]
low = lambda b, st: [nn(x) for x in CH[at(b, st)][1].split()]; high = lambda b, st: [nn(x) for x in CH[at(b, st)][2].split()]; root = lambda b, st: nn(CH[at(b, st)][0])
BED, ONE, TWO, TALK = range(0, 3), range(3, 7), range(7, 11), range(11, 13)


def rhythm(D):
    for b in range(NB):
        bed = b in BED
        thump(D, b, (0, 4, 8, 12) if b != 2 else (0, 4), 1., f1=43.65, f0=225, hold=.058, dec=.10, length=.36, g=1.9, click=.42, real=.4)
        smack(D, b, (4, 12) if b != 2 else (4,), 1., .75, .9, crowd=.35, synth=.8)
        if b in TWO: hits(D, b, "...6 ...4 ...6 ..54", "conga", "conga", 1., .3); hits(D, b, "..5. .... ..5. ....", "tumba", "conga", 1., -.3)
        hats(D, b, "..9. ..9. ..9. ..9." if b != 2 else "..9. ..9.", "hh_o", "ohat", .15, .13 if not bed else .08)
        hats(D, b, "6.35 6.35" if b == 2 else "6.35 6.35 6.35 6.35" if bed else "6335 6335 6335 6335", "hh_c", "hat", -.25)
        hits(D, b, "7..4 ..6." if b == 2 else "7..4 ..6. .4.. ..5." if b % 2 == 0 else "7..4 ..6. .4.5 ..57", "frame_s", "frame", 1., -.3)
        if not bed: hits(D, b, "..7. ..7. ..7. ..7.", "tamb2", "tamb", 1., .5)
        # the bill answers the call: two boards in the first hole, a clatter in the second
        if b in (0, 1) or (b not in TALK and b > 2 and (b - 3) % 4 != 3): bill(D, b, 2, 5, 1.7, .9)
        elif b in TALK: bill(D, b, 2, 5, 1.7, 1.); bill(D, b, 8.5, 3, 1., .8); bill(D, b, 12, 6, 1.8, 1.)
    bill(D, 2, 8, 13, 6.8, 1., accel=.8)                                     # after the narrator's last word the band stops and the beak speaks alone, faster and faster; the last 16th is silence
    bill(D, 6, 14, 6, 1.7, .9); bill(D, 10, 14, 6, 1.7, .9)
    for b, n, k in ((10, 4, .7), (12, 6, .8)): roll(D, "roll", "rope", b, 16 - n, n, n if n < 8 else 12, .35, .98, .1, 0., k)
    for b, st, n, v, q, p in ((6, 10, "tom_h", .85, 0, .2), (6, 11, "tom_h", .8, -2, .1), (6, 12, "conga", .9, 0, .3), (6, 14, "tumba", 1., 0, -.3), (10, 10, "conga", .85, 2, .3), (10, 12, "conga", .9, 0, .1), (10, 14, "tumba", 1., 0, -.3)): D.add("tom", S.drum(n, v, pitch=q) * 10, D.t(b, st), 1., p)
    for b, v in ((3, 1.), (7, .75), (11, .7)): D.add("crash", S.drum("piatti", .99) * 10, D.t(b), v, -.15); D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b), v)
    D.add("boom", impact(3, 43.65) * .5, D.t(3), .8)
    # the bass: octaves that jump around the kick
    P1 = "0 .8 r .8 | 2 .9 o .95 | 3 1.5 r 1. | 6 1.3 o .95 | 8 .8 r .8 | 10 .9 o .95 | 11 1.5 r 1. | 14 .9 o .95 | 15 .8 l .85"
    P2 = "0 .8 r .8 | 2 .9 o .95 | 3 .9 r 1. | 5 .8 r .8 | 6 1.3 o .95 | 8 .8 r .8 | 10 .9 o .95 | 11 .9 r 1. | 13 .8 r .85 | 14 .9 o .95 | 15 .8 l .9"
    P0 = "0 .8 r .8 | 2 .9 o .9 | 3 1.5 r 1. | 6 1.3 o .9 | 8 .8 r .8 | 10 .9 o .9 | 11 1.5 r 1. | 14 1.4 o .9"
    PB = "0 .8 r .8 | 2 .9 o .95 | 3 1.5 r 1. | 6 1.3 o .95 | 8 .8 r .8 | 10 .9 o .95 | 11 1.5 r 1. | 13 .8 C2 .9 | 14 .9 Eb2 .95 | 15 .8 E2 1."
    PT = "0 1.4 r 1. | 2 .8 o .9 | 3 .8 r .95 | 6 .8 o .95 | 7 .9 f .9 | 8 .8 r .9 | 10 .8 o .95 | 11 .8 n .9 | 12 .8 o .9 | 14 .8 f .95 | 15 .8 l .95"
    L = []
    for b in range(NB):
        P = "0 .8 r .8 | 2 .9 o .9 | 3 1.5 r 1. | 6 1.3 o .9 | 8 1.6 r 1." if b == 2 else PB if b == 4 else P0 if b in BED else PT if b in TALK else P2 if b in TWO else P1
        for q in P.split("|"):
            f = q.split(); st, l, v = float(f[0]), float(f[1]), float(f[3]); r = root(b, st); nx = root(b + 1, 0) if b + 1 in PLAN else r
            m = dict(r=r, o=r + 12, f=r + 7, n=r + 10 if at(b, st) != "G" else r + 5, l=nn("C2") if r < nn("Ab1") + 1 else nn("G1")).get(f[2]) or nn(f[2])
            L.append((D.t(b, st) + (D.hum(.0012) if st % 4 else 0), D.d(b, st, l) * .93, m, None, v)); D.note("bass", b, st, l, m, v)
    subline(D, L, bal=.6, g=1.6, dec=.9, punch_=9, harm=.30); play_bass(D, L, oak, "synb", g=2.1, knock=.8, dec=.22)
    for t, d, m, to, v in L: D.add("upr", play("upright", m if m <= 56 else m - 12, d, v, D.k("up"), .04, tilt=False) * 7, t - .003, 1.); D.add("tagel", tagel(m + 12, min(d, .25), v, D.k("tg"), nail=.8), t - .003, 1.)
    return D


def tune(D):
    SONG = {3 + i: A[i] for i in range(8)} | {11: H, 12: "0 1.8 B4 1. h | 4 .8 B4 .85 | 5 .8 B4 .9 | 6 2.7 D5 1. | 10 2.5 F5 1. | 14 1.6 Ab5 1."}
    L = lines(D, SONG, "lead"); two = inbars(D, TWO)
    for y, t, p in call(L): D.add("call", y, t, 1., p)
    for i, (t, d, m, v, fl) in enumerate(L):                                 # plucked with every hoot: psaltery and pizzicato, so the call has a front edge
        k = D.k("pl"); D.add("pluck", pizz(m, max(d, .3), v, k, low=.5, solo=.5), t - .002, 1.)
        if two(t): D.add("fid", vsec(m - 12, d * .9, v, k, "va", solo=0.), t - .010, .9, -.25)
    sg = [z for z in L if two(z[0])]                                          # second time: a cello hums the call an octave below, sliding from hoot to hoot
    for y, t in sing([(t, d, m - 12, v, []) for t, d, m, v, f in sg], "kc_su", glide=.05, idx=1, bite="kc_st"): D.add("gurdy", y, t - .012, 1., .15)
    # room for the narrator: the call is only plucked, low, while he speaks
    for t, d, m, v, fl in lines(D, {0: A[0], 1: A[1], 2: "0 1.8 C5 1. | 4 .8 C5 .85 | 5 .8 C5 .9 | 6 1.4 F5 1."}, "lead"):
        k = D.k("pl"); D.add("open", pizz(m, max(d, .3), v, k, low=.9, solo=.4), t - .002, 1.); D.add("open", hpsi(m - 12, d * .8, v, four=.3), t, .45, .1)
    flock(D, "flock", 6, 13, "F4 Ab4 C5 D5 Eb5 F5 G5 Ab5 B5", 3., .9); flock(D, "flock", 10, 12, "F4 G4 Ab4 B4 C5 D5 Eb5 F5 G5 Ab5 B5 C6", 4., .95)


def band_(D):
    for b in range(NB):
        if b in BED: continue
        S_ = ((6, .9), (10, .95), (14, .9)) if b not in TALK else ((2, .9), (6, .9), (10, .95), (13, .8), (14, .9))
        for i, (st, v) in enumerate(S_):                                      # house-organ chops off the beat
            t_ = D.t(b, st); on = [q["midi"] for q in D.log["lead"] if q["t"] - .02 <= t_ < q["t"] + q["dur"]]; c = [m for m in high(b, st) if not any((m - q) % 12 in (1, 11) for q in on)] or high(b, st)[:1]
            for j, m in enumerate(c): D.add("chop", org(m - 12 if m > 74 else m, D.d(b, st, .9), v, i, (("ren8", 0, 1., (-.5, .5, 0.)[j % 3]), ("renf", 0, .4, (.4, -.4, 0.)[j % 3]))), D.t(b, st) - .004, .8)
        for st, v in ((0, 1.), (3, .8), (6, .95), (8, .7), (11, .85), (14, .9)): D.add("chug", chug(low(b, st)[:2], D.beat / 4 * .75, v, D.k("ch")), D.t(b, st) - .008)
        if b in TWO:                                                          # long low strings: something large breathes under the dance
            for st, ln in (((0, 16),) if len(PLAN[b]) == 1 else ((PLAN[b][0][0], PLAN[b][1][0]), (PLAN[b][1][0], 16 - PLAN[b][1][0]))[:2]):
                for m, p in zip(low(b, st), (-.5, .5, .1)): D.add("pad", play("kc_su", m, D.d(b, st, ln) * .95, 1., D.k("pad"), .10, None, .1, .06, tilt=False) * 7, D.t(b, st) - .01, .6, p)
    # disco strings in octaves: they answer the call
    ANS = {4: "12 .9 F4 .9 | 13 .9 G4 .9 | 14 .9 Ab4 .95 | 15 .9 B4 1.", 6: "", 8: "12 .9 B4 .9 | 13 .9 D5 .9 | 14 1.7 F5 1."}
    for t, d, m, v, fl in lines(D, {b: x for b, x in ANS.items() if x}, "answer"):
        k = D.k("ds"); D.add("disco", chug([m, m - 12], d * .8, v, k), t - .008, 1.); D.add("disco", play("vn_sp", m + 12 if m + 12 <= 86 else m, .2, v, k, .1, tilt=False) * 7, t - .010, .8, .3); D.add("disco", play("vsolo_sp", m, .2, v, k, .1, tilt=False) * 7, t - .010, .5, -.3)
    for b, m in ((3, "F3"), (7, "F3"), (11, "F3")): D.add("bell", toll(nn(m) + 12, 1., 1.3, b), D.t(b), 1.)


def song(only=None):
    D = Band(NAME, BPM, SW, LENGTH, 0); D.t60 = 1.3; D.echo = .75; rhythm(D)
    if only != "db": tune(D); band_(D)
    for b, st, w, k in ((0, 0, "kick, octave bass; the call, plucked (the narrator speaks)", 3), (2, 8, "the band stops, the beak speaks alone, faster and faster", 3), (3, 0, "DROP: the flute hoots the call", 3), (3, 2, "the beak rattles", 2), (6, 0, "the dance answer", 2), (7, 0, "a cello hums under the flute, low strings breathe", 3), (9, 0, "the call climbs", 2), (11, 0, "call, bill, hands and bass talk to each other", 3)): D.mark(b, st, w, k)
    return D


TONE = house(-.6, 1.4, -1.5)
PARTS = [("lead", "call"), ("bass", "sub")]
LEADS, TUNES = ["call", "pluck", "gurdy", "fid", "open", "disco"], ["lead"]
INTRO, IBARS = dict(kick=-.6, sub=-.4, synb=-1., clap=-1.), 3
CHECK = [(0, 3, "voice bed"), (3, 7, "drop"), (7, 11, "wheel"), (11, 13, "talk")]
T = dict(kick=-9.6, sub=-10.4, synb=-14.6, upr=-24.0, tagel=-26, conga=-24.5, snare=-21., clap=-20., ohat=-23.9, hat=-24.0, frame=-25., tamb=-27.5, bill=-20., disco=-18.0, roll=-23.5, tom=-21.5, crash=-26, boom=-22.5, rise=-26,
         call=-15.5, pluck=-24.0, open=-17.8, gurdy=-25.5, fid=-24., flock=-22.5, chop=-22.0, chug=-25, pad=-26, bell=-25)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=420, pump=.78, hold=.03, rel=.07), synb=dict(hp=85, mono=1, pump=.55, hold=.02, rel=.07), upr=dict(hp=90, mono=1, pump=.3, soft=-3), tagel=dict(hp=130, mono=1, pump=.2), conga=dict(hp=120, soft=-3, room=.18), disco=dict(ms=2, hp=280, room=.22, plate=.18, soft=-3, eq=[("peak", 2900, 1., -2.)]), snare=dict(soft=-3, room=.2, punch=2), clap=dict(soft=-4, room=.28, hp=350),
          ohat=dict(hp=4000, lp=12500, soft=-6, pump=.35), hat=dict(hp=5000, lp=13000, soft=-5), frame=dict(hp=70, soft=-3, room=.18, pump=.3), tamb=dict(hp=3500, lp=12500), bill=dict(hp=320, lp=9000, soft=-4, room=.28, plate=.10), roll=dict(hp=200, room=.25), tom=dict(soft=-2, room=.3, punch=3), crash=dict(hp=350, lp=12000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=400, lp=11000),
          call=dict(hp=200, room=.14, plate=.22, echo=.08, eq=[("peak", 1100, .9, 2.), ("peak", 2800, 1., -1.)]), pluck=dict(ms=1.5, hp=180, room=.12, plate=.08, soft=-3), open=dict(ms=1.5, hp=170, room=.14, plate=.10, soft=-3), gurdy=dict(hp=170, room=.14, plate=.10, soft=-3), fid=dict(ms=2, hp=170, room=.2, plate=.12, soft=-3), flock=dict(ms=2, hp=300, room=.2, plate=.2, soft=-3), chop=dict(ms=2, hp=220, lp=7000, pump=.4, room=.1), chug=dict(hp=110, soft=-3, punch=2, room=.12, pump=.35), pad=dict(ms=1.5, hp=110, lp=3500, pump=.5, plate=.15), bell=dict(hp=120, lp=6000, plate=.2))
