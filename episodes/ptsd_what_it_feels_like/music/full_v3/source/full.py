"""PTSD V3 -- THE HAUNTED DANCE, full soundtrack (35 bars = 64.615 s), developed from the APPROVED prototype
(music/v3/PTSD_MUSIC_V3_B_HAUNTED_DANCE.wav, Revision 2; its source is music/v3/B_haunted_dance/source/proto.py).

130 BPM, 4/4, straight 16ths, D Ukrainian Dorian (D E F G# A B C); vamp Dm | E7 | Dm | A7(b9).
Hook A, hook B, the 3+3+2 accent bar, the violin answers, the tag and the final are copied verbatim from proto.py.
New material = variations, countermelodies, call & response and rhythmic development on the same instruments.

bar  time     section
0-3   0.000   OPENING      hook A + the A7 phrase; groove from sample 0; lighter 1-4 kHz under the narration
4     7.385   MEMORY       hook A head + violin countermelody (the friend)
5     9.231   IMPACT       the approved 3+3+2 accent bar (A7b9) = the explosion; darbuka roll
6     11.077  HANDS        hook A head + violin countermelody, full groove
7     12.923  BALLOON      hook A bar 2; one suspended beat at 13.846 (cimbalom E7b9 rings, bayan trembles),
                           then the approved violin answer + darbuka pickup
8-11  14.769  BODY         hook A + A7 phrase; darbuka 16ths, cimbalom inner pulse, tambourine 16ths, crescendo;
                           bar 11 ends with 2 accent hits + roll + bellows swell
12-19 22.154  DROP         FLASHBACK (strongest): hook A with violin countermelody, then hook B with violin unison,
                           violin answers, bayan octave low, tapan, frame drum, cimbalom off-beat chords
20-23 36.923  DEVELOP 1    call & response: bayan calls (hook heads), violin answers; 3+3+2 darbuka accents
24-27 44.308  DEVELOP 2    hook B one notch below the climax + low violin countermelody
28    51.692  ACCENT 2     the 3+3+2 accent bar again, into ...
29-32 53.538  WARM         hook A re-voiced warm: bayan with its low reed, soft dampened cimbalom, violin
                           countermelody in its low register, warm bayan chord bed + soft bowed low-string pad;
                           groove continues (no tapan)
33    60.923  TAG          the approved tag (E7 -> A7)
34    62.769  FINAL HIT    D minor; bayan closes its bellows; ring-out; loops to bar 1
"""
import numpy as np
import score as S
from score import nm, Clock, melody_events

BPM, SWING = 130.0, 0.50
C = Clock(BPM, SWING)
NBARS = 35
DURATION = NBARS * C.bar            # 64.615 s

# ---------------------------------------------------------------- approved material (verbatim from proto.py)
CH = {"Dm": ("D2", "A1", ["F4", "A4", "D5"]),
      "E7": ("E2", "B1", ["G#4", "B4", "D5"]),
      "A7": ("A1", "E2", ["G4", "Bb4", "C#5"])}
HOOK_A = ["A4:3 g=B4|G#4:1|A4:2|F4:2|E4:4 v|r:2|D4:1|E4:1",
          "F4:3 m=E4|E4:1|G#4:2|B4:6 vs|r:4",
          "C5:3 g=D5|B4:1|A4:2|G#4:2|A4:4 v|r:2|G#4:1|A4:1"]
HOOK_B = ["D5:3 g=E5 >|C5:1|D5:2|A4:2|F4:4 v|r:2|E4:1|F4:1",
          "G#4:3 m=A4|A4:1|B4:2|E5:6 vs|r:4",
          "F5:3 >|E5:1|D5:2|C5:2|B4:4 v|r:2|C5:1|D5:1",
          "C#5:3 g=D5 >|Bb4:1|A4:2|G4:2|A4:6 vs|r:2"]
