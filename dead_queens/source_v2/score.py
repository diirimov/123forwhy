"""
THE DEAD QUEEN'S DANCE V2 -- "the cursed ballroom". Score and arrangement.

133 BPM, 4/4, E minor (Phrygian F natural as the "wrong" neighbour, D# leading tone), 36 bars = 64.962 s,
loops seamlessly (the last bar's tail is folded onto the top).

THE HOOK (4-bar period: question / answer)
  CALL  (Em  D)   E5 F5 E5-  B4-  E5 G5~~ F#5- E5- D5-     the Phrygian shiver E-F-E, a syncopated leap to G
  OPEN  (C   B)   E5~~ D5 C5- B4- D#5~~~~ | fiddles: B5 A5 F#5 D#5   the question hangs on D#
  CALL
  CLOSE (C B7 Em) E5~~ D5 C5- B4- A4- D#5- E5~~~         the tritone leap A -> D# that falls home on E
  rhythm 3-1-2-2 (dotted, "bouncing") in every bar; harmony Em-D-C-B: the dark Andalusian descent.
  REPLY (Am | B7) C6~~ B5 A5- E5- A5~~ G5 F#5- E5- | D#5~~ E5 F#5- A5- G5- F#5- D#5~~~

FORM (bar = 1.8045 s)
   0-1   hook question on the recorder + church bell, drone, lute     0.00
   2-3   groove under the narration (kick, riq, bass, lute) + build   3.61
   4-10  DROP 1: hook (recorder + fiddle), reply, turnaround          7.22
  11-17  the dead queen's waltz: shawm melody, recorder answers,      19.85
         bells, organ, woodblocks 3-3-2; build
  18-24  DROP 2: hook + harmony + shawm octave + gliding growl bass;  32.48
         reply; run up into F minor
  25-31  CLIMAX in F minor (+1 semitone): everything, octaves,         45.11
         crowd stomps & claps, bells every bar, rolling bass;
         Fm -> B7 twist back
  32-35  FINAL: hook in E minor, the climbing variant, last cadence   57.74
         -> loops to bar 1
"""
import numpy as np
import engine as E
from engine import SR
import inst_v2 as X

BPM = 133.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
NBARS = 36
LOOP = NBARS * BAR                 # 64.962 s
TAIL = 4.0
N = int(round((LOOP + TAIL) * SR))
SWING = 0.52


def ts(gs):
    gs = float(gs)
    pair = np.floor(gs / 2); r = gs - 2 * pair
    frac = r * SWING if r <= 1 else SWING + (r - 1) * (1 - SWING)
    return (pair + frac) * 2 * S16


def at(bar, step=0):
    return bar * 16 + step


def tt(bar, step=0):
    return ts(at(bar, step))


def dur(gs, length):
    return ts(gs + length) - ts(gs)


# ============================================================================ notes
PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8,
      "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def n(s):
    return 12 * (int(s[-1]) + 1) + PC[s[:-1]]


def mel(spec):
    """'s,l,NOTE s,l,NOTE ...' -> [(s, l, midi)]"""
    out = []
    for tok in spec.split():
        s, l, nm = tok.split(",")
        out.append((float(s), float(l), n(nm)))
    return out


CALL = mel("0,1,E5 1,1,F5 2,2,E5 4,2,B4 6,1,E5 7,3,G5 10,2,F#5 12,2,E5 14,2,D5")
OPEN = mel("0,3,E5 3,1,D5 4,2,C5 6,2,B4 8,4,D#5")
FILL = mel("12,1,B5 13,1,A5 14,1,F#5 15,1,D#5")                 # the fiddles' answer into the next call
CLOSE = mel("0,3,E5 3,1,D5 4,2,C5 6,2,B4 8,2,A4 10,2,D#5 12,4,E5")
REPLY1 = mel("0,3,C6 3,1,B5 4,2,A5 6,2,E5 8,3,A5 11,1,G5 12,2,F#5 14,2,E5")
REPLY2 = mel("0,3,D#5 3,1,E5 4,2,F#5 6,2,A5 8,2,G5 10,2,F#5 12,4,D#5")
TURN = mel("0,1,E5 1,1,F5 2,2,E5 4,2,B4 6,2,E5")                 # hook head echo in the turnaround bar
CLIMB = mel("0,1,E5 1,1,F5 2,2,E5 4,2,B4 6,1,E5 7,3,G5 10,2,A5 12,2,B5 14,2,D6")
FINAL = mel("0,3,C6 3,1,B5 4,2,A5 6,2,G5 8,2,F#5 10,2,D#5 12,4,E5")
RUN_TO_F = mel("0,2,C5 2,2,E5 4,2,G5 6,2,Bb5 8,4,C6 12,1,Bb5 13,1,G5 14,1,E5 15,1,G5")
TWIST = mel("0,3,C6 3,1,Bb5 4,2,Ab5 6,2,F5 8,2,F#5 10,2,A5 12,4,D#5")   # Fm -> B7: back home to E

