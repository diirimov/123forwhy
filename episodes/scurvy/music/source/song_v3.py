"""V3 - THE WINTER CURSE. 134 BPM, G sharp minor, swung 16ths, 134 beats = exactly 60 s, a closed loop. (The notes below are written in F sharp minor and played a tone higher, K = 2.)

THE TUNE (a keyed fiddle of the north). It limps: 3 + 2 + 1 + 2 | 3 + 2 + 3 sixteenths. A small turn on the tonic, a leap up, a fall into the cold; then the same thing a third lower.
    F#-- E- F# A- C#-- B- C#--  |  D-- C#- D F#- E-- C#- E--  |  (line 1)  |  A-- G- F# E- F#-------
THE CURSE. Every fourth line should have a G sharp in this key; it is frozen to G, and the whole band drops onto that chord.
ONE TUNE, FIVE RHYTHMS. The limp (bars 1-8); at once the same notes in even dotted 8ths, sixteen of them over three bars, so that the tune slides across the kicks (9-11); a reel in 16ths (20-23); and at the
end a round, which is how it was built: low strings and dulcimer follow the fiddles one bar later, note for note, and together they make major chords (24-31).
THE SECOND TUNE (recorder, bars 12-19): a call over the snow, fourth up and back, one step lower each bar, the chords moving with it in parallel. It returns on top of the round.
Clock: the desk's bar 0 is the DROP (beat 10 = 4.48 s, after the narrator's 3.9 s). Before it: two beats of pick-up and two bars of tune."""
from scurvy import *
import band as _b, syph as _s, scurvy as _c
NAME, BPM, SW, UP, LENGTH, K = "SCURVY_V3_THE_WINTER_CURSE", 134, .565, 10, 60., 2
M = ["0 3 F#5 1. | 3 2 E5 .85 | 5 1 F#5 .85 | 6 2 A5 1. | 8 3 C#5 1. | 11 2 B4 .85 | 13 3 C#5 .95", "0 3 D5 1. | 3 2 C#5 .85 | 5 1 D5 .85 | 6 2 F#5 1. | 8 3 E5 1. | 11 2 C#5 .85 | 13 3 E5 .95"]; M += [M[0], "0 3 A5 1. | 3 2 G5 1. | 5 1 F#5 .85 | 6 2 E5 .95 | 8 8 F#5 1."]
ROUND = [M[0].replace("11 2 B4", "11 2 A4"), M[1], M[2].replace("11 2 B4", "11 2 A4"), M[3]]                                                              # one note bent so that leader and follower agree
N = ["0 3 A5 .95 | 3 5 D6 1. | 8 3 C#6 .95 | 11 5 A5 1.", "0 3 G#5 .95 | 3 5 C#6 1. | 8 3 B5 .95 | 11 5 G#5 1.", "0 3 F#5 .95 | 3 5 B5 1. | 8 3 A5 .95 | 11 2 F#5 .9 | 13 3 G#5 1.", "0 3 E5 .95 | 3 5 G#5 1. | 8 3 F#5 .95 | 11 5 G#5 1."]
N += [N[0], N[1], "0 3 F#5 .95 | 3 5 B5 1. | 8 3 A5 .95 | 11 5 G#5 1.", "0 3 F#5 1. | 3 2 E5 .9 | 5 9 F#5 1."]
DOT = "F#5 E5 F#5 A5 C#5 B4 C#5 D5 C#5 D5 F#5 E5 C#5 E5 A5 G#5".split(); DOTB = "F#1 F#1 F#1 F#1 A1 A1 A1 D2 D2 D2 D2 A1 A1 A1 D2 C#2".split()
REEL = ["F#5 F#5 E5 F#5 A5 F#5 E5 C#5 C#5 B4 C#5 E5 F#5 E5 C#5 B4", "D5 D5 C#5 D5 F#5 D5 C#5 A4 E5 D5 C#5 E5 A5 E5 C#5 E5", "F#5 F#5 E5 F#5 A5 F#5 E5 C#5 C#5 E5 F#5 A5 B5 A5 F#5 E5", "A5 G5 F#5 E5 F#5 A5 G5 E5 F#5 C#5 F#5 G#5 A5 B5 C#6 E6"]
CH = {"F#m": "F#3 C#4 F#4 A4", "D": "F#3 D4 A4 D5", "A": "E3 A3 E4 C#5", "E": "E3 B3 E4 G#4", "C#m": "E3 C#4 G#4 C#5", "G": "G3 D4 G4 B4", "Bm": "F#3 B3 F#4 D5"}
KIND = {-2.5: "pick", -2: "in", -1: "in", **{b: "A1" for b in range(4)}, **{b: "A2" for b in range(4, 8)}, **{b: "dot" for b in range(8, 11)}, **{b: "N" for b in range(11, 19)}, **{b: "reel" for b in range(19, 23)}, **{b: "round" for b in range(23, 31)}}
PM = [[(0, "F#m")], [(0, "D"), (8, "A")], [(0, "F#m")], [(0, "A"), (3, "G"), (8, "F#m")]]
PLAN = {-2.5: [(0, "F#m")], -2: PM[0], -1: PM[1], **{b: PM[b % 4] for b in range(8)}, 8: [(0, "F#m"), (12, "A")], 9: [(0, "A"), (5, "D")], 10: [(0, "D"), (1, "A"), (10, "D"), (13, "C#m")], **{b: [(0, c)] for b, c in zip(range(11, 19), ("D", "C#m", "Bm", "C#m", "D", "C#m", "Bm", "F#m"))}, **{b: PM[b - 19] for b in range(19, 23)}, 23: PM[0], 24: PM[1], 25: PM[1], 26: PM[3], 27: PM[3], 28: PM[1], 29: PM[1], 30: PM[3]}
hy = lambda r, a, c, r2=None: f"2 1.7 {r} 1. | 5 1.2 {r} .8 | 7 .8 {a} .85 | 10 1.7 {r2 or r} 1. | 13 1.2 {c} .85 | 15 .8 {r2 or r} .8"
BM = [hy("F#1", "C#2", "E2"), hy("D2", "D2", "C#2", "A1"), hy("F#1", "C#2", "E2"), "2 .9 A1 1. | 3 1.6 G1 1. | 5 1.2 G1 .8 | 7 .8 G1 .85 | 10 1.7 F#1 1. | 13 1.6 E2 .85"]; BM[1] = BM[1].rsplit(" | ", 1)[0]
BASS = {-2.5: "2 1.7 F#1 1. | 5 1.2 F#1 .8 | 7 .8 E2 .85", -2: BM[0], -1: " | ".join(BM[1].split(" | ")[:4]), **{b: BM[b % 4] for b in range(8)}, **{b: hy(*x) if b % 2 == 0 else hy(*x).rsplit(" | ", 1)[0] for b, x in zip(range(11, 19), (("D2", "A2", "D2"), ("C#2", "G#2", "B1"), ("B1", "F#2", "A1"), ("C#2", "G#2", "B1"), ("D2", "A2", "D2"), ("C#2", "G#2", "B1"), ("B1", "F#2", "A1"), ("F#1", "C#2", "E2")))},
        **{b: BM[b - 19] for b in range(19, 23)}, 23: BM[0], 24: BM[1], 25: BM[1], 26: BM[3], 27: BM[3], 28: BM[1], 29: BM[1], 30: BM[3] + " | 15 .8 E2 .85"}
