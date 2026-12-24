"""V1 - MEDIEVAL RAVE. 136 BPM, B dorian, straight 16ths, 136 beats = exactly 60 s, a closed loop.

THE TUNE (lute). A galloping turn, a fall, and a jump that lands a 16th EARLY on the bright sixth of the dorian mode (G sharp): the push is what makes it dance.
    F# - E F# D - E C# B - F# G# - - - -  |  A - G# F# G# - E F# D - E C# - - - -  |  (line 1)  |  F# - G# F# A - G# B - - - - [stab] - [stab] -
THE SECOND TUNE (bagpipes): repeated notes falling step by step while the bass climbs D E F# B towards it.
            In bars 25-27 the pipes sing it over the first tune.
THE GAME. Bars 17-20: the tune loses a note, then another, like teeth. A knock on wood drops into every hole, and an acid line grows in the gaps.
Clock: the desk's bar 0 is the DROP (beat 10 = 4.41 s, after the narrator's 3.9 s). Before it: two beats of pick-up and two bars of hook."""
from scurvy import *
NAME, BPM, SW, UP, LENGTH = "SCURVY_V1_MEDIEVAL_RAVE", 136, .5, 10, 60.
T1 = ["0 2 F#5 1. | 2 1 E5 .8 | 3 1 F#5 .85 | 4 2 D5 1. | 6 1 E5 .8 | 7 1 C#5 .85 | 8 2 B4 1. | 10 1 F#5 .85 | 11 5 G#5 1.", "0 2 A5 1. | 2 1 G#5 .8 | 3 1 F#5 .85 | 4 2 G#5 1. | 6 1 E5 .8 | 7 1 F#5 .85 | 8 2 D5 1. | 10 1 E5 .85 | 11 5 C#5 1."]
T1 += [T1[0], "0 2 F#5 1. | 2 1 G#5 .8 | 3 1 F#5 .85 | 4 2 A5 1. | 6 1 G#5 .85 | 7 5 B5 1."]
T1B = "0 1 F#5 1. | 1 1 G#5 .75 | 2 1 F#5 .85 | 3 1 E5 .8 | 4 1 A5 1. | 5 1 B5 .75 | 6 1 G#5 .85 | 7 4 B5 1. | 12 1 F#5 .8 | 13 1 G#5 .85 | 14 1 A5 .9 | 15 1 B5 .95"           # the ending, with the fingers running
T1C = T1B.replace("12 1 F#5 .8 | 13 1 G#5 .85 | 14 1 A5 .9 | 15 1 B5 .95", "12 1 B4 .8 | 13 1 C#5 .85 | 14 1 D5 .9 | 15 1 E5 .95")          # the second time it runs back to where the tune starts
T2 = ["0 3 B5 1. | 3 3 B5 .9 | 6 2 A5 .95 | 8 3 F#5 1. | 11 5 A5 1.", "0 3 A5 1. | 3 3 A5 .9 | 6 2 G#5 .95 | 8 3 E5 1. | 11 5 G#5 1.", "0 3 G#5 1. | 3 3 G#5 .9 | 6 2 F#5 .95 | 8 2 E5 .9 | 10 2 F#5 .9 | 12 2 G#5 .95 | 14 2 A5 1.", "0 6 F#5 1. | 6 2 E5 .9 | 8 2 D5 .95 | 10 2 C#5 .9 | 12 4 B4 1."]
CT = {24: "0 3 B5 1. | 3 3 B5 .9 | 6 2 A5 .95 | 8 3 F#5 1. | 11 5 B5 1.", 25: "0 3 C#6 1. | 3 3 B5 .9 | 6 2 G#5 .95 | 8 3 A5 1. | 11 5 C#6 1.", 26: "0 3 B5 1. | 3 3 B5 .9 | 6 2 A5 .95 | 8 3 F#5 1. | 11 5 B5 1.", 27: T1C}
CM = ["0 6 D4 | 6 5 F#4 | 11 5 E4", "0 4 C#4 | 4 4 B3 | 8 3 D4 | 11 5 C#4", "0 6 D4 | 6 5 F#4 | 11 5 E4", "0 4 D4 | 4 3 E4 | 7 9 F#4"]
CH = {"Bm": "B3 D4 F#4 B4", "E": "B3 E4 G#4 B4", "A": "A3 C#4 E4 A4", "D": "A3 D4 F#4 A4", "F#m": "A3 C#4 F#4 A4"}
P1 = [[(0, "Bm"), (11, "E")], [(0, "A"), (4, "E"), (8, "D"), (11, "F#m")], [(0, "Bm"), (11, "E")], [(0, "Bm"), (4, "A"), (6, "E"), (7, "Bm")]]; P2 = [[(0, "D")], [(0, "E")], [(0, "F#m")], [(0, "Bm"), (10, "F#m"), (12, "Bm")]]
KIND = {**{b: "A1" for b in range(4)}, **{b: "A2" for b in range(4, 8)}, **{b: "B1" for b in range(8, 12)}, **{b: "B2" for b in range(12, 16)}, **{b: "teeth" for b in range(16, 20)}, **{b: "acid" for b in range(20, 24)}, **{b: "E1" for b in range(24, 28)}, 28: "E2", 29: "E2", 30: "E2", 31: "end", -2: "in", -1: "in"}
CYC = {b: b % 4 for b in range(-4, 32)}; CYC[30] = 3; CYC[-2], CYC[-1] = 0, 1; UPK = {b: 5 for b in range(20, 24)}                          # bars 21-24 stand on the fourth, E
KNOWN = lambda b: P2 if KIND.get(b, "")[:1] == "B" else P1
PLAN = {b: KNOWN(b)[CYC[b]] for b in KIND if b != 31}; PLAN[31] = [(0, "Bm")]
def at(b, st): return [nn(x) + UPK.get(b, 0) for x in CH[[c for s, c in PLAN[b] if s <= st][-1]].split()]
B1 = ["2 1.5 B1 1. | 6 1.5 B1 .95 | 10 .9 B1 .85 | 11 2.6 E2 1. | 14 .9 E2 .9 | 15 .8 F#2 .8", "2 1.5 A1 1. | 6 1.5 E2 .95 | 10 .9 D2 .85 | 11 2.6 F#1 1. | 14 .9 F#1 .9 | 15 .8 A1 .8"]; B1 += [B1[0], "2 1.5 B1 1. | 6 .9 E2 .9 | 7 2.5 B1 1. | 10 1.5 B1 .95 | 12 .9 B1 .9 | 14 .9 B1 1. | 15 .8 F#1 .85"]
rl = lambda r, R, x: f"2 1.4 {r} 1. | 5 .8 {r} .75 | 6 1. {r} .95 | 7 .8 {R} .85 | 10 1.4 {r} 1. | 13 .8 {r} .75 | 14 .9 {r} .95 | 15 .8 {x} .85"
B2 = [rl("D2", "D3", "D3"), rl("E2", "E3", "E3"), rl("F#1", "F#2", "F#2"), "2 1.4 B1 1. | 5 .8 B1 .75 | 6 1. B1 .95 | 7 .8 B2 .85 | 10 1.4 F#1 1. | 13 .8 B1 .8 | 14 .9 B1 1. | 15 .8 C#2 .85"]
def cutto(tx, e): return " | ".join(q for q in tx.split("|") if float(q.split()[0]) < e)
BASS = {b: W((B2 if KIND[b][0] == "B" else B1)[CYC[b]], UPK.get(b, 0) - (12 if b in UPK and CYC[b] in (0, 2) and False else 0)) for b in range(0, 31)}; BASS[-2.5] = "2 1.5 B1 .9 | 6 .9 B1 .9 | 7 .8 F#1 .8"; BASS[-2] = B1[0]; BASS[-1] = cutto(B1[1], 12); BASS[31] = "0 1.5 B1 1. | 3 1.5 B1 .9 | 6 .9 B1 1. | 7 .8 F#1 .9"
# the holes: which 16ths of the tune are still in the mouth, bar by bar
GAPS = {16: (7,), 17: (3, 7), 18: (2, 6, 10), 19: (2, 3, 6)}
SQ = [(0, "B2", 1, 0), (1, "B2", 0, 0), (2, "D3", 0, 1), (3, "B2", 0, 0), (4, "B3", 1, 1), (5, "A3", 0, 0), (6, "B2", 1, 0), (8, "B2", 0, 0), (9, "F#3", 1, 1), (10, "E3", 0, 1), (11, "D3", 0, 0), (12, "B2", 1, 0), (13, "D3", 0, 0), (14, "E3", 1, 1), (15, "F#3", 0, 1)]