# the queen's waltz (B section): shawm phrase in 3+3+4, recorder answers in 16ths on steps 12-15
WALTZ = {   # bar offset: (chord, shawm, recorder answer)
    0: ("Am", mel("0,3,A4 3,3,C5 6,4,E5 10,2,D5"), mel("12,1,A5 13,1,B5 14,1,A5 15,1,E5")),
    1: ("Em", mel("0,3,G4 3,3,B4 6,4,E5 10,2,F#5"), mel("12,1,G5 13,1,A5 14,1,G5 15,1,E5")),
    2: ("F", mel("0,3,A4 3,3,C5 6,4,F5 10,2,G5"), mel("12,1,F5 13,1,G5 14,1,F5 15,1,C5")),
    3: ("B", mel("0,3,F#5 3,3,D#5 6,4,B4 10,2,A4"), mel("12,1,D#5 13,1,E5 14,1,F#5 15,1,A5")),
    4: ("Am", mel("0,3,C5 3,3,E5 6,4,A5 10,2,G5"), mel("12,1,C6 13,1,B5 14,1,A5 15,1,E5")),
    5: ("EmC", mel("0,3,B4 3,3,E5 6,2,G5 8,3,G5 11,1,F#5 12,4,E5"), []),
    6: ("B", mel("0,4,F#5 4,4,D#5 8,8,B4"), []),
}

# chords: name -> (bass root midi, string voicing, lute voicing)
CH = {
    "Em": (40, ["E3", "B3", "G4"], ["E3", "B3", "E4", "G4"]),
    "D": (38, ["D3", "A3", "F#4"], ["D3", "A3", "D4", "F#4"]),
    "C": (36, ["C3", "G3", "E4"], ["C3", "G3", "C4", "E4"]),
    "B": (35, ["B2", "F#3", "D#4"], ["B2", "F#3", "B3", "D#4"]),
    "B7": (35, ["B2", "A3", "D#4"], ["B2", "F#3", "A3", "D#4"]),
    "Am": (33, ["A2", "E3", "C4"], ["A2", "E3", "A3", "C4"]),
    "F": (41, ["F3", "C4", "A4"], ["F3", "C4", "F4", "A4"]),
    "C7": (36, ["C3", "Bb3", "E4"], ["C3", "G3", "Bb3", "E4"]),
}


def chord(name, tr=0):
    root, sv, lv = CH[name]
    return root + tr, [n(x) + tr for x in sv], [n(x) + tr for x in lv]


# bar -> list of (step, chord, transpose); hook bars split at step 8
def H(a, b, tr=0):
    return [(0, a, tr), (8, b, tr)]


HARM = {}
for b in (0, 4, 6, 18, 20, 32, 34):
    HARM[b] = H("Em", "D")
for b in (1, 5, 19, 33):
    HARM[b] = H("C", "B")
for b in (2,):
    HARM[b] = H("Em", "D")
for b in (3,):
    HARM[b] = H("C", "B")
for b in (7, 21):
    HARM[b] = [(0, "C", 0), (8, "B7", 0), (12, "Em", 0)]
HARM[35] = [(0, "C", 0), (8, "B7", 0), (12, "Em", 0)]
for b in (8, 22):
    HARM[b] = [(0, "Am", 0)]
for b in (9, 23):
    HARM[b] = [(0, "B7", 0)]
HARM[10] = [(0, "Em", 0)]
for k in range(7):
    c = WALTZ[k][0]
    HARM[11 + k] = [(0, "Em", 0), (8, "C", 0)] if c == "EmC" else [(0, c, 0)]
HARM[24] = [(0, "C7", 0)]
for b in (25, 27):
    HARM[b] = H("Em", "D", 1)
HARM[26] = H("C", "B", 1)
HARM[28] = [(0, "C", 1), (8, "B7", 1), (12, "Em", 1)]
HARM[29] = [(0, "Am", 1)]
HARM[30] = [(0, "B7", 1)]
HARM[31] = [(0, "Em", 1), (8, "B7", 0)]


def chord_at(bar, step):
    cur = HARM[bar][0]
    for c in HARM[bar]:
        if c[0] <= step:
            cur = c
    return cur


