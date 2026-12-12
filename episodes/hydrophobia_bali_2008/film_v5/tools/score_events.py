"""Extract the symbolic events of the approved score (dead_queens/source_v2/score.py) without rendering audio
to disk: every call that places a sound on a track is logged (track, time, peak, length).
    cd dead_queens/source_v2 && python3 ../film/tools/score_events.py ../film/score_events.json
The soundtrack file itself is never touched; this only re-runs the composition to read its timeline."""
import sys, json, numpy as np
import engine as E
import score as S
LOG = []
_add = E.Track.add
def add(self, x, t, pan=None, gain=1.0):
    nm = getattr(self, "_name", "?")
    pk = float(np.abs(x).max() * gain) if len(x) else 0.0
    LOG.append((nm, round(float(t), 5), round(pk, 5), round(len(x) / E.SR, 4)))
    return _add(self, x, t, pan, gain)
E.Track.add = add
_reset = S.reset
def reset():
    _reset()
    for k, tr in S.T.items():
        tr._name = k
S.reset = reset
S.build()
out = {"events": LOG, "accents": S.ACCENTS, "kicks": S.KICKS, "lead": S.LEAD_NOTES, "sections": S.SECTIONS}
json.dump(out, open(sys.argv[1], "w"), default=float)
from collections import Counter
print(Counter(e[0] for e in LOG))
