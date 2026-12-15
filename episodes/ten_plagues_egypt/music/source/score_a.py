"""A — PHARAOH'S CURSE.  134 BPM, G Hijaz/Kurd (G Ab Bb|B C D Eb F), straight 16ths, 36 bars + final hit.

Hook "the Coil": every bar opens with the same four-note coil  G4-Bb4-Ab4-G4  (rhythm 2-2-1-3: the Kurd b2 turning
back onto the tonic), then a changing tail arches up and falls:  D5-C5-B4 (open, on the Hijaz leading tone) /
Eb5-D5-C5-B4-Ab4-G4 (closed, through the augmented second B->Ab) / D5-C5-B4 / G5-F5-Eb5-D5-B4 (the octave peak).
Bb in the coil against B natural in the tail is the false relation that makes it sound Egyptian, not a scale.
Oud plays it at written pitch (plectrum attack, tremolo on long notes), qanun an octave above, the ney doubles it
in unison from bar 3 (the Dancing Plague pipe+fiddle idea, Egyptian colours).
Bass: bouncy offbeat 'oom-pah' with octave pops.  Drums: four-on-the-floor + darbuka MAQSUM + riq offbeats.
"""
from score_common import Song

BPM = 134.0
G4, Ab4, A4, Bb4, B4, C5, D5, Eb5, F5, G5, Ab5 = 67, 68, 69, 70, 71, 72, 74, 75, 77, 79, 80

COIL = [(0, 2, G4), (2, 2, Bb4), (4, 1, Ab4), (5, 3, G4, dict(hammer=True))]
T1 = [(8, 2, D5, dict(slide_from=C5, glide=0.035)), (10, 2, C5), (12, 4, B4, dict(trem=14.0, vib=14))]
T2 = [(8, 2, Eb5), (10, 1, D5), (11, 1, C5), (12, 1, B4), (13, 1, Ab4), (14, 2, G4, dict(vib=12))]
T4 = [(8, 2, G5, dict(slide_from=D5, glide=0.06)), (10, 1, F5), (11, 1, Eb5), (12, 2, D5), (14, 2, B4)]
# tails fitted to the chords of the final progression
T_AB = [(8, 2, Eb5), (10, 2, C5), (12, 4, Ab4, dict(trem=14.0, vib=12))]
T_FM = [(8, 2, C5), (10, 2, Ab4), (12, 4, F5 - 12, dict(trem=14.0, vib=12))]
HOOK = [COIL + T1, COIL + T2, COIL + T1, COIL + T4]
HOOK_CAD = [COIL + T1, COIL + T2, COIL + T1, COIL + T2]

# ney B-theme (bars 11-14) over | Cm | Ab | Fm | G |
THEME_B = [
    [(0, 4, C5, dict(scoop=-60)), (4, 2, D5), (6, 2, Eb5), (8, 3, D5), (11, 1, C5), (12, 2, Bb4), (14, 2, C5)],
    [(0, 4, Eb5, dict(grace=F5)), (4, 2, F5), (6, 2, Eb5), (8, 2, D5), (10, 2, C5), (12, 4, Ab4)],
    [(0, 4, C5, dict(grace=D5)), (4, 2, Bb4), (6, 2, Ab4), (8, 2, G4), (10, 2, Ab4), (12, 4, F5 - 12)],
    [(0, 6, B4, dict(vib=24)), (6, 1, C5), (7, 1, B4), (8, 2, Ab4), (10, 2, B4), (12, 4, G4)],
]

# bass: (step, length, interval above the root)
B_INTRO = [(2, 1.5, 0), (6, 1.5, 0), (10, 1.5, 0), (14, 1.5, 0)]
B_MAIN = [(2, 1.5, 0), (6, 1.0, 0), (7, 0.8, 12), (10, 1.5, 0), (14, 1.0, 0), (15, 0.8, 12)]
B_EVO = [(2, 1.5, 0), (3, 0.6, 0), (6, 1.0, 0), (7, 0.8, 12), (10, 1.5, 0), (11, 0.6, 7), (14, 1.0, 0), (15, 0.8, 12)]

