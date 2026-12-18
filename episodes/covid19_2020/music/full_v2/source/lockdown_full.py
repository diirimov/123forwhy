"""COVID-19 - THE YEAR THE WORLD STOPPED : LOCKDOWN GROOVE, full 60 s soundtrack.

Built only from the approved 15 s preview (hook_1_preview.py, frozen copy): same 132 BPM, swing 0.53, F minor
(Phrygian Gb, harmonic-minor E), same kick, gallop roll bass, sinister lead riff, glass double, monitor tone,
pad, claps, hats, rim and tambourine. Bars 1-6 are the approved opening note for note (same seeds). After that
the riff is developed by sequence, octave stacking, a falling line, an augmented bell version and finally its
major-mode version; a variation every 4 bars, fills and stops on the story's turns, an uplifting F-major ending.

33 bars x 1.818 s = 60.000 s. bars (1-based) and the story beat each one carries:
  A  1-2   narration bed (the line "In 2020, a deadly virus swept across the world.")     0.00
     3-6   TITLE hit (COVID-19) + hook x2; "before" montage and the kitchen                 3.64
  B  7-10  THE WORLD STOPS: riff + glass, tamb 16ths; bar 8 beat 4 STOP (shutters);
           bars 9-10 "lockdown filter" (band muffled to 420 Hz, opens over 2 bars; the
           kick stays): the match cut to the empty street                                  10.91
  C  11-14 FIRST SYMPTOMS: the riff in sequence (Db, Eb, Fm, C7); accents on 12, 13, 14
           (Fever / Dry cough / Loss of smell); bar 14 beat 4 STOP = the held breath       18.18
  D  15-18 INSIDE THE BODY (drop): riff with octave-below double + glass, crash, falling
           line in bar 18 ("her oxygen levels dropped")                                     25.45
  E  19-22 THE AMBULANCE: Bbm-C-Db-C, monitor pairs, 16th hats, snare roll into bar 23    32.73
  F  23-26 ISOLATION: lead rests; the riff augmented on glass over Db-Ab-Eb-Fm, pluck
           arpeggios, monitor answers (the video call), groove kept                        40.00
  G  27-29 REUNION build: Db-Eb-Bb|C, lead back, snare 8ths -> 16ths; bar 29 beat 4 STOP
           (palms about to touch)                                                          47.27
  H  30-32 UPLIFT: the riff in F MAJOR (A and E natural), F-Bb-Db|Eb, everything doubled  52.73
     33    FINAL HIT on F major (58.18 s), ring-out with two steady monitor blips that lead
           back into bar 1's blips (seamless loop)                                         58.18
"""
import instruments as I
from parts import melody, doubled, bassline, hits, kick4, Human
from song import Song
from hook_1_preview import (A1, A2, A3, A4, roll, TURN_F, TURN_TO_GB, HALF_GB, HALF_C, FM, GB, DB, CM,
                            F2, Gb2, C2, Db2)

NB = 33                      # bars 0..32; bar 32 holds the final hit
Eb2, Bb1, Ab1 = 39, 34, 44   # Ab2 (44) keeps the roll in the same register as F2/Gb2

PLAN = ["Fm", "Gb", "Fm", "Gb|C", "Fm", "Db|C",            # A  (approved opening, bars 1-6)
        "Fm", "Gb", "Fm", "Gb|C",                          # B  world stops
        "Db", "Eb", "Fm", "C",                             # C  symptoms
        "Fm", "Gb", "Fm", "Db|C",                          # D  inside the body
        "Bbm", "C", "Db", "C",                             # E  ambulance
        "Db", "Ab", "Eb", "Fm",                            # F  isolation
        "Db", "Eb", "Bb|C",                                # G  reunion build
        "F", "Bb", "Db|Eb",                                # H  uplift
        "F"]                                               # final hit
ROOT = {"Fm": F2, "F": F2, "Gb": Gb2, "C": C2, "Db": Db2, "Eb": Eb2, "Bbm": Bb1, "Bb": Bb1, "Ab": Ab1}
PADV = {"Fm": FM, "Gb": GB, "Db": DB, "C": CM, "Eb": [67, 70, 75, 79], "Bbm": [65, 70, 73, 77],
        "Ab": [63, 68, 72, 75], "F": [65, 69, 72, 77], "Bb": [65, 70, 74, 77]}
