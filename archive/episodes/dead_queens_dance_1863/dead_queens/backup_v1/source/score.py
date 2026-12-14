"""
THE DEAD QUEEN'S DANCE (1863) -- the score.

Key C# minor (harmonic: the B# leading tone is the "spirit" colour), 142 BPM, 38 bars + ring-out.

THE HOOK -- "Ra-ma-NEN-ja-na"
  The signature melody is built on the rhythm of the word itself: five plucks on 16ths 0-3-6-8-10
  (3+3+2+2), always the same head G#-G#-A-G#, and four different tails:
      a  (C#m) ... F#-E-F#~        the question
      b  (G#)  ... C#6-B#-G#       the leap and the leading tone
      c  (A)   ... F#-E-F#-E       the question again, darker chord
      d  (G#)  E-D#-E-F#-D#~ B#-C# the answer that falls home (C# anticipated on the "a" of 4)
  Harmony i - V - VI - V (C#m G# A G#).  The 3+3+2 grouping is also the kaiamba (rattle) accent pattern,
  the slit-drum call and the bass bounce, so the whole band "speaks the word".

FORM (bar = 1.690 s)                                         time
  0-1   intro      hook a,b on valiha alone + ghost bow       0.00   (room for the narration)
  2-3   rise       hook c,d + kaiamba, congas, first bass     3.38
  4-11  drop 1     full groove, hook x2                       6.76
 12-18  spirit     B-melody (same rhythm, new notes), bongos, 20.28
                   ghost psaltery, valiha ostinato; build 18
 19-26  drop 2     hook + sodina descant + bamboo stamps      32.11
 27-34  frenzy     hook in octaves, crowd claps/stomps,       45.63
                   rolling bass, everything
 35     last call  stop-time tutti "Ra-ma-NEN-ja-na" -> C#   59.15
 36-37  return     hook c,d in the intro texture -> loops     60.84
                   into bar 0 (loop point 64.225 s)
"""
import numpy as np
import common as C
import dsp as D
from dsp import SR
import instruments as I
import voices as V
from common import n, add, ev

ts = C.ts
at = C.at

# ============================================================================ harmony
ROOT = {"C#m": n("C#2"), "G#": n("G#1"), "A": n("A1"), "B": n("B1"), "F#m": n("F#1")}
PAD = {"C#m": ["G#3", "C#4", "E4"], "G#": ["G#3", "B#3", "D#4"], "A": ["A3", "C#4", "E4"],
       "B": ["B3", "D#4", "F#4"], "F#m": ["A3", "C#4", "F#4"]}
OST = {   # valiha ostinato chord tones (low, mid, high) -- octave 4/5
    "C#m": ["C#4", "G#4", "E5", "C#5"], "G#": ["G#3", "D#4", "B#4", "G#4"], "A": ["A3", "E4", "C#5", "A4"],
    "B": ["B3", "F#4", "D#5", "B4"], "F#m": ["F#3", "C#4", "A4", "F#4"]}

CYCLE = ["C#m", "G#", "A", "G#"]
HARM = {}
for b in range(38):
    HARM[b] = CYCLE[b % 4] if b < 12 else None
for b, c in zip(range(12, 19), ["A", "B", "G#", "C#m", "C#m", "G#", "A"]):
    HARM[b] = c
for b in range(19, 35):
    HARM[b] = CYCLE[(b - 19) % 4]
HARM[35] = "C#m"; HARM[36] = "A"; HARM[37] = "G#"; HARM[38] = "C#m"

