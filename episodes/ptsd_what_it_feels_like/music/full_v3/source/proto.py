"""THE HAUNTED DANCE -- 18.0 s prototype, REVISION 2 (draft 1 is kept in ../draft1/).

130 BPM, 4/4, STRAIGHT 16ths (swing 0.50), D Ukrainian Dorian (D E F G# A B C).
Harmony: the Ukrainian-Dorian vamp  Dm | E7 | Dm | A7(b9)   (i - II7 - i - V(b9): the raised 4th G# is the
3rd of the II chord; the dominant adds the Hijaz Bb - C# augmented second).  bar = 1.846 s.

  bars 0-2  (0.000- 5.538)  STATEMENT   hook A on bayan + cimbalom unison (no chord bed: thin, lonely),
                                         full groove from the first kick, violin answer after bar 2
  bar 3     (5.538- 7.385)  ACCENT BAR  3+3+2 unison hits (steps 0 3 6 | 8 11): tapan + kick + bass +
                                         bayan/cimbalom A7(b9) chord, then a darbuka roll into the climax
  bars 4-7  (7.385-14.769)  CLIMAX      hook B (the answer, higher) on bayan + violin + cimbalom, bayan an
                                         octave below, violin answers, tapan, frame drum, cimbalom off-beat
                                         chords, bass 'a' push
  bar 8     (14.769-16.615) TAG         hook A's head over E7 -> A7, leading tone C# ...
  bar 9 beat 1 (16.615)     FINAL HIT   D minor; bayan closes its bellows; natural ring-out (last 0.25 s faded)
"""
import numpy as np
import score as S
from score import nm, Clock, melody_events

BPM, SWING = 130.0, 0.50
C = Clock(BPM, SWING)

# (bass root, bass answer, cimbalom off-beat voicing, accent-bar / final chord voicing)
CH = {"Dm": ("D2", "A1", ["F4", "A4", "D5"]),
      "E7": ("E2", "B1", ["G#4", "B4", "D5"]),
      "A7": ("A1", "E2", ["G4", "Bb4", "C#5"])}
PROG = ["Dm", "E7", "Dm", "A7", "Dm", "E7", "Dm", "A7"]

HOOK_A = ["A4:3 g=B4|G#4:1|A4:2|F4:2|E4:4 v|r:2|D4:1|E4:1",            # Dm  the sigh (raised-4th G#)
          "F4:3 m=E4|E4:1|G#4:2|B4:6 vs|r:4",                           # E7  climb through the aug. 2nd F-G#
          "C5:3 g=D5|B4:1|A4:2|G#4:2|A4:4 v|r:2|G#4:1|A4:1"]           # Dm  the raised-4th sigh again
HOOK_B = ["D5:3 g=E5 >|C5:1|D5:2|A4:2|F4:4 v|r:2|E4:1|F4:1",           # Dm
          "G#4:3 m=A4|A4:1|B4:2|E5:6 vs|r:4",                           # E7  peak on E5
          "F5:3 >|E5:1|D5:2|C5:2|B4:4 v|r:2|C5:1|D5:1",                 # Dm  Dorian B natural
          "C#5:3 g=D5 >|Bb4:1|A4:2|G4:2|A4:6 vs|r:2"]                   # A7b9 aug. 2nd C#->Bb falling
TAG = "A4:3 g=B4|G#4:1|A4:2|F4:2|E4:6 v|C#4:2"                          # E7 (0-7) -> A7 (8-15)
FINAL = "D4:6 d"
ACCENTS = (0, 3, 6, 8, 11)
FINAL_T = C.t(9, 0)

GAINS = {"kick": -0.5, "lead2": -7.0, "vln": -13.0, "ans": -8.0, "tapan": -3.0, "stab": -6.0}


