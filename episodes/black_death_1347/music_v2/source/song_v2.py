"""
THE BLACK DEATH V2 -- "the plague dance": score and arrangement.

136 BPM, 4/4, light 16th swing, G Dorian (the medieval dance mode: minor with a bright E natural), with sly
chromatic neighbours (F#, C#) and a Phrygian Ab for the sinister touches. 51 bars = 90.000 s exactly.

Design rules taken from the studio's two most addictive tracks (see ../README.md, "What V2 learned"):
  * KURU   the lead never sits: short notes, a repeated-note start, a leap, a quick turn, rests that the band
           answers; the bass lives on the 8th OFFBEATS with octave "pops" (the bounce); hands everywhere
  * TETANUS a short cell repeated and sequenced (3+3+2), harmonic-minor "grin", a deliberate gap for a response,
           offbeat hats, an oom-pah bass, an arpeggio counter-line on the dulcimer
V1 (bell cascade, falling tragic lines, sustained gurdy, organ, drones) is NOT reused musically.

Notes are (step, length, midi) on the 16th grid; gs = bar * 16 + step.
"""
import os

import numpy as np

import bd2_inst as I
import engine as E
from engine import SR

TITLE = "The Black Death V2"
BPM = 136.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
NBARS = 51
DURATION = 90.0
SWING = 0.54
N = int(round(DURATION * SR))


def set_length(seconds):
    global N, DURATION
    DURATION = seconds
    N = int(round(seconds * SR))


def ts(gs):
    gs = float(gs)
    pair = np.floor(gs / 2); r = gs - 2 * pair
    frac = r * SWING if r <= 1 else SWING + (r - 1) * (1 - SWING)
    return (pair + frac) * 2 * S16


def at(bar, step=0):
    return bar * 16 + step


def dur(gs, length):
    return ts(gs + length) - ts(gs)


def nm(s):
    """'G4' / 'F#5' / 'Bb3' -> midi"""
    pc = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]]
    k = 1
    while s[k] in "#b":
        pc += 1 if s[k] == "#" else -1
        k += 1
    return 12 * (int(s[k:]) + 1) + pc


def mel(spec):
    """'0:1:D5 2:1:D5 3:2:G5' -> [(step, len, midi)]"""
    out = []
    for tok in spec.split():
        s, l, m = tok.split(":")
        out.append((float(s), float(l), nm(m)))
    return out


# ============================================================================ harmony
CH = {  # bass root (midi), chord tones (pcs)
    "Gm": (31, [7, 10, 2]), "C": (36, [0, 4, 7]), "C7": (36, [0, 4, 7, 10]), "D": (38, [2, 6, 9]),
    "D7": (38, [2, 6, 9, 0]), "F": (41 - 12, [5, 9, 0]), "Eb": (39, [3, 7, 10]), "Bb": (34, [10, 2, 5]),
    "Ab": (32, [8, 0, 3]), "Cm": (36, [0, 3, 7]), "Dsus": (38, [2, 7, 9]),
}


def tones(ch, lo=55, hi=84):
    return [m for m in range(lo, hi) if m % 12 in CH[ch][1]]


