"""HOOK A - THE PARASITE GROOVE.  134 BPM, G minor (G harmonic minor: the Eb and the D7b9), 16th swing 0.55.

Identity: a call-and-response INSIDE every bar.
  * CALL (steps 0-7): a wooden marimba skips up a chord and then WRIGGLES on a semitone: 'G Bb D-Eb-D'.
    The wriggle (the 5th and the minor 6th, D-Eb-D) is the worm and the signature: it ends every call, on Gm,
    on Eb (G-Ab-G), on D7 (D-Eb-D = root and flat 9) and on Cm (G-Ab-G).
        bar 1  Gm   G4 . Bb4 D5 . Eb5 D5 .          rhythm  x . x x . x x .   (skip-skip-wriggle)
        bar 2  Gm   G5 . F5  D5 . Eb5 D5 .          (falls into the same wriggle)
        bar 3  Eb   Bb4 . Eb5 G5 . Ab5 G5 .         (climbs, wriggles on top)
        bar 4  D7   A5 . F#5 D5 . Eb5 D5 .          (D7b9: the sinister turn)
  * ANSWER (steps 9-15): the rubber bass is SILENT under the call and rears up like the worm only in the answer:
    a ghost on the 'e' of beat 3, an octave 'WOOP' that slides up on the '&', then it settles: 'da-WOOP . da-DUM'
    = root, +12 (glide), b7, 5th, always between the kicks. Call (wood) and answer (bass) never overlap.
  * VOICES (real CC0 recordings, tuned to the chord and stacked into a gang; no synthesis): 'HEY!' on the stop (bar 2
    beat 4), 'HEY!' pickups at bar 4, a leader's rising 'AH' that imitates the bass WOOP (bar 6), the gang
    joining the bass answer in bar 8 ('HEY! . HEY!'), and a last 'HEY!' on the final hit.
  * A TALKING DRUM from bar 3 (a real hand-drum stroke whose pitch the 'player' bends): low strokes on the 'a'
    of beats 1 and 2, and a rising 'wooo-' bend on the last 16th of every bar that pulls into the next call.
  * Djembe (tones on the '&-a' of beats 1 and 3, slaps on the 'a' of beats 2 and 4), clap + cajon on 2 and 4, a
    shaker that leans on the '&', congas from bar 3, the marimba doubled an octave up from bar 5 and an octave
    down in bars 7-8 (one wooden instrument family: the timbila/marimba-ensemble colour).

bars (1-based)  1    the call from sample 0 over kick, bass, clap, djembe, shaker (narration bed)
                2    the falling call; the bass WOOP; beat 4 STOP: the gang shouts 'HEY!' alone
                3    title accent: crash + sub, full groove (congas, talking drum), Eb call
                4    D7b9 call, the gang 'HEY!' on the '&' of 4 into bar 5
                5    the call doubled by a second marimba an octave up
                6    Cm call; the leader sings the bass WOOP ('AH' rising)
                7    Eb call in octaves, log-drum accents
                8    D7b9 call; the band and the gang play the answer in unison: 'da-WOOP . HEY! HEY!' + djembe roll
                9    FINAL HIT on Gm: kick + bass + marimba chord + crash + 'HEY!', ring-out to 15.000 s
"""
import numpy as np
import instruments as I
import gw_inst as G
import gw_vox as V
from parts import Human
from cp_song import Song

G1, C2, D2, EB2 = 31, 36, 38, 39

# chord -> (bass root, answer intervals for steps 9, 10 (woop), 13, 14)
CH = {"Gm": (G1, (0, 12, 10, 7)),
      "Cm": (C2, (0, 12, 10, 7)),
      "Eb": (EB2, (0, 12, 11, 7)),                # Eb2: D (maj7) not Db, in G minor
      "D7": (D2, (0, 12, 10, 4))}                 # C, then F#: the leading tone pulls back to G

