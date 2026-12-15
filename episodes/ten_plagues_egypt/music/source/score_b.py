"""B — WRATH OF EGYPT.  138 BPM, F Hijaz (F Gb A Bb C Db Eb), straight 16ths, 37 bars + final hit.

Hook "Stab-Stab-Cascade": two hard string stabs on the tonic F5 (a 3+3 push), then a 16th cascade down the
Hijaz scale (Eb Db C Bb A Gb) that lands with a thud on F4; the second bar answers from Db5 with a trill, the third
bar stabs F5 then the b2 (Gb5) before cascading, the fourth closes on the Gb->F Hijaz cadence.  The lead is a
unison string section (sharp marcato stabs, slides) doubled an octave lower by oud and sparkled by qanun.
Rhythmic identity: four-on-the-floor + SAIDI darbuka (D.T...D.D...T...) + tabl on the Saidi doums + a rolling
16th bass (the three 16ths after every kick), with darbuka rolls into every 4th bar and one-beat band stops
(the plague-reveal hits) every 8 bars.
"""
from score_common import Song
from egypt_inst import qanun_gliss

BPM = 138.0
F4, Gb4, A4, Bb4, C5, Db5, Eb5, F5, Gb5, A5, Bb5 = 65, 66, 69, 70, 72, 73, 75, 77, 78, 81, 82
F1, Gb1, Bb1, Eb2, C2, Db2 = 29, 30, 34, 39, 36, 37
HIJAZ_F = [5, 6, 9, 10, 0, 1, 3]

ST = dict(art="stab")
H1 = [(0, 2, F5, ST), (3, 2, F5, ST), (6, 1, Eb5), (7, 1, Db5), (8, 1, C5), (9, 1, Bb4), (10, 1, A4), (11, 1, Gb4),
      (12, 3, F4, dict(art="marcato")), (15, 1, C5)]
H2 = [(0, 2, Db5, dict(art="stab", slide_from=C5, glide=0.03)), (3, 2, C5, ST), (6, 1, Bb4), (7, 1, A4),
      (8, 1, Bb4), (9, 1, C5), (10, 1, Db5), (11, 1, Eb5), (12, 3, Db5, dict(art="marcato")), (15, 1, C5)]
H3 = [(0, 2, F5, ST), (3, 2, Gb5, ST), (6, 1, F5), (7, 1, Eb5), (8, 1, Db5), (9, 1, C5), (10, 1, Bb4), (11, 1, A4),
      (12, 2, Bb4, dict(art="marcato")), (14, 2, A4)]
H4 = [(0, 1, Gb5), (1, 1, F5), (2, 1, Eb5), (3, 1, Db5), (4, 2, C5, ST), (6, 2, A4, ST), (8, 3, Gb4, dict(art="marcato")),
      (11, 1, A4), (12, 4, F4, dict(art="legato"))]
# the stop version of bar 4: cadence, a hit on beat 3, then one beat of silence (the reveal hole)
H4S = [(0, 1, Gb5), (1, 1, F5), (2, 1, Eb5), (3, 1, Db5), (4, 2, C5, ST), (6, 2, A4, ST), (8, 2, F4, ST)]
HOOK = [H1, H2, H3, H4]

