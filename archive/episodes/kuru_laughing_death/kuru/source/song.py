"""
KURU -- THE LAUGHING DEATH: score and arrangement.

140 BPM, D minor, 38 bars + ring-out (~67.5 s). 16th grid with a light 54 % swing.

THE HOOK ("the giggle")
  head  : D-D-F-D  in a 2-1-2-1 rhythm (steps 0,2,3,5)  -> instantly singable, dance-locked
  leap  : step 6, a jump to the PEAK note
  giggle: steps 8-11, a fast lower-neighbour wobble around the peak (G#-A-G-F): the musical "laugh"
  tail  : steps 12-15, falling to the leading tone
  Over a 4-bar phrase the head stays and the peak climbs chromatically A5 -> Bb5 -> C6 -> C#6
  (Dm | Bb | Dm | A7): laughter that keeps rising, never quite resolving, until it lands on D.
  The TWIST bar swaps F for F# (D major, "too happy") then slithers F#-F-E: playful and wrong.

Notes are (step, length, midi) on the 16th grid; gs = global 16th index (bar*16+step).
"""
import numpy as np
import instruments as I
import dsp as D
from dsp import SR

BPM = 140.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
NBARS = 38
TAIL = 2.45
SWING = 0.54
TOTAL = NBARS * BAR + TAIL
N = int(round(TOTAL * SR)) + SR


def ts(gs):
    gs = float(gs)
    pair = np.floor(gs / 2)
    r = gs - 2 * pair
    frac = r * SWING if r <= 1 else SWING + (r - 1) * (1 - SWING)
    return (pair + frac) * 2 * S16


def at(bar, step=0):
    return bar * 16 + step


def dur(gs, length):
    return ts(gs + length) - ts(gs)


# ============================================================================ pitches
_PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8,
       "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def n(s):
    return 12 * (int(s[-1]) + 1) + _PC[s[:-1]]


def mel(spec):
    """'0:2:D5 2:1:D5 ...' -> [(step, len, midi)]"""
    out = []
    for tok in spec.split():
        a, b, c = tok.split(":")
        out.append((float(a), float(b), n(c)))
    return out


# ============================================================================ material
HEAD = "0:2:D5 2:1:D5 3:2:F5 5:1:D5"
CALL = mel(HEAD + " 6:2:A5 8:1:G#5 9:1:A5 10:1:G5 11:1:F5 12:2:E5 14:2:C#5")
RESP = mel(HEAD + " 6:2:Bb5 8:1:A5 9:1:Bb5 10:1:A5 11:1:G5 12:4:F5")
CALL2 = mel(HEAD + " 6:2:C6 8:1:B5 9:1:C6 10:1:A5 11:1:G5 12:2:F5 14:2:E5")
ANS = mel("0:2:E5 2:1:E5 3:2:G5 5:1:E5 6:2:C#6 8:1:C6 9:1:C#6 10:1:A5 11:1:G5 12:1:F5 13:1:E5 14:2:C#5")
TWIST = mel("0:2:D5 2:1:D5 3:2:F#5 5:1:D5 6:2:C6 8:1:B5 9:1:C6 10:1:A5 11:1:F#5 12:1:F5 13:1:E5 14:2:C#5")
FINAL_ANS = mel("0:2:E5 2:1:E5 3:2:G5 5:1:E5 6:2:C#6 8:1:C6 9:1:C#6 10:1:A5 11:1:G5 12:1:E5 13:1:G5 14:2:C#6")
HOOK4 = [CALL, RESP, CALL2, ANS]
HOOK4_TWIST = [CALL, RESP, TWIST, ANS]
CHORDS_A = ["Dm", "Bb", "Dm", "A7"]
CHORDS_TW = ["Dm", "Bb", "D7", "A7"]

# B theme: 3+3+3+3+2+2 ("tresillo x2"), descending then bouncing back
B_THEME = [mel("0:3:Bb5 3:3:A5 6:3:G5 9:3:D5 12:2:F5 14:2:G5"),
           mel("0:3:D6 3:3:C6 6:3:Bb5 9:3:F5 12:2:A5 14:2:Bb5"),
           mel("0:3:C6 3:3:Bb5 6:3:G5 9:3:E5 12:2:G5 14:2:Bb5"),
           mel("0:2:A5 2:1:G#5 3:1:A5 4:1:G5 5:1:F5 6:2:E5 8:1:F5 9:1:E5 10:1:C#5 11:1:E5 12:4:A4")]
