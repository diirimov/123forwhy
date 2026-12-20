"""HOOK C - THE UNEXPECTED HIT.  130 BPM, D minor (harmonic minor / Hijaz colour), straight-ish 16ths (0.52).

Identity: a BALKAN BRASS BAND playing over a BRAZILIAN BAILE-FUNK groove. No four-on-the-floor: the kick and
an 808 sub play the tamborzao-style 3-3-4-3-3 figure (steps 0 3 6 10 13), real claps on 2 and 4, congas, bongos,
darbuka and agogo in between. Every horn is a real recording (VSCO-2 CE, CC0): two trumpets in thirds, two
trombones, tuba, clarinet.

The hook is a CALL and an ECHO:
        steps    0~~   3~~   6~~   8   9   10~~  12  13  14~~
  call  tpt 1    A4    Bb4   A4    C#5 D5  E5    D5  C#5 D5      (Dm)   the neighbour Bb on the tresillo, then
        tpt 2    F4    G4    F4    A4  Bb4 A4    Bb4 A4  A4             a quick turn around D with the C#
  echo  trombones the same figure a fifth lower in G harmonic minor:  D Eb D F# G A G F# G   (Gm)
  call' tpt 1    A4 Bb4 A4 C#5 D5 E5 F5 G5~ F5 E5  over A7 (the b9 and b13 of the dominant: Hijaz)
        tpt 2    E4 G4  E4 A4  Bb4 C#5 D5 E5 D5 C#5

FORM: ACCELERATING EXCHANGES. The sections of the band trade the hook in ever shorter turns until they all play
it together. No stop, no drop: the excitement is the conversation speeding up.
bars (1-based)
  1-4   ONE BAR EACH    call (trumpets) / echo (trombones) / call' (trumpets) / bar 4 a micro-exchange: the band
                        HITS Dm, trombones answer with two tresillo stabs, trumpets with two more, the tuba walks
                        up A Bb B C# into bar 5. Kick-808 tamborzao, claps, congas, shaker from sample 0.
  5-6   HALF A BAR EACH bar 5 (Dm): trumpets play the call's first half (A Bb A), the trombones answer with its
                        turn an octave down (C# D E D C# D). Bar 6 (Gm): trombones play the echo's first half
                        (D Eb D), trumpets + clarinet answer with its turn an octave up (F# G A G F# G).
                        The agogo enters; the tuba starts arpeggiating (root, third, fifth).
  7-8   A BEAT EACH     bar 7 (A7): beat 1 trumpets (A Bb), beat 2 trombones (A), beat 3 clarinet (C# D E F),
                        beat 4 EVERYONE (G F E). Bar 8: the whole band hits the tresillo (0 3 6), then the
                        clarinet runs up A Bb C# D E F G G# over the groove into bar 9.
  9-10  TUTTI           all at once: trumpets in thirds, clarinet an octave up, trombones doubling trumpet 2 an
                        octave down; bar 10 climbs on A7.
  11    FINAL HIT       D MAJOR (the Picardy third F# on top: a surprise sunrise).
"""
import numpy as np
import instruments as I
import gw_inst as GW
import kz_inst as K
from parts import Human
from kz_song import Song

BPM = 130
NBARS = 10
PLAN = ["Dm", "Gm", "A7", "Dm", "Dm", "Gm", "A7", "Dm", "Dm", "A7"]
# the call (step, len16, midi) - trumpet 1, and its harmony (trumpet 2) - written out, no automatic thirds
CALL = [(0, 2, 69), (3, 2, 70), (6, 2, 69), (8, 1, 73), (9, 1, 74), (10, 2, 76), (12, 1, 74), (13, 1, 73),
        (14, 2, 74)]
CALL_2 = [(0, 2, 65), (3, 2, 67), (6, 2, 65), (8, 1, 69), (9, 1, 70), (10, 2, 69), (12, 1, 70), (13, 1, 69),
          (14, 2, 69)]