for b in (19, 21, 23): BASS[b] = BASS[b].rsplit(" | ", 1)[0]                                                                    # the half step of the kick stands there
for i, n in enumerate(DOTB): b, st = 8 + 3 * i // 16, 3 * i % 16; BASS[b] = (BASS[b] + " | " if b in BASS else "") + f"{st} 2.2 {n} {1. if i % 2 == 0 else .9}"


def rhythm(D):
    for b, k in KIND.items():
        end = 8 if b == -2.5 else 16; hot = b >= 0; cut = lambda p: "".join(c if i < end else "." for i, c in enumerate(p.replace(" ", ""))); odd = int(b) % 2
        ks = [s for s in (0, 4, 8, 12) if s < end and not (b in (-1, 10) and s == 12)]; club(D, b, ks, 1., 51.9, dec=.10, click=.5)
        if odd and hot and k != "dot": club(D, b, [15], .55, 51.9, dec=.05, hold=.03)                                       # a half step before the next bar: the skip in the floor
        bigclap(D, b, [s for s in (4, 12) if s < end and not (b in (-1, 10) and s == 12)], 1., snare_=.35 if hot else 0., crowd=.9)
        hits(D, b, cut("9.6. 8.6. 9.6. 8.65" if hot else "8.5. 7.5. 8.5. 7.5."), "sleigh", "sleigh", 1., .35)                       # sleigh bells: the cold
        hits(D, b, cut({"dot": {8: "9..7 ..7. .8.. 7..7", 9: "..8. .7.. 8..7 ..7.", 10: ".8.. 7..7 ..8. .7.."}.get(b), "reel": "9.57 6.57 9.57 6.77"}.get(k, "9..6 .7.. 8..6 .7.5" if not odd else "9..6 .7.. 8..7 .776")), "fr_s", "frame", 1., -.2); davuls(D, b, cut("9... .... ..8. ...."), "frame", .8)
        hits(D, b, cut("..64 .464 ..64 .465" if hot else "..53 .353 ..53 .353"), "tabor", "tabor", 1., .12); hits(D, b, cut("...7 ..6. ...7 .6.."), "heel", "heel", 1., -.35)                            # heels on ice
        hits(D, b, cut("6475 6475 6475 6475" if hot else "5364 5364 5364 5364"), "maraca", "shk", 1., -.4); hat909(D, b, cut("..9. ..9. ..9. ..9."), .9 if hot else .7, .11, .1)
        if k in ("N", "reel", "round"): tick909(D, b, "5.35 5.35 5.35 5.35")
        if k in ("round", "reel"): hits(D, b, "..8. ..8. ..8. ..86", "tamb2", "tamb", 1., .45)
    for b, v in ((0, 1.), (4, .6), (8, .8), (11, 1.), (15, .6), (19, .9), (23, 1.), (27, .8)):                                          # sections are marked by feet and bells, not by an orchestra
        for i in range(4): D.add("feet", S.drum("stomp2", .95, pitch=-2, idx=i + b) * 10, D.t(b) + .006 * i, v * .6, (-.6, .5, -.2, .3)[i])
        for i in range(3): D.add("sleigh", S.drum("sleigh", .95, idx=i) * 10, D.t(b, i * 2), v * (1.4, 1., .7)[i], (-.5, .5, 0.)[i])
        D.add("crash", S.drum("piatti", .9) * 10, D.t(b), v * .8, .2)
    for b, st0, n in ((-1, 12, 6), (7, 12, 6), (10, 12, 6), (30, 12, 6)):                                                     # the skip in triplets: heels and frame drum
        for i in range(n): st = st0 + i * 2 / 3; tm = D.t(b) + st * D.beat / 4; D.add("heel", S.drum("heel", .6 + .35 * i / n) * 10, tm, 1.2 + .6 * i / n, (-.4, .4)[i % 2]); D.add("frame", S.drum("fr_s", .5 + .45 * i / n, pitch=i % 3) * 10, tm, .6 + .3 * i / n, .1)
    for i in range(8): D.add("heel", S.drum("heel", .6 + .045 * i) * 10, D.t(22, 8 + i), 1.2 + .08 * i, (-.4, .4)[i % 2]); D.add("frame", S.drum("fr_s", .5 + .06 * i, pitch=i % 3) * 10, D.t(22, 8 + i), .6 + .04 * i, .1)
    for b, L in ((3, ((11, .8, 3), (13, .85, 1), (15, .9, 0))), (14, ((13, .85, 2), (15, .9, 0))), (18, ((10, .8, 4), (11, .7, 4), (13, .85, 2), (14, .8, 1), (15, .95, 0))), (26, ((11, .8, 3), (13, .85, 1), (15, .9, 0)))):
        for st, v, q in L: D.add("frame", davul(v, D.k("dv"), q + 1.), D.t(b, st), .9, .3 if q else -.2)
    for b, d, v in ((0, .43, .7), (11, .40, .6), (23, .85, .9)): D.add("rise", swell(d, b + 5, 1500, 11000), D.t(b) - d - .004, v)
    L = basslines(D, BASS, gate=.95); subline(D, L, bal=.55, g=1.5, dec=.9, punch_=9, harm=.2)
    for i, (t, d, m, to, v) in enumerate(L): D.add("bass", deepbass(m, d, .55 + .45 * v), t); D.add("tagel", tagel(m + 12 if m < 38 else m, min(d + .05, .3), .5 + .5 * v, i), t - .004)
    return D


