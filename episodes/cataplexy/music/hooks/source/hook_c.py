"""HOOK C - HAPPY LITTLE NIGHTMARE.  132 BPM, D minor with the gypsy-jazz major sixth (Dm6) and a Neapolitan Eb,
triplet-swung 8ths (the '&' lands on the third triplet, 2/3 of the beat, so the band's laughing triplets and the
swing groove agree): electro-swing over a modern club kick.

Identity: a charming, cheeky tune with something wrong underneath.
  * The clarinet hook is a smiling arpeggio that climbs to the major sixth: A-D-F-A-B(!)-A over Dm6, then
    repeated a third higher over F6 (C-F-A-C-D-C), so it sticks after one hearing.
  * The dark twist is how the band LAUGHS: chromatic 8th-note triplets falling 'ha-ha-ha ha-ha-ha ha-ha-ha'
    (A-G#-G | F#-F-E | Eb-D-C#), first on the clarinet alone (bar 4), finally the whole band over the
    Neapolitan Eb -> A7 (bar 8).
  * LAUGH_02_GIGGLE (bar 2): its first full syllable (0.395 s into the file) on the bar-2 downbeat; her giggle
    runs about 0.17 s per syllable; when she stops, the pizzicato strings giggle back in triplets.
  * LAUGH_06_WARM (bar 6): its first big syllable on the bar-6 downbeat over C7; the clarinet answers warmly
    on beats 3-4 with vibrato.
  * Upright bass: a ghost on every beat and a swung walking note on every '&' (the bounce), chromatic
    approach notes into each chord. Upright (honky) piano: the offbeat 'chick'. Club kick + clap underneath.

bars (1-based)  1    full band from sample 0; clarinet hook (Dm6)
                2    LAUGH_02 giggle on the downbeat (Bb7|A7) over a soft pizzicato arpeggio; beat 4: the
                     pizzicato giggles back (triplets)
                3    the answer (sub): clarinet up to D6, shaker
                4    Gm6|A7b9: the clarinet's chromatic triplet 'laugh fall'; pizz answer rising
                5    F6, the charm: CRASH + sub, the hook a third higher hanging on D6, pizzicato arpeggios,
                     tambourine
                6    C7: LAUGH_06 on the downbeat; the clarinet's warm answer on beats 3-4 in her even pulse
                7    payoff: the hook doubled by pizzicato + piano an octave up
                8    Eb | A7: the WHOLE BAND laughs the triplet fall, snare triplets, a diminished giggle up to
                9    FINAL HIT on Dm6(add9): clarinet D6 + pizz + piano + crash + sub
"""
import numpy as np
import instruments as I
import cp_inst as C
import laughs
from parts import hits, kick4, Human
from cp_song import Song

ROOT = {"Dm6": 38, "Bb7": 34, "A7": 33, "Gm6": 43, "A7b9": 33, "F6": 41, "C7": 36, "Eb": 39}
WALK = {"Dm6": [12, 7, 9, 7], "Bb7": [12, 7, 10, 7], "A7": [12, 7, 10, 7], "Gm6": [12, 7, 9, 7],
        "A7b9": [12, 7, 10, 7], "F6": [12, 7, 9, 7], "C7": [12, 7, 10, 7], "Eb": [12, 7, 4, 7]}
VOICE = {"Dm6": [62, 65, 69, 71], "Bb7": [58, 62, 65, 68], "A7": [61, 64, 67, 69], "Gm6": [58, 62, 64, 67],
         "A7b9": [61, 64, 67, 70], "F6": [60, 65, 69, 74], "C7": [60, 64, 67, 70], "Eb": [58, 63, 67, 70]}
# chord tones (pitch classes) for the walking bass's approach notes
TONES = {"Dm6": {2, 5, 9, 11}, "Bb7": {10, 2, 5, 8}, "A7": {9, 1, 4, 7}, "Gm6": {7, 10, 2, 4}, "A7b9": {9, 1, 4, 7, 10},
         "F6": {5, 9, 0, 2}, "C7": {0, 4, 7, 10}, "Eb": {3, 7, 10}}
# pizzicato arpeggio (swung 8ths) for the charm section
ARP = {"F6": [65, 69, 72, 74, 72, 69, 65, 69], "C7": [64, 67, 70, 72, 70, 67, 64, 67],
       "Dm6": [62, 65, 69, 71, 69, 65, 62, 65]}
