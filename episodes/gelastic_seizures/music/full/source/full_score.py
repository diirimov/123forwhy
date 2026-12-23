"""GELASTIC SEIZURES - THE LAUGHING GROOVE, full version. 136 BPM x 34 bars = 60.000 s, a seamless loop.

Bars 1-8 are the approved preview, note for note (same seeds, same samples). Everything after it is built from
the same hook rhythm, the same instruments and the same trick: the ground under the smile changes.

 bar (0-based)  time          film                       music
 0-7            0.00-14.12    hook, title, dinner        the approved 8 bars; the hole at 13.24 s = "something is wrong"
 8-10           14.12-19.41   something is wrong         the hook starts on the wrong chord (Ebm) and the giggle keeps going
 11-15          19.41-28.24   it keeps happening         call and response, darbuka, tambourine; one laugh per scene
 16-20          28.24-37.06   the night                  thinned: kick, bass, log drum, kalimba hook an octave down
 21-25          37.06-45.88   the diagnosis              groove back, 16th marimba machine, descending answer
 26-29          45.88-52.94   inside his experience      everything; double-time laughs
 30-33          52.94-60.00   the ending                 the hook comes home; hole + pickup lead into bar 1
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.normpath(os.path.join(HERE, "..", "..", "hooks", "source")))
import song as _song
_song.LENGTH = 60.0
_song.N = int(60 * _song.SR)
import instruments as I
import cp_inst as C
import gs_inst as G
import gs_laughs as L
import hook_1 as V1
from hook_1 import H1, H2, H3, H4, R2, R2B, LOW, LOW2, HI, HI2, SWING, BPM
from parts import melody, doubled, hits, kick4, Human
from cp_song import Song

CH = dict(V1.CH, **{"Gm/": (31, [67, 70, 74, 79])})
# call (hook rhythm) / response (marimba + whistle)
K1 = [(0, 2, 79), (2, 1, 79, .8), (3, 2, 75, .85), (5, 1, 79, .85), (6, 2, 84)]
K2 = [(0, 2, 78), (2, 1, 78, .8), (3, 2, 74, .85), (5, 1, 78, .85), (6, 2, 81)]
K3 = [(0, 2, 79), (2, 1, 79, .8), (3, 2, 75, .85), (5, 1, 79, .85), (6, 2, 82)]
A1 = [(8, 1, 82), (9, 1, 81, .8), (10, 2, 79, .9), (12, 1, 74, .8), (13, 1, 79, .9), (14, 2, 82, .95)]
A2 = [(8, 1, 84), (9, 1, 82, .8), (10, 2, 79, .9), (12, 1, 75, .8), (13, 1, 78, .9), (14, 2, 79, .95)]
A3 = [(8, 1, 87), (9, 1, 85, .8), (10, 2, 82, .9), (12, 1, 78, .8), (13, 1, 82, .9), (14, 2, 85, .95)]
# climax: the hook with every gap filled
X1 = [(0, 1, 79), (1, 1, 79, .6), (2, 1, 79, .85), (3, 2, 74, .85), (5, 1, 79, .85), (6, 2, 82), (8, 2, 81, .95), (10, 1, 81, .8), (11, 1, 78, .85), (13, 1, 81, .8), (14, 2, 82, .9)]
X2 = [(0, 1, 79), (1, 1, 79, .6), (2, 1, 79, .85), (3, 2, 74, .85), (5, 1, 79, .85), (6, 2, 84), (8, 2, 82, .95), (10, 1, 81, .8), (11, 1, 79, .85), (13, 1, 82, .8), (14, 2, 86, .95)]
X3 = [(0, 1, 78), (1, 1, 78, .6), (2, 1, 78, .85), (3, 2, 75, .85), (5, 1, 78, .85), (6, 2, 82), (8, 2, 80, .95), (10, 1, 80, .8), (11, 1, 77, .85), (13, 1, 82, .8), (14, 2, 87, .95)]
# diagnosis: the answer walks down
D1 = [(0, 2, 82), (2, 1, 81, .8), (3, 2, 79, .85), (5, 1, 74, .85), (6, 2, 79), (8, 2, 79, .95), (10, 1, 75, .8), (11, 1, 72, .85)]
D2 = [(0, 2, 82), (2, 1, 80, .8), (3, 2, 78, .85), (5, 1, 75, .85), (6, 2, 78), (8, 2, 78, .95), (10, 1, 75, .8), (11, 1, 74, .85), (13, 1, 78, .85), (15, 1, 78, .9)]
END = [p for p in H4 if p[0] < 8] + [(12, 1, 74, .85), (13, 1, 75, .88), (14, 1, 77, .92), (15, 1, 78, 1.0)]
half = lambda ph: [p for p in ph if p[0] < 8]

#        chords       lead   answer level flags
BARS = {
    8: ("Ebm|Ebm", H3), 9: ("D9|D9", H4), 10: ("Gm|D7", H1), 11: ("Ebm|D9", half(H3) + [(8, 2, 82, .95), (10, 1, 81, .8), (11, 1, 78, .85), (12, 1, 75, .8), (13, 1, 78, .85), (14, 1, 81, .9), (15, 1, 78, .9)]),
    12: ("Cm|Gm", K1), 13: ("D7|Cm", K2), 14: ("Cm|Ebm", K3), 15: ("D9|D9", H4),
    16: ("Gm|Gm", half(H1)), 17: ("Gm|Cm", H2), 18: ("Ebm|Ebm", H3), 19: ("D9|D9", half(H4) + [(8, 3, 82, .9), (12, 3, 78, .8)]), 20: ("Gm|D7", H1),
    21: ("Gm|Cm", H2), 22: ("Gm|Cm", D1), 23: ("Ebm|D9", D2), 24: ("Gm|Cm", D1), 25: ("Ebm|D9", D2),
    26: ("Gm|D7", X1), 27: ("Gm|Cm", X2), 28: ("Ebm|Ebm", X3), 29: ("D9|D9", H4),
    30: ("Gm|D7", H1), 31: ("Gm|Cm", H2), 32: ("Ebm|Ebm", H3), 33: ("D9|D9", END),
}
ANS = {12: A1, 13: A2, 14: A3}


def build(laughs=True):
    # the approved opening: same score, only its closing chord is taken away
    s = V1.build()
    s.name, s.title = "GELASTIC_SEIZURES_FULL_SOUNDTRACK", "GELASTIC SEIZURES - THE LAUGHING GROOVE"
    t8 = s.t(8, 0)
    return s, t8


def opening():
    """V1.build() with the ending (everything written at or after bar 9) suppressed."""
    lim = {}
    orig, run0 = Song.add, L.run

    def add(self, track, y, t, pan=0.0, gain=1.0):
        if t >= self.t(8, 0) - 1e-6 and track not in ("impact", "crash"):
            return
        orig(self, track, y, t, pan=pan, gain=gain)

    def run(song, track, names, bar, *a, **k):
        if bar < 8:
            run0(song, track, names, bar, *a, **k)
    Song.add, L.run = add, run
    try:
        s = V1.build()
    finally:
        Song.add, L.run = orig, run0
    s.kicks = [k for k in s.kicks if k < s.t(8, 0) - 1e-6]
    for ly in s.notes:
        s.notes[ly] = [n for n in s.notes[ly] if n["t"] < s.t(8, 0) - .01]
    return s


def full():
    s = opening()
    s.name, s.title = "GELASTIC_SEIZURES_FULL_SOUNDTRACK", "GELASTIC SEIZURES - THE LAUGHING GROOVE"
    KW = dict(tune=49.0, start=215, p_tau=.023, hold=.045, decay=.155, drive=2.0, click=.22, knock=.17, knock_hz=1700)
    h = Human(23)
    for b in range(8, 34):
        c, ph = BARS[b]
        a = c.split("|")
        s.chord(b, 0, a[0]); s.chord(b, 8, a[1])
        montage, night, diag, climax, end = 11 <= b <= 15, (b == 16 or 17 <= b <= 20), 21 <= b <= 25, 26 <= b <= 29, b >= 30
        hole = (8, 12) if b == 33 else None
        def is_night(x):
            return 17 <= b <= 20 or (b == 16 and x >= 8)
        live = [x for x in range(16) if not (hole and hole[0] <= x < hole[1])]
        day = [x for x in live if not is_night(x)]
        nt = [x for x in live if is_night(x)]
        kick4(s, b, vel=.9 if 17 <= b <= 19 else 1.0, **KW)
        # ---- drums
        hits(s, "clap", I.clap, b, [(x, .55 if is_night(x) else 1.0) for x in (4, 12) if not (17 <= b <= 18)], seed=1, tail=.1, tone=1300)
        hits(s, "cajon", G.perc, b, [z for z in [(4, .8), (12, .8), (7, .3), (15, .4)] if z[0] in live], seed=2, kind="cajon", decay=.09, hp=160)
        hits(s, "ohat", I.ohat, b, [(x, .85) for x in (2, 6, 10, 14) if x in day or (b in (19, 20) and x in live)], seed=3, length=.16)
        hits(s, "shaker", I.shaker, b, [(x, (.55, .4, .8, .5)[x % 4] * (.8 if x in nt else 1)) for x in live], seed=5)
        cg = [(1, .35, "conga_mute"), (2, .8, "conga"), (4, .45, "quinto_mute"), (6, .85, "conga"), (7, .7, "tumba"),
              (9, .35, "conga_mute"), (10, .8, "quinto"), (11, .55, "quinto"), (14, .9, "tumba"), (15, .6, "tumba")]
        if b % 2:
            cg = [(1, .4, "conga_mute"), (3, .8, "quinto"), (4, .45, "quinto_mute"), (6, .8, "conga"), (8, .5, "quinto_mute"),
                  (9, .75, "quinto"), (11, .85, "conga"), (13, .6, "conga"), (14, .9, "tumba"), (15, .7, "conga")]
        for x, v, k in cg:
            if x in day or (b >= 19 and x in nt):
                s.add("conga", G.perc(v * h.v(), b * 5 + x, k, decay=.13), s.t(b, x) + h.ms(2.5), pan=-.35 if "q" in k else .3)
        for x, v, k in [(0, .9, "slit_l"), (3, .75, "slit_h"), (6, .85, "slit_h"), (10, .85, "slit_l"), (12, .7, "slit_h"), (14, .65, "slit_l")]:
            if x in live:
                s.add("slit", G.perc(v, b + x, k, decay=.12, hp=150), s.t(b, x) + h.ms(2), pan=.45 if k[-1] == "h" else -.45)
        for x in range(1, 16, 2):
            if x in day:
                s.add("bongo", G.perc(.55 if x % 4 == 3 else .35, b * 3 + x, "bongo_h" if x % 4 == 3 else "bongo_hm", decay=.07, hp=200), s.t(b, x) + h.ms(2.5), pan=.55)
        for x in (2, 5, 10, 13):
            if x in day:
                s.add("frame", G.perc(.7, b + x, "frame_h", decay=.08, hp=250), s.t(b, x) + h.ms(2.5), pan=-.55)
        if montage or climax or end or b in (24, 25):
            hits(s, "tamb", I.tamb, b, [(x, .8 if x % 4 == 2 else .35) for x in live], seed=7)
        if montage or climax:                              # new: darbuka, the restless hand
            for x, v, k in [(0, .8, "darb_d"), (3, .6, "darb_t"), (4, .45, "darb_t"), (6, .8, "darb_d"), (7, .5, "darb_t"),
                            (10, .75, "darb_t"), (11, .5, "darb_t"), (13, .55, "darb_t"), (14, .8, "darb_d")]:
                s.add("darb", G.perc(v * h.v(), b + x, k, decay=.12, hp=170), s.t(b, x) + h.ms(2), pan=-.2 if k[-1] == "t" else .15)
        if diag:                                           # new: a woodblock clock, dry and clinical
            for x, v in [(0, .7), (3, .45), (6, .7), (8, .45), (11, .7), (14, .5)]:
                s.add("wood", G.perc(v, b + x, "wood", decay=.05, hp=500, lp=5200), s.t(b, x) + h.ms(1), pan=.35 if x % 2 else -.1)
        # ---- bass
        for hf, nm in enumerate(a):
            if hole and hf:
                continue
            root = CH[nm][0]
            rf = (LOW if hf == 0 else LOW2) if root < 37 else (HI if (hf == 0 or nm == "Ebm") else HI2)
            if 17 <= b <= 18:
                rf = [z for z in rf if z[0] in (2, 6, 5)]
            for x, ln, iv, v, bo, be in rf:
                m, t, d = root + iv, s.t(b, x + 8 * hf) + h.ms(1), s.dur(b, x + 8 * hf, ln) * .9
                s.add("bass", C.bass_elastic(m, d, v, boing=bo, bend=be, bright=1.1 if not is_night(x + 8 * hf) else .75), t)
                s.note("bass", t, m, d, v)
        # ---- interlock
        steps = range(16) if diag else (0, 3, 6, 8, 11, 14)
        for k, x in enumerate(steps):
            if x in live:
                v4 = CH[a[x // 8]][1]
                idx = (0, 2, 1, 3, 1, 2, 0, 2)[k % 8] if diag else (0, 2, 1, 0, 2, 1)[k]
                s.add("marimba", C.marimba(v4[idx], s.dur(b, x, 2.0 if diag else 2.5), (.72 if x % 8 == 0 else .5 if diag and x % 2 else .58)), s.t(b, x) + h.ms(2), pan=-.3)
        for x in live:
            if x % 2:
                v4 = CH[a[x // 8]][1]
                s.add("kalimba", C.kalimba(v4[(x // 2) % 3 + 1], .3, .5), s.t(b, x) + h.ms(3), pan=.5 if x % 4 == 1 else -.5)
        # ---- hook
        if 17 <= b <= 19:                                  # the night: same tune, small and low
            melody(s, "lead", G.pluck_grin, b, ph, vel=.72, legato=.86, hum=h, layer="lead", transpose=-12)
            doubled(s, "night", C.kalimba, b, ph, vel=.8, transpose=0, pan=.1, length_scale=1.4)
        else:
            melody(s, "lead", G.pluck_grin, b, ph, legato=.86, hum=h, layer="lead")
        if b in ANS:
            doubled(s, "answer", C.marimba, b, ANS[b], vel=1.0, pan=-.15, layer="answer", length_scale=1.2)
            melody(s, "whistle", G.whistle, b, ANS[b], vel=.85, legato=.8, hum=h, layer="whistle", pan=.25, transpose=12)
        if montage and b not in ANS or climax or end:
            doubled(s, "lead_hi", C.marimba, b, ph, vel=.8, transpose=12, pan=.2, length_scale=1.2)
    W = lambda b, r, **k: melody(s, "whistle", G.whistle, b, r, legato=.82, hum=h, layer="whistle", pan=.25, **k)
    W(10, [(12, 1, 86), (13, 1, 87, .85), (14, 2, 86, .95)])
    W(20, [(6, 2, 86, .6), (12, 1, 86, .8), (13, 1, 87, .8), (14, 2, 90, .9)])
    for b in (22, 24):
        W(b, [(12, 1, 86, .9), (13, 1, 84, .8), (14, 2, 82, .9)])
    W(25, [(12, 1, 87, .9), (13, 1, 86, .85), (14, 1, 87, .9), (15, 1, 90, 1.0)])
    for b, r in ((26, [(6, 2, 86, .8), (8, 2, 84, .75)]), (27, [(6, 2, 87, .8), (8, 2, 86, .75), (14, 2, 91, 1)]),
                 (28, [(6, 2, 87, .8), (8, 2, 85, .75), (14, 2, 90, 1)]), (29, [(0, 1, 84, .7), (2, 1, 84, .7), (5, 1, 87, .8), (6, 2, 90, .9)]),
                 (30, [(6, 2, 86, .8), (8, 2, 84, .75)]), (31, R2B), (32, [(6, 2, 87, .8), (8, 2, 85, .75)]), (33, [(0, 1, 84, .7), (2, 1, 84, .7), (5, 1, 87, .8), (6, 2, 90, .9)])):
        W(b, r)
    # ---- laughter: the same boy, the same giggle. Insertion points = every run below.
    k = dict(semis=1.1)
    R = lambda bar, names, steps, vel, vels, label, tr="laugh_a": L.run(s, tr, names, bar, steps, vel, vels, label=label, **k)
    D6 = [8, 9.5, 11, 12.5, 14, 15.5]
    R(8, ["g3", "g4", "g5", "g6", "g7", "g9"], D6, .95, [.8, 1, .95, .9, .85, .75], "the others have stopped; he has not")
    R(9, ["g4", "g5", "g10"], [12, 13.5, 15], .95, [1, .9, .8], "he keeps laughing")
    R(10, ["g9", "g10", "g11"], [12, 13.5, 15], .85, [1, .85, .7], "over his mother's silence")
    R(11, ["g2", "g3", "g4"], [12, 13.5, 15], 1, [.8, .95, 1], "A classroom")
    R(13, ["g3", "g4", "g5"], [4, 5.5, 7], .95, [.9, 1, .85], "B breakfast")
    R(14, ["g5", "g6", "g7"], [4, 5.5, 7], .95, [1, .9, .8], "C school bus")
    R(15, ["g3", "g4", "g5", "g6", "g7", "g8"], D6, 1, [.8, 1, .95, .95, .85, .75], "D asleep")
    R(17, ["g3", "g4", "g5"], [4, 5.5, 7], .6, [.8, 1, .85], "heard through the wall", "laugh_far")
    R(18, ["g5", "g6", "g7", "g8"], [4, 5.5, 7, 8.5], .75, [1, .9, .85, .75], "closer, in the hallway", "laugh_far")
    R(19, ["g4", "g5", "g10"], [4, 5.5, 7], .85, [1, .9, .7], "in the room; it ends")
    R(25, ["g3", "g4", "g5"], [8, 9.5, 11], 1.3, [.8, 1, .85], "the focus fires")
    R(26, ["g3", "g4", "g5", "g6", "g7", "g8"], D6, 1.7, [.8, 1, .95, .95, .85, .75], "he hears himself")
    R(27, ["g9", "g10", "g11"], [12, 13.5, 15], 1.6, [1, .95, .85], "again")
    R(28, ["g3", "g4", "g5", "g6", "g7", "g8"], D6, 1.8, [.8, 1, .95, .95, .85, .75], "cannot stop")
    R(29, ["g4", "g5", "g10", "g11"], [8, 9.5, 11, 12.5], 1.9, [1, .95, .9, .8], "climax")
    R(31, ["g2", "g3", "g4"], [12, 13.5, 15], .9, [.8, .95, 1], "it begins again at dinner")
    R(33, ["g4", "g5", "g10"], [8, 9.5, 11], 1.1, [1, .95, .9], "alone in the hole, loops to the first frame")
    # ---- transitions
    def fill(b, n=6, kind="bongo"):
        for i, x in enumerate((12, 13, 14, 14.5, 15, 15.5)[-n:]):
            k = (("bongo_h", "bongo_l") if kind == "bongo" else ("darb_t", "darb_d"))[i % 2]
            s.add("fill", G.perc(.55 + .08 * i, i, k, decay=.09, hp=130), s.t(b, x), pan=.3 - .12 * i)
        s.add("rev", I.reverse_cymbal(s.t(b + 1, 0) - s.t(b, 13), .6), s.t(b, 13))
    fill(10); fill(11, 4, "darb"); fill(15); fill(20); fill(25); fill(27, 4, "darb"); fill(29); fill(33)
    for b, x, v in ((11, 0, .8), (12, 0, .6), (16, 8, .55), (21, 0, .8), (26, 0, .9), (30, 0, .75)):
        s.add("impact", I.sub_boom(.8 * v / .8, f0=96, f1=49), s.t(b, x)); s.add("crash", I.crash(.75 * v / .8, idx=1), s.t(b, x))
    # the title: a strong accent already in bar 3 of the approved score is doubled by a low bell-like marimba octave
    for i, (b, nm) in enumerate(((0, "HOOK"), (2, "TITLE"), (3.5, "DINNER"), (7.5, "SOMETHING IS WRONG"), (11, "MONTAGE"), (16.5, "NIGHT"),
                                 (21, "DIAGNOSIS"), (26, "INSIDE"), (30.5, "ENDING"))):
        s.section(int(b), nm, ""); s.sections[-1]["t"] = round(s.t(int(b), (b % 1) * 16), 4); s.sections[-1]["bar"] = b + 1
    s.final_t = 60.0
    return s


MIX = dict(V1.MIX)
MIX.update({
    "darb": dict(g=-8.5, room=-12, ld=3), "wood": dict(g=-13, room=-14, plate=-16),
    "answer": dict(g=-6.5, sc=1.5, rel=.1, plate=-14, dly=-18, ld=3),
    "night": dict(g=-7, hp=200, plate=-10, dly=-15, ld=3),
    "laugh_far": dict(g=4.5, plate=-6, dly=-18, hp=250, eq=((3200, .7, -7), (900, .8, 2))),
})
DELAY = V1.DELAY