def triad(b, st, lo=66): c = sorted({(nn(x) % 12) for x in CH[[c for s, c in PLAN[b] if s <= st][-1]].split()}); o = sorted({lo + (p - lo) % 12 for p in c}); return o + [o[0] + 12]


def song():
    global nn
    mods = (_b, _s, _c); old = [m.nn for m in mods] + [nn]; up = lambda s_, f=old[0]: f(s_) + K
    for m in mods: m.nn = up
    nn = up
    try: return _song()
    finally:
        for m, f in zip(mods, old): m.nn = f
        nn = old[-1]


def _song():
    D = Band(NAME, BPM, SW, LENGTH, UP); D.t60, D.echo = 1.5, .75; rhythm(D)
    tune = {-2: M[0], -1: M[1], **{b: M[b % 4] for b in range(8)}, **{23 + i: (M if i in (0, 4) else ROUND)[i % 4] for i in range(8)}}
    pk = "4 2 C#6 .9 | 6 1 A5 .85 | 7 1 G#5 .85"; q = segs(D, {-2.5: pk, **tune}, 0, "lead", .97)
    for i, (y, t) in enumerate(nyckel(q)): D.add("fid", y, t - .012 + D.hum(.0012), 1. if t > D.t(0) - .1 else .9)
    for t, d, m, v, f in q:
        if t > D.t(0) - .1: D.add("frost", frost(m, min(d * .9, .34), .6 + .4 * v), t)
    ice = lambda t, d, m, v, i, g=1.: D.add("ice", dulcimer(m, d, v, i), t, g, (-.3, .3)[i % 2])
    for t, d, m, v, f in q:                                                        # the plucked strings double the tune from the second time on, an octave higher
        if D.t(4) - .1 < t < D.t(8) - .1 or t > D.t(23) - .1: ice(t, d, m, v * .8, D.k("ic"))
    for b in range(0, 4):                                                          # the first time they answer it: the echo from the ice
        for st, n in {0: ((14, "F#5"), (15, "C#6")), 1: ((14, "A5"), (15, "C#6")), 2: ((14, "F#5"), (15, "C#6")), 3: ((11, "C#5"), (12, "E5"), (13, "F#5"), (14, "A5"), (15, "C#6"))}[b]: ice(D.t(b, st), .25, nn(n), .9, D.k("ic")); D.note("ice", b, st, 1, nn(n), .8)
    # the recorder calls over the snow; the psaltery fills its long notes
    n = segs(D, {11 + i: N[i] for i in range(8)}, 0, "call", .97) + segs(D, {28: N[0], 29: N[0], 30: "0 3 C#6 .95 | 3 5 B5 1. | 8 7 A5 1."}, 0, "call", .97)
    for y, t in recorder([(t, d, m, v, f + (["g"] if d > .4 else [])) for t, d, m, v, f in n], bank="rec_a", st=.35, vib=.16): D.add("rec", y, t - .008, 1., -.1)
    for y, t in recorder([(t, d, m + 12, v, f) for t, d, m, v, f in n if D.t(15) - .1 < t < D.t(19) - .1], idx=1, bank="rec_s", st=.2): D.add("rec", y, t - .004, .35, .3)
    for t, d, m, v, f in n: D.add("frost", frost(m - 12, min(d * .8, .34), .8), t)
    for b in range(11, 19):
        c = triad(b, 0, 75)
        for j, st in enumerate((5, 6, 7, 13, 14, 15) if b != 18 else (7, 9, 10, 11, 13, 14, 15)): x = c[(0, 1, 2, 2, 1, 3, 2)[j]]; ice(D.t(b, st), .22, x, (.7, .8, .95)[j % 3], D.k("ic")); D.note("ice", b, st, 1, x, .8)
    s = segs(D, {15: "0 8 D5 | 8 8 F#5", 16: "0 8 E5 | 8 8 C#5", 17: "0 8 D5 | 8 8 D5", 18: "0 5 A4 | 5 9 C#5"}, 0, "second", .98)
    for y, t in sing(s, "violin", glide=.08): D.add("sing", y, t - .012, 1., .2)
    for y, t in sing(s, "kc_su", glide=.09, idx=1, vib=.12): D.add("sing", y, t - .006, .7, -.3)
    # the same tune in even dotted 8ths, sixteen notes over three bars
    for i, x in enumerate(DOT):
        b, st = 8 + 3 * i // 16, 3 * i % 16; t = D.t(b, st); m = nn(x); D.note("lead", b, st, 3, m, 1.); ice(t, .32, m, 1., i); D.add("fid", vsec(m, .16, 1., i) * 1.1, t - .010); D.add("frost", frost(m, .24, 1.), t); D.add("frost", frost(m + (5 if i in (11, 15) else 7), .16, .4), t)
    # the reel
    rl = []
    for b in range(19, 23):
        for st, x in enumerate(REEL[b - 19].split()):
            m = nn(x); a = (1., .72, .86, .74)[st % 4] if st not in (3, 6, 11) else 1.; t = D.t(b, st); D.note("lead", b, st, 1, m, a); D.add("fid", vsec(m, .085, a, st, body=.55, solo=1.15), t - .010); rl.append((t, a, m))
            if st % 2 == 0 or st in (3, 11): D.add("frost", frost(m, .10, a), t)
        for st, l, m, v, fl in line(M[b - 19]): ice(D.t(b, st), D.d(b, st, l), m, .9 * v, D.k("ic"))
    # the round: low strings and dulcimer one bar behind
    r = segs(D, {24 + i: ROUND[i % 4] for i in range(7)}, 0, "follower", .96)
    for i, (t, d, m, v, f) in enumerate(r): ice(t, d, m, 1., i, 1.15); D.add("low", vsec(m - 12, d, 1., i, "va") * 1.1, t - .008, 1., .15); D.add("low", play("kc_su", m - 12, d, 1., i, .06, None, .06, .008, tilt=False) * 7, t - .004, .8, .1); D.add("frost", frost(m - 12, min(d * .9, .3), .5), t)
    # the cold: open fifths on strings, breathing with the kick
    for b in KIND:
        if b == -2.5: continue
        for i, (st, c) in enumerate(PLAN[b]):
            e = PLAN[b][i + 1][0] if i + 1 < len(PLAN[b]) else 16; ms = [nn(x) for x in CH[c].split()][:3]
            strings(D, "pad", b, st, e - st, [m + (12 if m < 55 else 0) for m in ms], .8, att=.03, rel=.08)
            for p in ((2, 6, 10, 14) if b >= 0 else ()):
                if st <= p < e: D.add("pah", pizz(ms[1] + 12, .18, .8, p), D.t(b, p)); D.add("pah", pizz(ms[2] + 12, .18, .8, p + 1), D.t(b, p) + .004)
    for b, st, w, k in ((-2.5, 0, "beat and bass from the first sample, a run down", 3), (-2, 0, "HOOK: the limping tune, lean band for the narrator", 3), (-1, 12, "one beat of heels in triplets", 2), (0, 0, "DROP: the tune, echoes from the ice", 3), (3, 3, "the curse: G sharp freezes to G", 3), (4, 0, "again, with dulcimer", 2), (7, 3, "the curse", 2), (8, 0, "THE SLIDE: the tune in even dotted 8ths across the kicks", 3), (10, 12, "one beat of heels", 2), (11, 0, "SECOND TUNE: a recorder calls", 3), (15, 0, "strings sing below", 2), (19, 0, "THE REEL: the tune in 16ths", 3), (22, 3, "the curse", 2), (23, 0, "SECOND DROP: a round begins", 3), (24, 0, "low strings and dulcimer follow one bar behind", 3), (28, 0, "the recorder's call on top of the round", 3), (30, 3, "the curse, and back to the start", 2)): D.mark(b, st, w, k)
    return D


