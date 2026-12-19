"""Originality and shape check of the three STOCKHOLM hooks (writes ../melody_lab.json).

For each hook's signature phrase (2 bars on a 32-step grid): range, largest leap, syncopation share, rests
(breathing room), longest repeated interval n-gram (the motif you hum back), and the longest common run of
(interval, inter-onset) pairs shared with earlier channel hooks (Dancing Plague, Tetanus, Kuru, the COVID-19
hooks) and between the three STOCKHOLM hooks. A shared run of 4 or more would be a recognisable quote.
"""
import json
import os
import hook_1 as H1
import hook_2 as H2
import hook_3 as H3


def sh(ph, k):
    return [(s + k, l, m) for s, l, m, *_ in ph]


HOOKS = {
    "01_CRIMINAL_DISCO": [tuple(n[:3]) for n in H1.CALL] + sh(H1.CALL_B + H1.CREEP, 16),
    "02_HOSTAGE": [tuple(n[:3]) for n in H2.H1] + sh(H2.H1_HI, 16),
    "03_TRUST_THE_ENEMY": [tuple(n[:3]) for n in H3.CALL + H3.RESP] + sh(H3.CALL_V + H3.RESP_V, 16),
}
REFERENCE = {
    "DancingPlague": [(0, 3, 74), (3, 1, 72), (4, 2, 69), (6, 2, 67), (8, 4, 69), (12, 2, 62), (14, 2, 65),
                      (16, 3, 67), (19, 1, 65), (20, 2, 64), (22, 2, 60)],
    "Tetanus": [(0, 3, 76), (3, 3, 76), (6, 2, 76), (8, 4, 83), (12, 2, 81), (14, 2, 79), (16, 2, 78), (18, 2, 79),
                (20, 2, 78), (22, 2, 75), (24, 4, 76)],
    "Kuru": [(0, 2, 74), (2, 1, 74), (3, 3, 82), (6, 2, 81), (8, 1, 79), (9, 1, 81), (10, 4, 77), (16, 2, 79),
             (18, 1, 77), (19, 3, 76), (22, 2, 74), (24, 1, 72), (25, 1, 74), (26, 4, 76)],
    "COVID_Lockdown": [(0, 2, 77), (3, 1, 77), (4, 2, 80), (7, 1, 79), (8, 1, 77), (10, 2, 72), (12, 2, 75),
                       (15, 1, 77), (16, 2, 78), (19, 1, 77), (20, 1, 75), (22, 1, 73), (24, 3, 72)],
    "COVID_Nostalgia": [(0, 1, 74), (1, 1, 76), (3, 3, 78), (6, 2, 76), (8, 1, 74), (9, 1, 76), (11, 3, 81),
                        (14, 2, 78), (16, 1, 76), (17, 1, 78), (19, 3, 76), (22, 2, 73), (24, 4, 71)],
    "COVID_Bounce": [(2, 1, 74), (3, 2, 79), (6, 1, 74), (7, 2, 79), (10, 1, 82), (11, 1, 81), (12, 2, 79),
                     (14, 2, 77), (18, 1, 74), (19, 2, 79), (22, 1, 74), (23, 3, 82)],
}


def pairs(ph):
    return [(b[2] - a[2], b[0] - a[0]) for a, b in zip(ph, ph[1:])]


def common_run(a, b):
    pa, pb = pairs(a), pairs(b)
    best = 0
    for i in range(len(pa)):
        for j in range(len(pb)):
            k = 0
            while i + k < len(pa) and j + k < len(pb) and pa[i + k] == pb[j + k]:
                k += 1
            best = max(best, k)
    return best


def motif(ph):
    iv = [b[2] - a[2] for a, b in zip(ph, ph[1:])]
    best = 0
    for n in range(2, len(iv)):
        grams = [tuple(iv[i:i + n]) for i in range(len(iv) - n + 1)]
        if len(set(grams)) < len(grams):
            best = n
    return best


def shape(ph):
    ms = [m for _, _, m in ph]
    sync = sum(1 for s, l, _ in ph if s % 2 == 1 or (s % 4 == 2 and l >= 2)) / len(ph)
    ends = [s + l for s, l, _ in ph]
    rests = sum(1 for e, (s2, _, _) in zip(ends, ph[1:]) if s2 - e >= 2) + (1 if 32 - ends[-1] >= 2 else 0)
    return dict(notes=len(ph), range=max(ms) - min(ms), leap=max(abs(b - a) for a, b in zip(ms, ms[1:])),
                sync=round(sync, 2), rests=rests, motif_ngram=motif(ph))


if __name__ == "__main__":
    out = {}
    for k, ph in HOOKS.items():
        r = shape(ph)
        r["shared_run_with_reference"] = {n: common_run(ph, ref) for n, ref in REFERENCE.items()}
        r["shared_run_with_other_versions"] = {n: common_run(ph, o) for n, o in HOOKS.items() if n != k}
        out[k] = r
        print(k, r)
    json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "melody_lab.json"), "w"),
              indent=1)