# bar 2, under her giggle: a soft arpeggio (Bb7 beats 1-2, A7 beat 3), so the bar is alive without the laugh
ARP2 = [(0, 62), (2, 65), (4, 68), (6, 70), (8, 69), (10, 64)]


def approach(nm, root, nr):
    """the '&' of beat 4: a tone of the CURRENT chord a half or whole step from the next root (the piano is still
    voicing the current chord there), nearest first, then not the root, then the lower one."""
    c = [m for m in range(31, 53) if m % 12 in TONES[nm] and 1 <= abs(m - nr) <= 2]
    if not c:
        return root + 7
    return min(c, key=lambda m: (abs(m - nr), m % 12 == root % 12, m))

# ------------------------------------------------------------------ clarinet (step, len16, midi, vel, expr)
M1 = [(0, 2, 69, 0.82), (2, 2, 74, 0.86), (4, 2, 77, 0.9), (6, 2, 81, 0.95), (8, 3, 83, 1.0, dict(scoop=0.6)),
      (12, 1, 81, 0.9)]                                 # short: her giggle's intake starts right after
M1B = [(0, 2, 69, 0.82), (2, 2, 74, 0.86), (4, 2, 77, 0.9), (6, 2, 81, 0.95), (8, 3, 86, 1.0, dict(scoop=0.7)),
       (11, 1, 83, 0.85), (12, 2, 81, 0.9), (14, 2, 77, 0.88)]
M2 = [(0, 2, 72, 0.82), (2, 2, 77, 0.86), (4, 2, 81, 0.9), (6, 2, 84, 0.95),
      (8, 4, 86, 1.0, dict(scoop=0.6, vib=0.15))]       # hangs on the sixth; her warm laugh comes in under it
WARM = [(8, 2, 82, 0.95, dict(scoop=0.5)), (10, 2, 81, 0.88), (12, 2, 79, 0.9), (14, 2, 76, 0.9)]  # her even pulse
M1_END = [(0, 2, 69, 0.85), (2, 2, 74, 0.88), (4, 2, 77, 0.92), (6, 2, 81, 0.96), (8, 3, 83, 1.0, dict(scoop=0.6)),
          (12, 2, 81, 0.92), (14, 2, 77, 0.9)]
FALL4 = [81, 80, 79, 78, 77, 76, 75, 74, 73]           # A G# G | F# F E | Eb D C#  (bar 4, beats 1-3)
FALL8 = [82, 81, 80, 79, 78, 77, 76, 75, 74]           # Bb A Ab | G Gb F | E Eb D   (bar 8, beats 1-3)
UP8 = [73, 76, 82]                                     # C# E Bb: the diminished giggle up (beat 4) -> D6


def halves(c):
    h = c.split("|")
    return h if len(h) == 2 else [c, c]


def clar(s, bar, phrase, hum, gain=1.0, track="clarinet"):
    prev = None
    for item in phrase:
        st, ln, m, v = item[:4]
        ex = dict(item[4]) if len(item) > 4 else {}
        t = s.t(bar, st) + hum.ms(2.0)
        d = s.dur(bar, st, ln) * 0.9
        g = prev[1] if (prev is not None and abs(prev[0] - st) < 0.01 and ln <= 3) else None
        y = C.clarinet(m, d, v * hum.v(0.95, 1.02), glide=g, seed=bar * 31 + st, **ex)
        s.add(track, y, t, gain=gain)
        s.note("clarinet", t, m, d, v)
        prev = (st + ln, m)


def clar_triplets(s, bar, beat0, notes, vel=0.9, track="clarinet", hum=None):
    """chromatic 8th-note triplets from beat `beat0`: a 'laughing' fall (each note a short 'ha')."""
    hum = hum or Human(bar * 7 + beat0)
    for i, m in enumerate(notes):
        b, k = beat0 + i // 3, i % 3
        t = s.tr(bar, b, k) + hum.ms(1.5)
        d = s.beat / 3 * 0.78
        v = vel * (1.0 if k == 0 else 0.86)
        s.add(track, C.clarinet(m, d, v, seed=bar * 50 + i, attack=0.012, release=0.04), t)
        s.note("clarinet", t, m, d, v)


