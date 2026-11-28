"""
THE POSSESSED NUNS — 1632
Score definition. Every note of the track is placed here.

Key: D minor (harmonic minor + Phrygian Eb colour), 132 BPM, 4/4 with one 7/8 bar.
Recurring cadence identity:  bII/bVI -> V  (Eb->A, Bb->A).
"""
import numpy as np

BPM = 132.0
S16 = 60.0 / BPM / 4.0              # one sixteenth = 0.11364 s
NBARS = 36
BARLEN = [16] * NBARS
BARLEN[22] = 14                     # the 7/8 "stumble" bar
BARSTART = np.concatenate([[0], np.cumsum(BARLEN)])
SWING = 0.07                        # odd 16ths are late by 7% of a 16th

rng = np.random.default_rng(1632)


def T(bar, step=0.0):
    return (BARSTART[bar] + step) * S16


N = {}          # instrument -> list of note dicts
HITS = {}       # synthetic percussion / fx -> list of dicts


def note(inst, bar, step, pitch, dur16, vel, jit=0.004, swing=True, **kw):
    t = T(bar, step)
    if swing and abs(step - round(step)) < 1e-6 and int(round(step)) % 2 == 1:
        t += SWING * S16
    if jit:
        t += rng.normal(0, jit)
    v = float(np.clip(vel * (1 + rng.normal(0, 0.05)), 0.04, 1.0))
    N.setdefault(inst, []).append(dict(t=max(t, 0.0), d=dur16 * S16, p=int(pitch), v=v, **kw))


def hit(kind, bar, step, vel=1.0, jit=0.0015, swing=True, **kw):
    t = T(bar, step)
    if swing and abs(step - round(step)) < 1e-6 and int(round(step)) % 2 == 1:
        t += SWING * S16
    if jit:
        t += rng.normal(0, jit)
    v = float(np.clip(vel * (1 + rng.normal(0, 0.06)), 0.03, 1.0))
    HITS.setdefault(kind, []).append(dict(t=max(t, 0.0), v=v, **kw))


# ----------------------------------------------------------------- harmony
CH = {
    'Dm': (62, [0, 3, 7]), 'Bb': (58, [0, 4, 7]), 'Eb': (63, [0, 4, 7]),
    'A': (57, [0, 4, 7]), 'A7': (57, [0, 4, 7, 10]), 'Gm': (55, [0, 3, 7]),
    'C': (60, [0, 4, 7]), 'Cm': (60, [0, 3, 7]), 'D': (62, [0, 4, 7]),
    'D7': (62, [0, 4, 7, 10]), 'Bm': (59, [0, 3, 7]), 'G': (55, [0, 4, 7]),
}
H = ['Dm', 'Bb', 'Eb', 'A']
HARM = {
    0: [(0, 'Dm')], 1: [(0, 'Bb')],
    2: [(0, 'Dm')], 3: [(0, 'Bb')], 4: [(0, 'Eb')], 5: [(0, 'A')],
    6: [(0, 'Dm')], 7: [(0, 'Bb')], 8: [(0, 'Eb')], 9: [(0, 'A')],
    10: [(0, 'Gm')], 11: [(0, 'A'), (8, 'A7')],
    12: [(0, 'Dm')], 13: [(0, 'C')], 14: [(0, 'Bb')], 15: [(0, 'A')],
    16: [(0, 'Dm')], 17: [(0, 'Eb'), (8, 'A')],
    18: [(0, 'Gm')], 19: [(0, 'Eb')], 20: [(0, 'Cm')], 21: [(0, 'D7')],
    22: [(0, 'Bb'), (8, 'A')],
    23: [(0, 'Dm')], 24: [(0, 'Bb')], 25: [(0, 'Eb')], 26: [(0, 'A')],
    27: [(0, 'Gm')], 28: [(0, 'Eb'), (8, 'A')],
    29: [(0, 'D')], 30: [(0, 'Bm')], 31: [(0, 'G')], 32: [(0, 'Bb'), (8, 'A')],
    33: [(0, 'Dm')], 34: [(0, 'Bb')], 35: [(0, 'A')],
}


def chord_at(bar, step):
    c = HARM[bar][0][1]
    for s, name in HARM[bar]:
        if step >= s:
            c = name
    return c