# B-theme (strings, long dramatic lines with slides) over | Bbm | Gb | Ebm | Gb->F |
THEME = [
    [(0, 4, F5, dict(art="legato", slide_from=Eb5, glide=0.08)), (4, 2, Eb5, dict(art="legato")),
     (6, 2, Db5, dict(art="legato")), (8, 6, Bb4, dict(art="legato")), (14, 2, C5, dict(art="legato"))],
    [(0, 4, Db5, dict(art="legato")), (4, 2, Eb5, dict(art="legato")), (6, 2, F5, dict(art="legato")),
     (8, 6, Gb5, dict(art="legato", slide_from=F5, glide=0.06)), (14, 1, F5), (15, 1, Eb5)],
    [(0, 4, Eb5, dict(art="legato")), (4, 2, Db5, dict(art="legato")), (6, 2, C5, dict(art="legato")),
     (8, 4, Bb4, dict(art="legato")), (12, 2, A4, dict(art="legato")), (14, 2, Bb4, dict(art="legato"))],
    [(0, 2, Gb5, ST), (2, 2, F5, ST), (4, 2, Eb5, ST), (6, 2, Db5, ST), (8, 4, C5, dict(art="marcato")),
     (12, 4, A4, dict(art="legato"))],
]
# oud 16th drive under the B-theme (one bar per chord; root-relative Hijaz cells)
OUD_DRIVE = [0, 1, 4, 1, 0, 1, 4, 5, 7, 5, 4, 1, 0, 1, 4, 1]   # semitones over the chord root (b2 colour)

ROLL_BASS = [(1, 0), (2, 0), (3, 12), (5, 0), (6, 0), (7, 0), (9, 0), (10, 0), (11, 12), (13, 0), (14, 1), (15, 0)]
SAIDI = "D.T...D.D...T..."
SAIDI_2 = "D.Tk..DkD.k.T.kk"
SAIDI_3 = "DkTkS.DkD.kTTRkk"


