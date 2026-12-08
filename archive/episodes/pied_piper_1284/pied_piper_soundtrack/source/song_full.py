"""
THE PIED PIPER -- FULL VERSION (stand-alone track, ~2:30).

The same song as PIED_PIPER_NEW_SOUNDTRACK.wav (same themes, sounds, mix and master), re-arranged as a
regular release instead of a film cue: no full-band silences, no stutter cut-outs. Sections flow into
each other through rolls, risers and fills, choruses repeat and develop, and the track has a real intro and
a real ending (it does not loop).

Form (79 bars at 136 BPM + ending bar = 80 bars, 2:25):
  intro 4 | verse 8 | stranger 8 | build 1 | DROP 1 8 | verse 2 8 | celebration 4 | betrayal 8 |
  night 2 | DROP 2 8 | climax 8 | last chorus 8 | outro 4 | end 1
"""
import numpy as np
import song as S
from song import (T1, T2, CAD, PU, TM, T_D, T_G, SPELL, FA, SMILE, NIGHT, TAG, GIGGLE, LOW_CAD,
                  ANS1, ANS2, ANS3, ANS4, ANS_EM, CEL_D, CEL_G, RAT_B, RAT_C, GB, SNEER1, SNEER2,
                  B_HOOK, B_BOUNCE, B_BOUNCE2, B_HALF, B2, Fs3, D2, A2, C3, G2, D4, A4, F4, Cs4, G4,
                  D6, E6, G6, Fs6, Fs4, As4, Cs5, Fs5, A5, B5, E4, B4)

NBARS = 80


def setup():
    S.NBARS = NBARS
    S.LENGTH = NBARS * S.BAR
    S.TAIL = 5.0
    S.N = int(round((S.LENGTH + S.TAIL) * S.SR))
    S.NLOOP = S.N                       # not a loop: the file keeps the full tail


HOOK4 = [("Bm", T1, ANS1), ("C", T1, ANS2), ("Bm", T2, ANS3), (("G", "F#"), CAD, ANS4)]


def groove_bar(b, c, kind="verse", i=0):
    """full DP groove for one bar"""
    S.kick(b)
    S.clap(b, vel=.9 if kind == "verse" else 1.0, snare=.5 if kind == "drop" else 0)
    S.riq(b, ghosts=kind in ("drop", "climax"))
    S.shaker(b, .8 if kind != "drop" else .9)
    S.frame(b)
    S.chops(b, c, vel=.8 if kind == "verse" else .95)
    S.buzz(b)


def hook_cycle(b0, kind="verse", fl_vel=1.0, double8=0.0, fiddle_low=False, answer="pluck"):
    for i, (c, fl, ans) in enumerate(HOOK4):
        b = b0 + i
        S.HARM[b] = c
        S.flute(b, fl, fl_vel, double8=double8 if fl is not T2 else 0.0)
        if answer == "rat" and i in (0, 1):
            ra = RAT_B if c == "Bm" else RAT_C
            S.gurdy(b, ra, 1.0); S.fiddle(b, ra, .75, pan=.35, vib=0, legato=.9, accent_=.5)
            if kind == "climax":
                S.pluck(b, ra[::2], .6, lute=.3)
        else:
            S.pluck(b, ans, 1.0 if kind != "intro" else .9)
            if kind in ("drop", "climax"):
                S.gurdy(b, ans, .6)
        if fiddle_low and fl is not T1:
            S.fiddle(b, [(s, l, m - 12) for s, l, m, *_ in fl], .6, pan=.3)
        key = "GF#" if c == ("G", "F#") else c
        if kind == "intro":
            S.kick(b, vel=.9 if i else .8); S.riq(b, vel=.8); S.bass_pat(b, B_HOOK, c, .95)
            S.wood(b, (3, 11), .5, "claves", .5); S.buzz(b, (6, 14), .8)
            if i >= 2:
                S.shaker(b, .55)
        else:
            groove_bar(b, c, kind, i)
            if kind in ("drop", "climax"):
                S.wood(b, (3, 7, 11) if kind == "climax" else (3, 11), .8)
                S.growl(b, key, 1.05 if kind == "climax" else 1.0)
                if kind == "climax":
                    S.tamb16(b, .7)
            else:
                S.bass_pat(b, B_BOUNCE if i % 2 == 0 else B_BOUNCE2, c)
                if i >= 2:
                    S.wood(b, (3, 7, 11), .7)
    S.flute(b0 + 3, PU)
    S.darb_fill(b0 + 3, 12, .85)