def rhythm(D):
    for b in [-2.5] + list(range(-2, 32)):
        k = "pick" if b == -2.5 else KIND[b]; end = 8 if b in (-2.5, 31) else 16; hot = k in ("A1", "A2", "B1", "B2", "teeth", "acid", "E1", "E2", "end"); cut = lambda p: "".join(c if i < end else "." for i, c in enumerate(p.replace(" ", "")))
        ks = [s for s in (0, 4, 8, 12) if s < end and not (b == -1 and s == 12)]; club(D, b, ks, 1., 50)
        bigclap(D, b, [s for s in (4, 12) if s < end and not (b == -1 and s == 12)], 1., snare_=.5 if hot else 0.)
        # the tabor, the little rope drum every medieval piper played with his other hand: its ghost strokes are the engine
        tb = {"pick": "8.45 7.46", "in": ("7.34 6.35 7.34 6.35", "7.34 6.35 7.43 ...."), "teeth": ("8.45 6.35 8.45 6.46", "8.45 6.35 8.55 6666"), "acid": ("8.45 6.35 8.45 6.46", "8.45 6.35 8.55 6667")}.get(k, ("8.46 5.36 8.46 5.47", "8.46 5.36 8.56 5667")); tb = tb if isinstance(tb, str) else tb[int(b) % 2]; hits(D, b, cut(tb), "tabor", "tabor", 1., .15, hum=.002)
        if hot: hits(D, b, cut((".... ...4 .6.3 ...5", ".... ...4 .5.3 .456")[int(b) % 2]), "sn_g", "brk", 1., -.1); hits(D, b, cut("8... .... ..6. ...."), "kick_r", "brk", .5); hits(D, b, cut("8363 7363 8363 7365"), "hh_c", "brk", .35, -.3); hits(D, b, cut("...." "9..." "...." "9..."), "sn", "brk", .8, -.05)
        hat909(D, b, cut("..9. ..9. ..9. ..9."), .9 if hot else .7, .085, .12)
        tick909(D, b, cut("5.36 5.36 5.36 5.36" if hot else "4..5 4..5 4..5 4..5"))
        if hot: hits(D, b, cut("6475 6475 6475 6475"), "maraca", "shk", 1., -.4)
        if hot: hits(D, b, cut("..8. ..8. ..8. ..85" if k[0] != "B" and k != "E2" else "5385 5385 5385 5385"), "tamb2", "tamb", 1., .4)
        if k in ("E1", "E2", "B2"): hits(D, b, cut("7.5. 7.5. 7.5. 7.5."), "ride", "ride", 1., -.35)
    for b, v in ((0, 1.), (4, .5), (8, .9), (12, .5), (16, .6), (20, .8), (24, 1.), (28, .7), (31, .9)): D.add("crash", S.drum("crash", .95) * 10, D.t(b), v, -.1); D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(b), v)
    # fills: tabor rolls and frame drums, never a hole longer than one beat
    for b, st0, n in ((-1, 12, 8), (7, 12, 8), (15, 12, 8), (23, 8, 16)):
        for i in range(n): D.add("tabor", S.drum("tabor", .45 + .5 * i / n) * 10, D.t(b, st0 + i * .5) + D.hum(.0012), .7 + .5 * i / n, .1)
    for b, L in ((3, ((12, .8, 3), (13, .7, 3), (14, .95, 0))), (11, ((12, .8, 3), (14, .9, 0), (15, .8, 0))), (19, ((10, .8, 4), (12, .85, 2), (13, .8, 2), (14, .95, 0), (15, .9, 0))), (27, ((12, .8, 3), (13, .7, 3), (14, .95, 0), (15, .8, -2)))):
        for st, v, q in L: D.add("toms", S.drum("fr_s" if q else "fr_l", v, pitch=q) * 10, D.t(b, st), 1., .3 if q else -.2)
    for b, d, v in ((0, .43, .8), (8, .40, .6), (16, .4, .5), (24, .85, 1.)): D.add("rise", swell(d, int(b)), D.t(b) - d - .004, v)
    L = basslines(D, BASS); subline(D, L, bal=.55, g=1.6, dec=.9, punch_=10, harm=.2)
    for t, d, m, to, v in L: D.add("donk", donk(m + 12, d, .55 + .45 * v), t)
    return D