CHORDS_B = ["Gm", "Bb", "C7", "A7"]


def hemiola_build():
    """2 bars: the 6-step head repeated every 6 steps (3-against-4), climbing a step each time"""
    out = []
    roots = ["D5", "E5", "F5", "G5", "A5"]
    thirds = ["F5", "G5", "A5", "Bb5", "C#6"]
    for k, (r, th) in enumerate(zip(roots, thirds)):
        s = 6 * k
        out += [(s, 2, n(r)), (s + 2, 1, n(r)), (s + 3, 2, n(th)), (s + 5, 1, n(r))]
    out += [(30, 1, n("G#5")), (31, 1, n("A5"))]
    return out


# dark section: the hook an octave down, the giggle answered by kalimba an octave up
def low(notes, k=-12):
    return [(s, l, m + k) for s, l, m in notes]


C_EB = mel("0:2:Eb4 2:1:Eb4 3:2:G4 5:1:Eb4 6:2:Bb4 8:1:A4 9:1:Bb4 10:1:G4 11:1:F4 12:4:Eb4")
C_LEAD = [low(CALL), C_EB, low(CALL), low(ANS)]
CHORDS_C1 = ["Dm", "Eb", "Dm", "A7"]
CHORDS_C2 = ["Dm", "Eb", "Bb", "A7"]
C2_HEADS = [mel("0:2:D4 2:1:D4 3:2:F4 5:1:D4 6:2:A4"), mel("0:2:Eb4 2:1:Eb4 3:2:G4 5:1:Eb4 6:2:Bb4"),
            mel("0:2:D4 2:1:D4 3:2:F4 5:1:D4 6:2:Bb4"), mel("0:2:E4 2:1:E4 3:2:G4 5:1:E4 6:2:C#5")]
C2_GIGGLES = [mel("8:1:G#5 9:1:A5 10:1:G5 11:1:F5 12:2:E5 14:2:D5"), mel("8:1:A5 9:1:Bb5 10:1:G5 11:1:F5 12:4:Eb5"),
              mel("8:1:A5 9:1:Bb5 10:1:A5 11:1:G5 12:2:F5 14:2:D5"), mel("8:1:C6 9:1:C#6 10:1:A5 11:1:G5 12:1:F5 13:1:E5 14:2:C#5")]

CH = {"Dm": (38, [62, 65, 69]), "Bb": (34, [62, 65, 70]), "A7": (33, [61, 64, 67, 69]), "Gm": (31, [62, 67, 70]),
      "C7": (36, [60, 64, 67, 70]), "Eb": (39, [63, 67, 70]), "D7": (38, [62, 66, 69, 72]), "A": (33, [61, 64, 69])}

# ============================================================================ tracks
SPEC = {   # name: (pan, gain_db)   -- balanced by measured stem levels (see ../README.md)
    "kick": (0, -2.5), "clap": (0.0, 5.0), "hat": (0.25, 11.0), "shaker": (-0.35, 6.0), "cabasa": (0.45, -1.0),
    "conga": (0.3, -3.5), "bongo": (-0.35, -0.5), "clave": (0.5, -7.0), "slit": (-0.1, -4.0), "tom": (0, -3.0),
    "frame": (0, -6.0), "wood": (0.55, -6.0), "ktok": (0.0, -5.0),
    "bass": (0, 1.5), "sub": (0, -1.0),
    "lead": (0.0, 5.0), "leadwood": (0.0, -12.0), "leadplk": (0.0, -10.0), "marlow": (-0.15, -1.0), "spark": (0.3, -16.0),
    "kal": (-0.45, 1.0), "kora": (0.45, 7.0), "stab": (0.2, -1.0),
    "fx": (0, -6), "boom": (0, -6),
}
T = {}
SECTIONS = []
EVENTS = []          # (t, kind, label, strength 1-3)


def reset():
    T.clear(); SECTIONS.clear(); EVENTS.clear()
    I.reseed(1957)
    for k in SPEC:
        T[k] = np.zeros((N, 2))


def add(name, x, t, pan=None, gain=1.0):
    if -0.01 < t < 0:          # humanised notes on the very first downbeat: keep the transient
        t = 0.0
    elif t < 0:
        x = x[int(-t * SR):]
        t = 0.0
    p = SPEC[name][0] if pan is None else pan
    x = D.pan(x, p) if x.ndim == 1 else x
    i = int(round(t * SR))
    if i >= N:
        return
    m = min(len(x), N - i)
    T[name][i:i + m] += x[:m] * gain


