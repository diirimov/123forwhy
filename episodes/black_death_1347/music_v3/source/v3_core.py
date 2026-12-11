"""
THE BLACK DEATH V3 -- shared score framework for the three concepts (A, B, C).

Each concept sets its own tempo, swing and length with setup(); notes are (step, length, midi) on the 16th grid,
gs = bar * 16 + step. Tracks are stereo (engine.Track) with sends: room, plate, hall, dotted-8th delay.
Every placed note is logged in EVENTS (for a beat map later) and MIDI_NOTES.
"""
import numpy as np

import engine as E
import v3_inst as I
from engine import SR

BPM = 136.0
SWING = 0.55
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
DURATION = 12.0
N = int(DURATION * SR)


def setup(bpm, swing, seconds=12.0):
    global BPM, SWING, BEAT, S16, BAR, DURATION, N
    BPM, SWING, DURATION = float(bpm), float(swing), float(seconds)
    BEAT = 60.0 / BPM
    S16 = BEAT / 4
    BAR = 4 * BEAT
    N = int(round(DURATION * SR))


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


def nm(s):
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
        s, l, m = tok.split(":")[:3]
        out.append((float(s), float(l), nm(m)))
    return out


def shift(notes, semis):
    return [(s, l, m + semis) for s, l, m in notes]


# ============================================================================ tracks
SPEC = {}       # name: (pan, room, plate, hall, delay, stem) -- set by each concept
STEMS = []
T = {}
EVENTS = []
MIDI_NOTES = []
KICKS = []
CHORDS = {}
SECTIONS = []


class STrack(E.Track):
    def __init__(self, n, pan, room, plate, hall, dly, stem):
        super().__init__(n, pan, room, plate, stem)
        self.hall, self.dly = hall, dly

    def add_st(self, x, t, pan=None, gain=1.0):
        p = self.pan if pan is None else pan
        gl, gr = np.cos((p + 1) * np.pi / 4) * 1.4142, np.sin((p + 1) * np.pi / 4) * 1.4142
        if x.ndim == 1:
            x = x[:, None]
        self.add(x * np.array([gl, gr])[None, :], t, gain=gain)


def reset(spec, stems, seed=1347):
    SPEC.clear(); SPEC.update(spec)
    STEMS[:] = list(stems)
    T.clear(); CHORDS.clear()
    for c in (EVENTS, MIDI_NOTES, KICKS, SECTIONS):
        c.clear()
    E.reseed(seed); I.reseed(seed)
    import bd_inst as B
    B.reseed(seed)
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


def chords(bar, chs):
    CHORDS[bar] = list(chs) if isinstance(chs, (list, tuple)) else [chs] * 4


def chord_at(bar, beat=0, default="Em"):
    return CHORDS.get(bar, [default] * 4)[beat]


def section(bar, name):
    SECTIONS.append((bar, name, ts(at(bar))))


# ============================================================================ generic players
def kick(bar, steps=(0, 4, 8, 12), vel=1.0, fn=None):
    fn = fn or I.kick
    for s in steps:
        g = at(bar, s)
        T["kick"].add(fn(vel * (1.0 if s % 8 == 0 else 0.95)), ts(g))
        KICKS.append(ts(g))
        ev("kick", g, None, vel)


def clap(bar, steps=(4, 12), vel=1.0, cajon=True):
    for s in steps:
        g = at(bar, s)
        T["clap"].add(I.clap(vel), ts(g))
        if cajon and "cajon" in T:
            T["cajon"].add_st(I.hit("cajon_slap", vel * 0.9), ts(g) - 0.001)
        ev("clap", g, None, vel)


def hats(bar, vel=0.6, steps=(2, 6, 10, 14), open_steps=()):
    for s in steps:
        T["hat"].add(I.soft_hat(vel * I.rng().uniform(0.9, 1.05), open_=s in open_steps), ts(at(bar, s)) + I.hum(1))


SHK = [1.0, 0.42, 0.78, 0.5]


def shaker(bar, vel=0.6, steps=range(16)):
    for s in steps:
        nmk = "shk_down" if s % 2 == 0 else "shk_up"
        T["shaker"].add_st(I.hit(nmk, vel * SHK[s % 4] * I.rng().uniform(0.85, 1.1), maxlen=0.12),
                           ts(at(bar, s)) + I.hum(2))