ARP = {"Db": [61, 65, 68, 73], "Ab": [60, 63, 68, 72], "Eb": [63, 67, 70, 75], "Fm": [60, 65, 68, 72],
       "F": [60, 65, 69, 72], "Bb": [62, 65, 70, 74]}

# ---------------------------------------------------------------- lead phrases (step, len, midi[, vel])
B1 = [(0, 2, 77), (3, 1, 77, 0.8), (4, 2, 80), (7, 1, 79, 0.85), (8, 1, 77), (10, 2, 73, 0.9), (12, 2, 75),
      (15, 1, 77, 0.85)]                                       # the riff over Db (C -> Db)
B2 = [(0, 2, 79), (3, 1, 79, 0.8), (4, 2, 82), (7, 1, 80, 0.85), (8, 1, 79), (10, 2, 75, 0.9), (12, 2, 77),
      (15, 1, 79, 0.85)]                                       # ...a tone higher over Eb (sequence)
C7RUN = [(0, 2, 79), (3, 1, 77, 0.85), (4, 1, 76), (6, 1, 72), (8, 3, 70)]          # G F E C Bb | stop
DESC = [(0, 2, 78), (3, 1, 77, 0.85), (4, 1, 75), (6, 1, 73), (8, 1, 72), (10, 1, 70), (12, 1, 68),
        (14, 2, 67)]                                           # Gb F Eb Db | C Bb Ab G : oxygen dropping
E1 = [(0, 2, 77), (3, 1, 77, 0.8), (4, 2, 80), (7, 1, 79, 0.85), (8, 1, 77), (10, 2, 73, 0.9), (12, 2, 70),
      (15, 1, 73, 0.85)]                                       # over Bbm
E2 = [(0, 2, 79), (3, 1, 79, 0.8), (4, 2, 80), (7, 1, 79, 0.85), (8, 1, 76), (10, 2, 72, 0.9), (12, 2, 70),
      (15, 1, 72, 0.85)]                                       # over C7 (Ab = b9)
E4 = [(0, 2, 84), (3, 1, 82, 0.85), (4, 1, 80), (6, 1, 79), (8, 4, 76)]            # C Bb Ab G E~ | roll
G3 = [(0, 2, 77), (3, 1, 77, 0.85), (4, 2, 82), (7, 1, 81, 0.9), (8, 2, 79), (10, 2, 76)]   # F F Bb A G E | stop
M1 = [(0, 2, 77), (3, 1, 77, 0.8), (4, 2, 81), (7, 1, 79, 0.85), (8, 1, 77), (10, 2, 72, 0.9), (12, 2, 76),
      (15, 1, 77, 0.85)]                                       # THE RIFF IN F MAJOR: F F A G F C E F
M3 = [(0, 2, 77), (3, 1, 77, 0.8), (4, 2, 81), (7, 1, 79, 0.85), (8, 1, 77), (10, 2, 84), (12, 1, 82),
      (14, 2, 81)]                                             # ... climbing to C6 over Bb
M8 = [(0, 2, 80), (3, 1, 77, 0.85), (4, 1, 80), (6, 1, 84), (8, 2, 82), (11, 1, 79, 0.85), (12, 1, 82),
      (14, 2, 86)]                                             # Ab F Ab C | Bb G Bb D -> final
# the riff augmented on glass (isolation): long tones, same contour
GL = {22: [(0, 3, 77), (3, 3, 80), (6, 2, 79), (8, 4, 77), (12, 2, 73), (14, 2, 75)],
      23: [(0, 3, 72), (3, 3, 75), (6, 2, 77), (8, 6, 75), (14, 2, 72)],
      24: [(0, 3, 79), (3, 3, 82), (6, 2, 80), (8, 4, 79), (12, 2, 75), (14, 2, 77)],
      25: [(0, 3, 77), (3, 3, 80), (6, 2, 84), (8, 8, 77)]}