def ev(t, kind, label, strength=1):
    EVENTS.append((round(float(t), 4), kind, label, strength))


def section(bar, name, desc):
    SECTIONS.append((bar, name, desc))


# ============================================================================ players
def vel_of(step, base):
    s = int(step) % 16
    acc = {0: 1.0, 3: 0.97, 6: 0.98, 8: 0.9, 12: 0.92}.get(s, 0.86 if s % 2 == 0 else 0.8)
    return base * acc * I.rng().uniform(0.95, 1.04)


def lead(bar, notes, vel=1.0, tr=0, layers=("bal", "wood"), flam=False, legato=0.9):
    """main melodic voice: balafon (hard mallet on accents, trad mallet elsewhere) + exact-pitch wood layer
    (+ pluck, marimba octave below, glassy octave-up sparkle when asked)."""
    for s, l, m in notes:
        g = at(bar) + s
        t = ts(g) + I.hum(2.5)
        d = dur(g, l) * legato
        v = vel_of(s, vel)
        mm = m + tr
        accent = int(s) % 16 in (0, 3, 6)
        if "bal" in layers:
            add("lead", I.sampled("bal" if accent else "baltr", mm, d, v, ring=0.13), t)
            if flam and accent:
                add("lead", I.sampled("baltr", mm, 0.02, v * 0.38, ring=0.05), t - 0.028)
        if "balsoft" in layers:
            add("lead", I.sampled("balsoft", mm, d, v, ring=0.3), t)
        if "wood" in layers:
            add("leadwood", I.wood(mm, d, v, hard=0.7 if accent else 0.5), t)
        if "plk" in layers:
            add("leadplk", I.pluck(mm, d * 0.8, v, bright=1.2, decay=0.16), t + 0.001)
        if "mar" in layers:
            add("marlow", I.sampled("mar", mm - 12, d, v * 0.95, ring=0.18), t + 0.002)
        if "spark" in layers:
            add("spark", I.wood(mm + 12, d * 0.6, v, hard=0.9, tube=False), t + 0.003)
        if "kal" in layers:
            add("kal", I.sampled("kal", mm, d, v, ring=0.35), t + 0.004, pan=0.0)


def bassline(bar, riff, vel=1.0):
    """riff: (step, len, midi, vel, pop)"""
    for s, l, m, v, pop in riff:
        g = at(bar) + s
        add("bass", I.bounce_bass([(0, m)], dur(g, l) * 0.86, v * vel, pop=bool(pop), drive0=2.5), ts(g) + I.hum(1.5))


def bb(root, end="std", vel=1.0):
    r = root
    base = [(2, 1, r, 0.95, 0), (3, 1, r + 12, 0.7, 1), (6, 1, r, 0.9, 0), (7, 1, r + 12, 0.65, 1),
            (10, 1, r, 0.92, 0), (11, 1, r + 12, 0.66, 1)]
    ends = {
        "std": [(14, 1, r, 0.88, 0), (15, 1, r + 12, 0.62, 1)],
        "fillA": [(12, 1, 41, 0.9, 0), (13, 1, 43, 0.85, 0), (14, 1, 44, 0.9, 0), (15, 1, 45, 0.95, 1)],   # F G G# A -> D
        "walkA": [(13, 1, 40, 0.85, 0), (14, 1, 43, 0.85, 0), (15, 1, 37, 0.95, 0)],                      # E G C# -> D
        "fifth": [(14, 1, r + 7, 0.85, 0), (15, 1, r + 12, 0.7, 1)],
        "none": [],
    }
    return [(s, l, m, v * vel, p) for s, l, m, v, p in base + ends[end]]


def head_bass(chord, tail="std"):
    """bass doubles the HEAD rhythm (0,2,3,5) then bounces: lead + bass hit together"""
    r = CH[chord][0]
    third = 3 if chord in ("Dm", "Gm") else 4
    out = [(0, 2, r, 1.0, 0), (2, 1, r, 0.8, 0), (3, 2, r + third, 0.95, 0), (5, 1, r, 0.8, 0),
           (6, 1, r + 12, 0.85, 1), (7, 1, r, 0.8, 0), (10, 1, r, 0.9, 0), (11, 1, r + 12, 0.65, 1)]
    return out + bb(r, tail)[6:]


