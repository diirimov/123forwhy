"""Hook laboratory: several candidate main hooks, scored on memorability heuristics.

Notation: each bar is a list of (pos16, scale_degree, len16). Scale = D miyako-bushi
(D Eb G A Bb), degree 0 = D4, 5 = D5, -1 = Bb3 ...
A hook is four bars (call, answer, call, cadence) = 7.06 s at 135.85 BPM.
"""
import numpy as np

MIYAKO = [0, 1, 5, 7, 8]          # D Eb G A Bb  (semitones from D)
TONIC = 62                        # D4


def deg2midi(d, scale=MIYAKO, tonic=TONIC):
    o, i = divmod(d, len(scale))
    return tonic + 12 * o + scale[i]


X = [(0, 5, 2), (2, 5, 1), (3, 6, 2), (5, 5, 1), (6, 3, 2), (8, 4, 1), (9, 3, 1), (10, 2, 2), (12, 3, 2), (14, 4, 2)]
CANDIDATES = {
    # A: "3-3-2 chant" - D D Eb D neighbour cell, peak on G5 in bar 2, b2->1 cadence
    "A_chant_332": [
        X,
        [(0, 5, 1), (1, 6, 1), (2, 5, 1), (3, 7, 3), (6, 6, 2), (8, 5, 1), (9, 4, 1), (10, 3, 3), (14, 3, 1), (15, 4, 1)],
        X,
        [(0, 5, 1), (1, 6, 1), (2, 5, 1), (3, 7, 3), (6, 6, 2), (8, 4, 1), (9, 3, 1), (10, 1, 2), (12, 0, 4)],
    ],
    # B: tsugaru-style driving riff around the open D string
    "B_tsugaru_riff": [
        [(0, 0, 1), (1, 0, 1), (2, 5, 2), (4, 0, 1), (5, 0, 1), (6, 4, 2), (8, 0, 1), (9, 0, 1), (10, 3, 1), (11, 4, 1), (12, 3, 2), (14, 1, 2)],
        [(0, 0, 1), (1, 0, 1), (2, 5, 2), (4, 0, 1), (5, 0, 1), (6, 4, 2), (8, 0, 1), (9, 0, 1), (10, 3, 1), (11, 4, 1), (12, 2, 2), (14, 3, 2)],
        [(0, 0, 1), (1, 0, 1), (2, 5, 2), (4, 0, 1), (5, 0, 1), (6, 4, 2), (8, 0, 1), (9, 0, 1), (10, 3, 1), (11, 4, 1), (12, 3, 2), (14, 1, 2)],
        [(0, 0, 1), (1, 0, 1), (2, 5, 2), (4, 0, 1), (5, 0, 1), (6, 4, 2), (8, 0, 1), (9, 0, 1), (10, 3, 1), (11, 1, 1), (12, 0, 4)],
    ],
    # C: lyrical "min'yo song" line, long notes
    "C_minyo_song": [
        [(0, 3, 3), (3, 4, 3), (6, 5, 2), (8, 4, 1), (9, 3, 1), (10, 2, 4), (14, 3, 2)],
        [(0, 4, 3), (3, 3, 3), (6, 2, 2), (8, 1, 4), (12, 0, 4)],
        [(0, 3, 3), (3, 4, 3), (6, 5, 2), (8, 6, 1), (9, 5, 1), (10, 4, 4), (14, 3, 2)],
        [(0, 4, 3), (3, 3, 3), (6, 2, 2), (8, 1, 4), (12, 0, 4)],
    ],
    # D: melody alternating with the open low string (pedal hook)
    "D_pedal_hook": [
        [(0, 5, 2), (2, 0, 1), (3, 6, 2), (5, 0, 1), (6, 5, 2), (8, 0, 1), (9, 4, 1), (10, 3, 2), (12, 4, 1), (13, 0, 1), (14, 3, 2)],
        [(0, 5, 2), (2, 0, 1), (3, 7, 2), (5, 0, 1), (6, 6, 2), (8, 0, 1), (9, 5, 1), (10, 4, 2), (12, 3, 1), (13, 0, 1), (14, 3, 2)],
        [(0, 5, 2), (2, 0, 1), (3, 6, 2), (5, 0, 1), (6, 5, 2), (8, 0, 1), (9, 4, 1), (10, 3, 2), (12, 4, 1), (13, 0, 1), (14, 3, 2)],
        [(0, 5, 2), (2, 0, 1), (3, 7, 2), (5, 0, 1), (6, 6, 2), (8, 0, 1), (9, 4, 1), (10, 1, 2), (12, 0, 4)],
    ],
    # F: hybrid - A's D-D-Eb-D neighbour cell + C's tresillo long notes on weak 16ths
    "F_hybrid_tresillo": [
        [(0, 5, 2), (2, 5, 1), (3, 6, 3), (6, 5, 2), (8, 3, 1), (9, 4, 1), (10, 3, 2), (12, 2, 2), (14, 3, 2)],
        [(0, 5, 2), (2, 5, 1), (3, 7, 3), (6, 6, 2), (8, 5, 1), (9, 4, 1), (10, 3, 4), (14, 3, 1), (15, 4, 1)],
        [(0, 5, 2), (2, 5, 1), (3, 6, 3), (6, 5, 2), (8, 3, 1), (9, 4, 1), (10, 3, 2), (12, 2, 2), (14, 3, 2)],
        [(0, 5, 2), (2, 5, 1), (3, 7, 3), (6, 6, 2), (8, 4, 1), (9, 3, 1), (10, 1, 2), (12, 0, 4)],
    ],
    # E: "ascending stair" hook, octave leap signature
    "E_stair_leap": [
        [(0, 0, 2), (2, 2, 2), (4, 3, 2), (6, 5, 4), (10, 4, 1), (11, 3, 1), (12, 2, 2), (14, 3, 2)],
        [(0, 0, 2), (2, 2, 2), (4, 3, 2), (6, 7, 4), (10, 6, 2), (12, 5, 4)],
        [(0, 0, 2), (2, 2, 2), (4, 3, 2), (6, 5, 4), (10, 4, 1), (11, 3, 1), (12, 2, 2), (14, 3, 2)],
        [(0, 5, 2), (2, 4, 2), (4, 3, 2), (6, 1, 4), (10, 0, 6)],
    ],
}

