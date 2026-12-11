"""THE BOY WHO CHANGED MEDICINE — 1922 : the full score.

134 BPM · 4/4 · light 16th swing (0.535) · A minor -> A major · 35 bars = 62.687 s · loops bar 35 -> bar 1.

THE HOOK ("Heartbeat Riff", chosen in the hook lab: hook_lab/HOOK_LAB.md)
    bar 1  Am  F    . . E5 . E5 A5 — — E5 . G5 . F5 — — —     the core cell (E5 16th + A5 dotted 8th, a 4th up)
    bar 2  G   C    . . D5 . D5 G5 — — D5 . F5 . E5 — — —     is a heartbeat: lub-DUB.  Each bar is the previous
    bar 3  F   Dm   . . C5 . C5 F5 — — C5 . E5 . D5 — — —     one a step lower (falling ill) ...
    bar 4  E        B4 — — C5 — — D5 — E5 — — — — — — —      ... and the call climbs back to E5 (a question).
    answer bar 4 (E | Am): . . B4 . B4 E5 — — D5 . C5 . A4 — — —   the sequence takes one more step down, home.
  In A major (finale) the same riff runs over A F#m | G D | F#m D | E, and the answer climbs to A5 instead of
  falling to A4: same melody, opposite fate.

SECTIONS (bar numbers from 1, as in the cue sheet; code uses 0-based bars)
   1- 2  HOOK       0.000- 3.582  riff on a 1922 "gramophone" upright + an exposed heartbeat; room for narration
   3- 9  GROOVE     3.582-16.119  violin riff, stride piano, offbeat bass, 3+3+2 pizzicato; bar 9 = stop-time
                                  whose silence is filled by the heartbeat
  10-17  DISEASE   16.119-30.448  piano riff + violin lament; the riff shrinks (4ths -> 3rds), Bb "wrong note",
                                  heartbeat races (every beat) in bars 16-17
  18-23  DECLINE   30.448-41.194  spiccato 3+3+2 ostinato, the hook in low piano octaves, Am-Bb (Phrygian), rolling
                                  bass; the heartbeat weakens and stops on bar 23
  24-27  INSULIN   41.194-48.358  filtered pulse, the hook reborn on glockenspiel (insulin crystal) over F-G-A:
                                  the first F# and C#; the heart restarts beat by beat; snare/timpani build,
                                  piano glissando into ...
  28-35  HOPE      48.358-62.687  the riff in A major, violins in octaves, ghost-kick "lub-dub" groove, unison
                                  stop-time riff (bar 34), final A on a plagal IV-I "amen" (60.896 s), a calm
                                  heartbeat, loop.
"""
import numpy as np
from dsp import SIX, BAR, BEAT, t16, N_BARS

NOTE = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8,
        "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def nm(s):
    p = s[:2] if len(s) > 2 and s[1] in "#b" else s[:1]
    return 12 * (int(s[len(p):]) + 1) + NOTE[p]


def mel(spec, shift=0):
    out = []
    for tok in spec.split():
        p, d, n = tok.split(":")
        out.append((float(p), float(d), nm(n) + shift))
    return out


# ------------------------------------------------------------------------------------------------ material
H = {
    "H1": "2:2:E5 4:1:E5 5:3:A5 8:2:E5 10:2:G5 12:4:F5",
    "H2": "2:2:D5 4:1:D5 5:3:G5 8:2:D5 10:2:F5 12:4:E5",
    "H3": "2:2:C5 4:1:C5 5:3:F5 8:2:C5 10:2:E5 12:4:D5",
    "H4q": "0:3:B4 3:3:C5 6:2:D5 8:8:E5",
    "H4a": "2:2:B4 4:1:B4 5:3:E5 8:2:D5 10:2:C5 12:4:A4",
    "H4dark": "0:3:Bb4 3:3:C5 6:2:D5 8:8:E5",
    # disease variations: the lub-dub leap shrinks to a third, the line sinks
    "V1": "2:2:F5 4:1:F5 5:3:A5 8:2:F5 10:2:E5 12:4:D5",
    "V2": "2:2:E5 4:1:E5 5:3:A5 8:2:E5 10:2:D5 12:4:C5",
    "V3": "2:2:D5 4:1:D5 5:3:F5 8:2:D5 10:2:C5 12:2:Bb4 14:2:D5",
    "V4": "0:4:G#4 4:2:B4 6:2:D5 8:4:F5 12:4:E5",
    # lament counter-line (violin, long sighs) under the piano riff
    "L1": "0:6:C6 6:2:B5 8:8:A5",
    "L2": "0:6:B5 6:2:A5 8:8:G5",
    "L3": "0:6:A5 6:2:G5 8:8:F5",
    "L4": "0:8:Bb5 8:8:G#5",
    # A major
    "M1": "2:2:E5 4:1:E5 5:3:A5 8:2:E5 10:2:G#5 12:4:F#5",
    "M2": "2:2:D5 4:1:D5 5:3:G5 8:2:D5 10:2:F#5 12:4:E5",
    "M3": "2:2:C#5 4:1:C#5 5:3:F#5 8:2:C#5 10:2:E5 12:4:D5",
    "M4q": "0:3:B4 3:3:C#5 6:2:D5 8:8:E5",
    "M4up": "2:2:B4 4:1:B4 5:3:E5 8:2:F#5 10:2:G#5 12:4:A5",
    # insulin: the riff an octave up on glockenspiel, brightening bar by bar
    "G1": "2:2:E6 4:1:E6 5:3:A6 8:2:E6 10:2:G6 12:4:F6",
    "G2": "2:2:D6 4:1:D6 5:3:G6 8:2:D6 10:2:F#6 12:4:E6",
    "G3": "2:2:C#6 4:1:C#6 5:3:F#6 8:2:C#6 10:2:E6 12:4:D6",
}

