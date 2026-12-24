"""SYPHILIS - THE GREAT IMITATOR, the song of the finished film: 134 BPM, 62.000 s. Loops into its own pick-up.
It plays song_full.py (the approved 60 s track, untouched) with the only two changes the user asked for on 2026-12-24:
  - at 14.55 s the closing hit of the 15 s preview is gone (its G minor chord, cymbal, big drum, two glasses): bar 9 begins like any other bar, the groove runs through;
  - the cure has two bars instead of one (bar 34 is new), so that the last captions can be read: 62 s.
Everything else is the same recording: the same notes, takes and tiny delays."""
from syph import *
import song_v1 as V1, song_full as F
BPM, SW, UP, LENGTH = 134, .5, .5, 62.
NAME = "SYPHILIS_FILM_SOUNDTRACK_62S"
KN, gal, NM = F.KN, F.gal, F.NM
TUNE33 = KN("B5", "C6", "B5", "A5 B5 D6 F#5")
UNDER = {33: "0 5.6 G3 .9 | 6 5.6 B3 .95 | 12 1.7 A3 1. | 14 1.8 F#3 1."}
BASS = {33: gal("G1", "12 1.7 D2 1. | 14 1.8 F#1 1. >G1", "C2"), 34: "0 2.8 G1 1."}
F.PLAN[33] = [(0, "G"), (8, "C"), (12, "D7")]; F.PLAN[34] = [(0, "G")]


def until(t1, fn):
    """runs fn; whatever it places after t1 is not placed. The performance before t1 stays the same, because every take is still drawn"""
    keep = Band.add; Band.add = lambda self, bus, x, t, *q, **k: None if t > t1 else keep(self, bus, x, t, *q, **k)
    try: return fn()
    finally: Band.add = keep


def cure2(D):
    """bar 34: the same band once more in G major, one step higher; bar 35: the hit"""
    b = 33; t0 = D.t(33) - .002; i = int(t0 * SR); r = np.linspace(1, 0, 96)[:, None]
    for q in ("sub", "synb"): D.bus[q][i - 96: i] *= r; D.bus[q][i:] = 0.
    thump(D, b, [0, 4, 8, 12], 1., f1=49); smack(D, b, [4, 12], 1., .85, 1.)
    hits(D, b, "..52.4.6.352.465", "sn_g", "ghosts", 1.1, .06); hits(D, b, "...7..67..7..6.7", "wood", "heels", 1., -.38, pitch=-3); hats(D, b, "6.746.746.746.75", "hh_c", "hat", -.25); hats(D, b, "..9...9...9...9.", "hh_o", "ohat", .18, .12, 1.); hits(D, b, "5377537753775377", "tamb2", "tamb", 1., .42)
    for k in range(8): D.add("ghosts", S.drum("sn", .45 + .07 * k) * 10, D.t(33, 12 + k * .5) + D.hum(.0015), .8 + .12 * k, .06)
    D.add("crash", S.drum("piatti", .99) * 10, D.t(34), 1., -.1); D.add("boom", S.drum("gran", .9, idx=5) * 10, D.t(34), 1., 0.)
    L = basslines(D, BASS); subline(D, L, bal=.55, g=1.6, dec=1.1, punch_=10, harm=.25); synthbass(D, "full_growl", V1.GROWL, L, bend=bends(L), vel=lambda v: .55 + .45 * v)
    stack = []; F.play_tune(D, b, TUNE33, top=True, stack=stack); F.chugs(D, b); F.gaps(D, b); F.runs(D, b); synthbass(D, "full_stack", V1.STACK, sorted(stack), "stack", br=2)
    for y, t in sing(lines(D, UNDER), "tbn_s", glide=.07): D.add("count", y, t - .008, .8, -.3)
    for y, t in sing(lines(D, UNDER), "kc_su", glide=.07, idx=2, bite="kc_st"): D.add("count", y, t - .008, .7, .1)
    for b_, st, l, a in ((33, 8, 1.7, "G3 C4 E4"), (33, 12, 1.7, "A3 D4 F#4"), (34, 0, 2.6, "G3 D4 B4")): section(D, "brass", ["tbn", "horn_st", "tbn"] if l < 2 else ["tbn_s", "tbn", "tbn_s"], b_, st, l, [nn(x) for x in a.split()], 1., .5, 0, "brass", .5)
    thump(D, 34, [4], .95, f1=49); thump(D, 34, [0], 1.05, f1=49, dec=.16, length=.5); smack(D, 34, [0], 1.)
    for q, bk, bus in (("B4", "va", "vas"), ("D5", "vn", "vns"), ("G5", "vn", "vns"), ("B5", "vn", "vns"), ("G6", "vn", "top")): D.add(bus, vsec(nn(q), .30, 1., 3, bk, body=.8), D.t(34) - .010, .85)
    D.add("chug", chug([43, 50], .22, 1., 3), D.t(34) - .008); D.note("lead", 34, 0, 2, nn("B5"), 1.); [D.add("hpg", hpsi(nn(m), .45, 1., four=.5), D.t(34) + .007 * k, .8) for k, m in enumerate(("G3", "D4", "G4", "B4", "D5", "G5"))]
    D.add("glass", crystal(nn("G6"), 1.2, 2, .5), D.t(34, 1.5), 1.2, .3); D.add("glass", crystal(nn("B6"), .9, 3, .5), D.t(34, 2.5), 1., -.4)