# ============================================================================ hook candidates (4 bars each)
# Every candidate is a CALL (2 bars) and an ANSWER (2 bars) over its own chord loop.
CANDIDATES = {
    # A: jig sequence, dotted skips (x.xx.x.x), the cell climbs a step per bar, Eb "smirk" over D
    "A_skip": dict(
        chords=[["Gm"] * 4, ["C"] * 4, ["Gm"] * 4, ["D"] * 4],
        bars=[mel("0:1:D5 2:1:D5 3:2:G5 5:1:F5 6:2:D5 8:1:Bb4 10:1:C5 11:2:D5 13:1:Bb4 14:2:G4"),
              mel("0:1:E5 2:1:E5 3:2:G5 5:1:F5 6:2:E5 8:1:C5 10:1:D5 11:2:E5 13:1:C5 14:2:A4"),
              mel("0:1:D5 2:1:D5 3:2:G5 5:1:F5 6:2:D5 8:1:Bb4 10:1:C5 11:2:D5 13:1:Bb4 14:2:G4"),
              mel("0:1:F#5 2:1:F#5 3:2:A5 5:1:G5 6:2:F#5 8:1:D5 10:1:Eb5 11:2:D5 13:1:C5 14:1:A4 15:1:F#4")]),
    # C: hemiola leaps (cells of 3 steps against the four-on-the-floor), arpeggios that climb, never sigh
    "C_hemiola": dict(
        chords=[["Gm"] * 4, ["C"] * 4, ["Gm"] * 4, ["D"] * 4],
        bars=[mel("0:2:G4 3:2:D5 6:2:G5 9:1:F5 10:1:G5 12:2:D5 14:2:Bb4"),
              mel("0:2:C5 3:2:E5 6:2:G5 9:1:A5 10:1:G5 12:2:E5 14:2:C5"),
              mel("0:2:G4 3:2:D5 6:2:G5 9:1:F5 10:1:G5 12:2:Bb5 14:2:A5"),
              mel("0:2:F#5 3:2:A5 6:2:D6 9:1:C6 10:1:A5 12:1:Bb5 13:1:A5 14:2:F#5")]),
    # D: "the sneak": starts on the offbeat after the kick, sly chromatic lower-neighbour turn, sequence on C,
    #    Eb-D-C-Bb run over D with a pickup into the next call
    "D_sneak": dict(
        chords=[["Gm"] * 4, ["C"] * 4, ["Gm"] * 4, ["D"] * 4],
        bars=[mel("2:1:D5 3:1:D5 4:2:G5 6:1:F#5 7:1:G5 8:2:D5 10:1:Bb4 11:1:C5 12:2:D5"),
              mel("2:1:C5 3:1:C5 4:2:E5 6:1:D#5 7:1:E5 8:2:C5 10:1:A4 11:1:Bb4 12:2:C5"),
              mel("2:1:D5 3:1:D5 4:2:G5 6:1:F#5 7:1:G5 8:2:D5 10:1:Bb4 11:1:C5 12:2:D5"),
              mel("2:1:A4 3:1:A4 4:2:D5 6:1:C#5 7:1:D5 8:1:Eb5 9:1:D5 10:1:C5 11:1:Bb4 12:2:A4 14:1:F#4 15:1:A4")]),
    # E: octave hop + rest + tumbling 16ths: a shout and a giggle
    "E_hop": dict(
        chords=[["Gm"] * 4, ["C"] * 4, ["Gm"] * 4, ["D"] * 4],
        bars=[mel("0:1:G4 1:2:G5 4:1:F5 5:1:D5 6:2:F5 8:1:G4 9:2:G5 12:1:Bb5 13:1:A5 14:1:G5 15:1:F5"),
              mel("0:2:G5 2:1:E5 3:2:C5 6:2:E5 8:1:C5 9:2:C6 12:1:Bb5 13:1:A5 14:2:G5"),
              mel("0:1:G4 1:2:G5 4:1:F5 5:1:D5 6:2:F5 8:1:G4 9:2:G5 12:1:Bb5 13:1:A5 14:1:G5 15:1:F5"),
              mel("0:2:A5 2:1:F#5 3:2:D5 6:2:Eb5 8:1:D5 9:1:C5 10:2:A4")]),
    # F: the chosen hook, refined from D. Bar 3 climbs higher (the answer rises: Kuru), the gaps on 14-15
    #    are left for the band's answers (dulcimer / bell ding: Tetanus' "gap for the signature")
    "F_plague": dict(
        chords=[["Gm"] * 4, ["C"] * 4, ["Gm"] * 4, ["D"] * 4],
        bars=[mel("2:1:D5 3:1:D5 4:2:G5 6:1:F#5 7:1:G5 8:2:D5 10:1:Bb4 11:1:C5 12:2:D5"),
              mel("2:1:C5 3:1:C5 4:2:E5 6:1:D#5 7:1:E5 8:2:C5 10:1:A4 11:1:Bb4 12:2:C5"),
              mel("2:1:D5 3:1:D5 4:2:Bb5 6:1:A5 7:1:Bb5 8:2:G5 10:1:F5 11:1:G5 12:2:D5"),
              mel("2:1:A4 3:1:A4 4:2:D5 6:1:C#5 7:1:D5 8:1:Eb5 9:1:D5 10:1:C5 11:1:Bb4 12:2:A4 14:1:F#4 15:1:A4")],
        answers=[mel("14:1:G5 15:1:D5"), mel("14:1:G5 15:1:E5"), mel("14:1:Bb5 15:1:G5"), None]),
}

# ============================================================================ tracks
SPEC = {  # name: (pan, room, plate, hall, delay, stem)
    "kick": (0, 0, 0, 0, 0, "drums"), "clap": (0.0, 0.08, 0.12, 0, 0, "drums"),
    "cajon": (-0.05, 0.1, 0.04, 0, 0, "drums"), "hat": (0.3, 0.04, 0, 0, 0, "drums"),
    "snare": (-0.08, 0.1, 0.08, 0, 0, "drums"), "tom": (0, 0.14, 0, 0.04, 0, "drums"),
    "shaker": (-0.45, 0.05, 0, 0, 0, "percussion"), "tamb": (0.5, 0.06, 0.03, 0, 0, "percussion"),
    "bongo": (0.38, 0.1, 0.04, 0, 0, "percussion"), "tumba": (-0.3, 0.1, 0.04, 0, 0, "percussion"),
    "darb": (0.22, 0.1, 0.03, 0, 0, "percussion"), "wood": (-0.55, 0.1, 0.05, 0, 0.0, "percussion"),
    "sleigh": (0.6, 0.06, 0.04, 0, 0, "percussion"), "frame": (-0.2, 0.1, 0, 0.02, 0, "percussion"),
    "bass": (0, 0, 0, 0, 0, "bass"), "sub": (0, 0, 0, 0, 0, "bass"),
    "recorder": (0.08, 0.1, 0.14, 0.05, 0.16, "lead"), "gurdy": (-0.12, 0.1, 0.1, 0.04, 0.06, "lead"),
    "recorder2": (-0.35, 0.12, 0.14, 0.06, 0.1, "counter"), "dulcimer": (0.4, 0.1, 0.1, 0.04, 0.0, "counter"),
    "fiddle": (0.3, 0.12, 0.1, 0.05, 0.05, "counter"),
    "lute": (-0.3, 0.1, 0.06, 0.02, 0, "lute"), "lute_lead": (0.2, 0.1, 0.08, 0.03, 0.05, "lute"),
    "bell": (0.1, 0.05, 0.04, 0.3, 0, "bells"), "carillon": (0.25, 0.08, 0.08, 0.2, 0.0, "bells"),
    "drone": (0, 0.12, 0.04, 0.05, 0, "drone"),
    "fx": (0, 0.05, 0.1, 0.2, 0, "fx"), "boom": (0, 0.03, 0, 0.08, 0, "fx"),
}
STEMS = ["drums", "percussion", "bass", "lead", "counter", "lute", "bells", "drone", "fx"]
T = {}
SECTIONS = []
ACCENTS = []
EVENTS = []
MIDI_NOTES = []
CHORDS = {}
GURDY = []            # (t, dur, midi, v) collected, rendered as continuous phrases
KICKS = []


