"""HOOK A - LAUGH WITH ME.  134 BPM, C minor (Ab major / Bb major colours, a G7b9 turn), 16th swing 0.54.

Identity: the most addictive of the three. Her laugh is the CALL; a hiccupping 'giggle' lead is the RESPONSE,
and it answers in the laugh's own rhythm.
  * 0.000 s: LAUGH_01_JOYFUL starts at sample 0. Its breathy onset leads into the first big 'HA' at 40 ms, and
    the first kick, the rubber bass and the marimba land on that 'HA' (t0 = 0.040 s is bar 1, beat 1).
  * The laugh's syllables fall at 16th steps 0, 2.0, 3.6, 5.1, 6.6, 8.3 and 10.4 (strong on 0 and 5). The
    hook is that rhythm quantised: 'HA . . ha-HA . ha ha . ha .' = steps 0(3) 4(1) 5(2) 7(1) 8(2) 10(2), with a
    zigzag contour that laughs back: G-Eb-G-Eb-F-D over Cm, Ab-Eb-Ab-Eb-Bb-F over Ab|Bb.
  * LAUGH_05_ENERGETIC (bar 5) pulses every 0.17 s, a dotted 16th at 134 BPM. Bar 6 answers it in the same
    pulse as a gallop (2+1+2+1...): C6 Ab5 C6 Ab5 Bb5 | G5 Ab5 F5 D5 B4, ending on G7b9.
  * Rubber bass ('bass_elastic'): octave pops on every '&' with a 'boing' falling onto the pitch, and bends up
    into each chord change. It bounces between the kicks.
  * Organic percussion: congas, a 3-3-2 clave, shaker, bongo rolls into the stops; crisp 909 clap + real clap.

bars (1-based)  1    LAUGH_01 (call) over the full groove from the first 'HA'; marimba 3-3-2 ostinato
                2    the giggle lead ANSWERS in the laugh's rhythm (Ab|Bb); beat 4 STOP: bongo roll + marimba
                     run up
                3-4  the full hook (a: Cm, b: Ab|Bb), marimba doubling the lead, congas and clave enter
                5    LAUGH_05 (call #2): the lead rests, the band keeps bouncing under her
                6    the lead answers in her dotted 'ha-ha' gallop, G7b9 turn
                7-8  payoff: hook doubled (marimba + kalimba sparkles), tambourine 16ths, the 'laughing run'
                     G-Ab-G-F-D-F-G-B up into the final hit with a tom fill
                9    FINAL HIT on Cm(add9): kick + sub + crash + lead C6 + marimba chord, ring-out to 15.000 s
"""
import numpy as np
import instruments as I
import ss_inst as X
import cp_inst as C
import samples as S
import laughs
from parts import melody, doubled, hits, kick4, Human
from cp_song import Song
from dsp import butter

C2, AB1, BB1, G1, F1 = 36, 32, 34, 31, 29

# chord -> (bass root, marimba ostinato notes (3-3-2 figure, under the lead), pad voicing)
CH = {"Cm": (C2, [72, 67, 75, 72, 67, 70], [60, 63, 67, 70]),
      "Ab": (AB1, [72, 68, 75, 72, 68, 70], [60, 63, 68, 72]),
      "Bb": (BB1, [74, 70, 77, 74, 70, 72], [62, 65, 70, 74]),
      "G7": (G1, [71, 67, 74, 71, 65, 68], [59, 62, 65, 68]),   # G7b9: B D F Ab
      "Cm9": (C2, [60, 67, 72, 75, 79], [60, 63, 67, 74])}

# ------------------------------------------------------------------ the lead (step, len16, midi[, vel])
# the laugh's rhythm, quantised: HA . . ha-HA . ha ha . ha
ECHO = [(0, 3, 80), (4, 1, 75, 0.8), (5, 2, 80), (7, 1, 75, 0.78), (8, 2, 77, 0.9), (10, 2, 74, 0.85)]
HOOK_A = [(0, 3, 79), (4, 1, 75, 0.8), (5, 2, 79), (7, 1, 75, 0.78), (8, 2, 77, 0.9), (10, 2, 74, 0.85),
          (12, 1, 75, 0.75), (13, 1, 74, 0.72), (14, 2, 72, 0.85)]            # 'hee-hee-ha' tag