def bass_root(name):
    r = CH[name][0] % 12
    p = 36 + ((r - 36) % 12)          # into 36..47
    if p > 45:
        p -= 12                        # keep E..A range low: 34..45
    return p


def voicing(name, lo=57, hi=72):
    root, iv = CH[name]
    pcs = {(root + i) % 12 for i in iv}
    return [p for p in range(lo, hi + 1) if p % 12 in pcs][:4]


# ----------------------------------------------------------------- the hook
# (step, semitones from D5, dur16)
HOOK = {
    1: [(0, 0, 3), (3, -5, 3), (6, 0, 2), (8, 1, 2), (10, 0, 1), (11, -1, 1), (12, 0, 2), (14, -5, 2)],
    2: [(0, 3, 3), (3, 2, 3), (6, 0, 2), (8, -1, 2), (10, -4, 2), (12, -5, 4)],
    3: [(0, 1, 3), (3, -4, 3), (6, 1, 2), (8, 3, 2), (10, 1, 1), (11, 0, 1), (12, 1, 2), (14, -4, 2)],
    4: [(0, 5, 3), (3, 3, 3), (6, 2, 2), (8, -1, 2), (10, 2, 2), (12, -5, 2), (14, -1, 2)],
    # climbing variant: launches into the next section
    '4b': [(0, 5, 3), (3, 3, 3), (6, 2, 2), (8, -1, 1), (9, 2, 1), (10, 5, 2), (12, 7, 2), (14, 11, 2)],
    # major-mode mutations for the twist
    'M1': [(0, 0, 3), (3, -5, 3), (6, 0, 2), (8, 2, 2), (10, 0, 1), (11, -1, 1), (12, 0, 2), (14, -5, 2)],
    'M2': [(0, 4, 3), (3, 2, 3), (6, 0, 2), (8, -1, 2), (10, -3, 2), (12, -5, 4)],
    'M3': [(0, 5, 3), (3, 0, 3), (6, 5, 2), (8, 7, 2), (10, 5, 1), (11, 4, 1), (12, 5, 2), (14, 0, 2)],
    'M4': [(0, 3, 3), (3, 0, 3), (6, -4, 2), (8, -5, 2), (10, -1, 2), (12, 2, 4)],
}
ACC = {0: 1.0, 3: 0.82, 6: 0.92, 8: 0.86, 10: 0.76, 11: 0.7, 12: 0.9, 14: 0.8, 9: 0.72}


def play_hook(inst, bar, which, tr=0, vel=0.8, base=74, octave=0, mordent=False,
              jit=0.004, legato=1.0, only_steps=None):
    for i, (s, o, d) in enumerate(HOOK[which]):
        if only_steps is not None and s not in only_steps:
            continue
        p = base + o + tr + 12 * octave
        v = vel * ACC.get(s, 0.75)
        if mordent and s in (0, 6) and i < 7:
            # quick upper-neighbour grace (baroque mordent)
            note(inst, bar, s - 0.25, p + 2 - (1 if (p + 2) % 12 in (1, 6, 8) else 0), 0.25, v * 0.6,
                 jit=0.002, swing=False)
        note(inst, bar, s, p, d * legato, v, jit=jit)


# ----------------------------------------------------------------- organ toccata (bariolage) figures
TOC = {
    'Dm': [74, 69, 77, 69, 76, 69, 74, 69, 73, 69, 74, 69, 76, 69, 77, 69],
    'C': [76, 67, 72, 67, 74, 67, 76, 67, 77, 67, 76, 67, 74, 67, 72, 67],
    'Bb': [74, 65, 70, 65, 72, 65, 74, 65, 75, 65, 74, 65, 72, 65, 70, 65],
    'A': [73, 64, 69, 64, 70, 64, 73, 64, 74, 64, 76, 64, 77, 64, 79, 64],
    'DmHi': [81, 74, 77, 74, 81, 74, 82, 74, 81, 74, 79, 74, 77, 74, 76, 74],
    'EbA': [79, 75, 70, 75, 79, 75, 82, 75, 81, 73, 76, 73, 79, 73, 76, 73],
    'Eb': [75, 70, 79, 70, 77, 70, 75, 70, 74, 70, 75, 70, 77, 70, 79, 70],
    'Gm': [79, 74, 82, 74, 81, 74, 79, 74, 78, 74, 79, 74, 81, 74, 82, 74],
}
GROUP332 = {0: 1.0, 3: 0.9, 6: 0.95, 8: 0.92, 11: 0.88, 14: 0.9}


