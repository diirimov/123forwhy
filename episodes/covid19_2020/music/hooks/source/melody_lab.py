"""Melody lab: the candidate hooks that were tried for each version, scored, and checked for originality.

Each candidate is a 2-bar phrase (step, len, midi) on a 32-step grid with its chords. Metrics:
  fit        share of strong-position or long notes (step % 4 == 0 or len >= 3) that are chord tones
  sync       share of note onsets on off-8th 16ths (steps 3, 7, 11, 15 ...) or on the '&' holding >= 2 steps
  repeat     rhythmic self-similarity: best overlap of the onset pattern of bar 1 with bar 2 (0..1)
  motif      longest repeated interval n-gram inside the phrase (a motif you can hum back)
  range      semitone range;  leap: largest interval
  space      rests of >= 2 steps (breathing room / call-and-response slots)
  density    notes per bar
Originality: longest common run of (interval, rhythm) pairs with the DP, Tetanus and Kuru hooks and between the
three COVID versions; a run of 4 or more would mean a recognisable quote.
usage: python3 melody_lab.py  -> ../melody_lab.json
"""
import json
import os

PC = {"Fm": {5, 8, 0}, "Gb": {6, 10, 1}, "C": {0, 4, 7, 10}, "Db": {1, 5, 8}, "Gmaj7": {7, 11, 2, 6},
      "Aadd9": {9, 1, 4, 11}, "F#m7": {6, 9, 1, 4}, "Bm7": {11, 2, 6, 9}, "Gm": {7, 10, 2}, "Eb": {3, 7, 10},
      "D": {2, 6, 9, 0}, "Gm6": {7, 10, 2, 4}, "A": {9, 1, 4}, "Cm": {0, 3, 7}}


def shift(ph, k):
    return [(s + k, l, m) for s, l, m, *_ in ph]


CANDIDATES = {
    "01_LOCKDOWN_GROOVE": {
        "chords": [(0, "Fm"), (16, "Gb"), (24, "C")],
        "A_chosen_dotted_riff": [(0, 2, 77), (3, 1, 77), (4, 2, 80), (7, 1, 79), (8, 1, 77), (10, 2, 72),
                                 (12, 2, 75), (15, 1, 77)] + shift([(0, 2, 78), (3, 1, 77), (4, 1, 75),
                                                                    (6, 1, 73), (8, 3, 72)], 16),
        "B_16th_stutter": [(0, 1, 77), (1, 1, 77), (2, 1, 77), (3, 2, 80), (6, 2, 77), (8, 1, 78), (9, 1, 77),
                           (10, 2, 75), (12, 4, 72)] + shift([(0, 1, 77), (1, 1, 77), (2, 1, 77), (3, 2, 80),
                                                              (6, 2, 82), (8, 8, 79)], 16),
        "C_octave_call": [(0, 2, 65), (2, 2, 77), (6, 2, 65), (8, 2, 77), (10, 2, 75), (12, 4, 72)] +
                         shift([(0, 2, 66), (2, 2, 78), (6, 2, 66), (8, 8, 76)], 16),
    },
    "02_NOSTALGIA_2020": {
        "chords": [(0, "Gmaj7"), (16, "Aadd9")],
        "A_chosen_anticipation_cells": [(0, 1, 74), (1, 1, 76), (3, 3, 78), (6, 2, 76), (8, 1, 74), (9, 1, 76),
                                        (11, 3, 81), (14, 2, 78)] +
                                       shift([(0, 1, 76), (1, 1, 78), (3, 3, 76), (6, 2, 73), (8, 4, 71),
                                              (12, 2, 73), (14, 2, 74)], 16),
        "B_first_draft_3122": [(0, 3, 78), (3, 1, 76), (4, 2, 78), (6, 2, 81), (8, 4, 78), (12, 2, 76),
                               (14, 2, 74)] + shift([(0, 2, 76), (2, 2, 74), (4, 4, 76), (10, 2, 73), (12, 2, 74),
                                                     (14, 2, 76)], 16),
        "C_arp_pluck": [(0, 1, 67), (1, 1, 71), (2, 1, 74), (3, 1, 78), (4, 2, 76), (6, 1, 74), (7, 1, 71),
                        (8, 1, 67), (9, 1, 71), (10, 1, 74), (11, 3, 81), (14, 2, 78)] +
                       shift([(0, 1, 69), (1, 1, 73), (2, 1, 76), (3, 1, 81), (4, 2, 78), (6, 2, 76), (8, 8, 73)],
                             16),
    },
    "03_PANDEMIC_BOUNCE": {
        "chords": [(0, "Gm"), (16, "Eb"), (24, "D")],
        "A_chosen_fourth_motif": [(2, 1, 74), (3, 2, 79), (6, 1, 74), (7, 2, 79), (10, 1, 82), (11, 1, 81),
                                  (12, 2, 79), (14, 2, 77)] + shift([(2, 1, 74), (3, 2, 79), (6, 1, 74),
                                                                     (7, 3, 82)], 16),
        "B_first_draft_tonic_third": [(2, 1, 79), (3, 1, 79), (4, 2, 82), (6, 1, 79), (7, 2, 86), (10, 1, 84),
                                      (11, 1, 82), (12, 2, 81), (14, 2, 77)] +
                                     shift([(2, 1, 79), (3, 1, 79), (4, 2, 82), (6, 1, 79), (7, 3, 87)], 16),
        "C_332_stabs": [(0, 3, 79), (3, 3, 82), (6, 2, 81), (8, 3, 79), (11, 3, 74), (14, 2, 77)] +
                       shift([(0, 3, 79), (3, 3, 82), (6, 2, 86), (8, 8, 78)], 16),
    },
}
CHOSEN = {"01_LOCKDOWN_GROOVE": "A_chosen_dotted_riff", "02_NOSTALGIA_2020": "A_chosen_anticipation_cells",
          "03_PANDEMIC_BOUNCE": "A_chosen_fourth_motif"}

