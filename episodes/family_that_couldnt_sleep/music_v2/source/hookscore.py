"""Symbolic hook metrics (heuristic proxies from melody-catchiness research: repetition, small intervals,
moderate syncopation, chord-tone anchoring, a short identifiable motif, limited range)."""
import sys, numpy as np
sys.path.insert(0, __import__("os").path.dirname(__import__("os").path.abspath(__file__)))
import song as SG
CHPC = {k: {v % 12 for v in [SG.CH[k][0]] + SG.CH[k][1] + SG.CH[k][2]} for k in SG.CH}

def metrics(bars, prog, steps_per_bar=16):
    notes = [(bi * steps_per_bar + n[0], n[1], n[2], bi) for bi, b in enumerate(bars) for n in b]
    notes.sort()
    p = np.array([n[2] for n in notes]); iv = np.abs(np.diff(p))
    secs = len(bars) * SG.BAR
    on = [set(n[0] for n in b) for b in bars]
    rhythm_rep = np.mean([len(on[0] & o) / len(on[0] | o) for o in on[1:]])
    shape = [tuple(np.sign(np.diff([n[2] for n in b]))) for b in bars]
    contour_rep = np.mean([s == shape[0] for s in shape[1:]])
    w = {0: 4, 8: 3, 4: 2, 12: 2}
    offb = np.mean([(n[0] % 16) % 4 != 0 for n in notes])
    sync = 0
    for n in notes:                 # note on a weak position held across a stronger one, or no note on the next strong one
        s = n[0] % 16; nxt = (s // 4 + 1) * 4
        if s % 4 and not any(m[0] % 16 == nxt % 16 and m[3] == n[3] for m in notes):
            sync += 1
    strong = [n for n in notes if n[0] % 8 == 0]
    ct = np.mean([n[2] % 12 in CHPC[prog[n[3] % len(prog)]] for n in strong]) if strong else 0
    b1 = bars[0]
    return dict(notes_per_s=len(notes) / secs, range_st=int(p.max() - p.min()), repeat_pct=np.mean(iv == 0) * 100,
                step_pct=np.mean((iv > 0) & (iv <= 2)) * 100, leap_pct=np.mean(iv >= 5) * 100,
                rhythm_rep=rhythm_rep, contour_rep=contour_rep, offbeat_pct=offb * 100, syncopations=sync / len(bars),
                strong_chord_tone=ct * 100, bar1_notes=len(b1), bar1_pitches=len({n[2] for n in b1}))

def score(m):
    """0-10 heuristic: rewards rhythmic repetition, singable intervals, 1-3 syncopations per bar,
    chord-tone anchoring, a compact bar-1 motif, range <= 10 st, 3-6 notes/s"""
    s = 0
    s += 2.5 * m["rhythm_rep"]
    s += 1.0 * m["contour_rep"]
    s += 1.5 * min(1, (m["repeat_pct"] + m["step_pct"]) / 70)
    s += 1.5 * (1 - min(1, abs(m["syncopations"] - 2) / 2))
    s += 1.5 * m["strong_chord_tone"] / 100
    s += 1.0 * (1 if m["range_st"] <= 10 else max(0, 1 - (m["range_st"] - 10) / 6))
    s += 1.0 * (1 - min(1, abs(m["notes_per_s"] - 4.5) / 3))
    return s

rows = []
for k, H in SG.HOOKS.items():
    bars = H["bars"]
    if H.get("answers"):
        bars = [sorted(b + a) for b, a in zip(bars, H["answers"])]
    m = metrics(bars, SG.LOOP); rows.append((k, m, score(m)))
# the Dancing Plague hook (benchmark, 2 bars over D)
dp = [[(0, 3, 74), (3, 1, 72), (4, 2, 69), (6, 2, 67), (8, 4, 69), (12, 2, 62), (14, 2, 65)],
      [(0, 3, 67), (3, 1, 65), (4, 2, 64), (6, 2, 60), (8, 8, 62)]]
SG.CH["DPd"] = (38, [62, 65, 69], [62, 65, 69]); CHPC["DPd"] = {2, 5, 9}
m = metrics(dp, ["DPd", "DPd"]); rows.append(("DP_1518 (benchmark)", m, score(m)))
keys = list(rows[0][1].keys())
print(f"{'candidate':22s}" + "".join(f"{k[:11]:>12s}" for k in keys) + f"{'SCORE':>8s}")
for k, m, s in rows:
    print(f"{k:22s}" + "".join(f"{m[x]:12.2f}" for x in keys) + f"{s:8.2f}")
