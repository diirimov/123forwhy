"""STOCKHOLM SYNDROME - 1973 : CRIMINAL DISCO (full soundtrack).  132 BPM, A minor, swing 0.54, 33 bars = 60.000 s.

Built only from the approved 15 s preview (`hooks/source/hook_1.py`, kept here as `hook_1_approved.py`): the same
telephone bell (A5/E6, clapper on 32nds), the analog lead's hook (CALL / CALL_B+CREEP / ANS / ANS_B / CLIMB), the funk
bass halves, the wah 'chicken scratch' guitar, the disco strings with rips, the Syndrum fill, the congas and the
drum kit. Bars 1-8 are the approved opening note for note (one added accent: the gunshot hit on bar 7).

New material (variations, fills, countermelodies, layers), all derived from the hook:
  * a single-note funk guitar riff (left) answering the chicken scratch (right); it walks through the hook's
    chromatic D# (degrees R . 3 . 4 #4 5 . 7 . 4 3);
  * synth-brass stabs in the hook's 3+3+2 accent figure (the police / the demands);
  * the lead's hook in augmentation over a warm A major 9 ('false relief': the jacket), and a string countermelody
    that slips G# -> G on the E7#9 (the protagonist's confusion);
  * strings imitating the lead's call one bar later (the conversation: 'They began talking');
  * rotary-dial pulses played on the 16th grid (the call to the Prime Minister);
  * fills: a heartbeat in a stop, conga and tom fills, a snare build, the Syndrum fill again.

Story map (0-based bar index b, start time = b * 1.81818 s):
  b0-1   0.00  HOOK / narration bed: ring at 0, groove, lead silent; b1 beat 4 STOP: ring alone + rip
  b2     3.64  TITLE hit (crash, sub, string stab) + the lead's call            -> STOCKHOLM / SYNDROME
  b3-5   5.45  the 1973 morning: answers, E7#9 twist; b5 beat 4 STOP + Syndrum   -> doors swing open
  b6-7  10.91  GUNSHOT accent on b6 downbeat; payoff, strings double; climb + rip -> the robbery
  b8-11 14.55  DROP 'TRAPPED': ring (alarm) + crash; call; brass demands 3+3+2; answer; b11 STOP + heartbeat
  b12-15 21.82 NIGHT 'KINDNESS': lighter kit, the call in augmentation; b14 A major 9 (the jacket);
               b15 E7#9 G#->G (confusion); conga fill + rip
  b16-19 29.09 'TRUST': full groove; lead call / strings imitate / call_b / unison answer; tom fill
  b20-24 36.36 'THE TWIST': brass (police) / rotary dial (b21) / the call connects (ring, b22) / snare build /
               b24 climb, STOP + rip
  b25-28 45.45 'THE RESCUE' climax: everything, strings double the lead, ring answers; Syndrum fill
  b29-30 52.73 'THE ENDING': the opening bed returns (ring on the downbeat) with the last call; b30 STOP:
               ring alone + rip (the bar-2 move again)
  b31    56.36 FINAL HIT Am(add9) (the preview's ending), the chord rings (final quote)
  b32    58.18 the bed re-enters; beat 4 STOP: the ring alone -> loops into the ring at 0.000 s
"""
import instruments as I
import ss_inst as X
from parts import melody, bassline, hits, kick4, Human
from song import Song
from dsp import midi_hz

A1, D2, F1, E1 = 33, 38, 29, 40

# chord -> (bass root, guitar voicing, string voicing)   (the preview's table + A major 9 for the night)
CH = {"Am9": (A1, [60, 64, 67, 71], [69, 72, 76]),
      "D9": (D2, [54, 60, 64, 69], [69, 72, 78]),
      "Fmaj7": (F1 + 12, [53, 57, 60, 64], [69, 72, 77]),
      "Dm9": (D2, [60, 64, 65, 69], [69, 74, 77]),
      "E7#9": (E1, [56, 62, 67], [68, 71, 74]),
      "Amaj9": (A1, [61, 64, 68, 71], [69, 73, 76]),
      "Am": (A1, [57, 60, 64, 71], [69, 72, 76, 81])}
QUAL = {"Am9": "min", "Dm9": "min", "D9": "dom", "E7#9": "min", "Fmaj7": "maj", "Amaj9": "maj"}
# brass voicings (close, octave 4-5)
BR = {"Am9": [64, 69, 72, 76], "D9": [66, 69, 72, 76], "Dm9": [65, 69, 72, 76], "Fmaj7": [65, 69, 72, 76],
      "E7#9": [64, 68, 74, 79], "Amaj9": [64, 68, 73, 76]}

# ------------------------------------------------------------------ lead phrases (step, len16, midi[, vel])
CALL = [(2, 1, 69, 0.85), (3, 1, 72, 0.9), (4, 2, 76), (6, 1, 75, 0.8), (7, 1, 76, 0.9), (8, 3, 79),
        (11, 1, 76, 0.85), (12, 2, 74, 0.95), (14, 1, 72, 0.85), (15, 1, 74, 0.9)]
