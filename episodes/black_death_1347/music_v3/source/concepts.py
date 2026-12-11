"""
THE BLACK DEATH V3 -- three different musical concepts, each with several hook variants (the lab).

    A  MEDIEVAL BOUNCE      136 BPM, swing 0.55, E Dorian      Em | G | D | A            real plucks (harp +
                            psaltery + strumstick) lead, soprano recorder answers, skipping bounce bass
    B  DARK FOLK DANCE      134 BPM, swing 0.57, D minor       Dm | C | Bb | A7          soprano recorder +
                            fiddle in unison, the motif stays while the Andalusian chords move under it,
                            darbuka/frame-drum groove, galloping bass, parallel-fourth organum as the "new" layer
    C  MEDIEVAL EURODANCE   140 BPM, straight, A minor/Dorian  Am | F | C | G, Am | D | F | G   warm synth lead
                            doubled by the recorder, Renaissance-organ offbeat stabs, octave Eurodance bass,
                            16th arpeggios, open offbeat hats

Every preview follows the brief's first-three-seconds ladder:
    0.00 s  impact (kick + sub + chord) and the hook's first note ON the downbeat
    ~0.45 s (beat 2)  shaker / riq / hats start: movement
    ~0.9 s (beat 3)   the bass enters, hands answer: the groove
    ~1.8 s (bar 2)    the call-and-response answer, backbeat claps
    ~2.7 s            tambourine / ostinato: full dance energy by bar 3 (3.5 s)
then the hook's answer (bars 3-4), the hook again with a NEW layer (bars 5-6), a fill, and a final hit.

Hooks were written against the references' DNA (Kuru: repeated notes, a leap to a long note, a turn, rests the
band answers; Tetanus: one short cell repeated over moving harmony, a gap for the signature) but deliberately
avoid their actual figures (Kuru's D-D-Bb-A-G sigh, Tetanus' E-E-E 3+3+2 + leap to the fifth, V2's offbeat
stutter).
"""
import numpy as np

import v3_core as C
import v3_inst as I
from v3_core import at, dur, mel, ts, T

# =============================================================================================== A
A_SPEC = {  # name: (pan, room, plate, hall, delay, stem)
    "kick": (0, 0, 0, 0, 0, "drums"), "clap": (0, 0.08, 0.12, 0, 0, "drums"), "cajon": (-0.05, 0.1, 0.04, 0, 0, "drums"),
    "hat": (0.3, 0.04, 0, 0, 0, "drums"),
    "shaker": (-0.45, 0.05, 0, 0, 0, "percussion"), "tamb": (0.5, 0.06, 0.03, 0, 0, "percussion"),
    "bongo": (0.38, 0.1, 0.04, 0, 0, "percussion"), "tumba": (-0.3, 0.1, 0.04, 0, 0, "percussion"),
    "wood": (-0.55, 0.1, 0.05, 0, 0, "percussion"), "darb": (0.22, 0.1, 0.03, 0, 0, "percussion"),
    "bass": (0, 0, 0, 0, 0, "bass"),
    "lead": (0.0, 0.1, 0.12, 0.03, 0.12, "lead"), "lead_lo": (-0.08, 0.08, 0.06, 0, 0.0, "lead"),
    "recorder": (0.32, 0.12, 0.14, 0.04, 0.1, "counter"), "dulcimer": (-0.4, 0.1, 0.1, 0.03, 0, "counter"),
    "chops": (-0.28, 0.08, 0.05, 0, 0, "harmony"), "harpbed": (0.25, 0.1, 0.1, 0.04, 0, "harmony"),
    "boom": (0, 0.03, 0, 0.06, 0, "fx"), "fx": (0, 0.05, 0.1, 0.15, 0, "fx"),
}
STEMS = ["drums", "percussion", "bass", "lead", "counter", "harmony", "fx"]

A_CH = {"Em": (40, [4, 7, 11]), "G": (43, [7, 11, 2]), "D": (38, [2, 6, 9]), "A": (45, [9, 1, 4]),
        "Bm": (47 - 12, [11, 2, 6]), "C": (36, [0, 4, 7])}
A_PROG = ["Em", "G", "D", "A"]
A_SUB = 1.3          # the roots sit at E2-A2 (an octave above Kuru's A1-D2): a sine an octave below gives the weight