def play_toc(inst, bar, fig, tr=0, vel=0.8, rests=(), dur=0.85, top_boost=1.0, jit=0.003):
    for s, p in enumerate(TOC[fig]):
        if s in rests:
            continue
        is_top = (s % 2 == 0)
        v = vel * GROUP332.get(s, 0.72) * (top_boost if is_top else 0.78)
        note(inst, bar, s, p + tr, dur if is_top else dur * 0.7, v, jit=jit)


# ----------------------------------------------------------------- helpers for rhythmic parts
def bass_pattern(bar, kind, vel=0.85):
    for s, name in HARM[bar]:
        pass
    pats = {
        # (step, interval, dur16, vel)
        'A': [(0, 0, 2.5, 0.75), (3, 0, 1, 0.8), (6, 12, 1.5, 0.9), (10, 0, 1, 0.8), (11, 0, 1, 0.7), (14, 7, 1.5, 0.85)],
        'B': [(0, 0, 1.5, 0.7), (2, 0, 1, 0.95), (3, 12, 0.8, 0.75), (6, 0, 1, 0.95), (7, 12, 0.8, 0.8),
              (10, 0, 1, 0.95), (11, 12, 0.8, 0.75), (14, 7, 1, 0.95), (15, 12, 0.7, 0.75)],
        'C': [(0, 0, 1.6, 0.9), (2, 12, 1.2, 0.85), (4, 0, 1.6, 0.85), (6, 12, 1.2, 0.85),
              (8, 0, 1.6, 0.9), (10, 12, 1.2, 0.85), (12, 0, 1.6, 0.85), (13, 0, 0.7, 0.6), (14, 12, 1.2, 0.9)],
        'F': [(0, 0, 2.5, 0.95), (3, 0, 2.5, 0.9), (6, 12, 1.5, 0.9), (8, 0, 1, 0.8),
              (9, 7, 2, 0.85), (12, 0, 1.5, 0.9), (14, 12, 1.5, 0.85)],
        'half': [(0, 0, 5, 0.95), (6, 0, 1.5, 0.8), (10, 12, 1.5, 0.75), (14, 7, 1.5, 0.8)],
        'hold': [(0, 0, 15.5, 0.8)],
    }
    for (s, iv, d, v) in pats[kind]:
        if s >= BARLEN[bar]:
            continue
        r = bass_root(chord_at(bar, s))
        note('bass', bar, s, r + iv, d, vel * v, jit=0.002)


