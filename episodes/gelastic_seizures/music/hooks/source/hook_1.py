"""01 THE LAUGHING GROOVE - 136 BPM, G minor, light 16th shuffle.

The smile that slips. An eight-note plucked phrase repeats G-G-D-G over Gm; then the SAME phrase comes back with
its G pushed down to G flat over E flat minor (a chord that does not belong to the key), and down there it stays
through D7(b9). Nothing in the rhythm changes, only the ground under it.
Beat 4 of each phrase is left open: the giggle takes it on a dotted-16th pulse, its natural speed.
Bars 1-4 hook | 5-8 hook lifted (octave, whistle harmony, tambourine, laughter inside the hook), hole in bar 8,
final hit 14.118 s, one small giggle left over.
"""
import instruments as I
import cp_inst as C
import gs_inst as G
import gs_laughs as L
from parts import melody, doubled, hits, kick4, Human
from cp_song import Song

BPM, SWING = 136, .53
#       step len midi vel
H1 = [(0, 2, 79), (2, 1, 79, .8), (3, 2, 74, .85), (5, 1, 79, .85), (6, 2, 82), (8, 2, 81, .95), (10, 1, 81, .8), (11, 1, 78, .85)]
H2 = [(0, 2, 79), (2, 1, 79, .8), (3, 2, 74, .85), (5, 1, 79, .85), (6, 2, 84), (8, 2, 82, .95), (10, 1, 81, .8), (11, 1, 79, .85)]
H3 = [(0, 2, 78), (2, 1, 78, .8), (3, 2, 75, .85), (5, 1, 78, .85), (6, 2, 82), (8, 2, 80, .95), (10, 1, 80, .8), (11, 1, 77, .85)]
H4 = [(0, 2, 78), (2, 1, 78, .8), (3, 2, 74, .85), (5, 1, 78, .85), (6, 2, 84), (8, 2, 82, .95), (10, 1, 81, .8), (11, 1, 78, .85),
      (13, 1, 75, .8), (14, 1, 74, .8), (15, 1, 78, .9)]
HOOK = [H1, H2, H3, H4]
R2 = [(12, 1, 86), (13, 1, 87, .85), (14, 2, 86, .95)]          # whistle replies
R2B = [(12, 1, 86), (13, 1, 87, .85), (14, 1, 86, .9), (15, 1, 91, 1.0)]
R3 = [(4, 1, 90, .7), (12, 1, 87), (13, 1, 85, .85), (14, 2, 82, .95)]
CH = {"Gm": (31, [67, 70, 74, 79]), "D7": (38, [66, 69, 72, 78]), "Cm": (36, [67, 72, 75, 79]),
      "Ebm": (39, [66, 70, 75, 78]), "D9": (38, [66, 72, 75, 78])}
PLAN = ["Gm|D7", "Gm|Cm", "Ebm|Ebm", "D9|D9"] * 2
# elastic bass: (step, len, interval, vel, boing, bend); low roots bounce to the octave, high ones stay down
LOW = [(0, 1, 0, .7, 0, 0), (2, 1, 12, 1, 2.5, 0), (3, 1, 0, .6, 0, 0), (5, 1, 7, .7, 0, 0), (6, 2, 12, .95, 2, 0)]
LOW2 = [(2, 1, 12, 1, 2.5, 0), (3, 1, 0, .6, 0, 0), (5, 1, 12, .75, 0, 0), (6, 1, 10, .8, 0, 0), (7, 1, 7, .75, 0, 0)]
HI = [(1, 1, 0, .55, 0, 0), (2, 1, 0, 1, 3, 0), (3, 1, 12, .55, 0, 0), (5, 1, 0, .7, 0, 0), (6, 2, 0, .95, 0, 1.5)]
HI2 = [(2, 1, 0, 1, 3, 0), (3, 1, 12, .55, 0, 0), (5, 1, 0, .75, 0, 0), (6, 1, 4, .8, 0, 0), (7, 1, 7, .8, 0, 0)]