def tamb(bar, vel=0.5, steps=(2, 6, 10, 14), accent16=False):
    for s in steps:
        v = vel * (1.0 if s % 4 == 2 else 0.55) if accent16 else vel
        T["tamb"].add_st(I.tamb(v * I.rng().uniform(0.85, 1.05)), ts(at(bar, s)) + I.hum(2))


def seq_hits(bar, trk, pat, vel=1.0, maxlen=0.35, hum=2.0):
    """pat: [(step, kit_name, v)]"""
    for s, k, v in pat:
        T[trk].add_st(I.hit(k, vel * v * I.rng().uniform(0.9, 1.06), maxlen=maxlen), ts(at(bar, s)) + I.hum(hum))


def boom(bar, step=0, vel=1.0, trk="boom"):
    T[trk].add(I.sub_boom(vel), ts(at(bar, step)))
    ev("impact", at(bar, step), None, vel)


def bass_riff(bar, riff, root_of, vel=1.0, fn="bounce", trk="bass", lpf=None, sub_oct=0.0):
    """riff: [(step, len, interval, v, pop)]; root_of(bar, beat) -> midi root"""
    for s, l, iv, v, pop in riff:
        g = at(bar, s)
        d = dur(g, l)
        m = root_of(bar, int(s) // 4) + iv
        if fn == "bounce":
            y = I.bounce_bass([(0, m)], d * 0.9, v * vel, pop=pop, lpf=lpf, sub_oct=0.0 if pop else sub_oct)
        else:
            y = I.euro_bass(m, d * 0.85, v * vel)
        T[trk].add(y, ts(g) + I.hum(1.0))
        ev(trk, g, m, v * vel, l)


def recorder(bar, notes, vel=1.0, tr=0, trk="recorder", inst="sop", gate=0.8, scoop_leaps=True, stac=False,
             seed=None, vib_long=True):
    """kwind phrasing: tongued, scoops into accented leaps, slurred neighbour 16ths, vibrato on long notes"""
    seq = []
    prev = None
    for s, l, m in notes:
        d = dict(s=s, l=l, m=m + tr, gate=gate if l <= 2 else 0.88)
        if scoop_leaps and prev is not None and m - prev >= 5 and l >= 2:
            d["scoop"] = 0.5
        if l == 1 and prev is not None and abs(m - prev) <= 2 and (s % 2 == 1):
            d["slur"] = True
        if l >= 3 and vib_long:
            d["vib"] = 20
        if stac and l <= 1:
            d["art"] = "stac"
        seq.append(d)
        prev = m
    import kwind as W
    sd = seed if seed is not None else bar * 13 + 5
    for t, y in W.phrase(seq, 0, lambda s: ts(at(bar, s)) + I.hum(1.5), inst=inst, vel=vel, seed=sd,
                         legato="marked"):
        T[trk].add(y, t)
    for s, l, m in notes:
        ev(trk, at(bar, s), m + tr, vel, l)


def plucks(bar, notes, fn, vel=1.0, tr=0, trk="lead", ring=1.0, accent=True, label=None):
    for s, l, m in notes:
        g = at(bar, s)
        v = vel * ((1.0 if s % 4 == 0 else 0.9 if s % 2 == 0 else 0.8) if accent else 1.0)
        T[trk].add(fn(m + tr, dur(g, l) * ring, v), ts(g) + I.hum(1.5))
        ev(label or trk, g, m + tr, v, l)


def synth_phrase(bars_notes, trk="synth", vel=1.0, tr=0, gate=0.86, legato_gap=0.5, **kw):
    """bars_notes: [(bar, notes)] rendered as ONE continuous synth phrase (glide between touching notes)"""
    flat = []
    for bar, notes in bars_notes:
        for s, l, m in notes:
            g = at(bar, s)
            flat.append((ts(g), dur(g, l), m + tr, vel * (1.0 if s % 4 == 0 else 0.92), g, l))
    flat.sort()
    if not flat:
        return
    t0 = flat[0][0]
    notes = []
    for k, (t, d, m, v, g, l) in enumerate(flat):
        leg = k > 0 and (t - (flat[k - 1][0] + flat[k - 1][1])) < 0.01 and l >= 2 and flat[k - 1][3] > 0
        gd = d * (1.0 if (k + 1 < len(flat) and flat[k + 1][0] - (t + d) < 0.01 and flat[k + 1][5] >= 2) else gate)
        notes.append((t - t0, gd, m, v, leg))
        ev(trk, g, m, v, l)
    end = flat[-1][0] + flat[-1][1] + 0.4 - t0
    y = I.synth_line(notes, int(end * SR), **kw)
    T[trk].add(y, t0)
