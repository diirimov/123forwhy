"""Logs every note the V1 score (source/song_v1.py) places, without rendering audio, and keeps the onsets
of the parts the picture syncs to.   python3 tools/extract_v1_score.py ../source v1_score_onsets.json"""
import sys, json
sys.path.insert(0, sys.argv[1])
import song_v1 as S
LOG = []
S.Track.add = lambda self, t, y, vel=1.0, p=0.0: LOG.append((self.name, float(t), float(vel)))
S.arrange()
KEEP = ("kick", "clap", "snare", "toms", "frame", "shovel", "bells", "impact", "org_lead", "vln", "chop", "bats", "creak", "riser", "lub")
out = {}
for n in KEEP:
    ts = sorted(t for m, t, v in LOG if m == n); o = []
    for t in ts:
        if not o or t - o[-1] > 0.03: o.append(round(t, 4))
    out[n] = o
json.dump(out, open(sys.argv[2], "w"), separators=(",", ":"))
print({k: len(v) for k, v in out.items()})