# ============================================================================ tracks
SPEC = {   # name: (pan, room, plate, stem)
    "kick": (0, 0.0, 0, "01_kick"), "clap": (0.05, 0.08, 0.16, "02_drums"), "tabor": (-0.1, 0.1, 0.08, "02_drums"),
    "tom": (0, 0.14, 0, "02_drums"), "cym": (0, 0.16, 0, "02_drums"),
    "riq": (0.36, 0.08, 0.04, "03_percussion"), "shaker": (-0.5, 0.06, 0, "03_percussion"),
    "frame": (-0.2, 0.1, 0, "03_percussion"), "wood": (0.4, 0.1, 0.05, "03_percussion"),
    "stomp": (0, 0.12, 0.05, "04_crowd"), "crowdclap": (0, 0.1, 0.12, "04_crowd"),
    "bass": (0, 0.0, 0, "05_bass"), "sub": (0, 0.0, 0, "05_bass"),
    "lute": (-0.4, 0.14, 0.05, "06_lute"), "chop": (0.42, 0.12, 0.05, "06_lute"),
    "strings": (0, 0.2, 0.12, "07_strings"), "fiddle": (0.28, 0.16, 0.1, "07_strings"),
    "fiddle2": (-0.45, 0.16, 0.1, "07_strings"), "drone": (0, 0.2, 0, "07_strings"),
    "recorder": (0.0, 0.18, 0.14, "08_lead_recorder"), "flute": (0.35, 0.2, 0.12, "08_lead_recorder"),
    "shawm": (-0.25, 0.16, 0.12, "09_shawm"),
    "bell": (0, 0.1, 0.25, "10_bells_organ"), "organ": (0, 0.15, 0.2, "10_bells_organ"),
    "fx": (0, 0.25, 0.05, "11_fx"), "boom": (0, 0.05, 0, "11_fx"),
}
T = {}
SECTIONS = []
ACCENTS = []          # (t, kind, label, strength)
KICKS = []
LEAD_NOTES = []       # (t, midi, instrument)


def reset():
    T.clear(); SECTIONS.clear(); ACCENTS.clear(); KICKS.clear(); LEAD_NOTES.clear()
    E.reseed(1863)
    for k, (p, r, pl, st) in SPEC.items():
        T[k] = E.Track(N, p, r, pl, st)


def acc(t, kind, label, strength=1):
    ACCENTS.append((round(float(t), 4), kind, label, strength))


def section(bar, name, txt):
    SECTIONS.append((bar, name, txt))


# ============================================================================ players
def vel_of(step, base):
    s = step % 16
    return base * (1.0 if s in (0, 8) else 0.94 if s in (4, 12) else 0.88 if s % 2 == 0 else 0.82) * E.rng.uniform(0.95, 1.04)


def lead(bar, notes, tr=0, vel=1.0, rec=True, fid=True, fid_oct=0, fid2=None, shawm_oct=None, flute_oct=None,
         harmony=False, rec_vel=1.0, label=None):
    """the hook band: recorder (real samples) + fiddle unison (the Dancing Plague pairing) + optional doubles"""
    if not notes:
        return
    g0 = at(bar)
    if rec:
        ns = [dict(s=g0 + s, l=l, m=m + tr, scoop=0.3 if l >= 2 else 0.0, vib=24 if l >= 4 else None,
                   v=vel_of(int(s), 1.0)) for s, l, m in notes]
        for t, y in X.recorder(ns, ts, vel * rec_vel, seed=bar * 7 + 1):
            T["recorder"].add(y, t + E.hum(0.002))
        for s, l, m in notes:
            LEDGER(tt(bar, s), m + tr, "recorder")
    for s, l, m in notes:
        g = g0 + s
        t = ts(g) + E.hum(0.003)
        d = dur(g, l) * 0.93
        v = vel_of(int(s), vel)
        if fid:
            T["fiddle"].add(E.fiddle(m + tr + 12 * fid_oct, d, v * 0.9, "legato" if l >= 2 else "spic",
                                     scoop=(l >= 3)), t + 0.004)
        if fid2 is not None:
            T["fiddle2"].add(E.fiddle(m + tr + fid2, d, v * 0.7, "legato" if l >= 2 else "spic"), t + 0.007)
        if harmony:
            T["fiddle2"].add(E.fiddle(third_below(m) + tr, d, v * 0.62, "legato" if l >= 2 else "spic"), t + 0.009)
        if flute_oct is not None:
            T["flute"].add(E.flute(m + tr + 12 * flute_oct, d, v * 0.55), t + 0.003)
    if shawm_oct is not None:
        sh = [(ts(g0 + s) - ts(g0), dur(g0 + s, l), m + tr + 12 * shawm_oct, vel_of(int(s), 0.9)) for s, l, m in notes]
        tot = ts(g0 + notes[-1][0] + notes[-1][1]) - ts(g0)
        T["shawm"].add(X.shawm(sh, tot, vel * 0.8, seed=bar), ts(g0) + 0.006)
    if label:
        acc(tt(bar, notes[0][0]), "melody", label, 2)