A7_PHRASE = HOOK_B[3]
HOOK_A4 = HOOK_A + [A7_PHRASE]                  # 4-bar statement (A7 bar = hook B's last bar)
ANSWER_E7 = "E5:2 /B4|D5:1|B4:1"                # approved violin answer (bar 2, step 12)
B_ANSWERS = {0: "A5:2 /F5|G#5:1|A5:1", 1: "G#5:2 /E5|F5:1|E5:1", 2: "D6:2 /A5|C6:1|B5:1"}
B_RECALL = "A4:1|G#4:1|A4:1|F4:1"               # cimbalom recalls hook A's head (bar 6 of hook B, step 12)
TAG = "A4:3 g=B4|G#4:1|A4:2|F4:2|E4:6 v|C#4:2"
FINAL = "D4:6 d"
ACCENTS = (0, 3, 6, 8, 11)
ACC_CHORD = ("A3", "C#4", "G4", "Bb4")

# ---------------------------------------------------------------- new material
# violin countermelody above hook A (one per hook-A bar)
CM_A = ["D5:6 v /A4|C5:2|C5:4 v|D5:2|E5:2",            # Dm
        "B4:4|D5:4|E5:6 v /B4|r:2",                      # E7
        "F5:6 v|D5:2|E5:4 v|D5:2|C5:2",                  # Dm
        "E5:6 v /C#5|D5:2|C#5:4 v|E5:4"]                 # A7
# call & response (development): bayan calls with the hook heads, violin answers
CALL = ["A4:3 g=B4|G#4:1|A4:2|F4:2|r:8",
        "F4:3 m=E4|E4:1|G#4:2|B4:2|r:8",
        "C5:3 g=D5|B4:1|A4:2|G#4:2|r:8",
        "C#5:3 g=D5 >|Bb4:1|A4:2|G4:2|r:8"]
RESP = ["E5:2 /B4|D5:1|B4:1|A4:4 v",
        "B4:2|D5:1|F5:1|E5:4 v",
        "A4:2 /E4|B4:1|C5:1|D5:4 v",
        "A4:2|C#5:1|E5:1|G5:4 v"]
# low violin countermelody (development 2, under hook B)
CM_LOW = ["F4:8 v|A4:8 v", "G#4:8 v|B4:8 v", "A4:8 v|F4:8 v", "E4:8 v|G4:8 v"]
# pulse dyads for the 'body reacts' inner pulse (cimbalom repeated 16ths)
PULSE = {"Dm": ("A4", "D5"), "E7": ("G#4", "B4"), "A7": ("A4", "C#5")}

PROG = (["Dm", "E7", "Dm", "A7", "Dm", "A7", "Dm", "E7"] + ["Dm", "E7", "Dm", "A7"] * 5 +
        ["A7", "Dm", "E7", "Dm", "A7", "E7", "Dm"])
assert len(PROG) == NBARS, len(PROG)

SECTIONS = [  # (name, first bar, last bar inclusive, description)
    ("OPENING", 0, 3, "hook A + A7 phrase under the narration (lighter 1-4 kHz)"),
    ("MEMORY", 4, 4, "hook A head + violin countermelody: the friend"),
    ("IMPACT", 5, 5, "3+3+2 unison accent bar = the explosion; darbuka roll"),
    ("HANDS", 6, 6, "hook A head + violin countermelody: reaching hands"),
    ("BALLOON", 7, 7, "hook A bar 2; one suspended beat at the balloon; violin answer"),
    ("BODY", 8, 11, "build: darbuka 16ths, cimbalom inner pulse, crescendo; pre-drop hits + roll"),
    ("DROP_FLASHBACK", 12, 19, "strongest section: hook A + violin countermelody, then hook B full band"),
    ("DEVELOP_CALL_RESPONSE", 20, 23, "bayan calls, violin answers; 3+3+2 darbuka accents"),
    ("DEVELOP_HOOK_B", 24, 27, "hook B one notch below the climax + low violin countermelody"),
    ("ACCENT_2", 28, 28, "3+3+2 accent bar again"),
    ("WARM", 29, 32, "hook A re-voiced warm (low reed, low violin, soft cimbalom, warm pads), groove on"),
    ("TAG", 33, 33, "approved tag E7 -> A7"),
    ("FINAL", 34, 34, "final hit D minor + ring-out (loops to bar 1)"),
]
BALLOON_T = C.t(7, 8)
FINAL_T = C.t(34, 0)


