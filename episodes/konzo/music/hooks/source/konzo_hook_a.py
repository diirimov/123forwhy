"""HOOK A - THE BOUNCE.  134 BPM, G dorian (Gm7 / C7 vamp), 16th swing 0.56 (a house shuffle).

Identity: a conversation. A drawbar organ CALLS on beats 1-2 of every bar and the funk bass ANSWERS on beats
3-4, so the bar itself bounces between high and low. The call is a playground chant in the cinquillo rhythm:
        steps   0     2   3     5    6~~                 (x . x x . x x . : the Cuban cinquillo)
        organ   D5    Bb4 D5    E5   D5~~                "DA-da DA-di DAA"   (5 b3 5 6 5: a chant with the
                                                         dorian major 6th)
        bass                                10  11 . 13 14 15
                                            F2  G2 . D2 F2 (approach)        "da-DA . da-da-da"
    The chant is harmonised by planing triads (Gm, Gm, Gm, C, Gm): every E5 turns the organ into C over G, so
    the dorian i-IV vamp happens INSIDE the riff. The same pitches float over both chords (G, Bb, D fit Gm7 and
    C7), so the riff never has to change: maximum repetition, new colour every other bar.

FORM (the funk form: groove -> breakdown -> the band comes back bigger; no stop-and-drop)
  1-4   HOOK       organ call + bass answer; kick, clap, swung hats, shaker, a conga tumbao, guitar scratches.
                   bar 4: the call ends UP on a C-major G5 (the lift); the bass walks down Bb A Ab into the one.
  5-6   BREAKDOWN  the organ and the hats drop out: the BASS SOLOS through both bars (octave pops), a muted guitar
                   doubles the solo two octaves up (the funk unison), chops on the offbeats, the congas take the
                   space; bar 6 the bass walks G F E into Eb.
  7-8   RETURN     crash: the organ comes back on Ebmaj7 with the chant turned minor (E-flat), open hats,
                   tambourine; bar 8 D7#9: the call on D7 with a #9 stab; a snare-and-clap fill and a string rip.
  9-11  BOUNCE     disco strings, the chant doubled an octave up by a narrow saw lead, the bass with octave-pop
                   ghosts. Bar 10: the call arrives an 8th LATE (the hiccup). Bar 11: Ebmaj7 -> D7#9, three
                   #9 stabs, the bass runs up the D7 arpeggio.
  12    FINAL HIT  Gm9 on the downbeat (organ, strings, guitar, bass, kick, crash), ring-out.
"""
import numpy as np
import instruments as I
import ss_inst as SS
import gw_inst as GW
import kz_inst as K
from parts import Human
from kz_song import Song
from dsp import SR

BPM = 134
NBARS = 11
PLAN = ["Gm7", "C7", "Gm7", "C7", "Gm7", "C7", "Ebmaj7", "D7#9", "Gm7", "C7", "Eb-D7"]
ROOT = {"Gm7": 31, "C7": 36, "Ebmaj7": 39, "D7#9": 38, "Eb-D7": 39}
BREAK = (4, 5)                       # bars 5-6 (0-based): the breakdown
CALL_STEPS = (0, 2, 3, 5, 6)
CALL_LEN = (1.0, 1.0, 1.0, 1.0, 2.6)
CALL_VEL = (0.95, 0.74, 0.86, 0.9, 1.0)
# planing triads (low -> high) under each chant note; the chant (top) sits at Bb4-E5
GM_D = (67, 70, 74)        # G4 Bb4 D5
GM_BB = (62, 67, 70)       # D4 G4 Bb4
C_E = (67, 72, 76)         # G4 C5 E5
EB_EB = (67, 70, 75)       # G4 Bb4 Eb5
EB_BB = (63, 67, 70)       # Eb4 G4 Bb4
D7_C = (66, 69, 72)        # F#4 A4 C5
D_A = (62, 66, 69)         # D4 F#4 A4
D7_D = (66, 69, 74)        # F#4 A4 D5
SHARP9 = (66, 72, 77)      # F#4 C5 F5  (3, b7, #9: the Hendrix chord, rootless)
C_G = (72, 76, 79)         # C5 E5 G5   (the bar-4 lift)
CALLS = {
    "chant": [GM_D, GM_BB, GM_D, C_E, GM_D],
    "lift": [GM_D, GM_BB, GM_D, C_E, C_G],
    "minor": [GM_D, EB_BB, GM_D, EB_EB, GM_D],
    "d7": [D7_C, D_A, D7_C, D7_D, SHARP9],
}
CALL_OF_BAR = {0: "chant", 1: "chant", 2: "chant", 3: "lift", 6: "minor", 7: "d7", 8: "chant", 9: "chant",
               10: "minor"}