def LEDGER(t, m, inst):
    LEAD_NOTES.append((round(t, 4), int(m), inst))


def third_below(m):
    """diatonic third below in E minor (D# leading-tone aware)"""
    pc = m % 12
    table = {4: -4, 6: -4, 7: -3, 9: -3, 11: -4, 0: -3, 2: -3, 3: -4, 5: -3, 10: -3, 8: -4, 1: -3}
    return m + table[pc]


def fill(bar, tr=0, vel=0.8):
    """the fiddles' 16th answer B5 A5 F#5 D#5 into the next call"""
    for s, l, m in FILL:
        t = tt(bar, s) + E.hum(0.002)
        T["fiddle"].add(E.fiddle(m + tr, dur(at(bar, s), l) * 0.9, vel, "spic"), t)
        T["fiddle2"].add(E.fiddle(m + tr - 12, dur(at(bar, s), l) * 0.9, vel * 0.6, "spic"), t + 0.004)
    acc(tt(bar, 12), "answer", "fiddles answer the hook (B-A-F#-D#)", 2)


# ---------------------------------------------------------------- rhythm section
def kick(bar, steps=(0, 4, 8, 12), vel=1.0, long=False):
    for s in steps:
        t = tt(bar, s)
        T["kick"].add(E.club_kick(vel, long=long), t)
        KICKS.append(round(t, 4))


def clap(bar, steps=(4, 12), vel=1.0):
    for s in steps:
        T["clap"].add(E.clap(vel * E.rng.uniform(0.92, 1.05)), tt(bar, s) + E.hum(0.002))


def riq(bar, vel=1.0, steps=(2, 6, 10, 14), extra=()):
    for s in steps:
        T["riq"].add(E.riq(vel * (1.0 if s in (6, 14) else 0.88)), tt(bar, s) + E.hum(0.003))
    for s in extra:
        T["riq"].add(E.riq(vel * 0.5), tt(bar, s) + E.hum(0.003))


def shaker(bar, vel=1.0):
    for s in range(16):
        T["shaker"].add(E.shaker(vel * (0.95 if s % 4 == 2 else 0.6 if s % 2 else 0.75)), tt(bar, s) + E.hum(0.003))


def tabor_back(bar, vel=0.7, steps=(4, 12), ghosts=(7, 15)):
    for s in steps:
        T["tabor"].add(E.tabor(vel), tt(bar, s))
    for s in ghosts:
        T["tabor"].add(E.tabor(vel * 0.35), tt(bar, s))


def tabor_roll(bar, start=8, vel=0.9):
    s = float(start)
    while s < 16:
        p = (s - start) / (16 - start)
        T["tabor"].add(E.tabor(vel * (0.3 + 0.7 * p)), ts(at(bar, s)))
        s += 1.0 if p < 0.5 else 0.5


def toms(bar, start=12, pitches=(150, 125, 105, 88), vel=0.9):
    for k, p in enumerate(pitches):
        T["tom"].add(E.tom(p, vel * (0.8 + 0.07 * k)), tt(bar, start + k), 0.35 - 0.22 * k)


def frame_drum(bar, steps, vel=0.8):
    for s in steps:
        T["frame"].add(E.frame(vel, pitch=88), tt(bar, s))


def wood332(bar, vel=0.7):
    for s in (0, 3, 6, 8, 11, 14):
        T["wood"].add(E.woodblock(vel * (1 if s in (0, 8) else 0.8), hi=s not in (0, 8)), tt(bar, s) + E.hum(0.002))


def crash(bar, vel=0.8):
    T["cym"].add(E.crash(2.4, vel), tt(bar))


def boom(bar, vel=1.0):
    T["boom"].add(E.boom(vel), tt(bar))


def riser(bar_from, bars=1.0, vel=0.8):
    L = bars * BAR
    T["fx"].add(E.sweep(L, vel), tt(bar_from))
    T["cym"].add(E.rev_cym(L, vel * 0.7), tt(bar_from))