# chord per half bar, bar index 0..34
CH = {}
_plan = [  # (first bar, [(c1, c2), ...])
    (0, [("Am", "F"), ("G", "C")]),
    (2, [("Am", "F"), ("G", "C"), ("F", "Dm"), ("E", "E"), ("Am", "F"), ("G", "C"), ("Dm", "E")]),
    (9, [("Am", "F"), ("G", "C"), ("F", "Dm"), ("Bb", "E"), ("Dm", "Dm"), ("Am", "Am"), ("Bb", "Bb"), ("E7", "E7")]),
    (17, [("Am", "Am"), ("Bb", "Bb"), ("Am", "Am"), ("Bb", "Bb"), ("Dm", "Dm"), ("E7", "E7")]),
    (23, [("Fmaj7", "Fmaj7"), ("G", "G"), ("Asus4", "A"), ("E7sus", "E7")]),
    (27, [("A", "F#m"), ("G", "D"), ("F#m", "D"), ("E", "E"), ("A", "F#m"), ("G", "D"), ("E", "D"), ("A", "A")]),
]
for b0, lst in _plan:
    for i, c in enumerate(lst):
        CH[b0 + i] = c
assert sorted(CH) == list(range(N_BARS)), sorted(CH)

# voicings
VO = {"Am": [57, 60, 64], "F": [57, 60, 65], "G": [55, 59, 62], "C": [55, 60, 64], "Dm": [57, 62, 65],
      "E": [56, 59, 64], "E7": [56, 62, 64], "Bb": [58, 62, 65], "A": [57, 61, 64], "F#m": [57, 61, 66],
      "D": [57, 62, 66], "Fmaj7": [57, 60, 64], "Asus4": [57, 62, 64], "E7sus": [57, 62, 64]}
ROOT = {"Am": 33, "A": 33, "Asus4": 33, "F": 29, "Fmaj7": 29, "G": 31, "C": 36, "Dm": 38, "D": 38, "E": 40,
        "E7": 40, "E7sus": 40, "Bb": 34, "F#m": 30}
PCS = {k: sorted(set(m % 12 for m in v + [ROOT[k]])) for k, v in VO.items()}
PCS["E7"] = [4, 8, 11, 2]
PCS["Fmaj7"] = [5, 9, 0, 4]
PCS["E7sus"] = [4, 9, 11, 2]
# chord NAMES for the beat map / cue sheet (CH drives the arrangement and stays as composed). Bar 23 is played
# as a G#dim7 arpeggio over the E pedal (E G# B D F): an E7(b9), the dominant the insulin section resolves.
LABEL = dict(CH)
LABEL[22] = ("E7b9", "E7b9")
PCS["E7b9"] = [4, 8, 11, 2, 5]

SECTIONS = [(0, "HOOK", "riff on a 1922 gramophone piano + heartbeat; narration space"),
            (2, "GROOVE", "violin riff, stride piano, offbeat bass, 3+3+2 pizzicato"),
            (9, "DISEASE", "piano riff + violin lament; the riff shrinks; Bb wrong note; heartbeat races"),
            (17, "DECLINE", "spiccato ostinato, hook in low piano octaves, Am-Bb Phrygian; heartbeat fades"),
            (23, "INSULIN", "hook reborn on glockenspiel; F-G-A brightening; heart restarts; build"),
            (27, "HOPE", "riff in A major, violins in octaves; unison stop-time; plagal final A; loop")]


def T(bar, pos):
    return t16(bar * 16 + pos)


def chord_at(bar, pos):
    c = CH[bar]
    return c[0] if pos < 8 else c[1]


def chord_tone_below(m, chord, min_gap=3):
    pcs = PCS[chord]
    for x in range(m - min_gap, m - 10, -1):
        if x % 12 in pcs:
            return x
    return m - 12