CALL_B = [(0, 3, 76), (4, 1, 72, 0.85), (6, 2, 69)]
CREEP = [(13, 1, 72, 0.8), (14, 1, 74, 0.85), (15, 1, 75, 0.9)]
ANS = [(0, 2, 76), (2, 1, 77, 0.9), (3, 1, 76, 0.85), (4, 2, 74), (6, 1, 72, 0.85), (7, 1, 74, 0.9),
       (8, 3, 81), (11, 1, 79, 0.9), (12, 2, 77), (14, 2, 76, 0.9)]
ANS_B = [(0, 3, 80), (3, 1, 79, 0.85), (4, 2, 76), (6, 2, 71, 0.9), (8, 2, 74), (10, 2, 71, 0.85)]
CLIMB = [(0, 3, 76), (4, 1, 72, 0.85), (6, 2, 69), (8, 1, 64, 0.8), (9, 1, 68, 0.82), (10, 1, 71, 0.85),
         (11, 1, 74, 0.88), (12, 1, 76, 0.9), (13, 1, 80, 0.92), (14, 2, 83, 0.95)]
# the night: the call in augmentation (A C E D / F E D C / C# B E / G# G E D B)
NIGHT = {12: [(0, 4, 69, 0.85), (4, 4, 72, 0.88), (8, 6, 76, 0.92), (14, 2, 74, 0.85)],
         13: [(0, 6, 77, 0.92), (6, 2, 76, 0.85), (8, 4, 74, 0.88), (12, 4, 72, 0.85)],
         14: [(0, 6, 73, 0.95), (6, 2, 71, 0.85), (8, 8, 76, 0.95)],
         15: [(0, 3, 80, 0.9), (3, 1, 79, 0.85), (4, 4, 76, 0.9), (8, 4, 74, 0.85), (12, 4, 71, 0.8)]}
NIGHT_STR = {13: [(8, 4, 84, 0.8), (12, 4, 81, 0.75)], 15: [(8, 4, 80, 0.85), (12, 4, 79, 0.8)]}

# single-note funk guitar riff in chord degrees (step, degree, vel)
GTR2 = [(0, "R", 0.8), (2, "R", 0.5), (3, "3", 0.7), (5, "R", 0.5), (6, "4", 0.75), (7, "#4", 0.6),
        (8, "5", 0.85), (10, "5", 0.5), (11, "7", 0.7), (13, "5", 0.55), (14, "4", 0.7), (15, "3", 0.6)]
DEG = {"min": dict(R=0, **{"3": 3, "4": 5, "#4": 6, "5": 7, "7": 10}),
       "dom": dict(R=0, **{"3": 4, "4": 5, "#4": 6, "5": 7, "7": 10}),
       "maj": dict(R=0, **{"3": 4, "4": 5, "#4": 6, "5": 7, "7": 11})}
G2ROOT = {"Am9": 57, "Amaj9": 57, "Fmaj7": 53, "Dm9": 50, "D9": 50, "E7#9": 52}
# per-chord maps (score review): D9 "4" -> the 9th (E), never G over F#; Fmaj7 "4" -> G (9th), "#4" -> B (Lydian), never
# Bb; E7#9 "3" G (the #9), "4" G#, "#4" B, so steps 14-15 fall G# -> G (the confusion motif) and nothing rubs ANS_B's B
G2MAP = {"min": DEG["min"], "dom": dict(DEG["dom"], **{"4": 2}), "maj": dict(DEG["maj"], **{"4": 2}),
         "E7#9": dict(R=0, **{"3": 3, "4": 4, "#4": 7, "5": 7, "7": 10})}


def g2_semi(nm, x, dg):
    if nm == "Am9" and x in (6, 7):     # double the hook's D#-E an octave under the lead (not D-D# a 16th behind it)
        dg = "#4" if x == 6 else "5"
    return G2MAP["E7#9" if nm == "E7#9" else QUAL[nm]][dg]

GUITAR = [(0, "dead", 0.5), (1, "dead", 0.35), (2, "chop", 1.0), (3, "dead", 0.4), (4, "dead", 0.45),
          (5, "chop", 0.6), (6, "chop", 0.95), (7, "dead", 0.4), (8, "dead", 0.5), (9, "dead", 0.35),
          (10, "chop", 1.0), (11, "dead", 0.4), (12, "dead", 0.45), (13, "chop", 0.6), (14, "chop", 0.95),
          (15, "dead", 0.4)]

