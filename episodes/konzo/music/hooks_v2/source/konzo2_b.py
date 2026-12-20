"""KONZO V2 - B  THE CURSED HARVEST.  136 BPM, E minor with a Phrygian F, 16th swing 0.54.

Identity: a mischievous balafon tune that limps, answered every bar by four notes of a breathy flute that
creep up chromatically to the fifth - the 'wrong step'. The pestles that pound the cassava keep time underneath.
        steps    0  1  .  3  .  5  6  .  8  .  | 10   11    12~~   14~~
        balafon  E5 G5    E5    B4 F#5   E5    |
        flute                                  | G5   A#5   B5     E5      (b3, #4, 5, 1: A# B is the creep)
   rhythm of the call: 1+2+2+1+2+2 ('da-DA . da . da-DA . da'), then the flute in the gap.
The bass limps with the call (root, root, fifth, octave pop, root) and walks b7-5-root under the flute.
The flute figure keeps its shape on every chord (Am: G5 G#5 A5 E5; F: A5 B5 C6 F5 - lydian, diatonic to the key;
B7: A5 A#5 B5 D#5, the B5 held over the bar line in bar 4), so the same four notes sound innocent on E minor
and wrong on B7.
Harmony: i - iv - bII - V (Em Am F B7): the F major chord a semitone above home is the curse, the B7 with its C
(b9) in the balafon the sting; no Andalusian descent (that was Kuru's).
Flute phrasing is Kuru V2's wind model (scoops, slurs, delayed breath vibrato, falls, breath), on a real flute.

FORM (11 bars + final hit, the full band from sample 0)
  1-4   HOOK        Em Am F B7: balafon call + flute answer; kick with a frame drum, claps, the PESTLES on the
                    '&' of 2 and 4, congas, bongos, shakers, a rumba clave. Bar 4: the flute holds B5 across the
                    bar line.
  5-6   THE FIELD   C | B7: the flute sings a longer phrase (B5 held over C, then down; on B7 it leans on C5, the
                    b9, before running up the chord); the Mozambican nyunga-nyunga mbira starts a 3-note cycle
                    that runs across the bar lines (a cross-rhythm that realigns every 3 bars).
  7-8   THE CURSE   Em hook; bar 8 on F: the band hits B on beat 3 and STOPS - a talking drum calls, the pestle
                    answers, a low gang 'HEY'.
  9-11  HARVEST     the hook comes back on the downbeat with a low marimba doubling the balafon (8vb), more
                    drums; Em | F | B7 (the cursed cadence).
  12    FINAL HIT   E minor: balafon, marimba, bass, kick, pestle; the flute's last E5 sags as the breath runs out.
"""
import numpy as np
import instruments as I
import gw_inst as GW
import kz2_inst as Z
import kz2_vox as V
from parts import Human
from kz_song import Song