# ------------------------------------------------------------------------------------------------ build
def build(seed=1922):
    rng = np.random.default_rng(seed)
    hj = lambda ms: float(rng.normal(0, ms / 1000.0))
    K = ["violin", "violin2", "spicc", "cello", "piano", "piano_intro", "pizz", "upbass", "bass", "sub", "glock",
         "kick", "kick_lp", "ghost", "clap", "snare", "roll", "hat", "ohat", "shaker", "tamb", "wood", "crash",
         "timp", "frame", "heart", "gliss"]
    E = {k: [] for k in K}
    M = []

    def mark(t, cat, label, **kw):
        M.append(dict(t=round(float(t), 4), cat=cat, label=label, **kw))

    # ---------------------------------------------------------------- violin phrases
    def violin_phrase(bar, spec, inst="violin", vel=0.85, shift=0, harmony=False, orn=False, tag=None,
                      mark_it=True, art_override=None):
        prev = None
        notes = mel(H[spec] if spec in H else spec, shift)
        for i, (p, d, m) in enumerate(notes):
            if harmony:
                m = chord_tone_below(m, chord_at(bar, min(p, 15)))
            t = T(bar, p) + hj(5)
            if art_override:
                art = art_override
            elif d <= 1:
                art = "marcato"
            elif p % 4 == 1 and d >= 3:
                art = "accent"                 # the DUB of the lub-dub: the hook's leap
            elif d >= 4:
                art = "legato" if prev is not None and abs(prev - m) <= 2 else "detache"
            else:
                art = "detache"
            dur = d * SIX * {"marcato": 0.7, "accent": 0.96, "detache": 0.9, "legato": 1.0, "spiccato": 0.5,
                             "tremolo": 1.0}[art]
            v = vel * (1.07 if art == "accent" else 1.0) * rng.uniform(0.95, 1.03)
            ev = dict(t=t, dur=dur, midi=m, vel=v, art=art, glide=prev if art == "legato" else None)
            if orn and art == "accent":        # folk grace note from above into the leap
                g = m + 2
                E[inst].append(dict(t=t - 0.05, dur=0.045, midi=g, vel=v * 0.75, art="detache"))
                ev["glide"] = g
                ev["art"] = "legato"
            E[inst].append(ev)
            if mark_it:
                mark(T(bar, p), "melody", f"{inst} {spec} note", midi=m, dur=round(d * SIX, 3),
                     strength=2 if art == "accent" or p in (5, 8, 12) else 1, phrase=tag or spec)
            prev = m

    def piano_line(bar, spec, vel=0.6, shift=0, octaves=(0,), inst="piano", legato=1.0, mark_it=False):
        for p, d, m in mel(H[spec] if spec in H else spec, shift):
            for o in octaves:
                E[inst].append(dict(t=T(bar, p) + hj(4), dur=d * SIX * legato, midi=m + o,
                                    vel=vel * rng.uniform(0.93, 1.05) * (1.0 if o == 0 else 0.82)))
            if mark_it:
                mark(T(bar, p), "piano_melody", f"piano {spec}", midi=m, strength=2 if p % 4 == 1 else 1)

    def stride(bar, vel=0.62, chord_vel=0.48, with_bass=True, pedal=False):
        """1920s stride left hand: bass note on beats 1 and 3, chord on beats 2 and 4."""
        for half in (0, 1):
            c = CH[bar][half]
            r = ROOT[c] + 12
            if with_bass:
                b1 = r if half == 0 else (r + 7 - 12 if r + 7 > 50 else r + 7)
                E["piano"].append(dict(t=T(bar, half * 8) + hj(4), dur=SIX * 3.2, midi=b1, vel=vel))
                E["piano"].append(dict(t=T(bar, half * 8) + hj(4) + 0.004, dur=SIX * 3.2, midi=b1 - 12, vel=vel * 0.7))
            for k, m in enumerate(VO[c]):
                E["piano"].append(dict(t=T(bar, half * 8 + 4) + hj(3) + k * 0.003, dur=SIX * 1.7, midi=m,
                                       vel=chord_vel * rng.uniform(0.92, 1.05), pedal=pedal))
            mark(T(bar, half * 8 + 4), "piano_chord", f"stride chord {c}", strength=1)

    def pizz_332(bar, vel=0.5, octave=12):
        """pizzicato strings in 3+3+2 per half bar: broken chord tones, top note accented."""
        for half in (0, 1):
            c = CH[bar][half]
            vo = [m + octave for m in VO[c]]
            for k, p in enumerate((0, 3, 6)):
                pos = half * 8 + p
                notes = [vo[[0, 1, 2][k]]] if k < 2 else vo[1:]
                for j, m in enumerate(notes):
                    E["pizz"].append(dict(t=T(bar, pos) + hj(3) + j * 0.006, midi=m,
                                          vel=vel * (1.15 if p == 0 else (0.85 if p == 3 else 1.0)) *
                                          rng.uniform(0.9, 1.08)))
                mark(T(bar, pos), "pizz", f"pizz 3+3+2 {c}", strength=1)

    def drums(bar, kick=True, clap=True, hats="closed", shaker=True, tamb=None, ghost=False, wood=False,
              lv=1.0):
        for beat in range(4):
            p = beat * 4
            if kick:
                E["kick"].append(dict(t=T(bar, p), vel=lv * (1.0 if beat in (0, 2) else 0.96)))
                mark(T(bar, p), "kick", f"kick {bar + 1}.{beat + 1}", strength=2 if beat == 0 else 1)
            if ghost and beat in (0, 2):       # the heartbeat in the kick: lub (kick) - dub (ghost) 3 16ths later
                E["ghost"].append(dict(t=T(bar, p + 3), vel=0.5 * lv))
                mark(T(bar, p + 3), "ghost_kick", "ghost kick (dub)", strength=1)
        if clap:
            for p in (4, 12):
                E["clap"].append(dict(t=T(bar, p) + hj(1.5), vel=lv))
                E["snare"].append(dict(t=T(bar, p) + hj(1.5) + 0.002, vel=0.35 * lv))
                mark(T(bar, p), "clap", f"clap {bar + 1}.{p // 4 + 1}", strength=2)
        for p in range(16):
            if p % 4 == 2:
                if hats == "closed":
                    E["hat"].append(dict(t=T(bar, p) + hj(2), vel=0.75 * rng.uniform(0.9, 1.1)))
                elif hats == "open":
                    E["ohat"].append(dict(t=T(bar, p) + hj(2), vel=0.6 * rng.uniform(0.9, 1.1)))
                if hats:
                    mark(T(bar, p), "hat", "offbeat hat", strength=0)
            if shaker:
                E["shaker"].append(dict(t=T(bar, p) + hj(3), vel=(0.8 if p % 2 == 0 else 0.5) *
                                        rng.uniform(0.85, 1.1) * shaker))
        if tamb == "backbeat":
            for p in (4, 12):
                E["tamb"].append(dict(t=T(bar, p) + hj(3), vel=0.6))
        elif tamb == "8ths":
            for p in (2, 6, 10, 14):
                E["tamb"].append(dict(t=T(bar, p) + hj(3), vel=0.55 * rng.uniform(0.9, 1.1)))
        elif tamb == "16ths":
            for p in range(16):
                E["tamb"].append(dict(t=T(bar, p) + hj(3), vel=(0.6 if p % 4 == 2 else 0.32) * rng.uniform(0.85, 1.1)))
        if wood:
            for p in wood:
                E["wood"].append(dict(t=T(bar, p) + hj(2), vel=0.55))
                mark(T(bar, p), "woodblock", "woodblock", strength=1)

    def bass_bar(bar, style="pah", vel=1.0, skip=()):
        for p in range(16):
            if p in skip:
                continue
            c = chord_at(bar, p)
            r = ROOT[c]
            if style == "pah":
                if p % 4 == 2:
                    E["bass"].append(dict(t=T(bar, p), dur=SIX * 1.45, midi=r, vel=vel))
                elif p == 15 and bar % 2 == 1:
                    E["bass"].append(dict(t=T(bar, p), dur=SIX * 0.7, midi=r + 12, vel=0.7 * vel))
            elif style == "push":
                if p % 4 == 2 or p in (7, 15):
                    E["bass"].append(dict(t=T(bar, p), dur=SIX * (1.4 if p % 4 == 2 else 0.7),
                                          midi=r + (12 if p == 15 else 0), vel=vel * (1.0 if p % 4 == 2 else 0.75)))
            elif style == "roll":
                if p % 4 == 0:
                    continue
                pop = (p in (7, 15)) and bar % 2 == 1
                E["bass"].append(dict(t=T(bar, p), dur=SIX * 0.78, midi=r + (12 if pop else 0),
                                      vel=vel * (1.0 if p % 4 == 2 else 0.72), style="roll"))

    def upbass(bar, vel=0.6):
        """acoustic pizzicato double bass on beats 1 and 3 (the 1920s band's bass player)."""
        for half in (0, 1):
            c = CH[bar][half]
            r = ROOT[c] + 12
            E["upbass"].append(dict(t=T(bar, half * 8) + hj(3), midi=r, vel=vel, decay=0.5))

    def heart(bar, pos, vel, dub=1.0, gap=3, label="heartbeat"):
        E["heart"].append(dict(t=T(bar, pos), vel=vel, dub=dub, gap=T(bar, pos + gap) - T(bar, pos)))
        mark(T(bar, pos), "heartbeat_lub", label, strength=2 if vel > 0.6 else 1, vel=round(vel, 2))
        if dub > 0.05:
            mark(T(bar, pos + gap), "heartbeat_dub", label + " (dub)", strength=1, vel=round(vel * dub, 2))

    # ================================================================= 1-2  HOOK (0.000 - 3.582)
    for bar, spec in ((0, "H1"), (1, "H2")):
        piano_line(bar, spec, vel=0.62, inst="piano_intro", legato=1.05, mark_it=True)
        for half in (0, 1):
            c = CH[bar][half]
            r = ROOT[c] + 12
            for k, m in enumerate([r, r + 7 if c != "C" else r + 7, VO[c][1]]):
                E["piano_intro"].append(dict(t=T(bar, half * 8) + k * 0.012 + hj(3), dur=SIX * 7.5, midi=m,
                                             vel=0.42 - 0.05 * k, pedal=True))
        heart(bar, 0, 0.95)
        heart(bar, 8, 0.85)
        for p in (0, 8):
            E["upbass"].append(dict(t=T(bar, p) + hj(2), midi=ROOT[chord_at(bar, p)] + 12, vel=0.42, decay=0.55))
    E["cello"].append(dict(t=0.0, dur=BAR * 2 - 0.05, midi=45, vel=0.32, art="legato", vib=0.3))
    for k, p in enumerate((12, 13, 14, 15)):                        # pickup into the groove
        E["roll"].append(dict(t=T(1, p), vel=0.22 + 0.13 * k))
    mark(T(1, 12), "fill", "rope-snare pickup into the groove", strength=2)

    # ================================================================= 3-9  GROOVE (3.582 - 16.119)
    lead = {2: "H1", 3: "H2", 4: "H3", 5: "H4q", 6: "H1", 7: "H2"}
    for bar in range(2, 9):
        if bar in lead:
            violin_phrase(bar, lead[bar], vel=0.82 if bar < 6 else 0.86, orn=bar == 6, tag="hook")
        if bar in (6, 7):
            violin_phrase(bar, lead[bar], inst="violin2", vel=0.55, harmony=True, mark_it=False)
            piano_line(bar, lead[bar], vel=0.42, shift=-12)
        if bar < 8:
            stride(bar)
            drums(bar, shaker=0.0 if bar < 4 else 1.0, tamb="backbeat" if bar >= 6 else None,
                  wood=(15,) if bar % 2 == 1 else False)
            bass_bar(bar, "pah")
            upbass(bar, 0.5)
            if bar >= 4:
                pizz_332(bar, 0.45)
            heart(bar, 0, 0.42)
            heart(bar, 8, 0.38)
    E["crash"].append(dict(t=T(2, 0), vel=0.8))
    E["sub"].append(dict(t=T(2, 0), vel=0.85))
    mark(T(2, 0), "IMPACT", "GROOVE ENTRY: kick, bass, crash, sub drop", strength=3)
    # bar 9 (index 8): STOP-TIME. 3+3+2 band stabs, then the heartbeat alone in the silence, then a pickup
    for p, c, m in ((0, "Dm", 74), (3, "Dm", 77), (6, "E", 80)):
        t = T(8, p)
        E["kick"].append(dict(t=t, vel=1.0))
        for x in VO[c]:
            E["piano"].append(dict(t=t + hj(2), dur=SIX * 2.4, midi=x, vel=0.62))
            E["pizz"].append(dict(t=t + hj(2), midi=x + 12, vel=0.6))
        E["piano"].append(dict(t=t, dur=SIX * 2.4, midi=ROOT[c] + 12, vel=0.7))
        E["bass"].append(dict(t=t, dur=SIX * (2.2 if p < 6 else 1.0), midi=ROOT[c], vel=1.0))
        E["violin"].append(dict(t=t + hj(3), dur=SIX * (2.6 if p < 6 else 1.2), midi=m, vel=0.92,
                                art="marcato" if p < 6 else "accent"))
        E["clap"].append(dict(t=t, vel=0.85 if p < 6 else 1.0))
        mark(t, "STAB", f"stop-time stab {c}", strength=3, midi=m)
    mark(T(8, 7), "STOP", "stop-time silence: only the heartbeat (0.56 s)", strength=3)
    heart(8, 8, 0.95, label="heartbeat alone in the stop")
    for k, p in enumerate((12, 13, 14, 15)):
        E["roll"].append(dict(t=T(8, p), vel=0.3 + 0.14 * k))
    E["gliss"].append(dict(t=T(8, 12), dur=T(9, 0) - T(8, 12), lo=64, hi=81, vel=0.38))
    mark(T(8, 12), "fill", "snare pickup + piano run into DISEASE", strength=2)

    # ================================================================= 10-17  DISEASE (16.119 - 30.448)
    plead = {9: "H1", 10: "H2", 11: "H3", 12: "H4dark"}
    lament = {9: "L1", 10: "L2", 11: "L3", 12: "L4"}
    vlead = {13: "V1", 14: "V2", 15: "V3", 16: "V4"}
    for bar in range(9, 17):
        if bar in plead:
            piano_line(bar, plead[bar], vel=0.66, octaves=(0, -12), mark_it=True)
            violin_phrase(bar, lament[bar], vel=0.74, tag="lament")
            stride(bar, vel=0.55, chord_vel=0.4)
        else:
            violin_phrase(bar, vlead[bar], vel=0.86, tag="disease variation")
            piano_line(bar, vlead[bar], vel=0.4, shift=-12)
            # syncopated block chords 3+3+2 in the right hand, octave bass on 1 and 3
            for p in (0, 3, 6, 8, 11, 14):
                c = chord_at(bar, p)
                for k, m in enumerate(VO[c]):
                    E["piano"].append(dict(t=T(bar, p) + hj(3) + k * 0.003, dur=SIX * 1.6, midi=m,
                                           vel=(0.5 if p in (0, 8) else 0.42) * rng.uniform(0.93, 1.05)))
            for p in (0, 8):
                r = ROOT[chord_at(bar, p)] + 12
                E["piano"].append(dict(t=T(bar, p) + hj(3), dur=SIX * 3, midi=r, vel=0.55))
                E["piano"].append(dict(t=T(bar, p) + hj(3), dur=SIX * 3, midi=r - 12, vel=0.42))
            c = CH[bar][0]
            sus = {"Dm": 65, "Am": 64, "Bb": 65, "E7": 68}[c]
            E["violin2"].append(dict(t=T(bar, 0), dur=BAR * 0.97, midi=sus, vel=0.42, art="tremolo"))
        drums(bar, hats="closed", tamb="8ths" if bar < 13 else "16ths", ghost=False,
              wood=(0, 3, 6, 8, 11, 14) if bar >= 13 else ((15,) if bar % 2 == 1 else False))
        bass_bar(bar, "push")
        upbass(bar, 0.45)
        pizz_332(bar, 0.42 if bar < 13 else 0.48)
        if bar < 15:
            heart(bar, 0, 0.42)
            heart(bar, 8, 0.38)
        else:                                       # racing heart: every beat, shorter gap
            for p in (0, 4, 8, 12):
                heart(bar, p, 0.3 if p % 8 == 0 else 0.24, gap=2, label="racing heartbeat")
    E["sub"].append(dict(t=T(9, 0), vel=0.6))
    mark(T(9, 0), "IMPACT", "DISEASE: piano takes the riff, violin lament", strength=3)
    mark(T(12, 0), "harmony", "Bb: the 'wrong note' (Phrygian b2) enters", strength=2)
    mark(T(13, 0), "section_detail", "the riff shrinks: lub-dub leap of a 3rd; woodblock clock", strength=2)
    mark(T(15, 0), "section_detail", "heartbeat races (every beat)", strength=2)
    for k, p in enumerate(range(8, 16)):          # fill into DECLINE
        E["roll"].append(dict(t=T(16, p), vel=0.2 + 0.08 * k))
    E["timp"].append(dict(t=T(16, 0), dur=BAR, midi=40, vel=0.55))
    mark(T(16, 8), "fill", "snare fill + timpani swell into DECLINE", strength=2)

    # ================================================================= 18-23  DECLINE (30.448 - 41.194)
    OST = {"Am": [81, 76, 76, 84, 76, 76, 83, 76, 81, 76, 76, 88, 76, 76, 84, 76],
           "Bb": [82, 77, 77, 86, 77, 77, 84, 77, 82, 77, 77, 89, 77, 77, 86, 77],
           "Dm": [81, 77, 77, 86, 77, 77, 84, 77, 81, 77, 77, 89, 77, 77, 86, 77]}
    low_riff = {17: "H1", 18: "H2", 19: "H1", 20: "H2", 21: "H3"}
    v2line = {17: "0:16:E4", 18: "0:16:F4", 19: "0:8:E4 8:8:G4", 20: "0:16:F4", 21: "0:16:A4"}
    for bar in range(17, 23):
        c = CH[bar][0]
        if bar < 22:
            for p in range(16):
                acc = p in (0, 3, 6, 8, 11, 14)
                E["spicc"].append(dict(t=T(bar, p) + hj(2.5), dur=SIX * 0.55, midi=OST[c][p],
                                       vel=(0.88 if acc else 0.55) * rng.uniform(0.95, 1.03),
                                       art="marcato" if acc else "spiccato"))
            mark(T(bar, 0), "melody", f"spiccato 3+3+2 ostinato on {c}", strength=2, phrase="ostinato")
            for p in (0, 3, 6, 8, 11, 14):
                mark(T(bar, p), "accent_332", "ostinato accent (3+3+2)", strength=1)
            piano_line(bar, low_riff[bar], vel=0.72, shift=-24, octaves=(0, 12), mark_it=True)
            violin_phrase(bar, v2line[bar], inst="violin2", vel=0.62, art_override="legato", mark_it=False)
            drums(bar, hats="open", tamb="16ths", ghost=False)
            for p in (3, 6, 11, 14):
                E["frame"].append(dict(t=T(bar, p) + hj(2), vel=0.55 if p in (6, 14) else 0.4))
            bass_bar(bar, "roll")
            # heartbeat weakens: quieter, the dub fading
            fade = 1 - (bar - 17) / 6
            heart(bar, 0, 0.42 * (0.55 + 0.45 * fade), dub=0.3 + 0.7 * fade, label="weakening heartbeat")
            if bar < 21:
                heart(bar, 8, 0.36 * (0.55 + 0.45 * fade), dub=0.3 + 0.7 * fade, label="weakening heartbeat")
        else:
            # bar 23 (index 22): the last bar before insulin: dim7 build, snare crescendo, kick stops on beat 4
            for k, m in enumerate([68, 71, 74, 77]):
                E["violin"].append(dict(t=T(bar, k * 3), dur=SIX * 3, midi=m + 12, vel=0.7 + 0.07 * k,
                                        art="tremolo"))
            E["violin2"].append(dict(t=T(bar, 0), dur=SIX * 12, midi=64, vel=0.55, art="tremolo"))
            for p in range(12):
                m = [56, 59, 62, 65][p % 4] + 12 * (p // 4)
                E["piano"].append(dict(t=T(bar, p) + hj(2), dur=SIX * 0.9, midi=m, vel=0.5 + 0.03 * p))
                E["piano"].append(dict(t=T(bar, p) + hj(2), dur=SIX * 0.9, midi=m - 12, vel=0.4 + 0.03 * p))
            for p in range(12):
                E["roll"].append(dict(t=T(bar, p), vel=0.25 + 0.055 * p))
                if p % 2 == 1:
                    E["roll"].append(dict(t=T(bar, p + 0.5), vel=0.2 + 0.05 * p))
            for beat in range(3):
                E["kick"].append(dict(t=T(bar, beat * 4), vel=1.0))
                mark(T(bar, beat * 4), "kick", f"kick {bar + 1}.{beat + 1}", strength=1)
            for p in range(12):
                if p % 4:
                    E["bass"].append(dict(t=T(bar, p), dur=SIX * 0.78, midi=40, vel=0.95, style="roll"))
            E["shaker"] += [dict(t=T(bar, p), vel=0.6) for p in range(12)]
            heart(bar, 0, 0.3, dub=0.15, label="the heartbeat fails")
            mark(T(bar, 0), "build", "dim7 build: tremolo, piano arpeggio, snare crescendo", strength=2)
            mark(T(bar, 12), "STOP", "kick stops: the boy is dying (beat 4 of bar 23)", strength=3)
        upbass(bar, 0.4)
    E["crash"].append(dict(t=T(17, 0), vel=0.75))
    E["sub"].append(dict(t=T(17, 0), vel=0.8))
    mark(T(17, 0), "IMPACT", "DECLINE: ostinato + hook in the low piano", strength=3)
    mark(T(21, 0), "section_detail", "Dm: the darkest point; the heartbeat loses its second beat", strength=2)

    # ================================================================= 24-27  INSULIN (41.194 - 48.358)
    # 24: F maj7, filtered pulse, the hook on glockenspiel; one weak heartbeat per bar
    # 25: G, the first F#; two heartbeats; 26: Asus4 -> A, the first C#; the heart beats every beat
    # 27: E7sus -> E7, full kick, snare + timpani build, violin scale, piano glissando into HOPE
    glock_line = {23: "G1", 24: "G2", 25: "G3"}
    for bar in (23, 24, 25):
        for p, d, m in mel(H[glock_line[bar]]):
            E["glock"].append(dict(t=T(bar, p) + hj(2), midi=m, vel=0.75 if p % 4 == 1 else 0.6))
            mark(T(bar, p), "glock", f"insulin motif (glockenspiel {glock_line[bar]})", midi=m,
                 strength=2 if p % 4 == 1 else 1)
    for bar in (23, 24):
        for beat in range(4):
            E["kick_lp"].append(dict(t=T(bar, beat * 4), vel=0.85, fc=150 if bar == 23 else 150 + 450 * beat / 3))
            mark(T(bar, beat * 4), "kick", "filtered kick (pulse under the treatment)", strength=1)
        for p in range(16):
            E["pizz"].append(dict(t=T(bar, p) + hj(1.5), midi=88 if bar == 23 else 90,
                                  vel=(0.16 + 0.012 * p + (0.12 if bar == 24 else 0)) * (1.2 if p % 4 == 0 else 1)))
        mark(T(bar, 0), "pizz", "pizzicato drip-ticks (16ths)", strength=1)
    # piano: soft pedalled chords (expressive, slightly spread like a real pianist)
    for bar, ch in ((23, [41, 48, 57, 60, 64]), (24, [43, 50, 59, 62, 66]), (25, [45, 52, 57, 62, 64])):
        for k, m in enumerate(ch):
            E["piano"].append(dict(t=T(bar, 0) + 0.018 * k, dur=SIX * 7.6, midi=m, vel=0.38 + 0.04 * (bar - 23),
                                   pedal=True))
        for k, m in enumerate(ch[1:]):
            E["piano"].append(dict(t=T(bar, 8) + 0.02 * k, dur=SIX * 7.6, midi=m + 12, vel=0.32 + 0.04 * (bar - 23),
                                   pedal=True))
    for k, m in enumerate([45, 52, 57, 61, 64]):                     # the A major chord: sus resolves at pos 8
        E["piano"].append(dict(t=T(25, 8) + 0.015 * k, dur=SIX * 7.6, midi=m + (12 if k else 0), vel=0.5,
                               pedal=True))
    violin_phrase(23, "0:16:A5", vel=0.62, art_override="legato", tag="insulin")
    violin_phrase(24, "0:16:B5", vel=0.7, art_override="legato", tag="insulin")
    violin_phrase(25, "0:8:D6 8:8:C#6", vel=0.8, tag="insulin: first C# (A major)")
    violin_phrase(23, "0:16:C5", inst="violin2", vel=0.38, art_override="legato", mark_it=False)
    violin_phrase(24, "0:16:D5", inst="violin2", vel=0.42, art_override="legato", mark_it=False)
    violin_phrase(25, "0:8:E5 8:8:E5", inst="violin2", vel=0.48, art_override="legato", mark_it=False)
    E["cello"].append(dict(t=T(23, 0), dur=BAR * 0.98, midi=41, vel=0.4, art="legato", vib=0.5))
    E["cello"].append(dict(t=T(24, 0), dur=BAR * 0.98, midi=43, vel=0.45, art="legato", vib=0.5))
    E["cello"].append(dict(t=T(25, 0), dur=BAR * 0.98, midi=45, vel=0.5, art="legato", vib=0.5))
    E["bass"].append(dict(t=T(23, 0), dur=BAR * 0.95, midi=29, vel=0.55, style="pad"))
    E["bass"].append(dict(t=T(24, 0), dur=BAR * 0.45, midi=31, vel=0.6, style="pad"))
    for p in (8, 10, 12, 14):
        E["bass"].append(dict(t=T(24, p), dur=SIX * 1.4, midi=31, vel=0.75))
    heart(23, 0, 0.7, dub=0.8, label="one weak heartbeat (insulin injected)")
    heart(24, 0, 0.72, label="heartbeat returns")
    heart(24, 8, 0.72, label="heartbeat returns")
    for p in (0, 4, 8, 12):
        heart(25, p, 0.62, gap=2, label="the heart restarts (every beat)")
    # bar 26 + 27 (index 25, 26): full kick returns, build
    for bar in (25, 26):
        kicks = (0, 4, 8, 12) if bar == 25 else (0, 4, 8)
        for p in kicks:
            E["kick"].append(dict(t=T(bar, p), vel=0.95))
            mark(T(bar, p), "kick", f"kick {bar + 1}.{p // 4 + 1}", strength=2 if p == 0 else 1)
        for p in (4, 12):
            if bar == 26 and p == 12:
                continue
            E["clap"].append(dict(t=T(bar, p), vel=0.85))
            mark(T(bar, p), "clap", f"clap {bar + 1}.{p // 4 + 1}", strength=2)
        bass_bar(bar, "roll", vel=0.9, skip=range(12, 16) if bar == 26 else ())
        for p in range(16 if bar == 25 else 12):
            E["shaker"].append(dict(t=T(bar, p) + hj(2), vel=0.7 if p % 2 == 0 else 0.45))
    E["crash"].append(dict(t=T(25, 8), vel=0.45))
    mark(T(25, 0), "IMPACT", "the kick returns; Asus4", strength=2)
    mark(T(25, 8), "IMPACT", "A MAJOR for the first time: the sus4 resolves to C# (hope)", strength=3)
    # bar 27: violin scale up, snare roll 8ths -> 16ths, timpani swell, piano glissando in the stop
    violin_phrase(26, "0:2:E5 2:2:F#5 4:2:G#5 6:2:A5 8:1:B5 9:1:C#6 10:1:D6 11:1:D#6 12:4:E6", vel=0.88,
                  tag="scale run into HOPE")
    violin_phrase(26, "0:4:G#4 4:4:B4 8:4:D5 12:4:E5", inst="violin2", vel=0.6, art_override="tremolo",
                  mark_it=False)
    for p in range(12):
        E["roll"].append(dict(t=T(26, p), vel=0.3 + 0.05 * p))
        if p >= 4:
            E["roll"].append(dict(t=T(26, p + 0.5), vel=0.25 + 0.05 * p))
    E["timp"].append(dict(t=T(26, 0), dur=T(26, 12) - T(26, 0), midi=40, vel=0.85))
    for p in (0, 4, 8):
        for k, m in enumerate([52, 56, 59, 62]):
            E["piano"].append(dict(t=T(26, p) + 0.003 * k, dur=SIX * 3.4, midi=m, vel=0.55 + 0.04 * p / 4))
        E["piano"].append(dict(t=T(26, p), dur=SIX * 3.4, midi=40, vel=0.6))
    E["gliss"].append(dict(t=T(26, 12), dur=T(27, 0) - T(26, 12), lo=57, hi=93, vel=0.55))
    heart(26, 0, 0.5, gap=2, label="strong heartbeat")
    heart(26, 4, 0.5, gap=2, label="strong heartbeat")
    heart(26, 8, 0.55, gap=2, label="strong heartbeat")
    mark(T(26, 0), "build", "violin scale + snare roll + timpani swell", strength=2)
    mark(T(26, 12), "STOP", "stop: piano glissando alone over the held E6 (0.45 s)", strength=3)

    # ================================================================= 28-35  HOPE (48.358 - 62.687)
    fin = {27: "M1", 28: "M2", 29: "M3", 30: "M4q", 31: "M1", 32: "M2"}
    for bar in range(27, 33):
        hi = 12 if bar >= 31 else 0
        violin_phrase(bar, fin[bar], vel=0.95, shift=hi, orn=bar in (27, 31), tag="HOPE hook (A major)")
        if bar < 31:
            violin_phrase(bar, fin[bar], inst="violin2", vel=0.66, harmony=True, mark_it=False)
        else:
            violin_phrase(bar, fin[bar], inst="violin2", vel=0.72, mark_it=False)   # unison an octave below
            for p, d, m in mel(H[fin[bar]], 12):
                E["glock"].append(dict(t=T(bar, p) + hj(2), midi=m, vel=0.38))
            piano_line(bar, fin[bar], vel=0.52, octaves=(0, -12))
        stride(bar, vel=0.68, chord_vel=0.52)
        drums(bar, hats="open", tamb="16ths", ghost=True, wood=(0, 3, 6, 8, 11, 14) if bar >= 31 else False)
        bass_bar(bar, "roll")
        upbass(bar, 0.55)
        pizz_332(bar, 0.5)
        heart(bar, 0, 0.5, label="healthy heartbeat")
        heart(bar, 8, 0.45, label="healthy heartbeat")
    for bar in (27, 31):
        E["crash"].append(dict(t=T(bar, 0), vel=0.9 if bar == 27 else 0.75))
    E["sub"].append(dict(t=T(27, 0), vel=1.0))
    mark(T(27, 0), "IMPACT", "HOPE DROP: the hook in A major, full band", strength=3)
    mark(T(31, 0), "IMPACT", "CLIMAX: violins in octaves, glockenspiel doubling", strength=3)
    # bar 34 (index 33): unison stop-time on the riff rhythm (E E E | F# G# A over E E E | E E D)
    for p, d, m in mel(H["M4up"], 12):
        t = T(33, p)
        c = "E" if p < 12 else "D"
        E["violin"].append(dict(t=t + hj(2), dur=d * SIX * 0.9, midi=m, vel=1.0,
                                art="accent" if d >= 3 else "marcato"))
        E["violin2"].append(dict(t=t + hj(2), dur=d * SIX * 0.9, midi=m - 12, vel=0.8,
                                 art="accent" if d >= 3 else "marcato"))
        E["kick"].append(dict(t=t, vel=1.0))
        E["clap"].append(dict(t=t, vel=0.9))
        E["bass"].append(dict(t=t, dur=d * SIX * 0.85, midi=ROOT[c], vel=1.0))
        for x in VO[c]:
            E["piano"].append(dict(t=t + hj(2), dur=d * SIX * 0.85, midi=x, vel=0.66))
            E["pizz"].append(dict(t=t + hj(2), midi=x + 12, vel=0.62))
        E["piano"].append(dict(t=t, dur=d * SIX * 0.85, midi=ROOT[c] + 12, vel=0.7))
        E["glock"].append(dict(t=t, midi=m + 12 if m + 12 <= 100 else m, vel=0.45))
        mark(t, "STAB", f"UNISON riff hit ({c})", midi=m, strength=3)
    heart(33, 0, 0.55, label="heartbeat under the unison hits")
    mark(T(33, 0), "STOP", "unison stop-time bar: the whole band plays the riff rhythm", strength=3)
    # bar 35 (index 34): FINAL HIT, A major, ring out, a calm heartbeat
    tf = T(34, 0)
    E["kick"].append(dict(t=tf, vel=1.0))
    E["clap"].append(dict(t=tf, vel=0.9))
    E["crash"].append(dict(t=tf, vel=1.0))
    E["sub"].append(dict(t=tf, vel=1.0))
    E["bass"].append(dict(t=tf, dur=BAR * 0.6, midi=33, vel=1.0))
    E["upbass"].append(dict(t=tf, midi=45, vel=0.75, decay=0.9))
    for k, m in enumerate([33, 45, 52, 57, 61, 64, 69, 73, 76]):
        E["piano"].append(dict(t=tf + 0.008 * k, dur=BAR * 0.92, midi=m, vel=0.78, pedal=True))
    for m, v in ((69, 0.9), (76, 0.85), (81, 1.0)):
        E["violin"].append(dict(t=tf, dur=1.15, midi=m, vel=v, art="accent"))
    E["violin2"].append(dict(t=tf, dur=1.15, midi=61, vel=0.75, art="accent"))
    for m in (57, 64, 69, 73):
        E["pizz"].append(dict(t=tf + 0.004, midi=m + 12, vel=0.7))
    E["glock"].append(dict(t=tf, midi=93, vel=0.6))
    mark(tf, "FINAL", "FINAL HIT: A major (plagal D -> A 'amen')", strength=3)
    heart(34, 8, 0.6, label="a calm, living heartbeat (he survived)")
    E["glock"].append(dict(t=T(34, 8), midi=88, vel=0.3))
    E["glock"].append(dict(t=T(34, 11), midi=93, vel=0.34))
    mark(T(34, 8), "glock", "last glockenspiel lub-dub (E6-A6): loops into bar 1", strength=2)

    # ---------------------------------------------------------------- bookkeeping markers
    for b0, name, desc in SECTIONS:
        mark(T(b0, 0), "SECTION", f"{name}: {desc}", strength=3)
    for b in range(N_BARS):
        mark(T(b, 0), "bar", f"bar {b + 1} ({CH[b][0]}" + (f" | {CH[b][1]})" if CH[b][1] != CH[b][0] else ")"),
             strength=1)
        for beat in range(4):
            mark(T(b, beat * 4), "beat", f"beat {b + 1}.{beat + 1}", strength=0)
    M.sort(key=lambda d: d["t"])
    for k in E:
        E[k].sort(key=lambda e: e["t"])
    return E, M
