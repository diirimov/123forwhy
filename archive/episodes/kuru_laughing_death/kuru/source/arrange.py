"""
KURU -- THE LAUGHING DEATH: the 38-bar arrangement.

 bars  time        section
 0-1   0.00- 3.43  INTRO      hook alone over a filtered pulse (room for the opening narration)
 2-9   3.43-17.14  GROOVE     explosion, full hook x2, bass bounce, fills every 2 bars
 10-15 17.14-27.43 VARIATION  B theme (tresillo), kalimba ostinato, bongos/claves, hemiola build
 16-23 27.43-41.14 DARK       hook an octave down, Eb (Phrygian) colour, rolling bass, kalimba answers
 24-31 41.14-54.86 PEAK       strongest hook: all layers, stop-time, the F# twist
 32-37 54.86-65.14 FINALE     bass in unison with the hook, stop-time hits, final cadence
 38    65.14-      END        last D hit + one small "last laugh" + ring-out
"""
import numpy as np
import song as G
from song import (at, ts, BAR, CALL, RESP, CALL2, ANS, TWIST, FINAL_ANS, HOOK4, HOOK4_TWIST, CHORDS_A, CHORDS_TW,
                  B_THEME, CHORDS_B, C_LEAD, CHORDS_C1, CHORDS_C2, C2_HEADS, C2_GIGGLES, CH)


def lowpassed_groove(bar, amount):
    """intro pulse: kick + shaker + soft hats, quiet"""
    G.kick_bar(bar, vel=0.55 * amount)
    G.shaker(bar, vel=0.45 * amount, steps=range(2, 16, 2))


def full_drums(bar, level=1.0, conga="A", bongo=False, clave=None, clap=True, hat=True, stop_from=16, frame=False,
               cabasa=False):
    kicks = tuple(s for s in (0, 4, 8, 12) if s < stop_from)
    G.kick_bar(bar, kicks, 1.0 * level, frame=frame)
    if clap:
        G.clap_bar(bar, tuple(s for s in (4, 12) if s < stop_from), 0.95 * level)
    if hat:
        G.hats(bar, tuple(s for s in (2, 6, 10, 14) if s < stop_from), 0.55 * level)
    G.shaker(bar, 0.7 * level, steps=range(min(16, stop_from)))
    if conga:
        G.perc(bar, G.CONGA_A if conga == "A" else G.CONGA_B, "conga", "conga", level, until=stop_from)
    if bongo:
        G.perc(bar, G.BONGO, "bongo", "bongo", level * 0.9, until=stop_from)
    if clave is not None:
        G.claves(bar, clave, 0.8 * level)
    if cabasa:
        for s in (2, 6, 10, 14):
            if s < stop_from:
                G.add("cabasa", G.I.play_kit("cabasa", "hit", 0.6 * level), ts(at(bar, s)))