def lutes(D, b, tx, g=1., gone=(), second=False):
    for st, l, m, v, fl in line(tx):
        t = D.t(b, st) + D.hum(.0014); i = D.k("lu")
        if st in gone: D.add("tooth", tooth(m, 1., i), D.t(b, st), 1., (-1) ** i * .4); D.note("tooth", b, st, 1, m, .7); continue
        d = D.d(b, st, l); D.add("lute", lute(m, d, v, i, quill=.5, ring=.30), t - .003, g); D.note("lead", b, st, l, m, v)
        if m - 12 >= 52: D.add("lute", lute(m - 12, d, v * .8, i, oct_=0., quill=.2, ring=.26, warm=1.), t, g * .55)
    if second: [D.add("rave", rave(m, D.d(b, st, l) * .72 if l < 4 else D.d(b, st, 2.6), .6 + .4 * v, 700, 4600, .10), D.t(b, st)) for st, l, m, v, fl in line(tx)]


def stabs(D, b, L, g=1.):
    for st, l, v in L: c = at(b, st); D.add("stab", organstab(c, D.d(b, st, l), v), D.t(b, st), g); D.note("stab", b, st, l, c[-1], v)


def song():
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60, D.echo = 1.2, .75; rhythm(D)
    # pick-up: two strums and a run, on top of the running beat
    ch = [nn(x) for x in "B2 F#3 B3 D4 F#4 B4".split()]
    D.add("strum", strum(ch, .3, 1.), D.t(-2.5, 0)); D.add("strum", strum(ch, .2, .8, True), D.t(-2.5, 3))
    lutes(D, -2.5, "4 1 B4 .85 | 5 1 C#5 .85 | 6 1 D5 .9 | 7 1 E5 .95")
    for b in range(-2, 31):
        k = KIND[b]; c = CYC[b]; u = UPK.get(b, 0)
        if k in ("in", "A1", "A2", "teeth", "acid", "E1", "E2"):
            tx = {7: T1B, 27: T1C}.get(b, T1[c]); tx = W(tx, u - 12 * (u > 0 and False)); lutes(D, b, tx, 1., GAPS.get(b, ()), second=k in ("A1", "A2", "teeth", "acid", "E1", "E2") and b not in (18, 19))
        if k in ("A1", "A2", "E1", "E2") and c == 3 and b not in (7, 27): stabs(D, b, ((12, 1.1, 1.), (14, 1.3, 1.)))
        if k in ("A2", "E1", "E2") and c != 3: stabs(D, b, ((13, .8, .8), (15, .8, .9)), .85)
        if k in ("A2", "B1", "teeth", "E1", "E2", "acid"):                                       # off the beat: the lute as a rhythm guitar
            for st, up in ((2, False), (6, True), (10, False), (14, True)): D.add("strum", strum([m for m in at(b, st)], .12, .9, up, D.k("st"), .006, True), D.t(b, st), .9, -.35 if up else .35)
        if k == "B2":                                                             # the thumb never stops: broken chords in 16ths
            for st in range(16): c4 = at(b, st); q = (0, 3, 1, 3, 2, 3, 1, 3)[st % 8]; D.add("arp", lute(c4[q] + (12 if q < 3 else 0), D.d(b, st, .9), (.95, .7, .8, .7)[st % 4], st, quill=.4, ring=.2), D.t(b, st) + D.hum(.002), 1., .3)
    # the big room: every chord a wall of saws, pumped by the kick
    for b in list(range(4, 16)) + list(range(20, 31)):
        k = KIND[b]
        for i, (st, c) in enumerate(PLAN[b]):
            e = PLAN[b][i + 1][0] if i + 1 < len(PLAN[b]) else 16
            if e - st < 2: continue
            D.add("wall", wall([nn(x) + UPK.get(b, 0) for x in CH[c].split()][:4], D.d(b, st, e - st) * .985, 1., 1500 if k in ("A2", "B1") else 2600), D.t(b, st))
    # the pipers
    q = segs(D, {b: T2[CYC[b]] for b in range(8, 16)}, 0, "lead2", 1.)
    for y, t in pipe(q, bag=.6): D.add("pipe", y, t - .006, 1., -.12)
    for y, t in pipe([(a, d, m - 5 if (m - 5) % 12 not in (0, 3, 5, 7, 10) else m - 4, v, f) for a, d, m, v, f in q if D.t(12) - .01 <= a], idx=2, bag=.7): D.add("pipe2", y, t + .004, 1., .45)                    # second time round a fourth below, the old way of singing in two parts
    for t, d, m, v, f in q: D.add("rave", rave(m - 12, d * .8, .7, 600, 3800, .13), t)
    for b0, b1, g in ((8, 16, .55), (24, 28, .40), (28, 31, .40)): drone(D, "drone", D.t(b0), D.t(b1) - D.t(b0) - .02, [nn("B3"), nn("F#4")], g)
    e = segs(D, CT, 0, "lead2", 1.) + segs(D, {b: T1[CYC[b]] for b in range(28, 31)}, 0, None, 1.)
    for y, t in pipe(e, idx=1, bag=.7): D.add("pipe", y, t - .004, .8, .15)
    for y, t in recorder([(t, d, m + 12, v, f) for t, d, m, v, f in segs(D, {b: T1[CYC[b]] for b in (4, 5, 6)}, 0, None, .9)] + [(t, d, m + 12, v, f) for t, d, m, v, f in e if t >= D.t(28) - .01], bank="rec_s", st=.4): D.add("rec", y, t - .004, 1., .3)
    cm = segs(D, {b: CM[CYC[b]] for b in (28, 29, 30)}, 0, "counter", .97)
    for bk, g, p, i in (("kc_su", 1., -.3, 0), ("va_su", .9, .35, 1), ("tbn_s", .45, 0., 2)):
        for y, t in sing(cm, bk, glide=.06, idx=i, bite="kc_st" if bk == "kc_su" else None): D.add("count", y, t - .008, g, p)
    # the acid line grows in the gaps the teeth leave, takes over, and stays as an undercurrent
    A = []
    for b in range(16, 31):
        u = UPK.get(b, 0)
        for i, (st, n, a, sl) in enumerate(SQ):
            if b < 18 and st % 4 in (0, 1): continue
            n = {"B2": "A2", "D3": "C#3"}.get(n, n) if st < 4 and CYC[b] == 1 else n; nx = SQ[i + 1][0] if i + 1 < len(SQ) else 16; A.append((D.t(b, st), D.d(b, st, (nx - st) * (1. if sl else .62)), nn(n) + u, float(a), sl))
            if b < 24: D.note("acid", b, st, 1, nn(n) + u, .8)
    t0, t1 = D.t(16), D.t(24); acid(D, "acid", A, auto=lambda t: .55 + 1.6 * ((t - t0) / (t1 - t0)) ** 1.5 if t < t1 else .8)
    # last bar: everyone on one B; the pick-up that opens the song answers it
    for m in ("B4", "B5"): D.add("lute", lute(nn(m), .5, 1., 0), D.t(31), 1.)
    D.add("rave", rave(nn("B5"), .22, 1.), D.t(31)); stabs(D, 31, ((0, 1.6, 1.), (3, 1.1, .9), (6, 1.3, 1.))); [D.add("pipe", y, t, .8) for y, t in pipe([(D.t(31), .5, nn("B5"), 1., ["f"])])]; D.note("lead", 31, 0, 4, nn("B5"), 1.)
    for b, st, w, k in ((-2.5, 0, "beat, bass and lute from the first sample", 3), (-2, 0, "HOOK, lean band: room for the narrator", 3), (-1, 12, "one beat without a kick: tabor roll", 2), (0, 0, "DROP: the tune with the whole band", 3), (3, 12, "organ: stab, stab", 2), (4, 0, "the tune again, a recorder on top", 2), (8, 0, "SECOND TUNE: bagpipes", 3), (12, 0, "in two parts, lute in 16ths", 2), (16, 0, "TEETH: the tune loses its notes, the acid line starts", 3), (20, 0, "on the fourth, E: acid wide open", 3), (23, 8, "tabor roll", 2), (24, 0, "SECOND DROP: lute, pipes, organ, ride", 3), (28, 0, "brass sings under it", 3), (31, 0, "all on B: stab stab stab, back to the start", 3)): D.mark(b, st, w, k)
    return D