# ------------------------------------------------------------------ the bar map
PLAN = ["Am9|D9", "Am9|D9", "Am9", "Fmaj7", "Dm9", "E7#9", "Am9", "Fmaj7|E7#9",        # b0-7   the preview
        "Am9", "Am9|D9", "Dm9", "E7#9",                                               # b8-11  trapped
        "Fmaj7", "Dm9", "Amaj9", "E7#9",                                              # b12-15 night
        "Am9", "Am9", "Fmaj7", "E7#9",                                                # b16-19 trust
        "Dm9", "E7#9", "Dm9", "E7#9", "Fmaj7|E7#9",                                   # b20-24 twist
        "Am9", "Fmaj7", "Dm9", "E7#9",                                                # b25-28 rescue
        "Am9", "Am9|D9", "Am", "Am9|D9"]                                              # b29-32 ending
NB = len(PLAN)
STOPS = {1: 12, 5: 12, 11: 12, 24: 12, 30: 12, 32: 12}

# drum textures per section: kick, clap, snare, ohat, hat scale, shaker, conga, tamb, guitar scale
TEX = dict(
    bed=dict(kick=1.0, clap=0.85, snare=0.7, ohat=0.9, hat=1.0, shaker=0, conga=0, tamb=0, gtr=0.8),
    main=dict(kick=1.0, clap=1.0, snare=0.7, ohat=0.9, hat=1.0, shaker=1, conga=0.8, tamb=0, gtr=1.0),
    payoff=dict(kick=1.0, clap=1.0, snare=0.7, ohat=0.9, hat=1.0, shaker=1, conga=1.0, tamb=1, gtr=1.0),
    night=dict(kick=0.9, clap=0.72, snare=0.45, ohat=0.55, hat=0.78, shaker=0, conga=0.75, tamb=0, gtr=0.72),
    trust=dict(kick=1.0, clap=1.0, snare=0.7, ohat=0.9, hat=1.0, shaker=1, conga=0.9, tamb=0, gtr=1.0),
    twist=dict(kick=1.0, clap=1.0, snare=0.7, ohat=0.9, hat=1.0, shaker=0, conga=0.85, tamb=0, gtr=1.0),
    climax=dict(kick=1.0, clap=1.0, snare=0.75, ohat=0.95, hat=1.0, shaker=1, conga=1.0, tamb=1, gtr=1.0),
    end=dict(kick=1.0, clap=0.9, snare=0.7, ohat=0.9, hat=1.0, shaker=0, conga=0, tamb=0, gtr=0.85),
)
SEC = (["bed"] * 2 + ["main"] * 4 + ["payoff"] * 2 + ["payoff", "payoff", "main", "main"] + ["night"] * 4 +
       ["trust"] * 4 + ["twist", "twist", "main", "main", "main"] + ["climax"] * 4 + ["end"] * 4)
assert len(SEC) == NB


def halves(b):
    c = PLAN[b].split("|")
    return c if len(c) == 2 else [c[0], c[0]]


def chord_at(b, x):
    return halves(b)[0 if x < 8 else 1]


def bass_half(turn, nm="Am9"):
    """the preview's funk bass half-bar, relative to the root (step, len, interval, vel); turn=True ends with a run.
    Major third on D9 / Fmaj7 / Amaj9, the fifth instead of a b7 on the major-7 chords (no rub with the voicing)."""
    third = 16 if nm in ("D9", "Fmaj7", "Amaj9") else 15
    sev = 7 if nm in ("Fmaj7", "Amaj9") else 10
    a = [(1, 1, 0, 0.6), (2, 1, 12, 1.0), (3, 1, 0, 0.55), (5, 1, sev, 0.78), (6, 2, 12, 0.98)]
    b = [(1, 1, 0, 0.6), (2, 1, 12, 0.98), (3, 1, 0, 0.5), (4, 1, 12, 0.7), (5, 1, third, 0.85),
         (6, 1, 14, 0.8), (7, 1, 7, 0.78)]
    return b if turn else a


def shift(riff, k):
    return [(r[0] + k,) + tuple(r[1:]) for r in riff]


def ring(s, b, x, length, vel, seed, lo=81, hi=88, tail=0.9, label=None, strength=2):
    rate = 1.0 / (s.beat / 8)                                 # clapper on 32nd notes
    t = s.t(b, x)
    s.add("phone", X.phone_ring(s.dur(b, x, length), midi_hz(lo), midi_hz(hi), rate, vel, seed=seed, tail=tail), t)
    s.event("phone", t, vel, dur=round(s.dur(b, x, length), 4))
    if label:
        s.cue(t, "PHONE", label, strength)


def brass(s, b, x, ln, vel, nm=None, seed=0, voicing=None):
    nm = nm or chord_at(b, x)
    t = s.t(b, x)
    s.add("brass", X.synth_brass(voicing or BR[nm], s.dur(b, x, ln) * 0.9, vel, seed=seed), t)
    s.event("brass", t, vel, chord=nm)


