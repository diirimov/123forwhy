"""per-track grit share for a lab variant: python3 grit_tracks.py A A1_snap"""
import sys
import numpy as np
import concepts as CO
import render_v3 as R
import v3_core as S
import grit_check as G
from engine import SR

c, v = sys.argv[1], sys.argv[2]
T = CO.BUILDERS[c](v)
tgt = dict(R.TARGET); tgt.update(R.CONCEPT_TARGET.get(c, {}))
tr = {}
for k, t in T.items():
    a = R.active_rms_db(t.buf)
    if a is None:
        continue
    tr[k] = t.buf.mean(1) * 10 ** ((tgt[k] - 6 - a) / 20)
full = sum(tr.values())
_, _, Gf = G.grit_map(full, SR); tot = Gf.sum()
rows = []
for k, x in tr.items():
    _, M, Gx = G.grit_map(x, SR)
    own = 10 * np.log10(Gx.sum() / ((M ** 2).sum() + 1e-12) + 1e-12)
    rows.append((k, 10 * np.log10(Gx.sum() / tot + 1e-12), own))
print("mix grit median %.1f" % np.median(G.windows(full, SR)))
for k, sh, own in sorted(rows, key=lambda r: -r[1]):
    print(f"  {k:10s} share {sh:6.1f} dB   own grit {own:6.1f} dB")