def arrange():
    setup()
    S.reset(); S.kits(); S.HARM.clear()
    S.GURDY_NOTES.clear(); S.CHIEN.clear(); S.DRONES.clear()
    b = 0
    # ------------------------------------------------ intro (4): the hook straight away, light drums
    S.section(b, "intro", "The taunt on the first downbeat over drone, kick, bass and riq")
    S.drone(0, 12, [B2, Fs3], .8, fi=.05)
    hook_cycle(b, "intro")
    S.roll(b + 3, 12, 16, .6)
    b += 4
    # ------------------------------------------------ verse (8): full groove, hook x2
    S.section(b, "verse", "Full groove: clap + tabor backbeat, shaker, frame-drum bounce, lute chops")
    S.crash(b, vel=.75, boom_=False)
    hook_cycle(b, "verse"); hook_cycle(b + 4, "verse", fiddle_low=True)
    b += 8
    # ------------------------------------------------ stranger (8): the hurdy-gurdy calls, the flute answers
    S.section(b, "stranger", "Hurdy-gurdy calls, flute answers; darbuka maqsum, syncopated bass")
    S.crash(b, vel=.8)
    S.drone(b, b + 8, [B2, Fs3], .7)
    for i, c in enumerate(["Em", "Bm", "C", "Bm", "Em", "Bm", "C", "F#"]):
        bb = b + i; S.HARM[bb] = c
        if c in GB:
            S.gurdy(bb, GB[c], .95); S.flute(bb, FA, .95)
        else:
            S.flute(bb, SPELL[:6]); S.fsec_chord(bb, 0, [As4, Cs5, Fs5], 14, .7, swell=True, trem=True)
        S.kick(bb); S.clap(bb, (4, 12), .85, tabor=.5); S.riq(bb, vel=.9); S.maqsum(bb, .8)
        S.shaker(bb, .6, steps=range(1, 16, 2)); S.buzz(bb, (6, 14))
        S.bass_pat(bb, B_BOUNCE2, c if c != "F#" else "F#")
        if i >= 4:
            S.chops(bb, c, (2, 6, 10, 14), .7)
            S.fiddle(bb, [(8, 1, A4), (10, 1, Fs4), (11, 2, B4), (13, 1, A4), (14, 2, Fs4)], .55, pan=-.3)
    b += 8
    # ------------------------------------------------ build (1): no silence -- a roll and riser straight into the drop
    S.section(b, "build", "Rising run with trill, tabor roll and riser into the drop")
    S.HARM[b] = "F#"
    S.flute(b, SPELL); S.flute(b, PU)
    S.kick(b, (0, 4, 8, 12, 14), .95); S.riq(b, (2, 6, 10), .8)
    S.sub_hold(b, [(0, 30), (8, 42)], 1, .8)
    S.fsec_chord(b, 0, [As4, Cs5, Fs5], 16, .75, swell=True, trem=True)
    S.roll(b, 4, 16, 1.0); S.riser(b, 0, 16, 1.0); S.toms(b, (12, 13, 14, 15), .9)
    b += 1
    # ------------------------------------------------ DROP 1 (8)
    S.section(b, "drop_1", "Drop 1: taunt + chromatic hurdy-gurdy/fiddle scurry, gliding growl bass")
    S.crash(b, vel=1.0); S.drone(b, b + 8, [B2, Fs3], .6)
    hook_cycle(b, "drop", answer="rat"); hook_cycle(b + 4, "drop", answer="rat", fiddle_low=True)
    b += 8
    # ------------------------------------------------ verse 2 (8): the hook again, lighter, new counter-line
    S.section(b, "verse_2", "Second verse: hook with fiddle counter-line and tambourine")
    S.crash(b, vel=.7, boom_=False); S.drone(b, b + 8, [B2, Fs3], .6)
    hook_cycle(b, "verse", fiddle_low=True)
    for i in range(4):
        S.tamb16(b + 4 + i, .55)
    hook_cycle(b + 4, "verse", double8=.35)
    b += 8
    # ------------------------------------------------ celebration (4): D / G, claps on every beat
    S.section(b, "celebration", "The same taunt over D and G: bright, claps on every beat")
    S.crash(b, vel=.9)
    S.drone(b, b + 4, [D2 + 12, A2 + 12], .6, fi=.05)
    for i, (c, fl, ans) in enumerate([("D", T_D, CEL_D), ("Gmaj", T_G, CEL_G), ("D", T_D, CEL_D), ("Gmaj", T_G, CEL_G)]):
        bb = b + i; S.HARM[bb] = c
        S.flute(bb, fl); S.fiddle(bb, ans, .75, pan=.3, vib=10, legato=.9); S.pluck(bb, ans, .8)
        S.kick(bb); S.clap(bb, (0, 4, 8, 12) if i % 2 else (4, 12), .95, snare=.4)
        S.tamb16(bb, .8); S.riq(bb, ghosts=True); S.frame(bb); S.chops(bb, c, vel=.9); S.bass_pat(bb, B_BOUNCE, c)
    S.roll(b + 3, 12, 16, .8)
    b += 4
    # ------------------------------------------------ betrayal (8): minor taunt, half time -- the drums never stop
    S.section(b, "betrayal", "Breakdown: the taunt in minor over Dm-Bb-Gm-A, half-time drums, tremolo strings")
    S.T["boom"].add(S.E.boom(.8), b * S.BAR, 1.0, 0.0)
    S.drone(b, b + 8, [D2 + 12, A2 + 12], .55)
    for k in range(2):
        for i, c in enumerate(["Dm", "Bb", "Gm", "A"]):
            bb = b + k * 4 + i; S.HARM[bb] = c
            S.kick(bb, (0, 10), .95); S.clap(bb, (8,), .9, tabor=.8, snare=.6)
            S.riq(bb, (6, 14), .75, tamb=.2); S.shaker(bb, .45, steps=(2, 6, 10, 14))
            S.bass_pat(bb, B_HALF, c, 1.0)
            if c == "Dm":
                S.flute(bb, TM); S.fiddle(bb, SNEER1, .8, tr=-12, pan=-.25, vib=22); S.fsec_chord(bb, 8, [D4, A4], 8, .6, trem=True)
            elif c == "Bb":
                S.flute(bb, TM); S.fiddle(bb, SNEER2, .8, tr=-12, pan=-.25, vib=22); S.fsec_chord(bb, 8, [D4, F4], 8, .6, trem=True)
            elif c == "Gm":
                S.flute(bb, SMILE, .95); S.fsec_chord(bb, 8, [Cs4, G4], 8, .7, trem=True, swell=True)
            else:
                S.flute(bb, NIGHT[:8] if k == 0 else NIGHT, .9); S.fsec_chord(bb, 0, [Cs4, E4, A4], 16, .6, swell=True)
                if k == 1:
                    S.kick(bb, (12, 14), .8)
    b += 8
    # ------------------------------------------------ night (2): flute alone over a heartbeat, building (no gap)
    S.section(b, "night", "The flute alone in 16ths over a heartbeat kick, roll and riser into drop 2")
    S.HARM[b] = "A"; S.HARM[b + 1] = "F#"
    S.flute(b, NIGHT, .9); S.flute(b + 1, SPELL); S.flute(b + 1, PU)
    S.kick(b, (0, 8), .75); S.kick(b + 1, (0, 4, 8, 12), .9)
    S.sub_hold(b, [(0, 33)], 1, .7); S.sub_hold(b + 1, [(0, 30), (8, 42)], 1, .8)
    S.fsec_chord(b + 1, 0, [As4, Cs5, Fs5], 16, .75, swell=True, trem=True)
    S.roll(b + 1, 0, 16, 1.0); S.riser(b, 8, 32, 1.0)
    b += 2
    # ------------------------------------------------ DROP 2 (8) + climax (8)
    S.section(b, "drop_2", "Drop 2: soprano recorder an octave up, the biggest low end")
    S.crash(b, vel=1.05, gong=True); S.drone(b, b + 16, [B2, Fs3], .6)
    hook_cycle(b, "drop", double8=.5, answer="rat"); hook_cycle(b + 4, "drop", double8=.5, answer="rat", fiddle_low=True)
    b += 8
    S.section(b, "climax", "Climax: gurdy imitation, half-bar trades, fiddle descant, the chromatic TAG")
    S.crash(b, vel=1.0)
    TR_FL = [(0, 2, A5, "acc"), (2, 1, Fs5), (3, 1, B5)]
    TR_GU = [(4, 2, 67), (6, 1, 64), (7, 1, 69)]
    for k in range(2):
        for i, c in enumerate(["Bm", "C", "Em", "F#"]):
            bb = b + k * 4 + i; S.HARM[bb] = c
            groove_bar(bb, c, "climax"); S.tamb16(bb, .8); S.wood(bb, (3, 7, 11), .85)
            S.growl(bb, c, 1.05, upto=16 if (c != "F#" or k == 0) else 12)
            if c == "Bm":
                S.flute(bb, T1, double8=.5); S.gurdy(bb, [(s + 8, l, m - 12) for s, l, m, *_ in T1], 1.0)
            elif c == "C":
                S.flute(bb, TR_FL, double8=.5); S.gurdy(bb, TR_GU, 1.0)
                S.flute(bb, [(s + 8, l, m, *o) for s, l, m, *o in TR_FL], double8=.5); S.gurdy(bb, [(s + 8, l, m) for s, l, m in TR_GU], 1.0)
            elif c == "Em":
                S.flute(bb, T2); S.pluck(bb, ANS_EM, 1.0); S.gurdy(bb, ANS_EM, .6, tr=-12)
            else:
                S.flute(bb, TAG, double8=.55)
                if k == 1:
                    S.stab(bb, (12,), "F#", 1.0); S.roll(bb, 13, 16, .9)
                else:
                    S.flute(bb, PU)
        S.fiddle(b + k * 4, [(0, 16, D6)], .55, trk="fdesc", players=2, vib=20)
        S.fiddle(b + k * 4 + 1, [(0, 8, E6), (8, 8, G6)], .55, trk="fdesc", players=2, vib=20)
        S.fiddle(b + k * 4 + 2, [(0, 8, G6), (8, 8, Fs6)], .55, trk="fdesc", players=2, vib=20)
        S.fiddle(b + k * 4 + 3, [(0, 12, Fs6)], .6, trk="fdesc", players=2, vib=22)
    b += 8
    # ------------------------------------------------ last chorus (8): everything, hook x2
    S.section(b, "last_chorus", "Last chorus: the full band, soprano doubling, rat scurry and plucks together")
    S.crash(b, vel=1.0, gong=False); S.drone(b, b + 12, [B2, Fs3], .6)
    hook_cycle(b, "climax", double8=.45, answer="rat"); hook_cycle(b + 4, "climax", double8=.45, fiddle_low=True)
    b += 8
    # ------------------------------------------------ outro (4) + end (1): layers fall away, a final hit on B minor
    S.section(b, "outro", "Outro: the hook with the band thinning out, low tenor cadence, final hit")
    for i, (c, fl, ans) in enumerate(HOOK4):
        bb = b + i; S.HARM[bb] = c
        S.flute(bb, fl if i < 3 else LOW_CAD, .85 if i < 3 else .95, which="alto" if i < 3 else "tenor", trk="flute" if i < 3 else "flute_lo")
        S.pluck(bb, ans, .7 - .1 * i, lute=.3)
        S.riq(bb, vel=.6 - .1 * i, tamb=0)
        if i < 2:
            S.kick(bb, vel=.8); S.bass_pat(bb, B_HOOK, c, .8); S.shaker(bb, .4)
        elif i == 2:
            S.kick(bb, (0, 8), .6); S.sub_hold(bb, [(0, 35)], 1, .5)
        else:
            S.kick(bb, (0, 8, 12), .65); S.sub_hold(bb, [(0, 31), (8, 30)], 1, .55); S.buzz(bb, (6, 14), .6)
            S.fsec_chord(bb, 0, [62, 66, 71], 16, .5, swell=True); S.roll(bb, 8, 16, .7)
    b += 4
    S.HARM[b] = "Bm"
    S.flute(b, GIGGLE, .8)
    S.stab(b, (0,), "Bm", .9)
    S.crash(b, 0, .7, boom_=True)
    S.fsec_chord(b, 0, [59, 66, 74], 16, .55)
    S.accent(b * S.BAR, "end", "Final hit on B minor; the giggle fades with the drone", 1.0)
    S.render_gurdy()
    return S.T