def song():
    """-> (the full desk, the desk of the approved preview)"""
    tm = Band("t", BPM, SW, LENGTH, UP); e8, e33 = tm.t(8) - .05, tm.t(33) - .03
    D0 = until(e8, V1.song); D = Band(F.NAME, BPM, SW, LENGTH, UP); D.name = NAME; D.t60, D.echo = D0.t60, D0.echo          # the name seeds the small delays, so it has to be the old one
    for b, x in D0.bus.items(): y = np.zeros((D.n, 2)); y[: len(x)] = x; D.bus[b] = y
    cut = int((D.t(8) - .001) * SR); [D.bus[b].__setitem__(slice(cut, None), 0.) for b in ("sub", "synb")]
    D.kicks = [k for k in D0.kicks if k < e8]; D.log = {k: [q for q in v if not (isinstance(q, dict) and q.get("t", 0) > e8)] for k, v in D0.log.items()}; D.marks = [m for m in D0.marks if m["t"] < 14.5]
    until(e33, lambda: (F.rhythm(D), F.band_(D))); D.kicks = [k for k in D.kicks if k < e33]; D.log = {k: [q for q in v if not (isinstance(q, dict) and q.get("t", 0) > e33)] for k, v in D.log.items()}
    thump(D, 8, [0], 1., f1=49); cure2(D)
    for b, st, w, k in ((8, 0, "the sore heals: the tune in B flat major, no break", 2), (11, 12, "the infected note is back", 2), (12, 0, "rash: the knocks become an itch", 3), (13, 0, "a semitone higher: A flat", 2), (15, 0, "chromatic climb", 2), (16, 0, "everyone on one note", 3), (16, 8, "stop: fan, hands", 2), (17, 0, "FALSE RECOVERY: the waltz in E flat major", 3), (20, 8, "the floor tilts back", 2), (21, 0, "YEARS PASS: a clock, the harpsichord alone", 3), (23, 0, "the violins are back", 2), (24, 12, "stop: fan, hands", 3), (25, 0, "LATE DISEASE: the whole song stands on the infected note", 3), (26, 12, "the next semitone", 2), (28, 12, "the next semitone", 2), (29, 0, "THE SAME MIRROR: a solo violin", 3), (31, 8, "it rises", 2), (32, 0, "CURABLE: G major", 3), (33, 0, "the cure goes on", 1), (34, 0, "final hit; two glasses; loops", 3)): D.mark(b, st, w, k)
    S.reset(); return D, V1.song()                                       # the approved preview as it was: the mixer measures its levels on it


T, FX, LEADS = F.T, F.FX, F.LEADS
