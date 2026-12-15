"""C — DANCE OF THE NILE.  132 BPM, swung 16ths, A minor / Nahawand (A B C D E F G#), 35 bars + final hit.

Hook "Ripples": four 'short-short-LONG' cells per bar (da-da-DUM x4), an A-minor arpeggio that springs up
(A C E) and then ripples down in a sequence (D E C / B C A / G# A E): a nursery-rhyme-simple shape with the
G# leading tone and the b6 F of Nahawand as its Egyptian colour.  Bar 2 answers through F5 and lands on the
G#-A resolution; bar 4 jumps to the octave (A5 G#5 E5).  The swing makes every 'da-da' bounce.
Lead: qanun (bright zither, octave-doubled) + ney in unison, a second ney in thirds on the repeat; the oud plays
the off-beat chug and answers the phrase ends.  Bass: an elastic glide line with octave pops.
Drums: four-on-the-floor + MALFUF darbuka 3+3+2 (D..T..T.D..T..T.) + swung shaker + riq offbeats.
"""
from score_common import Song
from egypt_inst import qanun_gliss

BPM = 132.0
SCALE = [9, 11, 0, 2, 4, 5, 8]                  # A harmonic minor pitch classes
E4, F4, Gs4, A4, B4, C5, D5, E5, F5, G5, Gs5, A5 = 64, 65, 68, 69, 71, 72, 74, 76, 77, 79, 80, 81
A1, F1, D2, E1, G1, C2 = 33, 29, 38, 28, 31, 36


def cells(*cs):
    """cells of (n1, n2, n3): 16th, 16th, 8th at steps 0, 4, 8, 12."""
    out = []
    for k, c in enumerate(cs):
        s = 4 * k
        if len(c) == 3:
            out += [(s, 1, c[0]), (s + 1, 1, c[1]), (s + 2, 2, c[2])]
        else:   # (n1, n2) as two 8ths
            out += [(s, 2, c[0]), (s + 2, 2, c[1])]
    return out


H1 = cells((A4, C5, E5), (D5, E5, C5), (B4, C5, A4), (Gs4, A4, E4))
H2 = cells((A4, C5, E5), (F5, E5, D5), (C5, D5, B4), (Gs4, A4))
H4 = cells((A4, C5, E5), (A5, Gs5, E5), (F5, E5, D5), (C5, B4, A4))
HOOK = [H1, H2, H1, H4]
# over G and E in the final reharmonisation
HG = cells((B4, D5, G5), (F5, G5, D5), (C5, D5, B4), (Gs4, B4, E5))
HE = cells((Gs4, B4, E5), (D5, E5, B4), (C5, B4, Gs4), (F4, Gs4, E4))
# build: the opening cell climbs (A C E / B D F / C E G# / D F A)
CLIMB = [cells((A4, C5, E5), (B4, D5, F5), (C5, E5, Gs5), (D5, F5, A5)),
         cells((E5, Gs5, A5), (E5, Gs5, A5), (E5, Gs5, A5), (Gs5, A5))]

# B-theme (ney, long airy notes) over | F | G | Am | E |
THEME = [[(0, 6, C5, dict(scoop=-50)), (6, 2, D5), (8, 4, E5), (12, 2, F5), (14, 2, E5)],
         [(0, 6, D5, dict(grace=E5)), (6, 2, B4), (8, 4, G5), (12, 2, F5), (14, 2, D5)],
         [(0, 6, E5), (6, 2, C5), (8, 4, A4), (12, 2, B4), (14, 2, C5)],
         [(0, 8, B4, dict(vib=26)), (8, 2, Gs4), (10, 2, A4), (12, 4, B4)]]

# elastic bass: (step, length, interval, glide seconds)
BASS = [(0, 1.5, 0, 0), (2, 1, 12, 0.03), (3, 1, 0, 0.04), (6, 1.5, 0, 0), (7, 1, 12, 0.03), (10, 1.5, 0, 0),
        (11, 1, 7, 0.04), (12, 1, 0, 0), (14, 1, 12, 0.03), (15, 1, 10, 0.05)]
BASS_INTRO = [(0, 1.5, 0, 0), (3, 1, 0, 0), (6, 1.5, 0, 0), (10, 1.5, 0, 0), (14, 1, 12, 0.03)]
BASS_BUSY = BASS + [(5, 0.8, 12, 0.02), (9, 0.8, 12, 0.02)]

MALFUF = "D..T..T.D..T..T."
MALFUF_2 = "D.kT.kT.D.kT.kTk"
MALFUF_3 = "DkkTkkTkDkkTkkTR"