A_VARIANTS = {
    # A1 "snap": Scotch snaps (16th-8th) bounce between the root and the fourth below, then a happy climb;
    #    the answer bar climbs higher; D-D# pickup (the only chromatic note) throws it back to E
    "A1_snap": dict(
        bars=[mel("0:2:E5 2:1:B4 3:2:E5 5:1:B4 6:2:G5 8:1:F#5 9:1:G5 10:2:A5 12:2:B5"),
              mel("0:2:D5 2:1:B4 3:2:D5 5:1:B4 6:2:G5 8:1:F#5 9:1:G5 10:2:B5 12:2:G5"),
              mel("0:2:F#5 2:1:D5 3:2:F#5 5:1:D5 6:2:A5 8:1:G5 9:1:A5 10:2:B5 12:2:D6"),
              mel("0:2:E5 2:1:C#5 3:2:E5 5:1:C#5 6:2:A5 8:1:G5 9:1:F#5 10:2:E5 12:2:C#5 14:1:D5 15:1:D#5")],
        resp=[mel("14:1:B5 15:1:E6"), mel("14:1:B5 15:1:D6"), mel("14:1:A5 15:1:F#6"), None]),
    # A2 "pedal": Popcorn-style pedal bounce, the tune B-A-G | F#-G-A-B alternating with a repeated E/D pedal;
    #    every bar ends on a held note and a gap for the recorder
    "A2_pedal": dict(
        bars=[mel("0:1:B5 1:1:E5 2:1:A5 3:1:E5 4:2:G5 6:1:E5 7:1:F#5 8:1:G5 9:1:E5 10:1:A5 11:1:E5 12:2:B5"),
              mel("0:1:B5 1:1:D5 2:1:A5 3:1:D5 4:2:G5 6:1:D5 7:1:F#5 8:1:G5 9:1:D5 10:1:A5 11:1:D5 12:2:D6"),
              mel("0:1:A5 1:1:D5 2:1:G5 3:1:D5 4:2:F#5 6:1:D5 7:1:E5 8:1:F#5 9:1:D5 10:1:G5 11:1:D5 12:2:A5"),
              mel("0:1:C#6 1:1:E5 2:1:B5 3:1:E5 4:2:A5 6:1:E5 7:1:G5 8:1:A5 9:1:E5 10:1:G5 11:1:E5 12:2:F#5 "
                  "14:1:D5 15:1:D#5")],
        resp=[mel("14:1:E6 15:1:B5"), mel("14:1:D6 15:1:B5"), mel("14:1:F#6 15:1:D6"), None]),
    # A3 "taunt": the playground taunt contour (down a minor third, up a fourth: G-E-A-G-E, the universal
    #    "nyah-nyah" / ring-a-ring-o'-roses shape, i.e. no one's melody) in a skipping dotted rhythm, then a jump
    #    and a fall; sequenced onto each chord
    "A3_taunt": dict(
        bars=[mel("0:3:G5 3:1:E5 4:3:A5 7:1:G5 8:2:E5 10:2:B5 12:2:A5"),
              mel("0:3:G5 3:1:E5 4:3:A5 7:1:G5 8:2:E5 10:2:D6 12:2:B5"),
              mel("0:3:A5 3:1:F#5 4:3:B5 7:1:A5 8:2:F#5 10:2:E6 12:2:D6"),
              mel("0:3:E6 3:1:C#6 4:3:D6 7:1:B5 8:2:C#6 10:2:A5 12:2:B5 14:1:A5 15:1:F#5")],
        resp=[mel("14:1:E6 15:1:E6"), mel("14:1:D6 15:1:D6"), mel("14:1:F#6 15:1:A6"), None]),
    # A4 "bounce" (refined after measuring the references: Kuru 3.8 notes/s, Tetanus 3.1, mostly steps, one long
    #    note per bar): two Scotch snaps (16th-8th: e-G, e-A) bounce up, a held B5 on beat 3, a two-note turn,
    #    and a gap the recorder answers; sequenced up on G and D, the A bar lifts to C#6 (the Dorian sixth) and the
    #    D# pickup throws it back to the top
    "A4_bounce": dict(
        bars=[mel("0:1:E5 1:2:G5 3:1:E5 4:2:A5 6:2:G5 8:4:B5 12:1:A5 13:1:G5"),
              mel("0:1:D5 1:2:G5 3:1:D5 4:2:A5 6:2:G5 8:4:D6 12:1:B5 13:1:A5"),
              mel("0:1:F#5 1:2:A5 3:1:F#5 4:2:B5 6:2:A5 8:4:D6 12:1:C#6 13:1:B5"),
              mel("0:1:E5 1:2:A5 3:1:E5 4:2:C#6 6:2:B5 8:2:A5 10:2:G5 12:2:F#5 14:1:E5 15:1:D#5")],
        resp=[mel("14:1:B5 15:1:E6"), mel("14:1:B5 15:1:G6"), mel("14:1:A5 15:1:F#6"), None]),
}

# bounce bass with a walk: root on the 8th offbeats, octave pops, the b7 and 5th walking back into the bar
A_RIFF = [(2, 1, 0, 0.95, False), (3, 1, 12, 0.72, True), (5, 1, 0, 0.5, False), (6, 1, 7, 0.85, False),
          (7, 1, 12, 0.62, True), (10, 1, 0, 0.95, False), (11, 1, 12, 0.72, True), (13, 1, 10, 0.68, False),
          (14, 1, 12, 0.85, True), (15, 1, 7, 0.65, False)]
A_HANDS = [(1, "bongo_hi_mute", 0.45), (3, "bongo_hi", 0.75), (6, "bongo_lo", 0.7), (7, "bongo_hi_mute", 0.5),
           (9, "bongo_hi_mute", 0.45), (11, "bongo_hi", 0.78), (13, "bongo_hi_mute", 0.5), (14, "bongo_lo", 0.8),
           (15, "bongo_hi", 0.55)]
A_LOW = [(7, "tumba", 0.8), (10, "tumba_open", 0.6), (14, "tumba", 0.9), (15, "tumba", 0.6)]


def a_root(bar, beat):
    return A_CH[C.chord_at(bar, beat, "Em")][0]


def a_tones(ch, lo, hi):
    return [m for m in range(lo, hi) if m % 12 in A_CH[ch][1]]