CALL3 = [(0, 2, 69), (3, 2, 70), (6, 2, 69), (8, 1, 73), (9, 1, 74), (10, 1, 76), (11, 1, 77), (12, 2, 79),
         (14, 1, 77), (15, 1, 76)]
CALL3_2 = [(0, 2, 64), (3, 2, 67), (6, 2, 64), (8, 1, 69), (9, 1, 70), (10, 1, 73), (11, 1, 74), (12, 2, 76),
           (14, 1, 74), (15, 1, 73)]
ECHO = [(x, ln, m - 7) for x, ln, m in CALL]           # a fifth lower (G harmonic minor: D Eb D F# G A G F# G)
ECHO_2 = [(x, ln, m - 7) for x, ln, m in CALL_2]
CALL_VEL = (0.95, 0.85, 0.9, 0.8, 0.82, 0.95, 0.8, 0.78, 0.9, 0.86)
KW = dict(tune=55.0, start=260.0, p_tau=0.012, hold=0.012, decay=0.07, click=0.3, knock=0.32, knock_hz=1800.0,
          drive=2.2, length=0.3)
KICK_STEPS = (0, 3, 6, 10, 13)
KICK_VEL = (1.0, 0.86, 0.92, 0.96, 0.86)
# the tuba (and the 808 an octave under it): (step, len16, midi, vel) per bar
APPR = {(0, "Gm"): 42, (1, "A7"): 46, (2, "Dm"): 49, (4, "Gm"): 42, (5, "A7"): 46, (6, "Dm"): 49, (7, "Dm"): 49,
        (8, "A7"): 40, (9, "D"): 49}                    # F#2, Bb2, C#3, E2: the note on step 13 into the next bar


def tuba_line(b, c):
    nxt = PLAN[b + 1] if b + 1 < NBARS else "D"
    ap = APPR.get((b, nxt))
    if b == 3:                                         # bar 4: the hit, then the walk-up A Bb B C# into bar 5
        return [(0, 3, 50, 1.0), (12, 1, 45, 0.86), (13, 1, 46, 0.88), (14, 1, 47, 0.9), (15, 1, 49, 0.94)]
    if b == 7:                                         # bar 8: the band's tresillo hits, then the groove again
        return [(0, 2, 50, 1.0), (3, 2, 50, 0.92), (6, 2, 45, 0.95), (10, 3, 50, 0.92), (13, 1.5, ap, 0.86)]
    root, third, fifth = {"Dm": (50, 53, 45), "Gm": (43, 46, 50), "A7": (45, 49, 52)}[c]
    if b in (4, 5, 6):                                 # the exchanges: the tuba arpeggiates root / third / fifth
        return [(0, 3, root, 1.0), (3, 3, third, 0.86), (6, 3, fifth, 0.92), (10, 3, root, 0.95), (13, 1.5, ap, 0.86)]
    # the fifth on step 6 lasts 3 16ths, so it is gone before the Bb on step 9 (no minor 9th over A2)
    return [(0, 3, root, 1.0), (3, 3, root, 0.86), (6, 3, fifth, 0.92), (10, 3, root, 0.95), (13, 1.5, ap, 0.86)]