def third_below(m):
    """diatonic third below in A harmonic minor."""
    pcs = sorted(SCALE)
    octv, pc = divmod(m, 12)
    i = pcs.index(pc) if pc in pcs else min(range(7), key=lambda j: abs(pcs[j] - pc))
    j = i - 2
    return (octv + (j // 7)) * 12 + pcs[j % 7]


def build():
    S = Song("THE 10 PLAGUES OF EGYPT — C: DANCE OF THE NILE", "DANCE_OF_THE_NILE", BPM, 0.10, 35, 65.0,
             "A", "A minor / Nahawand (A B C D E F G#)")

    def hook_bar(bar, ph, ney=True, oud=True, harm=False, up=False, v=0.85, hook=True):
        S.phrase("qanun", bar, ph, tr=12 if up else 0, v=v, hook=hook)
        if ney:
            S.phrase("ney", bar, ph, v=0.72, gate=0.96)
        if harm:
            S.phrase("ney2", bar, [(q[0], q[1], third_below(q[2])) for q in ph], v=0.55, gate=0.96)
        if oud:
            S.phrase("oud", bar, ph, tr=-12, v=0.7)

    def bass_bar(bar, root, pat=BASS, v=1.0, upto=16):
        for (s, l, iv, gl) in pat:
            if s < upto:
                kw = dict(glide=gl) if gl else {}
                S.note("bass", bar, s, l, root + iv, v * (1.0 if iv == 0 else 0.85), gate=0.92, **kw)

    def chug(bar, chord, v=0.5):
        """oud off-beat chug (the 'and' of every beat), two strings at once."""
        for s in (2, 6, 10, 14):
            for k, m in enumerate(chord):
                S.note("oud2", bar, s + 0.03 * k, 1, m, v * (1.0 if k == 0 else 0.7), gate=0.6)

    def drums_bar(bar, darb=MALFUF, clap=True, shaker=1, riq=1, hats=0, upto=16, kick_v=1.0):
        for s in (0, 4, 8, 12):
            if s < upto:
                S.hit("kick", bar, s, kick_v)
        if clap:
            for s in (4, 12):
                if s < upto:
                    S.hit("clap", bar, s, 0.9)
        S.darb(bar, darb[:upto] + "." * (16 - upto), v=0.9)
        if shaker:
            for s in range(upto):
                S.hit("shaker", bar, s, (0.55 if s % 2 else 0.32) * shaker)
        if riq:
            for s in (2, 6, 10, 14):
                if s < upto:
                    S.hit("riq", bar, s, 0.75)
            if riq > 1:
                for s in (1, 3, 5, 7, 9, 11, 13, 15):
                    if s < upto:
                        S.hit("riq", bar, s, 0.28)
        if hats:
            for s in (2, 6, 10, 14):
                if s < upto:
                    S.hit("hat", bar, s, 0.5 * hats, open=True)

    def impact(bar, big=True):
        S.hit("boom", bar, 0, 1.0 if big else 0.7)
        S.hit("duff", bar, 0, 1.0, stroke="duff_dum")

    AM, FM, DM, EM, GM = (57, 64), (53, 60), (50, 57), (52, 59), (55, 62)

    # ------------------------------------------------------------------------------------ INTRO (bars 1-2)
    S.section(0, "INTRO HOOK", "the Ripples hook on qanun + oud from 0.00 s over kick and malfuf darbuka; elastic "
                               "bass from the first bar; shaker joins in bar 2; no clap yet (narrator room)")
    impact(0)
    S.accent(0, 0, 3, "hook + impact (0.00 s)")
    for b in (0, 1):
        hook_bar(b, HOOK[b], ney=False, v=0.85)
        bass_bar(b, A1, BASS_INTRO, v=0.8)
        drums_bar(b, MALFUF, clap=False, shaker=b, riq=0, kick_v=0.95)
    S.roll("darb", 1, 12, 4, 0.3, 0.9)

    # ------------------------------------------------------------------------------------ MAIN 1 (bars 3-10)
    S.section(2, "MAIN DANCE", "full groove at 3.64 s: clap, riq, swung shaker, oud chug; the ney joins the "
                               "hook in unison; second pass (bars 7-10) adds a second ney in thirds")
    impact(2)
    S.accent(2, 0, 3, "FULL GROOVE (3.64 s)")
    roots = [A1, A1, A1, A1]
    for i, b in enumerate(range(2, 10)):
        hook_bar(b, HOOK[i % 4], harm=(b >= 6))
        bass_bar(b, A1, BASS if b >= 4 else BASS_INTRO + [(7, 1, 12, 0.03), (11, 1, 7, 0.04)])
        chug(b, AM if (i % 4) != 3 else EM, v=0.45)
        drums_bar(b, MALFUF if b < 6 else MALFUF_2, riq=1 if b < 6 else 2)
    S.roll("darb", 5, 12, 4, 0.3, 0.95)
    impact(6, big=False)
    S.accent(6, 0, 2, "hook pass 2: ney in thirds (10.91 s)")
    for e in qanun_gliss(S.t(10, 0) - 0.01, 57, 84, SCALE, dur=0.45, v=0.55):
        S.ev["gliss"].append(e)

    # ------------------------------------------------------------------------------------ B-THEME (11-14)
    S.section(10, "B-THEME", "the ney sings a long airy counter-tune over F | G | Am | E while the qanun keeps the "
                             "hook's first cells as a 16th ostinato and the bass walks the chords")
    impact(10)
    S.accent(10, 0, 3, "B-THEME (18.18 s)")
    broots = [F1, G1, A1, E1]
    bchord = [FM, GM, AM, EM]
    ost = [cells((A4, C5, F5), (A4, C5, F5), (A4, C5, F5), (C5, F5)),
           cells((B4, D5, G5), (B4, D5, G5), (B4, D5, G5), (D5, G5)),
           cells((A4, C5, E5), (A4, C5, E5), (A4, C5, E5), (C5, E5)),
           cells((Gs4, B4, E5), (Gs4, B4, E5), (Gs4, B4, E5), (B4, E5))]
    for i, b in enumerate(range(10, 14)):
        S.phrase("ney", b, THEME[i], v=0.82, gate=0.98)
        S.phrase("qanun", b, ost[i], v=0.6)
        bass_bar(b, broots[i], BASS)
        chug(b, bchord[i], v=0.45)
        drums_bar(b, MALFUF_2, riq=2)
    S.accent(12, 0, 2, "Am: theme turns home (21.82 s)")
    S.roll("darb", 13, 8, 8, 0.25, 1.0)
    S.note("oud", 13, 12, 1, Gs4 - 12, 0.9)
    S.note("oud", 13, 13, 1, B4 - 12, 0.9)
    S.note("oud", 13, 14, 2, E5 - 12, 0.95)

    # ------------------------------------------------------------------------------------ EVOLUTION (15-24)
    S.section(14, "EVOLUTION", "hook back with denser darbuka (ghost kas), 16th riq and open hats; bars 19-22 the "
                               "hook passes between instruments (qanun calls the first half, oud answers the "
                               "second) over a busier bass; bars 23-24 the opening cell climbs into the peak")
    impact(14)
    S.accent(14, 0, 3, "EVOLUTION (25.45 s)")
    for i, b in enumerate(range(14, 18)):
        hook_bar(b, HOOK[i], harm=True)
        bass_bar(b, A1, BASS)
        chug(b, AM if i != 3 else EM, v=0.5)
        drums_bar(b, MALFUF_3, riq=2, hats=1)
    S.roll("darb", 17, 12, 4, 0.3, 1.0)
    S.accent(18, 0, 3, "CALL & RESPONSE: qanun / oud (32.73 s)")
    impact(18, big=False)
    for i, b in enumerate(range(18, 22)):
        ph = HOOK[i]
        call = [q for q in ph if q[0] < 8]
        resp = [q for q in ph if q[0] >= 8]
        S.phrase("qanun", b, call, tr=12, v=0.8, hook=True)
        S.phrase("ney", b, call, v=0.6, gate=0.96)
        S.phrase("oud", b, resp, v=0.95, hook=True)
        S.phrase("oud", b, resp, tr=-12, v=0.6)
        bass_bar(b, A1, BASS_BUSY, v=1.05)
        drums_bar(b, MALFUF_3, riq=2, hats=1)
        S.hit("duff", b, 8, 0.6, stroke="duff_mute")
    S.accent(20, 0, 2, "call & response 2 (36.36 s)")
    S.section(22, "BUILD", "the opening cell climbs A-C-E / B-D-F / C-E-G# / D-F-A, then hammers E-G#-A; malfuf hits "
                           "on tabl, darbuka roll crescendo")
    S.accent(22, 0, 3, "BUILD (40.00 s)")
    for k, b in enumerate((22, 23)):
        S.phrase("qanun", b, CLIMB[k], v=0.8 + 0.1 * k, hook=True)
        S.phrase("ney", b, CLIMB[k], v=0.75, gate=0.96)
        S.phrase("oud", b, CLIMB[k], tr=-12, v=0.85)
        for s in (0, 3, 6, 8, 11, 14):
            S.hit("tabl", b, s, 0.7 + 0.1 * k)
        bass_bar(b, [A1, A1][k] if k == 0 else E1, BASS_BUSY, v=1.05)
        drums_bar(b, MALFUF_3, riq=2, hats=1)
        S.roll("darb", b, 8, 8, 0.3 + 0.3 * k, 0.8 + 0.2 * k)
    for e in qanun_gliss(S.t(24, 0) - 0.01, 57, 93, SCALE, dur=0.6, v=0.6):
        S.ev["gliss"].append(e)

    # ------------------------------------------------------------------------------------ PEAK (25-30)
    S.section(24, "PEAK", "everything: hook with the qanun an octave up, ney + ney in thirds, oud double, chug, "
                          "tabl on the malfuf accents, open hats, 16th riq")
    impact(24)
    S.hit("sagat", 24, 0, 0.3)
    S.accent(24, 0, 3, "PEAK DROP (43.64 s)")
    for i, b in enumerate(range(24, 30)):
        hook_bar(b, HOOK[i % 4], harm=True, up=True, v=0.9)
        S.phrase("qanun2", b, HOOK[i % 4], v=0.5, oct=False)
        bass_bar(b, A1, BASS_BUSY, v=1.08)
        chug(b, AM if (i % 4) != 3 else EM, v=0.5)
        drums_bar(b, MALFUF_3, riq=2, hats=2)
        S.hit("tabl", b, 0, 0.85)
        S.hit("tabl", b, 6, 0.6)
    impact(28, big=False)
    S.accent(28, 0, 2, "peak, second phrase (50.91 s)")
    S.roll("darb", 29, 12, 4, 0.4, 1.0)

    # ------------------------------------------------------------------------------------ FINAL (31-35)
    S.section(30, "FINAL PROGRESSION", "the same hook reharmonised: F | G->E | Dm | E->Am (the bass moves under an "
                                       "unchanged melody), then the last call and the final hit")
    impact(30)
    S.accent(30, 0, 3, "FINAL: hook over F (54.55 s)")
    fin = [(H1, [(F1, 16)], FM), (HG[:8] + H2[8:], [(G1, 8), (E1, 16)], GM), (H1, [(D2, 16)], DM),
           (H4, [(E1, 8), (A1, 16)], EM)]
    for i, b in enumerate(range(30, 34)):
        ph, rts, ch = fin[i]
        hook_bar(b, ph, harm=True, up=(i >= 2), v=0.92)
        s0 = 0
        for (r, upto) in rts:
            bass_bar(b, r, [p for p in BASS_BUSY if p[0] >= s0], v=1.08, upto=upto)
            s0 = upto
        chug(b, ch, v=0.5)
        drums_bar(b, MALFUF_3, riq=2, hats=2)
        S.hit("tabl", b, 0, 0.9)
    S.accent(32, 0, 2, "Dm: the hook darkens (58.18 s)")
    # last bar: unison 3+3+2 hits on A, then the G#-A turn into the final hit
    S.section(34, "LAST CALL", "unison 3+3+2 hits on A, a qanun glissando, final hit on bar 36")
    S.accent(34, 0, 3, "last call (61.82 s)")
    for s, m in ((0, A4), (3, A4), (6, E5)):
        S.note("qanun", 34, s, 2, m + 12, 1.0, hook=True)
        S.note("ney", 34, s, 2, m, 0.85)
        S.note("oud", 34, s, 2, m - 12, 1.0)
        S.note("bass", 34, s, 2, A1 + (12 if s == 6 else 0), 1.1)
        S.hit("tabl", 34, s, 1.0)
        S.hit("darb", 34, s, 1.0, stroke="doum" if s != 6 else "slap")
    for s in (0, 4, 8, 12):
        S.hit("kick", 34, s, 1.0)
    S.hit("clap", 34, 4, 0.9)
    S.hit("clap", 34, 12, 0.9)
    S.phrase("qanun", 34, [(8, 1, Gs5), (9, 1, A5), (10, 1, Gs5), (11, 1, E5), (12, 2, Gs4 + 12), (14, 2, A4 + 12)],
             v=0.9, hook=True)
    S.phrase("ney", 34, [(8, 1, Gs4), (9, 1, A4), (10, 1, Gs4), (11, 1, E4), (12, 2, Gs4), (14, 2, A4)], v=0.75)
    S.roll("darb", 34, 8, 8, 0.4, 1.0)
    for s in range(16):
        S.hit("shaker", 34, s, 0.5 if s % 2 else 0.3)
    # final hit (bar 36 downbeat = 63.64 s)
    S.accent(35, 0, 3, "FINAL HIT (63.64 s)")
    S.hit("kick", 35, 0, 1.15)
    S.hit("boom", 35, 0, 1.1)
    S.hit("tabl", 35, 0, 1.0)
    S.hit("duff", 35, 0, 1.0, stroke="duff_dum")
    S.hit("darb", 35, 0, 1.0, stroke="doum")
    S.hit("sagat", 35, 0, 0.35, len=0.5)
    S.note("qanun", 35, 0, 4, A5, 0.9, let=True)
    S.note("oud", 35, 0, 4, 45, 1.0, ring=True)
    S.note("oud", 35, 0.15, 4, 57, 0.9, ring=True)
    S.note("ney", 35, 0, 3, A5, 0.65, scoop=-80)
    S.note("bass", 35, 0, 3, A1, 1.1)

    for b, lab in [(2, "groove drop"), (6, "hook pass 2"), (10, "B-theme"), (14, "evolution"), (18, "call & response"),
                   (22, "build"), (24, "peak drop"), (28, "peak phrase 2"), (30, "final progression"),
                   (34, "last call")]:
        S.plague_slot(b, 0, lab)

    S.params = {
        "qanun": dict(inst="qanun", seed=31, kw=dict(octave=0.45, bright=1.15)),
        "qanun2": dict(inst="qanun", seed=32, kw=dict(octave=0.0, bright=1.0)),
        "gliss": dict(inst="qanun", seed=33, kw=dict(octave=0.0, ring=0.6)),
        "ney": dict(inst="ney", seed=34, kw=dict(breath=0.22, vib_cents=12, dark=0.8)),
        "ney2": dict(inst="ney", seed=35, kw=dict(breath=0.18, vib_cents=10, dark=0.9)),
        "oud": dict(inst="oud", seed=36, kw=dict(bright=1.2)),
        "oud2": dict(inst="oud", seed=37, kw=dict(bright=0.9, t60_scale=0.5)),
        "bass": dict(inst="bass_elastic", seed=38, kw=dict(wah=1.0, sub=0.75)),
        "kick": dict(inst="kick", kw=dict(tail_hz=50.0, punch=1.0)),
        "clap": dict(inst="clap"), "darb": dict(inst="darb"), "duff": dict(inst="duff"),
        "riq": dict(inst="riq"), "hat": dict(inst="hat"), "shaker": dict(inst="shaker"),
        "tabl": dict(inst="tabl", kw=dict(f0=78.0)), "boom": dict(inst="boom"), "sagat": dict(inst="sagat"),
        "_lufs": -13.0, "_hall_t60": 1.8, "_duck_bass": 8.0, "_tail_fade": 0.7,
        "_tone": [("peak", 280, 0.9, -1.5), ("peak", 520, 1.0, -1.5), ("highshelf", 3800, 0.7, 2.5)],
    }
    S.mix = {
        "kick": dict(gain=-1.0), "bass": dict(gain=-1.5), "boom": dict(gain=-6.0, eq=[("high", 30, 0, 0)]),
        "qanun": dict(gain=3.0, pan=0.15, width=0.5, hall=-15, room=-18, delay=-21, eq=[("peak", 300, 1.0, -2.0)]),
        "qanun2": dict(gain=-4.0, pan=-0.35, width=0.5, hall=-15),
        "gliss": dict(gain=-3.0, pan=0.25, width=0.8, hall=-11),
        "ney": dict(gain=-4.0, pan=-0.1, width=0.5, hall=-12, delay=-17,
                    eq=[("peak", 480, 1.0, -2.5), ("highshelf", 2500, 0.7, 2.5)]),
        "ney2": dict(gain=-9.0, pan=0.3, width=0.5, hall=-12, eq=[("peak", 480, 1.0, -2.5)]),
        "oud": dict(gain=3.0, pan=-0.25, width=0.4, hall=-18, room=-18, eq=[("peak", 2600, 0.9, 3.0)]),
        "oud2": dict(gain=-4.0, pan=0.35, width=0.3, room=-16, eq=[("high", 150, 0, 0), ("peak", 2200, 1.0, 2.0)]),
        "clap": dict(gain=-5.0, room=-15, hall=-21, eq=[("peak", 1800, 1.0, 2.0)]),
        "darb": dict(gain=0.0, room=-17, eq=[("peak", 3200, 1.0, 2.0)]),
        "duff": dict(gain=-6.0, pan=-0.1, room=-15), "riq": dict(gain=-6.5, pan=0.3, room=-20),
        "hat": dict(gain=-10.0, pan=0.2), "shaker": dict(gain=-11.0, pan=-0.35),
        "tabl": dict(gain=-5.0, room=-12, hall=-18), "sagat": dict(gain=-20.0, hall=-12),
    }
    return S