def impact(s, b, crash=0.85, sub=0.85, idx=0):
    t = s.t(b, 0)
    if sub:
        s.add("impact", I.sub_boom(sub, f0=90, f1=44), t)
        s.event("impact", t, sub)
    if crash:
        s.add("crash", I.crash(crash, idx=idx or b), t)
        s.event("crash", t, crash)


def build():
    s = Song("STOCKHOLM_CRIMINAL_DISCO_FINAL", "CRIMINAL DISCO", 132, swing=0.54,
             key="A minor (Dorian F#, chromatic D#, E7#9; A major 9 for the night)")
    KW = dict(tune=55.0, start=200, p_tau=0.024, hold=0.044, decay=0.13, drive=1.9, click=0.18, knock=0.14,
              knock_hz=1500)
    for b, c in enumerate(PLAN):
        for k, nm in enumerate(c.split("|")):
            s.chord(b, 8 * k, "Am(add9)" if nm == "Am" else nm)
    S_ = [(0, "hook_narration_bed", "0-5 s HOOK: ring at 0, groove, lead silent under the line; bar 2 beat 4 stop"),
          (2, "title_hit", "TITLE: rip -> crash + sub + string stab; the lead's call"),
          (3, "morning", "5-10 s the 1973 morning: answers, E7#9 twist; bar 6 beat 4 stop + Syndrum (doors)"),
          (6, "robbery", "10-15 s GUNSHOT accent on the downbeat; payoff (strings double), climb + rip"),
          (8, "trapped", "15-22 s DROP: ring (alarm) + crash; call; brass demands 3+3+2; answer; stop + heartbeat"),
          (12, "night_kindness", "22-30 s night: lighter kit, the call in augmentation, A major 9 = the jacket, "
                                 "E7#9 G#->G = confusion"),
          (16, "trust", "30-37 s full groove: the lead talks, the strings imitate; unison answer"),
          (20, "twist", "37-45 s brass (police), rotary dial (the call), the call connects, snare build, stop"),
          (25, "rescue_climax", "45-52 s climax: everything, strings double the lead, Syndrum fill"),
          (29, "ending", "52-56 s the opening bed returns with the last call; stop: ring alone + rip"),
          (31, "final_hit", "56.36 s FINAL HIT Am(add9), the chord rings (final quote)"),
          (32, "loop_bed", "58.18 s the bed re-enters; stop: the ring alone -> loops into 0.000 s")]
    for b, nm, d in S_:
        s.section(b, nm, d)

    # ------------------------------------------------------------ drums
    for b in range(NB):
        tx = TEX[SEC[b]]
        stop = STOPS.get(b, 16)
        if b == 31:
            kick4(s, b, [0], **KW)
            continue
        kick4(s, b, [x for x in (0, 4, 8, 12) if x < stop], vel=tx["kick"], **KW)
        cl = [x for x in (4, 12) if x < stop]
        cv = 0.85 if b < 2 else tx["clap"]
        hits(s, "clap", I.clap, b, [(x, cv) for x in cl], seed=1, tail=0.12, tone=1200)
        hits(s, "snare", I.snare_layer, b, cl, vel=tx["snare"], seed=2)
        hits(s, "ohat", I.ohat, b, [(x, tx["ohat"]) for x in (2, 6, 10, 14) if x < stop], seed=3,
             length=0.22)
        hits(s, "hat", I.hat, b, [(x, (0.55 if x % 2 else 0.33) * tx["hat"]) for x in range(stop) if x % 4 != 2],
             seed=4)
        if tx["shaker"]:
            hits(s, "shaker", I.shaker, b, [(x, 0.7 if x % 2 else 0.4) for x in range(stop)], seed=5)
        if tx["conga"]:
            cg = [(3, 0.8, "conga"), (6, 0.6, "quinto_mute"), (7, 0.7, "quinto"), (11, 0.85, "conga"),
                  (14, 0.6, "quinto_mute"), (15, 0.75, "quinto")]
            for x, v, kd in cg:
                if x < stop and not (b == 15 and x >= 12):
                    t = s.t(b, x)
                    s.add("conga", X.conga(v * tx["conga"], idx=b * 5 + x, kind=kd), t,
                          pan=-0.25 if kd == "conga" else 0.3)
                    s.event("conga", t, v * tx["conga"], kind=kd)
        if tx["tamb"]:
            hits(s, "tamb", I.tamb, b, [(x, 0.75 if x % 4 == 2 else 0.4) for x in range(stop)], seed=7)

    # fills
    def syndrum_fill(b, label):
        for k, x in enumerate((12, 13, 14, 15)):
            t = s.t(b, x)
            s.add("syndrum", X.syndrum(0.8 + 0.05 * k, f0=520 - 70 * k, f1=150 - 15 * k, seed=k), t,
                  pan=(-0.4 + 0.27 * k))
            s.event("syndrum", t, 0.8 + 0.05 * k)
        s.cue(s.t(b, 12), "fill", label, 2)
    syndrum_fill(5, "Syndrum fill in the stop (the doors swing open)")
    syndrum_fill(28, "Syndrum fill (the band keeps going) into the ending")
    # b11 stop: a heartbeat (lub-dub) alone
    for x, v, f in ((12, 1.0, 54.0), (13.4, 0.72, 62.0)):
        t = s.t(11, x)
        s.add("heart", X.heartbeat(v, f=f), t)
        s.event("heart", t, v)
    s.cue(s.t(11, 12), "STOP", "stop: a heartbeat alone (four lives in his hands)", 3)
    # b15: conga fill (quinto 16ths, rising) into the groove's return
    for k, x in enumerate((12, 13, 14, 15)):
        t = s.t(15, x)
        s.add("conga", X.conga(0.6 + 0.12 * k, idx=300 + k, kind="quinto" if k % 2 else "conga"), t,
              pan=0.3 - 0.18 * k)
        s.event("conga", t, 0.6 + 0.12 * k, kind="fill")
    s.cue(s.t(15, 12), "fill", "conga fill + string rip: the groove returns", 2)
    # b19: tom fill walking down into the twist
    for k, (x, f) in enumerate(((12, 190.0), (13, 158.0), (14, 128.0), (15, 100.0))):
        t = s.t(19, x)
        s.add("tom", I.tom(0.75 + 0.07 * k, f=f, dec=0.17, seed=40 + k), t, pan=0.35 - 0.23 * k)
        s.event("tom", t, 0.75 + 0.07 * k)
    s.cue(s.t(19, 12), "fill", "tom fill down into the twist", 2)
    # b23-24: snare build (8ths, then 16ths) into the stop
    for x in range(8, 16, 2):
        t = s.t(23, x)
        s.add("snare", I.snare_layer(0.35 + 0.03 * x, idx=x), t)
        s.event("snare_build", t, 0.35 + 0.03 * x)
    for x in range(12):
        t = s.t(24, x)
        v = 0.38 + 0.045 * x
        s.add("snare", I.snare_layer(v, idx=x), t)
        s.event("snare_build", t, v)
    s.cue(s.t(23, 8), "build", "snare build (8ths -> 16ths) into the stop", 2)

    # ------------------------------------------------------------ bass
    for b in range(NB):
        stop = STOPS.get(b, 16)
        if b == 31:
            continue
        for h, nm in enumerate(halves(b)):
            if stop < 16 and h == 1:
                riff = [r for r in bass_half(False, nm) if r[0] < stop - 8]
            else:
                riff = bass_half(turn=(h == 1), nm=nm)
            vel = 0.92 if SEC[b] == "night" else 1.0
            bassline(s, "bass", I.bass_disco, b, shift(riff, 8 * h), CH[nm][0], vel=vel, sub_split=45)
    t31 = s.t(31, 0)
    s.add("bass", I.bass_disco(A1, 0.45, 1.0), t31)
    s.note("bass", t31, A1, 0.45, 1.0)
    bassline(s, "bass", I.bass_disco, 31, [(13, 1, 7, 0.7), (14, 1, 10, 0.78), (15, 1, 11, 0.85)], A1,
             sub_split=45)                                              # pickup E-G-G# back into the bed

    # ------------------------------------------------------------ wah guitar (16th chicken scratch)
    for b in range(NB):
        stop = STOPS.get(b, 16)
        if b == 31:
            continue
        sc = 0.8 if b < 2 else TEX[SEC[b]]["gtr"]
        for x, mode, v in GUITAR:
            if x >= stop or (b == 21 and mode == "dead"):
                continue
            vo = CH[chord_at(b, x)][1]
            wah = ((500, 1700) if SEC[b] == "night" else (500, 2400)) if mode == "chop" else None
            y = X.guitar_chord(vo, s.dur(b, x, 0.85 if mode == "chop" else 0.5), v * sc, mode=mode, up=(x % 2 == 1),
                               seed=b * 16 + x, wah=wah)
            if b == 21:
                y = y * 0.63              # b21: the dial on top (the amp normalises each stroke, so scale after it)
            s.add("guitar", y, s.t(b, x) - 0.004, pan=0.38)
            if mode == "chop":
                s.event("guitar_chop", s.t(b, x), v * sc)
    s.add("guitar", X.guitar_chord(CH["Am"][1], 0.6, 1.0, mode="ring", wah=(600, 2200)), t31 - 0.004, pan=0.38)
    for x, v in ((14, 0.35), (15, 0.45)):                              # scratch pickup into the bed
        s.add("guitar", X.guitar_chord(CH["Am9"][1], s.dur(31, x, 0.5), v, mode="dead", up=x % 2 == 1,
                                       seed=31 * 16 + x), s.t(31, x) - 0.004, pan=0.38)

    # ------------------------------------------------------------ single-note funk guitar (new layer, left)
    g2_bars = list(range(8, 12)) + [b for b in range(16, 29) if b != 21]     # b21: the dial alone in the mids
    for b in g2_bars:
        stop = STOPS.get(b, 16)
        sc = 0.8 if SEC[b] == "trust" else 1.0
        for x, dg, v in GTR2:
            if x >= stop:
                continue
            nm = chord_at(b, x)
            m = G2ROOT[nm] + g2_semi(nm, x, dg)
            t = s.t(b, x)
            y = X.guitar_chord([m], s.dur(b, x, 0.62), v * sc * 0.9, mode="chop", seed=900 + b * 16 + x,
                               spread_ms=0)
            s.add("gtr2", y, t - 0.003, pan=-0.42)
            s.note("gtr2", t, m, s.dur(b, x, 0.62), v * sc)

    # ------------------------------------------------------------ strings
    for b in range(2, 31):
        if b in (29, 30):
            vel, att, rel = 0.45, 0.12, 0.35
        elif SEC[b] == "night":
            vel, att, rel = (0.62, 0.35, 0.5) if b == 14 else (0.5, 0.12, 0.4)
        else:
            vel, att, rel = 0.6, 0.05, 0.3
        stop = STOPS.get(b, 16)
        segs = [(0, 8, halves(b)[0]), (8, 8, halves(b)[1])] if "|" in PLAN[b] else [(0, 16, PLAN[b])]
        for st, ln, nm in segs:
            ln2 = ln if b < 8 else min(ln, stop - st)     # the preview's strings ride through its stops
            if ln2 <= 0:
                continue
            s.add("strings", X.strings([m + 12 for m in CH[nm][2]], s.dur(b, st, ln2) * 0.97, vel, attack=att,
                                       release=rel, seed=b * 3 + st), s.t(b, st))
    # rips
    for b, x, m0, m1, v, voices, sd, lab in (
            (1, 12, 57, 81, 1.0, (0, 12), 3, "string rip up into the title"),
            (7, 13, 64, 88, 0.85, (0, -12), 4, "string rip into the drop"),
            (15, 12, 57, 81, 0.75, (0, 12), 31, "string rip: the groove returns"),
            (24, 13, 64, 88, 0.9, (0, -12), 32, "string rip in the stop -> the rescue"),
            (30, 12, 57, 81, 1.0, (0, 12), 33, "string rip into the final hit")):
        t0, t1 = s.t(b, x), s.t(b + 1, 0)
        s.add("rip", X.strings_rip(m0, m1, t1 - t0, v, seed=sd, voices=voices), t0)
        s.event("rip", t0, v, end=round(t1, 4))
        s.cue(t0, "rip", lab, 2)
    # stabs
    for b, ch, ln, v, sd in ((2, [69, 72, 76, 81], 0.42, 1.0, 21), (8, [69, 72, 76, 81, 83], 0.6, 1.0, 23),
                             (16, [69, 72, 76, 81], 0.42, 0.85, 24), (25, [69, 72, 76, 81, 83], 0.6, 1.0, 25),
                             (31, [69, 72, 76, 81, 83], 0.9, 1.0, 22)):
        s.add("strings", X.strings(ch, ln, v, stab=True, release=0.5 if b == 31 else 0.25, seed=sd), s.t(b, 0))
        s.event("string_stab", s.t(b, 0), v)
    # night countermelody (G# -> G on the E7#9: the protagonist's confusion)
    for b, ph in NIGHT_STR.items():
        for st, ln, m, v in ph:
            s.add("strings_lead", X.strings([m], s.dur(b, st, ln) * 0.95, 0.55 * v, attack=0.09, release=0.3,
                                            players=4, seed=b * 50 + st), s.t(b, st))
            s.note("strings_lead", s.t(b, st), m, s.dur(b, st, ln), 0.55 * v)

    # ------------------------------------------------------------ lead (analog mono)
    hum = Human(101)
    L = dict(legato=0.88, hum=hum, vib_long=0.12, layer="lead")
    LEAD = {2: CALL, 3: CALL_B + CREEP, 4: ANS, 5: ANS_B, 6: CALL, 7: CLIMB,          # the preview
            8: CALL, 9: CREEP, 10: ANS, 11: ANS_B,                                    # trapped
            16: CALL, 18: CALL_B, 19: ANS_B,                                          # trust
            22: [n for n in ANS if n[0] >= 4], 23: ANS_B, 24: CLIMB,                  # twist
            25: CALL, 26: CALL_B + CREEP, 27: ANS, 28: ANS_B,                         # rescue
            29: CALL, 30: CALL_B}                                                     # ending
    for b in range(NB):
        if b in LEAD:
            vel = 0.88 if b in (29, 30) else 1.0
            melody(s, "lead", X.moog_lead, b, LEAD[b], vel=vel, **L)
        elif b in NIGHT:
            melody(s, "lead", X.moog_lead, b, NIGHT[b], vel=0.86, legato=0.9, hum=hum, vib_long=0.2,
                   layer="lead", bright=0.72)
    s.add("lead", X.moog_lead(81, 0.55, 1.0, glide=83, vib=0.14), t31)
    s.note("lead", t31, 81, 0.55, 1.0)
    # strings double the lead an octave up: the preview's payoff, the conversation (imitation), the climax
    DBL = {6: (CALL, 0), 7: (CLIMB, 0), 17: (CALL, 0), 19: (ANS_B, 0), 25: (CALL, 0), 26: (CALL_B + CREEP, 0),
           27: (ANS, 0), 28: (ANS_B, 0)}
    for b, (ph, _) in DBL.items():
        imit = b == 17
        for st, ln, m, *v in ph:
            vv = 0.8 * (v[0] if v else 1.0) * (1.05 if imit else 1.0)
            s.add("strings_lead", X.strings([m + 12], s.dur(b, st, ln) * (0.92 if imit else 0.85), vv,
                                            attack=0.02 if imit else 0.012, release=0.16 if imit else 0.12,
                                            players=4, seed=b * 50 + st, bright=1.1), s.t(b, st))
            s.note("strings_lead", s.t(b, st), m + 12, s.dur(b, st, ln), vv)
    s.cue(s.t(17, 2), "imitation", "the strings answer the lead's call (the conversation)", 2)

    # ------------------------------------------------------------ brass (3+3+2 stabs: demands, police)
    for x, ln in ((0, 2.5), (3, 2.5), (6, 1.5), (8, 2.5), (11, 2.5), (14, 1.5)):
        # b9 step 14 (D9) is short and drops the top E5, which sat on the lead's CREEP D#5
        brass(s, 9, x, 1 if x == 14 else ln, 0.85 if x % 8 == 0 else 0.75, seed=90 + x,
              voicing=[66, 69, 72] if x == 14 else None)
        brass(s, 20, x, ln, 0.85 if x % 8 == 0 else 0.75, seed=200 + x)
    s.cue(s.t(9, 0), "brass", "brass stabs 3+3+2: the demands", 2)
    s.cue(s.t(20, 0), "brass", "brass stabs 3+3+2: the police prepare", 2)
    s.cue(s.t(27, 0), "brass", "brass stabs 3+3+2: the rescue (climax)", 2)
    brass(s, 11, 0, 3, 0.8, seed=110, voicing=[64, 68, 74])       # no G5 a semitone under the lead's G#5
    for x in (12, 14):
        brass(s, 23, x, 1.6, 0.8, seed=230 + x)
    brass(s, 25, 0, 3, 0.95, seed=250)
    # the climax is the peak: the 3+3+2 answer on b25 (second half: the first half's step 6 would sit on the
    # CALL's D#5) and the whole figure on b27 (Dm9 under ANS: every stab is a unison or under the lead)
    for x, ln in ((8, 2.5), (11, 2.5), (14, 1.5)):
        brass(s, 25, x, ln, 0.85 if x == 8 else 0.78, seed=258 + x)
    for x, ln in ((0, 2.5), (3, 2.5), (6, 1.5), (8, 2.5), (11, 2.5), (14, 1.5)):
        brass(s, 27, x, ln, 0.85 if x % 8 == 0 else 0.78, seed=270 + x)
    brass(s, 26, 0, 2, 0.7, seed=260)
    brass(s, 28, 0, 2, 0.7, seed=280, voicing=[64, 68, 74])       # no G5 a semitone under the lead's G#5

    # ------------------------------------------------------------ the rotary dial (b21: she calls the Prime Minister)
    for kind, x, *a in (("wind", 0, 1.8), ("clk", 2), ("clk", 3), ("clk", 4), ("wind", 5, 1.8), ("clk", 7),
                        ("clk", 8), ("wind", 9, 1.8), ("clk", 11), ("clk", 12), ("clk", 13), ("clk", 14),
                        ("clk", 15)):
        t = s.t(21, x)
        if kind == "wind":
            s.add("dial", X.dial_wind(s.dur(21, x, a[0]) * 0.95, 0.85, seed=21 + x), t, pan=-0.15)
        else:
            s.add("dial", X.dial_click(1.0, idx=210 + x), t, pan=-0.15)
        s.event("dial", t, 1.0, kind=kind)
    s.cue(s.t(21, 0), "dial", "rotary dial on the 16th grid: she calls the Prime Minister", 3)

    # ------------------------------------------------------------ the telephone
    ring(s, 0, 0, 4, 1.0, 1, label="ring on the first downbeat (attention grab)", strength=3)
    ring(s, 1, 12, 3.4, 0.95, 2, label="stop: the ring alone before the title", strength=3)
    ring(s, 3, 8, 4, 0.8, 6, label="the phone answers the lead's call")
    ring(s, 5, 14, 2.0, 0.55, 9, lo=80)
    ring(s, 8, 0, 4, 0.85, 11, label="DROP: the ring (the alarm)", strength=3)
    ring(s, 22, 0, 4, 0.9, 13, label="the call connects", strength=3)
    ring(s, 26, 8, 4, 0.8, 15, label="the phone answers the lead's call (climax)")
    ring(s, 29, 0, 4, 0.9, 17, label="the ending: the ring on the downbeat, as at 0 s", strength=3)
    ring(s, 30, 12, 3.4, 0.95, 19, label="stop: the ring alone before the final hit", strength=3)
    ring(s, 31, 0, 4, 0.85, 21, label="final hit ring")
    ring(s, 32, 12, 3.4, 0.9, 23, tail=0.35, label="stop: the ring alone -> loops into the ring at 0.000 s",
         strength=3)

    # ------------------------------------------------------------ impacts
    impact(s, 2, idx=2)                                     # title
    impact(s, 6, crash=0.9, sub=0.95, idx=6)                # the gunshot accent
    t6 = s.t(6, 0)
    s.add("clap", I.clap(1.0, idx=66, tail=0.2, tone=1100), t6)
    s.event("clap", t6, 1.0, kind="gunshot")
    s.cue(t6, "GUNSHOT", "gunshot accent: crash + sub + clap on the payoff downbeat", 3)
    impact(s, 8, idx=8)                                     # drop
    impact(s, 16, crash=0.7, sub=0, idx=16)                 # the groove returns
    impact(s, 20, crash=0.6, sub=0.6, idx=20)               # the police
    impact(s, 25, crash=0.95, sub=0.9, idx=25)              # rescue climax
    impact(s, 31, idx=31)                                   # final hit
    s.final_t = t31

    # ------------------------------------------------------------ cue sheet
    for b, kind, lab, st in ((2, "TITLE", "title accent: rip -> crash + sub + string stab + lead call", 3),
                             (3, "section", "the 1973 morning", 2),
                             (8, "DROP", "drop: trapped", 3),
                             (12, "section", "night falls: lighter kit, the call in augmentation", 3),
                             (14, "JACKET", "A major 9 + string swell: the jacket", 3),
                             (15, "CONFUSION", "E7#9: the countermelody slips G# -> G", 2),
                             (16, "section", "the groove returns: trust", 3),
                             (20, "section", "the twist: police brass", 3),
                             (25, "CLIMAX", "the rescue: crash + sub + stab + brass, everything", 3),
                             (29, "section", "the ending: the opening bed returns", 3),
                             (31, "FINAL", "final hit: Am(add9) + ring", 3),
                             (32, "loop", "the bed re-enters for the loop", 2)):
        s.cue(s.t(b, 0), kind, lab, st)
    for b, x in ((5, 12), (24, 12)):
        s.cue(s.t(b, x), "STOP", "stop-time (0.45 s)", 3)
    for b in range(NB):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-1.5),
    "bass": dict(g=0.5, sc=4.0, rel=0.07, eq=((125, 0.9, -1.5), (260, 1.0, -3.5))),
    "clap": dict(g=-2.0, plate=-13, room=-14),
    "snare": dict(g=-7.0, plate=-16, room=-14),
    "hat": dict(g=-11.0),
    "ohat": dict(g=-10.0, sc=3.0, rel=0.1),
    "shaker": dict(g=-17.0),
    "tamb": dict(g=-17.0),
    "conga": dict(g=-12.0, room=-12, hp=90),
    "syndrum": dict(g=-13.5, plate=-12, hp=80),
    "tom": dict(g=-11.0, room=-12, plate=-18, hp=60),
    "heart": dict(g=-8.0, room=-18),
    "guitar": dict(g=-9.0, sc=2.0, rel=0.08, room=-15, plate=-20, hp=180, eq=((300, 1.0, -2.0),)),
    "gtr2": dict(g=-13.0, sc=2.0, rel=0.08, room=-15, plate=-21, hp=150, eq=((300, 1.0, -2.0), (2600, 1.2, -1.5))),
    "strings": dict(g=-9.0, sc=4.0, rel=0.18, chorus=0.45, hall=-10, plate=-16, hp=200),
    "strings_lead": dict(g=-10.0, sc=2.0, chorus=0.35, hall=-12, hp=300),
    "rip": dict(g=-6.0, hall=-12, chorus=0.4),
    "lead": dict(g=-3.0, sc=2.5, rel=0.12, dly=-15, plate=-15, hall=-21, tape=1.15),
    "brass": dict(g=-12.0, sc=2.5, rel=0.1, chorus=0.3, plate=-16, hall=-20, hp=200, eq=((2800, 1.2, -2.0),)),
    "dial": dict(g=-9.0, room=-14, hp=400),
    "phone": dict(g=-12.0, plate=-14, dly=-18),
    "impact": dict(g=-7.0),
    "crash": dict(g=-13.0, hall=-18),
}
DELAY = 0.75 * 60 / 132
