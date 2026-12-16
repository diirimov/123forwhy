"""THE HAUNTED DANCE -- 18.0 s prototype built from candidate 1 (BAYAN LAMENT).

126 BPM, 4/4, 16th swing 0.54, G Ukrainian Dorian (G A Bb C# D E F) with a D-Hijaz dominant (Eb-F#).
bar = 1.905 s.

  bars 0-3  (0.00- 7.62)  STATEMENT   hook A on bayan + cimbalom unison, full groove from the first kick,
                                       violin answers in the rests; soft bayan chord bed ("memory")
  bar 3 beat 4 (7.14)     STOP        drums + bass cut; the bayan's A4 trembles alone (bellows shake),
                                       a darbuka pickup tumbles into the downbeat
  bars 4-7  (7.62-15.24)  CLIMAX      hook B (the answer, an octave-ish higher, same rhythm) on bayan +
                                       violin + cimbalom unison, low bayan an octave under, tapan drum,
                                       frame drum, cimbalom off-beat chords, bass with the extra 'a' push;
                                       the cimbalom recalls hook A's head in the gaps
  bar 8     (15.24-16.19) TAG         hook A's head returns -> FINAL HIT on beat 3 (16.190 s), G minor,
                                       natural ring-out; last 0.25 s faded
"""
import numpy as np
import score as S
from score import nm, Clock, melody_events

BPM, SWING = 126.0, 0.54
C = Clock(BPM, SWING)
CHORDS = S.CANDS[1]["chords"]           # Gm Gm Eb D(b9)

HOOK_A = S.CANDS[1]["mel"]
HOOK_A3_STOP = "Eb5:3 m|D5:1|C5:2|Bb4:2|A4:6 vs|r:2"
HOOK_B = ["G5:3 g=A5 >|F5:1|G5:2|D5:2|Bb4:4 v|r:2|A4:1|Bb4:1",
          "C#5:3 m|D5:1|E5:2|G5:6 vs|r:4",
          "G5:3 >|F5:1|Eb5:2|D5:2|Eb5:4 v|r:2|D5:1|Eb5:1",
          "F#5:3 g=G5 >|Eb5:1|D5:2|C5:2|D5:6 vs|r:2"]
TAG = "D5:3 g=Eb5|C#5:1|D5:2|Bb4:2|G4:7 d"
FINAL_STEP = 8          # final hit: bar 8, beat 3
FINAL_T = C.t(8, FINAL_STEP)