def build():
    S = Song("THE 10 PLAGUES OF EGYPT — B: WRATH OF EGYPT", "WRATH_OF_EGYPT", BPM, 0.0, 37, 65.0,
             "F", "Hijaz on F (F Gb A Bb C Db Eb)")

    def hook_bar(bar, ph, tr=0, v=0.9, oud=True, qanun=True, low=False, hook=True):
        S.phrase("strings", bar, ph, tr=tr, v=v, hook=hook)
        if oud:
            S.phrase("oud", bar, [(q[0], q[1], q[2]) for q in ph], tr=tr - 12, v=0.85)
        if qanun:
            S.phrase("qanun", bar, [(q[0], q[1], q[2]) for q in ph], tr=tr, v=0.55, oct=False)
        if low:   # cellos double the stabs and landings two octaves down
            for q in ph:
                if q[1] >= 2 or (len(q) > 3 and q[3].get("art") == "stab"):
                    S.note("cello", bar, q[0], min(q[1], 2), q[2] - 24 + tr, 0.8, art="stab")

    def bass_bar(bar, root, v=1.0, upto=16, pat=ROLL_BASS):
        for (s, iv) in pat:
            if s >= upto:
                continue
            acc = 1.0 if s in (6, 14) else (0.8 if s % 4 == 3 else 0.88)
            S.note("bass", bar, s, 0.85, root + iv, v * acc, gate=0.9)

    def drums_bar(bar, darb=SAIDI, clap=True, hats=1, riq=1, tabl=True, upto=16, kick_v=1.0):
        for s in (0, 4, 8, 12):
            if s < upto:
                S.hit("kick", bar, s, kick_v)
        if clap:
            for s in (4, 12):
                if s < upto:
                    S.hit("clap", bar, s, 0.92)
        p = darb[:upto] + "." * (16 - upto)
        S.darb(bar, p, v=0.92)
        if tabl:
            for s, vv in ((0, 1.0), (6, 0.75), (8, 0.85)):
                if s < upto:
                    S.hit("tabl", bar, s, vv)
        if hats:
            for s in range(min(16, upto)):
                if s % 4 == 2:
                    S.hit("hat", bar, s, 0.55 * hats, open=True)
                elif hats > 1 or s % 2 == 0:
                    S.hit("hat", bar, s, (0.3 if s % 2 else 0.42) * hats)
        if riq:
            for s in range(0, min(16, upto)):
                if s % 4 == 2:
                    S.hit("riq", bar, s, 0.8)
                elif riq > 1 and s % 2 == 1:
                    S.hit("riq", bar, s, 0.3)

    def impact(bar, big=True, root=53):
        S.hit("boom", bar, 0, 1.0 if big else 0.75)
        S.hit("duff", bar, 0, 1.0, stroke="duff_dum")
        S.note("cello", bar, 0, 2, root, 0.9, art="stab")

    def stop(bar):
        """one-beat band stop on beat 4 (steps 12-15): only a darbuka pickup roll remains."""
        S.roll("darb", bar, 13, 3, 0.35, 1.0, rate=2)

    # ------------------------------------------------------------------------------------ INTRO (bars 1-2)
    S.section(0, "INTRO HOOK", "string stabs F5-F5 at 0.00 s over the four-on-the-floor kick, Saidi darbuka and "
                               "tabl; the rolling bass enters under a soft filter; no clap/hats yet (narrator room)")
    impact(0)
    S.hit("sagat", 0, 0, 0.3)
    S.accent(0, 0, 3, "hook + impact (0.00 s)")
    for b in (0, 1):
        hook_bar(b, HOOK[b], v=0.82, qanun=(b == 1))
        bass_bar(b, F1, v=0.65 + 0.15 * b)
        drums_bar(b, SAIDI, clap=False, hats=0, riq=b, tabl=True, kick_v=0.95)
    S.roll("darb", 1, 12, 4, 0.3, 0.95)

    # ------------------------------------------------------------------------------------ MAIN (bars 3-10)
    S.section(2, "MAIN DANCE", "full groove at 3.48 s: clap, 16th hats, riq, rolling bass wide open; hook x2; "
                               "bar 10 ends in the first one-beat stop")
    impact(2)
    S.accent(2, 0, 3, "FULL GROOVE (3.48 s)")
    for i, b in enumerate(range(2, 10)):
        ph = HOOK[i % 4]
        last = (b == 9)
        if last:
            ph = H4S
        hook_bar(b, ph, low=(b >= 6))
        if (i % 4) == 3:   # Hijaz cadence in the bass: Gb for two beats, then home to F
            bass_bar(b, Gb1, upto=8)
            bass_bar(b, F1, upto=12 if last else 16, pat=[p for p in ROLL_BASS if p[0] >= 8])
        else:
            bass_bar(b, F1)
        drums_bar(b, SAIDI_2 if b >= 6 else SAIDI, hats=1 if b < 6 else 2, riq=1 if b < 6 else 2,
                  upto=12 if last else 16)
        if last:
            stop(b)
    S.roll("darb", 5, 12, 4, 0.3, 1.0)
    S.accent(6, 0, 2, "hook pass 2: cellos double the stabs (10.43 s)")
    S.hit("boom", 6, 0, 0.7)
    S.hit("duff", 6, 0, 0.9, stroke="duff_dum")
    S.accent(9, 12, 3, "STOP: one beat of silence (17.17 s)")

    # ------------------------------------------------------------------------------------ B-THEME (bars 11-14)
    S.section(10, "B-THEME", "strings sing long dramatic lines with slides over Bbm | Gb | Ebm | Gb->F; the oud "
                             "drives 16ths underneath; qanun glissando into the evolution")
    impact(10)
    S.accent(10, 0, 3, "B-THEME after the stop (17.39 s)")
    roots = [Bb1, Gb1, Eb2 - 12 + 12, Gb1]
    oroots = [58, 54, 51, 54]
    for i, b in enumerate(range(10, 14)):
        S.phrase("strings", b, THEME[i], v=0.85)
        S.phrase("strings2", b, [(q[0], q[1], q[2] - 12, dict(art=(q[3] if len(q) > 3 else {}).get("art", "legato")))
                                 for q in THEME[i]], v=0.6)
        for k, iv in enumerate(OUD_DRIVE):
            S.note("oud", b, k, 1, oroots[i] + iv, 0.75 if k % 4 else 0.95, gate=0.85)
        if i == 3:
            bass_bar(b, Gb1, upto=8)
            bass_bar(b, F1, pat=[p for p in ROLL_BASS if p[0] >= 8])
        else:
            bass_bar(b, roots[i])
        drums_bar(b, SAIDI_2, hats=2, riq=2)
    S.accent(12, 0, 2, "Ebm: the line falls (20.87 s)")
    for e in qanun_gliss(S.t(14, 0) - 0.01, 53, 89, HIJAZ_F, dur=0.6, v=0.6):
        S.ev["gliss"].append(e)
    S.roll("darb", 13, 8, 8, 0.25, 1.0)

    # ------------------------------------------------------------------------------------ EVOLUTION (15-24)
    S.section(14, "EVOLUTION", "hook back with cellos and 16th riq; bars 19-22 call and response: the strings keep "
                               "only the two stabs, the darbuka answers with rolls in the gaps; bars 23-24 rising "
                               "unison Hijaz runs over a crescendo roll")
    impact(14)
    S.accent(14, 0, 3, "EVOLUTION (24.35 s)")
    for i, b in enumerate(range(14, 18)):
        hook_bar(b, HOOK[i], low=True)
        bass_bar(b, F1, v=1.04)
        drums_bar(b, SAIDI_3, hats=2, riq=2)
    S.roll("darb", 17, 12, 4, 0.3, 1.0)
    S.accent(18, 0, 3, "CALL & RESPONSE: stab-stab / darbuka answers (31.30 s)")
    impact(18, big=False)
    answers = ["......DkTkSkTkDD", "......TkTkDkSkTk", "......DkTkTkTkSS", "......RRRRRRDkTk"]
    for i, b in enumerate(range(18, 22)):
        st = HOOK[i][:2]
        hook_bar(b, st, low=True, qanun=False, oud=True)
        S.phrase("strings", b, [(12, 3, HOOK[i][8][2] if len(HOOK[i]) > 8 else F4, dict(art="marcato"))], v=0.85)
        S.darb(b, answers[i], v=1.0)
        for s in (6, 8, 10):
            S.hit("tabl", b, s, 0.7 + 0.1 * (s == 8))
        bass_bar(b, F1, v=1.05)
        drums_bar(b, "D.T...", hats=2, riq=1, tabl=False)
    S.accent(20, 0, 2, "call & response 2 (34.78 s)")
    # build: rising unison runs, crescendo
    S.section(22, "BUILD", "unison 16th runs up the Hijaz scale on strings + oud + qanun, tabl 3+3+2, darbuka roll "
                           "crescendo, rolling bass rising F -> Gb")
    S.accent(22, 0, 3, "BUILD (38.26 s)")
    run_notes = [65, 66, 69, 70, 72, 73, 75, 77]
    for k, b in enumerate((22, 23)):
        base = 0 if k == 0 else 12
        for s in range(16):
            m = run_notes[s % 8] + 12 * (s // 8) + base - 12
            S.note("strings", b, s, 1, m, 0.7 + 0.02 * s, art="marcato")
            S.note("oud", b, s, 1, m - 12, 0.8)
            if s % 2 == 0:
                S.note("qanun", b, s, 1, m, 0.5, oct=False)
        for s in (0, 3, 6, 8, 11, 14):
            S.hit("tabl", b, s, 0.8 + 0.05 * k)
        bass_bar(b, F1 if k == 0 else Gb1, v=1.0 + 0.05 * k)
        drums_bar(b, "D..T..D.D..T..T.", hats=2, riq=2, tabl=False)
        S.roll("darb", b, 8, 8, 0.25 + 0.35 * k, 0.8 + 0.2 * k)
    S.note("cello", 23, 12, 4, Gb1 + 24, 0.8, art="trem")

    # ------------------------------------------------------------------------------------ PEAK (25-30)
    S.section(24, "PEAK", "everything: hook on strings in octaves + oud + qanun, cellos, tabl, 16th riq and hats, "
                          "heaviest bass; bar 30 ends in the second one-beat stop")
    impact(24)
    S.hit("sagat", 24, 0, 0.3)
    S.accent(24, 0, 3, "PEAK DROP (41.74 s)")
    for i, b in enumerate(range(24, 30)):
        ph = HOOK[i % 4]
        last = (b == 29)
        if last:
            ph = H4S
        hook_bar(b, ph, low=True, v=0.95)
        S.phrase("strings2", b, [(q[0], q[1], q[2] + 12, dict(art=(q[3] if len(q) > 3 else {}).get("art", "marcato")))
                                 for q in ph if q[2] + 12 <= 90], v=0.55)
        if i % 4 == 3 or last:
            bass_bar(b, Gb1, v=1.08, upto=8)
            bass_bar(b, F1, v=1.08, upto=12 if last else 16, pat=[p for p in ROLL_BASS if p[0] >= 8])
        else:
            bass_bar(b, F1, v=1.08)
        drums_bar(b, SAIDI_3, hats=2, riq=2, upto=12 if last else 16)
        if last:
            stop(b)
    S.hit("boom", 28, 0, 0.8)
    S.hit("duff", 28, 0, 0.9, stroke="duff_dum")
    S.accent(28, 0, 2, "peak, second phrase (48.70 s)")
    S.accent(29, 12, 3, "STOP 2 (51.52 s)")

    # ------------------------------------------------------------------------------------ FINAL (31-37)
    S.section(30, "FINAL PROGRESSION", "the hook climbs to Bb Hijaz (up a fourth) for four bars, then returns home "
                                       "to F with everything for the last call and the cadence")
    impact(30, root=58)
    S.accent(30, 0, 3, "FINAL: hook in Bb (52.17 s)")
    for i, b in enumerate(range(30, 34)):
        hook_bar(b, HOOK[i], tr=5 - 12, low=True, v=0.95)
        S.phrase("strings2", b, [(q[0], q[1], q[2] + 5, dict(art=(q[3] if len(q) > 3 else {}).get("art", "marcato")))
                                 for q in HOOK[i]], v=0.55)
        bass_bar(b, Bb1, v=1.08)
        drums_bar(b, SAIDI_3, hats=2, riq=2)
    S.roll("darb", 33, 8, 8, 0.3, 1.0)
    for e in qanun_gliss(S.t(34, 0) - 0.01, 58, 89, HIJAZ_F, dur=0.5, v=0.6):
        S.ev["gliss"].append(e)
    S.section(34, "LAST CALL", "home in F: hook with everything, final stop-cadence and the last hit")
    impact(34)
    S.accent(34, 0, 3, "LAST CALL, home in F (59.13 s)")
    for i, b in enumerate(range(34, 37)):
        ph = [H1, H3, H4S][i]
        hook_bar(b, ph, low=True, v=1.0)
        S.phrase("strings2", b, [(q[0], q[1], q[2] + 12, dict(art="marcato")) for q in ph if q[2] + 12 <= 90], v=0.6)
        bass_bar(b, F1, v=1.1, upto=12 if i == 2 else 16)
        drums_bar(b, SAIDI_3, hats=2, riq=2, upto=12 if i == 2 else 16)
    S.roll("darb", 36, 12, 4, 0.4, 1.0, rate=2)
    S.accent(36, 8, 2, "cadence hit (63.48 s)")
    # final hit (bar 38 downbeat = 64.35 s)
    S.accent(37, 0, 3, "FINAL HIT (64.35 s)")
    S.hit("kick", 37, 0, 1.15)
    S.hit("boom", 37, 0, 1.1)
    S.hit("tabl", 37, 0, 1.0)
    S.hit("duff", 37, 0, 1.0, stroke="duff_dum")
    S.hit("darb", 37, 0, 1.0, stroke="doum")
    S.hit("clap", 37, 0, 0.9)
    S.note("strings", 37, 0, 3, F5, 1.0, art="stab")
    S.note("strings2", 37, 0, 3, F4, 0.8, art="stab")
    S.note("cello", 37, 0, 3, 41, 0.9, art="stab")
    S.note("oud", 37, 0, 4, 41, 1.0, ring=True)
    S.note("qanun", 37, 0, 4, 77, 0.8, let=True)
    S.note("bass", 37, 0, 3, F1, 1.1)

    for b, lab in [(2, "groove drop"), (6, "hook pass 2"), (10, "after stop 1: B-theme"), (14, "evolution"),
                   (18, "call & response"), (22, "build"), (24, "peak drop"), (28, "peak, second phrase"),
                   (30, "after stop 2: final in Bb"), (34, "last call")]:
        S.plague_slot(b, 0, lab)

    S.params = {
        "strings": dict(inst="strings", seed=21, kw=dict(desks=7, bright=1.2, vib_cents=16)),
        "strings2": dict(inst="strings", seed=22, kw=dict(desks=5, bright=1.0, vib_cents=14)),
        "cello": dict(inst="strings", seed=23, kw=dict(desks=4, bright=0.8, vib_cents=10)),
        "oud": dict(inst="oud", seed=24, kw=dict(bright=1.2)),
        "qanun": dict(inst="qanun", seed=25, kw=dict(octave=0.35)),
        "gliss": dict(inst="qanun", seed=26, kw=dict(octave=0.0, ring=0.6)),
        "bass": dict(inst="bass_heavy", seed=27, kw=dict(growl=0.62, sub=0.62)),
        "kick": dict(inst="kick", kw=dict(tail_hz=50.0, punch=1.15)),
        "clap": dict(inst="clap"), "darb": dict(inst="darb"), "duff": dict(inst="duff"),
        "riq": dict(inst="riq"), "hat": dict(inst="hat"), "tabl": dict(inst="tabl", kw=dict(f0=68.0)),
        "boom": dict(inst="boom"), "sagat": dict(inst="sagat"),
        "_lufs": -13.0, "_hall_t60": 2.2, "_duck_bass": 10.0, "_tail_fade": 0.5,
        "_tone": [("peak", 260, 0.9, -2.5), ("peak", 520, 1.0, -1.0), ("highshelf", 3800, 0.7, 2.5)],
    }
    S.mix = {
        "kick": dict(gain=-0.5), "bass": dict(gain=-1.0, eq=[("high", 34, 0, 0)]), "boom": dict(gain=-6.0, eq=[("high", 30, 0, 0)]),
        "strings": dict(gain=0.0, hall=-13, room=-18, delay=-22, eq=[("peak", 2400, 1.0, 1.5)]),
        "strings2": dict(gain=-6.0, hall=-12, eq=[("peak", 400, 1.0, -2.0)]),
        "cello": dict(gain=-4.0, hall=-14, eq=[("high", 70, 0, 0)]),
        "oud": dict(gain=2.0, pan=-0.2, width=0.4, hall=-18, room=-18,
                    eq=[("peak", 2600, 0.9, 3.0), ("peak", 300, 1.0, -2.0)]),
        "qanun": dict(gain=-1.0, pan=0.3, width=0.6, hall=-15, room=-18),
        "gliss": dict(gain=-3.0, pan=0.25, width=0.8, hall=-11),
        "clap": dict(gain=-4.0, room=-15, hall=-21, eq=[("peak", 1800, 1.0, 2.0)]),
        "darb": dict(gain=0.0, room=-17, eq=[("peak", 3200, 1.0, 2.0)]),
        "duff": dict(gain=-5.0, pan=-0.1, room=-15), "riq": dict(gain=-7.0, pan=0.3, room=-20),
        "hat": dict(gain=-9.0, pan=0.2), "tabl": dict(gain=-3.0, room=-12, hall=-18), "sagat": dict(gain=-20.0, hall=-12),
    }
    return S