def pizz_notes(s, notes, vel=0.8, pan=0.3, track="pizz", players=3):
    """notes: [(t, midi, vel_scale)]"""
    for i, (t, m, vs) in enumerate(notes):
        s.add(track, C.pizz(m, vel * vs, t60=0.4, players=players, seed=i + int(t * 100)), t, pan=pan)
        s.note("pizz", t, m, 0.2, vel * vs)


def build():
    s = Song("CATAPLEXY_C_HAPPY_LITTLE_NIGHTMARE", "HAPPY LITTLE NIGHTMARE", 132, swing=0.5,
             key="D minor (Dm6 gypsy colour, Neapolitan Eb, A7b9)", t0=0.0, swing8=2 / 3)
    KW = dict(tune=55.0, start=200, p_tau=0.022, hold=0.035, decay=0.11, drive=1.8, click=0.2, knock=0.15,
              knock_hz=1500)
    plan = ["Dm6", "Bb7|A7", "Dm6", "Gm6|A7b9", "F6", "C7", "Dm6", "Eb|A7"]
    for b, c in enumerate(plan):
        for k, nm in enumerate(c.split("|")):
            s.chord(b, 8 * k, nm)
    s.chord(8, 0, "Dm6(add9)")
    s.section(0, "hook", "full band from sample 0; clarinet hook A-D-F-A-B-A")
    s.section(1, "giggle", "LAUGH_02 on the downbeat; pizzicato giggles back on beat 4")
    s.section(2, "hook_answer", "sub; clarinet answer up to D6")
    s.section(3, "laugh_fall", "the clarinet's chromatic triplet fall (Gm6 | A7b9)")
    s.section(4, "charm", "F6: crash + sub, the hook a third higher, pizzicato arpeggios")
    s.section(5, "warm_laugh", "LAUGH_06 on the downbeat (C7); warm clarinet answer")
    s.section(6, "payoff", "hook doubled by pizz + piano")
    s.section(7, "band_laughs", "Eb | A7: the whole band's triplet fall, diminished giggle up")
    s.section(8, "final_hit", "Dm6(add9)")

    # ------------------------------------------------------------ the laughs (whole, untouched)
    l2 = laughs.place(s, 2, s.t(1, 0), anchor=1, gain_db=1.5)
    s.cue(l2[1], "LAUGH_HIT", "LAUGH_02's first full syllable on the bar-2 downbeat", 3)
    l6 = laughs.place(s, 6, s.t(5, 0), anchor=1, gain_db=-1.0)
    s.cue(l6[1], "LAUGH_HIT", "LAUGH_06's first big syllable on the bar-6 downbeat", 3)

    # ------------------------------------------------------------ drums (club kick under a swing band)
    for b in range(8):
        kick4(s, b, (0, 4, 8, 12), **KW)
        hits(s, "clap", I.clap, b, [(4, 1.0), (12, 1.0)], seed=1, tail=0.1, tone=1300)
        hits(s, "snare", I.snare_layer, b, [4, 12], vel=0.55, seed=2)
        hits(s, "hat", I.hat, b, [(x, 0.62 if x % 4 == 2 else 0.36) for x in range(0, 16, 2)], seed=4)
        hits(s, "hat", I.hat, b, [(x, 0.2) for x in (3, 11)], seed=14)
        hits(s, "ohat", I.ohat, b, [(14, 0.7)], seed=3, length=0.18)
        if b >= 2:
            hits(s, "shaker", I.shaker, b, [(x, 0.7 if x % 4 == 2 else 0.4) for x in range(0, 16, 2)], seed=5)
        if b >= 4:
            hits(s, "tamb", I.tamb, b, [(x, 0.75) for x in (2, 6, 10, 14)], seed=7)
    # bar 8 beat 4: snare triplets under the band's giggle
    for k in range(3):
        s.add("snare", I.snare_layer(0.55 + 0.12 * k, idx=40 + k), s.tr(7, 3, k))
    s.cue(s.tr(7, 3, 0), "fill", "snare triplets + diminished giggle up into the final hit", 2)

    # ------------------------------------------------------------ upright bass: ghost on the beat, walk on the '&'
    for b, c in enumerate(plan):
        hs = halves(c)
        nxt = halves(plan[b + 1])[0] if b < 7 else "Dm6"
        hum = Human(b * 29 + 9)
        for beat in range(4):
            nm = hs[0] if beat < 2 else hs[1]
            root = ROOT[nm]
            wk = WALK[nm] if hs[0] == hs[1] else WALK[nm][:2] * 2
            iv = wk[beat]
            m_and = root + iv
            if beat == 3:                                  # step into the next chord
                m_and = approach(nm, root, ROOT[nxt])
            t0 = s.t(b, beat * 4) + hum.ms(1.0)
            d0 = s.dur(b, beat * 4, 1) * 0.8
            gh = root + 12 if root == 34 else root         # a Bb1 ghost would beat against the 55 Hz kick
            vg = 0.45 if beat else 0.6
            s.add("bass", C.bass_upright(gh, d0, vg, seed=b * 8 + beat), t0)
            s.note("bass", t0, gh, d0, vg)
            t1 = s.t(b, beat * 4 + 2) + hum.ms(1.0)
            d1 = s.dur(b, beat * 4 + 2, 2) * 0.86
            s.add("bass", C.bass_upright(m_and, d1, 1.0, slap=0.5 if beat in (1, 3) else 0.2,
                                         seed=b * 8 + beat + 4), t1)
            s.note("bass", t1, m_and, d1, 1.0)

    # ------------------------------------------------------------ upright piano: the offbeat 'chick'
    for b, c in enumerate(plan):
        hs = halves(c)
        hum = Human(b * 11 + 4)
        for beat in range(4):
            nm = hs[0] if beat < 2 else hs[1]
            x = beat * 4 + 2
            t = s.t(b, x) + hum.ms(1.5)
            v = 0.62 if beat in (1, 3) else 0.5
            s.add("piano", C.chord_piano(VOICE[nm], s.dur(b, x, 1.2), v, kind="upright", spread_ms=5, release=0.05,
                                         seed=b * 4 + beat), t)
            s.note("piano", t, VOICE[nm][-1], s.dur(b, x, 1.2), v)

    # ------------------------------------------------------------ clarinet
    hum = Human(303)
    clar(s, 0, M1, hum)
    clar(s, 2, M1B, hum)
    clar_triplets(s, 3, 0, FALL4, vel=0.92)
    clar(s, 4, M2, hum)
    clar(s, 5, WARM, hum)
    clar(s, 6, M1_END, hum)
    clar_triplets(s, 7, 0, FALL8, vel=0.95)
    clar_triplets(s, 7, 3, UP8, vel=0.92)
    s.add("clarinet", C.clarinet(86, 0.4, 1.0, scoop=0.8), s.t(8, 0))
    s.note("clarinet", s.t(8, 0), 86, 0.4, 1.0)
    s.cue(s.t(3, 0), "LAUGH_FALL", "clarinet: chromatic triplet 'ha-ha-ha' fall", 3)
    s.cue(s.t(5, 8), "ANSWER", "clarinet's warm answer to LAUGH_06", 2)
    s.cue(s.t(7, 0), "LAUGH_FALL", "the whole band laughs the triplet fall", 3)

    # ------------------------------------------------------------ pizzicato: giggles, arpeggios, doubling
    # bar 2 beat 4: the strings giggle back at her (falling triplets, like her giggle falls)
    pizz_notes(s, [(s.tr(1, 3, k), m, 1.0 - 0.1 * k) for k, m in enumerate((85, 81, 79))], vel=0.85)
    pizz_notes(s, [(s.t(1, st), m, 0.8 if st % 4 == 0 else 0.6) for st, m in ARP2], vel=0.5, pan=-0.35,
               track="pizz_under", players=4)
    s.cue(s.tr(1, 3, 0), "ANSWER", "pizzicato giggles back (triplets)", 2)
    # bar 4 beat 4: a rising answer to the clarinet's fall (A C# E)
    pizz_notes(s, [(s.tr(3, 3, k), m, 0.85 + 0.07 * k) for k, m in enumerate((69, 73, 76))], vel=0.85)
    # bars 5-6: arpeggios on swung 8ths (soft)
    for b in (4, 5):
        nm = plan[b]
        pizz_notes(s, [(s.t(b, 2 * k), m, 0.8 if k % 2 == 0 else 0.6) for k, m in enumerate(ARP[nm])],
                   vel=0.55, pan=-0.35, track="pizz_arp", players=4)
    # bars 7-8: the hook and the band's fall doubled
    pizz_notes(s, [(s.t(6, st), m, v) for st, ln, m, v, *_ in M1_END], vel=0.75, pan=0.3)
    pizz_notes(s, [(s.tr(7, i // 3, i % 3), m, 0.9) for i, m in enumerate(FALL8)], vel=0.75, pan=0.3)
    pizz_notes(s, [(s.tr(7, 3, k), m, 0.9) for k, m in enumerate(UP8)], vel=0.75, pan=0.3)
    for st, ln, m, v, *_ in M1_END:
        s.add("piano_hi", C.piano(m + 12, s.dur(6, st, ln) * 0.8, 0.55 * v, kind="upright"), s.t(6, st))
    for i, m in enumerate(FALL8 + UP8):
        tt = s.tr(7, i // 3, i % 3)
        s.add("piano_hi", C.piano(m + 12, s.beat / 3 * 0.7, 0.5, kind="upright"), tt)

    # ------------------------------------------------------------ impacts
    for bar in (4, 8):                                   # the first crash is the lift into F6 (bar 5)
        t = s.t(bar, 0)
        s.add("impact", I.sub_boom(0.8, f0=90, f1=46), t)
        s.add("crash", I.crash(0.75, idx=bar + 3), t)
    s.add("impact", I.sub_boom(0.6, f0=90, f1=46), s.t(2, 0))
    s.add("rev", I.reverse_cymbal(s.t(4, 0) - s.t(3, 12), 0.6), s.t(3, 12))
    t8 = s.t(8, 0)
    s.final_t = t8
    s.add("kick", I.kick(1.0, **KW), t8)
    s.kicks.append(t8)
    s.add("bass", C.bass_upright(38, 0.5, 0.8, slap=0.3), t8)
    s.add("clap", I.clap(1.0, idx=60, tail=0.14, tone=1300), t8)
    s.add("piano", C.chord_piano([50, 57, 62, 65, 69, 71, 76], 0.8, 0.85, kind="upright", spread_ms=9, release=0.3,
                                 seed=91), t8)
    pizz_notes(s, [(t8, 74, 1.0), (t8 + 0.004, 86, 0.8)], vel=0.9, pan=0.3)
    s.cue(s.t(2, 0), "HOOK", "hook answer downbeat: sub + clarinet up to D6", 3)
    s.cue(s.t(4, 0), "LIFT", "F6, the charm: crash + sub, the hook a third higher", 3)
    s.cue(t8, "FINAL", "final hit: Dm6(add9)", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "laugh2": dict(g=0.0, plate=-15),
    "laugh6": dict(g=0.0, plate=-15),
    "kick": dict(g=-1.5),
    "bass": dict(g=1.5, sc=4.0, rel=0.07, eq=((140, 0.9, -4.5), (250, 1.0, -2.5), (750, 1.0, 2.0)), ld=1.5),
    "clap": dict(g=-3.0, plate=-13, room=-14),
    "snare": dict(g=-8.0, plate=-16, room=-14),
    "hat": dict(g=-12.0),
    "ohat": dict(g=-12.0, sc=3.0, rel=0.1),
    "shaker": dict(g=-18.0),
    "tamb": dict(g=-17.0),
    "piano": dict(g=-9.5, sc=3.0, rel=0.09, room=-12, plate=-18, hp=180, eq=((260, 1.0, -2.0),), ld=4.0),
    "piano_hi": dict(g=-14.0, room=-12, plate=-15, hp=300, ld=3.0),
    "clarinet": dict(g=-6.0, sc=1.5, rel=0.12, plate=-15, hall=-20, room=-16, dly=-20, ld=4.0),
    "pizz": dict(g=-7.5, room=-12, plate=-16, hp=150, ld=3.0),
    "pizz_arp": dict(g=-10.0, room=-12, plate=-16, hp=150, ld=4.0),
    "pizz_under": dict(g=-11.0, room=-12, plate=-16, hp=150, ld=9.0),
    "impact": dict(g=-7.0),
    "crash": dict(g=-14.0, hall=-18),
    "rev": dict(g=-13.0, hall=-14),
}
DELAY = 0.75 * 60 / 132
FADE_OUT = 0.15