G1, Ab1, C2, F1, Eb2, D2, Bb1 = 31, 32, 36, 29, 39, 38, 34

DARB_BASIC = "D.T...T.D...T..."
DARB_MAIN = "D.Tk..T.D.k.T.k."
DARB_EVO = "D.TkS.TkD.kTT.kk"
DARB_PEAK = "DkTkS.TkDkkTT.Tk"


def build():
    S = Song("THE 10 PLAGUES OF EGYPT — A: PHARAOH'S CURSE", "PHARAOHS_CURSE", BPM, 0.03, 36, 65.0,
             "G", "Hijaz/Kurd on G (G Ab Bb|B C D Eb F)")
    G = S.G

    def hook_bar(bar, tails, oud=True, ney=False, qanun=False, strings=False, v=0.85, ney_v=0.7, tr=0,
                 hook=False):
        if oud:
            S.phrase("oud", bar, tails, tr=tr, v=v, hook=hook)
        if ney:
            S.phrase("ney", bar, [(q[0], q[1], q[2]) for q in tails], tr=tr, v=ney_v, gate=0.98)
        if qanun:
            S.phrase("qanun", bar, [(q[0], q[1], q[2]) for q in tails], tr=tr + 12, v=0.5, gate=0.9)
        if strings:
            S.phrase("strings", bar, [(q[0], q[1], q[2], dict(art="marcato" if q[1] < 3 else "legato"))
                                      for q in tails], tr=tr + 12, v=0.5)

    def bass_bar(bar, root, pat, v=1.0, last_slide=None):
        for (s, l, iv) in pat:
            S.note("bass", bar, s, l, root + iv, v * (1.0 if iv == 0 else 0.85), gate=0.95)

    def drums_bar(bar, darb, clap=True, riq=1, hats=0, shaker=False, kick_v=1.0):
        for s in (0, 4, 8, 12):
            S.hit("kick", bar, s, kick_v)
        if clap:
            S.hit("clap", bar, 4, 0.9)
            S.hit("clap", bar, 12, 0.95)
        S.darb(bar, darb, v=0.9)
        if riq:
            for s in (2, 6, 10, 14):
                S.hit("riq", bar, s, 0.75)
            if riq > 1:
                for s in (1, 3, 5, 7, 9, 11, 13, 15):
                    S.hit("riq", bar, s, 0.28)
        if hats:
            for s in range(16):
                if s % 4 == 2:
                    S.hit("hat", bar, s, 0.5 * hats, open=True)
                elif s % 2 == 1 and hats > 1:
                    S.hit("hat", bar, s, 0.22 * hats)
        if shaker:
            for s in range(16):
                S.hit("shaker", bar, s, 0.55 if s % 2 else 0.3)

    # ------------------------------------------------------------------------------------ INTRO (bars 1-2)
    S.section(0, "INTRO HOOK", "the Coil on oud (qanun sparkle an octave up) from 0.00 s over kick + maqsum "
                               "darbuka and a lighter offbeat bass; riq joins in bar 2; no clap/hats yet "
                               "(room for the narrator, never empty)")
    S.hit("boom", 0, 0, 0.9)
    S.hit("duff", 0, 0, 1.0, stroke="duff_dum")
    S.hit("sagat", 0, 0, 0.35)
    for b in (0, 1):
        hook_bar(b, HOOK[b], v=0.9, qanun=True, hook=True)
        bass_bar(b, G1, B_INTRO, v=0.75)
        drums_bar(b, DARB_BASIC, clap=False, riq=1 if b == 1 else 0, kick_v=0.95)
    S.roll("darb", 1, 12, 4, 0.25, 0.85)
    S.accent(0, 0, 3, "hook + impact (0.00 s)")

    # ------------------------------------------------------------------------------------ MAIN 1 (bars 3-10)
    S.section(2, "MAIN DANCE 1", "full groove: clap on 2 & 4, riq offbeats, full bounce bass; the ney doubles the "
                                 "hook in unison; second pass adds qanun, 16th riq and hats")
    S.hit("boom", 2, 0, 1.0)
    S.hit("duff", 2, 0, 1.0, stroke="duff_dum")
    S.hit("sagat", 2, 0, 0.3)
    for i, b in enumerate(range(2, 10)):
        h = HOOK[i % 4]
        hook_bar(b, h, ney=True, qanun=(b >= 6), hook=True)
        root = G1
        bass_bar(b, root, B_MAIN)
        drums_bar(b, DARB_MAIN if b < 6 else DARB_EVO, riq=1 if b < 6 else 2, hats=1 if b >= 6 else 0)
        if b % 2 == 0:
            S.hit("duff", b, 0, 0.8, stroke="duff_dum")
    S.roll("darb", 5, 12, 4, 0.3, 0.9)
    S.ev["qanun"] += []
    S.accent(2, 0, 3, "FULL GROOVE DROP (3.58 s)")
    S.accent(6, 0, 2, "hook pass 2: qanun + riq 16ths")
    # qanun glissando into bar 11
    from egypt_inst import qanun_gliss
    SCALE = [7, 8, 11, 0, 2, 3, 5]
    for e in qanun_gliss(S.t(10, 0) - 0.01, 55, 79, SCALE, dur=0.42, v=0.55):
        S.ev["gliss"].append(e)

    # ------------------------------------------------------------------------------------ MAIN 2 (bars 11-14)
    S.section(10, "MAIN DANCE 2", "ney sings the B-theme over Cm | Ab | Fm | G while the oud keeps the Coil "
                                  "as an ostinato; qanun 16th arpeggios; bass follows the chords")
    S.accent(10, 0, 3, "B-theme: chords move (17.91 s)")
    roots = [C2, Ab1, F1, G1]
    arps = [[60, 63, 67, 72], [56, 60, 63, 68], [53, 56, 60, 65], [55, 59, 62, 67]]
    for i, b in enumerate(range(10, 14)):
        S.phrase("ney", b, THEME_B[i], v=0.8, gate=0.98)
        # oud ostinato: coil + a short answer on the chord
        ans = {0: [(8, 2, 72), (10, 2, 70), (12, 4, 67)], 1: [(8, 2, 75), (10, 2, 72), (12, 4, 68)],
               2: [(8, 2, 72), (10, 2, 68), (12, 4, 65)], 3: [(8, 2, 74), (10, 1, 72), (11, 1, 71),
                                                             (12, 2, 68), (14, 2, 67)]}[i]
        S.phrase("oud", b, COIL + ans, tr=-12, v=0.78)
        for k in range(16):
            S.note("qanun", b, k, 1, arps[i][[0, 2, 1, 3, 2, 1, 3, 2][k % 8]] + 12, 0.38 if k % 4 else 0.5,
                   gate=1.2, oct=False)
        bass_bar(b, roots[i], B_MAIN)
        drums_bar(b, DARB_MAIN, riq=2, hats=1)
    S.accent(12, 0, 1, "Fm: the melody falls")
    # stop accent at the end of bar 14: band hits on step 12, gap, darbuka flam into bar 15
    S.hit("tabl", 13, 12, 1.0)
    S.hit("darb", 13, 14, 1.0, stroke="flam")
    S.accent(13, 12, 2, "stop accent (24.18 s)")

    # ------------------------------------------------------------------------------------ EVOLUTION (15-22)
    S.section(14, "EVOLUTION", "the hook returns with a busier darbuka (slaps, ghost kas), bass pickups and "
                               "fifths, a low string drone; bars 19-22 the oud answers the ney in 16ths")
    S.hit("boom", 14, 0, 1.0)
    S.hit("duff", 14, 0, 1.0, stroke="duff_dum")
    S.hit("sagat", 14, 0, 0.3)
    S.accent(14, 0, 3, "EVOLUTION (25.07 s)")
    for i, b in enumerate(range(14, 22)):
        h = HOOK[i % 4]
        if b < 18:
            hook_bar(b, h, ney=True, qanun=True, hook=True)
        else:
            # call and response: ney holds the coil + tail, the oud answers with a 16th variation in the gaps
            S.phrase("ney", b, [(q[0], q[1], q[2]) for q in h], v=0.78, gate=0.98)
            var = [(0, 1, 55), (1, 1, 58), (2, 1, 56), (3, 1, 55), (4, 1, 62), (5, 1, 60), (6, 1, 59), (7, 1, 56),
                   (8, 2, 55 + (h[4][2] - 67)), (10, 1, 60), (11, 1, 59), (12, 1, 56), (13, 1, 59), (14, 2, 55)]
            S.phrase("oud", b, var, tr=12, v=0.8)
            S.phrase("qanun", b, [(12, 4, h[-1][2], dict(trem=14.0))], v=0.45)
        bass_bar(b, G1, B_EVO, v=1.0 + 0.02 * i)
        drums_bar(b, DARB_EVO, riq=2, hats=2 if b >= 18 else 1)
        S.note("strings", b, 0, 16, [55, 55, 56, 55][i % 4] + 12, 0.32, gate=1.0, art="legato")
        if b % 2 == 0:
            S.hit("duff", b, 0, 0.85, stroke="duff_dum")
        S.hit("duff", b, 8, 0.5, stroke="duff_mute")
    S.accent(18, 0, 2, "call & response: oud 16ths answer the ney (32.24 s)")
    S.roll("darb", 17, 12, 4, 0.3, 0.9)
    S.roll("darb", 21, 8, 8, 0.25, 1.0)

    # ------------------------------------------------------------------------------------ BUILD (23-24)
    S.section(22, "BUILD (stop-time)", "the whole band hits the Coil rhythm in unison (kick keeps the floor), "
                                       "darbuka roll and qanun glissando rise into the peak")
    S.accent(22, 0, 3, "stop-time Coil hits (39.40 s)")
    for k, b in enumerate((22, 23)):
        tr = 0 if k == 0 else 3
        for (s, l, m) in [(0, 2, G4), (2, 2, Bb4), (4, 1, Ab4), (5, 2, G4)]:
            S.note("oud", b, s, l, m + tr, 1.0, gate=0.8)
            S.note("strings", b, s, l * 0.8, m + tr, 0.8, art="stab")
            S.note("qanun", b, s, l, m + tr, 0.65)
            S.note("bass", b, s, l * 0.8, G1 + tr, 1.0)
        S.hit("tabl", b, 0, 1.0)
        S.hit("tabl", b, 5, 0.8)
        for s in (0, 4, 8, 12):
            S.hit("kick", b, s, 1.0)
        S.hit("clap", b, 4, 0.9)
        S.hit("clap", b, 12, 0.9)
        S.roll("darb", b, 8, 8, 0.45 + 0.25 * k, 0.8 + 0.2 * k)
        for s in range(8, 16, 2):
            S.note("bass", b, s, 1.2, G1 + tr + (12 if s % 4 == 2 else 0), 0.8 + 0.03 * s)
        S.note("strings", b, 8, 8, 74 + tr, 0.45 + 0.2 * k, art="trem")
        S.hit("tabl", b, 8, 0.7)
        S.hit("tabl", b, 12, 0.8)
        for s in range(8, 16):
            S.hit("riq", b, s, 0.3 + 0.05 * s)
    for e in qanun_gliss(S.t(24, 0) - 0.01, 55, 91, SCALE, dur=0.85, v=0.6):
        S.ev["gliss"].append(e)
    S.note("ney", 23, 8, 8, G5, 0.75, gate=1.0, scoop=-120, vib=30)
    S.accent(23, 0, 2, "stop-time, up a minor third (41.19 s)")

    # ------------------------------------------------------------------------------------ PEAK (25-30)
    S.section(24, "PEAK", "everything: hook on oud + ney + qanun + strings in octaves, tabl, shaker, 16th riq, "
                          "driving bass with octave pops")
    S.hit("boom", 24, 0, 1.1)
    S.hit("duff", 24, 0, 1.0, stroke="duff_dum")
    S.hit("sagat", 24, 0, 0.35)
    S.accent(24, 0, 3, "PEAK DROP (42.98 s)")
    for i, b in enumerate(range(24, 30)):
        h = HOOK[i % 4] if b < 28 else [COIL + T4, COIL + T2][b - 28]
        hook_bar(b, h, ney=True, qanun=True, strings=True, v=0.92, ney_v=0.8, hook=True)
        bass_bar(b, G1, B_EVO, v=1.08)
        drums_bar(b, DARB_PEAK, riq=2, hats=2, shaker=True)
        S.hit("tabl", b, 0, 0.9)
        S.hit("tabl", b, 10, 0.6)
        if b % 2 == 0:
            S.hit("duff", b, 0, 0.9, stroke="duff_dum")
    S.accent(26, 0, 2, "peak, second phrase (46.57 s)")
    S.accent(28, 0, 2, "octave peak G5 (50.15 s)")
    S.roll("darb", 29, 12, 4, 0.4, 1.0)

    # ------------------------------------------------------------------------------------ FINAL (31-36)
    S.section(30, "FINAL PROGRESSION", "the hook bends to a new progression Cm | Ab | Fm | G (twice) with a rising "
                                       "string line, then the last call: unison Coil hits and the Hijaz cadence")
    S.hit("boom", 30, 0, 1.0)
    S.accent(30, 0, 3, "FINAL PROGRESSION (53.73 s)")
    fin_tails = [T1, T_AB, T_FM, T2]
    fin_roots = [C2, Ab1, F1, G1]
    counter = [(0, 16, 75), (0, 16, 77), (0, 16, 79), (0, 8, 80), ]
    for i, b in enumerate(range(30, 34)):
        h = COIL + fin_tails[i % 4]
        hook_bar(b, h, ney=True, qanun=True, v=0.92, ney_v=0.82, hook=True)
        bass_bar(b, fin_roots[i % 4], B_EVO, v=1.08)
        drums_bar(b, DARB_PEAK, riq=2, hats=2, shaker=True)
        S.hit("tabl", b, 0, 0.95)
        S.note("strings", b, 0, 16 if i < 3 else 8, [75, 77, 79, 80][i], 0.55, gate=1.0, art="legato")
        if i == 3:
            S.note("strings", b, 8, 8, 79, 0.6, gate=1.0, art="legato", slide_from=80, glide=0.12)
    S.accent(32, 0, 2, "Fm: strings climb to G5 (57.31 s)")
    # last call (bars 35-36): unison coil hits with the floor kept, then the cadence in unison
    S.section(34, "LAST CALL", "unison Coil hits, the cadence Eb-D-C-B-Ab-G in unison, final hit on bar 37")
    S.accent(34, 0, 3, "last call (60.90 s)")
    for k, b in enumerate((34, 35)):
        tl = T1 if k == 0 else T2
        hook_bar(b, COIL + tl, ney=True, qanun=True, strings=True, v=1.0, ney_v=0.85, hook=True)
        bass_bar(b, G1, B_EVO, v=1.1)
        drums_bar(b, DARB_PEAK, riq=2, hats=2, shaker=True)
        S.hit("tabl", b, 0, 1.0)
        S.hit("tabl", b, 5, 0.8)
    S.roll("darb", 35, 8, 8, 0.4, 1.0)
    # final hit (bar 37 downbeat = 64.48 s)
    S.accent(36, 0, 3, "FINAL HIT (64.48 s)")
    S.hit("kick", 36, 0, 1.15)
    S.hit("boom", 36, 0, 1.1)
    S.hit("tabl", 36, 0, 1.0)
    S.hit("duff", 36, 0, 1.0, stroke="duff_dum")
    S.hit("darb", 36, 0, 1.0, stroke="doum")
    S.hit("sagat", 36, 0, 0.4, len=0.5)
    S.note("oud", 36, 0, 4, 43, 1.0, ring=True)
    S.note("oud", 36, 0.15, 4, 55, 0.9, ring=True)
    S.note("qanun", 36, 0, 4, 67, 0.8, let=True)
    S.note("strings", 36, 0, 3, 67, 0.8, art="stab")
    S.note("bass", 36, 0, 3, G1, 1.1)
    S.note("ney", 36, 0, 3, G5, 0.7, scoop=-80)

    # secondary 4-bar accents (the section downbeats already carry boom + duff): a lighter sub hit + tabl
    for b in (6, 18, 26, 32):
        S.hit("boom", b, 0, 0.7)
        S.hit("tabl", b, 0, 0.8)
        S.hit("duff", b, 0, 0.9, stroke="duff_dum")

    # ten plague-reveal slots: strongest downbeats, ~4 bars apart
    for b, lab in [(2, "groove drop"), (6, "hook pass 2"), (10, "B-theme"), (14, "evolution"), (18, "call & response"),
                   (22, "stop-time"), (24, "peak drop"), (28, "octave peak"), (30, "final progression"),
                   (34, "last call")]:
        S.plague_slot(b, 0, lab)

    # ------------------------------------------------------------------------------------ instruments + mix
    S.params = {
        "oud": dict(inst="oud", seed=11, kw=dict(bright=1.2)),
        "ney": dict(inst="ney", seed=12, kw=dict(breath=0.2, vib_cents=12, dark=0.8)),
        "qanun": dict(inst="qanun", seed=13, kw=dict(octave=0.4)),
        "gliss": dict(inst="qanun", seed=14, kw=dict(octave=0.0, ring=0.6)),
        "strings": dict(inst="strings", seed=15, kw=dict(desks=6)),
        "bass": dict(inst="bass_bounce", seed=16, kw=dict(cutoff=1500, drive=1.4)),
        "kick": dict(inst="kick", kw=dict(tail_hz=49.0, punch=1.0)),
        "clap": dict(inst="clap"), "darb": dict(inst="darb"), "duff": dict(inst="duff"),
        "riq": dict(inst="riq"), "hat": dict(inst="hat"), "shaker": dict(inst="shaker"),
        "tabl": dict(inst="tabl", kw=dict(f0=74.0)), "boom": dict(inst="boom"), "sagat": dict(inst="sagat"),
        "_lufs": -13.0, "_hall_t60": 1.9,
        "_tone": [("peak", 280, 0.9, -1.5), ("peak", 520, 1.0, -1.5), ("highshelf", 3800, 0.7, 3.0)], "_duck_bass": 9.0, "_tail_fade": 0.45,
    }
    S.mix = {
        "kick": dict(gain=-1.0), "bass": dict(gain=-2.0), "boom": dict(gain=-6.0),
        "oud": dict(gain=6.0, pan=-0.12, width=0.4, hall=-18, room=-18, delay=-22,
                    eq=[("peak", 2600, 0.9, 3.0), ("highshelf", 6000, 0.7, 2.0)]),
        "ney": dict(gain=-5.0, pan=0.12, width=0.6, hall=-12, delay=-16,
                    eq=[("peak", 480, 1.0, -2.5), ("highshelf", 2500, 0.7, 2.5)]),
        "qanun": dict(gain=1.0, pan=0.35, width=0.6, hall=-15, room=-18),
        "gliss": dict(gain=-3.0, pan=0.3, width=0.8, hall=-11),
        "strings": dict(gain=-4.0, hall=-12),
        "clap": dict(gain=-5.0, room=-15, hall=-22, eq=[("peak", 1800, 1.0, 2.0)]), "darb": dict(gain=0.0, room=-17, eq=[("peak", 3200, 1.0, 2.0)]),
        "duff": dict(gain=-6.0, pan=-0.1, room=-15), "riq": dict(gain=-6.5, pan=0.3, room=-20),
        "hat": dict(gain=-9.0, pan=0.25), "shaker": dict(gain=-12.0, pan=-0.35),
        "tabl": dict(gain=-5.0, room=-12, hall=-18), "sagat": dict(gain=-20.0, hall=-12),
    }
    return S