def build():
    G.reset()
    G.KICKS.clear()
    G.CLAPS.clear()
    ev = G.ev

    # ------------------------------------------------------------------ INTRO (0-1)
    G.section(0, "intro_hook", "hook alone on balafon over a soft pulse; space for narration")
    G.lead(0, CALL, 0.88, layers=("bal", "wood"))
    G.lead(1, RESP, 0.86, layers=("bal", "wood"))
    G.slit(0, 0, "lo", 0.7)
    ev(0.0, "hook", "first hook note (D5) - title card", 3)
    ev(ts(at(0, 6)), "accent", "hook leap to A5", 2)
    ev(ts(at(0, 8)), "giggle", "giggle run G#-A-G-F", 2)
    lowpassed_groove(0, 0.55)
    lowpassed_groove(1, 0.8)
    G.sub_note(0, 38, 4, 0.35)
    G.sub_note(1, 34, 3, 0.35)
    G.bassline(1, [(12, 1, 41, 0.9, 0), (13, 1, 43, 0.85, 0), (14, 1, 44, 0.9, 0), (15, 1, 45, 0.95, 1)])
    ev(ts(at(1, 12)), "bass_fill", "bass answers: F-G-G#-A climb", 2)
    G.conga_roll(1, 8, 16, 0.25, 0.8)
    G.swell_into(2, "Dm")
    ev(ts(at(1, 8)), "build", "conga roll + reverse swell into the drop", 1)

    # ------------------------------------------------------------------ GROOVE (2-9)
    G.section(2, "groove", "explosive groove: full hook x2 with bouncing bass")
    G.impact(2, 1.0, "GROOVE DROP")
    for k in range(8):
        bar = 2 + k
        hook = HOOK4[k % 4]
        chord = CHORDS_A[k % 4]
        second = k >= 4
        layers = ("bal", "wood", "plk") + (("mar",) if second else ())
        G.lead(bar, hook, 0.95, layers=layers, flam=(k % 4 == 0))
        root = CH[chord][0]
        stop = 16
        if k == 5:                       # bar 7: everything stops on beat 4, the bass answers alone
            stop = 12
        end = {0: "std", 1: "fillA", 2: "std", 3: "walkA"}[k % 4]
        G.bassline(bar, G.bb(root, end))
        full_drums(bar, 1.0, conga="A" if not second else "B", clave=(k % 2) if second else None, stop_from=stop,
                   frame=(k % 4 == 0))
        if k % 4 == 0:
            G.slit(bar, 0, "lo", 0.8)
    ev(ts(at(3, 12)), "bass_fill", "bass climbs F-G-G#-A", 1)
    ev(ts(at(4, 6)), "accent", "hook peak C6", 2)
    G.tom_fill(5, (12, 13, 14, 15))
    ev(ts(at(5, 12)), "fill", "tom fill into hook repeat", 2)
    G.wood_ticks(6, (14, 15), 0.6)
    ev(ts(at(6, 0)), "layer", "marimba octave + claves join", 1)
    ev(ts(at(7, 12)), "stop", "drums stop on beat 4: bass + hook answer alone", 3)
    G.add("slit", G.I.play_kit("slit", "hi", 0.75), ts(at(7, 12)))
    G.conga_roll(9, 12, 16, 0.4, 0.85)
    G.clap_roll(9, 13, 0.6)
    G.swell_into(10, "Gm")
    ev(ts(at(9, 12)), "fill", "conga + clap roll into B section", 2)

    # ------------------------------------------------------------------ VARIATION (10-15)
    G.section(10, "variation", "B theme (3+3+3+3+2+2), kalimba ostinato, bongos and claves")
    G.impact(10, 0.7, "B THEME")
    for k in range(4):
        bar = 10 + k
        chord = CHORDS_B[k]
        G.lead(bar, B_THEME[k], 0.93, layers=("bal", "wood", "plk"))
        G.kal_ostinato(bar, chord, 0.5)
        root = CH[chord][0]
        G.bassline(bar, G.bb(root, "fifth" if k < 3 else "walkA"))
        full_drums(bar, 0.97, conga="B", bongo=True, clave=k % 2, cabasa=True)
        ev(ts(at(bar, 0)), "accent", f"B theme bar {k + 1} ({chord})", 2 if k == 0 else 1)
    G.wood_ticks(11, (13, 14, 15), 0.55)
    ev(ts(at(11, 13)), "fill", "woodblock triplet tick", 1)
    G.tom_fill(13, (13, 14, 15), (2, 0, -2), 0.7)
    # hemiola build (14-15)
    G.section(14, "build", "the hook head repeated every 6 steps (3 against 4), climbing")
    hb = G.hemiola_build()
    G.lead(14, [x for x in hb if x[0] < 16], 0.95, layers=("bal", "wood", "plk"))
    G.lead(15, [(s - 16, l, m) for s, l, m in hb if s >= 16], 1.0, layers=("bal", "wood", "plk", "mar"))
    for k, s in enumerate(range(0, 30, 6)):
        ev(ts(at(14) + s), "hemiola", f"hemiola hit {k + 1}/5", 2)
    G.bassline(14, [(s, 1, r, 0.95, 0) for s, r in ((0, 38), (3, 41), (6, 40), (9, 43), (12, 41))] +
               [(s + 1, 1, r + 12, 0.6, 1) for s, r in ((3, 41), (9, 43))])
    G.bassline(15, [(2, 1, 43, 0.9, 0), (5, 1, 46, 0.9, 0), (8, 1, 45, 0.95, 0), (11, 1, 45, 0.9, 1),
                    (14, 1, 45, 0.9, 0), (15, 1, 44, 0.9, 1)])
    full_drums(14, 0.95, conga="B", bongo=True, clave=0)
    full_drums(15, 1.0, conga=None, bongo=False, clap=False, stop_from=14)
    G.clap_bar(15, (0, 2, 4, 6, 8, 9, 10, 11, 12, 13), 0.75)
    G.riser(14, 2, 0.55)
    G.conga_roll(15, 0, 14, 0.3, 0.9)
    ev(ts(at(15, 14)), "stop", "two-step gap: giggle pickup alone", 3)

    # ------------------------------------------------------------------ DARK (16-23)
    G.section(16, "dark", "hook an octave down, Eb Phrygian colour, rolling bass, kalimba answers")
    G.impact(16, 0.85, "DARK SECTION")
    for k in range(8):
        bar = 16 + k
        chord = (CHORDS_C1 if k < 4 else CHORDS_C2)[k % 4]
        root = CH[chord][0]
        if k < 4:
            G.lead(bar, C_LEAD[k], 0.95, layers=("balsoft", "wood", "mar"))
        else:
            G.lead(bar, C2_HEADS[k % 4], 0.95, layers=("balsoft", "wood", "mar"))
            G.lead(bar, C2_GIGGLES[k % 4], 0.85, layers=("kal", "spark"))
            ev(ts(at(bar, 8)), "giggle", "kalimba answers the low hook (echo laugh)", 2)
        G.bassline(bar, G.rolling(root, 0.95))
        G.sub_note(bar, root, 4, 0.32)
        G.kick_bar(bar, vel=0.95)
        G.hats(bar, (2, 6, 10, 14), 0.45)
        G.shaker(bar, 0.6)
        G.slit(bar, 4, "lo", 0.65)
        G.slit(bar, 12, "lo", 0.65, pitch=-2)
        G.slit(bar, 10 if k % 2 else 14, "hi", 0.5, pitch=(k % 4) * 1.0)
        G.perc(bar, [(3, "q_mute", 0.45), (7, "tumba_m", 0.5), (11, "q_mute", 0.4), (14, "tumba", 0.55)],
               "conga", "conga", 1.0)
        if k >= 4:
            G.kora_arp(bar, chord, 0.6)
            G.clap_bar(bar, (12,), 0.55)
        if k == 2 or k == 6:
            G.perc(bar, [(13, "lo_m", 0.5), (14, "hi", 0.55), (15, "lo", 0.6)], "bongo", "bongo")
    ev(ts(at(17, 0)), "harmony", "Eb chord: the darkest colour (Phrygian b2)", 2)
    ev(ts(at(20, 0)), "layer", "kora arpeggio + kalimba answers enter", 2)
    ev(ts(at(21, 0)), "harmony", "Eb again", 1)
    G.tom_fill(19, (14, 15), (0, -2), 0.6)
    # build into the peak
    G.riser(22, 2, 0.6)
    G.conga_roll(23, 0, 12, 0.3, 0.95)
    G.clap_roll(23, 8, 0.65)
    ev(ts(at(22, 0)), "build", "riser + conga roll into the PEAK", 2)

    # ------------------------------------------------------------------ PEAK (24-31)
    G.section(24, "peak", "strongest hook: all layers, stop-time, F# twist")
    G.impact(24, 1.1, "PEAK DROP")
    for k in range(8):
        bar = 24 + k
        hook = (HOOK4 if k < 4 else HOOK4_TWIST)[k % 4]
        chord = (CHORDS_A if k < 4 else CHORDS_TW)[k % 4]
        root = CH[chord][0]
        G.lead(bar, hook, 1.0, layers=("bal", "wood", "plk", "mar", "spark"), flam=True)
        stop = 12 if k == 3 else 16
        end = {0: "std", 1: "fillA", 2: "std", 3: "walkA"}[k % 4]
        if k == 3:   # stop-time: bass doubles the hook tail in unison (F E C#)
            G.bassline(bar, G.bb(root, "none")[:6] + [(12, 1, 41, 1.0, 0), (13, 1, 40, 0.95, 0), (14, 2, 37, 1.0, 0)])
        else:
            G.bassline(bar, G.bb(root, end))
        G.kal_ostinato(bar, chord, 0.42)
        G.stabs(bar, chord, vel=0.75)
        full_drums(bar, 1.05, conga="B", bongo=True, clave=k % 2, cabasa=True, stop_from=stop, frame=(k % 2 == 0))
        if k % 2 == 0:
            G.slit(bar, 0, "lo", 0.85)
        if k == 6:
            ev(ts(at(bar, 3)), "twist", "F# TWIST: the hook turns major (too happy)", 3)
            G.perc(bar, [(0, "hit", 0.8), (3, "hit", 0.8), (6, "hit", 0.85)], "tom", "tom")
    ev(ts(at(25, 12)), "bass_fill", "bass climb", 1)
    G.tom_fill(25, (14, 15), (1, -1), 0.7)
    ev(ts(at(27, 12)), "stop", "STOP: lead + bass alone in unison F-E-C#", 3)
    G.impact(28, 0.9, "PEAK second half")
    G.wood_ticks(29, (12, 13, 14, 15), 0.6)
    ev(ts(at(29, 12)), "fill", "woodblock 16ths", 1)
    G.tom_fill(31, (12, 13, 14, 15), (3, 1, -1, -3), 0.9)
    G.clap_roll(31, 12, 0.6)
    G.swell_into(32, "Dm")
    ev(ts(at(31, 12)), "fill", "tom + clap fill into the finale", 2)

    # ------------------------------------------------------------------ FINALE (32-37)
    G.section(32, "finale", "bass doubles the hook head, stop-time hits, final cadence")
    G.impact(32, 1.05, "FINALE")
    fin = [(CALL, "Dm"), (RESP, "Bb"), (TWIST, "D7"), (ANS, "A7")]
    for k, (hook, chord) in enumerate(fin):
        bar = 32 + k
        G.lead(bar, hook, 1.0, layers=("bal", "wood", "plk", "mar", "spark"), flam=True)
        tail = {0: "std", 1: "fillA", 2: "std", 3: "walkA"}[k]
        G.bassline(bar, G.head_bass(chord, tail))
        G.kal_ostinato(bar, chord, 0.45)
        G.stabs(bar, chord, vel=0.8)
        full_drums(bar, 1.05, conga="B", bongo=True, clave=k % 2, cabasa=True, frame=True)
        G.perc(bar, [(0, "hit", 0.7), (3, "hit", 0.75), (5, "hit", 0.6)], "tom", "tom")
        ev(ts(at(bar, 0)), "unison", "bass + lead hit the hook head together", 2)
        if k == 2:
            ev(ts(at(bar, 3)), "twist", "F# twist (finale)", 2)
    G.conga_roll(35, 8, 16, 0.4, 0.9)

    # bar 36: stop-time on the hook head, giggle solo, drums slam back
    G.section(36, "stop_time", "tutti hits on the hook head rhythm, giggle solo, drums back")
    bar = 36
    head = [(0, 2, 74), (2, 1, 74), (3, 2, 77), (5, 1, 74), (6, 2, 81)]
    G.lead(bar, head, 1.0, layers=("bal", "wood", "plk", "mar", "spark"), flam=True)
    G.lead(bar, [(8, 1, 80), (9, 1, 81), (10, 1, 79), (11, 1, 77), (12, 2, 76), (14, 2, 73)], 1.0,
           layers=("bal", "wood", "plk", "spark"))
    for s, r in ((0, 38), (2, 38), (3, 41), (5, 38), (6, 45)):
        tt = ts(at(bar, s))
        G.add("kick", G.I.kick(1.0), tt)
        G.KICKS.append(tt)
        G.add("clap", G.I.clap(0.8), tt)
        G.bassline(bar, [(s, 1 if s != 0 else 2, r, 1.0, 0)])
        G.mar_chord(bar, "Dm", s, 0.6, 1.5)
        ev(tt, "stop_hit", f"tutti hit {s}", 3)
    G.shaker(bar, 0.6, steps=range(8, 16))
    G.tom_fill(bar, (12, 13, 14, 15), (3, 1, -1, -3), 0.95)
    G.bassline(bar, [(12, 1, 41, 0.9, 0), (13, 1, 40, 0.9, 0), (14, 1, 37, 0.95, 0), (15, 1, 45, 0.9, 1)])
    ev(ts(at(bar, 8)), "giggle", "giggle solo", 3)

    # bar 37: last answer, climbing to C#6 -> D6
    G.section(37, "last_call", "final answer, ladder climbs to C#6")
    G.lead(37, FINAL_ANS, 1.0, layers=("bal", "wood", "plk", "mar", "spark"), flam=True)
    G.bassline(37, G.head_bass("A7", "walkA"))
    G.kal_ostinato(37, "A7", 0.45)
    G.stabs(37, "A7", vel=0.8)
    full_drums(37, 1.05, conga="B", bongo=True, clave=1, cabasa=True, frame=True)
    G.clap_roll(37, 12, 0.7)
    G.swell_into(38, "Dm", BAR * 0.5)

    # ------------------------------------------------------------------ END (38)
    G.section(38, "end", "final D hit + last laugh + ring-out")
    t_end = ts(at(38))
    G.impact(38, 1.15, "FINAL HIT")
    G.add("kick", G.I.kick(1.05, tone=1.6, L=0.9), t_end)
    G.KICKS.append(t_end)
    G.add("clap", G.I.clap(0.9), t_end)
    for m in (62, 69, 74, 86):
        G.add("lead", G.I.sampled("bal" if m > 70 else "baltr", m, 1.6, 0.95, ring=0.9), t_end + G.I.hum(2))
        G.add("leadwood", G.I.wood(m, 1.6, 0.9), t_end)
    G.add("marlow", G.I.sampled("mar", 50, 2.2, 1.0, ring=1.0), t_end)
    G.add("marlow", G.I.sampled("mar", 38, 2.2, 1.0, ring=1.0), t_end)
    G.add("bass", G.I.bounce_bass([(0, 38)], 2.2, 1.0, drive0=2.4, decay=0.6), t_end)
    # the last laugh: two tiny, quiet balafon notes after the hit
    for s, m, v in ((5, 81, 0.5), (6, 86, 0.55)):
        G.add("lead", G.I.sampled("baltr", m, 0.5, v, ring=0.6), ts(at(38, s)))
    ev(t_end, "end", "FINAL HIT (D)", 3)
    ev(ts(at(38, 5)), "end", "last laugh: two quiet balafon notes", 2)

    return G.T, G.SECTIONS, G.EVENTS, G.KICKS
