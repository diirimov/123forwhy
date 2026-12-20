"""HOOK A - EVERYONE IS WATCHING.  136 BPM, B minor (harmonic minor A#, a Neapolitan C in bar 7), 16th swing 0.55.

Identity: someone is following you. High and low strings talk inside every bar.
  * CALL (violins, pizzicato, steps 0-7): two tiptoes on the fifth, a dip to the third, back up, then a sudden
    DROP of a minor sixth onto the leading tone below the root, which slips up a semitone: 'ti-ti . ta-ta . DROP-up'.
        bar 1  Bm   F#5 F#5 . D5 F#5 . A#4 B4        (5 5 . 3 5 . 7 1, relative to the chord)
        bar 2  D    A5  A5  . F#5 A5 . C#5 D5        the same tiptoe a third higher
        bar 3  G    D6  D6  . B5 D6  . F#5 G5        higher again: you look over your shoulder
        bar 4  F#7  C#6 C#6 . A#5 C#6 . E#5 F#5      the dominant: the drop lands on E# (F natural)
    rhythm  x x . x x . x x   (steps 0 1 3 4 6 7): every bar the same shape, a sequence that climbs
  * ANSWER (cellos + double bass, steps 10-14): the follower. 'dum-dum . da-DUM' = root, root, leading tone,
    root, an octave or two below the call, always between the kicks. The first pair is the HEARTBEAT double accent
    (a muffled lub-dub thump doubles it), the second pair imitates the call's drop-and-slip.
  * BASS: the double bass also plays the offbeat 8ths (steps 2 and 6) under the call: oom-pah under the tiptoes,
    then it joins the cellos' answer. With the kick on every beat, the low end bounces on all the off-16ths.
    (Under G and F#7 the offbeat notes sit at G2 / F#2: an octave lower they would vanish on a phone.)
  * Bars 5-8: a viola section SHADOWS the call three 16ths late, an octave down, quieter (the follower is
    closer now); bar 7 sidesteps to the Neapolitan C (the C natural is the 'wrong' note); bar 8 ends in a
    unison run up the F# Phrygian-dominant scale into the final B minor.
  * GIGGLES (alternate master only, SA_GIGGLE=1 -> ..._ALT_GIGGLE.wav): two distant giggles from the user's own
    laugh sample (CATAPLEXY LAUGH_02_GIGGLE, an ElevenLabs sample they supplied), far away in a room: one in the
    bar-2 stop, one in bar 6. On their own stem. The main A has none (the brief asks for authentic recordings).

bars (1-based)  1    call + answer from sample 0; kick, clap, tambourine, woodblock (narration bed)
                2    D call; beat 4 STOP: only the heartbeat, lub-dub . LUB-DUB (alternate: a distant giggle)
                3    title accent: crash + sub; shaker and snare join; G call
                4    F#7 call (E# drop)
                5    Bm call + the viola shadow
                6    D call (alternate: a second distant giggle)
                7    C (Neapolitan) call led by the upper octave (G6), fullest groove
                8    F#7 call, then the unison run + snare roll
                9    FINAL HIT on Bm: kick + lub-dub + strings chord + crash, ring-out to 15.000 s
"""
import numpy as np
import soundfile as sf
import os
import instruments as I
import ss_inst as SS
import cp_inst as CP
import sa_inst as SA
from dsp import SR, butter, filt, make_ir, convolve_st
from parts import Human
from cp_song import Song

PLAN = ["Bm", "D", "G", "F#7", "Bm", "D", "C", "F#7"]
CALL = {"Bm": (78, 78, 74, 78, 70, 71), "D": (81, 81, 78, 81, 73, 74), "G": (86, 86, 83, 86, 78, 79),
        "F#7": (85, 85, 82, 85, 77, 78), "C": (79, 79, 76, 79, 71, 72)}
CALL_STEPS = (0, 1, 3, 4, 6, 7)
CALL_VEL = (0.95, 0.6, 0.78, 0.86, 1.0, 0.82)
CALL_DAMP = (0.09, 0.07, 0.09, 0.11, 0.12, 0.24)
# answer root (octave 2-3) and the offbeat root (octave 1-2)
ANS = {"Bm": 47, "D": 50, "G": 43, "F#7": 42, "C": 48}
OFF = {"Bm": 35, "D": 38, "G": 43, "F#7": 42, "C": 36}      # G and F# an octave up: G1/F#1 vanish on phones
CHORD_NAME = {"Bm": "Bm", "D": "D", "G": "G", "F#7": "F#7", "C": "C (Neapolitan)"}