def build():
    s = Song("KONZO_C_THE_UNEXPECTED_HIT", "THE UNEXPECTED HIT", BPM, length=NBARS * 4 * 60 / BPM + 0.95,
             swing=0.52, key="D minor (Dm Gm A7; harmonic minor, Hijaz on A7; Picardy D major final)")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, c)
    s.chord(NBARS, 0, "D")
    s.section(0, "hook", "one bar each: trumpet call / trombone echo / call' / bar 4 hit + stabs + tuba walk")
    s.section(4, "halves", "half a bar each: trumpets <-> trombones, trombones <-> trumpets + clarinet; agogo")
    s.section(6, "beats", "a beat each: trumpets, trombones, clarinet, everyone; bar 8 tresillo hits + clarinet run")
    s.section(8, "tutti", "the whole band at once; bar 10 climbs on A7")
    s.section(NBARS, "final_hit", "D major (Picardy) final hit")
    hum = Human(11)

    # ------------------------------------------------------------------ groove: kick + 808 + claps + percussion
    for b, c in enumerate(PLAN):
        h = Human(b * 37 + 1)
        for x, v in zip(KICK_STEPS, KICK_VEL):
            if b == 3 and x == 13:                      # leave the tuba walk-up alone
                continue
            t = s.t(b, x)
            s.add("kick", I.kick(v, **KW), t)
            s.kicks.append(t)
        for x in (4, 12):
            t = s.t(b, x) + h.ms(0.6)
            v = (0.9 if b < 4 else 1.0) * h.v(0.94, 1.0)
            s.add("clap", I.clap(v, idx=b * 2 + x, tail=0.08, tone=1300, synth=0.35, real=1.0), t)
            for k, (off, pan) in enumerate(((0.006, -0.35), (0.013, 0.35), (0.019, 0.0))):
                s.add("palmas", I.S.hit("clap_solo", b * 7 + x + k * 13, 0.7 * v * h.v(0.9, 1.05)), t + off, pan=pan)
        if b >= 4:                                      # a 16th clap pickup into the next bar
            s.add("palmas", I.S.hit("clap_solo", 200 + b, 0.45), s.t(b, 15) + h.ms(1.0), pan=0.2)
        # congas / bongos / darbuka between the kicks
        pat = [(2, "conga_m", 0.5), (7, "conga", 0.62), (9, "quinto", 0.45), (11, "conga", 0.66),
               (14, "tumba", 0.7), (15, "tumba", 0.48)]
        for x, nm, v in pat:
            s.add("conga", GW.perc(nm, v * h.v(0.9, 1.05), idx=b * 16 + x, length=0.4), s.t(b, x) + h.ms(2.0),
                  pan={"conga": -0.2, "conga_m": -0.2, "quinto": 0.3, "tumba": -0.4}[nm])
        for x in (1, 5, 8, 9, 13):
            nm, v = ("bongo_h", 0.5) if x in (8, 13) else ("bongo_hm", 0.34)
            s.add("bongo", GW.perc(nm, v * h.v(0.88, 1.06), idx=b * 5 + x, length=0.25), s.t(b, x) + h.ms(2.0),
                  pan=0.35)
        for x, nm, v in ((0, "darbuka_doum", 0.5), (6, "darbuka", 0.4), (9, "darbuka", 0.32), (11, "darbuka", 0.35),
                         (14, "darbuka", 0.3)):
            s.add("darbuka", GW.perc(nm, v * h.v(0.9, 1.05), idx=b * 5 + x, length=0.3), s.t(b, x) + h.ms(1.5),
                  pan=0.15)
        for x in range(16):                             # shaker 16ths
            v = (0.5, 0.25, 0.4, 0.3)[x % 4]
            s.add("shaker", I.shaker(v * h.v(0.9, 1.06), idx=b * 16 + x), s.t(b, x) + h.ms(2.0), pan=-0.3)
        if b >= 4:                                      # agogo (two-tone bell): low 0, high 5, high 8, low 13
            for x, nm, v in ((0, "agogo_lo", 0.5), (5, "agogo_hi", 0.42), (8, "agogo_hi", 0.46), (13, "agogo_lo", 0.45)):
                s.add("agogo", GW.perc(nm, v * h.v(0.9, 1.05), idx=b * 4 + x, length=0.35), s.t(b, x) + h.ms(1.5),
                      pan=0.3)
        # ---- tuba + 808
        for x, ln, m, v in tuba_line(b, c):
            t = s.t(b, x) + h.ms(3.0)                   # the tuba player sits a hair behind the 808
            d = s.dur(b, x, ln) * 0.82
            s.add("tuba", K.tuba(m, d, v, idx=b * 16 + x), t)
            s.note("tuba", t, m, d, v)
            t8 = s.t(b, x)
            s.add("808", K.sub808(m - 12, s.dur(b, x, ln) * 0.9, 0.9 * v, drop=5.0, drive=1.5), t8)
            s.note("808", t8, m - 12, s.dur(b, x, ln) * 0.9, 0.9 * v)

    # ------------------------------------------------------------------ brass
    def play(b, events, inst, vel_scale=1.0, lay=0.004, pan=0.0, track=None, octave=0, idx0=0, vels=None):
        """events (step, len16, midi) played by one section voice."""
        for k, (x, ln, m) in enumerate(events):
            t = s.t(b, x) + lay + hum.ms(2.5)
            d = s.dur(b, x, ln) * (0.62 if ln == 1 else 0.82)
            v = (vels[k] if vels else CALL_VEL[k % len(CALL_VEL)]) * vel_scale
            mm = m + 12 * octave
            ix = b * 31 + x + idx0
            if inst == "tpt":
                y = K.trumpet(mm, d, v, idx=ix)
            elif inst == "tbn":
                y = K.trombone(mm, d, v, idx=ix)
            else:
                y = K.clarinet_s(mm, d, v, idx=ix)
            s.add(track or inst, y, t, pan=pan)
            s.note(track or inst, t, mm, d, v)

    def trumpets(b, top, low, vel_scale=1.0):
        play(b, top, "tpt", vel_scale, pan=-0.1)
        play(b, low, "tpt", 0.9 * vel_scale, lay=0.011, pan=0.08, idx0=7)

    def stab(b, x, voices, vel, ln=1.5):
        """a short band chord: voices = [(inst, midi, pan)]"""
        tt = s.t(b, x) + 0.004
        d = s.dur(b, x, ln) * 0.62
        for k, (inst, m, p) in enumerate(voices):
            ix = 900 + b * 16 + x + k * 3
            y = {"tpt": K.trumpet, "tbn": K.trombone, "clar": K.clarinet_s}[inst](m, d, vel, idx=ix)
            s.add(inst, y, tt + hum.ms(2.0), pan=p)
            s.note(inst, tt, m, d, vel)

    first, turn = slice(0, 3), slice(3, None)
    # bars 1-3: one bar each
    trumpets(0, CALL, CALL_2)
    play(1, ECHO, "tbn", 0.95, lay=0.006, pan=0.12)
    play(1, ECHO, "tbn", 0.85, lay=0.012, pan=-0.12, octave=-1, idx0=3)
    trumpets(2, CALL3, CALL3_2)
    # bar 4: the micro-exchange - band hit, trombone stabs, trumpet stabs, tuba walk
    HIT = [("tpt", 74, -0.1), ("tpt", 69, 0.08), ("tbn", 62, 0.15), ("tbn", 53, -0.15)]
    stab(3, 0, HIT, 1.0, ln=2)
    for x in (3, 6):
        stab(3, x, [("tbn", 62, 0.15), ("tbn", 57, -0.15)], 0.88)
    for x in (8, 10):
        stab(3, x, [("tpt", 74, -0.1), ("tpt", 69, 0.08)], 0.85, ln=1)
    s.cue(s.t(3, 0), "HIT", "bar 4: band hit, trombone stabs (3, 6), trumpet stabs (8, 10), tuba walk-up", 3)
    # bars 5-6: half a bar each
    trumpets(4, CALL[first], CALL_2[first])
    play(4, CALL[turn], "tbn", 0.95, lay=0.006, pan=0.12, octave=-1, vels=CALL_VEL[3:])
    play(4, CALL_2[turn], "tbn", 0.85, lay=0.012, pan=-0.12, octave=-1, idx0=3, vels=CALL_VEL[3:])
    play(5, ECHO[first], "tbn", 0.95, lay=0.006, pan=0.12)
    play(5, ECHO[first], "tbn", 0.85, lay=0.012, pan=-0.12, octave=-1, idx0=3)
    trumpets(5, [(x, ln, m + 12) for x, ln, m in ECHO[turn]], [(x, ln, m + 12) for x, ln, m in ECHO_2[turn]])
    play(5, [(x, ln, m + 12) for x, ln, m in ECHO[turn]], "clar", 0.8, pan=0.25, vels=CALL_VEL[3:])
    s.cue(s.t(4, 0), "HALVES", "bar 5: trumpets A Bb A, trombones answer C# D E D C# D (half a bar each)", 3)
    s.cue(s.t(5, 8), "HALVES2", "bar 6: trombones D Eb D, trumpets + clarinet answer F# G A G F# G", 2)
    # bar 7: a beat each (A7) - trumpets, trombones, clarinet, everyone
    play(6, CALL3[0:2], "tpt", 1.0, pan=-0.1)
    play(6, CALL3_2[0:2], "tpt", 0.9, lay=0.011, pan=0.08, idx0=7)
    play(6, [(6, 2, 57)], "tbn", 0.95, lay=0.006, pan=0.12, vels=(0.95,))            # A3
    play(6, [(6, 2, 52)], "tbn", 0.85, lay=0.012, pan=-0.12, idx0=3, vels=(0.9,))      # E3
    play(6, CALL3[3:7], "clar", 0.9, pan=0.25, vels=CALL_VEL[3:7])
    trumpets(6, CALL3[7:], CALL3_2[7:], 1.05)
    play(6, CALL3[7:], "clar", 0.9, pan=0.25, octave=1, vels=CALL_VEL[7:])
    play(6, CALL3_2[7:], "tbn", 0.95, lay=0.006, pan=0.12, octave=-1, vels=CALL_VEL[7:])
    s.cue(s.t(6, 0), "BEATS", "bar 7: a beat each - trumpets, trombones, clarinet, then everyone on beat 4", 3)
    # bar 8: the whole band on the tresillo, then the clarinet run over the groove
    TUTTI_HIT = HIT + [("clar", 81, 0.25)]
    for x, v in ((0, 1.0), (3, 0.9), (6, 0.95)):
        stab(7, x, TUTTI_HIT, v, ln=2)
    for k, m in enumerate((69, 70, 73, 74, 76, 77, 79, 80)):     # A4 Bb4 C#5 D5 E5 F5 G5 G#5 -> A5 on bar 9
        tt = s.t(7, 8 + k) + hum.ms(1.0)
        d = s.dur(7, 8 + k, 1) * 0.8
        v = 0.7 + 0.035 * k
        s.add("clar", K.clarinet_s(m, d, v, idx=980 + k), tt, pan=0.0)
        s.note("clar", tt, m, d, v)
    s.cue(s.t(7, 0), "TRESILLO", "bar 8: the whole band hits the tresillo 0-3-6", 3)
    s.cue(s.t(7, 8), "RUN", "bar 8 beats 3-4: the clarinet runs A Bb C# D E F G G# into the tutti", 2)
    # bars 9-10: tutti
    for b, (top, low) in ((8, (CALL, CALL_2)), (9, (CALL3, CALL3_2))):
        trumpets(b, top, low, 1.05)
        play(b, top, "clar", 0.9, pan=0.25, octave=1)
        play(b, low, "tbn", 0.95, lay=0.006, pan=0.12, octave=-1)
    s.cue(0.0, "HOOK", "trumpet call A4 Bb4 A4 C#5 D5 E5 D5 C#5 D5 on the tresillo, from sample 0", 3)
    s.cue(s.t(1, 0), "ECHO", "bar 2: the trombones echo the call a fifth lower", 2)
    s.cue(s.t(2, 10), "CLIMB", "bar 3: the call climbs to G5 over A7 (Hijaz)", 2)

    # ------------------------------------------------------------------ crashes, the tutti, the final hit
    s.add("crash", I.crash(0.4, idx=2), 0.0)
    s.add("crash", I.crash(0.5, idx=4), s.t(4, 0))
    s.add("crash", I.crash(0.45, idx=5), s.t(6, 0))
    s.add("crash", I.crash(0.8, idx=6), s.t(8, 0))
    s.add("impact", I.sub_boom(0.5, f0=95, f1=47), s.t(8, 0))
    s.cue(s.t(8, 0), "TUTTI", "bar 9: the whole band at once", 3)
    tf = s.t(NBARS, 0)
    s.final_t = tf
    s.add("kick", I.kick(1.0, **KW), tf)
    s.kicks.append(tf)
    s.add("impact", I.sub_boom(0.6, f0=95, f1=47), tf)
    s.add("crash", I.crash(0.85, idx=8), tf)
    s.add("clap", I.clap(1.0, idx=990, tail=0.12, tone=1300, synth=0.35, real=1.0), tf + 0.002)
    for k, (off, pan) in enumerate(((0.006, -0.35), (0.013, 0.35), (0.019, 0.0))):
        s.add("palmas", I.S.hit("clap_solo", 300 + k, 0.8), tf + off, pan=pan)
    d = 0.85
    for m, inst, p in ((78, "tpt", -0.1), (74, "tpt", 0.08), (81, "clar", 0.25), (57, "tbn", 0.15),
                       (50, "tbn", -0.15)):
        if inst == "tpt":
            y = K.trumpet(m, d, 1.0, idx=990 + m, long=True)
        elif inst == "clar":
            y = K.clarinet_s(m, d, 0.95, idx=990, long=True)
        else:
            y = K.trombone(m, d, 1.0, idx=990 + m)
        s.add(inst, y, tf + 0.004 + hum.ms(2.0), pan=p)
        s.note(inst, tf, m, d, 1.0)
    s.add("tuba", K.tuba(38, 0.8, 1.0, idx=991), tf + 0.003)
    s.note("tuba", tf, 38, 0.8, 1.0)
    s.add("808", K.sub808(38, 0.75, 0.9, drop=5.0, drive=1.5), tf)
    s.add("conga", GW.perc("tumba", 0.8, idx=5, length=0.6), tf + 0.004, pan=-0.4)
    s.cue(tf, "FINAL", "final hit: D MAJOR (Picardy F# on top)", 3)
    for b in range(NBARS):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-0.5, hp=45, eq=((120, 1.0, 1.0), (2500, 1.0, 2.0))),
    "808": dict(g=-5.0, hp=32, eq=((300, 1.0, -2.0),)),
    "tuba": dict(g=-8.5, room=-16, hp=55, eq=((180, 1.0, 1.0), (900, 1.0, 1.5))),
    "tpt": dict(g=-15.0, room=-13, plate=-18, hp=180, lp=10000, eq=((1400, 1.0, 1.0), (4500, 1.0, -1.5))),
    "tbn": dict(g=-15.0, room=-13, plate=-19, hp=90, lp=9000, eq=((300, 1.0, -1.0), (1200, 1.0, 1.5), (3800, 1.0, -2.0))),
    "clar": dict(g=-17.5, room=-13, plate=-17, hp=200, eq=((2500, 1.0, 1.0),)),
    "clap": dict(g=-8.0, room=-15, plate=-18, eq=((2200, 1.0, 1.5),)),
    "palmas": dict(g=-11.0, room=-14, hp=450),
    "conga": dict(g=-10.0, room=-15, hp=100, eq=((230, 1.0, -2.0), (2500, 1.0, 1.0))),
    "bongo": dict(g=-14.0, room=-15, hp=250),
    "darbuka": dict(g=-14.0, room=-16, hp=150),
    "agogo": dict(g=-17.0, room=-16, hp=500, lp=10000),
    "shaker": dict(g=-14.0, hp=3000, lp=11000),
    "crash": dict(g=-17.0, hall=-18, lp=11000),
    "impact": dict(g=-10.0),
}
DELAY = 0.75 * 60 / BPM
FADE_OUT = 0.2