HOOK_B = [(0, 3, 80), (4, 1, 75, 0.8), (5, 2, 80), (7, 1, 75, 0.78), (8, 2, 82, 0.92), (10, 2, 77, 0.85),
          (12, 1, 74, 0.75), (13, 1, 75, 0.78), (14, 1, 77, 0.82), (15, 1, 79, 0.86)]   # climbs into bar 5
INTO_LAUGH = [(0, 2, 79, 0.9)]
# her energetic laugh pulses every 0.17 s = a dotted 16th: the answer uses exactly that pulse (3 against 4)
GALLOP = [(0, 1.5, 84), (1.5, 1.5, 80, 0.82), (3, 1.5, 84, 0.95), (4.5, 1.5, 80, 0.82), (6, 1.5, 82, 0.9),
          (7.5, 1.5, 79, 0.86), (9, 1.5, 80, 0.95), (10.5, 1.5, 77, 0.84), (12, 2, 74, 0.88), (14, 2, 71, 0.85)]
PICKUP = [(13, 1, 75, 0.72), (14, 1, 77, 0.78), (15, 1, 79, 0.84)]   # the lead jumps in as her laugh ends
HOOK_A2 = [(0, 3, 79), (4, 1, 75, 0.8), (5, 2, 79), (7, 1, 75, 0.78), (8, 2, 77, 0.9), (10, 2, 74, 0.85),
           (12, 1, 74, 0.75), (13, 1, 75, 0.78), (14, 2, 77, 0.85)]           # over Bb: D Eb F
RUN = [(0, 3, 80), (4, 1, 75, 0.8), (5, 2, 80), (7, 1, 75, 0.78),
       (8, 1, 79, 0.9), (9, 1, 80, 0.85), (10, 1, 79, 0.85), (11, 1, 77, 0.8),
       (12, 1, 74, 0.82), (13, 1, 77, 0.86), (14, 1, 79, 0.9), (15, 1, 83, 0.95)]   # laughing run G-Ab-G-F-D-F-G-B

# rubber bass, per half bar: (step, len, interval, vel, boing, bend)
BASS = [(0, 1, 0, 0.85, 0, 0), (2, 1, 12, 1.0, 2.0, 0), (3, 1, 0, 0.55, 0, 0), (5, 1, 7, 0.7, 0, 0),
        (6, 2, 12, 0.98, 2.5, 0)]
BASS_TURN = [(0, 1, 0, 0.85, 0, 0), (2, 1, 12, 1.0, 2.0, 0), (3, 1, 0, 0.55, 0, 0), (4, 1, 12, 0.7, 0, 0),
             (5, 1, 10, 0.75, 0, 0), (6, 1, 7, 0.8, 0, 0), (7, 1, 4, 0.75, 0, 0)]


def bongo(vel, idx, kind="bongo_h"):
    y = S.hit(kind, idx, 1.0, length=0.3, decay=0.09)
    y = butter(y, "high", 150)
    return y / (np.max(np.abs(y)) + 1e-9) * vel


def halves(c):
    h = c.split("|")
    return h if len(h) == 2 else [c, c]


