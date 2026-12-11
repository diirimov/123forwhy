"""Objective profile of every hook variant (a sanity check for singability, not a verdict on catchiness):
notes/s, range, share of steps / leaps / repeats, rhythm repetition across bars, syncopation (onsets on the
16th 'e'/'a' and on 8th offbeats not followed by the beat), first-onset at 0, chord-tone share on strong 8ths."""
import numpy as np
import concepts as CO

CHS = {"A": (CO.A_CH, CO.A_PROG, 136), "B": (CO.B_CH, CO.B_PROG, 134), "C": (CO.C_CH, CO.C_PROG, 140)}


def stats(c, name, bars):
    ch, prog, bpm = CHS[c]
    notes = [(b * 16 + s, l, m) for b, bn in enumerate(bars) for s, l, m in bn]
    ms = [m for _, _, m in notes]
    iv = np.diff(ms)
    n = len(notes)
    secs = 4 * len(bars) * 60 / bpm
    rng = max(ms) - min(ms)
    rep = np.mean(iv == 0); step = np.mean((np.abs(iv) >= 1) & (np.abs(iv) <= 2)); leap = np.mean(np.abs(iv) >= 5)
    rh = [tuple(int(s) for s, _, _ in bn) for bn in bars]
    rrep = np.mean([rh[i] == rh[0] for i in range(1, len(rh))])
    on = [int(s) % 16 for s, _, _ in notes]
    sync = np.mean([(o % 2 == 1) or (o % 4 == 2 and (o + 2) not in on) for o in on])
    strong = [(g, m) for g, l, m in notes if int(g) % 2 == 0]
    ct = np.mean([(m % 12) in ch[prog[int(g // 16) % len(prog)] if not isinstance(prog[0], list) else prog[0][0]][1]
                  for g, m in strong])
    first0 = int(notes[0][0]) == 0
    print(f"  {name:12s} notes/s {n / secs:4.1f}  range {rng:2d} st  repeats {rep:.2f} steps {step:.2f} leaps {leap:.2f}"
          f"  rhythm-repeat {rrep:.2f}  syncop {sync:.2f}  chord-tones(strong 8ths) {ct:.2f}  starts@0 {first0}")


for c, V in (("A", CO.A_VARIANTS), ("B", CO.B_VARIANTS), ("C", CO.C_VARIANTS)):
    print(c)
    for k, v in V.items():
        stats(c, k, v["bars"])