# ============================================================================ melodies (step, len, note)
HEAD = [(0, 2, "G#5"), (3, 2, "G#5"), (6, 2, "A5"), (8, 2, "G#5")]
HOOK = {
    "a": HEAD + [(10, 1, "F#5"), (11, 1, "E5"), (12, 4, "F#5")],
    "b": HEAD + [(10, 2, "C#6"), (12, 2, "B#5"), (14, 2, "G#5")],
    "c": HEAD + [(10, 1, "F#5"), (11, 1, "E5"), (12, 2, "F#5"), (14, 2, "E5")],
    "d": [(0, 2, "E5"), (2, 1, "D#5"), (3, 3, "E5"), (6, 2, "F#5"), (8, 4, "D#5"), (12, 2, "B#4"), (14, 2, "C#5")],
}
BMEL = {   # the spirit section: same 3+3+2+2+2+4 rhythm, a new descending sequence
    0: [(0, 3, "C#5"), (3, 3, "B4"), (6, 2, "A4"), (8, 2, "G#4"), (10, 2, "A4"), (12, 4, "B4")],
    1: [(0, 3, "D#5"), (3, 3, "C#5"), (6, 2, "B4"), (8, 2, "A4"), (10, 2, "B4"), (12, 4, "C#5")],
    2: [(0, 3, "B#4"), (3, 3, "D#5"), (6, 2, "G#5"), (8, 2, "F#5"), (10, 2, "D#5"), (12, 4, "B#4")],
    3: [(0, 3, "C#5"), (3, 3, "E5"), (6, 2, "G#5"), (8, 1, "A5"), (9, 1, "G#5"), (10, 2, "F#5"), (12, 2, "E5"),
        (14, 2, "D#5")],
}
DESCANT = {   # sodina (end-blown flute) counter-line, long tones above the hook
    "a": [(2, 14, "E6")],
    "b": [(0, 8, "D#6"), (8, 8, "B#5")],
    "c": [(0, 10, "C#6"), (10, 6, "E6")],
    "d": [(0, 8, "D#6"), (8, 4, "B#5"), (12, 4, "C#6")],
}
LAST_CALL = [(0, 2, "G#5"), (3, 2, "G#5"), (6, 2, "A5"), (8, 2, "G#5"), (10, 2, "B#5"), (12, 4, "C#6")]


def hook_letter(bar):
    if 19 <= bar <= 34:
        return "abcd"[(bar - 19) % 4]
    if bar <= 11:
        return "abcd"[bar % 4]
    return {16: "a", 17: "b", 18: "c", 36: "c", 37: "d"}.get(bar)


# ============================================================================ helpers
def tt(bar, step):
    return ts(at(bar, step))


def dur_steps(bar, s, l):
    return ts(at(bar, s + l)) - ts(at(bar, s))


def hum(ms=4.0):
    return V.rng().normal(0, ms / 1000)


SCALE = [1, 3, 4, 6, 8, 9, 12]           # C# harmonic minor pitch classes relative to C (B# = 12 -> 0)


def third_below(m):
    """diatonic third below in C# harmonic minor"""
    pcs = sorted(p % 12 for p in SCALE)
    cands = [k for k in range(m - 5, m - 2) if k % 12 in pcs]
    return cands[0] if len(cands) == 1 else min(cands, key=lambda k: abs(m - k - 3.5))


def harmony(bar, notes, vel=0.6):
    for s, l, nm in notes:
        m = third_below(n(nm))
        add("valiha_h", V.valiha(m, dur_steps(bar, s, l) * 0.9, vel, ring=0.35), tt(bar, s) + 0.008 + hum(2))


def valiha_line(bar, notes, trk="valiha", vel=0.85, oct=0, ring=0.45, grace=False, accent=True, pan=None,
                repluck=False, double=None, pluck_oct=None, pluck_vel=0.35, label=None):
    """play a melody bar on the valiha (+ optional octave doubles)"""
    for k, (s, l, nm) in enumerate(notes):
        m = n(nm) + 12 * oct
        t = tt(bar, s) + hum(3)
        d = dur_steps(bar, s, l) * 0.92
        v = vel * (1.0 if (s in (0, 6) and accent) else 0.88 if s in (3, 8) else 0.8)
        add(trk, V.valiha(m, d, min(v, 1.0), ring=ring), t, pan)
        if grace and nm in ("A5", "C#6", "B#5") and s in (6, 10):
            g = m - (1 if nm == "A5" else 2)
            add(trk, V.valiha(g, 0.03, v * 0.55, ring=0.03), t - 0.045, pan)
        if repluck and l >= 4:
            add(trk, V.valiha(m, d * 0.45, v * 0.55, ring=ring), tt(bar, s + 2) + hum(3), pan)
        if double is not None:
            add(trk + "_lo", V.valiha(m + 12 * double, d, v * 0.62, ring=ring), t + 0.004, None)
        if pluck_oct is not None:
            add("vpluck", V.vpluck(m + 12 * pluck_oct, min(d, 0.25), pluck_vel * v), t)
    if label:
        C.HOOKS.append((tt(bar, 0), label))


# ============================================================================ drums / percussion
def kick(bar, steps=(0, 4, 8, 12), vel=1.0):
    for s in steps:
        t = tt(bar, s)
        add("kick", I.kick(vel, tone=1.05, L=0.38, fend=49.0), t)
        C.KICKS.append(t)