# ---------------------------------------------------------------- bass
def half_riff(root, nxt, style):
    """8-step bass figure on one chord; nxt = next root (for approach notes)"""
    if style == "bounce":      # Dancing Plague bounce: long-short-pop
        return [(0, 3, root, 1.0, 0), (3, 1, root + 12, 0.7, 1), (4, 2, root, 0.85, 0), (6, 2, root + 7, 0.85, 0)]
    if style == "drive":
        return [(0, 2, root, 1.0, 0), (2, 1, root + 12, 0.72, 1), (3, 1, root, 0.8, 0), (4, 2, root, 0.9, 0),
                (6, 1, root + 12, 0.7, 1), (7, 1, nxt + (1 if nxt < root else -1), 0.75, 0)]
    if style == "roll":
        return [(0, 1, root, 1.0, 0), (1, 1, root, 0.6, 0), (2, 1, root + 12, 0.75, 1), (3, 1, root, 0.8, 0),
                (4, 1, root, 0.9, 0), (5, 1, root + 12, 0.7, 1), (6, 1, root + 7, 0.8, 0), (7, 1, root + 12, 0.7, 1)]
    if style == "pulse":       # soft offbeat pulse (waltz section keeps moving)
        return [(0, 2, root, 0.9, 0), (2, 2, root + 12, 0.6, 1), (4, 2, root, 0.8, 0), (6, 2, root + 12, 0.6, 1)]
    raise ValueError(style)


def bass(bar, style="bounce", vel=1.0, sub=False):
    hs = HARM[bar]
    nxt_bar = HARM.get(bar + 1, HARM[0])
    segs = []
    for i, (s, c, tr) in enumerate(hs):
        e = hs[i + 1][0] if i + 1 < len(hs) else 16
        root = chord(c, tr)[0]
        nc = hs[i + 1] if i + 1 < len(hs) else nxt_bar[0]
        segs.append((s, e, root, chord(nc[1], nc[2])[0]))
    for s0, e0, root, nxt in segs:
        L = e0 - s0
        fig = half_riff(root, nxt, style)
        if L == 16:
            fig = fig + [(s + 8, l, m, v, p) for s, l, m, v, p in half_riff(root, nxt, style)]
        for s, l, m, v, p in fig:
            if s >= L:
                continue
            l = min(l, L - s)
            g = at(bar, s0 + s)
            T["bass"].add(E.deep_bass(m, dur(g, l) * 0.9, vel * v, pop=bool(p)), ts(g))
        if sub:
            g = at(bar, s0)
            T["sub"].add(E.sub_slide([(0, root)], dur(g, L) * 0.95, vel * 0.55), ts(g))


def growl(bar, vel=1.0):
    """Dancing Plague drop bass: legato glide through the chord roots, re-opening on each note"""
    pts = []
    t0 = tt(bar)
    for s, c, tr in HARM[bar]:
        root = chord(c, tr)[0]
        pts += [(tt(bar, s) - t0, root), (tt(bar, s + 3) - t0, root + 12), (tt(bar, s + 4) - t0, root)]
        if s + 6 < 16:
            pts.append((tt(bar, s + 6) - t0, root + 7))
    pts = [p for p in pts if p[0] < BAR - 0.01]
    T["bass"].add(E.growl_bass(pts, BAR, vel), t0)