class STrack(E.Track):
    def __init__(self, n, pan, room, plate, hall, dly, stem):
        super().__init__(n, pan, room, plate, stem)
        self.hall, self.dly = hall, dly

    def add_st(self, x, t, pan=None, gain=1.0):
        p = self.pan if pan is None else pan
        gl, gr = np.cos((p + 1) * np.pi / 4) * 1.4142, np.sin((p + 1) * np.pi / 4) * 1.4142
        self.add(x * np.array([gl, gr])[None, :], t, gain=gain)


def reset():
    for c in (T, CHORDS):
        c.clear()
    for c in (SECTIONS, ACCENTS, EVENTS, MIDI_NOTES, GURDY, KICKS):
        c.clear()
    E.reseed(1347); I.reseed(1347)
    import bd_inst as B
    B.reseed(1347)
    for k, (p, r, pl, h, d, st) in SPEC.items():
        T[k] = STrack(N, p, r, pl, h, d, st)


def ev(layer, gs, midi=None, vel=1.0, length=None, label=None):
    t = ts(gs)
    d = dur(gs, length) if length else None
    EVENTS.append(dict(t=round(t, 4), layer=layer, midi=midi, vel=round(float(vel), 3),
                       dur=None if d is None else round(d, 4), bar=int(gs // 16) + 1, step=int(gs % 16),
                       **({"label": label} if label else {})))
    if midi is not None and d is not None:
        MIDI_NOTES.append((layer, t, d, midi, vel))


def section(bar, name, txt):
    SECTIONS.append((bar, name, txt))
    ACCENTS.append((ts(at(bar)), "section", name))


def accent(gs, kind, text):
    ACCENTS.append((ts(gs), kind, text))


def chords(bar, chs):
    CHORDS[bar] = list(chs)


def chord_at(bar, beat=0):
    return CHORDS.get(bar, ["Gm"] * 4)[beat]


# ============================================================================ melodic players
def recorder(bar, notes, vel=1.0, tr=0, trk="recorder", seed=None, gate=0.82, scoops=True):
    """the recorder plays the hook: short, tongued, a scoop into accented leaps, slurred 16th turns"""
    seq = []
    prev = None
    for k, (s, l, m) in enumerate(notes):
        d = dict(s=s, l=l, m=m + tr, gate=gate if l <= 2 else 0.9)
        if scoops and prev is not None and m - prev >= 5 and l >= 2:
            d["scoop"] = 0.6
        if l == 1 and prev is not None and abs(m - prev) <= 2 and (s % 2 == 1):
            d["slur"] = True
        if l >= 3:
            d["vib"] = 18
        seq.append(d)
        prev = m
    for t, y in I.recorder_phrase(seq, lambda s: ts(at(bar, s)) + I.hum(1.5), vel=vel,
                                  seed=seed if seed is not None else bar * 13 + 5):
        T[trk].add(y, t)
    for s, l, m in notes:
        ev(trk, at(bar, s), m + tr, vel, l)


def gurdy(bar, notes, vel=1.0, tr=0, stacc=0.62):
    """hurdy-gurdy ACCENTS: short wheel strokes, never sustained"""
    for s, l, m in notes:
        g = at(bar, s)
        GURDY.append((ts(g) + I.hum(1.5), dur(g, l) * (stacc if l <= 2 else 0.8), m + tr, vel * (1.0 if s % 4 == 0 else 0.9)))
        ev("gurdy", g, m + tr, vel, l)


def lute_lead(bar, notes, vel=1.0, tr=0, oct=0):
    for s, l, m in notes:
        g = at(bar, s)
        T["lute_lead"].add(I.lute(m + tr + 12 * oct, dur(g, l) * 1.1, vel * (1.0 if s % 2 == 0 else 0.85)),
                           ts(g) + I.hum(2))
        ev("lute_lead", g, m + tr + 12 * oct, vel, l)


def dulcimer_line(bar, notes, vel=0.7, tr=0, ring=0.5):
    for s, l, m in notes:
        g = at(bar, s)
        T["dulcimer"].add(I.dulcimer(m + tr, vel * (1.0 if s % 4 == 0 else 0.82), ring=ring), ts(g) + I.hum(2))
        ev("dulcimer", g, m + tr, vel, l)


def render_gurdy():
    if not GURDY:
        return
    ph = sorted(GURDY)
    groups, cur = [], [ph[0]]
    for nt in ph[1:]:
        if nt[0] - (cur[-1][0] + cur[-1][1]) < 0.16:
            cur.append(nt)
        else:
            groups.append(cur); cur = [nt]
    groups.append(cur)
    for gr in groups:
        y = I.gurdy(gr, 1.0)
        T["gurdy"].add(y, gr[0][0])


# ============================================================================ rhythm section
def kick(bar, steps=(0, 4, 8, 12), vel=1.0):
    for s in steps:
        g = at(bar, s)
        T["kick"].add(I.kick(vel * (1.0 if s % 8 == 0 else 0.95)), ts(g))
        KICKS.append(ts(g))
        ev("kick", g, None, vel)


def backbeat(bar, steps=(4, 12), vel=1.0, cajon=True):
    for s in steps:
        g = at(bar, s)
        T["clap"].add(I.clap(vel), ts(g))
        if cajon:
            T["cajon"].add_st(I.hit("cajon_slap", vel * 0.9), ts(g) - 0.001)
        ev("clap", g, None, vel)


def hats(bar, vel=0.6, steps=(2, 6, 10, 14), open_last=False):
    for s in steps:
        T["hat"].add(I.soft_hat(vel * I.rng().uniform(0.9, 1.05), open_=(open_last and s == 14)),
                     ts(at(bar, s)) + I.hum(1))


SHK = [1.0, 0.42, 0.78, 0.5]


def shaker(bar, vel=0.6, steps=range(16)):
    for s in steps:
        nmk = "shk_down" if s % 2 == 0 else "shk_up"
        T["shaker"].add_st(I.hit(nmk, vel * SHK[s % 4] * I.rng().uniform(0.85, 1.1), maxlen=0.12),
                           ts(at(bar, s)) + I.hum(2))


def tamb(bar, vel=0.5, steps=(2, 6, 10, 14)):
    for s in steps:
        T["tamb"].add_st(I.hit("tamb", vel * I.rng().uniform(0.85, 1.05), maxlen=0.25), ts(at(bar, s)) + I.hum(2))


# the "hands": a bongo / tumba / darbuka conversation (Kuru's tumbao logic on medieval-sounding skins)
HANDS = [(1, "bongo_hi_mute", 0.45), (3, "bongo_hi", 0.75), (6, "bongo_lo", 0.7), (7, "bongo_hi_mute", 0.5),
         (9, "bongo_hi_mute", 0.45), (11, "bongo_hi", 0.78), (13, "bongo_hi_mute", 0.5), (14, "bongo_lo", 0.8),
         (15, "bongo_hi", 0.55)]
LOWHANDS = [(7, "tumba", 0.8), (10, "tumba_open", 0.6), (14, "tumba", 0.9), (15, "tumba", 0.6)]


def hands(bar, vel=0.6, low=True):
    for s, k, v in HANDS:
        trk = "bongo"
        T[trk].add_st(I.hit(k, vel * v * I.rng().uniform(0.88, 1.08), maxlen=0.3), ts(at(bar, s)) + I.hum(2.5))
    if low:
        for s, k, v in LOWHANDS:
            T["tumba"].add_st(I.hit(k, vel * v * I.rng().uniform(0.9, 1.05), maxlen=0.4), ts(at(bar, s)) + I.hum(2))


DOUMTEK = [(0, "darb_doum", 0.9), (3, "darb_tek", 0.55), (6, "darb_doum", 0.75), (8, "darb_tek", 0.7),
           (10, "darb_doum", 0.7), (11, "darb_tek", 0.45), (13, "darb_tek", 0.5), (14, "darb_tek", 0.75),
           (15, "darb_ka", 0.5)]


def darbuka(bar, vel=0.6, pat=DOUMTEK):
    for s, k, v in pat:
        T["darb"].add_st(I.hit(k, vel * v * I.rng().uniform(0.9, 1.05), maxlen=0.35), ts(at(bar, s)) + I.hum(2))


def wood(bar, vel=0.5, steps=(3, 11)):
    for s in steps:
        T["wood"].add_st(I.hit("wood", vel * I.rng().uniform(0.85, 1.05), maxlen=0.15), ts(at(bar, s)) + I.hum(1.5))


def sleigh(bar, vel=0.4, steps=(2, 6, 10, 14)):
    for s in steps:
        T["sleigh"].add_st(I.hit("sleigh", vel * I.rng().uniform(0.85, 1.05), maxlen=0.35), ts(at(bar, s)) + I.hum(2))


def groove(bar, level=1.0, hat=True, shk=True, hnd=True, tb=False, drb=False, wd=False, slg=False, clap=True,
           kick_steps=(0, 4, 8, 12)):
    kick(bar, kick_steps, level)
    if clap:
        backbeat(bar, vel=0.95 * level)
    if hat:
        hats(bar, 0.6 * level)
    if shk:
        shaker(bar, 0.55 * level)
    if hnd:
        hands(bar, 0.6 * level)
    if tb:
        tamb(bar, 0.45 * level)
    if drb:
        darbuka(bar, 0.55 * level)
    if wd:
        wood(bar, 0.45 * level)
    if slg:
        sleigh(bar, 0.35 * level)


# ---------------------------------------------------------------------------- bass: a personality, not roots
# (step, length, interval from root, vel, pop)  -- 8th offbeats + octave pops + a walking pickup
RIFF = [(2, 1, 0, 0.95, False), (3, 1, 12, 0.7, True), (6, 1, 0, 0.92, False), (7, 1, 7, 0.62, False),
        (10, 1, 0, 0.95, False), (11, 1, 12, 0.72, True), (13, 1, 10, 0.6, False), (14, 1, 7, 0.85, False),
        (15, 1, 5, 0.62, False)]


def bass(bar, riff=RIFF, vel=1.0, root=None, ch=None):
    for s, l, iv, v, pop in riff:
        c = ch or chord_at(bar, int(s) // 4)              # follows chord changes inside the bar
        r0 = CH[c][0] if root is None else root
        g = at(bar, s)
        d = dur(g, l)
        m = r0 + iv
        T["bass"].add(I.bounce_bass([(0, m)], d * 0.9, v * vel, pop=pop), ts(g) + I.hum(1.0))
        ev("bass", g, m, v * vel, l)


def drone(bar, root=43, vel=0.5, pulses=(2, 6, 10, 14)):
    """gurdy drone strings with wrist strokes on the offbeats"""
    t0 = ts(at(bar))
    T["drone"].add(I.gurdy_drone_pulse(root, BAR, [ts(at(bar, s)) - t0 for s in pulses], vel), t0)


def lute_chops(bar, vel=0.6, steps=(2, 6, 10, 14), voicing=None):
    """the lute as a rhythm guitar: damped offbeat chords (the 'pah' of the oom-pah)"""
    for s in steps:
        ch = chord_at(bar, s // 4)
        vo = voicing or [m for m in tones(ch, 55, 70)][:3]
        g = at(bar, s)
        for k, m in enumerate(vo):
            T["lute"].add(I.lute_chop(m, dur(g, 1) * 0.9, vel * (1.0 - 0.1 * k)), ts(g) + k * 0.007 + I.hum(1.5))
        ev("lute", g, vo[0], vel, 1)


def bell_ding(bar, step=14, m=91, vel=0.6):
    """the small sinister bell: one tuned strike in a gap of the hook (subtle, never a toll)"""
    g = at(bar, step)
    T["bell"].add_st(I.church_bell(m, vel, length=2.2, size=0.35), ts(g))
    ev("bell", g, m, vel, 2)


def impact(bar, vel=1.0):
    g = at(bar)
    T["boom"].add(I.sub_boom(vel), ts(g))
    accent(g, "impact", f"impact bar {bar + 1}")


# ============================================================================ preview of one hook candidate
def build_preview(name):
    """8 bars: hook call+answer on recorder (+ lute) over the full groove, then again with the gurdy and the
    dulcimer answering; same groove for every candidate so they can be compared fairly"""
    cand = CANDIDATES[name]
    reset()
    for rep in range(2):
        for k in range(4):
            bar = rep * 4 + k
            chords(bar, cand["chords"][k])
            groove(bar, 1.0, tb=rep == 1, drb=rep == 1)
            bass(bar)
            lute_chops(bar, 0.5)
            drone(bar, 43, 0.35)
            recorder(bar, cand["bars"][k], 1.0)
            ans = cand.get("answers", [None] * 4)[k]
            if ans:
                dulcimer_line(bar, ans, 0.8, tr=12 if rep == 1 else 0, ring=0.6)
                if k == 1:
                    bell_ding(bar, 14)
            if rep == 1:
                gurdy(bar, cand["bars"][k], 0.85, tr=-12)
                lute_lead(bar, cand["bars"][k], 0.7)
    render_gurdy()
    return T


# ============================================================================ the song's material
HOOK = CANDIDATES["F_plague"]["bars"]                   # the chosen hook (see hook_candidates/)
HOOK_ANS = CANDIDATES["F_plague"]["answers"]
CH_HOOK = [["Gm"] * 4, ["C"] * 4, ["Gm"] * 4, ["D"] * 4]
# sinister turn: the C bar becomes Ab (Phrygian bII); same rhythm, the cell slides onto Ab-C-Eb
HOOK_DARK = [HOOK[0],
             mel("2:1:C5 3:1:C5 4:2:Eb5 6:1:D5 7:1:Eb5 8:2:C5 10:1:Ab4 11:1:Bb4 12:2:C5"),
             mel("2:1:D5 3:1:D5 4:2:G5 6:1:F#5 7:1:G5 8:2:Eb5 10:1:D5 11:1:C5 12:2:D5"),
             HOOK[3]]
CH_DARK = [["Gm"] * 4, ["Ab"] * 4, ["Gm"] * 4, ["D"] * 4]
# B theme: hemiola arpeggio climbs (cells of 3 against the four-on-the-floor) over the folk-rock IV-bVII-i-V
B_TH = [mel("0:2:C5 3:2:E5 6:2:G5 9:1:A5 10:1:G5 12:2:E5 14:2:C5"),
        mel("0:2:C5 3:2:F5 6:2:A5 9:1:C6 10:1:A5 12:2:F5 14:2:C5"),
        mel("0:2:D5 3:2:G5 6:2:Bb5 9:1:D6 10:1:Bb5 12:2:G5 14:2:D5"),
        mel("0:2:F#5 3:2:A5 6:2:D6 9:1:C6 10:1:A5 12:1:Bb5 13:1:A5 14:2:F#5")]
CH_B = [["C"] * 4, ["F"] * 4, ["Gm"] * 4, ["D"] * 4]
# the same climbs over the hook's chords: the finale's counter-hook (interlocks: hook starts on step 2,
# the climb on 0-3-6-9)
B_OVER_HOOK = CANDIDATES["C_hemiola"]["bars"]
# octave-hop riff (gurdy) and the recorder's "giggle" answer, for the sinister turn
HOP = [mel("0:1:G4 1:2:G5 4:1:F5 5:1:D5 6:2:F5 8:1:G4 9:2:G5 12:1:Ab5 13:1:G5 14:1:F5 15:1:D5"),
       mel("0:1:Ab4 1:2:Ab5 4:1:G5 5:1:Eb5 6:2:G5 8:1:Ab4 9:2:Ab5 12:1:C6 13:1:Bb5 14:1:Ab5 15:1:G5"),
       mel("0:1:G4 1:2:G5 4:1:F5 5:1:D5 6:2:F5 8:1:G4 9:2:G5 12:1:Bb5 13:1:A5 14:1:G5 15:1:F5"),
       mel("0:2:A5 2:1:F#5 3:2:D5 6:2:Eb5 8:1:D5 9:1:C5 10:2:A4 12:1:C5 13:1:D5 14:1:Eb5 15:1:F#5")]
GIGGLE = mel("13:1:D6 14:1:C6 15:1:A5")
# harmony a third below the hook (finale)
HARM = [mel("2:1:Bb4 3:1:Bb4 4:2:D5 6:1:D5 7:1:D5 8:2:Bb4 10:1:G4 11:1:A4 12:2:Bb4"),
        mel("2:1:G4 3:1:G4 4:2:C5 6:1:C5 7:1:C5 8:2:G4 10:1:F4 11:1:G4 12:2:G4"),
        mel("2:1:Bb4 3:1:Bb4 4:2:G5 6:1:F#5 7:1:G5 8:2:D5 10:1:D5 11:1:Eb5 12:2:Bb4"),
        mel("2:1:F#4 3:1:F#4 4:2:A4 6:1:A4 7:1:A4 8:1:C5 9:1:Bb4 10:1:A4 11:1:G4 12:2:F#4")]

RIFF_ROLL = [(1, 1, 0, 0.55, False), (2, 1, 0, 0.95, False), (3, 1, 12, 0.72, True), (5, 1, 0, 0.55, False),
             (6, 1, 0, 0.9, False), (7, 1, 12, 0.7, True), (9, 1, 0, 0.55, False), (10, 1, 0, 0.95, False),
             (11, 1, 12, 0.72, True), (13, 1, 10, 0.6, False), (14, 1, 7, 0.85, False), (15, 1, 12, 0.7, True)]
RIFF_DARK = [(2, 2, 0, 0.95, False), (6, 1, 0, 0.85, False), (7, 1, 12, 0.6, True), (10, 2, 0, 0.92, False),
             (14, 1, 1, 0.75, False), (15, 1, 0, 0.62, False)]
RIFF_INTRO = [(2, 1, 0, 0.8, False), (6, 1, 0, 0.75, False), (10, 1, 0, 0.8, False), (14, 1, 7, 0.7, False),
              (15, 1, 5, 0.55, False)]


def dulcimer_arp(bar, vel=0.42, oct=1, steps=range(16)):
    """Tetanus' 16th arpeggio counter-line (up-down through the triad), on the dulcimer"""
    ch = chord_at(bar)
    tri = [m for m in tones(ch, 62 + 12 * (oct - 1), 90)][:4]
    order = [0, 1, 2, 3, 2, 1, 0, 1]
    for s in steps:
        m = tri[order[s % 8] % len(tri)]
        g = at(bar, s)
        T["dulcimer"].add(I.dulcimer(m, vel * (1.0 if s % 4 == 0 else 0.72) * I.rng().uniform(0.92, 1.06), ring=0.32),
                          ts(g) + I.hum(2))
        ev("dulcimer", g, m, vel, 1)


def snare_fill(bar, start=12, vel=0.7, roll=False):
    st = range(start, 16)
    for k, s in enumerate(st):
        v = vel * (0.55 + 0.45 * k / max(1, len(st) - 1))
        for h in ((0, 0.5) if roll else (0,)):
            T["snare"].add_st(I.hit("rope_snare_hi", v * (1 if h == 0 else 0.7), maxlen=0.3), ts(at(bar, s + h)))
    accent(at(bar, start), "fill", f"snare fill bar {bar + 1}")


def hand_fill(bar, start=8, vel=0.8):
    for k, s in enumerate(range(start, 16)):
        v = vel * (0.6 + 0.4 * k / max(1, 15 - start))
        T["darb"].add_st(I.hit("darb_tek" if s % 2 else "darb_doum", v, maxlen=0.3), ts(at(bar, s)))
        T["tumba"].add_st(I.hit("tumba" if s % 4 < 2 else "bongo_lo", v * 0.7, maxlen=0.3), ts(at(bar, s)) + 0.003)
    accent(at(bar, start), "fill", f"hand-drum fill bar {bar + 1}")


def swell_into(bar, L=None, vel=0.5):
    L = L or BEAT * 2
    vo = tones(chord_at(bar), 62, 76)[:3]
    x = sum(np.pad(I.dulcimer(m, 0.8, ring=0.8), (0, 0)) for m in [vo[0]]) if False else None
    xs = [I.dulcimer(m, 0.8, ring=0.9) for m in vo]
    n = max(len(v) for v in xs)
    x = np.zeros(n)
    for v in xs:
        x[:len(v)] += v
    w = I.reverse_swell(x, L)
    T["fx"].add(w * vel, ts(at(bar)) - len(w) / SR)


# the small bell is a minor-tuned bell (prime, minor-third tierce): pick a pitch whose tierce fits the chord
BELL_FOR = {"Gm": 91, "C": 91, "D": 93, "Ab": 87, "Eb": 91, "F": 84}


def hook_block(bar0, material=None, chs=None, rec=1.0, gur=0.0, lute=0.0, ans=True, bell_at=(), dul_tr=12,
               rec_oct=0, fid=0.0, giggle=()):
    material = material or HOOK
    chs = chs or CH_HOOK
    for k in range(4):
        bar = bar0 + k
        chords(bar, chs[k])
        if rec:
            recorder(bar, material[k], rec, tr=12 * rec_oct)
        if gur:
            gurdy(bar, material[k], gur, tr=-12)
        if lute:
            lute_lead(bar, material[k], lute)
        if fid:
            for s, l, m in material[k]:
                g = at(bar, s)
                T["fiddle"].add(I.fiddle(m, dur(g, l) * 0.85, fid * (1.0 if s % 4 == 0 else 0.85), spic=l <= 1),
                                ts(g) + 0.006 + I.hum(2))
                ev("fiddle", g, m, fid, l)
        if ans and HOOK_ANS[k] and material is not HOOK_DARK:
            dulcimer_line(bar, HOOK_ANS[k], 0.8, tr=dul_tr - 12, ring=0.6)
        if k in bell_at:
            bell_ding(bar, 14, BELL_FOR[chs[k][0]], 0.55)
        if k in giggle:
            recorder(bar, GIGGLE, 0.8, trk="recorder2", seed=bar)
    accent(at(bar0, 2), "hook", "hook (call)")
    accent(at(bar0 + 2, 2), "hook", "hook (answer, climbs to Bb5)")


def bars_groove(b0, b1, **kw):
    for bar in range(b0, b1):
        groove(bar, **kw)


def build():
    reset()
    # ------------------------------------------------------------------ 0:00 INTRO (bars 1-2): hook at once
    section(0, "INTRO", "the hook from the first offbeat on recorder + lute, kick and hands already dancing")
    chords(0, ["Gm"] * 4); chords(1, ["C"] * 4)
    for bar in (0, 1):
        recorder(bar, HOOK[bar], 0.85)
        lute_lead(bar, HOOK[bar], 0.8)
        kick(bar, vel=0.85)
        hats(bar, 0.45)
        shaker(bar, 0.45)
        hands(bar, 0.5, low=bar == 1)
    bass(1, RIFF_INTRO, 0.75)
    backbeat(1, (12,), 0.8)
    dulcimer_line(0, HOOK_ANS[0], 0.75, ring=0.6)
    gurdy(1, mel("14:1:F#4 15:1:A4"), 0.8)
    snare_fill(1, 12, 0.5)
    swell_into(2, vel=0.45)
    accent(at(0, 2), "hook", "hook on recorder + lute (intro)")

    # ------------------------------------------------------------------ 0:03.5 DROP 1 (bars 3-10)
    section(2, "DROP 1", "full dance groove: four-on-the-floor, bounce bass on the offbeats, the hook twice")
    impact(2, 0.8)
    hook_block(2, rec=1.0, lute=0.75, bell_at=(1,))
    hook_block(6, rec=1.0, lute=0.7, gur=0.75, bell_at=(1,))
    for bar in range(2, 10):
        groove(bar, 1.0, tb=bar >= 6)
        bass(bar)
        lute_chops(bar, 0.5)
        drone(bar, 43, 0.32)
    snare_fill(9, 12, 0.6)
    accent(at(6), "layer", "hurdy-gurdy joins under the hook, tambourine enters")

    # ------------------------------------------------------------------ 0:17.6 THE FAIR (bars 11-18)
    section(10, "THE FAIR", "B theme: the recorder climbs in hemiola, dulcimer 16ths, darbuka; then the gurdy takes the hook")
    for k in range(4):
        bar = 10 + k
        chords(bar, CH_B[k])
        recorder(bar, B_TH[k], 0.95)
        dulcimer_arp(bar, 0.38)
        lute_lead(bar, B_TH[k], 0.45, oct=-1)
    accent(at(10), "theme", "B theme: the climb (hemiola)")
    hook_block(14, rec=0.55, gur=1.0, lute=0.85, giggle=(0, 1, 2), bell_at=(3,), dul_tr=12)
    for bar in range(10, 18):
        groove(bar, 1.0, tb=True, drb=True, wd=bar >= 14)
        bass(bar)
        lute_chops(bar, 0.5)
    hand_fill(13, 12, 0.7)
    accent(at(14), "layer", "the gurdy leads; the recorder giggles in the gaps")
    snare_fill(17, 8, 0.65, roll=True)
    swell_into(18, vel=0.5)

    # ------------------------------------------------------------------ 0:31.8 THE SINISTER TURN (bars 19-26)
    section(18, "SINISTER TURN", "Phrygian Ab: the hook slides onto Ab, a low bell, the octave-hop riff -- still dancing")
    impact(18, 0.9)
    T["bell"].add_st(I.church_bell(55, 0.8, length=4.0, size=0.9), ts(at(18)))
    ev("bell", at(18), 55, 0.8, 16); accent(at(18), "bell", "low bell G3: the sinister turn")
    hook_block(18, material=HOOK_DARK, chs=CH_DARK, rec=0.95, gur=0.85, lute=0.0, ans=False, bell_at=(1, 3))
    for k in range(4):
        bar = 22 + k
        chords(bar, CH_DARK[k])
        gurdy(bar, HOP[k], 0.95, tr=-12)
        recorder(bar, [(s, l, m) for s, l, m in HOP[k] if s >= 8], 0.8, trk="recorder2", seed=bar + 99)
        lute_lead(bar, HOP[k], 0.55, oct=-1)
    accent(at(22), "theme", "octave-hop riff: gurdy calls, recorder answers")
    for bar in range(18, 26):
        if bar == 25:
            # stop-time on beats 3-4: total stillness except the little bell, then a pickup
            groove(bar, 1.0, tb=True, kick_steps=(0, 4))
            bass(bar, [r for r in RIFF_DARK if r[0] < 8])
            bell_ding(bar, 8, 93, 0.7)
            accent(at(bar, 8), "freeze", "stop-time: the bell alone (bar 26 beats 3-4)")
            snare_fill(bar, 14, 0.7)
            continue
        groove(bar, 1.0, tb=bar >= 22, drb=True, wd=bar < 22)
        bass(bar, RIFF_DARK if bar < 22 else RIFF)
        lute_chops(bar, 0.45)
    for bar in (19, 21, 23):
        hats(bar, 0.4, steps=(14,), open_last=True)

    # ------------------------------------------------------------------ 0:45.9 DROP 2 (bars 27-34)
    section(26, "DROP 2", "everyone dances: hook + gurdy + lute + dulcimer 16ths, rolling bass, sleigh bells")
    impact(26, 1.0)
    hook_block(26, rec=1.0, gur=0.8, lute=0.75, bell_at=(1,), ans=False)
    hook_block(30, rec=1.0, gur=0.85, lute=0.75, bell_at=(1, 3), ans=False, giggle=(0, 2))
    for bar in range(26, 34):
        groove(bar, 1.05, tb=True, drb=True, slg=True)
        bass(bar, RIFF_ROLL)
        lute_chops(bar, 0.5)
        dulcimer_arp(bar, 0.36)
        drone(bar, 43, 0.32)
    for k in range(4):                                   # descant harmony the second time
        recorder(30 + k, HARM[k], 0.6, trk="recorder2", seed=300 + k)
    accent(at(30), "layer", "second recorder joins a third below the hook")
    hand_fill(33, 8, 0.75)

    # ------------------------------------------------------------------ 1:00.0 HAND-DRUM BREAK (bars 35-36)
    section(34, "BREAK", "two bars: bass and hands play the hook alone, then the snare roll and a one-beat kick drop")
    chords(34, ["Gm"] * 4); chords(35, ["D"] * 4)
    for k, bar in enumerate((34, 35)):
        mat = HOOK[0] if k == 0 else HOOK[3]
        for s, l, m in mat:                               # the bass sings the hook (two octaves down)
            g = at(bar, s)
            T["bass"].add(I.bounce_bass([(0, m - 36 + 12)], dur(g, l) * 0.85, 0.9, pop=(l == 1)), ts(g))
            ev("bass", g, m - 24, 0.9, l)
        hands(bar, 0.75)
        darbuka(bar, 0.6)
        backbeat(bar, vel=0.8)
        shaker(bar, 0.5)
        lute_lead(bar, mat, 0.7)
    kick(34, (0, 4, 8, 12), 0.9)
    kick(35, (0, 4, 8), 0.9)
    snare_fill(35, 4, 0.75, roll=True)
    swell_into(36, vel=0.6)
    accent(at(35, 12), "freeze", "kick drop on beat 4 before the finale")

    # ------------------------------------------------------------------ 1:03.5 FINALE (bars 37-48)
    section(36, "FINALE", "the hook and its counter-hook together, fiddle doubling, the whole band answers")
    impact(36, 1.0)
    hook_block(36, rec=1.0, gur=0.85, lute=0.8, bell_at=(1,), ans=True)
    for k in range(4):                                    # counter-hook: the climbs interlock with the hook
        dulcimer_line(36 + k, B_OVER_HOOK[k], 0.55, tr=12, ring=0.4)
        recorder(36 + k, B_OVER_HOOK[k], 0.45, trk="recorder2", seed=360 + k)
    accent(at(36), "theme", "counter-hook: the B climbs interlock with the hook")
    hook_block(40, rec=1.0, gur=0.9, lute=0.8, fid=0.8, bell_at=(1, 3), ans=False)
    for k in range(4):
        recorder(40 + k, HARM[k], 0.6, trk="recorder2", seed=400 + k)
    accent(at(40), "layer", "fiddle doubles the hook, descant harmony")
    hook_block(44, rec=1.0, gur=0.95, lute=0.85, fid=0.85, bell_at=(0, 1, 2), ans=True, giggle=(0, 1, 2))
    for k in range(4):
        dulcimer_line(44 + k, B_OVER_HOOK[k], 0.5, tr=12, ring=0.4)
    accent(at(44), "peak", "everything: hook, counter-hook, giggles, bells in the gaps")
    for bar in range(36, 48):
        groove(bar, 1.1, tb=True, drb=True, slg=bar >= 40, wd=bar >= 44)
        bass(bar, RIFF_ROLL if bar >= 40 else RIFF)
        lute_chops(bar, 0.55)
        if bar < 40 or bar >= 44:
            dulcimer_arp(bar, 0.3) if bar >= 44 else None
    snare_fill(43, 12, 0.6)
    snare_fill(47, 8, 0.7, roll=True)

    # ------------------------------------------------------------------ 1:24.7 ENDING (bars 49-51)
    section(48, "ENDING", "the call one last time, a cadence through Eb, the final hit on G and a little bell")
    chords(48, ["Gm"] * 4); chords(49, ["Eb", "Eb", "D", "D"]); chords(50, ["Gm"] * 4)
    recorder(48, HOOK[0], 1.0); gurdy(48, HOOK[0], 0.95, tr=-12); lute_lead(48, HOOK[0], 0.8)
    end = mel("2:1:G5 3:1:G5 4:2:Bb5 6:1:A5 7:1:G5 8:1:F#5 9:1:G5 10:1:A5 11:1:F#5 12:2:D5 14:1:F#5 15:1:A5")
    recorder(49, end, 1.0); gurdy(49, end, 0.95, tr=-12); lute_lead(49, end, 0.8)
    for bar in (48, 49):
        groove(bar, 1.1, tb=True, drb=True, slg=True)
        bass(bar, RIFF_ROLL)
        lute_chops(bar, 0.55)
    # final hit: G everywhere, the bell rings out to 90 s
    g = at(50)
    kick(50, (0,), 1.0)
    T["clap"].add(I.clap(1.0), ts(g))
    T["boom"].add(I.sub_boom(1.0, L=1.7), ts(g))
    T["bass"].add(I.bounce_bass([(0, 31)], 1.2, 1.0, decay=0.5), ts(g)); ev("bass", g, 31, 1.0, 8)
    recorder(50, mel("0:6:G5"), 1.0)
    gurdy(50, mel("0:6:G5"), 0.9, tr=-12)
    for k, m in enumerate((43, 50, 55, 58, 62, 67)):
        T["lute"].add(I.lute(m, 1.4, 0.8), ts(g) + k * 0.012)
    T["dulcimer"].add(I.dulcimer(79, 0.8, ring=1.2), ts(g))
    T["bell"].add_st(I.church_bell(67, 0.75, length=1.7, size=0.5), ts(g))
    T["bell"].add_st(I.church_bell(62, 0.45, length=1.0, size=0.4), ts(at(50, 8)))
    ev("bell", g, 67, 0.75, 16); ev("bell", at(50, 8), 62, 0.45, 8)
    accent(g, "final", "final hit on G: recorder, gurdy, lute strum, bass, bell")
    accent(at(50, 8), "bell", "a little bell, distant")
    render_gurdy()
    return T