LEAD = {0: None, 1: None, 2: A1, 3: A2, 4: A3, 5: A4,          # 0-1 handled as the soft tease below
        6: A1, 7: A2, 8: A3, 9: A4,
        10: B1, 11: B2, 12: A1, 13: C7RUN,
        14: A1, 15: A2, 16: A3, 17: DESC,
        18: E1, 19: E2, 20: B1, 21: E4,
        26: B1, 27: B2, 28: G3,
        29: M1, 30: M3, 31: M8}
GLASS_DBL = {6, 7, 14, 15, 16, 17, 20, 21, 29, 30, 31}         # glass an octave over the lead
LOW_DBL = {14, 15, 16, 17, 29, 30, 31}                         # lead an octave below (drop + uplift)
STOP = {1: 12, 5: 12, 7: 12, 13: 12, 28: 12}                   # bar -> step where the band stops / fills
FILTER = (None, None)                                          # set in build(): (t0, t1)


# bass approach on steps 13-15 into the next chord's root: (semitones below the target), scale-aware
APPROACH_MINOR = {5: (-5, -2, 0), 6: (-3, -1, 0), 1: (-5, -1, 0), 0: (-4, -2, 0), 3: (-5, -2, 0),
                  10: (-5, -2, 0), 8: (-5, -1, 0)}                     # keyed by target pitch class
APPROACH_MAJOR = {5: (-5, -1, 0), 10: (-5, -1, 0), 1: (-5, -1, 0), 3: (-5, -2, 0), 0: (-5, -1, 0)}


def turn_into(cur, nxt, major=False):
    """Bass approach on steps 13-15 from chord cur into chord nxt (generalises TURN_F / TURN_TO_GB)."""
    if nxt is None:
        return TURN_F
    tgt = ROOT[nxt.split("|")[0]]
    d = tgt - ROOT[cur]                       # ROOT holds each chord's register, so this is the real leap
    shape = (APPROACH_MAJOR if major else APPROACH_MINOR)[tgt % 12]
    return [(13, 1, d + shape[0], 0.6), (14, 1, d + shape[1], 0.95), (15, 1, d + shape[2], 0.75)]