# the CALL phrases: (step, len16, midi, vel)
CALL = {
    1: [(0, 2, 67, 0.95), (2, 1, 70, 0.78), (3, 2, 74, 0.92), (5, 1, 75, 0.85), (6, 2, 74, 1.0)],
    2: [(0, 2, 79, 0.95), (2, 1, 77, 0.78), (3, 2, 74, 0.92), (5, 1, 75, 0.85), (6, 2, 74, 1.0)],
    3: [(0, 2, 70, 0.95), (2, 1, 75, 0.78), (3, 2, 79, 0.92), (5, 1, 80, 0.85), (6, 2, 79, 1.0)],
    4: [(0, 2, 81, 0.95), (2, 1, 78, 0.78), (3, 2, 74, 0.92), (5, 1, 75, 0.85), (6, 2, 74, 1.0)],
    6: [(0, 2, 72, 0.95), (2, 1, 75, 0.78), (3, 2, 79, 0.92), (5, 1, 80, 0.85), (6, 2, 79, 1.0)],
}
CALL[5] = CALL[1]
CALL[7] = CALL[3]
CALL[8] = CALL[4]
# small tags that keep bars 5-8 developing: (bar, step, len, midi, vel)
TAGS = [(5, 14, 1, 74, 0.6), (5, 15, 1, 77, 0.66),            # pickup D-F into the Cm call
        (7, 13, 1, 79, 0.62), (7, 14, 1, 80, 0.68), (7, 15, 1, 82, 0.74)]   # G-Ab-Bb climbs into the D7 call

PLAN = ["Gm", "Gm", "Eb", "D7", "Gm", "Cm", "Eb", "D7"]

KW = dict(tune=49.0, start=200, p_tau=0.024, hold=0.06, decay=0.2, drive=1.9, click=0.2, knock=0.15,
          knock_hz=1500)