KW = dict(tune=55.0, start=215, p_tau=0.022, hold=0.05, decay=0.17, drive=1.9, click=0.18, knock=0.16,
          knock_hz=1500)
I.S.KITS["wood_f"] = "Idiophones/Struck Idiophones/Woodblock/wood_click_f_rr*.wav"
I.S.KITS["wood_p"] = "Idiophones/Struck Idiophones/Woodblock/wood_click_pp_rr*.wav"
HERE = os.path.dirname(os.path.abspath(__file__))
GIGGLE = os.path.join(HERE, "..", "..", "samples", "user_laughs_cataplexy", "LAUGH_02_GIGGLE.wav")


# The main A has NO giggles: the only laugh in the repository is the user's ElevenLabs sample (CATAPLEXY), not an
# authentic recording, which is what the brief asks for. SA_GIGGLE=1 renders the labelled alternate with it.
NO_GIGGLE = os.environ.get("SA_GIGGLE") != "1"
G_FROM = 0.36          # the giggle starts just before its second syllable (0.395 s); the first 'h' is cut


def _giggle(level=1.0, pan=0.0, seed=1):
    """The user's giggle, placed far away: band-limited (no air, no chest), mostly room.
    Syllables of LAUGH_02_GIGGLE.wav: 0.014 0.395 0.555 0.726 (loudest) 0.892 s; we keep 0.36 s onwards."""
    y, sr = sf.read(GIGGLE, always_2d=True)
    y = y.mean(axis=1)[int(G_FROM * sr):].copy()
    f = int(0.012 * sr)
    y[:f] *= np.sin(np.linspace(0, np.pi / 2, f)) ** 2
    y = butter(y, "high", 320, order=2)
    y = butter(y, "low", 4800, order=2)
    y = filt(y, "peak", 2400, 1.0, -2.0)
    n = len(y) + int(1.6 * SR)
    y = np.pad(y, (0, n - len(y)))
    ir = make_ir(1.3, predelay=0.03, bright=0.7, seed=70 + seed, er_density=26, er_time=0.05, width=1.0)
    wet = convolve_st(y, ir)
    a = (pan + 1) * np.pi / 4
    dry = np.stack([y * np.cos(a), y * np.sin(a)], axis=1)
    out = 0.45 * dry + 0.9 * wet
    return out / (np.max(np.abs(out)) + 1e-9) * level