def section_of(b):
    for name, b0, b1, _ in SECTIONS:
        if b0 <= b <= b1:
            return name


def build(seed=2026):
    rng = np.random.default_rng(seed)
    E = {}

    def add(k, **e):
        E.setdefault(k, []).append(e)

    def mel(k, b, line, **kw):
        E.setdefault(k, []).extend(melody_events(C, b, line, **kw))

    # ================================================================== melody
    for b in range(4):                                   # OPENING
        mel("lead", b, HOOK_A4[b], vel=0.85)
        mel("dbl", b, HOOK_A4[b], inst="cimb", vel=0.62)
    mel("ans", 1, ANSWER_E7, inst="violin", vel=0.62, start_step=12)
    mel("lead", 4, HOOK_A[0], vel=0.85)                  # MEMORY
    mel("dbl", 4, HOOK_A[0], inst="cimb", vel=0.62)
    mel("cm", 4, CM_A[0], inst="violin", vel=0.62)
    mel("lead", 6, HOOK_A[0], vel=0.88)                  # HANDS
    mel("dbl", 6, HOOK_A[0], inst="cimb", vel=0.66)
    mel("cm", 6, CM_A[0], inst="violin", vel=0.68)
    mel("lead", 7, HOOK_A[1], vel=0.88)                  # BALLOON
    mel("dbl", 7, HOOK_A[1], inst="cimb", vel=0.66)
    mel("ans", 7, ANSWER_E7, inst="violin", vel=0.66, start_step=12)
    for i, b in enumerate(range(8, 12)):                 # BODY
        line = HOOK_A4[i] if b < 11 else "C#5:3 g=D5 >|Bb4:1|A4:2|G4:2|r:8"
        mel("lead", b, line, vel=0.88)
        mel("dbl", b, line, inst="cimb", vel=0.66)
    for i, b in enumerate(range(8, 11)):                 # BODY: violin countermelody grows in
        mel("cm", b, CM_A[i] if i != 1 else "B4:4|D5:4|E5:6 v /B4|r:2", inst="violin", vel=0.55 + 0.08 * i)
    mel("lead2", 10, HOOK_A4[2], vel=0.6, transpose=-12)
    mel("ans", 9, ANSWER_E7, inst="violin", vel=0.66, start_step=12)
    for i, b in enumerate(range(12, 16)):                # DROP: hook A strongest + violin countermelody
        mel("lead", b, HOOK_A4[i], vel=0.92)
        mel("dbl", b, HOOK_A4[i], inst="cimb", vel=0.72)
        mel("lead2", b, HOOK_A4[i], vel=0.75, transpose=-12)
        mel("cm", b, CM_A[i], inst="violin", vel=0.8)
    for i, b in enumerate(range(16, 20)):                # DROP: hook B as approved
        mel("lead", b, HOOK_B[i], vel=0.92)
        mel("vln", b, HOOK_B[i], inst="violin", vel=0.8)
        mel("dbl", b, HOOK_B[i], inst="cimb", vel=0.72)
        mel("lead2", b, HOOK_B[i], vel=0.75, transpose=-12)
        if i in B_ANSWERS:
            mel("ans", b, B_ANSWERS[i], inst="violin", vel=0.62 + 0.04 * (i == 1), start_step=12)
    mel("dbl", 17, B_RECALL, inst="cimb", vel=0.55, start_step=12)
    for i, b in enumerate(range(20, 24)):                # DEVELOP 1: call & response
        mel("lead", b, CALL[i], vel=0.88)
        mel("dbl", b, CALL[i], inst="cimb", vel=0.66)
        mel("cm", b, RESP[i], inst="violin", vel=0.74, start_step=8)
        mel("dbl", b, RESP[i], inst="cimb", vel=0.42, start_step=8)
    for i, b in enumerate(range(24, 28)):                # DEVELOP 2: hook B + low violin countermelody
        mel("lead", b, HOOK_B[i], vel=0.88)
        mel("dbl", b, HOOK_B[i], inst="cimb", vel=0.68)
        mel("cm", b, CM_LOW[i], inst="violin", vel=0.6)
        if i in B_ANSWERS and i != 2:
            mel("ans", b, B_ANSWERS[i], inst="violin", vel=0.56, start_step=12)
    for i, b in enumerate(range(29, 33)):                # WARM
        mel("leadw", b, HOOK_A4[i], vel=0.84)
        for e in melody_events(C, b, HOOK_A4[i], inst="cimb", vel=0.45):
            e.update(hard=0.45, damp=min(e.get("damp", 0.4), 0.35))
            add("dblw", **e)
        mel("cm", b, CM_A[i], inst="violin", vel=0.6, transpose=-12)
    mel("lead", 33, TAG, vel=0.9)                        # TAG + FINAL
    mel("vln", 33, TAG, inst="violin", vel=0.72)
    mel("dbl", 33, TAG, inst="cimb", vel=0.66)
    mel("lead2", 33, TAG, vel=0.7, transpose=-12)
    mel("lead", 34, FINAL, vel=0.9)
    mel("lead2", 34, FINAL, vel=0.72, transpose=-12)
    mel("vln", 34, "D5:4", inst="violin", vel=0.66)
    for m in ("D3", "A3", "D4", "F4"):
        add("cimb2", t=FINAL_T, midi=nm(m), vel=0.78, damp=1.3, ring=1.4)

    # ================================================================== the balloon: one suspended beat
    for m in ("E4", "G#4", "D5", "F5"):
        add("cimb2", t=BALLOON_T, midi=nm(m), vel=0.62, damp=0.9, ring=1.3)

    # ================================================================== accent bars (verbatim figure)
    def accent_bar(b, hits=ACCENTS, roll_from=12):
        for s in hits:
            t = C.t(b, s)
            v = 1.0 if s in (0, 8) else 0.85
            for i, m in enumerate(ACC_CHORD):
                add(f"stab{i}", t=t, dur=C.s16 * 1.6, midi=nm(m), vel=0.8 * v, art="tongue", att=0.006)
            for m in ("A3", "G4", "C#5"):
                add("cimb2", t=t, midi=nm(m), vel=0.7 * v, damp=0.25)
            add("bass", t=t, dur=C.s16 * 1.6, midi=nm("A1"), vel=v)
            add("kick", t=t, vel=v)
            add("tapan", t=t, vel=v)
            add("frame", t=t, vel=0.6 * v)
        for j in range(2 * (16 - roll_from)):
            add("tek" if j % 2 else "ka", t=C.t(b, roll_from + j * 0.5), vel=0.55 + 0.07 * j * 8 / (2 * (16 - roll_from)))
        add("doum", t=C.t(b, 15.5), vel=0.8)
        for i, m in enumerate(ACC_CHORD):
            add(f"stab{i}", t=C.t(b, roll_from), dur=C.t(b + 1, 0) - C.t(b, roll_from) - 0.02, midi=nm(m),
                vel=0.6, art="tongue", att=0.12, swell=1.0)
        for j, s_ in enumerate(range(roll_from, 16)):
            add("frame", t=C.t(b, s_), vel=0.5 + 0.13 * j)
            add("tamb", t=C.t(b, s_), vel=0.45 + 0.15 * j)

    accent_bar(5)
    accent_bar(28)
    accent_bar(11, hits=(8, 11), roll_from=12)           # pre-drop: two hits then the roll

    # ================================================================== bass + harmony + groove
    for b in range(NBARS):
        sec = section_of(b)
        ch = PROG[b]
        if sec in ("IMPACT", "ACCENT_2"):
            continue
        if sec == "FINAL":
            break
        root, ansn, voic = CH[ch]
        stop = (8, 12) if sec == "BALLOON" else ((8, 16) if b == 11 else None)

        def on(s):
            return stop is None or not (stop[0] <= s < stop[1])

        if sec == "TAG":
            steps = [(2, "E7", 0), (6, "E7", 1), (10, "A7", 0), (14, "A7", 1)]
            for s, ck, w in steps:
                add("bass", t=C.t(b, s), dur=C.s16 * 1.1, midi=nm(CH[ck][w]), vel=0.95)
        else:
            steps = [(2, 0, 0.95), (6, 0, 0.95), (10, 1, 0.9), (14, 0, 0.95)]
            if sec in ("BODY", "DROP_FLASHBACK", "DEVELOP_CALL_RESPONSE", "DEVELOP_HOOK_B"):
                steps.append((15, 0, 0.55))
            for s, w, v in steps:
                if on(s):
                    add("bass", t=C.t(b, s), dur=C.s16 * (1.1 if s != 15 else 0.6),
                        midi=nm(root if w == 0 else ansn), vel=v)
        # cimbalom off-beat chords (the Balkan 'pah')
        if sec in ("DROP_FLASHBACK", "DEVELOP_CALL_RESPONSE", "DEVELOP_HOOK_B"):
            for s in (2, 6, 10, 14):
                for p in voic:
                    add("cimb2", t=C.t(b, s) + rng.uniform(0, 0.006), midi=nm(p),
                        vel=0.34 if sec == "DROP_FLASHBACK" else 0.28, damp=0.16)
        # inner pulse (body reacts): cimbalom repeated 16ths, 3+3+2 accents, crescendo
        if sec == "BODY":
            k = b - 8
            lo, hi = PULSE[ch]
            for s in range(16 if b < 11 else 8):
                acc = s % 8 in (0, 3, 6)
                v = (0.16 + 0.05 * k) * (1.5 if acc else 1.0)
                add("cimbp", t=C.t(b, s), midi=nm(hi if acc else lo), vel=v, damp=0.09)
        # warm chord bed + bowed low pad
        if sec == "WARM":
            for i, p in enumerate(voic):
                add(f"pad{i}", t=C.t(b, 0), dur=C.bar - 0.04, midi=nm(p) - 12, vel=0.5, art="tongue",
                    att=0.3, swell=0.25)
            add("cello", t=C.t(b, 0), dur=C.bar - 0.06, midi=nm(root) + 12, vel=0.6)
            add("cello", t=C.t(b, 0), dur=C.bar - 0.06, midi=nm(root) + 19 if ch != "E7" else nm(root) + 19,
                vel=0.45)
        # ---------------- drums
        groove(E, b, sec, rng, on)

    add("bass", t=FINAL_T, dur=1.2, midi=nm("D2"), vel=1.1, decay=0.32)
    for k, v in (("kick", 1.0), ("tapan", 1.0), ("frame", 0.9), ("clap", 0.8), ("tamb", 0.7)):
        add(k, t=FINAL_T, vel=v)
    add("frame", t=C.t(12, 0), vel=0.95)                  # the DROP downbeat
    add("frame", t=C.t(6, 0), vel=0.8)
    for k in E:
        E[k].sort(key=lambda e: e["t"])
    return E


