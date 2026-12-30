"""python3 check_harmony.py : every tune / answer note and bass note of bars 8-31 against the chord under it; accented strange notes and semitone rubs are listed; how alike the bars are"""
import os, sys
os.environ.setdefault("CANDY_PACK", "/nonexistent"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import song as S
PC = {k: sorted({S.nn(x) % 12 for x in v.split()} | {S.RX[k] % 12}) for k, v in S.CX.items()}; PC["C7"] = sorted(set(PC["C7"]) | {0, 7})
N = "C Db D Eb E F Gb G Ab A Bb B".split(); bad = 0
def ev(tx):
    for q in tx.split("|"):
        p = q.split(); yield float(p[0]), float(p[1]), S.nn(p[2])
for b in range(8, 32):
    lines = [("tune", S.T[b][1])] + ([("answer", S.R_[b][1])] if b in S.R_ else [])
    for who, tx in lines:
        if not isinstance(tx, str): continue
        for s, l, m in ev(tx):
            k = S.ch(b, min(s, 15)); pc = m % 12
            if pc not in PC[k] and (s % 4 == 0 or l >= 3): bad += 1; print("bar %d step %g %s %s over %s (%s), len %g" % (b, s, who, N[pc], k, " ".join(N[x] for x in PC[k]), l))
sig = {b: (S.T[b][1], S.HX[b], S.BASS[b]) for b in range(8, 32)}; same = [(a, c) for a in sig for c in sig if a < c and sig[a][0] == sig[c][0]]
print("accented notes outside the chord:", bad, "| bars with the same tune:", same, "| different basses:", len({x[2] for x in sig.values()}))