INTRO = dict(kick=-1., sub=-1.5, donk=-3.5, lute=-2.5, hat=-1.5, ohat=-1.5, clap=-1.5, tabor=-1.5)
T = dict(kick=-11.3, sub=-14.1, donk=-17.8, clap=-17.6, snare=-21.5, tabor=-23.5, brk=-22., ohat=-22.6, hat=-28., shk=-28.5, tamb=-27.5, ride=-28., crash=-26., boom=-23., toms=-22., rise=-26., tooth=-22.,
         lute=-15.6, rave=-19.0, strum=-23., arp=-22.5, stab=-18.5, pipe=-15.6, pipe2=-20.5, rec=-24., drone=-24., count=-21., acid=-20.5, wall=-21.)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=300, pump=.7, hold=.03, rel=.07), donk=dict(hp=100, mono=1, pump=.55, hold=.02, rel=.06, lp=6500), clap=dict(soft=-4, room=.26, hp=380), snare=dict(soft=-3, room=.2), tabor=dict(hp=170, room=.14, punch=2), brk=dict(hp=160, lp=9500, squash=(-24., 6., .002, .08, .6, 8.), room=.05), ohat=dict(hp=4200, lp=11500, soft=-6, pump=.25), hat=dict(hp=5500, lp=12000, soft=-5), shk=dict(hp=2500, lp=11000), tamb=dict(hp=3500, lp=11000), ride=dict(hp=2500, lp=10500), crash=dict(hp=350, lp=10000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), toms=dict(soft=-2, room=.25, punch=2), rise=dict(hp=700, lp=9000), tooth=dict(hp=400, room=.3, echo=.25),
          lute=dict(hp=170, soft=-3, punch=2, room=.16, plate=.12, echo=.05, eq=[("peak", 2600, .9, 2.), ("peak", 350, .9, -1.5)]), rave=dict(hp=170, pump=.35, room=.06, plate=.08, wide=.3), strum=dict(hp=350, room=.12, pump=.2), arp=dict(hp=350, plate=.14, echo=.08, pump=.35), stab=dict(hp=170, soft=-3, pump=.3, room=.18, plate=.16, wide=.25), pipe=dict(hp=250, room=.22, plate=.16, soft=-4, eq=[("peak", 3200, 1., -2.5)]), pipe2=dict(hp=250, room=.2, plate=.18, eq=[("peak", 3200, 1., -2.5)]), rec=dict(hp=500, lp=9000, room=.2, plate=.2), drone=dict(hp=180, lp=4500, pump=.6, room=.1), count=dict(hp=130, plate=.16, room=.2, pump=.3, eq=[("peak", 1500, .9, 2.)]), wall=dict(hp=240, lp=9000, pump=.92, hold=.045, rel=.17, plate=.10), acid=dict(hp=150, lp=7500, pump=.4, echo=.07, room=.05, wide=.2))
TONE = house(-3., 1.5); LUFS, CEIL = -12.5, -2.0
RIDES = dict(lute=[(20, 1.), (24, 1.5)], rave=[(20, 1.), (24, 1.5)], pipe=[(24, -2.5), (28, 0.)], wall=[(24, -1.)], acid=[(24, -2.5)], drone=[(24, -3.)], count=[(28, -1.)])            # the tune stays the loudest thing when the others join
LEADS = ["lute", "rave", "pipe", "pipe2", "rec"]