# hooks of earlier channel tracks (from their score code) for the originality check
REFERENCE_HOOKS = {
    "DancingPlague_HOOK": [(0, 3, 74), (3, 1, 72), (4, 2, 69), (6, 2, 67), (8, 4, 69), (12, 2, 62), (14, 2, 65),
                           (16, 3, 67), (19, 1, 65), (20, 2, 64), (22, 2, 60)],
    "Tetanus_CALL_A+B": [(0, 3, 76), (3, 3, 76), (6, 2, 76), (8, 4, 83), (12, 2, 81), (14, 2, 79),
                         (16, 2, 78), (18, 2, 79), (20, 2, 78), (22, 2, 75), (24, 4, 76)],
    "Kuru_H1+H2": [(0, 2, 74), (2, 1, 74), (3, 3, 82), (6, 2, 81), (8, 1, 79), (9, 1, 81), (10, 4, 77),
                   (16, 2, 79), (18, 1, 77), (19, 3, 76), (22, 2, 74), (24, 1, 72), (25, 1, 74), (26, 4, 76)],
}


def chord_at(chords, s):
    c = chords[0][1]
    for st, nm in chords:
        if s >= st:
            c = nm
    return c


def tokens(ph):
    """(interval, inter-onset) pairs: the shape you would recognise."""
    out = []
    for a, b in zip(ph, ph[1:]):
        out.append((b[2] - a[2], b[0] - a[0]))
    return out


def longest_common_run(a, b):
    ta, tb = tokens(a), tokens(b)
    best = 0
    for i in range(len(ta)):
        for j in range(len(tb)):
            k = 0
            while i + k < len(ta) and j + k < len(tb) and ta[i + k] == tb[j + k]:
                k += 1
            best = max(best, k)
    return best


def motif_len(ph):
    iv = [b[2] - a[2] for a, b in zip(ph, ph[1:])]
    best = 0
    for n in range(2, 6):
        grams = [tuple(iv[i:i + n]) for i in range(len(iv) - n + 1)]
        if len(grams) != len(set(grams)):
            best = n
    return best


def score(ph, chords):
    strong = [n for n in ph if n[0] % 4 == 0 or n[1] >= 3]
    fit = sum(1 for s, l, m in strong if m % 12 in PC[chord_at(chords, s)]) / max(1, len(strong))
    sync = sum(1 for s, l, m in ph if s % 4 == 3 or (s % 4 == 2 and l >= 2) or (s % 2 == 1 and l >= 2)) / len(ph)
    on1 = {s for s, l, m in ph if s < 16}
    on2 = {s - 16 for s, l, m in ph if s >= 16}
    repeat = len(on1 & on2) / max(1, len(on1 | on2))
    ms = [m for _, _, m in ph]
    leaps = [abs(b - a) for a, b in zip(ms, ms[1:])]
    ends = [s + l for s, l, m in ph]
    gaps = [ph[i + 1][0] - ends[i] for i in range(len(ph) - 1)] + [32 - ends[-1]]
    return dict(fit=round(fit, 2), sync=round(sync, 2), repeat=round(repeat, 2), motif=motif_len(ph),
                range=max(ms) - min(ms), leap=max(leaps), space=sum(1 for g in gaps if g >= 2),
                density=round(len(ph) / 2, 1))


def main():
    out = {}
    for ver, d in CANDIDATES.items():
        chords = d["chords"]
        out[ver] = {}
        for name, ph in d.items():
            if name == "chords":
                continue
            sc = score(ph, chords)
            sc["max_shared_run_with_refs"] = {r: longest_common_run(ph, rh) for r, rh in REFERENCE_HOOKS.items()}
            sc["chosen"] = CHOSEN[ver] == name
            out[ver][name] = sc
    chosen = {v: CANDIDATES[v][CHOSEN[v]] for v in CANDIDATES}
    cross = {}
    vs = list(chosen)
    for i in range(3):
        for j in range(i + 1, 3):
            cross[f"{vs[i]} vs {vs[j]}"] = longest_common_run(chosen[vs[i]], chosen[vs[j]])
    out["cross_version_max_shared_run"] = cross
    json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "melody_lab.json"), "w"),
              indent=1)
    for ver in CANDIDATES:
        print(ver)
        for name, sc in out[ver].items():
            print(f"  {'*' if sc['chosen'] else ' '} {name:30s} fit {sc['fit']:.2f} sync {sc['sync']:.2f} "
                  f"repeat {sc['repeat']:.2f} motif {sc['motif']} range {sc['range']:2d} leap {sc['leap']:2d} "
                  f"space {sc['space']} dens {sc['density']}  refs {sc['max_shared_run_with_refs']}")
    print("cross-version", cross)


if __name__ == "__main__":
    main()