def clap(bar, steps=(4, 12), vel=1.0):
    for s in steps:
        t = tt(bar, s)
        add("clap", I.clap(vel), t - 0.002)
        C.SNARES.append(t)


def snare_layer(bar, steps=(4, 12), vel=0.6):
    for s in steps:
        add("snare", I.play_kit("snare", "hit", vel), tt(bar, s) - 0.001, 0.0)


KAI_ACC = [1.0, 0.45, 0.55, 0.9, 0.45, 0.55, 0.95, 0.5, 0.9, 0.45, 0.55, 0.9, 0.45, 0.55, 0.95, 0.5]


def kaiamba(bar, vel=0.7, steps=range(16)):
    """the Malagasy flat rattle: down/up strokes on every 16th, accented 3+3+2 like the hook"""
    for s in steps:
        lay = "down" if s % 2 == 0 else "up"
        add("kaiamba", I.play_kit("kaiamba", lay, vel * KAI_ACC[s]), tt(bar, s) + hum(2.5) - 0.006, 0.18)


def shaker(bar, vel=0.5):
    for s in range(16):
        lay = ("down", "up")[s % 2]
        add("shaker", I.play_kit("shaker", lay, vel * (0.9 if s % 4 == 2 else 0.5)), tt(bar, s) + hum(2) - 0.004, -0.35)


CONGA = [(2, "mute", 0.7), (3, "q_open", 0.75), (6, "q_open", 0.95), (7, "tumba", 0.7), (10, "mute", 0.7),
         (11, "open", 0.8), (14, "tumba", 0.9), (15, "tumba_m", 0.6)]


CONGA_B = [(2, "mute", 0.7), (3, "q_open", 0.7), (5, "q_mute", 0.5), (6, "q_open", 0.95), (8, "tumba_m", 0.55),
           (10, "mute", 0.7), (11, "open", 0.85), (13, "q_open", 0.6), (14, "tumba", 0.9), (15, "tumba", 0.7)]
CONGA_FILL = [(2, "mute", 0.7), (3, "q_open", 0.75), (6, "q_open", 0.95), (7, "tumba", 0.7), (10, "mute", 0.7),
              (11, "open", 0.8), (12, "q_open", 0.8), (13, "q_open", 0.85), (14, "open", 0.9), (15, "tumba", 1.0)]


def congas(bar, vel=1.0, pat=None):
    if pat is None:
        pat = CONGA_FILL if bar % 4 == 3 else CONGA_B if bar % 2 else CONGA
    for s, lay, v in pat:
        add("conga", I.play_kit("conga", lay, vel * v), tt(bar, s) + hum(3), -0.3 if "q" in lay else 0.25)


BONGO = [(1, "hi_m", 0.5), (3, "hi", 0.8), (5, "lo_m", 0.5), (6, "lo", 0.75), (9, "hi_m", 0.5), (11, "hi", 0.8),
         (13, "hi_m", 0.5), (14, "lo", 0.8), (15, "hi", 0.6)]


def bongos(bar, vel=0.8):
    for s, lay, v in BONGO:
        add("bongo", I.play_kit("bongo", lay, vel * v), tt(bar, s) + hum(3), 0.45 if "hi" in lay else -0.45)


SLIT = {"a": ((3, "lo", 0.8), (6, "hi", 1.0), (11, "lo", 0.7), (14, "hi", 0.85)),
        "b": ((3, "lo", 0.8), (6, "hi", 1.0), (10, "hi", 0.8), (12, "lo", 0.9)),
        "c": ((3, "lo", 0.8), (6, "hi", 1.0), (11, "lo", 0.7), (14, "hi", 0.85)),
        "d": ((0, "lo", 0.9), (3, "lo", 0.7), (6, "hi", 1.0), (8, "hi", 0.8), (10, "lo", 0.9), (13, "hi", 0.7),
              (14, "hi", 0.9))}


def slit(bar, vel=0.9, pat=None):
    if pat is None:
        pat = SLIT.get(hook_letter(bar) or "a", SLIT["a"])
    for s, lay, v in pat:
        add("slit", I.play_kit("slit", lay, vel * v), tt(bar, s) + hum(2), 0.2)


def clave(bar, vel=0.6, steps=(0, 3, 6, 10, 12)):
    for s in steps:
        add("clave", I.play_kit("clave", "c1", vel * (1 if s in (0, 6) else 0.8)), tt(bar, s) + hum(2), -0.5)