def build(seed=2026):
    rng = np.random.default_rng(seed)
    E = {"_lead_inst": "bayan"}

    def add(k, **e):
        E.setdefault(k, []).append(e)

    # ------------------------------------------------------------------ melody
    for b in range(4):
        line = HOOK_A[b] if b != 3 else HOOK_A3_STOP
        E.setdefault("lead", []).extend(melody_events(C, b, line, vel=0.82))
        E.setdefault("dbl", []).extend(melody_events(C, b, line, inst="cimb", vel=0.62))
    # violin answers in the gaps of the statement (call & response)
    E.setdefault("ans", []).extend(melody_events(C, 1, "G5:2 /D5|F5:1|D5:1", inst="violin", vel=0.6,
                                                 start_step=12))
    for i, b in enumerate(range(4, 8)):
        E["lead"].extend(melody_events(C, b, HOOK_B[i], vel=0.9))
        E.setdefault("vln", []).extend(melody_events(C, b, HOOK_B[i], inst="violin", vel=0.78))
        E["dbl"].extend(melody_events(C, b, HOOK_B[i], inst="cimb", vel=0.7))
        E.setdefault("lead2", []).extend(melody_events(C, b, HOOK_B[i], vel=0.7, transpose=-12))
    # cimbalom recalls hook A's head in the climax gaps
    E["dbl"].extend(melody_events(C, 5, "D5:1|C#5:1|D5:1|Bb4:1", inst="cimb", vel=0.55, start_step=12))
    # tag: hook A head -> final G
    E["lead"].extend(melody_events(C, 8, TAG, vel=0.9))
    E["vln"].extend(melody_events(C, 8, TAG.replace("G4:7 d", "G4:4"), inst="violin", vel=0.75))
    E["dbl"].extend(melody_events(C, 8, TAG.replace("G4:7 d", "G4:2"), inst="cimb", vel=0.7))
    E["lead2"].extend(melody_events(C, 8, TAG, vel=0.7, transpose=-12))
    # final-hit cimbalom chord (G minor, low) rings out
    for m in ("G3", "D4", "G4", "Bb4"):
        add("cimb2", t=FINAL_T, midi=nm(m), vel=0.8, damp=1.5, ring=1.4)

    # ------------------------------------------------------------------ harmony bed
    for b in range(9):
        root, pad, ans = CHORDS[b % 4] if b < 8 else CHORDS[0]
        stop = 12 if b == 3 else (FINAL_STEP if b == 8 else None)
        # soft bayan chord bed (statement only; in the climax the band carries it)
        if b < 4:
            for i, p in enumerate(pad):
                add(f"pad{i}", t=C.t(b, 0), dur=(C.t(b, stop) if stop else C.t(b + 1, 0)) - C.t(b, 0) - 0.03,
                    midi=nm(p), vel=0.45, art="tongue", att=0.25, swell=0.3)
        # bass between the kicks: pedal root + one answering note; climax adds the 'a' push
        steps = [(2, 0, 0.95), (6, 0, 0.95), (10, 1, 0.9), (14, 0, 0.95)]
        if 4 <= b < 8:
            steps.append((15, 0, 0.55))
        for s, which, v in steps:
            if stop is not None and s >= stop:
                continue
            m = nm(root) if which == 0 else nm(ans)
            add("bass", t=C.t(b, s), dur=C.s16 * (1.1 if s != 15 else 0.6), midi=m, vel=v)
        # cimbalom off-beat chords in the climax (the Balkan 'pah')
        if 4 <= b < 8:
            for s in (2, 6, 10, 14):
                for p in pad:
                    add("cimb2", t=C.t(b, s) + rng.uniform(0, 0.006), midi=nm(p) + 12, vel=0.32, damp=0.16)
    # final hit low end
    add("bass", t=FINAL_T, dur=1.2, midi=nm("G1"), vel=1.1, decay=0.32)

    # ------------------------------------------------------------------ drums
    for b in range(9):
        lvl = 1.25 if 4 <= b < 8 else 1.0
        stop = 12 if b == 3 else (FINAL_STEP if b == 8 else None)
        S.drums(C, b, "lament", E, level=lvl, rng=rng, stop_after=stop)
        if 4 <= b < 8:       # tapan (davul) syncopation: 1, the 'a' of 2, the 'a' of 4
            for s, v in ((0, 0.9), (7, 0.55), (15, 0.6)):
                add("tapan", t=C.t(b, s), vel=v)
    # pickup fill into the climax: darbuka tumble on beat 4 of bar 3
    for s, k, v in ((13, "tek", 0.45), (13.5, "ka", 0.4), (14, "tek", 0.6), (14.5, "ka", 0.5),
                    (15, "tek", 0.75), (15.5, "tek", 0.9)):
        add(k, t=C.t(3, s), vel=v)
    add("frame", t=C.t(3, 15), vel=0.7)
    # crash-free big downbeat: tapan + frame drum on the climax '1'
    add("frame", t=C.t(4, 0), vel=0.9)
    # final hit
    for k, v in (("kick", 1.0), ("tapan", 1.0), ("frame", 0.9), ("clap", 0.8), ("tamb", 0.7)):
        add(k, t=FINAL_T, vel=v)
    return E, C, 18.0


def cues(C):
    return dict(title="PTSD V3 B - THE HAUNTED DANCE (prototype)", bpm=BPM, swing=SWING,
                key="G Ukrainian Dorian + D Hijaz dominant", beat_s=round(C.beat, 6), bar_s=round(C.bar, 6),
                sections=[dict(t=0.0, name="statement: hook A + full groove"),
                          dict(t=round(C.t(3, 12), 3), name="one-beat stop (bayan tremble + darbuka pickup)"),
                          dict(t=round(C.t(4, 0), 3), name="climax: hook B (answer), full band + tapan"),
                          dict(t=round(C.t(8, 0), 3), name="tag: hook A head"),
                          dict(t=round(FINAL_T, 3), name="final hit (G minor)")],
                downbeats=[round(C.t(b, 0), 3) for b in range(9)])