def groove(E, b, sec, rng, on):
    def add(k, s, vel):
        if on(s):
            E.setdefault(k, []).append(dict(t=C.t(b, s), vel=vel * (1 + 0.06 * rng.standard_normal())))

    lvl = {"OPENING": 0.8, "MEMORY": 0.9, "HANDS": 1.0, "BALLOON": 1.0, "BODY": 1.0, "DROP_FLASHBACK": 1.2,
           "DEVELOP_CALL_RESPONSE": 1.1, "DEVELOP_HOOK_B": 1.1, "WARM": 0.75, "TAG": 1.0}[sec]
    for s in (0, 4, 8, 12):
        add("kick", s, 1.0)
    for s in (4, 12):
        add("clap", s, 0.9 if sec != "WARM" else 0.75)
    for s in range(16):
        add("shaker", s, {0: 0.35, 1: 0.25, 2: 0.7, 3: 0.55}[s % 4] * 0.9 * min(lvl, 1.0))
    for s in (2, 6, 10, 14):
        add("tamb", s, 0.8 * min(lvl, 1.0))
    add("tamb", 15, 0.4 * min(lvl, 1.0))
    if sec == "WARM":
        for s, k, v in ((7, "tek", 0.6), (11, "ka", 0.3), (15, "tek", 0.65)):
            add(k, s, v)
        return
    if sec == "BODY":
        k = b - 8
        for s in range(16):        # darbuka 16ths: the racing pulse (tek on & and a, ka between)
            if s in (0,):
                continue
            kind = "tek" if s % 4 in (2, 3) else "ka"
            v = (0.42 + 0.08 * k) * (1.35 if s % 8 in (3, 6) else 1.0)
            add(kind, s, v)
        add("doum", 10, 0.5)
        if k >= 2:
            for s in range(16):
                if s % 2:
                    add("tamb", s, 0.3 + 0.1 * (k - 2))
        add("frame", 7, 0.5 + 0.1 * k)
        add("frame", 15, 0.55 + 0.1 * k)
        if k >= 1:
            add("tapan", 0, 0.6 + 0.1 * k)
        return
    if sec == "DEVELOP_CALL_RESPONSE":     # rhythmic development: 3+3+2 accents in the darbuka
        for s, kind, v in ((0, "doum", 0.55), (3, "tek", 0.9), (6, "tek", 0.9), (8, "doum", 0.5),
                           (11, "tek", 0.9), (14, "tek", 0.85), (15, "tek", 0.6), (5, "ka", 0.35),
                           (9, "ka", 0.35), (13, "ka", 0.35)):
            add(kind, s, v)
        for s, v in ((0, 0.85), (6, 0.5), (11, 0.55)):
            add("tapan", s, v)
        add("frame", 15, 0.6)
        return
    for s, kind, v in ((3, "tek", 0.7), (5, "ka", 0.35), (7, "tek", 0.8), (9, "ka", 0.3), (10, "doum", 0.45),
                       (11, "tek", 0.7), (13, "ka", 0.35), (14, "tek", 0.55), (15, "tek", 0.75)):
        add(kind, s, v * lvl)
    if sec in ("DROP_FLASHBACK", "DEVELOP_HOOK_B"):
        add("frame", 15, 0.6)
        add("frame", 7, 0.45)
        tap = ((0, 0.95), (7, 0.6), (10, 0.5), (15, 0.65)) if sec == "DROP_FLASHBACK" else ((0, 0.8), (10, 0.45))
        for s, v in tap:
            add("tapan", s, v)
    if sec == "BALLOON":            # darbuka pickup out of the suspended beat
        for j, s in enumerate((12, 13, 14, 15, 15.5)):
            E.setdefault("tek" if j % 2 else "ka", []).append(dict(t=C.t(b, s), vel=0.5 + 0.1 * j))