def build():
    s = Song("GUINEA_WORM_A_PARASITE_GROOVE_15S", "THE PARASITE GROOVE", 134, swing=0.55,
             key="G minor (harmonic minor: Eb, D7b9)", t0=0.0)
    for b, c in enumerate(PLAN):
        s.chord(b, 0, c + ("(b9)" if c == "D7" else ""))
    s.chord(8, 0, "Gm")
    s.section(0, "call", "marimba call 'G Bb D-Eb-D' from sample 0; bass answers between the kicks")
    s.section(1, "stop", "falling call; beat 4 STOP: the gang shouts 'HEY!' alone")
    s.section(2, "groove", "title accent: crash + sub; congas and the talking drum enter, Eb call (G-Ab-G wriggle)")
    s.section(3, "turn", "D7b9 call; 'HEY!' pickup into bar 5")
    s.section(4, "double", "a second marimba doubles the call an octave up")
    s.section(5, "leader", "Cm call; the leader sings the bass WOOP ('AH' rising)")
    s.section(6, "octaves", "Eb call in octaves, log drum")
    s.section(7, "unison", "D7b9 call; band + gang play the answer together: 'da-WOOP . HEY! HEY!'")
    s.section(8, "final_hit", "Gm final hit + 'HEY!', ring-out")

    # ------------------------------------------------------------ drums
    for b in range(8):
        stop = 12 if b == 1 else 16
        for x in (0, 4, 8, 12):
            if x < stop:
                t = s.t(b, x)
                s.add("kick", I.kick(1.0 if x % 8 == 0 else 0.96, **KW), t)
                s.kicks.append(t)
        hum = Human(b * 31 + 1)
        for x in (4, 12):
            if x < stop:
                t = s.t(b, x) + hum.ms(1.5)
                s.add("clap", I.clap(hum.v(0.93, 1.02), idx=b * 2 + x, tail=0.1, tone=1300), t)
                s.add("cajon", G.perc("cajon_slap", hum.v(0.85, 1.0), idx=b + x, length=0.3, hp=120), t, pan=0.1)
        # djembe: tones on the '&-a' of beats 1 and 3, slaps on the 'a' of beats 2 and 4 (steps 7 and 15),
        # ghosts in between; bar 8 ends with a roll
        dj = [(2, "tone", 0.75), (3, "tone", 0.9), (6, "ghost", 0.5), (7, "slap", 0.7), (10, "tone", 0.75),
              (11, "tone", 0.85), (13, "ghost", 0.45), (15, "slap", 0.8)]
        if b in (1,):
            dj = [d for d in dj if d[0] < 12]
        if b == 7:
            dj = [d for d in dj if d[0] < 12] + [(12, "slap", 0.7), (13, "tone", 0.7), (14, "slap", 0.8),
                                                (14.5, "tone", 0.75), (15, "slap", 0.9), (15.5, "slap", 0.95)]
        for k, (x, kd, v) in enumerate(dj):
            s.add("djembe", G.djembe(kd, v * hum.v(0.9, 1.04), idx=b * 11 + k), s.t(b, x) + hum.ms(2.5),
                  pan=-0.25 if kd != "slap" else 0.2)
        # shaker 16ths leaning on the '&' (and the 'a'), the house hi-hat shape
        acc = [0.38, 0.55, 0.95, 0.6]
        for x in range(stop):
            v = acc[x % 4] * hum.v(0.88, 1.05)
            s.add("shaker", I.shaker(v, idx=b * 16 + x), s.t(b, x) + hum.ms(2.0), pan=0.35)
        if b >= 2:
            cg = [(5, "conga", 0.55), (13, "conga", 0.55), (14, "conga", 0.6)]
            for k, (x, kd, v) in enumerate(cg):
                if b == 7 and x >= 12:
                    continue
                s.add("conga", G.perc(kd, v * hum.v(0.9, 1.05), idx=b * 5 + k, length=0.4, hp=70),
                      s.t(b, x) + hum.ms(2.5), pan=0.45 if kd == "conga" else -0.1)
        if b in (6, 7):
            for x, kd, v in ((3, "log_hi", 0.7), (6, "log_lo", 0.75), (11, "log_hi", 0.6)):
                if b == 7 and x > 8:
                    continue
                s.add("log", G.perc(kd, v, idx=b * 3 + x, length=0.4, hp=150), s.t(b, x) + hum.ms(1.5), pan=0.3)
    # talking drum (bars 3-8): low strokes on the 'a' of beats 1 and 2, a rising bend on step 15 into the next bar
    # (low stroke, high stroke = the bend's goal): chord tones of the bar it is played in (G3 over Gm, Cm and Eb;
    # A3 over D7, where the bass holds F#2 under the bend)
    TALK = {"Gm": (50, 55), "Cm": (51, 55), "Eb": (51, 55), "D7": (50, 57)}
    for b in range(2, 8):
        lo, hi = TALK[PLAN[b]]
        hum = Human(b * 23 + 77)
        for k, (x, a, z, v, bend) in enumerate(((3, lo, lo, 0.55, 0.0), (7, hi, hi, 0.62, 0.0),
                                               (15, lo, hi, 0.85, 0.1))):
            t = s.t(b, x) + hum.ms(2.0)
            s.add("talk", G.talking(a, z, v * hum.v(0.92, 1.04), bend=bend or 0.09, idx=b * 3 + k), t, pan=-0.2)
            s.note("talk", t, z, 0.2, v)
    s.cue(s.t(2, 15), "TALK", "the talking drum bends up into the next call (every bar from bar 3)", 1)
    s.cue(s.t(1, 12), "STOP", "the band stops on beat 4; the gang shouts 'HEY!' alone", 3)
    s.cue(s.t(7, 12), "fill", "djembe roll under the unison answer into the final hit", 2)

    # ------------------------------------------------------------ rubber bass (between the kicks)
    for b, c in enumerate(PLAN):
        root, (i9, i10, i13, i14) = CH[c]
        hum = Human(b * 29 + 5)
        riff = [(9, 1, i9, 0.62, False, None), (10, 2, i10, 1.0, True, i9),
                (13, 1, i13, 0.85, False, None), (14, 2, i14, 0.95, False, None)]
        if b == 1:
            riff = [r for r in riff if r[0] < 12]          # the stop
        if b == 3:
            riff = [r for r in riff if r[0] < 14] + [(14, 1, 12, 0.85, True, None), (15, 1, 10, 0.7, False, None)]
        for st, ln, iv, v, pop, gl in riff:
            m = root + iv
            t = s.t(b, st) + hum.ms(1.0)
            d = s.dur(b, st, ln) * (0.86 if ln > 1 else 0.8)
            y = G.bounce(m, d, v, pop=pop, glide_from=(root + gl) if gl is not None else None, glide=0.05)
            s.add("bass", y, t)
            s.note("bass", t, m, d, v)
            if st in (10, 13, 14) or (b == 3 and st == 15):
                # the answer doubled by a soft low marimba (G4-C4 region): a wooden attack that phone speakers
                # can play, under the call's register
                m2 = m + 12 * int(np.ceil((58 - m) / 12))
                vw = (0.8 if b >= 6 else 0.55) * v
                s.add("marimba_bass", G.marimba(m2, d * 1.1, vw), t + 0.002, pan=0.12)
                s.note("marimba_bass", t, m2, d, vw)
        # under the call: no bass notes, only a held SUB pedal from the '&' of 1 to beat 3 (a pure low sine that
        # pumps under the kick: felt on a big speaker, silent on a phone), so the floor keeps moving while the
        # marimba calls alone
        tp = s.t(b, 2) + hum.ms(1.0)
        dp = s.t(b, 8) - tp - 0.01
        s.add("sub", G.bounce(root, dp, 0.55, drive0=1.05, drive1=1.0, lp=180.0), tp)
    s.cue(s.t(0, 10), "ANSWER", "the bass answers the marimba: 'da-WOOP . da-DUM'", 3)

    # ------------------------------------------------------------ marimba CALL (the hook) + doubles
    for b in range(8):
        hum = Human(b * 17 + 3)
        for st, ln, m, v in CALL[b + 1]:
            t = s.t(b, st) + hum.ms(1.5)
            d = s.dur(b, st, ln)
            vv = v * hum.v(0.94, 1.02)
            s.add("marimba", G.marimba(m, d * 1.3, vv), t, pan=-0.1)
            s.note("marimba", t, m, d, vv)
            if b >= 4:      # a second player an octave up from bar 5 (the whole phrase in one octave)
                s.add("marimba_hi", G.marimba(m + 12, d * 1.1, vv * (0.5 if b < 6 else 0.6)), t + 0.004, pan=0.3)
                s.note("marimba_hi", t, m + 12, d, vv * (0.5 if b < 6 else 0.6))
            if b in (6, 7):  # octave below on the marimba too (bars 7-8 fullest)
                s.add("marimba2", G.marimba(m - 12, d * 1.2, vv * 0.7), t + 0.003, pan=-0.3)
                s.note("marimba2", t, m - 12, d, vv * 0.7)
        for (tb, st, ln, m, v) in TAGS:
            if tb == b + 1:
                t = s.t(b, st) + hum.ms(1.5)
                s.add("marimba", G.marimba(m, s.dur(b, st, ln) * 1.3, v), t, pan=-0.1)
                s.note("marimba", t, m, s.dur(b, st, ln), v)
    s.cue(0.0, "HOOK", "the marimba call starts at sample 0", 3)

    # ------------------------------------------------------------ voices (real, tuned, stacked)
    hey = V.polish(V.group([("hey_hi", 67, 1.0), ("hey_lo", 50, 0.85), ("hey_hi", 62, 0.7), ("hey_lo", 55, 0.6)],
                           seed=11, width=0.85))
    hey2 = V.polish(V.group([("hey_hi", 67, 1.0), ("hey_lo", 50, 0.8), ("hey_hi", 62, 0.65)], seed=23, width=0.7))
    # over D7 the gang shouts on the chord (A4, D4, D3) instead of the tonic's G
    hey_d = V.polish(V.group([("hey_hi", 69, 1.0), ("hey_lo", 50, 0.8), ("hey_hi", 62, 0.65)], seed=29, width=0.7))
    V.put(s, "vox_hey", hey, s.t(1, 12), "hey_hi", 1.0, "gang 'HEY!' alone on the stop", 3)
    V.put(s, "vox_hey", hey_d, s.t(3, 14), "hey_hi", 0.8, "gang 'HEY!' on the '&' of 4", 2)
    V.put(s, "vox_hey", hey2, s.t(5, 14), "hey_hi", 0.7, "gang 'HEY!'", 1)
    # bar 6: the leader sings the bass WOOP (his 'ah' scoops up and swells; its LOUDEST part is tuned to G3, the
    # 5th of Cm, so the scoop rises into the G)
    ah = V.polish(V.voice("ah", midi=55, ref="loud"), hp=120)
    V.put(s, "vox_lead", ah, s.t(5, 10), "ah", 0.85, "the leader sings the WOOP: 'AH' rising", 2)
    # bar 8: the gang joins the bass answer
    V.put(s, "vox_hey", hey_d, s.t(7, 10), "hey_hi", 0.85, "gang 'HEY!' with the bass WOOP", 2)
    V.put(s, "vox_hey", hey_d, s.t(7, 14), "hey_hi", 0.95, "gang 'HEY!'", 2)

    # ------------------------------------------------------------ impacts and the final hit
    t3 = s.t(2, 0)
    s.add("impact", I.sub_boom(0.8, f0=90, f1=44), t3)
    s.add("crash", I.crash(0.75, idx=2), t3)
    s.add("rev", I.reverse_cymbal(t3 - s.t(1, 13), 0.6), s.t(1, 13))
    s.cue(t3, "HOOK", "title accent: crash + sub, full groove", 3)
    t8 = s.t(8, 0)
    s.final_t = t8
    s.add("kick", I.kick(0.85, **KW), t8)
    s.kicks.append(t8)
    s.add("bass", G.bounce(G1 + 12, 0.6, 0.9, pop=True, glide_from=G1, glide=0.06), t8 + 0.02)
    s.add("clap", I.clap(1.0, idx=99, tail=0.14, tone=1300), t8)
    s.add("djembe", G.djembe("bass", 0.9, idx=99), t8)
    for k, m in enumerate((67, 70, 74, 79)):
        s.add("marimba", G.marimba(m, 0.7, 0.32), t8 + k * 0.018, pan=-0.1)
        s.add("marimba_hi", G.marimba(m + 12, 0.6, 0.25), t8 + k * 0.018 + 0.006, pan=0.3)
    s.add("crash", I.crash(0.85, idx=8), t8)
    s.add("impact", I.sub_boom(0.55, f0=90, f1=44), t8)
    V.put(s, "vox_hey", hey, t8, "hey_hi", 1.9, "final 'HEY!'", 3)
    s.cue(t8, "FINAL", "final hit: Gm", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-2.5),
    "bass": dict(g=2.5, sc=4.5, rel=0.07, eq=((130, 0.9, -1.5), (260, 1.0, -3.5), (900, 1.0, 1.5))),
    "sub": dict(g=1.0, sc=6.0, rel=0.12, lp=160),
    "clap": dict(g=-3.5, plate=-14, room=-14),
    "cajon": dict(g=-10.0, room=-14, hp=90),
    "djembe": dict(g=-8.0, room=-13, hp=55, eq=((300, 1.0, -2.0),)),
    "shaker": dict(g=-13.5, ld=2.0),
    "talk": dict(g=-9.0, room=-12, plate=-18, hp=80, ld=3.0),
    "conga": dict(g=-12.0, room=-12, hp=70, ld=3.0),
    "log": dict(g=-12.0, room=-12),
    "marimba": dict(g=-3.0, degrit=12, sc=1.5, rel=0.1, room=-14, plate=-19, hp=150, ld=2.0, eq=((2700, 0.9, 3.0), (4500, 0.8, 3.5))),
    "marimba2": dict(g=-9.0, degrit=10, sc=2.0, rel=0.1, room=-14, hp=120, ld=2.0),
    "marimba_bass": dict(g=-8.0, degrit=10, sc=2.5, rel=0.08, room=-15, hp=140, ld=3.0),
    "marimba_hi": dict(g=-9.0, degrit=12, sc=1.5, rel=0.1, room=-14, plate=-18, hp=300, ld=3.0,
                       eq=((3200, 0.9, 2.0),)),
    "vox_hey": dict(g=-6.5, plate=-13, hp=140),
    "vox_lead": dict(g=-6.0, plate=-14, dly=-19, hp=120),
    "impact": dict(g=-8.0),
    "crash": dict(g=-15.0, hall=-18, ld=4.0),
    "rev": dict(g=-13.0, hall=-14),
}
DELAY = 0.75 * 60 / 134
FADE_OUT = 0.2