METRIC = np.array([4, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 0], float)


def analyse(hook):
    notes = [(b * 16 + p, deg2midi(d), l) for b, bar in enumerate(hook) for p, d, l in bar]
    pitches = np.array([n[1] for n in notes])
    ivs = np.diff(pitches)
    onsets_per_bar = np.mean([len(b) for b in hook])
    # 1) motif recall: how strongly bars share their opening 4-note pitch cell
    cells = [tuple(deg2midi(d) for _, d, _ in bar[:4]) for bar in hook]
    recall = np.mean([max(sum(a == b for a, b in zip(cells[i], cells[j])) / 4 for j in range(4) if j != i)
                      for i in range(4)])
    # 2) bars must not be identical (variation keeps it alive)
    distinct = len({tuple(b) for b in hook}) / 4
    # 3) syncopation: long notes starting on weak metric positions
    sync = np.mean([(l >= 2) * (4 - METRIC[p]) / 4 for _, bar in enumerate(hook) for p, _, l in bar])
    # 4) singable range
    rng = pitches.max() - pitches.min()
    range_s = 1.0 if 7 <= rng <= 17 else max(0, 1 - abs(rng - 12) / 10)  # instrumental hook range
    # 5) mostly stepwise, a few signature leaps
    step = np.mean(np.abs(ivs) <= 3)
    step_s = 1 - abs(step - 0.68) * 2
    # 6) unique peak (a "summit" moment)
    peak_count = np.sum(pitches == pitches.max())
    peak_s = 1.0 if 1 <= peak_count <= 2 else 0.5
    # 7) Japanese cadence: final note is tonic, approached by b2 (Eb->D) or 4->... 
    cad = 1.0 if pitches[-1] % 12 == 2 and pitches[-2] % 12 == 3 else (0.5 if pitches[-1] % 12 == 2 else 0)
    # 8) density good for dance hooks (6-11 onsets / bar)
    dens = 1.0 if 6 <= onsets_per_bar <= 11 else 0.5
    # 9) open/closed phrase pairing: bar 2 ends off-tonic, bar 4 ends on tonic
    oc = 1.0 if deg2midi(hook[1][-1][1]) % 12 != 2 and pitches[-1] % 12 == 2 else 0.4
    w = dict(recall=2.0, distinct=1.0, sync=2.0, range=0.8, step=1.0, peak=0.8, cadence=1.5, density=1.0, open_closed=1.2)
    s = dict(recall=recall, distinct=distinct, sync=min(1.0, sync * 3), range=range_s, step=step_s, peak=peak_s,
             cadence=cad, density=dens, open_closed=oc)
    total = sum(w[k] * s[k] for k in w) / sum(w.values())
    return total, s


if __name__ == "__main__":
    res = sorted(((analyse(h)[0], k, analyse(h)[1]) for k, h in CANDIDATES.items()), reverse=True)
    for tot, k, s in res:
        print(f"{k:16s} {tot:.3f}  " + "  ".join(f"{a}={b:.2f}" for a, b in s.items()))
    print("\nselected main hook:", res[0][1])