def cues():
    out = []
    for name, b0, b1, desc in SECTIONS:
        out.append(dict(t=round(C.t(b0, 0), 3), bar=b0 + 1, label=f"{name}: {desc}"))
    out += [dict(t=round(C.t(5, s), 3), bar=6, label=f"IMPACT accent hit {i + 1} (3+3+2)") for i, s in enumerate(ACCENTS)]
    out += [dict(t=round(BALLOON_T, 3), bar=8, label="BALLOON: suspended beat (cimbalom E7b9 rings)"),
            dict(t=round(C.t(7, 12), 3), bar=8, label="groove returns (violin answer + darbuka pickup)"),
            dict(t=round(C.t(11, 8), 3), bar=12, label="pre-drop hit 1"), dict(t=round(C.t(11, 11), 3), bar=12, label="pre-drop hit 2"),
            dict(t=round(C.t(11, 12), 3), bar=12, label="pre-drop darbuka roll + bellows swell"),
            dict(t=round(C.t(12, 0), 3), bar=13, label="DROP (main war flashback)"),
            dict(t=round(C.t(16, 0), 3), bar=17, label="hook B enters (climax peak)"),
            dict(t=round(C.t(29, 0), 3), bar=30, label="WARM reinterpretation begins"),
            dict(t=round(FINAL_T, 3), bar=35, label="FINAL HIT (D minor)")]
    out += [dict(t=round(C.t(28, s), 3), bar=29, label=f"ACCENT_2 hit {i + 1}") for i, s in enumerate(ACCENTS)]
    return sorted(out, key=lambda c: c["t"])