def build():
    s = Song("CATAPLEXY_A_LAUGH_WITH_ME", "LAUGH WITH ME", 134, swing=0.54,
             key="C minor (Ab / Bb major colours, G7b9 turn)", t0=0.040)
    KW = dict(tune=49.0, start=205, p_tau=0.022, hold=0.04, decay=0.12, drive=1.9, click=0.2, knock=0.16,
              knock_hz=1600)
    plan = ["Cm", "Ab|Bb", "Cm", "Ab|Bb", "Cm", "Ab|G7", "Cm|Bb", "Ab|G7"]
    for b, c in enumerate(plan):
        for k, nm in enumerate(c.split("|")):
            s.chord(b, 8 * k, nm)
    s.chord(8, 0, "Cm(add9)")
    s.section(0, "laugh_call", "LAUGH_01 from sample 0; kick, rubber bass, marimba on her first 'HA'")
    s.section(1, "answer", "the giggle lead answers in the laugh's rhythm; beat 4 stop with a bongo roll")
    s.section(2, "hook", "full hook a/b, marimba doubling, congas + clave")
    s.section(4, "laugh_call_2", "LAUGH_05: the lead rests, the band bounces under her")
    s.section(5, "gallop_answer", "the lead answers in her dotted 'ha-ha' pulse, G7b9")
    s.section(6, "payoff", "hook doubled, tambourine 16ths, laughing run + tom fill")
    s.section(8, "final_hit", "Cm(add9) final hit, ring-out")

    # ------------------------------------------------------------ the laughs (whole, untouched)
    l1 = laughs.place(s, 1, s.t(0, 0), anchor=0, gain_db=0.0)
    s.cue(l1[0], "LAUGH_HIT", "her first 'HA' = the first kick", 3)
    l5 = laughs.place(s, 5, s.t(4, 8), anchor=4, gain_db=2.0)
    s.cue(l5[4], "LAUGH_HIT", "LAUGH_05's loudest 'HA' on bar 5 beat 3", 3)

    # ------------------------------------------------------------ drums
    for b in range(8):
        stop = 12 if b == 1 else 16
        kick4(s, b, [x for x in (0, 4, 8, 12) if x < stop], **KW)
        cl = [x for x in (4, 12) if x < stop]
        hits(s, "clap", I.clap, b, [(x, 1.0) for x in cl], seed=1, tail=0.1, tone=1350)
        hits(s, "snare", I.snare_layer, b, cl, vel=0.6, seed=2)
        hits(s, "ohat", I.ohat, b, [(x, 0.85) for x in (2, 6, 10, 14) if x < stop], seed=3, length=0.2)
        hits(s, "hat", I.hat, b, [(x, 0.55 if x % 2 else 0.3) for x in range(stop) if x % 4 != 2], seed=4)
        if b >= 2:
            hits(s, "shaker", I.shaker, b, [(x, 0.7 if x % 2 else 0.4) for x in range(16)], seed=5)
            hits(s, "clave", I.clave, b, [(x, 0.8) for x in (0, 3, 6, 10, 12)], seed=6, pitch=-2.0)
            cg = [(3, 0.75, "conga"), (6, 0.55, "quinto_mute"), (7, 0.7, "quinto"), (11, 0.85, "conga"),
                  (14, 0.55, "quinto_mute"), (15, 0.75, "quinto")]
            for x, v, kd in cg:
                s.add("conga", X.conga(v * (1.0 if b >= 6 else 0.85), idx=b * 5 + x, kind=kd), s.t(b, x),
                      pan=-0.3 if kd == "conga" else 0.3)
        if b >= 6:
            hits(s, "tamb", I.tamb, b, [(x, 0.75 if x % 4 == 2 else 0.4) for x in range(16)], seed=7)
    # bar 2 beat 4: the band stops; a bongo roll (16ths, then 32nds) pulls into the hook
    for k, x in enumerate((12, 13, 14, 14.5, 15, 15.5)):
        kd = "bongo_h" if k % 2 == 0 else "bongo_l"
        s.add("bongo", bongo(0.55 + 0.08 * k, idx=k, kind=kd), s.t(1, x), pan=0.25 if kd == "bongo_h" else -0.15)
    s.cue(s.t(1, 12), "STOP", "the band stops: bongo roll + marimba run up into the hook", 3)
    # bars 5-6: bongo answers in the laugh's gaps (offbeat 'ha-ha')
    for b in (4, 5):
        for x, v, kd in ((14, 0.55, "bongo_h"), (15, 0.6, "bongo_l")):
            s.add("bongo", bongo(v, idx=b * 3 + x, kind=kd), s.t(b, x), pan=0.25)
    # bar 8 beat 4: tom fill under the laughing run
    for k, x in enumerate((12, 13, 14, 15)):
        s.add("tom", I.tom(0.8 + 0.05 * k, f=200 - 28 * k, dec=0.14, seed=k), s.t(7, x), pan=0.35 - 0.23 * k)
    s.cue(s.t(7, 12), "fill", "tom fill + laughing run into the final hit", 2)

    # ------------------------------------------------------------ rubber bass
    for b, c in enumerate(plan):
        hs = halves(c)
        for h, nm in enumerate(hs):
            root = CH[nm][0]
            if b == 1 and h == 1:
                riff = [r for r in BASS if r[0] < 4]
            elif h == 1 and b in (3, 7):
                riff = BASS_TURN
            else:
                riff = BASS
            hum = Human(b * 29 + h)
            prev = halves(plan[b - 1])[1] if h == 0 and b > 0 else (hs[0] if h == 1 else None)
            for st, ln, iv, v, boing, bend in riff:
                x = st + 8 * h
                if st == 0 and nm == "Ab":
                    continue                  # Ab1 (51.9 Hz) would beat against the 49 Hz kick: the kick owns it
                # bend up into a new chord (an elastic pull) on the first note after a change
                if st == 0 and prev is not None and prev != nm:
                    bend = 2.0
                m = root + iv
                t = s.t(b, x) + hum.ms(1.0)
                d = s.dur(b, x, ln) * 0.88
                s.add("bass", C.bass_elastic(m, d, v, boing=boing, bend=bend, seed=b * 16 + x), t)
                s.note("bass", t, m, d, v)

    # ------------------------------------------------------------ marimba 3-3-2 ostinato (low, warm)
    for b, c in enumerate(plan):
        hs = halves(c)
        for k, x in enumerate((0, 3, 6, 8, 11, 14)):
            if b == 1 and x >= 12:
                continue
            nm = hs[0] if x < 8 else hs[1]
            m = CH[nm][1][k]
            v = 0.85 if x in (0, 8) else 0.62
            s.add("marimba", C.marimba(m, s.dur(b, x, 2.5), v), s.t(b, x), pan=-0.2)
            s.note("marimba", s.t(b, x), m, s.dur(b, x, 2.5), v)
    # the run up out of the stop: D Eb F G (marimba, loud mallets)
    for k, (x, m) in enumerate(((12, 74), (13, 75), (14, 77), (15, 79))):
        s.add("marimba_lead", C.marimba(m, s.dur(1, x, 1), 0.75 + 0.06 * k), s.t(1, x), pan=0.15)
        s.note("marimba_lead", s.t(1, x), m, s.dur(1, x, 1), 0.75 + 0.06 * k)

    # ------------------------------------------------------------ soft pad (warmth under the hook)
    for b in range(2, 8):
        hs = halves(plan[b])
        segs = [(0, 16, hs[0])] if hs[0] == hs[1] else [(0, 8, hs[0]), (8, 8, hs[1])]
        for st, ln, nm in segs:
            s.add("pad", I.pad(CH[nm][2], s.dur(b, st, ln) * 0.96, 0.5, cutoff=1500, attack=0.08, release=0.3,
                               seed=b * 3 + st), s.t(b, st))

    # ------------------------------------------------------------ the giggle lead (the response)
    hum = Human(211)
    L = dict(legato=0.8, hum=hum, vib_long=0.1, layer="lead", chirp=1.0)
    melody(s, "lead", C.lead_giggle, 0, PICKUP, **L)
    melody(s, "lead", C.lead_giggle, 1, ECHO, **L)
    melody(s, "lead", C.lead_giggle, 2, HOOK_A, **L)
    melody(s, "lead", C.lead_giggle, 3, HOOK_B, **L)
    melody(s, "lead", C.lead_giggle, 4, INTO_LAUGH, **L)
    melody(s, "lead", C.lead_giggle, 5, GALLOP, **L)
    melody(s, "lead", C.lead_giggle, 6, HOOK_A2, **L)
    melody(s, "lead", C.lead_giggle, 7, RUN, **L)
    s.add("lead", C.lead_giggle(84, 0.62, 1.0, vib=0.12, chirp=1.5), s.t(8, 0))
    s.note("lead", s.t(8, 0), 84, 0.62, 1.0)
    s.cue(s.t(0, 13), "ANSWER", "the lead jumps in as her laugh ends (pickup)", 2)
    s.cue(s.t(1, 0), "ANSWER", "the lead answers her laugh in its own rhythm", 3)
    s.cue(s.t(5, 0), "ANSWER", "the lead answers LAUGH_05 in its dotted pulse", 3)
    # marimba doubles the lead in the hook (softer in 3-4, full in 7-8), kalimba sparkles an octave down
    for b, ph, v in ((2, HOOK_A, 0.6), (3, HOOK_B, 0.6), (5, GALLOP, 0.55), (6, HOOK_A2, 0.85), (7, RUN, 0.85)):
        doubled(s, "marimba_lead", C.marimba, b, ph, vel=v, pan=0.15, layer="marimba_lead", length_scale=1.2)
    for b, ph in ((6, HOOK_A2), (7, RUN)):
        doubled(s, "kalimba", C.kalimba, b, [p for p in ph if p[1] >= 2], vel=0.7, pan=-0.35, transpose=-12)
    # bar 5: under her laugh a quiet kalimba echo of the hook keeps the melody alive (it dips deep under her
    # syllables and comes up between them), so the instrumental stands without the laugh
    doubled(s, "echo", C.kalimba, 4, [p for p in HOOK_A if p[0] < 12], vel=0.6, pan=-0.3, transpose=-12,
            layer="echo")

    # ------------------------------------------------------------ impacts
    for bar in (2, 8):
        t = s.t(bar, 0)
        s.add("impact", I.sub_boom(0.85, f0=92, f1=45), t)
        s.add("crash", I.crash(0.8, idx=bar), t)
    s.add("rev", I.reverse_cymbal(s.t(2, 0) - s.t(1, 12), 0.7), s.t(1, 12))
    t8 = s.t(8, 0)
    s.final_t = t8
    s.add("kick", I.kick(1.0, **KW), t8)
    s.kicks.append(t8)
    s.add("bass", C.bass_elastic(C2 + 12, 0.5, 1.0, bend=2.0), t8)
    s.add("clap", I.clap(1.0, idx=99, tail=0.14, tone=1350), t8)
    for k, m in enumerate(CH["Cm9"][1]):
        s.add("marimba", C.marimba(m, 0.8, 0.55), t8 + k * 0.012, pan=-0.2)
    s.add("pad", I.pad([60, 63, 67, 74, 79], 0.6, 0.6, cutoff=1800, attack=0.02, release=0.5, seed=77), t8)
    s.cue(s.t(2, 0), "HOOK", "hook downbeat: crash + sub + full groove", 3)
    s.cue(t8, "FINAL", "final hit: Cm(add9)", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "laugh1": dict(g=0.0, plate=-16),
    "laugh5": dict(g=0.0, plate=-16),
    "kick": dict(g=-1.5),
    "bass": dict(g=0.0, sc=4.5, rel=0.07, eq=((130, 0.9, -2.0), (260, 1.0, -4.0), (900, 1.0, 1.5)), ld=1.5),
    "clap": dict(g=-2.5, plate=-13, room=-14),
    "snare": dict(g=-8.0, plate=-16, room=-14),
    "hat": dict(g=-12.0),
    "ohat": dict(g=-11.0, sc=3.0, rel=0.1, ld=3.0),
    "shaker": dict(g=-18.0, ld=3.0),
    "tamb": dict(g=-17.0),
    "clave": dict(g=-19.0, room=-12, ld=5.0),
    "conga": dict(g=-12.0, room=-12, hp=90, ld=5.0),
    "bongo": dict(g=-11.0, room=-11, hp=120),
    "tom": dict(g=-9.0, plate=-14, hp=70),
    "marimba": dict(g=-8.0, sc=2.5, rel=0.1, room=-13, plate=-20, hp=180, ld=6.0, eq=((260, 1.0, -3.0),)),
    "marimba_lead": dict(g=-9.0, sc=1.5, room=-13, plate=-18, hp=180, ld=3.0),
    "kalimba": dict(g=-14.0, plate=-14, dly=-18, hp=200),
    "echo": dict(g=-13.0, plate=-13, dly=-17, hp=200, ld=9.0),
    "pad": dict(g=-15.0, sc=5.0, rel=0.18, chorus=0.4, hall=-12, hp=300, ld=5.0),
    "lead": dict(g=-4.0, sc=2.0, rel=0.12, dly=-16, plate=-15, hall=-22, tape=1.1, ld=4.0),
    "impact": dict(g=-7.0),
    "crash": dict(g=-14.0, hall=-18),
    "rev": dict(g=-12.0, hall=-14),
}
DELAY = 0.75 * 60 / 134
FADE_OUT = 0.2