# ---------------------------------------------------------------- harmony beds
def lute_bar(bar, vel=0.8, pattern="arp"):
    for s in range(0, 16, 2 if pattern == "arp" else 1):
        _, c, tr = chord_at(bar, s)
        lv = chord(c, tr)[2]
        if pattern == "arp":
            m = lv[[0, 2, 1, 3, 0, 2, 1, 3][s // 2 % 8]]
            T["lute"].add(E.lute(m, dur(at(bar, s), 2) * 0.95, vel * (1.0 if s % 4 == 0 else 0.8)), tt(bar, s) + E.hum(0.003))
        elif pattern == "chop" and s in (2, 6, 10, 14, 7, 15):
            T["chop"].add(E.strum(lv[1:], 0.12, vel * (1.0 if s % 4 == 2 else 0.6), down=s % 4 == 2), tt(bar, s))


def strings_bar(bar, vel=0.6, spic=False):
    for i, (s, c, tr) in enumerate(HARM[bar]):
        e = HARM[bar][i + 1][0] if i + 1 < len(HARM[bar]) else 16
        sv = chord(c, tr)[1]
        if spic:
            for k in range(s, e, 2):
                if k % 4 == 2:
                    T["strings"].add(X.strings(sv, dur(at(bar, k), 1) * 0.8, vel, voices=1, spic=True), tt(bar, k))
        else:
            T["strings"].add(X.strings(sv, dur(at(bar, s), e - s) * 0.98, vel), tt(bar, s) - 0.01)


def stabs(bar, steps=(3, 6, 11, 14), vel=0.7):
    """the whole court on the hook's syncopations: short string chords"""
    for s in steps:
        _, c, tr = chord_at(bar, s)
        sv = chord(c, tr)[1]
        T["strings"].add(X.strings([m + 12 for m in sv], dur(at(bar, s), 1) * 0.8, vel, voices=1, spic=True), tt(bar, s))


def organ_bar(bar, vel=0.5):
    for i, (s, c, tr) in enumerate(HARM[bar]):
        e = HARM[bar][i + 1][0] if i + 1 < len(HARM[bar]) else 16
        root, sv, _ = chord(c, tr)
        T["organ"].add(X.organ([root + 12] + sv, dur(at(bar, s), e - s) * 0.97, vel), tt(bar, s))


def bell(bar, step=0, m=None, vel=0.8, label=None):
    m = m if m is not None else chord_at(bar, step)
    if isinstance(m, tuple):
        m = chord(m[1], m[2])[0] + 12
    T["bell"].add(X.church_bell(m, vel, length=4.0, dark=1.4), tt(bar, step))
    acc(tt(bar, step), "bell", label or "church bell", 2)


# ============================================================================ the arrangement
def build():
    reset()
    S = section
    S(0, "hook", "The hook's question on recorder + fiddle, low church bell, drone, lute")
    S(2, "groove", "Groove under the narration: kick, riq offbeats, bounce bass, lute; build in bar 4")
    S(4, "drop_1", "DROP 1: full hook (recorder + fiddle), bounce bass, claps; reply; turnaround")
    S(11, "waltz", "The dead queen's waltz: shawm melody, recorder echoes, bells, organ, woodblocks 3-3-2")
    S(18, "drop_2", "DROP 2: hook with harmony, shawm octave below, gliding growl bass; run up into F minor")
    S(25, "climax", "CLIMAX in F minor: the whole kingdom dances; octaves, stomps, claps, bells every bar")
    S(32, "final", "Back to E minor: hook, the climbing variant and the last cadence; loops to bar 1")

    drone_on = []
    for bar in range(NBARS):
        t0 = tt(bar)
        # ------------------------------------------------ 0-1 hook (question)
        if bar <= 1:
            lead(bar, CALL if bar == 0 else OPEN, vel=0.92, fid=True, label="HOOK call" if bar == 0 else "hook: open question")
            if bar == 1:
                fill(bar, vel=0.7)
            if bar == 0:
                bell(0, 0, n("E3"), 0.9, "low bell under the first note")
                T["boom"].add(E.boom(0.5), 0.0)
            lute_bar(bar, 0.55)
            frame_drum(bar, (0, 8), 0.55)
            riq(bar, 0.45)
            strings_bar(bar, 0.35)
            drone_on.append(bar)
        # ------------------------------------------------ 2-3 groove under narration
        elif bar <= 3:
            kick(bar, vel=0.9 if bar == 2 else 0.95)
            riq(bar, 0.8)
            shaker(bar, 0.6)
            bass(bar, "bounce", 0.85)
            lute_bar(bar, 0.7)
            lute_bar(bar, 0.6, "chop")
            strings_bar(bar, 0.4)
            drone_on.append(bar)
            if bar == 2:
                acc(t0, "groove", "groove starts under the narration", 3)
            else:
                tabor_roll(bar, 8, 0.9)
                riser(3, 1.0, 0.7)
                fill(bar, vel=0.85)
                acc(tt(bar, 8), "build", "tabor roll + riser into the drop", 2)
        # ------------------------------------------------ 4-10 drop 1
        elif bar <= 10:
            if bar == 4:
                crash(bar); boom(bar); bell(bar, 0, n("E3"), 0.8, "DROP 1 bell")
                acc(t0, "drop", "DROP 1", 3)
            notes = {4: CALL, 5: OPEN, 6: CALL, 7: CLOSE, 8: REPLY1, 9: REPLY2, 10: TURN}[bar]
            lead(bar, notes, vel=1.0, label={4: "hook call", 7: "hook closes on E", 8: "reply"}.get(bar))
            if bar == 5:
                fill(bar)
            if bar in (8, 9):
                lead(bar, notes, rec=False, fid=False, shawm_oct=-1, vel=0.8)
            kick(bar)
            clap(bar)
            riq(bar, 1.0)
            shaker(bar, 0.8)
            bass(bar, "bounce", 1.0)
            lute_bar(bar, 0.75)
            lute_bar(bar, 0.7, "chop")
            strings_bar(bar, 0.45)
            drone_on.append(bar)
            if bar == 7:
                bell(bar, 12, n("E3"), 0.6, "hook lands on E")
            if bar == 9:
                toms(bar, 12)
                acc(tt(bar, 12), "fill", "tom fill", 2)
            if bar == 10:
                tabor_roll(bar, 8, 0.7)
                bell(bar, 0, n("B2"), 0.7, "turnaround bell")
                acc(t0, "turn", "turnaround: hook head echo", 2)
        # ------------------------------------------------ 11-17 the queen's waltz
        elif bar <= 17:
            k = bar - 11
            c, sh_notes, rec_ans = WALTZ[k]
            if sh_notes:
                g0 = at(bar)
                sh = [(ts(g0 + s) - ts(g0), dur(g0 + s, l), m, vel_of(int(s), 0.95)) for s, l, m in sh_notes]
                tot = ts(g0 + sh_notes[-1][0] + sh_notes[-1][1]) - ts(g0)
                T["shawm"].add(X.shawm(sh, tot, 1.0, seed=bar), t0)
                # fiddle doubles the shawm an octave up, softly (the band plays the queen's tune)
                for s, l, m in sh_notes:
                    T["fiddle2"].add(E.fiddle(m + 12, dur(g0 + s, l) * 0.92, 0.45, "legato" if l >= 2 else "spic"),
                                     ts(g0 + s) + 0.006)
                for s, l, m in sh_notes:
                    LEDGER(tt(bar, s), m, "shawm")
            if rec_ans:
                lead(bar, rec_ans, vel=0.85, fid=False, rec_vel=0.9)
                acc(tt(bar, 12), "answer", "recorder echoes the shiver", 1)
            if k == 0:
                acc(t0, "section", "the dead queen's waltz begins (shawm)", 3)
            if k in (0, 2, 4):
                bell(bar, 0, chord(c if c != "EmC" else "Em")[0] + 12, 0.75, "deep bell")
            kick(bar)
            clap(bar, vel=0.85)
            riq(bar, 0.85)
            wood332(bar, 0.75)
            bass(bar, "pulse" if k < 6 else "bounce", 0.95)
            organ_bar(bar, 0.5)
            strings_bar(bar, 0.4)
            lute_bar(bar, 0.5)
            lute_bar(bar, 0.6, "chop")
            if k == 3:
                toms(bar, 12, (130, 110, 95, 82))
            if k == 6:
                tabor_roll(bar, 4, 0.95)
                riser(17, 1.0, 0.9)
                fill(bar, vel=0.9)
                acc(tt(bar, 4), "build", "build into drop 2", 2)
            if k < 6:
                shaker(bar, 0.6)
        # ------------------------------------------------ 18-24 drop 2
        elif bar <= 24:
            if bar == 18:
                crash(bar); boom(bar, 1.1); bell(bar, 0, n("E3"), 0.9, "DROP 2 bell")
                acc(t0, "drop", "DROP 2", 3)
            notes = {18: CALL, 19: OPEN, 20: CALL, 21: CLOSE, 22: REPLY1, 23: REPLY2, 24: RUN_TO_F}[bar]
            lead(bar, notes, vel=1.0, harmony=bar <= 23, shawm_oct=-1 if bar <= 23 else None,
                 label={18: "hook + harmony", 22: "reply with harmony", 24: "run up into F minor"}.get(bar))
            if bar == 19:
                fill(bar)
            kick(bar)
            clap(bar)
            tabor_back(bar, 0.55)
            riq(bar, 1.0, extra=(15,))
            shaker(bar, 0.85)
            if bar <= 23:
                growl(bar, 0.7)
                bass(bar, "drive", 0.55)
            else:
                bass(bar, "drive", 1.0)
            lute_bar(bar, 0.75)
            lute_bar(bar, 0.75, "chop")
            strings_bar(bar, 0.5)
            drone_on.append(bar)
            if bar == 21:
                bell(bar, 12, n("E3"), 0.6, "hook lands on E")
                toms(bar, 12)
            if bar == 24:
                tabor_roll(bar, 8, 1.0)
                riser(24, 1.0, 1.0)
                organ_bar(bar, 0.5)
                acc(tt(bar, 8), "build", "run + roll into the F-minor climax", 2)
        # ------------------------------------------------ 25-31 climax in F minor
        elif bar <= 31:
            if bar == 25:
                crash(bar, 1.0); boom(bar, 1.2)
                acc(t0, "drop", "CLIMAX: key lifts to F minor", 3)
            notes = {25: CALL, 26: OPEN, 27: CALL, 28: CLOSE, 29: REPLY1, 30: REPLY2, 31: TWIST}[bar]
            tr = 0 if bar == 31 else 1
            lead(bar, notes, tr=tr, vel=1.0, harmony=bar <= 30, shawm_oct=-1, flute_oct=1 if bar <= 30 else None,
                 label={25: "hook in F minor", 29: "reply", 31: "twist Fm -> B7, home to E"}.get(bar))
            if bar == 26:
                fill(bar, tr=1)
            bell(bar, 0, chord(chord_at(bar, 0)[1], chord_at(bar, 0)[2])[0] + 12, 0.75 if bar != 25 else 0.95,
                 "bell every bar")
            kick(bar, long=True)
            clap(bar)
            T["crowdclap"].add(X.crowd_clap(0.9), tt(bar, 4)); T["crowdclap"].add(X.crowd_clap(0.9), tt(bar, 12))
            for s in (0, 4, 8, 12):
                T["stomp"].add(X.stomp(0.9), tt(bar, s) - 0.004)
            tabor_back(bar, 0.6)
            riq(bar, 1.0, extra=(7, 15))
            shaker(bar, 0.9)
            bass(bar, "roll", 1.0, sub=True)
            lute_bar(bar, 0.8)
            lute_bar(bar, 0.8, "chop")
            strings_bar(bar, 0.55)
            organ_bar(bar, 0.45)
            stabs(bar)
            drone_on.append(bar)
            if bar in (27, 29):
                crash(bar, 0.6)
            if bar == 28:
                toms(bar, 12)
            if bar == 31:
                tabor_roll(bar, 8, 1.0)
                toms(bar, 12, (160, 130, 108, 90), 1.0)
                acc(tt(bar, 8), "twist", "B7: the floor tilts back to E minor", 3)
        # ------------------------------------------------ 32-35 final
        else:
            if bar == 32:
                crash(bar); boom(bar, 1.1); bell(bar, 0, n("E3"), 0.95, "FINAL: back home in E minor")
                acc(t0, "drop", "FINAL: hook back in E minor", 3)
            notes = {32: CALL, 33: OPEN, 34: CLIMB, 35: FINAL}[bar]
            lead(bar, notes, vel=1.0, harmony=True, shawm_oct=-1, flute_oct=1 if bar < 35 else None,
                 label={34: "the climbing variant", 35: "last cadence"}.get(bar))
            if bar == 33:
                fill(bar)
            if bar < 35:
                kick(bar); clap(bar); riq(bar, 1.0, extra=(15,)); shaker(bar, 0.85); tabor_back(bar, 0.55)
                bass(bar, "drive", 1.0)
                for s in (0, 8):
                    T["stomp"].add(X.stomp(0.8), tt(bar, s) - 0.004)
                lute_bar(bar, 0.75); lute_bar(bar, 0.7, "chop")
                strings_bar(bar, 0.5)
                drone_on.append(bar)
            else:
                # last bar: stop-time hits on the hook's dotted rhythm, then the bell on the final E
                for s in (0, 3, 4, 6, 8, 10):
                    kick(bar, (s,), 0.95)
                    T["chop"].add(E.strum(chord(chord_at(bar, s)[1])[2][1:], 0.12, 1.0), tt(bar, s))
                    acc(tt(bar, s), "hit", "stop-time hit", 2)
                bass(bar, "bounce", 1.0)
                clap(bar, (4,))
                strings_bar(bar, 0.5)
                bell(bar, 12, n("E3"), 1.0, "final E: bell (loop point follows)")
                T["kick"].add(E.club_kick(1.0, long=True), tt(bar, 12)); KICKS.append(round(tt(bar, 12), 4))
                acc(tt(bar, 12), "hit", "final E", 3)

    # drone (hurdy-gurdy / bagpipe E-B) through the bars marked, a key change aware
    for bar in drone_on:
        tr = 1 if 25 <= bar <= 30 else 0
        if bar == 31:
            continue
        T["drone"].add(E.drone(BAR + 0.08, [n("E3") + tr, n("B3") + tr], [1.0, 0.7]), tt(bar) - 0.04)
    acc(LOOP, "loop", "loop point = bar 1 downbeat", 3)
    return T