def build(seed=2026):
    rng = np.random.default_rng(seed)
    E = {"_lead_inst": "bayan", "_kick": "d"}
    ph = [(C.t(0, 0), C.t(2, 0)), (C.t(2, 0), C.t(3, 0)), (C.t(3, 0), C.t(4, 0)), (C.t(4, 0), C.t(6, 0)),
          (C.t(6, 0), C.t(8, 0)), (C.t(8, 0), 18.0)]
    E["_bayan_kw"] = dict(beat_hz=6.5, keyclick=0.25, phrases=ph)

    def add(k, **e):
        E.setdefault(k, []).append(e)

    # ------------------------------------------------------------------ melody
    for b in range(3):
        E.setdefault("lead", []).extend(melody_events(C, b, HOOK_A[b], vel=0.85))
        E.setdefault("dbl", []).extend(melody_events(C, b, HOOK_A[b], inst="cimb", vel=0.62))
    E.setdefault("ans", []).extend(melody_events(C, 1, "E5:2 /B4|D5:1|B4:1", inst="violin", vel=0.62,
                                                 start_step=12))
    for i, b in enumerate(range(4, 8)):
        E["lead"].extend(melody_events(C, b, HOOK_B[i], vel=0.9))
        E.setdefault("vln", []).extend(melody_events(C, b, HOOK_B[i], inst="violin", vel=0.8))
        E["dbl"].extend(melody_events(C, b, HOOK_B[i], inst="cimb", vel=0.7))
        E.setdefault("lead2", []).extend(melody_events(C, b, HOOK_B[i], vel=0.75, transpose=-12))
    # answers in the climax gaps: violin cry + cimbalom recalling hook A's head
    E["ans"].extend(melody_events(C, 5, "G#5:2 /E5|F5:1|E5:1", inst="violin", vel=0.7, start_step=12))
    E["dbl"].extend(melody_events(C, 5, "A4:1|G#4:1|A4:1|F4:1", inst="cimb", vel=0.55, start_step=12))
    E["ans"].extend(melody_events(C, 4, "A5:2 /F5|G#5:1|A5:1", inst="violin", vel=0.6, start_step=12))
    E["ans"].extend(melody_events(C, 6, "D6:2 /A5|C6:1|B5:1", inst="violin", vel=0.55, start_step=12))
    # tag + final
    E["lead"].extend(melody_events(C, 8, TAG, vel=0.9))
    E["vln"].extend(melody_events(C, 8, TAG, inst="violin", vel=0.75))
    E["dbl"].extend(melody_events(C, 8, TAG, inst="cimb", vel=0.7))
    E["lead2"].extend(melody_events(C, 8, TAG, vel=0.75, transpose=-12))
    E["lead"].extend(melody_events(C, 9, FINAL, vel=0.9))
    E["lead2"].extend(melody_events(C, 9, FINAL, vel=0.75, transpose=-12))
    E["vln"].extend(melody_events(C, 9, "D5:4", inst="violin", vel=0.7))
    for m in ("D3", "A3", "D4", "F4"):
        add("cimb2", t=FINAL_T, midi=nm(m), vel=0.8, damp=1.3, ring=1.4)

    # ------------------------------------------------------------------ the 3+3+2 accent bar (bar 3)
    for s in ACCENTS:
        t = C.t(3, s)
        v = 1.0 if s in (0, 8) else 0.85
        for i, m in enumerate(("A3", "C#4", "G4", "Bb4")):
            add(f"stab{i}", t=t, dur=C.s16 * 1.6, midi=nm(m), vel=0.8 * v, art="tongue", att=0.006)
        for m in ("A3", "G4", "C#5"):
            add("cimb2", t=t, midi=nm(m), vel=0.7 * v, damp=0.25)
        add("bass", t=t, dur=C.s16 * 1.6, midi=nm("A1"), vel=v)
        add("kick", t=t, vel=v)
        add("tapan", t=t, vel=v)
        add("frame", t=t, vel=0.6 * v)
    # darbuka roll (32nds, crescendo) from step 12 into the climax
    for j in range(8):
        add("tek" if j % 2 else "ka", t=C.t(3, 12 + j * 0.5), vel=0.55 + 0.07 * j)
    # under the roll the bayan swells the A7(b9) chord (bellows crescendo) into the climax downbeat
    for i, m in enumerate(("A3", "C#4", "G4", "Bb4")):
        add(f"stab{i}", t=C.t(3, 12), dur=C.t(4, 0) - C.t(3, 12) - 0.02, midi=nm(m), vel=0.6,
            art="tongue", att=0.12, swell=1.0)
    for j, s_ in enumerate((12, 13, 14, 15)):          # frame drum + tambourine climb with the roll
        add("frame", t=C.t(3, s_), vel=0.5 + 0.13 * j)
        add("tamb", t=C.t(3, s_), vel=0.45 + 0.15 * j)
    add("doum", t=C.t(3, 15.5), vel=0.8)

    # ------------------------------------------------------------------ bass + harmony
    for b in range(9):
        if b == 3:
            continue
        ch = PROG[b] if b < 8 else None
        if b == 8:      # tag: E7 for two beats, A7 for two beats
            for s, ck, which in ((2, "E7", 0), (6, "E7", 1), (10, "A7", 0), (14, "A7", 1)):
                add("bass", t=C.t(b, s), dur=C.s16 * 1.1, midi=nm(CH[ck][which]), vel=0.95)
            continue
        root, ans, voic = CH[ch]
        steps = [(2, 0, 0.95), (6, 0, 0.95), (10, 1, 0.9), (14, 0, 0.95)]
        if b >= 4:
            steps.append((15, 0, 0.55))
        for s, which, v in steps:
            add("bass", t=C.t(b, s), dur=C.s16 * (1.1 if s != 15 else 0.6),
                midi=nm(root if which == 0 else ans), vel=v)
        if b >= 4:      # cimbalom off-beat chords (the Balkan 'pah')
            for s in (2, 6, 10, 14):
                for p in voic:
                    add("cimb2", t=C.t(b, s) + rng.uniform(0, 0.006), midi=nm(p), vel=0.34, damp=0.16)
    add("bass", t=FINAL_T, dur=1.2, midi=nm("D2"), vel=1.1, decay=0.32)

    # ------------------------------------------------------------------ drums
    for b in range(9):
        if b == 3:
            continue
        lvl = 1.25 if b >= 4 else 1.0
        S.drums(C, b, "lament", E, level=lvl, rng=rng)
        if b >= 4:      # tapan (davul): 1, the 'a' of 2, the '&' of 3, the 'a' of 4
            for s, v in ((0, 0.95), (7, 0.6), (10, 0.5), (15, 0.65)):
                add("tapan", t=C.t(b, s), vel=v)
    add("frame", t=C.t(4, 0), vel=0.9)
    for k, v in (("kick", 1.0), ("tapan", 1.0), ("frame", 0.9), ("clap", 0.8), ("tamb", 0.7)):
        add(k, t=FINAL_T, vel=v)
    return E, C, 18.0


def cues(C):
    return dict(title="PTSD V3 B - THE HAUNTED DANCE (prototype, revision 2)", bpm=BPM, swing=SWING,
                key="D Ukrainian Dorian (D E F G# A B C); vamp Dm | E7 | Dm | A7(b9)",
                beat_s=round(C.beat, 6), bar_s=round(C.bar, 6),
                sections=[dict(t=0.0, name="statement: hook A + full groove"),
                          dict(t=round(C.t(3, 0), 3), name="3+3+2 unison accent bar (A7b9) + darbuka roll"),
                          dict(t=round(C.t(4, 0), 3), name="climax: hook B (answer), full band + tapan"),
                          dict(t=round(C.t(8, 0), 3), name="tag: hook A head, E7 -> A7"),
                          dict(t=round(FINAL_T, 3), name="final hit (D minor)")],
                accents=[round(C.t(3, s), 3) for s in ACCENTS],
                downbeats=[round(C.t(b, 0), 3) for b in range(10)])