def build():
    s = Song("COVID19_LOCKDOWN_GROOVE_FINAL", "LOCKDOWN GROOVE (full)", 132, swing=0.53,
             key="F minor (Phrygian b2, harmonic-minor E) -> F major ending")
    KW = dict(tune=51.9, start=215, hold=0.046, decay=0.125, drive=2.1, click=0.24, knock=0.16, knock_hz=1800)
    for b, c in enumerate(PLAN):
        if "|" in c:
            a, z = c.split("|")
            s.chord(b, 0, a); s.chord(b, 8, z)
        else:
            s.chord(b, 0, c)
    for bar, name, desc in (
            (0, "narration_bed", "full groove from sample 0; riff teased filtered; monitor blips; voice room"),
            (2, "title_hit", "impact + crash: COVID-19 title; full riff (before-lockdown montage, kitchen)"),
            (6, "world_stops", "riff + glass + tambourine 16ths; montage on the beat; bar 8 beat 4 stop"),
            (8, "lockdown_filter", "match cut to the empty street: band muffled, opening over 2 bars"),
            (10, "symptoms", "riff in sequence Db-Eb-Fm-C7; accents on bars 12-14; held-breath stop"),
            (14, "inside_the_body", "drop: riff + octave below + glass; falling line in bar 18"),
            (18, "ambulance", "Bbm-C-Db-C urgency, monitor pairs, 16th hats, snare roll"),
            (22, "isolation", "lead rests, riff augmented on glass, plucks, monitor answers"),
            (26, "reunion_build", "lead returns, snare build, bar 29 beat 4 stop"),
            (29, "uplift", "the riff in F major: embrace, the smell returns, life returns"),
            (32, "final_hit", "F major final hit, ring-out, two monitor blips lead back to bar 1")):
        s.section(bar, name, desc)
    global FILTER
    FILTER = (s.t(8, 0), s.t(10, 0))

    # ================================================================== DRUMS
    for b in range(NB - 1):
        stop = STOP.get(b, 16)
        sec = "A" if b < 6 else "B" if b < 10 else "C" if b < 14 else "D" if b < 18 else "E" if b < 22 else \
              "F" if b < 26 else "G" if b < 29 else "H"
        kick4(s, b, tuple(x for x in (0, 4, 8, 12) if x < stop), **KW)
        cl = (4, 12) if b != 1 else (4,)
        hits(s, "clap", I.clap, b, [(x, 1.0 if b >= 2 else 0.85) for x in cl if x < stop or b == 5], seed=1)
        if b >= 2:
            hits(s, "snare", I.snare_layer, b, [x for x in cl if x < stop], vel=0.55, seed=2)
        hstop = stop if b not in (5,) else 12
        oh = [x for x in (2, 6, 10, 14) if x < hstop]
        olen = 0.28 if sec in ("D", "H") or b in (6, 7) else 0.2
        hits(s, "ohat", I.ohat, b, [(x, 0.85) for x in oh], seed=3, length=olen)
        if sec in ("E", "H") or b in (17, 28):              # driving sections: full 16ths, accented
            ch = [(x, 0.55 if x % 4 in (1, 3) else 0.38) for x in range(hstop) if x % 4 != 2]
        else:
            ch = [(x, (0.5 if x % 4 in (1, 3) else 0.32)) for x in range(hstop) if x % 4 != 2]
        hits(s, "hat", I.hat, b, ch, seed=4)
        if b >= 2 and not (sec == "F" and b < 24):
            hits(s, "shaker", I.shaker, b, [(x, 0.75 if x % 2 else 0.45) for x in range(hstop)], seed=5)
        rims = [(3, 0.8), (9, 0.55), (14, 0.7)] if b >= 2 else [(3, 0.6), (14, 0.5)]
        if sec == "F":
            rims = [(3, 0.55), (14, 0.5)]
        hits(s, "rim", I.rim, b, [r for r in rims if r[0] < hstop], seed=6)
        if sec in ("B", "D", "H") and b not in (8, 9):       # ride-like 16th tambourine in the big sections
            hits(s, "tamb", I.tamb, b, [(x, 0.7 if x % 4 == 2 else 0.35) for x in range(hstop)], seed=7)
        if sec in ("E", "G") and b != 28:                    # 8th tambourine: urgency without clutter
            hits(s, "tamb", I.tamb, b, [(x, 0.6) for x in range(2, hstop, 4)], seed=8)

    # fills -----------------------------------------------------------
    for x in range(12, 16):                                   # bar 6 beat 4: the approved clap roll
        s.add("clap", I.clap(0.45 + 0.17 * (x - 12), idx=x), s.t(5, x))
        s.add("snare", I.snare_layer(0.3 + 0.12 * (x - 12), idx=x), s.t(5, x) - 0.006)
    s.cue(s.t(5, 12), "fill", "clap roll, kick drops", 2)
    for k, x in enumerate((12, 13, 14, 15)):                  # bar 10 beat 4: tom run out of the filter
        s.add("tom", I.tom(0.55 + 0.1 * k, f=[98, 87, 78, 65][k], dec=0.18), s.t(9, x), pan=[-0.3, -0.1, 0.1, 0.3][k])
    s.cue(s.t(9, 12), "fill", "tom run out of the lockdown filter", 2)
    for x in range(8, 16):                                    # bar 22 beats 3-4: snare roll into isolation
        s.add("snare", I.snare_layer(0.25 + 0.07 * (x - 8), idx=x), s.t(21, x) - 0.006)
    s.cue(s.t(21, 8), "fill", "snare roll (ambulance doors) into isolation", 2)
    for x in (2, 6, 10, 14):                                  # bar 27-28: snare 8ths, then 16ths: the build
        s.add("snare", I.snare_layer(0.28, idx=x), s.t(26, x) - 0.006)
    for x in range(0, 16, 2):
        s.add("snare", I.snare_layer(0.3 + 0.015 * x, idx=x), s.t(27, x) - 0.006)
    for x in range(0, 12):
        s.add("snare", I.snare_layer(0.36 + 0.025 * x, idx=x), s.t(28, x) - 0.006)
        s.add("clap", I.clap(0.25 + 0.03 * x, idx=x), s.t(28, x))
    s.cue(s.t(26, 0), "build", "snare 8ths -> 16ths into the reunion", 2)

    # ================================================================== BASS (gallop roll)
    for b, c in enumerate(PLAN[:-1]):
        stop = STOP.get(b, 16)
        nxt = PLAN[b + 1]
        if "|" not in c:
            if b in (0, 2, 4):                                # approved opening: exact hook logic
                riff = roll(TURN_TO_GB if nxt.startswith("Gb") else TURN_F)
            elif c == "Gb" and b == 1:
                riff = roll(TURN_F)
            else:
                riff = roll(turn_into(c, nxt, major=b >= 28))
            riff = [r for r in riff if r[0] < stop]
            bassline(s, "bass", I.bass_roll, b, riff, ROOT[c])
        else:
            a, z = c.split("|")
            ha = HALF_GB if (a, z) in (("Gb", "C"), ("Db", "C")) else \
                [r if r[0] != 7 else (7, 1, 1, 0.7) for r in HALF_GB]          # Bb|C, Db|Eb: approach up
            bassline(s, "bass", I.bass_roll, b, ha, ROOT[a])
            if z == "C":
                hb = HALF_C
            else:                                                             # Eb -> F major
                hb = [(9, 1, 0, 0.5), (10, 1, 0, 1.0), (11, 1, 12, 0.72)] + turn_into(z, nxt, major=True)
            bassline(s, "bass", I.bass_roll, b, [r for r in hb if r[0] < stop], ROOT[z])

    # ================================================================== LEAD
    hum = Human(101)
    melody(s, "lead", I.lead_sinister, 0, A1, vel=0.78, legato=0.9, hum=hum, bright=0.55, layer="lead")
    melody(s, "lead", I.lead_sinister, 1, [n for n in A2 if n[0] < 8] + [(8, 3, 72)], vel=0.75, legato=0.9,
           hum=hum, bright=0.55, layer="lead")
    for b in range(2, NB - 1):
        ph = LEAD.get(b)
        if ph is None:
            continue
        v = 0.85 if b in (10, 26) else 1.0
        up = b >= 29                                          # the uplift is the loudest, fullest section
        melody(s, "lead", I.lead_sinister, b, ph, vel=v, legato=0.8, hum=hum, vib_long=0.12,
               bright=1.2, layer="lead", gain=1.12 if up else 1.0)
        if b in GLASS_DBL:
            doubled(s, "glass", I.glass, b, ph, vel=0.62 if up else 0.55, transpose=12)
        if b in LOW_DBL:
            melody(s, "lead_lo", I.lead_sinister, b, ph, vel=0.72 if up else 0.62, legato=0.78,
                   hum=Human(b * 7 + 5), bright=0.7, transpose=-12)
    for b, ph in GL.items():                                  # isolation: the augmented riff on glass
        doubled(s, "glass_lead", I.glass, b, ph, vel=0.8, layer="glass_lead")
        doubled(s, "glass", I.glass, b, ph, vel=0.32, transpose=12)
    # final note: A5 on top of the F major chord (lead), F6 (glass), F4 below
    tf = s.t(32, 0)
    s.add("lead", I.lead_sinister(81, 0.9, 1.0, vib=0.14, bright=1.3), tf)
    s.add("lead_lo", I.lead_sinister(65, 0.9, 0.6, bright=0.7), tf)
    s.add("glass", I.glass(89, 0.9, 0.65), tf)
    s.note("lead", tf, 81, 0.9, 1.0)

    # ================================================================== PLUCK ARPEGGIOS (isolation + uplift)
    for b in range(22, 32):
        if b in (26, 27, 28):
            continue
        for k, c in enumerate(PLAN[b].split("|")):
            notes = ARP.get(c)
            if not notes:
                continue
            st0, st1 = (0, 16) if "|" not in PLAN[b] else ((0, 8) if k == 0 else (8, 16))
            seq = [0, 1, 2, 3, 2, 1, 2, 3] if b >= 29 else [0, 2, 1, 3]
            step = 1 if b >= 29 else 2
            for j, x in enumerate(range(st0, st1, step)):
                m = notes[seq[j % len(seq)]] + (12 if b >= 29 else 0)
                vel = (0.75 if x % 4 == 0 else 0.5) * (1.0 if b >= 29 else 0.8)
                s.add("arp", I.pluck_arp(m, s.dur(b, x, step) * 0.8, vel), s.t(b, x), pan=0.35 if j % 2 else -0.35)

    # ================================================================== MONITOR TONE (C6)
    def blip(t, v=0.8, d=0.07):
        s.add("monitor", I.monitor(84, d, v), t)
        s.note("monitor", t, 84, d, v)
    for b in (0, 1):
        for x in (6, 14):
            if b == 1 and x == 14:
                continue
            blip(s.t(b, x))
    t0 = s.t(1, 12)
    s.add("monitor", I.monitor(84, s.t(2, 0) - t0 - 0.012, 0.75), t0)
    s.note("monitor", t0, 84, s.t(2, 0) - t0, 0.75)
    s.cue(t0, "flatline", "monitor flatline: band stops for one beat", 3)
    for x in (13, 15):
        blip(s.t(3, x), 0.7, 0.06)
    s.cue(s.t(3, 13), "answer", "monitor answers the riff", 1)
    for x in (12, 14):                                        # thermometer: two blips -> "Fever."
        blip(s.t(10, x), 0.65, 0.06)
    s.cue(s.t(10, 12), "thermometer", "two monitor blips: the thermometer", 2)
    for b in (18, 19):                                        # hospital pairs (lub-dub on the 'a' of 2 and 4)
        for x in (6, 7, 14, 15):
            blip(s.t(b, x), 0.62 if x % 2 else 0.75, 0.05)
    for x in (13, 15):                                        # the video call answers the bell melody
        blip(s.t(24, x), 0.55, 0.06)
    s.cue(s.t(24, 13), "answer", "monitor answers the glass melody (video call)", 1)
    for x in (6, 14):                                         # steady, healthy: leads back into bar 1
        blip(s.t(32, x), 0.6, 0.07)
    s.cue(s.t(32, 6), "loop", "two steady monitor blips lead back into bar 1", 1)

    # ================================================================== PAD
    for b, c in enumerate(PLAN[:-1]):
        if b < 2:
            continue
        stop = STOP.get(b, 16)
        parts_ = c.split("|")
        for k, nm in enumerate(parts_):
            st = 0 if k == 0 else 8
            ln = 16 if len(parts_) == 1 else 8
            ln = min(ln, stop - st) if b in (7, 13, 28) else ln
            if ln <= 0:
                continue
            vel = 0.54 if 22 <= b <= 25 else 0.68 if b >= 29 else 0.5
            s.add("pad", I.pad(PADV[nm], s.dur(b, st, ln), vel, cutoff=1500 if b >= 29 else 1100), s.t(b, st))
    s.add("pad", I.pad(PADV["F"], 1.4, 0.55, cutoff=1500, release=0.9), s.t(32, 0))

    # ================================================================== IMPACTS, CRASHES, RISERS
    def impact(bar, v=0.9, crash=0.8, f0=90):
        t = s.t(bar, 0)
        s.add("impact", I.sub_boom(v, f0=f0, f1=44), t)
        if crash:
            s.add("crash", I.crash(crash, idx=bar), t)
    impact(2)                                                  # TITLE
    s.add("fx", I.reverse_cymbal(0.42, 0.7), s.t(2, 0) - 0.42)
    impact(6, 0.55, 0.55)                                      # world stops
    impact(8, 0.8, 0.0)                                        # match cut (muffled world)
    s.add("fx", I.reverse_cymbal(0.42, 0.55), s.t(8, 0) - 0.42)
    impact(10, 0.5, 0.5)                                       # symptoms
    for bar in (11, 12, 13):                                   # Fever / Dry cough / Loss of smell
        impact(bar, 0.45, 0.0, f0=80)
    impact(14, 0.9, 0.85)                                      # into the body
    s.add("fx", I.reverse_cymbal(0.42, 0.7), s.t(14, 0) - 0.42)
    impact(18, 0.7, 0.6)                                       # ambulance
    impact(22, 0.55, 0.5)                                      # isolation
    impact(26, 0.45, 0.45)                                     # weeks later
    impact(29, 1.0, 0.9)                                       # EMBRACE: the uplift
    s.add("fx", I.reverse_cymbal(0.42, 0.75), s.t(29, 0) - 0.42)
    impact(32, 1.0, 0.85)                                      # FINAL
    s.add("bass", I.bass_roll(29, 0.6, 1.0), s.t(32, 0))
    s.add("kick", I.kick(1.0, **KW), s.t(32, 0)); s.kicks.append(s.t(32, 0))
    s.add("fx", I.noise_sweep(0.45, 0.5, 800, 6000), s.t(9, 12) + 0.0)

    for t, kind, label, st in (
            (s.t(2, 0), "TITLE", "title accent: impact + crash + full riff", 3),
            (s.t(6, 0), "section", "THE WORLD STOPS: montage on the beat", 2),
            (s.t(7, 12), "stop", "one-beat stop (shutters slam)", 3),
            (s.t(8, 0), "MATCH_CUT", "lockdown filter: the empty street", 3),
            (s.t(10, 0), "section", "FIRST SYMPTOMS", 2),
            (s.t(11, 0), "accent", "symptom 1 (Fever.)", 2),
            (s.t(12, 0), "accent", "symptom 2 (Dry cough.)", 2),
            (s.t(13, 0), "accent", "symptom 3 (Loss of smell.)", 2),
            (s.t(13, 12), "stop", "one-beat stop: the held breath", 3),
            (s.t(14, 0), "DROP", "INSIDE THE BODY: drop", 3),
            (s.t(17, 0), "falling", "falling line: oxygen dropping", 2),
            (s.t(18, 0), "section", "THE AMBULANCE", 2),
            (s.t(22, 0), "section", "ISOLATION: the riff on glass", 2),
            (s.t(24, 0), "emotional", "video-call palms (bars 25-26)", 2),
            (s.t(26, 0), "section", "WEEKS LATER: reunion build", 2),
            (s.t(28, 12), "stop", "one-beat stop: palms about to touch", 3),
            (s.t(29, 0), "UPLIFT", "the riff in F major: the embrace", 3),
            (s.t(30, 0), "section", "the smell returns", 2),
            (s.t(31, 0), "section", "life returns", 2),
            (s.t(32, 0), "FINAL", "final hit on F major", 3)):
        s.cue(t, kind, label, st)
    for b in range(NB):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-1.0),
    "bass": dict(g=1.0, sc=5.0, rel=0.075, eq=((800, 1.0, -2.0), (190, 0.9, -2.0))),
    "clap": dict(g=-1.0, plate=-14, room=-12),
    "snare": dict(g=-9.0, room=-14),
    "hat": dict(g=-11.5),
    "ohat": dict(g=-11.0, sc=3.0, rel=0.1),
    "shaker": dict(g=-16.0),
    "tamb": dict(g=-18.0),
    "rim": dict(g=-11.0, room=-12),
    "tom": dict(g=-12.0, hp=70, room=-14),
    "lead": dict(g=-3.5, sc=2.5, rel=0.14, dly=-15, plate=-16, hall=-20, tape=1.1),
    "lead_lo": dict(g=-12.0, sc=3.0, rel=0.14, hp=140, tape=1.1),
    "glass": dict(g=-15.0, sc=2.0, dly=-11, hall=-14),
    "glass_lead": dict(g=-12.5, sc=2.0, dly=-12, plate=-15, hall=-15),
    "arp": dict(g=-15.0, sc=4.0, rel=0.12, dly=-14, hp=250),
    "monitor": dict(g=-14.0, dly=-9, hall=-16, hp=300),
    "pad": dict(g=-11.0, sc=8.0, rel=0.2, hall=-12, chorus=0.5),
    "impact": dict(g=-6.0),
    "crash": dict(g=-13.0, hall=-18),
    "fx": dict(g=-17.0),
}
DELAY = 0.75 * 60 / 132            # dotted 8th
FADE_OUT = 0.06           # short: the last monitor blip (59.77 s) must survive into the loop
AUTO_EXCLUDE = {"kick", "impact"}  # the lockdown filter muffles everything but the kick and the sub boom