# guitar voicings (funk register)
GTR = {"Gm7": (55, 58, 62, 65), "C7": (52, 58, 60, 64), "Ebmaj7": (51, 55, 58, 62), "D7#9": (54, 60, 65),
       "Eb-D7": (51, 55, 58, 62)}
# disco strings (bars 9-11): high, sustained, octave-free voicings
STR = {"Gm7": (74, 77, 82), "C7": (76, 79, 82), "Ebmaj7": (74, 79, 82), "D7#9": (72, 78, 81)}
ORG_REG = "468846204"      # 16' 4, 5 1/3' 6, 8' 8, 4' 8, 2 2/3' 4, 2' 6, 1 3/5' 2, 1' 4: bright, thin under 300 Hz
KW = dict(tune=49.0, start=235.0, p_tau=0.02, hold=0.034, decay=0.19, click=0.2, knock=0.26, knock_hz=1350.0,
          drive=2.0, length=0.56)
# the breakdown bass solo (step, midi, len16, vel, kind)
SOLO = {
    4: [(0, 31, 1.5, 1.0, "n"), (3, 43, 1, 0.95, "pop"), (4, 41, 1, 0.8, "n"), (6, 38, 1, 0.82, "n"),
        (7, 41, 1, 0.86, "n"), (8, 43, 1, 0.92, "pop"), (10, 46, 1, 0.86, "n"), (11, 43, 1, 0.92, "pop"),
        (13, 38, 1, 0.8, "n"), (14, 41, 1, 0.84, "n"), (15, 35, 1, 0.78, "n")],
    5: [(0, 36, 1.5, 1.0, "n"), (3, 48, 1, 0.95, "pop"), (4, 46, 1, 0.8, "n"), (6, 43, 1, 0.82, "n"),
        (7, 46, 1, 0.86, "n"), (8, 48, 1, 0.92, "pop"), (10, 52, 1, 0.86, "n"), (11, 48, 1, 0.92, "pop"),
        (13, 43, 1, 0.84, "n"), (14, 41, 1, 0.84, "n"), (15, 40, 1, 0.86, "n")],
}


def bass_answer(c, nxt):
    """(step, midi, len16, vel, kind) for the answer half of a bar on chord c, approaching chord nxt."""
    r = ROOT[c]
    sev = {"Gm7": 10, "C7": 10, "Ebmaj7": 9, "D7#9": 10, "Eb-D7": 9}[c]
    nr = ROOT.get(nxt, 31)
    appr = nr - 1 if nr - 1 != r else nr + 1      # chromatic approach to the next root
    if abs(appr - (r + sev)) > 12:                 # never a leap of more than an octave into the approach note
        appr += 12
    return [(10, r + sev, 1, 0.84, "n"), (11, r + 12, 1, 0.96, "pop"), (13, r + 7, 1, 0.8, "n"),
            (14, r + sev, 1, 0.84, "n"), (15, appr, 1, 0.74, "n")]