def rolling(root, vel=1.0, accents=(3, 7, 11, 15)):
    """dark rolling 16ths (skips the downbeats, where the kick lives)"""
    out = []
    for s in range(16):
        if s % 4 == 0:
            continue
        out.append((s, 1, root + (12 if s in (7, 15) else 0), (0.9 if s in accents else 0.68) * vel, s in (7, 15)))
    return out


def sub_note(bar, root, beats=4, vel=0.6):
    g = at(bar)
    add("sub", I.bounce_bass([(0, root)], dur(g, beats * 4) * 0.97, vel, drive0=1.05, drive1=1.0), ts(g))


# --------------------------------------------------------------------------- drums
def kick_bar(bar, steps=(0, 4, 8, 12), vel=1.0, frame=False):
    for s in steps:
        t = ts(at(bar, s))
        add("kick", I.kick(vel * (1.0 if s % 8 == 0 else 0.95)), t)
        add("ktok", I.play_kit("conga", "tumba_m", vel * I.rng().uniform(0.8, 0.95), pitch=-1.0), t + 0.001)
        KICKS.append(t)
        if frame and s == 0:
            add("frame", I.play_kit("frame", "lo", 0.8), t + 0.002)


KICKS = []
CLAPS = []


def clap_bar(bar, steps=(4, 12), vel=1.0):
    for s in steps:
        t = ts(at(bar, s)) + I.hum(2)
        add("clap", I.clap(vel * I.rng().uniform(0.92, 1.03)), t)
        CLAPS.append(t)
        if s in (4, 12):       # backbeat body: a muted frame-drum slap under the clap
            add("clap", I.play_kit("frame", "hi_m", vel * 0.55), t - 0.002)


def hats(bar, steps=(2, 6, 10, 14), vel=0.6, open_last=False):
    for s in steps:
        o = open_last and s == steps[-1]
        add("hat", I.soft_hat(vel * I.rng().uniform(0.85, 1.05), open_=o), ts(at(bar, s)) + I.hum(2))


def shaker(bar, vel=0.7, steps=range(16)):
    for s in steps:
        lay = "down" if s % 2 == 0 else "up"
        v = vel * (1.0 if s % 4 == 2 else 0.75 if s % 2 == 0 else 0.55)
        add("shaker", I.play_kit("shaker", lay, v), ts(at(bar, s)) + I.hum(3))


# congas reinforce the 4/4 house offbeats (2, 6, 10, 14) and add two 16th "kicks" (7, 15) for spice;
# the 3-3-2 syncopation is left to the hook, so the pulse never blurs
CONGA_A = [(2, "open", 0.75), (6, "q_mute", 0.55), (7, "open", 0.6), (10, "open", 0.75), (14, "tumba", 0.75),
           (15, "tumba", 0.6)]
CONGA_B = [(0, "q_mute", 0.45), (2, "open", 0.75), (4, "q_mute", 0.4), (6, "q_open", 0.6), (7, "open", 0.55),
           (8, "q_mute", 0.45), (10, "open", 0.75), (12, "q_mute", 0.4), (14, "tumba", 0.8), (15, "tumba", 0.6)]
BONGO = [(1, "hi_m", 0.4), (2, "hi", 0.55), (5, "hi_m", 0.4), (6, "lo", 0.6), (9, "hi_m", 0.4), (10, "hi", 0.55),
         (13, "hi_m", 0.4), (14, "lo", 0.6), (15, "hi", 0.45)]


def perc(bar, pat, kit, trk, vel=1.0, until=16):
    for s, lay, v in pat:
        if s >= until:
            continue
        add(trk, I.play_kit(kit, lay, v * vel), ts(at(bar, s)) + I.hum(3))


def claves(bar, which=0, vel=0.8):
    steps = (3, 6, 10) if which == 0 else (2, 8, 11)
    for s in steps:
        add("clave", I.play_kit("clave", "c1", vel * I.rng().uniform(0.85, 1.0)), ts(at(bar, s)) + I.hum(2))


def slit(bar, step, lay="lo", vel=0.9, pitch=0.0):
    t = ts(at(bar, step))
    add("slit", I.play_kit("slit", lay, vel, pitch=pitch), t)
    return t