def hats(bar, vel=0.5, open8=True, closed16=False):
    for s in range(16):
        if open8 and s % 4 == 2:
            add("hat", I.play_kit("hat", "loose", vel * 0.9, damp=(0.09, 0.05)), tt(bar, s) + hum(2), 0.25)
        elif closed16 and s % 2 == 1:
            add("hat", I.play_kit("hat", "closed", vel * (0.55 if s % 4 == 3 else 0.4)), tt(bar, s) + hum(2), 0.3)


def tamb(bar, vel=0.5, steps=(4, 12)):
    for s in steps:
        add("tamb", I.play_kit("tamb", "hit", vel), tt(bar, s) + 0.004, 0.55)


def bamboo(bar, vel=0.8, pat=((0, 0), (3, 7), (8, 0), (10, 12), (14, 7))):
    r = ROOT[HARM[bar]] + 12
    for s, iv in pat:
        add("bamboo", V.bamboo(r + iv, vel * (1.0 if s in (0, 8) else 0.75)), tt(bar, s) + hum(2), (-0.25, 0.25)[s % 2])


def frame_lo(bar, steps=(0,), vel=0.8):
    for s in steps:
        add("frame", I.play_kit("frame", "lo", vel), tt(bar, s), 0.0)


def tom_fill(bar, start=12, pitches=(5, 3, 0, -3), vel=0.85):
    for k, p in enumerate(pitches):
        s = start + k
        add("tom", I.play_kit("tom", "hit", vel * (0.75 + 0.08 * k), pitch=p), tt(bar, s), 0.35 - 0.25 * k)


def darbuka_roll(bar, start=8, vel=0.7):
    for k, s in enumerate(np.arange(start, 16, 0.5)):
        lay = ("d1", "d3", "d2", "d4")[k % 4]
        add("darbuka", I.play_kit("darbuka", lay, vel * (0.45 + 0.55 * (s - start) / (16 - start))), ts(at(bar, s)),
            (-0.3, 0.3)[k % 2])


def snare_roll(bar, start=8, vel=0.6, rate=1.0):
    k = 0
    s = float(start)
    while s < 16:
        p = (s - start) / (16 - start)
        add("snare", I.play_kit("snare", "soft" if p < 0.5 else "hit", vel * (0.3 + 0.7 * p)), ts(at(bar, s)), 0.0)
        s += rate if p < 0.5 else rate / 2
        k += 1


def crowd(bar, clap_steps=(4, 12), stomp_steps=(0, 8), vel=1.0):
    for s in clap_steps:
        add("crowd", V.crowd_clap(vel), tt(bar, s) - 0.004)
    for s in stomp_steps:
        add("stomp", V.crowd_stomp(vel), tt(bar, s) - 0.003)


# ============================================================================ bass
BASS = {
    # step, length, interval, pop
    "rise": [(2, 2, 0, 0), (6, 1, 0, 0), (7, 1, 12, 1), (10, 2, 0, 0), (14, 2, 12, 1)],
    "drop": [(2, 1, 0, 0), (3, 1, 12, 1), (6, 2, 0, 0), (10, 1, 0, 0), (11, 1, 12, 1), (14, 1, 0, 0), (15, 1, 7, 0)],
    "spirit": [(2, 2, 0, 0), (6, 1, 0, 0), (7, 1, 12, 1), (10, 2, 0, 0), (13, 1, 0, 0), (14, 2, 12, 1)],
    "drop2": [(2, 1, 0, 0), (3, 1, 12, 1), (6, 2, 0, 0), (10, 1, 0, 0), (11, 1, 12, 1), (13, 1, 0, 0), (14, 1, 12, 1),
              (15, 1, 10, 0)],
    "frenzy": [(2, 1, 0, 0), (3, 1, 12, 1), (5, 1, 0, 0), (6, 1, 12, 1), (7, 1, 7, 0), (10, 1, 0, 0), (11, 1, 12, 1),
               (13, 1, 0, 0), (14, 1, 12, 1), (15, 1, 10, 0)],
}


def bass(bar, pat="drop", vel=1.0, root=None, slide_last=False):
    r = ROOT[HARM[bar]] if root is None else root
    notes = BASS[pat]
    for k, (s, l, iv, pop) in enumerate(notes):
        t = tt(bar, s)
        d = dur_steps(bar, s, l) * 0.86
        m = r + iv
        pts = [(0.0, m)]
        if slide_last and k == len(notes) - 1:
            nxt = ROOT[HARM.get(bar + 1) or HARM[bar]]
            pts = [(0.0, m), (d * 0.45, nxt + 12)]
        add("bass", I.bounce_bass(pts, d, vel * (1.0 if not pop else 0.8), pop=bool(pop), drive0=3.0, drive1=1.3,
                                  glide=0.04), t)