def drums(bar, kind, fill=None, vel=1.0):
    L = BARLEN[bar]
    if kind in ('full', 'full+', 'A'):
        for s in range(0, L, 4):
            hit('kick', bar, s, 0.95 * vel)
        for s in (4, 12):
            hit('clap', bar, s, 0.85 * vel)
        for s in range(2, L, 4):
            hit('hat', bar, s, 0.55 * vel, open=(kind == 'full+'))
        for s in range(1, L, 2):
            hit('hat', bar, s, 0.22 * vel + 0.08 * rng.random())
        for s in (0, 3, 6, 8, 11, 14):
            hit('wood', bar, s, (0.55 if s in (0, 8) else 0.4) * vel, hi=(s % 2 == 1 or s == 14))
        if kind in ('full', 'full+'):
            for s in range(0, L):
                hit('shaker', bar, s, (0.35 if s % 4 == 2 else 0.18) * vel)
        if kind == 'full+':
            hit('frame', bar, 4, 0.6 * vel)
            hit('frame', bar, 12, 0.6 * vel)
            hit('clap', bar, 15, 0.3 * vel)
            for s in (7, 10):
                hit('castanet', bar, s, 0.45 * vel)
    elif kind == 'intro':
        hit('kick', bar, 0, 0.55, lp=True)
        hit('kick', bar, 8, 0.45, lp=True)
        for s in (0, 3, 6, 8, 11, 14):
            hit('wood', bar, s, 0.32 if s else 0.42, hi=(s % 2 == 1))
        for s in range(2, 16, 4):
            hit('shaker', bar, s, 0.22)
    elif kind == 'half':
        hit('kick', bar, 0, 0.95)
        hit('kick', bar, 6, 0.75)
        hit('kick', bar, 10, 0.8)
        hit('clap', bar, 8, 0.95)
        hit('frame', bar, 8, 0.7)
        for s in range(2, 16, 4):
            hit('hat', bar, s, 0.45, open=True)
        for s in (0, 3, 6, 8, 11, 14):
            hit('wood', bar, s, 0.4, hi=(s % 2 == 1))
    elif kind == 'twist':
        for s in (0, 3, 6, 9, 12, 14):
            hit('kick', bar, s, 0.9 if s in (0, 6, 12) else 0.72)
        for s in (4, 12):
            hit('rim', bar, s, 0.7)
        for s in range(0, 16):
            hit('shaker', bar, s, 0.3 if s % 2 == 0 else 0.15)
        for s in (2, 6, 10, 14):
            hit('hat', bar, s, 0.4)
        for s in (1, 5, 9, 13):
            hit('wood', bar, s, 0.3, hi=True)
    elif kind == 'seven':
        for s in (0, 4, 8, 11):
            hit('kick', bar, s, 0.95)
        for s in (4, 8, 12, 13):
            hit('clap', bar, s, 0.8 if s < 12 else 0.55)
        for s in range(0, 14):
            hit('shaker', bar, s, 0.25)
        for s in (2, 6, 10):
            hit('hat', bar, s, 0.5, open=True)
    # ------- fills
    if fill == 'wood':
        for k, s in enumerate((12, 13, 14, 15)):
            hit('wood', bar, s, 0.35 + 0.12 * k, hi=(k % 2 == 0))
    elif fill == 'toms':
        for k, (s, pr) in enumerate(((12, 2), (13, 2), (14, 1), (15, 0))):
            hit('tom', bar, s, 0.6 + 0.1 * k, pitch=pr)
    elif fill == 'toms_long':
        for k, s in enumerate(range(8, 16)):
            hit('tom', bar, s, 0.45 + 0.06 * k, pitch=2 - (k // 3))
    elif fill == 'rattle':
        hit('rattle', bar, 12, 0.7, length=0.45)
    elif fill == 'castanet':
        for s in (13, 13.5, 14, 15):
            hit('castanet', bar, s, 0.55, swing=False)


# ===================================================================== COMPOSITION
def compose():
    N.clear()
    HITS.clear()

    # -------------------------------------------------------------- INTRO 0–1 (0.0–3.6 s)
    play_hook('harp', 0, 1, vel=0.82, mordent=False)
    play_hook('harp', 1, 2, vel=0.8)
    note('tbell', 0, 0, 74, 8, 0.6)
    note('tbell', 1, 0, 77, 8, 0.5)
    hit('cbell', 0, 0, 0.75, pitch=50, swing=False)
    note('pizz', 0, 0, 50, 2, 0.6); note('pizz', 0, 8, 50, 2, 0.45)
    note('pizz', 1, 0, 46, 2, 0.6); note('pizz', 1, 8, 46, 2, 0.45)
    drums(0, 'intro'); drums(1, 'intro', fill='castanet')
    hit('revorgan', 2, 0, 0.6, chord='Dm', beats=2.0, swing=False)
    hit('rattle', 1, 10, 0.4, length=0.6)

    # -------------------------------------------------------------- A 2–5 (3.6–10.9 s)
    hit('impact', 2, 0, 0.75, swing=False)
    for i, b in enumerate(range(2, 6)):
        play_hook('harp', b, i + 1, vel=0.85, mordent=(i == 0))
        bass_pattern(b, 'A', vel=0.85)
        drums(b, 'A', fill=['', 'wood', '', 'rattle'][i])
        top = 74 + HOOK[i + 1][0][1]
        note('tbell', b, 0, top, 6, 0.42)
        for p in voicing(H[i], 57, 69):
            note('pad', b, 0, p, 15.8, 0.38, jit=0.01)
    hit('cbell', 2, 0, 0.6, pitch=50, swing=False)
    hit('cbell', 4, 0, 0.55, pitch=51, swing=False)

    # -------------------------------------------------------------- B 6–11 (10.9–21.8 s)
    LAMENT = [(0, 0, 69, 11), (0, 12, 67, 4), (1, 0, 65, 8), (1, 8, 64, 4), (1, 12, 62, 4),
              (2, 0, 67, 11), (2, 12, 65, 4), (3, 0, 64, 8), (3, 8, 61, 8)]
    for i, b in enumerate(range(6, 10)):
        play_hook('harp', b, [1, 2, 3, '4b'][i], vel=0.88, mordent=True)
        play_hook('harp', b, [1, 2, 3, '4b'][i], vel=0.4, octave=-1, only_steps=(0, 6, 12))
        bass_pattern(b, 'B', vel=0.9)
        drums(b, 'full', fill=['castanet', 'wood', 'toms', 'rattle'][i])
        note('tbell', b, 0, 74 + HOOK[[1, 2, 3, '4b'][i]][0][1], 6, 0.5)
        for p in voicing(H[i], 57, 69):
            note('pad', b, 0, p, 15.8, 0.42, jit=0.01)
        # pizzicato off-beat chord plucks
        for s in (2, 6, 10, 14):
            for p in voicing(H[i], 62, 74)[:3]:
                note('pizz', b, s, p, 1, 0.45 if s % 4 == 2 else 0.35, jit=0.006)
    for (bo, s, p, d) in LAMENT:
        if d >= 8:   # ornamental turn into long notes
            note('shawm', 6 + bo, s, p + 1 if (p + 1) % 12 in (10, 3) else p + 2, 0.5, 0.5, swing=False)
        note('shawm', 6 + bo, s + (0.5 if d >= 8 else 0), p, d - (0.5 if d >= 8 else 0) - 0.3, 0.6, jit=0.006)
    hit('cbell', 6, 0, 0.6, pitch=50, swing=False)
    hit('cbell', 8, 0, 0.55, pitch=51, swing=False)

    # build 10–11
    for s, p in [(0, 79), (3, 74), (6, 79), (7, 80), (8, 81), (11, 76), (14, 81), (15, 82)]:
        note('harp', 10, s, p, 2, 0.75 + 0.02 * s)
    for s in range(16):
        p = [81, 82, 81, 80][s % 4]
        note('harp', 11, s, p, 1, 0.55 + 0.028 * s, jit=0.003)
    note('shawm', 10, 0, 67, 7.5, 0.6); note('shawm', 10, 8, 70, 7.5, 0.65)
    note('shawm', 11, 0, 69, 15.5, 0.7)
    for p in voicing('Gm', 55, 70):
        note('pad', 10, 0, p, 15.8, 0.48)
    for p in voicing('A7', 55, 70):
        note('pad', 11, 0, p, 15.8, 0.52)
    bass_pattern(10, 'B'); bass_pattern(11, 'C', vel=0.9)
    drums(10, 'full')
    # snare-roll style build on bar 11: 8ths -> 16ths -> 32nds
    for s in range(0, 16, 4):
        hit('kick', 11, s, 0.95)
    for k, s in enumerate(list(np.arange(0, 8, 2)) + list(np.arange(8, 12, 1)) + list(np.arange(12, 15.5, 0.5))):
        hit('clap', 11, float(s), 0.3 + 0.045 * k, swing=False, small=True)
    hit('riser', 10, 0, 0.6, length=T(12) - T(10), swing=False)
    hit('revorgan', 12, 0, 0.8, chord='Dm', beats=3.0, swing=False)
    note('tbell', 10, 0, 79, 8, 0.5); note('tbell', 11, 0, 81, 8, 0.55)

    # -------------------------------------------------------------- C 12–17 organ dance (21.8–32.7 s)
    hit('impact', 12, 0, 0.95, swing=False)
    hit('cbell', 12, 0, 0.7, pitch=50, swing=False)
    figs = ['Dm', 'C', 'Bb', 'A', 'DmHi', 'EbA']
    rests = [(), (), (9, 13), (), (), ()]
    for i, b in enumerate(range(12, 18)):
        play_toc('organ', b, figs[i], vel=0.9 if i < 4 else 1.0, rests=rests[i], top_boost=1.0)
        bass_pattern(b, 'C', vel=0.9)
        drums(b, 'full+' if i >= 2 else 'full',
              fill=['', 'castanet', '', 'toms', 'wood', 'toms_long'][i])
        # harpsichord off-beat stabs
        for s in (2, 6, 10, 14):
            ch = chord_at(b, s)
            for p in voicing(ch, 60, 72)[:3]:
                note('harp', b, s, p, 0.8, 0.5 if s in (6, 14) else 0.42, jit=0.004)
        # pizzicato doubling the bass an octave up on the beat
        for s in (0, 4, 8, 12):
            note('pizz', b, s, bass_root(chord_at(b, s)) + 12, 1, 0.5)
    # organ "pedal" sustained under the toccata (low principal)
    for b, p in zip(range(12, 18), [50, 48, 46, 45, 50, 51]):
        note('organ_ped', b, 0, p, 15.5 if b != 17 else 7.5, 0.6)
    note('organ_ped', 17, 8, 45, 7.5, 0.6)
    # bells ring with the possessed figure: on the 3-3-2 points
    for b in range(12, 18):
        for s in (0, 6):
            note('tbell', b, s, TOC[figs[b - 12]][s] + 12 if s == 0 else TOC[figs[b - 12]][s], 4, 0.38)
    hit('cbell', 14, 0, 0.55, pitch=46, swing=False)
    hit('cbell', 16, 0, 0.65, pitch=50, swing=False)
    hit('rattle', 17, 8, 0.6, length=0.9)
    hit('revorgan', 18, 0, 0.7, chord='Gm', beats=2.0, swing=False)

    # -------------------------------------------------------------- D 18–22 development (32.7–41.8 s)
    hit('impact', 18, 0, 0.6, swing=False)
    hit('cbell', 18, 0, 0.75, pitch=43, swing=False)
    play_hook('harp', 18, 1, tr=5, vel=0.9, mordent=True, base=74 - 12 + 12)
    play_hook('harp', 18, 1, tr=5, vel=0.4, octave=-1, only_steps=(0, 6, 12))
    play_hook('harp', 19, 2, tr=5, vel=0.85)
    for b, ch in zip(range(18, 22), ['Gm', 'Eb', 'Cm', 'D7']):
        for p in voicing(ch, 55, 70):
            note('pad', b, 0, p, 15.8, 0.55)
    bass_pattern(18, 'B'); drums(18, 'full', fill='wood')
    bass_pattern(19, 'half'); drums(19, 'half', fill='rattle')
    # bar 20: drums drop out — the bells carry the hook in C (Phrygian Db)
    play_hook('tbell', 20, 1, tr=-2, vel=0.72, jit=0.003)
    hit('cbell', 20, 0, 0.8, pitch=48, swing=False)
    hit('cbell', 20, 8, 0.45, pitch=55, swing=False)
    bass_pattern(20, 'hold', vel=0.75)
    for s in (0, 3, 6, 8, 11, 14):
        hit('wood', 20, s, 0.45, hi=(s % 2 == 1))
    hit('rattle', 20, 4, 0.5, length=1.2)
    hit('revorgan', 21, 0, 0.75, chord='D7', beats=2.0, swing=False)
    note('shawm', 20, 0, 63, 7.5, 0.55); note('shawm', 20, 8, 62, 7.5, 0.55)
    # bar 21: everything back on the dominant
    play_hook('harp', 21, 4, tr=5, vel=0.92, mordent=True)
    note('shawm', 21, 0, 66, 7.5, 0.65); note('shawm', 21, 8, 69, 7.5, 0.7)
    bass_pattern(21, 'B'); drums(21, 'full+', fill='toms')
    hit('cbell', 21, 0, 0.6, pitch=50, swing=False)
    # bar 22: 7/8 stumble — organ stabs 2+2+3, harpsichord run into the climax
    for s, ch in [(0, 'Bb'), (4, 'Bb'), (8, 'A'), (11, 'A')]:
        for p in voicing(ch, 62, 77):
            note('organ', 22, s, p, 2.2 if s < 11 else 2.8, 0.85, jit=0.003)
    run = [62, 64, 65, 67, 69, 70, 73, 74, 76, 77, 79, 81, 82, 85]
    for s, p in enumerate(run):
        note('harp', 22, s, p, 1, 0.55 + 0.03 * s, jit=0.003)
    bass_pattern(22, 'C'); drums(22, 'seven')
    hit('riser', 21, 8, 0.55, length=T(23) - T(21, 8), swing=False)
    hit('revorgan', 23, 0, 0.9, chord='Dm', beats=2.0, swing=False)

    # -------------------------------------------------------------- E 23–28 climax (41.8–52.5 s)
    hit('impact', 23, 0, 1.0, swing=False)
    figsE = ['Dm', 'Bb', 'Eb', 'A']
    for i, b in enumerate(range(23, 27)):
        play_hook('organ', b, i + 1, vel=1.0, legato=0.92)
        play_hook('harp', b, i + 1, vel=0.6, octave=1, only_steps=(0, 3, 6, 8, 12, 14))
        play_toc('harp', b, figsE[i], tr=-12, vel=0.62, dur=0.9)
        bass_pattern(b, 'B', vel=0.95)
        drums(b, 'full+', fill=['castanet', 'wood', 'toms', 'rattle'][i])
        note('tbell', b, 0, 74 + HOOK[i + 1][0][1] + 12, 6, 0.55)
        note('tbell', b, 8, 74 + HOOK[i + 1][3][1], 4, 0.4)
        hit('cbell', b, 0, 0.6, pitch=bass_root(H[i]) + 12, swing=False)
        for p in voicing(H[i], 57, 69):
            note('pad', b, 0, p, 15.8, 0.5, jit=0.01)
    for (bo, s, p, d) in LAMENT:
        if d >= 8:
            note('shawm', 23 + bo, s, p + 12 + (1 if (p + 1) % 12 in (10, 3) else 2), 0.5, 0.55, swing=False)
        note('shawm', 23 + bo, s + (0.5 if d >= 8 else 0), p + 12, d - (0.5 if d >= 8 else 0) - 0.3, 0.62, jit=0.006)
    # 27–28: final push — hook in G, then the climbing cadence
    play_hook('organ', 27, 1, tr=5, vel=1.0, legato=0.92)
    play_toc('harp', 27, 'Gm', tr=-12, vel=0.66)
    play_toc('harp', 28, 'EbA', tr=-12, vel=0.7)
    for s, p, d in [(0, 79, 3), (3, 82, 3), (6, 79, 2), (8, 81, 2), (10, 85, 2), (12, 88, 2), (14, 85, 2)]:
        note('organ', 28, s, p, d * 0.92, 1.0 * ACC.get(s, 0.8))
        note('harp', 28, s, p + 12 if p < 85 else p, d, 0.55)
    note('shawm', 27, 0, 79, 7.5, 0.65); note('shawm', 27, 8, 82, 7.5, 0.7)
    note('shawm', 28, 0, 82, 7.5, 0.72); note('shawm', 28, 8, 85, 7.5, 0.75)
    for p in voicing('Gm', 55, 70):
        note('pad', 27, 0, p, 15.8, 0.55)
    for p in voicing('Eb', 55, 70):
        note('pad', 28, 0, p, 7.8, 0.55)
    for p in voicing('A7', 55, 70):
        note('pad', 28, 8, p, 7.8, 0.58)
    bass_pattern(27, 'B', vel=0.95); bass_pattern(28, 'C', vel=0.95)
    drums(27, 'full+', fill='wood'); drums(28, 'full+', fill='toms_long')
    note('tbell', 27, 0, 91, 6, 0.55); note('tbell', 28, 0, 87, 4, 0.5); note('tbell', 28, 8, 88, 4, 0.55)
    hit('cbell', 27, 0, 0.7, pitch=43, swing=False)
    hit('riser', 27, 0, 0.5, length=T(29) - T(27), swing=False)

    # -------------------------------------------------------------- F 29–32 the twist (52.5–59.8 s)
    # sudden D MAJOR ("false salvation"), 3-3-2 groove, plucked & airy
    hit('impact', 29, 0, 0.55, swing=False, soft=True)
    hit('cbell', 29, 0, 0.55, pitch=62, swing=False)
    twist = ['M1', 'M2', 'M3', 'M4']
    tch = ['D', 'Bm', 'G', 'Bb']
    for i, b in enumerate(range(29, 33)):
        play_hook('recorder', b, twist[i], vel=0.75, legato=0.85, jit=0.006)
        play_hook('dulcimer', b, twist[i], vel=0.7, octave=-1, jit=0.004)
        # harpsichord broken-chord arpeggios
        for s in range(0, 16, 2):
            ch = chord_at(b, s)
            vv = voicing(ch, 62, 76)
            note('harp', b, s + 1, vv[(s // 2) % len(vv)] + (12 if s % 4 == 2 else 0), 1, 0.38)
        bass_pattern(b, 'F', vel=0.9)
        drums(b, 'twist', fill=['', 'castanet', '', None][i])
        note('tbell', b, 0, 74 + HOOK[twist[i]][0][1] + 12, 6, 0.45)
        for s, ch in HARM[b]:
            for p in voicing(ch, 57, 72):
                note('pad', b, s, p, (16 - s if len(HARM[b]) == 1 else 8) - 0.2, 0.42)
    # bar 32: the floor drops back into minor; groove stops on beat 4
    HITS['kick'] = [h for h in HITS['kick'] if not (h['t'] >= T(32, 12) - 1e-3 and h['t'] < T(33) - 0.01)]
    HITS['shaker'] = [h for h in HITS['shaker'] if not (h['t'] >= T(32, 12) - 1e-3 and h['t'] < T(33) - 0.01)]
    hit('rattle', 32, 11, 0.6, length=0.5)
    hit('revorgan', 33, 0, 0.85, chord='Dm', beats=2.0, swing=False)

    # -------------------------------------------------------------- OUTRO 33–35 (59.8–65.3 s)
    hit('impact', 33, 0, 0.8, swing=False)
    hit('cbell', 33, 0, 0.8, pitch=50, swing=False)
    play_hook('harp', 33, 1, vel=0.9, mordent=True)
    play_hook('organ', 33, 1, vel=0.6, octave=-1, legato=0.9)
    play_hook('harp', 34, 2, vel=0.82)
    play_hook('organ', 34, 2, vel=0.5, octave=-1, legato=0.9)
    bass_pattern(33, 'B'); drums(33, 'full', fill='wood')
    for s in (0, 4):
        hit('kick', 34, s, 0.85)
    hit('clap', 34, 4, 0.7)
    for s in (0, 3, 6, 8, 11, 14):
        hit('wood', 34, s, 0.4, hi=(s % 2 == 1))
    note('bass', 34, 0, 34, 7.5, 0.85)
    for p in voicing('Dm', 57, 69):
        note('pad', 33, 0, p, 15.8, 0.45)
    for p in voicing('Bb', 57, 69):
        note('pad', 34, 0, p, 15.8, 0.4)
    # last bar: the hook's tail, then a held, unresolved dominant with a b9 that
    # pulls straight back into the opening D.
    for s, p, d in [(0, 79, 3), (3, 77, 3), (6, 76, 2), (8, 73, 8)]:
        note('harp', 35, s, p, d, 0.8 * ACC.get(s, 0.8))
    note('tbell', 35, 8, 69, 8, 0.55)
    note('tbell', 35, 8, 70, 8, 0.3)
    hit('cbell', 35, 8, 0.75, pitch=45, swing=False)
    note('bass', 35, 0, 45, 15.5, 0.7)
    for p in [57, 61, 64, 67, 70]:
        note('pad', 35, 0, p, 15.8, 0.45)
    note('shawm', 35, 8, 70, 4, 0.4); note('shawm', 35, 12, 69, 3.6, 0.45)
    hit('rattle', 35, 12, 0.35, length=0.5)
    hit('revorgan', 36, 0, 0.9, chord='Dm', beats=4.0, swing=False)
    # final downbeat = loop point: low bell + harpsichord D stroke
    hit('cbell', 36, 0, 0.7, pitch=50, swing=False)
    note('harp', 36, 0, 62, 4, 0.7, jit=0)
    note('harp', 36, 0.15, 74, 4, 0.6, jit=0, swing=False)
    hit('kick', 36, 0, 0.7)
    return N, HITS


END_TIME = T(36) + 1.25