def a_chops(bar, steps=(2, 6, 10, 14), vel=0.6):
    """strumstick chord chops on the offbeats (the 'pah'), real fretted strings, damped"""
    for s in steps:
        ch = C.chord_at(bar, s // 4, "Em")
        vo = a_tones(ch, 55, 70)[:3]
        g = at(bar, s)
        for k, m in enumerate(vo):
            T["chops"].add(I.strum(m, dur(g, 1) * 0.8, vel * (1.0 - 0.12 * k), damp=0.025), ts(g) + k * 0.006 + I.hum(1))
        C.ev("chops", g, vo[0], vel, 1)


def a_strum(bar, step=0, vel=0.9, ring=1.2, up=False):
    """a full down-strum on the chord (impact strums)"""
    ch = C.chord_at(bar, step // 4, "Em")
    vo = a_tones(ch, 52, 72)
    vo = vo[::-1] if up else vo
    g = at(bar, step)
    for k, m in enumerate(vo):
        T["chops"].add(I.strum(m, ring, vel * (0.85 + 0.15 * (k == 0)), damp=0.3), ts(g) + k * 0.011)
        T["harpbed"].add(I.harp(m + 12, ring, vel * 0.5, damp=0.4), ts(g) + k * 0.014 + 0.004)
    C.ev("strum", g, vo[0], vel, 4)


def a_dulc16(bar, vel=0.5):
    """dulcimer 16th sparkle on the chord (the NEW layer of bars 5-6)"""
    ch = C.chord_at(bar, 0, "Em")
    lad = a_tones(ch, 64, 90)[:6]
    pat = [0, 2, 1, 3, 2, 4, 3, 5, 4, 3, 2, 4, 3, 1, 2, 0]
    for s in range(16):
        g = at(bar, s)
        T["dulcimer"].add(I.dulcimer(lad[pat[s] % len(lad)], vel * (1.0 if s % 4 == 0 else 0.75), ring=0.35),
                          ts(g) + I.hum(2))
        C.ev("dulcimer", g, lad[pat[s] % len(lad)], vel, 1)


def a_groove(bar, kick_from=0, shaker_from=0, hat_from=0, hands_from=0, clap_steps=(4, 12), tb=False, low=True,
             wood=False):
    C.kick(bar, [s for s in (0, 4, 8, 12) if s >= kick_from], 1.0)
    C.clap(bar, clap_steps, 0.95)
    C.hats(bar, 0.55, [s for s in (2, 6, 10, 14) if s >= hat_from])
    C.shaker(bar, 0.55, [s for s in range(16) if s >= shaker_from])
    C.seq_hits(bar, "bongo", [x for x in A_HANDS if x[0] >= hands_from], 0.6, maxlen=0.3, hum=2.5)
    if low:
        C.seq_hits(bar, "tumba", [x for x in A_LOW if x[0] >= hands_from], 0.6, maxlen=0.4)
    if tb:
        C.tamb(bar, 0.42, (2, 6, 10, 14))
    if wood:
        C.seq_hits(bar, "wood", [(3, "wood", 0.5), (11, "wood", 0.45), (15, "wood_soft", 0.4)], 1.0, maxlen=0.15)


def build_A(variant="A1_snap", seconds=12.0):
    C.setup(136, 0.55, seconds)
    C.reset(A_SPEC, STEMS, seed=1501)
    V = A_VARIANTS[variant]
    H, R = V["bars"], V["resp"]
    for b in range(7):
        C.chords(b, A_PROG[b % 4])
    C.section(0, "hook")
    # ---- bar 1: impact + hook at 0.00, movement at beat 2, bass + hands at beat 3, clap on 4
    C.boom(0, 0, 0.55)
    a_strum(0, 0, 0.95)
    a_groove(0, shaker_from=4, hat_from=6, hands_from=8, clap_steps=(12,), low=False)
    C.bass_riff(0, [x for x in A_RIFF if x[0] >= 8], a_root, 0.95, sub_oct=A_SUB)
    # ---- bars 1-6: the hook (call/answer) twice; bars 5-6 = the hook again + dulcimer sparkle + harmony
    for b in range(6):
        k = b % 4
        C.plucks(b, H[k], I.pluck_stack, 1.0 if b < 4 else 1.05, trk="lead", ring=1.25)
        if R[k] is not None:
            C.recorder(b, R[k], 0.85, trk="recorder", inst="sop", gate=0.6, stac=True)
        if b >= 1:
            a_groove(b, tb=b >= 2, wood=b >= 4)
            C.bass_riff(b, A_RIFF, a_root, 1.0, sub_oct=A_SUB)
            a_chops(b, vel=0.55)
        if b >= 4:
            a_dulc16(b, 0.42)
            C.plucks(b, C.shift(H[k], -12), lambda m, d, v: I.harp(m, d, v, damp=0.12), 0.55, trk="lead_lo")
    # bar 4 downbeat lift: a second strum (the "new phrase" marker)
    C.section(4, "hook + new layer")
    a_strum(4, 0, 0.7)
    # fill into the final hit: hands run + snare-free tumba roll
    C.seq_hits(5, "darb", [(12, "darb_tek", 0.6), (13, "darb_tek", 0.45), (14, "darb_doum", 0.75),
                           (15, "darb_tek", 0.6)], 0.8)
    # ---- bar 7: final hit (E) and ring
    C.section(6, "final hit")
    C.kick(6, (0,), 1.0)
    C.clap(6, (0,), 0.9)
    C.boom(6, 0, 0.7)
    a_strum(6, 0, 1.0, ring=1.6)
    C.plucks(6, mel("0:8:E5"), I.pluck_stack, 1.0, trk="lead", ring=1.0)
    C.recorder(6, mel("0:6:E6"), 0.7, trk="recorder", inst="sop")
    C.bass_riff(6, [(0, 4, 0, 0.9, False)], a_root, 1.0, sub_oct=A_SUB)
    return T


# =============================================================================================== B
B_SPEC = {
    "kick": (0, 0, 0, 0, 0, "drums"), "clap": (0, 0.08, 0.12, 0, 0, "drums"), "frame": (-0.1, 0.1, 0.03, 0.02, 0, "drums"),
    "hat": (0.3, 0.04, 0, 0, 0, "drums"),
    "darb": (0.22, 0.1, 0.03, 0, 0, "percussion"), "riq": (0.5, 0.06, 0.03, 0, 0, "percussion"),
    "shaker": (-0.45, 0.05, 0, 0, 0, "percussion"), "tumba": (-0.3, 0.1, 0.04, 0, 0, "percussion"),
    "fcym": (0.55, 0.06, 0.08, 0.04, 0, "percussion"),
    "bass": (0, 0, 0, 0, 0, "bass"),
    "recorder": (0.06, 0.1, 0.14, 0.05, 0.14, "lead"), "fiddle": (-0.12, 0.12, 0.1, 0.05, 0.04, "lead"),
    "organum": (-0.35, 0.12, 0.14, 0.06, 0.06, "counter"), "answer": (0.38, 0.1, 0.08, 0.03, 0, "counter"),
    "ost": (-0.3, 0.08, 0.06, 0.02, 0, "harmony"), "drone": (0, 0.12, 0.04, 0.05, 0, "harmony"),
    "boom": (0, 0.03, 0, 0.06, 0, "fx"), "fx": (0, 0.05, 0.1, 0.15, 0, "fx"),
}
B_CH = {"Dm": (38, [2, 5, 9]), "C": (36, [0, 4, 7]), "Bb": (34, [10, 2, 5]), "A7": (33, [9, 1, 4, 7]),
        "A": (33, [9, 1, 4]), "Gm": (43 - 12, [7, 10, 2])}
B_PROG = ["Dm", "C", "Bb", "A7"]

B_VARIANTS = {
    # B1 "spell": a Phrygian turn around the fifth (A-Bb-A-G-A), a leap to a held D6, a quick ornament and
    #    back to A; the SAME motif over Dm, C and Bb (it changes colour: 5th, 6th, maj7), then the A7 bar
    #    answers with C# and climbs back up
    "B1_spell": dict(
        bars=[mel("0:1:A5 1:1:Bb5 2:1:A5 3:1:G5 4:2:A5 6:3:D6 9:1:C6 10:1:D6 11:1:C6 12:2:A5"),
              mel("0:1:A5 1:1:Bb5 2:1:A5 3:1:G5 4:2:A5 6:3:D6 9:1:C6 10:1:D6 11:1:C6 12:2:A5"),
              mel("0:1:A5 1:1:Bb5 2:1:A5 3:1:G5 4:2:A5 6:3:D6 9:1:C6 10:1:D6 11:1:C6 12:2:A5"),
              mel("0:1:A5 1:1:Bb5 2:1:A5 3:1:G5 4:2:A5 6:3:C#6 9:1:Bb5 10:1:A5 11:1:G5 12:2:E5 14:1:F5 15:1:G5")],
        resp=[mel("14:1:D5 15:1:F5"), mel("14:1:E5 15:1:G5"), mel("14:1:F5 15:1:D5"), None]),
    # B2 "hemiola": hypnotic 3-step cells (two notes + a breath) running across the 4/4, the top note walking
    #    D6-C6-Bb5-A5 with the chords; a dark-folk bagpipe figure
    "B2_hemiola": dict(
        bars=[mel("0:1:A5 1:2:D6 3:1:A5 4:2:D6 6:1:A5 7:2:C6 9:1:A5 10:2:D6 12:1:F5 13:1:G5 14:2:A5"),
              mel("0:1:G5 1:2:C6 3:1:G5 4:2:C6 6:1:G5 7:2:Bb5 9:1:G5 10:2:C6 12:1:E5 13:1:F5 14:2:G5"),
              mel("0:1:F5 1:2:Bb5 3:1:F5 4:2:Bb5 6:1:F5 7:2:A5 9:1:F5 10:2:Bb5 12:1:D5 13:1:E5 14:2:F5"),
              mel("0:1:E5 1:2:A5 3:1:E5 4:2:A5 6:1:G5 7:2:Bb5 9:1:A5 10:2:C#6 12:2:E6 14:1:D6 15:1:C#6")],
        resp=[None, None, None, None]),
    # B3 "shawm call": a vocal call with a long note (Kuru's short-short-LEAP-hold) on D-F-A then the turn,
    #    answered by the lute; bars 2/4 are the answers
    "B3_call": dict(
        bars=[mel("0:1:D5 1:1:F5 2:2:A5 4:1:A5 5:1:Bb5 6:4:A5 10:1:G5 11:1:F5 12:2:G5"),
              mel("0:1:C5 1:1:E5 2:2:G5 4:1:G5 5:1:A5 6:4:G5 10:1:F5 11:1:E5 12:2:F5"),
              mel("0:1:D5 1:1:F5 2:2:Bb5 4:1:Bb5 5:1:C6 6:4:D6 10:1:C6 11:1:Bb5 12:2:A5"),
              mel("0:1:C#5 1:1:E5 2:2:A5 4:1:G5 5:1:F5 6:2:E5 8:1:D5 9:1:E5 10:2:C#5 12:2:A4 14:1:C#5 15:1:E5")],
        resp=[mel("14:1:A4 15:1:D5"), mel("14:1:G4 15:1:C5"), mel("14:1:F5 15:1:D5"), None]),
    # B4 "spell II" (refined to the references' density): the Phrygian turn A-Bb-A, a drop to F, then the
    #    SYNCOPATED held D6 (on the 'and' of 2, Kuru's 3:3 placement), a quick C-Bb and home to A. Bars 1-2
    #    identical over Dm and C (the hypnosis), bar 3 sequenced a third down onto Bb, bar 4 the C# grin over A7
    #    and a stepwise pickup back to the A
    "B4_spell2": dict(
        bars=[mel("0:1:A5 1:1:Bb5 2:2:A5 4:2:F5 6:4:D6 10:1:C6 11:1:Bb5 12:2:A5"),
              mel("0:1:A5 1:1:Bb5 2:2:A5 4:2:F5 6:4:D6 10:1:C6 11:1:Bb5 12:2:A5"),
              mel("0:1:F5 1:1:G5 2:2:F5 4:2:D5 6:4:Bb5 10:1:A5 11:1:G5 12:2:F5"),
              mel("0:1:E5 1:1:F5 2:2:E5 4:2:C#5 6:4:A5 10:1:Bb5 11:1:A5 12:2:G5 14:1:F5 15:1:G5")],
        resp=[mel("14:1:D5 15:1:F5"), mel("14:1:E5 15:1:G5"), mel("14:1:D5 15:1:F5"), None]),
}
B_RIFF = [(2, 1, 0, 0.95, False), (3, 1, 0, 0.55, False), (6, 1, 0, 0.9, False), (7, 1, 12, 0.7, True),
          (10, 1, 0, 0.95, False), (11, 1, 0, 0.55, False), (14, 1, 7, 0.85, False), (15, 1, 12, 0.7, True)]
B_DARB = [(0, "darb_doum", 0.9), (3, "darb_tek", 0.55), (4, "darb_tek", 0.4), (6, "darb_doum", 0.75),
          (8, "darb_tek", 0.7), (10, "darb_doum", 0.7), (11, "darb_tek", 0.45), (12, "darb_tek", 0.5),
          (14, "darb_tek", 0.75), (15, "darb_ka", 0.5)]


def b_root(bar, beat):
    return B_CH[C.chord_at(bar, beat, "Dm")][0]


def b_tones(ch, lo, hi):
    return [m for m in range(lo, hi) if m % 12 in B_CH[ch][1]]


def b_ost(bar, vel=0.5):
    """the hypnotic oud figure on the strumstick: low root pedal + chord tones, 16ths (3+3+2 accents)"""
    ch = C.chord_at(bar, 0, "Dm")
    lo = b_tones(ch, 50, 62)[0]
    up = b_tones(ch, 62, 76)
    pat = [lo, up[0], up[1], lo, up[0], up[2 % len(up)], lo, up[1], lo, up[0], up[1], lo, up[2 % len(up)], up[1],
           lo, up[0]]
    acc = {0: 1.0, 3: 0.9, 6: 0.9, 8: 1.0, 11: 0.9, 14: 0.9}
    for s in range(16):
        g = at(bar, s)
        T["ost"].add(I.strum(pat[s], dur(g, 1) * 1.2, vel * acc.get(s, 0.62), damp=0.04), ts(g) + I.hum(1.5))
        C.ev("ost", g, pat[s], vel, 1)


def b_groove(bar, shaker_from=0, riq_from=0, darb_from=0, clap_steps=(4, 12), riq=True, sh=True):
    C.kick(bar, (0, 4, 8, 12), 1.0)
    for s in (0, 8):
        T["frame"].add_st(I.frame(0.55, "frame_open"), ts(at(bar, s)))
    C.clap(bar, clap_steps, 0.8, cajon=False)
    C.seq_hits(bar, "darb", [x for x in B_DARB if x[0] >= darb_from], 0.62)
    if riq:
        for s in (2, 6, 10, 14):
            if s >= riq_from:
                T["riq"].add_st(I.riq(0.5 * I.rng().uniform(0.85, 1.05)), ts(at(bar, s)) + I.hum(2))
    if sh:
        C.shaker(bar, 0.45, [s for s in range(16) if s >= shaker_from])


def b_lead(bar, notes, vel=1.0, fid=0.8):
    C.recorder(bar, notes, vel, trk="recorder", inst="sop", gate=0.84)
    for s, l, m in notes:
        g = at(bar, s)
        T["fiddle"].add(I.fiddle(m, dur(g, l) * 0.92, fid * (1.0 if s % 4 == 0 else 0.88), spic=l <= 1),
                        ts(g) + I.hum(2))
        C.ev("fiddle", g, m, fid, l)


def build_B(variant="B1_spell", seconds=12.0):
    C.setup(134, 0.57, seconds)
    C.reset(B_SPEC, STEMS, seed=1502)
    V = B_VARIANTS[variant]
    H, R = V["bars"], V["resp"]
    for b in range(7):
        C.chords(b, B_PROG[b % 4])
    C.section(0, "hook")
    C.boom(0, 0, 0.55)
    # bar 1: impact chord on the strumstick + frame drum, the hook at 0.00; darbuka/riq from beat 2;
    # bass from beat 3; clap on 4
    for k, m in enumerate(b_tones("Dm", 50, 70)):
        T["ost"].add(I.strum(m, 1.0, 0.85, damp=0.25), k * 0.01)
    b_groove(0, shaker_from=4, riq_from=6, darb_from=4, clap_steps=(12,))
    C.bass_riff(0, [x for x in B_RIFF if x[0] >= 8], b_root, 0.95)
    for b in range(6):
        k = b % 4
        b_lead(b, H[k], 1.0, fid=0.7 if b < 2 else 0.85)
        if R[k] is not None:
            C.plucks(b, R[k], lambda m, d, v: I.harp(m, d, v, damp=0.2), 0.85, trk="answer")
        if b >= 1:
            b_groove(b)
            C.bass_riff(b, B_RIFF, b_root, 1.0)
        if b >= 2:
            b_ost(b, 0.42)
        if b >= 4:
            # NEW layer: parallel fourths below on the alto recorder (organum), finger cymbals on the gaps
            C.recorder(b, C.shift(H[k], -5), 0.6, trk="organum", inst="flute", gate=0.84, seed=b * 7 + 3)
            for s in (6, 14):
                T["fcym"].add_st(I.VS_hit("Idiophones/Struck Idiophones/Finger Cymbals/*", 0.35, 0.8), ts(at(b, s)))
    C.section(4, "hook + organum")
    C.seq_hits(5, "darb", [(12, "darb_tek", 0.7), (13, "darb_tek", 0.55), (14, "darb_tek", 0.75),
                           (15, "darb_doum", 0.8)], 0.8)
    C.section(6, "final hit")
    C.kick(6, (0,), 1.0)
    C.boom(6, 0, 0.7)
    T["frame"].add_st(I.frame(0.8, "frame_open"), ts(at(6)))
    for k, m in enumerate(b_tones("Dm", 50, 74)):
        T["ost"].add(I.strum(m, 1.6, 0.9, damp=0.35), ts(at(6)) + k * 0.011)
    b_lead(6, mel("0:6:D6"), 0.9, fid=0.8)
    C.recorder(6, mel("0:6:A5"), 0.55, trk="organum", inst="flute")
    C.bass_riff(6, [(0, 4, 0, 0.9, False)], b_root, 1.0)
    return T


# =============================================================================================== C
C_SPEC = {
    "kick": (0, 0, 0, 0, 0, "drums"), "clap": (0, 0.08, 0.14, 0, 0, "drums"), "hat": (0.25, 0.04, 0.02, 0, 0, "drums"),
    "ohat": (-0.2, 0.05, 0.03, 0, 0, "drums"),
    "tamb": (0.5, 0.06, 0.03, 0, 0, "percussion"), "shaker": (-0.45, 0.05, 0, 0, 0, "percussion"),
    "darb": (0.22, 0.1, 0.03, 0, 0, "percussion"),
    "bass": (0, 0, 0, 0, 0, "bass"),
    "synth": (0.0, 0.08, 0.16, 0.03, 0.16, "lead"), "recorder": (0.15, 0.1, 0.14, 0.04, 0.08, "lead"),
    "arp": (-0.3, 0.06, 0.1, 0, 0.1, "counter"), "harp": (0.35, 0.1, 0.12, 0.05, 0, "counter"),
    "organ": (0.0, 0.1, 0.1, 0.04, 0, "harmony"),
    "boom": (0, 0.03, 0, 0.06, 0, "fx"), "fx": (0, 0.05, 0.1, 0.15, 0, "fx"),
}
C_CH = {"Am": (33, [9, 0, 4]), "F": (29, [5, 9, 0]), "C": (36, [0, 4, 7]), "G": (31, [7, 11, 2]),
        "D": (38, [2, 6, 9]), "E": (40, [4, 8, 11]), "Dm": (38, [2, 5, 9])}   # roots A1-G2 (Kuru's register)
C_PROG = ["Am", "F", "C", "G", "Am", "D", "F", "G"]

C_VARIANTS = {
    # C1 "anthem": tresillo 3+3+2 arpeggio UP (A-C-E), a turn and a held suspension; the third bar reaches G6
    "C1_anthem": dict(
        bars=[mel("0:3:A5 3:3:C6 6:2:E6 8:2:D6 10:2:C6 12:4:D6"),
              mel("0:3:A5 3:3:C6 6:2:F6 8:2:E6 10:2:C6 12:4:A5"),
              mel("0:3:G5 3:3:C6 6:2:E6 8:2:D6 10:2:E6 12:4:G6"),
              mel("0:3:F6 3:3:E6 6:2:D6 8:2:B5 10:2:C6 12:2:D6 14:2:B5")],
        bars2=[mel("0:3:A5 3:3:C6 6:2:E6 8:2:D6 10:2:C6 12:4:D6"),
               mel("0:3:A5 3:3:D6 6:2:F#6 8:2:E6 10:2:D6 12:4:A5")]),
    # C2 "chant": a stadium chant (repeated notes, one step, one leap) -- easy to sing back after one hearing
    "C2_chant": dict(
        bars=[mel("0:2:E6 2:1:E6 3:2:E6 5:1:D6 6:2:E6 8:2:G6 10:2:E6 12:2:D6 14:2:C6"),
              mel("0:2:C6 2:1:C6 3:2:C6 5:1:B5 6:2:C6 8:2:E6 10:2:C6 12:2:B5 14:2:A5"),
              mel("0:2:E6 2:1:E6 3:2:E6 5:1:D6 6:2:E6 8:2:G6 10:2:A6 12:2:G6 14:2:E6"),
              mel("0:2:D6 2:1:D6 3:2:D6 5:1:C6 6:2:B5 8:4:G5 12:2:A5 14:2:B5")],
        bars2=[mel("0:2:E6 2:1:E6 3:2:E6 5:1:D6 6:2:E6 8:2:G6 10:2:E6 12:2:D6 14:2:C6"),
               mel("0:2:D6 2:1:D6 3:2:D6 5:1:C#6 6:2:D6 8:2:F#6 10:2:D6 12:2:C#6 14:2:A5")]),
    # C3 "hop": octave hops and an off-beat answer -- the synth jumps A5-A6, falls through E6-D6, then the
    #    syncopated C6-D6-E6 climb; jumpy, very Eurodance
    "C3_hop": dict(
        bars=[mel("0:1:A5 1:2:A6 3:1:E6 4:2:G6 6:1:E6 7:1:D6 8:2:E6 10:1:A5 11:2:C6 13:1:D6 14:2:E6"),
              mel("0:1:A5 1:2:A6 3:1:F6 4:2:G6 6:1:F6 7:1:E6 8:2:C6 10:1:A5 11:2:C6 13:1:A5 14:2:F5"),
              mel("0:1:G5 1:2:G6 3:1:E6 4:2:G6 6:1:E6 7:1:D6 8:2:E6 10:1:G5 11:2:C6 13:1:D6 14:2:E6"),
              mel("0:1:G5 1:2:G6 3:1:D6 4:2:F6 6:1:E6 7:1:D6 8:2:B5 10:1:G5 11:2:B5 13:1:C6 14:2:D6")],
        bars2=[mel("0:1:A5 1:2:A6 3:1:E6 4:2:G6 6:1:E6 7:1:D6 8:2:E6 10:1:A5 11:2:C6 13:1:D6 14:2:E6"),
               mel("0:1:A5 1:2:A6 3:1:F#6 4:2:A6 6:1:F#6 7:1:E6 8:2:D6 10:1:A5 11:2:D6 13:1:E6 14:2:F#6")]),
    # C4 "anthem II": C1's tresillo climb with a snap at the top (D6-E6 as 16th + dotted 8th) and the held note
    #    moved earlier, so every bar leaves steps 14-15 free for a two-note psaltery answer
    "C4_anthem2": dict(
        bars=[mel("0:3:A5 3:3:C6 6:2:E6 8:1:D6 9:3:E6 12:2:C6"),
              mel("0:3:A5 3:3:C6 6:2:F6 8:1:E6 9:3:F6 12:2:C6"),
              mel("0:3:G5 3:3:C6 6:2:E6 8:1:D6 9:3:E6 12:2:G6"),
              mel("0:3:F6 3:3:E6 6:2:D6 8:2:B5 10:2:C6 12:2:D6 14:2:B5")],
        bars2=[mel("0:3:A5 3:3:C6 6:2:E6 8:1:D6 9:3:E6 12:2:C6"),
               mel("0:3:A5 3:3:D6 6:2:F#6 8:1:E6 9:3:F#6 12:2:D6")]),
}
# psaltery answers in the gaps (only C4 leaves gaps; C1-C3 keep their original arrangement)
C_RESP = {"C4_anthem2": [mel("14:1:A6 15:1:E6"), mel("14:1:A6 15:1:F6"), mel("14:1:C7 15:1:G6"), None]}
# Eurodance bass with Kuru's bounce: the ROOT on every 8th offbeat (the sidechain makes it pump), the octave
# above as a short ghost on the beat and the "e", a fifth pickup at the end of the bar
C_BASS = [(0, 1, 12, 0.5, False), (2, 1, 0, 0.95, False), (3, 1, 12, 0.6, False), (4, 1, 12, 0.5, False),
          (6, 1, 0, 0.95, False), (7, 1, 12, 0.6, False), (8, 1, 12, 0.5, False), (10, 1, 0, 0.95, False),
          (11, 1, 12, 0.6, False), (12, 1, 12, 0.5, False), (14, 1, 0, 0.95, False), (15, 1, 7, 0.65, False)]


def c_root(bar, beat):
    return C_CH[C.chord_at(bar, beat, "Am")][0]


def c_tones(ch, lo, hi):
    return [m for m in range(lo, hi) if m % 12 in C_CH[ch][1]]


def c_stabs(bar, steps=(2, 6, 10, 14), vel=0.7, length=1.3):
    """Renaissance-organ offbeat stabs (organ house rhythm, medieval pipes)"""
    for s in steps:
        ch = C.chord_at(bar, s // 4, "Am")
        vo = c_tones(ch, 57, 72)[:3]
        g = at(bar, s)
        T["organ"].add(I.organ_stab(vo, dur(g, length), vel), ts(g))
        C.ev("organ", g, vo[0], vel, length)


def c_arp(bar, vel=0.55):
    ch = C.chord_at(bar, 0, "Am")
    lad = c_tones(ch, 69, 90)[:5]
    pat = [0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 4, 2, 3, 1, 2, 4]
    for s in range(16):
        g = at(bar, s)
        m = lad[pat[s] % len(lad)]
        T["arp"].add(I.arp_pluck(m, dur(g, 1) * 0.9, vel * (1.0 if s % 4 == 0 else 0.78)), ts(g))
        C.ev("arp", g, m, vel, 1)


def c_groove(bar, hat_from=0, tamb_from=0, clap_steps=(4, 12), tamb16=False, ohat=True):
    C.kick(bar, (0, 4, 8, 12), 1.0, fn=I.euro_kick)
    C.clap(bar, clap_steps, 1.0, cajon=False)
    if ohat:
        for s in (2, 6, 10, 14):
            if s >= hat_from:
                T["ohat"].add(I.soft_hat(0.75, open_=True), ts(at(bar, s)))
    C.hats(bar, 0.4, [s for s in range(1, 16, 2) if s >= hat_from and s % 4 != 2])
    steps = range(16) if tamb16 else (2, 6, 10, 14)
    C.tamb(bar, 0.42, [s for s in steps if s >= tamb_from], accent16=tamb16)


def harp_gliss(bar, step, ch, vel=0.5, up=True, n=10):
    lad = c_tones(ch, 64, 92)[:n]
    lad = lad if up else lad[::-1]
    t0 = ts(at(bar, step))
    for k, m in enumerate(lad):
        T["harp"].add(I.harp(m, 0.5, vel * (0.6 + 0.4 * k / len(lad))), t0 + k * 0.028)


def build_C(variant="C1_anthem", seconds=12.0):
    C.setup(140, 0.5, seconds)
    C.reset(C_SPEC, STEMS, seed=1503)
    V = C_VARIANTS[variant]
    H, H2 = V["bars"], V["bars2"]
    for b in range(7):
        C.chords(b, C_PROG[b] if b < 4 else ["Am", "D"][b - 4] if b < 6 else "Am")
    C.section(0, "hook")
    C.boom(0, 0, 0.6)
    T["organ"].add(I.organ_stab(c_tones("Am", 57, 76), 0.6, 0.85), 0.0)
    c_groove(0, hat_from=4, tamb_from=4, clap_steps=(12,), ohat=True)
    C.bass_riff(0, [x for x in C_BASS if x[0] >= 8], c_root, 0.95, fn="euro")
    phrase = []
    for b in range(6):
        k = b % 4
        notes = H[k] if b < 4 else H2[b - 4]
        phrase.append((b, notes))
        if b >= 2:
            C.recorder(b, notes, 0.75 if b < 4 else 0.9, trk="recorder", inst="sop", gate=0.82)
        if b >= 1:
            c_groove(b, tamb16=b >= 4)
            C.bass_riff(b, C_BASS, c_root, 1.0, fn="euro")
            c_stabs(b, vel=0.62)
        if b >= 2:
            c_arp(b, 0.5)
        r = C_RESP.get(variant, [None] * 4)[k]
        if r is not None and b < 6:
            C.plucks(b, r, lambda m, d, v: I.psaltery(min(m, 90), d, v, damp=0.25), 0.8, trk="harp",
                     label="psaltery")
    C.synth_phrase(phrase, trk="synth", vel=1.0)
    C.section(4, "hook + Dorian lift")
    harp_gliss(3, 12, "G", 0.55)
    C.seq_hits(5, "darb", [(12, "darb_tek", 0.7), (13, "darb_tek", 0.55), (14, "darb_tek", 0.75),
                           (15, "darb_doum", 0.8)], 0.8)
    C.section(6, "final hit")
    C.kick(6, (0,), 1.0, fn=I.euro_kick)
    C.clap(6, (0,), 1.0, cajon=False)
    C.boom(6, 0, 0.75)
    T["organ"].add(I.organ_stab(c_tones("Am", 57, 81), 1.4, 0.9), ts(at(6)))
    C.synth_phrase([(6, mel("0:8:A5"))], trk="synth", vel=1.0)
    C.recorder(6, mel("0:6:A5"), 0.8, trk="recorder", inst="sop")
    C.bass_riff(6, [(0, 4, 0, 0.9, False)], c_root, 1.0, fn="euro")
    harp_gliss(6, 0, "Am", 0.5)
    return T


BUILDERS = {"A": build_A, "B": build_B, "C": build_C}
VARIANTS = {"A": list(A_VARIANTS), "B": list(B_VARIANTS), "C": list(C_VARIANTS)}