# ============================================================================ harmony beds
def pad_bar(bar, vel=0.5, cutoff=1300, bars=1.0, chord=None):
    c = chord or HARM[bar]
    d = C.BAR * bars - 0.04
    add("pad", V.pad([n(x) for x in PAD[c]], d, vel, cutoff=cutoff, att=0.08, rel=0.25), tt(bar, 0))


def ghost_bar(bar, notes, vel=0.5, bars=1.0, att=0.5, rel=0.9, oct=0):
    d = C.BAR * bars
    for k, nm in enumerate(notes):
        add("ghost", V.ghost(n(nm) + 12 * oct, d, vel * (1.0 if k == 0 else 0.75), att=att, rel=rel),
            tt(bar, 0) - att * 0.6, (-0.45, 0.45, 0.0)[k % 3])


OST_PAT = [0, 1, 2, 1, 3, 1, 2, 1, 0, 1, 2, 1, 3, 2, 1, 2]
OST_V = [1.0, 0.55, 0.7, 0.9, 0.6, 0.55, 0.95, 0.55, 0.85, 0.55, 0.7, 0.9, 0.6, 0.55, 0.95, 0.55]


def ostinato(bar, vel=0.42, chord=None, steps=range(16), oct=0):
    """valiha accompaniment: two-hand interlocking 16ths on the chord, accented 3+3+2"""
    c = chord or HARM[bar]
    tones = OST[c]
    for s in steps:
        m = n(tones[OST_PAT[s]]) + 12 * oct
        add("ost", V.valiha(m, C.S16 * 1.6, vel * OST_V[s], ring=0.12), tt(bar, s) + hum(2.5),
            (-0.55, 0.5)[s % 2])


def descant(bar, letter, vel=0.75, oct=0):
    notes = [dict(s=at(bar, s), l=l, m=n(nm) + 12 * oct, scoop=0.45 if k == 0 else 0.25,
                  vib=26 if l >= 8 else None, fall=0.0) for k, (s, l, nm) in enumerate(DESCANT[letter])]
    for t, y in V.sodina(notes, ts, vel, seed=bar):
        add("sodina", y, t + 0.006)


# ============================================================================ transitions
def riser(bar_from, bars, vel=0.5):
    L = bars * C.BAR
    add("fx", D.to_st(I.riser(L, vel, 300, 3200)), tt(bar_from, 0))


def reverse_swell(bar, src_midi=n("C#5"), L=None):
    L = L or C.BAR * 0.5
    x = V.valiha(src_midi, 1.0, 0.95, ring=0.8)
    x = x + V.valiha(src_midi - 12, 1.0, 0.8, ring=0.8)
    w = I.reverse_swell(x, L)
    add("fx_rev", w, tt(bar, 0) - L)


def cymbal_swell(bar, kind="c2"):
    x = I.play_kit("cym", kind, 0.7)
    pk = int(np.argmax(np.abs(x).max(1)))
    add("cym", x, tt(bar, 0) - pk / SR)


def impact(bar, vel=1.0):
    add("boom", I.sub_boom(vel, f0=70, f1=D.mtof(n("C#1")), L=1.8), tt(bar, 0))
    add("cym", I.play_kit("cym", "hit", 0.55 * vel, damp=(0.4, 0.5)), tt(bar, 0))