BPM = 136
NBARS = 11
PLAN = ["Em", "Am", "F", "B7", "C", "B7", "Em", "F", "Em", "F", "B7"]
STOP_BAR = 7
FLUTE_LEAD = (4, 5)
CVEL = (0.82, 1.0, 0.9, 0.78, 0.95, 0.86)
CELL = {   # (step, len16, midi): the balafon call
    "Em": [(0, 1, 76), (1, 2, 79), (3, 2, 76), (5, 1, 71), (6, 2, 78), (8, 2, 76)],
    "Am": [(0, 1, 76), (1, 2, 81), (3, 2, 76), (5, 1, 72), (6, 2, 79), (8, 2, 76)],
    "F": [(0, 1, 77), (1, 2, 81), (3, 2, 77), (5, 1, 72), (6, 2, 79), (8, 2, 77)],
    "B7": [(0, 1, 75), (1, 2, 78), (3, 2, 75), (5, 1, 69), (6, 2, 72), (8, 2, 71)],
}
TAG = {    # the flute answer: (step, len16, midi, extra)
    "Em": [(10, 1, 79, {}), (11, 1, 82, {"scoop": 0.3}), (12, 2, 83, {"vib": 18}), (14, 2, 76, {"fall": 0.4})],
    "Am": [(10, 1, 79, {}), (11, 1, 80, {"scoop": 0.3}), (12, 2, 81, {"vib": 18}), (14, 2, 76, {"fall": 0.4})],
    "F": [(10, 1, 81, {}), (11, 1, 83, {"scoop": 0.3}), (12, 2, 84, {"vib": 18}), (14, 2, 77, {"fall": 0.4})],
    "B7": [(10, 1, 81, {}), (11, 1, 82, {"scoop": 0.3}), (12, 2, 83, {"vib": 20}), (14, 2, 75, {"fall": 0.5})],
}
# bars 4-6: the flute holds B5 over the bar line, then sings over C | B7
LEAD = [(10, 1, 81, {}), (11, 1, 82, {"scoop": 0.3}), (12, 6, 83, {"vib": 24}),                   # bar 4 (B7)
        (20, 1, 81, {}), (21, 1, 79, {}), (22, 2, 76, {}), (24, 2, 79, {"scoop": 0.6}),             # bar 5 (C)
        (26, 1, 81, {}), (27, 1, 79, {}), (28, 4, 76, {"vib": 22, "fall": 0.25}),
        (32, 2, 78, {"scoop": 0.4}), (34, 1, 79, {}), (35, 1, 78, {}), (36, 2, 75, {}), (38, 2, 71, {}),  # bar 6 (B7)
        (40, 3, 72, {"scoop": 0.5, "vib": 16}), (43, 1, 71, {}), (44, 1, 75, {}), (45, 1, 78, {}),
        (46, 2, 81, {"fall": 0.6, "fall_t": 0.1})]
ROOT = {"Em": 40, "Am": 33, "F": 41, "B7": 35, "C": 36}
SEV = {"Em": 10, "Am": 10, "F": 7, "B7": 10, "C": 7}
# nyunga cycles: open fifths on E minor (no G to rub the balafon's F#), the upper structure on B7 (A D# F#: with
# the flute's C5 it makes a diminished seventh, never a semitone against a B)
NYU = {"Em": (64, 71, 76), "Am": (69, 72, 76), "F": (69, 72, 77), "B7": (69, 75, 78), "C": (67, 72, 76)}
KW = dict(tune=52.0, start=220.0, p_tau=0.024, hold=0.032, decay=0.19, click=0.16, knock=0.18, knock_hz=1250.0,
          drive=1.9, length=0.55)
HEY_B = [("hey_lo", 47, 1.0), ("hey_lo", 54, 0.7), ("hey_hi", 66, 0.55)]   # shifts within ~3.7 st of the takes
LP = 1700.0                        # the bounce bass filter: dark, but with enough harmonics for a phone
LATE = 0.007                       # the hand drums sit a little behind the kick


def bass_bar(c):
    """The bass limps WITH the call (0 1 3 6 8: root, root, fifth, octave pop, root), then walks under the
    flute (11 12 14: seventh or third, fifth, root)."""
    r = ROOT[c]
    s11 = r + SEV[c] if SEV[c] != 7 else r + 4
    return [(0, r, 1.0, 1.0, 0), (1, r, 1.5, 0.8, 0), (3, r + 7, 1.5, 0.88, 0), (6, r + 12, 1.0, 0.9, 1),
            (8, r, 1.5, 0.95, 0), (11, s11, 0.8, 0.82, 0), (12, r + 7, 0.8, 0.8, 0), (14, r, 1.5, 0.9, 0)]


def talk(a, e, v, bend=0.1, idx=0, length=0.42):
    """The talking drum (gw_inst.talking: a real quinto stroke bent in pitch) with a 1.5 ms fade-in: its raw
    sample starts on a hard edge, which clicked when it sounded alone in the stop."""
    y = GW.talking(a, e, v, bend=bend, idx=idx, length=length).copy()
    k = int(0.0015 * 48000)
    y[:k] *= np.sin(np.linspace(0, np.pi / 2, k)) ** 2
    return y