def build():
    s = Song("01_THE_LAUGHING_GROOVE", "THE LAUGHING GROOVE", BPM, swing=SWING, key="G minor (E flat minor intrusion)")
    KW = dict(tune=49.0, start=215, p_tau=.023, hold=.045, decay=.155, drive=2.0, click=.22, knock=.17, knock_hz=1700)
    h = Human(11)
    for b, c in enumerate(PLAN):
        a = c.split("|")
        s.chord(b, 0, a[0]); s.chord(b, 8, a[1])
        hole = b == 7                                   # bar 8 beat 3: everybody stops but the kick and the laugh
        kick4(s, b, **KW)
        live = [x for x in range(16) if not (hole and 8 <= x < 12)]
        hits(s, "clap", I.clap, b, [x for x in (4, 12)], seed=1, tail=.1, tone=1300)
        hits(s, "cajon", G.perc, b, [(4, 1), (12, 1), (7, .3), (15, .4)] if not hole else [(4, 1)], seed=2, kind="cajon", decay=.09, hp=160)
        hits(s, "ohat", I.ohat, b, [(x, .85) for x in (2, 6, 10, 14) if x in live], seed=3, length=.16)
        hits(s, "shaker", I.shaker, b, [(x, (.55, .4, .8, .5)[x % 4]) for x in live], seed=5)
        cg = [(1, .35, "conga_mute"), (2, .8, "conga"), (4, .45, "quinto_mute"), (6, .85, "conga"), (7, .7, "tumba"),
              (9, .35, "conga_mute"), (10, .8, "quinto"), (11, .55, "quinto"), (14, .9, "tumba"), (15, .6, "tumba")]
        if b % 2:
            cg = [(1, .4, "conga_mute"), (3, .8, "quinto"), (4, .45, "quinto_mute"), (6, .8, "conga"), (8, .5, "quinto_mute"),
                  (9, .75, "quinto"), (11, .85, "conga"), (13, .6, "conga"), (14, .9, "tumba"), (15, .7, "conga")]
        for x, v, k in cg:
            if x in live:
                s.add("conga", G.perc(v * h.v(), b * 5 + x, k, decay=.13), s.t(b, x) + h.ms(2.5), pan=-.35 if "q" in k else .3)
        for x, v, k in [(0, .9, "slit_l"), (3, .75, "slit_h"), (6, .85, "slit_h"), (10, .85, "slit_l"), (12, .7, "slit_h"), (14, .65, "slit_l")]:
            if x in live:
                s.add("slit", G.perc(v, b + x, k, decay=.12, hp=150), s.t(b, x) + h.ms(2), pan=.45 if k[-1] == "h" else -.45)
        for x in range(1, 16, 2):
            if x in live:
                s.add("bongo", G.perc(.55 if x % 4 == 3 else .35, b * 3 + x, "bongo_h" if x % 4 == 3 else "bongo_hm", decay=.07, hp=200), s.t(b, x) + h.ms(2.5), pan=.55)
        for x in (2, 5, 10, 13):
            if x in live:
                s.add("frame", G.perc(.7, b + x, "frame_h", decay=.08, hp=250), s.t(b, x) + h.ms(2.5), pan=-.55)
        if b >= 4:
            hits(s, "tamb", I.tamb, b, [(x, .8 if x % 4 == 2 else .35) for x in live], seed=7)
        for hf, nm in enumerate(a):
            root = CH[nm][0]
            if hole and hf:
                continue
            rf = (LOW if hf == 0 else LOW2) if root < 37 else (HI if (hf == 0 or nm == "Ebm") else HI2)
            for x, ln, iv, v, bo, be in rf:
                m, t, d = root + iv, s.t(b, x + 8 * hf) + h.ms(1), s.dur(b, x + 8 * hf, ln) * .9
                s.add("bass", C.bass_elastic(m, d, v, boing=bo, bend=be, bright=1.1), t)
                s.note("bass", t, m, d, v)
        # interlocking marimba / kalimba under the hook
        for k, x in enumerate((0, 3, 6, 8, 11, 14)):
            if x in live:
                v4 = CH[a[x // 8]][1]
                s.add("marimba", C.marimba(v4[(0, 2, 1, 0, 2, 1)[k]], s.dur(b, x, 2.5), .75 if x % 8 == 0 else .58), s.t(b, x) + h.ms(2), pan=-.3)
        for x in live:
            if x % 2:
                v4 = CH[a[x // 8]][1]
                s.add("kalimba", C.kalimba(v4[(x // 2) % 3 + 1], .3, .5), s.t(b, x) + h.ms(3), pan=.5 if x % 4 == 1 else -.5)
        # ---- the hook
        ph = HOOK[b % 4]
        if hole:
            ph = [p for p in ph if p[0] < 8] + [(12, 1, 74, .85), (13, 1, 75, .88), (14, 1, 77, .92), (15, 1, 78, 1.0)]
        melody(s, "lead", G.pluck_grin, b, ph, legato=.86, hum=h, layer="lead")
        if b >= 4:
            doubled(s, "lead_hi", C.marimba, b, ph, vel=.8, transpose=12, pan=.2, length_scale=1.2)
    for b, r in ((1, R2), (5, R2B)):
        melody(s, "whistle", G.whistle, b, r, legato=.8, hum=h, layer="whistle", pan=.25)
    melody(s, "whistle", G.whistle, 3, [(4, 1, 87, .6), (5, 1, 86, .6)], legato=.8, hum=h, layer="whistle", pan=.25)
    # whistle harmony over the lifted hook: thirds above the long notes
    for b, r in ((4, [(6, 2, 86, .8), (8, 2, 84, .75)]), (5, [(6, 2, 87, .8), (8, 2, 86, .75)]),
                 (6, [(6, 2, 87, .8), (8, 2, 85, .75)]), (7, [(0, 1, 84, .7), (2, 1, 84, .7), (5, 1, 87, .8), (6, 2, 90, .9)])):
        melody(s, "whistle", G.whistle, b, r, legato=.85, hum=h, layer="whistle", pan=.25)
    # ---- laughter (one offset for the whole piece: the giggle's top note becomes G)
    k = dict(semis=1.1)
    L.run(s, "laugh_a", ["g3", "g4", "g5"], 0, [12, 13.5, 15], .95, [.85, 1, .8], label="giggle fills beat 4", **k)
    L.run(s, "laugh_a", ["g5", "g6", "g7"], 2, [12, 13.5, 15], .95, [1, .9, .7], label="the same giggle over the wrong chord", **k)
    L.run(s, "laugh_a", ["g2", "g3", "g4"], 4, [12, 13.5, 15], 1, [.8, .95, 1], **k)
    L.run(s, "laugh_a", ["g3", "g4", "g5", "g6", "g7", "g8"], 6, [8, 9.5, 11, 12.5, 14, 15.5], 1.0, [.8, 1, .95, .95, .85, .75], label="it does not stop when it should", **k)
    L.run(s, "laugh_a", ["g4", "g5", "g10"], 7, [8, 9.5, 11], 1.1, [1, .95, .9], label="alone in the hole", **k)
    # ---- fills
    for b in (3, 7):
        for i, x in enumerate((12, 13, 14, 14.5, 15, 15.5)):
            s.add("fill", G.perc(.55 + .08 * i, i, "bongo_h" if i % 2 == 0 else "bongo_l", decay=.09, hp=130), s.t(b, x), pan=.3 - .12 * i)
        s.add("rev", I.reverse_cymbal(s.t(b + 1, 0) - s.t(b, 13), .6), s.t(b, 13))
    t8 = s.t(8, 0)
    for t in (s.t(4, 0), t8):
        s.add("impact", I.sub_boom(.8, f0=96, f1=49), t); s.add("crash", I.crash(.75, idx=1), t)
    s.add("kick", I.kick(1.0, **KW), t8); s.kicks.append(t8)
    s.add("bass", C.bass_elastic(43, .4, 1.0, bend=2), t8)
    s.add("clap", I.clap(1.0, idx=9), t8)
    s.add("lead", G.pluck_grin(91, .3, .9), t8); s.add("lead", G.pluck_grin(79, .4, 1.0), t8)
    for m in (67, 70, 74):
        s.add("marimba", C.marimba(m, .7, .8), t8, pan=-.2)
    L.run(s, "laugh_a", ["g9", "g10", "g11"], 8, [2, 3.5, 5], .5, [1, .8, .6], label="left over", **k)
    s.final_t = t8
    return s


MIX = {
    "kick": dict(g=-1.6),
    "bass": dict(g=-3, sc=6, rel=.07, eq=((260, 1, -3.5), (900, 1, 2.0)), ld=1.5),
    "clap": dict(g=-2, plate=-14, room=-14), "cajon": dict(g=-5, room=-13),
    "ohat": dict(g=-9, sc=3, rel=.1, ld=2), "shaker": dict(g=-13.5, ld=2), "tamb": dict(g=-14.5),
    "conga": dict(g=-6, room=-12, ld=3), "slit": dict(g=-6.5, room=-12, ld=3), "bongo": dict(g=-7, room=-12, ld=3),
    "frame": dict(g=-9, room=-11, ld=3), "fill": dict(g=-10, room=-11),
    "marimba": dict(g=-12, sc=2.5, rel=.1, hp=200, room=-13, ld=4), "kalimba": dict(g=-12, hp=250, plate=-14, dly=-20, ld=4),
    "lead": dict(g=-1.3, sc=1.5, rel=.1, plate=-16, dly=-19, ld=3), "lead_hi": dict(g=-12, plate=-14, ld=3),
    "whistle": dict(g=-12.5, plate=-12, dly=-16, ld=4),
    "laugh_a": dict(g=6.5, plate=-16, dly=-22),
    "impact": dict(g=-8), "crash": dict(g=-15, hall=-18), "rev": dict(g=-14, hall=-15),
}
DELAY = .75 * 60 / BPM