# ============================================================================ the arrangement
def build():
    C.T.clear(); C.EVENTS.clear(); C.SECTIONS.clear(); C.KICKS.clear(); C.SNARES.clear(); C.HOOKS.clear()
    I.reseed(1863)
    for name, p in [("valiha", 0.0), ("valiha_lo", -0.2), ("valiha_h", 0.35), ("vpluck", 0.12), ("ost", 0.0), ("kal", 0.3),
                    ("ghost", 0.0), ("sodina", -0.15), ("pad", 0.0), ("bass", 0.0), ("kick", 0.0), ("clap", 0.0),
                    ("snare", 0.0), ("kaiamba", 0.18), ("shaker", -0.35), ("conga", 0.0), ("bongo", 0.0),
                    ("slit", 0.2), ("clave", -0.5), ("hat", 0.25), ("tamb", 0.55), ("bamboo", 0.0), ("frame", 0.0),
                    ("tom", 0.0), ("darbuka", 0.0), ("crowd", 0.0), ("stomp", 0.0), ("fx", 0.0), ("fx_rev", 0.0),
                    ("cym", 0.0), ("boom", 0.0)]:
        C.track(name, p)

    S = C.section
    S(0, "intro", "Signature melody alone on valiha (bars 1-2: hook a, b) over a ghost bow; space for narration")
    S(2, "rise", "Hook c, d; kaiamba rattle, congas and the first bass bounce enter; snare roll into the drop")
    S(4, "drop_1", "Explosive first drop: four-on-the-floor, bounce bass, claps, full percussion; hook twice")
    S(12, "spirit", "Groove continues; new B-melody (same rhythm), bongos, ghost psaltery, valiha ostinato")
    S(18, "build", "One-bar build: kick out on beats 3-4, snare roll, riser, reverse valiha swell")
    S(19, "drop_2", "Stronger second drop: hook + sodina flute descant, bamboo stamps, open hats, busier bass")
    S(27, "frenzy", "Peak: hook in octaves, crowd claps and stomps, rolling bass, ostinato, everything")
    S(35, "last_call", "Final phrase: stop-time tutti 'Ra-ma-NEN-ja-na' landing on high C#")
    S(36, "return", "Hook c, d in the intro texture: flows back into bar 1 (loop point 64.225 s)")

    for bar in range(38):
        L = hook_letter(bar)
        c = HARM[bar]
        t0 = tt(bar, 0)
        # ------------------------------------------------------------------ INTRO 0-1
        if bar <= 1:
            valiha_line(bar, HOOK[L], vel=0.82, ring=0.6, grace=True, repluck=(L == "a"),
                        label=f"hook {L} (intro)")
            ghost_bar(bar, [PAD[c][1]], vel=0.35, att=0.6 if bar == 0 else 0.4)
            pad_bar(bar, 0.2, cutoff=650)
            add("bass", I.sub_boom(0.32, f0=D.mtof(ROOT[c]), f1=D.mtof(ROOT[c]) * 0.98, L=C.BAR * 1.1), t0)
            if bar == 1:
                kaiamba(bar, 0.32, steps=range(8, 16))
            ev(t0, "hook", f"signature melody, phrase {L}", 3 if bar == 0 else 2)
        # ------------------------------------------------------------------ RISE 2-3
        elif bar <= 3:
            valiha_line(bar, HOOK[L], vel=0.85, ring=0.5, grace=True, label=f"hook {L} (rise)")
            ghost_bar(bar, [PAD[c][1]], vel=0.3)
            kaiamba(bar, 0.55)
            congas(bar, 0.75 if bar == 2 else 0.9)
            bass(bar, "rise", 0.85)
            pad_bar(bar, 0.25, cutoff=700)
            if bar == 2:
                kick(bar, (0, 8), 0.75)
                slit(bar, 0.7)
                ev(t0, "enter", "percussion + first bass movement", 2)
            else:
                kick(bar, (0, 4, 8), 0.85)
                snare_roll(bar, 8, 0.55)
                riser(2, 2, 0.45)
                reverse_swell(4)
                ev(tt(bar, 8), "build", "snare roll into the drop", 2)
            ev(t0, "hook", f"phrase {L}", 1)
        # ------------------------------------------------------------------ DROP 1 4-11
        elif bar <= 11:
            if bar == 4:
                impact(bar)
                ev(t0, "drop", "DROP 1", 3)
            valiha_line(bar, HOOK[L], vel=0.95, ring=0.4, grace=True, double=-1, pluck_oct=1 if bar >= 8 else None,
                        pluck_vel=0.25, label=f"hook {L}")
            kick(bar)
            clap(bar)
            bass(bar, "drop", 1.0, slide_last=(bar == 11))
            kaiamba(bar, 0.65)
            congas(bar)
            slit(bar, 0.8 if L in "ac" else 0.6)
            hats(bar, 0.45, open8=True)
            pad_bar(bar, 0.32, cutoff=1100)
            if bar >= 8:
                shaker(bar, 0.45)
                tamb(bar, 0.3)
            if bar == 7:
                tom_fill(bar, 12)
                ev(tt(bar, 12), "fill", "tom fill", 2)
            if bar == 11:
                darbuka_roll(bar, 8, 0.75)
                ev(tt(bar, 8), "fill", "darbuka roll", 2)
            ev(t0, "hook", f"phrase {L}", 2 if L == "a" else 1)
        # ------------------------------------------------------------------ SPIRIT 12-18
        elif bar <= 18:
            k = bar - 12
            if k <= 3:
                valiha_line(bar, BMEL[k], vel=0.9, ring=0.45, label=f"B-melody {k + 1}")
                for s, l, nm in BMEL[k]:
                    add("kal", V.valiha(n(nm) + 12, dur_steps(bar, s, l) * 0.5, 0.45, ring=0.25), tt(bar, s) + 0.003)
                ghost_bar(bar, [PAD[c][0], PAD[c][2]], vel=0.42, att=0.5, rel=1.0)
                ostinato(bar, 0.32)
                if k == 0:
                    ev(t0, "melody", "new B-melody + ghost psaltery", 3)
                else:
                    ev(t0, "melody", f"B-melody phrase {k + 1}", 1)
            elif bar <= 17:
                valiha_line(bar, HOOK[L], vel=0.95, ring=0.4, grace=True, double=-1, label=f"hook {L} (return)")
                ghost_bar(bar, [PAD[c][2]], vel=0.35, oct=1)
                ostinato(bar, 0.34)
                ev(t0, "hook", f"hook returns, phrase {L}", 2 if L == "a" else 1)
            else:  # bar 18 build
                valiha_line(bar, HOOK["c"][:4], vel=0.95, ring=0.5, double=-1, label="hook head (build)")
                for s in (10, 11, 12, 13, 14, 15):
                    add("valiha", V.valiha(n("G#5") if s % 2 == 0 else n("A5"), C.S16 * 0.9, 0.6 + 0.04 * (s - 10),
                                           ring=0.1), tt(bar, s))
                ostinato(bar, 0.36, chord="A", steps=range(8))
                ev(t0, "build", "build: hook head, kick out after beat 2", 2)
            if bar < 18:
                kick(bar)
                clap(bar)
                bass(bar, "spirit", 0.95)
                bongos(bar, 0.75)
                kaiamba(bar, 0.6)
                congas(bar, 0.85)
                hats(bar, 0.4, open8=True)
                clave(bar, 0.45)
                pad_bar(bar, 0.26, cutoff=900)
                if bar == 15:
                    tom_fill(bar, 12, (3, 1, -2, -5))
                    ev(tt(bar, 12), "fill", "tom fill", 2)
            else:
                kick(bar, (0, 4), 1.0)
                clap(bar, (4,))
                bass(bar, "spirit", 0.9)
                kaiamba(bar, 0.6)
                snare_roll(bar, 6, 0.65)
                riser(17, 2, 0.5)
                reverse_swell(19)
                pad_bar(bar, 0.3, cutoff=1000, chord="A")
        # ------------------------------------------------------------------ DROP 2 19-26
        elif bar <= 26:
            if bar == 19:
                impact(bar, 1.1)
                ev(t0, "drop", "DROP 2", 3)
            valiha_line(bar, HOOK[L], vel=1.0, ring=0.4, grace=True, double=-1, pluck_oct=1, pluck_vel=0.3,
                        label=f"hook {L}")
            descant(bar, L, 0.7)
            kick(bar)
            clap(bar)
            snare_layer(bar, vel=0.35)
            bass(bar, "drop2", 1.0, slide_last=(bar in (22, 26)))
            kaiamba(bar, 0.7)
            congas(bar)
            slit(bar, 0.75)
            bamboo(bar, 0.75)
            hats(bar, 0.5, open8=True, closed16=(bar >= 23))
            shaker(bar, 0.45)
            tamb(bar, 0.35)
            pad_bar(bar, 0.32, cutoff=1300)
            if bar >= 23:
                ostinato(bar, 0.3)
            if bar == 22:
                tom_fill(bar, 12)
                ev(tt(bar, 12), "fill", "tom fill", 2)
            if bar == 26:
                darbuka_roll(bar, 8, 0.85)
                snare_roll(bar, 12, 0.5)
                reverse_swell(27)
                ev(tt(bar, 8), "fill", "darbuka + snare roll into the frenzy", 2)
            ev(t0, "hook", f"phrase {L} + sodina descant", 2 if L == "a" else 1)
        # ------------------------------------------------------------------ FRENZY 27-34
        elif bar <= 34:
            if bar == 27:
                impact(bar, 1.2)
                ev(t0, "drop", "FRENZY: hundreds dancing", 3)
            valiha_line(bar, HOOK[L], vel=1.0, ring=0.4, grace=True, double=-1, pluck_oct=1, pluck_vel=0.38,
                        label=f"hook {L} (octaves)")
            descant(bar, L, 0.68)
            ostinato(bar, 0.36)
            kick(bar)
            clap(bar)
            snare_layer(bar, vel=0.45)
            crowd(bar, vel=0.9 if bar < 31 else 1.0)
            bass(bar, "frenzy", 1.0, slide_last=(bar in (30, 34)))
            kaiamba(bar, 0.75)
            congas(bar)
            bongos(bar, 0.7)
            slit(bar, 0.8)
            bamboo(bar, 0.8)
            hats(bar, 0.5, open8=True, closed16=True)
            shaker(bar, 0.5)
            tamb(bar, 0.4)
            pad_bar(bar, 0.36, cutoff=1500)
            if bar >= 31:
                harmony(bar, HOOK[L], 0.62)
                ghost_bar(bar, [PAD[c][2]], vel=0.32, oct=1)
                frame_lo(bar, (0, 6, 8, 14), 0.6)
            if bar == 30:
                tom_fill(bar, 12)
                ev(tt(bar, 12), "fill", "tom fill", 2)
            if bar == 34:
                tom_fill(bar, 12, (6, 4, 1, -2), 0.95)
                ev(tt(bar, 12), "fill", "final fill", 2)
            ev(t0, "hook", f"phrase {L} (peak)", 2 if L == "a" else 1)
        # ------------------------------------------------------------------ LAST CALL 35
        elif bar == 35:
            ev(t0, "stop", "LAST CALL: stop-time tutti Ra-ma-NEN-ja-na", 3)
            valiha_line(bar, LAST_CALL, vel=1.0, ring=0.7, double=-1, pluck_oct=1, pluck_vel=0.45,
                        label="last call")
            hits = [s for s, _, _ in LAST_CALL]
            for s in hits:
                t = tt(bar, s)
                big = s in (0, 12)
                add("kick", I.kick(1.0, tone=1.05, L=0.38, fend=49.0), t); C.KICKS.append(t)
                add("clap", I.clap(0.9 if not big else 1.0), t - 0.002)
                add("crowd", V.crowd_clap(0.8), t - 0.004)
                add("kaiamba", I.play_kit("kaiamba", "hit", 0.8), t - 0.004, 0.18)
                add("slit", I.play_kit("slit", "hi" if s % 2 == 0 else "lo", 0.9), t, 0.2)
                dd = 2.0 * C.BEAT if s == 12 else dur_steps(bar, s, 1.6)
                add("bass", I.bounce_bass([(0.0, ROOT["C#m"] + (12 if s in (3, 8) else 0))], dd, 1.0,
                                          pop=s in (3, 8)), t)
                ev(t, "hit", "tutti hit", 3 if big else 2)
            add("boom", I.sub_boom(0.9, f0=70, f1=D.mtof(n("C#1")), L=2.0), tt(bar, 12))
            add("cym", I.play_kit("cym", "hit", 0.5, damp=(0.5, 0.6)), tt(bar, 12))
            descant_last = [dict(s=at(bar, 12), l=4, m=n("C#6"), scoop=0.5, vib=30)]
            for t, y in V.sodina(descant_last, ts, 0.7, seed=99):
                add("sodina", y, t)
            ghost_bar(bar, ["G#4", "C#5", "E5"], vel=0.4, att=0.25, rel=1.5)
            pad_bar(bar, 0.3, cutoff=1200)
        # ------------------------------------------------------------------ RETURN 36-37
        else:
            valiha_line(bar, HOOK[L], vel=0.85, ring=0.55, grace=True, label=f"hook {L} (return to the top)")
            ghost_bar(bar, [PAD[c][1]], vel=0.32)
            kaiamba(bar, 0.4 if bar == 36 else 0.32)
            congas(bar, 0.6 if bar == 36 else 0.5)
            if bar == 36:
                bass(bar, "rise", 0.7)
                kick(bar, (0, 8), 0.7)
            ev(t0, "hook", f"phrase {L} (outro, loops to bar 1)", 2)

    # ring-out / loop resolution: soft C# on the loop downbeat (overlaps bar 1 when looped: same chord)
    tL = C.LOOP_POINT
    add("valiha", V.valiha(n("C#5"), 0.6, 0.6, ring=0.5), tL)
    add("valiha_lo", V.valiha(n("C#4"), 0.6, 0.5, ring=0.5), tL + 0.005)
    ev(tL, "loop", "loop point (= bar 1 downbeat)", 3)
    return dict(C.T), list(C.SECTIONS), list(C.EVENTS), list(C.KICKS)