def claps(s, t, v, idx):
    s.add("clap", I.clap(v, idx=idx, synth=0.3, real=0.95, tail=0.09, tone=1200), t)
    s.add("clap", I.S.hit("clap_solo", idx + 1, 0.65 * v, pitch=-0.8), t + 0.009, pan=-0.35)
    s.add("clap", I.S.hit("clap_solo", idx + 2, 0.6 * v, pitch=0.5), t + 0.015, pan=0.35)


def build():
    s = Song("KONZO_V2_B_CURSED_HARVEST", "THE CURSED HARVEST", BPM, length=NBARS * 4 * 60 / BPM + 0.85, swing=0.54,
             key="E minor (Em Am F B7 | C B7 Em F | Em F B7); Phrygian F, b9 on B7")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, c)
    s.chord(STOP_BAR, 8, "B (hit)")
    s.chord(NBARS, 0, "Em")
    s.section(0, "hook", "balafon call (1+2+2+1+2+2) + flute answer G5 A#5 B5 E5; pestles; full band at 0")
    s.section(4, "the_field", "the flute sings over C | B7; the nyunga mbira starts its 3-note cross-rhythm")
    s.section(6, "the_curse", "Em hook; bar 8 the band hits B on beat 3 and stops: talking drum, pestle, low HEY")
    s.section(8, "harvest", "hook again with a low marimba 8vb, more drums; Em F B7")
    s.section(NBARS, "final_hit", "E minor final hit, the flute sags")
    hum = Human(23)

    def cut(b, x):                       # the stop in bar 8: nothing of the band after beat 3 (step 8 is the hit)
        return b == STOP_BAR and x > 8

    # ------------------------------------------------------------------ drums
    for b in range(NBARS):
        h = Human(b * 31 + 7)
        for x in (0, 4, 8, 12):
            if cut(b, x):
                continue
            t = s.t(b, x)
            s.add("kick", Z.kick_l(1.0 if x == 0 else 0.93, idx=b * 4 + x, frame=0.36, **KW), t)
            s.kicks.append(t)
        for x in (4, 12):
            if cut(b, x):
                continue
            claps(s, s.t(b, x) + h.ms(0.8), (0.82 if b < 8 else 0.92) * h.v(0.94, 1.02), b * 10 + x)
        for x in range(16):              # shaker 16ths + a large shaker on the offbeat 8ths
            if cut(b, x):
                continue
            v = (0.3, 0.22, 0.5, 0.7)[x % 4]     # leaning on the last 16th of each beat: a forward pull
            s.add("shaker", I.shaker(v * h.v(0.9, 1.06), idx=b * 16 + x), s.t(b, x) + h.ms(1.8), pan=-0.32)
            if x % 4 == 2:
                s.add("lshaker", GW.perc("lshaker", 0.45 * h.v(0.9, 1.05), idx=b * 4 + x, length=0.18),
                      s.t(b, x) + h.ms(2.0), pan=0.3)
        # the pestles: deep wood on the '&' of 2 and 4 (a second, lighter pestle joins in the last section)
        for x, v, tn in ((6, 0.85, 0.0), (14, 0.9, 0.0)) + (((3, 0.5, 4.0), (11, 0.5, 4.0)) if b >= 8 else ()):
            if cut(b, x):
                continue
            s.add("pestle", Z.pestle(v * h.v(0.92, 1.04), idx=b * 16 + x, tune=tn), s.t(b, x) + h.ms(2.0),
                  pan=-0.12 if tn == 0 else 0.25)
        # congas (mute-open pairs, tumba on 6 and 13, quinto pickup) and fast bongo chatter
        cg = [(2, "conga_m", 0.3), (3, "conga", 0.6), (6, "tumba", 0.5), (10, "conga_m", 0.3),
              (11, "conga", 0.62), (13, "tumba", 0.52), (15, "quinto", 0.48)]
        if b % 2 == 1:                   # every second bar the congas add a muted pickup
            cg += [(7, "conga_m", 0.28), (9, "conga_m", 0.26)]
        for x, nm, v in cg:
            if cut(b, x):
                continue
            s.add("conga", GW.perc(nm, v * h.v(0.9, 1.05), idx=b * 16 + x, length=0.4), s.t(b, x) + LATE + h.ms(2.3),
                  pan={"conga": -0.3, "conga_m": -0.3, "tumba": -0.45, "quinto": 0.1}[nm])
        for x in range(16):
            if cut(b, x) or (b < 4 and x % 2 == 0):
                continue
            nm, v = ("bongo_h", 0.42) if x in (5, 13) else (("bongo_l", 0.36) if x in (7, 15) else ("bongo_hm", 0.2))
            s.add("bongo", GW.perc(nm, v * h.v(0.86, 1.08), idx=b * 16 + x, length=0.22), s.t(b, x) + LATE + h.ms(2.6),
                  pan=0.42)
        # rumba clave (3-2): 0 3 7 | 4 8
        for x in ((0, 3, 7) if b % 2 == 0 else (4, 8)):
            if cut(b, x):
                continue
            s.add("clave", I.clave(0.5 * h.v(0.92, 1.04), idx=b * 3 + x), s.t(b, x) + h.ms(1.5), pan=0.2)
    # talking drum: a bend into bar 5 and the call in the stop
    s.add("talk", talk(61, 54, 0.7, bend=0.1, idx=1), s.t(3, 14) + hum.ms(1.0), pan=0.15)
    for x, a, e, v in ((10, 62, 57, 0.75), (11, 62, 57, 0.6), (12, 64, 52, 0.95)):
        s.add("talk", talk(a, e, v, bend=0.12 if x == 12 else 0.06, idx=x, length=0.5 if x == 12 else 0.3),
              s.t(STOP_BAR, x) + hum.ms(1.0), pan=0.15)
    s.add("pestle", Z.pestle(1.0, idx=777), s.t(STOP_BAR, 14) + hum.ms(1.0), pan=-0.12)
    s.add("talk", talk(59, 52, 0.55, bend=0.1, idx=9), s.t(10, 14) + hum.ms(1.0), pan=0.15)
    s.cue(s.t(STOP_BAR, 8), "STOP", "bar 8 beat 3: the band hits B and stops; talking drum calls, pestle answers", 3)
    s.stop_marks = [(s.t(STOP_BAR, 8) + 0.12, s.t(STOP_BAR + 1, 0))]     # after the hit on B

    # low gang 'HEY' (real voices) on the B chord
    def hey_at(b, x, gain, label, strength, seed):
        y = V.tame(V.polish(V.group(HEY_B, seed=seed, width=0.7), hp=110))
        V.put(s, "vox_hey", y, s.t(b, x), "hey_lo", gain, label, strength)

    hey_at(STOP_BAR, 14, 0.5, "low gang 'HEY' with the pestle, alone in the stop", 3, 51)
    hey_at(10, 14, 0.75, "low gang 'HEY' on B7 (after the flute's B5)", 2, 53)

    # ------------------------------------------------------------------ balafon call (+ low marimba 8vb at the end)
    for b, c in enumerate(PLAN):
        if b in FLUTE_LEAD:
            continue
        for k, (x, ln, m) in enumerate(CELL[c]):
            if cut(b, x) or (b == STOP_BAR and x == 8):
                continue
            t = s.t(b, x) + hum.ms(1.5)
            d = s.dur(b, x, ln)
            v = CVEL[k] * hum.v(0.95, 1.03) * (0.95 if b < 8 else 1.0)
            s.add("balafon", Z.balafon(m, d, v, seed=b * 16 + k), t, pan=-0.06)
            s.note("balafon", t, m, d, v)
            if b >= 8:
                s.add("marimba", Z.marimba(m - 12, d, 0.6 * CVEL[k], seed=400 + b * 16 + k, bright=-0.4), t + 0.004,
                      pan=0.15)
                s.note("marimba", t, m - 12, d, 0.6 * CVEL[k])
    s.cue(0.0, "HOOK", "balafon E5 G5 E5 B4 F#5 E5 from sample 0", 3)

    # ------------------------------------------------------------------ the flute
    fl = []
    for b, c in enumerate(PLAN):
        if b in FLUTE_LEAD or b == 3 or b == STOP_BAR:
            continue
        notes = [dict(s=x, l=ln, m=m, **ex) for x, ln, m, ex in TAG[c]]
        fl += [(t, y) for t, y in Z.flute_phrase(notes, lambda st, b=b: s.t(b, st), vel=0.95, seed=b + 1)]
        for x, ln, m, _ in TAG[c]:
            s.note("flute", s.t(b, x), m, s.dur(b, x, ln), 0.95)
    lead = [dict(s=x, l=ln, m=m, **ex) for x, ln, m, ex in LEAD]
    fl += Z.flute_phrase(lead, lambda st: s.t(3, st), vel=1.0, seed=77)
    for x, ln, m, _ in LEAD:
        s.note("flute", s.t(3, x), m, s.dur(3, x, ln), 1.0)
    for t, y in fl:
        s.add("flute", y, t + hum.ms(2.0), pan=0.12)
    s.cue(s.t(0, 10), "FLUTE", "the flute answers: G5 A#5 B5 E5 (the chromatic creep)", 3)
    s.cue(s.t(3, 12), "HOLD", "bar 4: the flute holds B5 across the bar line into the C chord", 2)
    s.cue(s.t(5, 8), "WRONG", "bar 6: the flute leans on C5, the b9 of B7", 2)

    # ------------------------------------------------------------------ nyunga-nyunga mbira: a 3-note cycle across bars
    g = 0
    for b in range(4, NBARS):
        c = PLAN[b]
        h = Human(b * 17 + 9)
        for x in range(16):
            cyc = NYU[c]
            k = g % 3
            g += 1
            if cut(b, x) or (b == STOP_BAR and x in (7, 8)):
                continue
            if x == 15 and b + 1 < NBARS and PLAN[b + 1] != c:     # a breath before each chord change (the
                continue                                            # flute's last note rings there)
            v = (0.48 if k == 0 else 0.3) * h.v(0.9, 1.06)
            s.add("nyunga", GW.nyunga(cyc[k], 0.16, v, release=0.07), s.t(b, x) + h.ms(2.4), pan=(-0.4, 0.4, 0.0)[k])
            s.note("nyunga", s.t(b, x), cyc[k], 0.16, v)
    s.cue(s.t(4, 0), "MBIRA", "bar 5: the nyunga-nyunga 3-note cycle (a cross-rhythm against the 4/4)", 2)

    # ------------------------------------------------------------------ bass (bounce, a darker filter)
    for b, c in enumerate(PLAN):
        h = Human(b * 13 + 4)
        for x, m, ln, v, pop in bass_bar(c):
            if cut(b, x) or (b == STOP_BAR and x == 8):
                continue
            t = s.t(b, x) + h.ms(1.0)
            d = s.dur(b, x, ln) * 0.88
            vv = v * h.v(0.95, 1.03)
            s.add("bass", GW.bounce(m, d, vv, pop=bool(pop), lp=LP), t)
            s.note("bass", t, m, d, vv)
    # the hit on B (bar 8, beat 3): bass, balafon, marimba, kick together
    th = s.t(STOP_BAR, 8)
    s.add("bass", GW.bounce(35, 0.32, 1.0, lp=LP), th)
    s.add("bass", GW.bounce(47, 0.2, 0.55, pop=True, lp=LP), th + 0.003)
    s.note("bass", th, 35, 0.32, 1.0)
    s.add("balafon", Z.balafon(71, 0.3, 1.0, seed=880), th, pan=-0.06)
    s.add("balafon", Z.balafon(75, 0.3, 0.8, seed=881), th + 0.006, pan=-0.06)
    s.add("marimba", Z.marimba(59, 0.4, 0.8, seed=882, bright=-0.4), th + 0.003, pan=0.15)
    s.note("balafon", th, 71, 0.3, 1.0)

    # ------------------------------------------------------------------ payoff and final hit
    s.add("crash", I.S.hit("crash_short", 3, 0.5), s.t(8, 0))
    s.cue(s.t(8, 0), "PAYOFF", "bar 9: the hook returns on the downbeat with the low marimba", 3)
    tf = s.t(NBARS, 0)
    s.final_t = tf
    s.add("kick", Z.kick_l(1.0, idx=999, frame=0.4, **KW), tf)
    s.kicks.append(tf)
    s.add("bass", GW.bounce(40, 0.65, 1.0, lp=LP), tf)
    s.add("bass", GW.bounce(52, 0.3, 0.5, pop=True, lp=LP), tf + 0.004)
    s.note("bass", tf, 40, 0.65, 1.0)
    for j, m in enumerate((71, 76, 79)):
        s.add("balafon", Z.balafon(m, 0.6, 0.95 - 0.06 * j, seed=990 + j), tf + 0.012 * j, pan=-0.06)
    s.add("marimba", Z.marimba(52, 0.7, 0.85, seed=993, bright=-0.4), tf + 0.003, pan=0.15)
    s.add("marimba", Z.marimba(64, 0.7, 0.7, seed=994, bright=-0.4), tf + 0.01, pan=0.15)
    s.note("balafon", tf, 79, 0.6, 0.95)
    s.add("pestle", Z.pestle(1.0, idx=995), tf + 0.003, pan=-0.12)
    claps(s, tf + 0.003, 0.95, 990)
    s.add("crash", I.S.hit("crash_short", 4, 0.55), tf)
    fin = Z.flute(76, 0.62, 0.95, art="tongue", scoop=0.4, vib=22, fall=0.9, fall_t=0.28, seed=999)
    s.add("flute", fin, tf + 0.005, pan=0.12)
    s.note("flute", tf, 76, 0.62, 0.95)
    s.cue(tf, "FINAL", "final hit on E minor; the flute's E5 sags at the end", 3)
    for b in range(NBARS):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-6.0, hp=36, eq=((58, 1.0, 1.5), (380, 1.2, -2.5))),
    "bass": dict(g=-5.0, sc=3.0, rel=0.07, eq=((650, 1.2, 1.5), (230, 1.0, -1.0))),
    "balafon": dict(g=-3.5, room=-16, plate=-20, hp=180, degrit=(10, 1800), eq=((2600, 1.0, 1.0),)),
    "marimba": dict(g=-9.0, room=-16, hp=110),
    "flute": dict(g=1.5, plate=-14, dly=-22, hp=300, eq=((3600, 1.0, -1.0),)),
    "nyunga": dict(g=-12.5, room=-15, dly=-24, hp=250, degrit=(8, 2000)),
    "clap": dict(g=-6.5, room=-15, plate=-18, hp=200, eq=((3200, 1.0, 1.5),)),
    "pestle": dict(g=-8.0, room=-15, hp=45),
    "talk": dict(g=-8.0, room=-14, hp=90, lp=6500),
    "shaker": dict(g=-10.0, hp=3200, lp=11000),
    "lshaker": dict(g=-13.0, hp=2000, lp=11000),
    "conga": dict(g=-11.0, room=-16, hp=80),
    "bongo": dict(g=-12.0, room=-16, hp=200),
    "clave": dict(g=-16.0, room=-16, hp=700),
    "crash": dict(g=-21.0, hall=-18, lp=10500),
    "vox_hey": dict(g=-2.5, plate=-13, hp=110),
}
DELAY = 0.75 * 60 / BPM
FADE_OUT = 0.22