def tom_fill(bar, steps=(12, 13, 14, 15), pitches=(3, 1, -1, -3), vel=0.85):
    for s, p in zip(steps, pitches):
        add("tom", I.play_kit("tom", "hit", vel * (0.85 + 0.05 * (s % 4))), ts(at(bar, s)) + I.hum(2), pan=0.15 - 0.1 * (s % 4))
        add("tom", I.play_kit("conga", "tumba", vel * 0.6, pitch=p), ts(at(bar, s)) + 0.003)


def conga_roll(bar, start=8, end=16, vel0=0.35, vel1=0.9):
    k = 0
    for s in np.arange(start, end, 0.5):
        v = vel0 + (vel1 - vel0) * (s - start) / max(1, end - start)
        lay = "q_open" if int(s * 2) % 2 == 0 else "open"
        add("conga", I.play_kit("conga", lay, v), ts(at(bar) + s) + I.hum(1.5), pan=0.3 - 0.6 * (k % 2))
        k += 1


def clap_roll(bar, start=12, vel=0.7):
    for s in range(start, 16):
        add("clap", I.clap(vel * (0.6 + 0.4 * (s - start) / max(1, 15 - start))), ts(at(bar, s)))


def wood_ticks(bar, steps, vel=0.6):
    for s in steps:
        add("wood", I.play_kit("wood", "click", vel), ts(at(bar, s)) + I.hum(2))


# --------------------------------------------------------------------------- harmony parts
def kal_ostinato(bar, chord, vel=0.55, steps=range(16), oct_up=True):
    root, tones = CH[chord]
    pool = sorted(tones)
    seq = [pool[0], pool[-1], pool[1], pool[-1]]
    for s in steps:
        m = seq[s % 4]
        m = m + (12 if oct_up and m < 70 else 0)
        m = min(m, 83)
        add("kal", I.sampled("kal", m, S16 * 1.6, vel * (1.0 if s % 4 == 0 else 0.72) * I.rng().uniform(0.9, 1.05),
                             ring=0.25), ts(at(bar, s)) + I.hum(3))


def kora_arp(bar, chord, vel=0.7, steps=(0, 2, 3, 5, 6, 8, 10, 11, 13, 14)):
    root, tones = CH[chord]
    pool = [t - 12 for t in sorted(tones)] + sorted(tones)
    for k, s in enumerate(steps):
        m = pool[(k * 2) % len(pool)] if k % 3 != 2 else pool[-1]
        add("kora", I.kora(m, dur(at(bar, s), 2) * 1.5, vel * (1.0 if s in (0, 6) else 0.75)),
            ts(at(bar, s)) + I.hum(3), pan=0.45 if k % 2 == 0 else 0.25)


def stabs(bar, chord, steps=(2, 6, 10, 14), vel=0.7):
    root, tones = CH[chord]
    for s in steps:
        for j, m in enumerate(tones):
            add("stab", I.pluck(m, S16 * 1.3, vel * 0.55, bright=0.9, decay=0.1, det=12), ts(at(bar, s)) + 0.002 * j,
                pan=-0.35 + 0.7 * j / max(1, len(tones) - 1))


def mar_chord(bar, chord, step=0, vel=0.7, length=6):
    root, tones = CH[chord]
    for j, m in enumerate(tones[:3]):
        add("marlow", I.sampled("mar", m - 12, dur(at(bar, step), length), vel, ring=0.3), ts(at(bar, step)) + 0.006 * j)


# --------------------------------------------------------------------------- fx
def impact(bar, vel=1.0, label="impact"):
    t = ts(at(bar))
    add("boom", I.sub_boom(vel), t)
    add("slit", I.play_kit("slit", "lo", 0.95 * vel), t + 0.001)
    add("frame", I.play_kit("frame", "lo", 0.9 * vel), t + 0.003)
    ev(t, "impact", label, 3)


def swell_into(bar, chord, L=None):
    """reversed reverberated balafon chord swelling into the bar line (musical, not noise)"""
    t_end = ts(at(bar))
    L = L or BAR * 0.5
    root, tones = CH[chord]
    L0 = int(1.2 * SR)
    x = np.zeros(L0)
    for m in tones[:3]:
        y = I.sampled("baltr", m + 12, 0.4, 0.8)[:L0]
        x[:len(y)] += y
    w = I.reverse_swell(x, L)
    add("fx", w, t_end - len(w) / SR, gain=1.4)


def riser(bar_from, bars, vel=0.6):
    t0 = ts(at(bar_from))
    L = bars * BAR
    add("fx", D.to_st(I.riser(L, vel)), t0)