def build():
    s = Song("SOCIAL_ANXIETY_A_EVERYONE_IS_WATCHING" + ("" if NO_GIGGLE else "_ALT_GIGGLE"),
             "EVERYONE IS WATCHING", 136, swing=0.55,
             key="B minor (harmonic minor A#; Neapolitan C in bar 7)", t0=0.0)
    for b, c in enumerate(PLAN):
        s.chord(b, 0, CHORD_NAME[c])
    s.chord(8, 0, "Bm")
    s.section(0, "call", "pizzicato call 'F# F# . D F# . A# B' from sample 0; cellos + bass answer 'dum-dum . da-DUM'")
    s.section(1, "stop", "D call; beat 4 STOP: only the heartbeat, lub-dub . LUB-DUB")
    s.section(2, "groove", "title accent: crash + sub; shaker and snare join; G call climbs")
    s.section(3, "turn", "F#7 call, the drop lands on E#")
    s.section(4, "shadow", "Bm call; a viola section shadows it three 16ths late, an octave down")
    s.section(5, "shadow2", "D call, the shadow closer")
    s.section(6, "neapolitan", "C (Neapolitan) call doubled an octave up: the fullest bar")
    s.section(7, "run", "F#7 call, then all the strings run up the F# Phrygian-dominant scale + snare roll")
    s.section(8, "final_hit", "Bm final hit + lub-dub, ring-out")

    # ------------------------------------------------------------ drums
    for b in range(8):
        stop = 12 if b == 1 else 16
        hum = Human(b * 31 + 4)
        for x in (0, 4, 8, 12):
            if x < stop:
                t = s.t(b, x)
                s.add("kick", I.kick(1.0 if x % 8 == 0 else 0.95, **KW), t)
                s.kicks.append(t)
        for x in (4, 12):
            if x < stop:
                t = s.t(b, x) + hum.ms(1.2)
                s.add("clap", I.clap(hum.v(0.9, 1.0), idx=b * 2 + x, tail=0.1, tone=1350), t)
                if b >= 2:
                    s.add("snare", I.snare_layer(hum.v(0.85, 1.0), idx=b + x, length=0.3), t + 0.002)
        # tambourine on the offbeat 8ths (lighter under the narration bed)
        for x in (2, 6, 10, 14):
            if x < stop:
                v = (0.55 if b < 2 else 0.8) * (1.0 if x in (6, 14) else 0.85)
                s.add("tamb", I.tamb(v * hum.v(0.9, 1.05), idx=b * 4 + x), s.t(b, x) + hum.ms(2.5), pan=0.3)
        # woodblock 'footsteps' fill the two holes in the strings' rhythm (steps 9 and 15)
        for x, v, kit in ((9, 0.6, "wood_p"), (15, 0.8, "wood_f")):
            if x < stop:
                s.add("wood", I.S.hit(kit, b * 2 + x, v * hum.v(0.9, 1.05), length=0.12),
                      s.t(b, x) + hum.ms(2.0), pan=-0.35)
        if b >= 2:
            acc = [0.35, 0.5, 0.9, 0.55]
            for x in range(16):
                if b == 7 and x >= 8:
                    break
                s.add("shaker", I.shaker(acc[x % 4] * hum.v(0.88, 1.05), idx=b * 16 + x), s.t(b, x) + hum.ms(2.5),
                      pan=-0.25)
        if b in (6, 7):   # the climax: the tambourine rolls in 16ths between its offbeat accents
            for x in (1, 3, 5, 7, 9, 11, 13, 15):
                if b == 7 and x > 7:
                    break
                s.add("tamb", I.tamb(0.42 * hum.v(0.85, 1.05), idx=b * 8 + x + 300), s.t(b, x) + hum.ms(2.5),
                      pan=0.3)
        if b in (6, 7):   # an open hat on the '&' of 2 and 4 in the climax
            for x in (6, 14):
                if b == 7 and x == 14:
                    continue
                s.add("ohat", I.ohat(0.45, idx=b * 2 + x, length=0.18), s.t(b, x) + hum.ms(1.5), pan=0.2)
    # bar 8: a snare roll in 16ths under the run, rising
    for k, x in enumerate(range(8, 16)):
        s.add("snare", I.snare_layer(0.35 + 0.08 * k, idx=50 + k, length=0.2), s.t(7, x))
    s.cue(s.t(7, 8), "fill", "snare roll and unison string run into the final hit", 2)

    # ------------------------------------------------------------ heartbeat (the double accent)
    def heart(t, v, lub=True):
        s.add("heart", SS.heartbeat(v, f=58.0 if lub else 64.0, dec=0.08 if lub else 0.06, knock=0.4), t)
        s.note("heart", t, 34 if lub else 35, 0.15, v)

    for b in range(8):
        if b == 1:
            continue
        heart(s.t(b, 10), 0.55)
        heart(s.t(b, 11), 0.38, lub=False)
    heart(s.t(1, 10), 0.6)
    heart(s.t(1, 11), 0.42, lub=False)
    heart(s.t(1, 14), 1.0)                      # exposed in the stop: lub-dub, rest, LUB-DUB (a beat apart)
    heart(s.t(1, 15), 0.72, lub=False)
    s.cue(s.t(1, 12), "STOP", "the band stops on beat 4: only the heartbeat lub-dub", 3)
    s.cue(s.t(0, 10), "HEART", "the low answer's first pair is the heartbeat (every bar)", 2)

    # ------------------------------------------------------------ bass + cellos (the answer, between the kicks)
    for b, c in enumerate(PLAN):
        hum = Human(b * 29 + 6)
        off, ans = OFF[c], ANS[c]
        # offbeat 8ths under the call (oom-pah)
        for x, v in ((2, 0.62), (6, 0.72)):
            t = s.t(b, x) + hum.ms(1.0)
            d = s.dur(b, x, 1.2)
            s.add("bass", CP.bass_upright(off, d, v, seed=b * 3 + x), t)
            s.note("bass", t, off, d, v)
        if b == 7:
            continue                                # bar 8: the run replaces the answer
        riff = ((10, ans, 0.95, 1.0), (11, ans, 0.7, 0.9), (13, ans - 1, 0.78, 0.9), (14, ans, 0.9, 1.6))
        if b == 1:
            riff = riff[:2]                         # the stop
        for x, m, v, ln in riff:
            t = s.t(b, x) + hum.ms(1.0)
            d = s.dur(b, x, ln) * 0.85
            s.add("bass", CP.bass_upright(m, d, v, seed=b * 7 + x, slap=0.25 if x == 10 else 0.0), t)
            s.note("bass", t, m, d, v)
            st = SA.pizz_section(m + 12, v * 0.95, "vc", players=3, seed=b * 5 + x,
                                 damp=0.13 if ln < 1.5 else 0.3, spread=0.35)
            s.add("cello", st, t + 0.003)
            s.note("cello", t, m + 12, d, v)
    s.cue(s.t(0, 10), "ANSWER", "cellos + bass answer the violins: 'dum-dum . da-DUM'", 3)

    # ------------------------------------------------------------ violins: the CALL
    for b, c in enumerate(PLAN):
        hum = Human(b * 17 + 2)
        for k, (x, m, v, dm) in enumerate(zip(CALL_STEPS, CALL[c], CALL_VEL, CALL_DAMP)):
            t = s.t(b, x) + hum.ms(1.6)
            vv = v * hum.v(0.95, 1.03) * (0.8 if b < 2 else (1.1 if b >= 6 else 1.0))
            vm = vv * (0.7 if b == 6 else 1.0)   # bar 7: the upper octave leads, the written octave supports
            s.add("violin", SA.pizz_section(m, vm, "vln", players=4, seed=b * 11 + k, damp=dm), t)
            s.note("violin", t, m, dm, vm)
            if b == 6:   # the Neapolitan bar: the call an octave up (G6 at the top), the climax's top line
                s.add("violin_hi", SA.pizz_section(m + 12, vv, "vln", players=4, seed=b * 13 + k,
                                                   damp=dm * 0.8, spread=0.7), t + 0.004)
                s.note("violin_hi", t, m + 12, dm, vv)
            if b >= 4 and not (b == 7 and x + 3 >= 8):   # the shadow: violas, 3 16ths late, an octave down
                #                                         (not into bar 8's unison run)
                ts = s.t(b, x + 3) + hum.ms(2.0)
                vs = vv * (0.42 if b < 6 else 0.5)
                y = SA.pizz_section(m - 12, vs, "vla", players=3, seed=b * 19 + k, damp=dm, spread=0.3)
                y = y * np.array([0.55, 1.0])[None, :]
                s.add("viola", y, ts)
                s.note("viola", ts, m - 12, dm, vs)
    s.cue(0.0, "HOOK", "the pizzicato call starts at sample 0", 3)
    s.cue(s.t(4, 3), "SHADOW", "the violas start shadowing the call (bars 5-8)", 2)
    s.cue(s.t(6, 0), "NEAPOLITAN", "C major: the wrong-note sidestep, violins in octaves", 2)

    # bar 8: the unison run (F# Phrygian dominant: F# G A# B C# D E F#) on steps 8-15
    run = (78, 79, 82, 83, 85, 86, 88, 90)
    hum = Human(808)
    for k, m in enumerate(run):
        t = s.t(7, 8 + k) + hum.ms(1.2)
        v = 0.62 + 0.05 * k
        s.add("violin", SA.pizz_section(m, v, "vln", players=4, seed=900 + k, damp=0.08), t)
        s.note("violin", t, m, 0.08, v)
        s.add("cello", SA.pizz_section(m - 36, v * 0.9, "vc", players=3, seed=950 + k, damp=0.1, spread=0.35), t + 0.003)
        s.note("cello", t, m - 36, 0.1, v * 0.9)
        if k % 2 == 1:
            s.add("bass", CP.bass_upright(m - 48, 0.1, 0.7 + 0.03 * k, seed=970 + k), t)
            s.note("bass", t, m - 48, 0.1, 0.7)

    # ------------------------------------------------------------ giggles (the user's recording, distant)
    # syllables 0.395 / 0.555 / 0.726 s land at about steps 12.3 / 13.8 / 15.3 of bar 2: inside the stop
    if not NO_GIGGLE:
        g1 = _giggle(1.0, pan=0.55, seed=1)
        tg1 = s.t(1, 12) + 0.03 - (0.395 - G_FROM)
        s.add("vox_giggle", g1, tg1)
        s.cue(s.t(1, 12) + 0.03, "GIGGLE", "a distant giggle in the stop (the user's recording)", 2)
        g2 = _giggle(0.9, pan=-0.6, seed=2)       # in the call's rest (steps 8-9), over the low answer
        tg2 = s.t(5, 8) - (0.395 - G_FROM)
        s.add("vox_giggle", g2, tg2)
        s.cue(s.t(5, 8), "GIGGLE", "a second distant giggle in bar 6, where the call rests", 1)

    # ------------------------------------------------------------ title accent and final hit
    t3 = s.t(2, 0)
    s.add("impact", I.sub_boom(0.8, f0=92, f1=46), t3)
    s.add("crash", I.crash(0.7, idx=2), t3)
    s.cue(t3, "HOOK", "title accent: crash + sub, full groove", 3)
    s.add("crash", I.crash(0.45, idx=3), s.t(4, 0))
    s.add("crash", I.crash(0.6, idx=5), s.t(6, 0))
    t8 = s.t(8, 0)
    s.final_t = t8
    s.add("kick", I.kick(0.9, **KW), t8)
    s.kicks.append(t8)
    s.add("impact", I.sub_boom(0.6, f0=92, f1=46), t8)
    s.add("crash", I.crash(0.8, idx=8), t8)
    s.add("clap", I.clap(1.0, idx=99, tail=0.14, tone=1350), t8)
    s.add("bass", CP.bass_upright(35, 0.7, 1.0, seed=99, slap=0.3), t8 + 0.004)
    heart(t8, 0.9)
    heart(t8 + s.s16, 0.62, lub=False)
    for k, m in enumerate((59, 62, 66, 71, 74, 78, 83, 90, 95)):   # strummed Bm: B3 ... B5 F#6 B6 (tops the run)
        kind = "vc" if m < 64 else "vln"
        s.add("violin" if kind == "vln" else "cello",
              SA.pizz_section(m, 0.75, kind, players=3, seed=990 + k, spread=0.6), t8 + 0.012 * k)
    s.add("cello", SA.pizz_section(47, 0.85, "vc", players=3, seed=999, spread=0.3), t8 + 0.003)
    s.cue(t8, "FINAL", "final hit: Bm + lub-dub", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-0.5, eq=((110, 1.0, 2.0),)),
    "bass": dict(g=-1.0, sc=5.0, rel=0.08, eq=((140, 1.0, 1.0), (750, 1.2, 2.0))),
    "heart": dict(g=-6.0, sc=2.0, rel=0.06),
    "clap": dict(g=-6.0, plate=-15, room=-15),
    "snare": dict(g=-12.0, room=-14, hp=160),
    "tamb": dict(g=-15.0, room=-18),
    "wood": dict(g=-13.0, room=-14, hp=300),
    "shaker": dict(g=-17.0),
    "ohat": dict(g=-17.0, room=-16),
    "violin": dict(g=-2.5, sc=1.5, rel=0.08, room=-12, plate=-17, eq=((3000, 0.9, 1.5),)),
    "violin_hi": dict(g=-3.5, room=-12, plate=-16, hp=400),      # bar 7: the upper octave is the main line
    "viola": dict(g=-6.0, room=-11, plate=-16, hp=150),
    "cello": dict(g=-4.5, sc=2.5, rel=0.08, room=-12, hp=80),
    "vox_giggle": dict(g=-14.0, plate=-30, hp=300, eq=((3000, 0.9, 0.0),)),
    "impact": dict(g=-8.0),
    "crash": dict(g=-16.0, hall=-18),
}
DELAY = 0.75 * 60 / 136
FADE_OUT = 0.15