def build():
    s = Song("KONZO_A_THE_BOUNCE", "THE BOUNCE", BPM, length=NBARS * 4 * 60 / BPM + 0.75, swing=0.56,
             key="G dorian (Gm7 / C7 vamp; Ebmaj7, D7#9 turn)")
    for b, c in enumerate(PLAN):
        if c == "Eb-D7":
            s.chord(b, 0, "Ebmaj7")
            s.chord(b, 8, "D7#9")
        else:
            s.chord(b, 0, c)
    s.chord(NBARS, 0, "Gm9")
    s.section(0, "hook", "organ chant on beats 1-2, funk bass answers on beats 3-4; full groove from sample 0")
    s.section(4, "breakdown", "organ and hats out: the bass solos, guitar chops, congas")
    s.section(6, "return", "crash: the organ returns on Ebmaj7 (chant turned minor), D7#9, fill + string rip")
    s.section(8, "bounce", "disco strings, saw lead doubles the chant an octave up; bar 10 displaced call")
    s.section(NBARS, "final_hit", "Gm9 final hit")
    hum = Human(7)

    # ------------------------------------------------------------------ drums
    for b in range(NBARS):
        h = Human(b * 41 + 5)
        brk = b in BREAK
        for x in (0, 4, 8, 12):
            t = s.t(b, x)
            s.add("kick", I.kick(1.0 if x == 0 else 0.95, **KW), t)
            s.kicks.append(t)
        if b in (3, 9):                    # a ghost kick on the 'a' of 4 (the little skip into the next bar)
            s.add("kick", I.kick(0.42, **KW), s.t(b, 15) + h.ms(1.0))
        for x in (4, 12):
            t = s.t(b, x) + h.ms(0.7)
            v = (0.9 if b < 4 else 1.0) * h.v(0.94, 1.0) * (0.85 if brk else 1.0)
            s.add("clap", I.clap(v, idx=b * 2 + x, tail=0.09, tone=1400, synth=0.55, real=0.85), t)
            s.add("clap2", I.S.hit("clap_solo", b * 3 + x + 1, 0.8 * v), t + 0.006, pan=0.25)
            s.add("snare", I.snare_layer(0.42 * v, idx=b * 2 + x, length=0.18, hp=220), t + 0.002)
        if b in (1, 5, 9):                 # 'ta-CLAP': a pickup clap a 16th before beat 4
            s.add("clap2", I.S.hit("clap_solo", 50 + b, 0.5), s.t(b, 11) + h.ms(1.2), pan=-0.25)
        # swung closed hats (accent on the offbeat 8ths); from bar 7 open hats on the offbeats; none in the break
        if not brk:
            for x in range(16):
                if b >= 6 and x in (2, 6, 10, 14):
                    s.add("ohat", I.ohat(0.5 * h.v(0.92, 1.04), idx=b * 4 + x, length=0.15), s.t(b, x) + h.ms(1.2),
                          pan=0.2)
                    continue
                v = (0.55, 0.28, 0.82, 0.34)[x % 4] * (0.9 if b < 4 else 1.0)
                s.add("hat", I.hat(v * h.v(0.88, 1.05), idx=b * 16 + x, length=0.05, hp=5200), s.t(b, x) + h.ms(1.6),
                      pan=0.28)
        for x in range(16):                # shaker 16ths (the constant motor)
            v = (0.55, 0.26, 0.44, 0.32)[x % 4] * (1.15 if brk else 1.0)
            s.add("shaker", I.shaker(v * h.v(0.9, 1.06), idx=b * 16 + x), s.t(b, x) + h.ms(2.2), pan=-0.32)
        if b >= 6:                         # tambourine on the backbeat + a 16th ghost before it
            for x, v in ((4, 0.55), (12, 0.6), (15, 0.28), (7, 0.22)):
                s.add("tamb", I.tamb(v * h.v(0.9, 1.05), idx=b * 5 + x, length=0.18), s.t(b, x) + h.ms(1.8),
                      pan=0.38)
        # congas: a real tumbao (heel-toe on the muted drum, the SLAP on 2, two OPEN tones on 4 and 4-and),
        # with a low tumba pickup on the last 16th; in the breakdown the quinto answers the slap
        pat = [(0, "conga_m", 0.3), (2, "conga_m", 0.36), (4, "quinto", 0.62), (6, "conga_m", 0.36),
               (8, "conga_m", 0.3), (10, "conga_m", 0.36), (12, "conga", 0.7), (14, "conga", 0.74), (15, "tumba", 0.5)]
        if brk:
            pat += [(7, "quinto_m", 0.42), (9, "quinto", 0.5), (11, "quinto_m", 0.4)]
        for x, nm, v in pat:
            s.add("conga", GW.perc(nm, v * h.v(0.9, 1.05) * (1.15 if brk else 1.0), idx=b * 16 + x, length=0.45),
                  s.t(b, x) + h.ms(2.5),
                  pan={"quinto": 0.35, "quinto_m": 0.35, "conga": -0.15, "conga_m": -0.15, "tumba": -0.4}[nm])
    # bar 8: a snare + clap fill on the last beat into the bounce
    for k, x in enumerate((12, 13, 14, 15)):
        v = 0.4 + 0.12 * k
        s.add("snare", I.snare_layer(v * 0.8, idx=700 + x, length=0.14, hp=220), s.t(7, x))
        if x in (14, 15):
            s.add("clap", I.clap(v, idx=700 + x, tail=0.06, tone=1600, synth=0.5, real=0.9), s.t(7, x))
    s.cue(s.t(7, 12), "FILL", "bar 8 beat 4: snare/clap fill and a string rip into the bounce", 2)

    # ------------------------------------------------------------------ the organ (one mono track -> leslie)
    org = np.zeros(s.n)

    def organ_at(t, chord, d, v, seed):
        y = K.organ(chord, d, v, reg=ORG_REG, perc=0.55, perc_tau=0.14, click=0.09, drive=1.8, seed=seed)
        i0 = int(round(t * SR))
        i1 = min(i0 + len(y), s.n)
        org[i0:i1] += y[: i1 - i0]

    for b in range(NBARS):
        if b in BREAK:
            continue
        call = CALLS[CALL_OF_BAR[b]]
        shift = 2 if b == 9 else 0                  # bar 10: the call arrives an 8th late
        lens = list(CALL_LEN)
        if CALL_OF_BAR[b] == "lift":
            lens[-1] = 3.6
        for k, (x, ch) in enumerate(zip(CALL_STEPS, call)):
            st = x + shift
            t = s.t(b, st) + hum.ms(1.5)
            d = s.dur(b, st, lens[k]) * (0.78 if lens[k] < 2 else 0.92)
            v = CALL_VEL[k] * (0.92 if b < 4 else 1.0)
            organ_at(t, ch, d, v, seed=b * 8 + k)
            s.note("organ", t, ch[-1], d, v)
            if b >= 8:                               # the bounce: the top note doubled an octave below
                organ_at(t, (ch[-1] - 12,), d, 0.4 * v, seed=500 + b * 8 + k)
        if b == 10:                                  # turnaround: D7#9 stabs 'da-da . DA' in the answer half
            for k, (x, ln, v) in enumerate(((10, 1.0, 0.85), (11, 1.0, 0.7), (14, 1.8, 1.0))):
                t = s.t(b, x) + hum.ms(1.2)
                d = s.dur(b, x, ln) * 0.8
                organ_at(t, SHARP9, d, v, seed=900 + k)
                s.note("organ", t, SHARP9[-1], d, v)
    s.cue(0.0, "HOOK", "the organ chant D5 Bb4 D5 E5 D5 starts at sample 0", 3)
    s.cue(s.t(3, 6), "LIFT", "bar 4: the call ends up on C major (G5)", 2)
    s.cue(s.t(6, 0), "RETURN", "bar 7: the organ returns on Ebmaj7, the chant turned minor", 3)
    s.cue(s.t(9, 2), "HICCUP", "bar 10: the call arrives an 8th late", 2)

    # ------------------------------------------------------------------ funk bass
    for b, c in enumerate(PLAN):
        h = Human(b * 13 + 2)
        r = ROOT[c]
        nxt = PLAN[b + 1] if b + 1 < NBARS else "Gm7"
        if b in SOLO:
            ev = list(SOLO[b])
        else:
            ev = [(0, r, 2.0, 1.0, "n"), (6, r, 1.0, 0.72, "n")]
            if c == "Eb-D7":                         # turnaround: Eb on beat 1, then the D7 arpeggio up
                ev = [(0, 39, 2.0, 1.0, "n"), (6, 39, 1.0, 0.72, "n"), (8, 38, 1.5, 0.92, "n"),
                      (10, 38, 1.0, 0.8, "n"), (12, 42, 1.0, 0.86, "n"), (13, 45, 1.0, 0.86, "n"),
                      (14, 48, 1.0, 0.9, "n"), (15, 50, 1.0, 0.94, "pop")]
            elif b == 3:                             # bar 4: answer, then walk DOWN Bb A Ab into the one (G1)
                ev += [(10, r + 10, 1, 0.84, "n"), (11, r + 12, 1, 0.96, "pop"), (13, 46, 1, 0.84, "n"),
                       (14, 45, 1, 0.84, "n"), (15, 44, 1, 0.86, "n")]
            elif b == 7:                             # bar 8: answer, then an octave slide up into the bounce
                ev += [(10, r + 10, 1, 0.84, "n"), (11, r + 12, 1, 0.96, "pop"), (13, r + 7, 1, 0.8, "n")]
            else:
                ev += bass_answer(c, nxt)
            if b >= 8 and c != "Eb-D7":              # the bounce: octave-pop ghosts between the call notes
                ev += [(3, r + 12, 0.5, 0.42, "pop"), (7, r, 0.5, 0.45, "dead"), (9, r + 12, 0.5, 0.42, "pop")]
        for x, m, ln, v, kind in ev:
            t = s.t(b, x) + h.ms(1.0)
            d = s.dur(b, x, ln) * 0.86
            vv = v * h.v(0.95, 1.03)
            y = K.fbass(m, d, vv, pop=(kind == "pop"), dead=(kind == "dead"), seed=b * 16 + x)
            s.add("bass", y, t)
            if kind != "dead":
                s.note("bass", t, m, d, vv)
    t = s.t(7, 14)                                   # the slide: D2 -> G2 over the fill, landing on G1
    s.add("bass", K.fbass(43, s.dur(7, 14, 2) * 0.9, 0.82, pop=True, glide_from=38, glide_t=0.09, seed=777), t)
    s.note("bass", t, 43, s.dur(7, 14, 2), 0.82)
    s.cue(s.t(0, 10), "ANSWER", "the bass answers the organ on beats 3-4 (every bar)", 2)
    s.cue(s.t(4, 0), "BREAKDOWN", "bars 5-6: organ and hats out, the bass solos", 3)

    # ------------------------------------------------------------------ muted funk guitar
    for b, c in enumerate(PLAN):
        h = Human(b * 7 + 11)
        ch = GTR[c] if c != "Eb-D7" else GTR["Ebmaj7"]
        for x in range(16):
            t = s.t(b, x) + h.ms(1.6)
            if c == "Eb-D7" and x >= 8:
                ch = GTR["D7#9"]
            if x in (1, 7, 9, 13):                     # dead scratches ('chk')
                y = SS.guitar_chord(ch, 0.04, 0.42 * h.v(0.85, 1.05), mode="dead", up=(x % 2 == 1), seed=b * 16 + x)
                s.add("guitar", y, t, pan=-0.32)
            elif b in BREAK and x in (2, 6, 10, 14):   # the breakdown: chops on every offbeat 8th
                y = SS.guitar_chord(ch, s.s16 * 0.9, 0.72 * h.v(0.92, 1.02), mode="chop", seed=b * 16 + x)
                s.add("guitar", y, t, pan=-0.32, gain=1.5)
            elif x in (10, 14) and b < 4:              # chops in the answer half (bars 1-4)
                y = SS.guitar_chord(ch, s.s16 * 0.9, 0.7 * h.v(0.92, 1.02), mode="chop", seed=b * 16 + x)
                s.add("guitar", y, t, pan=-0.32)
        if b in SOLO:                                  # the breakdown: the guitar doubles the bass solo 2 oct up
            for x, m, ln, v, kind in SOLO[b]:
                t = s.t(b, x) + h.ms(1.5)
                y = SS.ks_string(m + 24, s.s16 * 0.8, 0.85 * v, t60=0.35, bright=0.62, pick_tone=3200,
                                 seed=b * 9 + x, ring=0.03)
                s.add("guitar_lead", y, t, pan=0.22, gain=2.6)      # +8 dB: in the breakdown it is a lead
                s.note("guitar_lead", t, m + 24, s.s16 * 0.8, 0.85 * v)
        if b in (6, 8, 9):                             # the unison line with the bass answer, 2 octaves up
            r = ROOT[c]
            sev = {"Gm7": 10, "C7": 10, "Ebmaj7": 9}[c]
            for x, iv, v in ((10, sev, 0.8), (11, 12, 0.95), (13, 7, 0.78), (14, sev, 0.82)):
                t = s.t(b, x) + h.ms(1.5)
                m = r + iv + 24
                y = SS.ks_string(m, s.s16 * 0.8, v, t60=0.35, bright=0.62, pick_tone=3200, seed=b * 9 + x, ring=0.03)
                s.add("guitar_lead", y, t, pan=0.22)
                s.note("guitar_lead", t, m, s.s16 * 0.8, v)

    # ------------------------------------------------------------------ the bounce: saw lead (+8va) and strings
    for b in range(8, NBARS):
        call = CALLS[CALL_OF_BAR[b]]
        shift = 2 if b == 9 else 0
        for k, (x, ch) in enumerate(zip(CALL_STEPS, call)):
            st = x + shift
            t = s.t(b, st) + hum.ms(1.0)
            d = s.dur(b, st, CALL_LEN[k]) * (0.7 if CALL_LEN[k] < 2 else 0.9)
            m = ch[-1] + 12
            y = K.supersaw(m, d, 0.8 * CALL_VEL[k], detune=0.35, width=0.45, bright=0.7, seed=b * 5 + k, release=0.05)
            s.add("lead", y, t)
            s.note("lead", t, m, d, 0.8 * CALL_VEL[k])
        c = PLAN[b]
        halves = ((0, 16, c),) if c != "Eb-D7" else ((0, 8, "Ebmaj7"), (8, 8, "D7#9"))
        for x, ln, cc in halves:
            s.add("strings", SS.strings(STR[cc], s.dur(b, x, ln) * 0.96, 0.75, attack=0.05, release=0.12,
                                        bright=0.8, players=5, seed=b * 3 + x), s.t(b, x))
            s.note("strings", s.t(b, x), STR[cc][-1], s.dur(b, x, ln), 0.75)
    s.add("strings", SS.strings_rip(62, 74, s.dur(7, 12, 4), 0.7, seed=5), s.t(7, 12))

    # ------------------------------------------------------------------ crashes, the bounce, the final hit
    s.add("crash", I.crash(0.6, idx=1), s.t(6, 0))
    s.add("impact", I.sub_boom(0.4, f0=96, f1=49), s.t(6, 0))
    s.add("crash", I.crash(0.75, idx=3), s.t(8, 0))
    s.add("fx", I.reverse_cymbal(0.5, 0.6), s.t(8, 0) - 0.5)
    s.add("impact", I.sub_boom(0.55, f0=96, f1=49), s.t(8, 0))
    s.cue(s.t(8, 0), "BOUNCE", "bar 9: crash, disco strings, saw lead doubling the chant", 3)
    tf = s.t(NBARS, 0)
    s.final_t = tf
    s.add("kick", I.kick(1.0, **KW), tf)
    s.kicks.append(tf)
    s.add("impact", I.sub_boom(0.6, f0=96, f1=49), tf)
    s.add("crash", I.crash(0.8, idx=5), tf)
    s.add("clap", I.clap(1.0, idx=999, tail=0.12, tone=1400), tf + 0.002)
    s.add("snare", I.snare_layer(0.6, idx=998, length=0.3, hp=220), tf)
    s.add("bass", K.fbass(31, 0.62, 1.0, seed=991), tf)
    s.add("bass", K.fbass(43, 0.3, 0.55, pop=True, seed=992), tf + 0.003)
    s.note("bass", tf, 31, 0.62, 1.0)
    organ_at(tf, (67, 70, 74, 77, 81), 0.62, 1.0, seed=995)          # Gm9: G4 Bb4 D5 F5 A5
    organ_at(tf, (55,), 0.62, 0.5, seed=996)
    s.note("organ", tf, 81, 0.62, 1.0)
    s.add("strings", SS.strings((74, 77, 81), 0.62, 0.8, attack=0.02, release=0.25, bright=0.8, seed=997), tf)
    s.add("guitar", SS.guitar_chord((55, 58, 62, 65, 69), 0.7, 0.75, mode="ring", seed=997, spread_ms=8), tf,
          pan=-0.32)
    s.add("conga", GW.perc("tumba", 0.8, idx=3, length=0.6), tf + 0.004, pan=-0.4)
    ors = K.leslie(org, horn_depth_ms=0.32)            # a slightly gentler horn Doppler (about +-24 cents)
    mid, side = ors.mean(axis=1), (ors[:, 0] - ors[:, 1]) / 2
    side *= 0.6                                       # narrower rotor image: the hook survives a mono phone
    s.add("organ", np.stack([mid + side, mid - side], axis=1), 0.0)
    s.cue(tf, "FINAL", "final hit on Gm9", 3)
    for b in range(NBARS):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-2.0, eq=((105, 1.0, 1.5), (380, 1.2, -2.0))),
    "bass": dict(g=-2.5, sc=3.0, rel=0.06, eq=((750, 1.2, 1.5), (230, 1.0, -1.0))),
    "organ": dict(g=-7.5, room=-17, plate=-20, hp=180, eq=((320, 0.9, -2.0), (2600, 0.9, 1.5), (4300, 1.0, 1.5))),
    "lead": dict(g=-4.5, plate=-14, dly=-21, hp=400, lp=9000, eq=((3800, 1.0, -1.0),)),
    "strings": dict(g=-2.5, sc=2.0, rel=0.12, hall=-14, chorus=0.3, hp=300),
    "guitar": dict(g=-10.5, sc=1.5, rel=0.06, room=-16, hp=200, eq=((3600, 1.0, 3.0),)),
    "guitar_lead": dict(g=-10.5, room=-15, hp=220, eq=((2800, 1.0, 2.5),)),
    "clap": dict(g=-6.5, plate=-15, room=-16, eq=((3800, 1.0, 2.5),)),
    "clap2": dict(g=-12.0, room=-14, hp=400),
    "snare": dict(g=-14.0, room=-14, hp=200),
    "hat": dict(g=-8.5, lp=11000),
    "ohat": dict(g=-13.0, room=-17, lp=11000),
    "shaker": dict(g=-13.0, hp=3000, lp=11000),
    "tamb": dict(g=-14.0, lp=11000, room=-18),
    "conga": dict(g=-11.0, room=-15, hp=110, eq=((220, 1.0, -2.5), (2500, 1.0, 1.5))),
    "crash": dict(g=-17.0, hall=-18, lp=11000),
    "fx": dict(g=-18.0, lp=10000),
    "impact": dict(g=-9.0),
}
DELAY = 0.75 * 60 / BPM
FADE_OUT = 0.18