INTRO = dict(kick=-1., sub=-1.5, bass=-2.5, tagel=-2.5, fid=-3., hat=-1.5, ohat=-1.5, clap=-1.5, frame=-2., tabor=-1.5, sleigh=-1.5, pad=-3.)
T = dict(kick=-11.8, sub=-14.4, bass=-17.6, tagel=-21.5, clap=-17.8, snare=-23., sleigh=-29., frame=-22., tabor=-26.5, heel=-25.5, shk=-29., tamb=-29., roll=-23.5, ohat=-25., hat=-30., ride=-29.5, crash=-26., boom=-23., rise=-27.,
         fid=-15.8, ice=-20., rec=-16.4, sing=-24.5, pipe=-18.5, pad=-25.5, pah=-26., low=-19.5, feet=-21., frost=-19.)
FX = dict(kick=dict(mono=1, soft=-1), sub=dict(mono=1, lp=300, pump=.75, hold=.03, rel=.07), bass=dict(hp=95, lp=5000, mono=1, pump=.55, hold=.02, rel=.06), tagel=dict(hp=130, lp=7000, mono=1, pump=.3), clap=dict(soft=-4, room=.28, hp=380), snare=dict(soft=-3, room=.2), sleigh=dict(hp=3000, lp=12000, soft=-5, room=.08), frame=dict(hp=70, soft=-3, punch=3, room=.2, pump=.3), tabor=dict(hp=200, room=.1), heel=dict(hp=150, room=.15), shk=dict(hp=2500, lp=11000), tamb=dict(hp=3500, lp=11000), roll=dict(hp=170, room=.18), ohat=dict(hp=4200, lp=11500, soft=-6, pump=.25), hat=dict(hp=5500, lp=12000, soft=-5), ride=dict(hp=2500, lp=10500), crash=dict(hp=350, lp=10000, pump=.3), boom=dict(hp=28, lp=900, mono=1, pump=.5), rise=dict(hp=1200, lp=11000),
          fid=dict(hp=230, soft=-3, punch=2, room=.22, plate=.18, eq=[("peak", 2900, 1., -2.)]), frost=dict(hp=170, lp=9000, pump=.35, plate=.14, echo=.06), low=dict(hp=130, room=.15, plate=.12, soft=-4, pump=.2), feet=dict(hp=45, room=.25, punch=2, soft=-3), ice=dict(hp=450, lp=11000, soft=-4, plate=.22, echo=.14, room=.08), rec=dict(hp=350, lp=9500, room=.2, plate=.26, echo=.10), sing=dict(hp=170, plate=.25, room=.2, eq=[("peak", 2900, 1., -2.)]), pipe=dict(hp=250, room=.2, plate=.2, soft=-4, eq=[("peak", 3200, 1., -2.5)]), pad=dict(hp=200, lp=5000, pump=.9, hold=.05, rel=.2, plate=.2), pah=dict(hp=300, room=.12, plate=.12, pump=.2), drone=dict(hp=180, lp=4500, pump=.6, room=.1))
TONE = house(-4.5, 1.5); LUFS, CEIL = -12.5, -2.0
RIDES = dict(fid=[(19, 1.), (23, .5)], low=[(23, -1.)], ice=[(19, -1.), (23, -.5)], rec=[(28, -1.)])
LEADS = ["fid", "frost", "ice", "rec", "low"]
