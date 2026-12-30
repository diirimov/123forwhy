"""python3 gv_render.py [a b c] [--tmp DIR] [--stems] : the three groove versions, on the approved desk and master.

Same pipeline as render.py (narrator placed by the same rule, opening levelled, AAC true-peak safe, a plain cut at
15.000 s with more music behind it); only the scores and the stem names differ. Recordings come from the sample
library (CANDY_PACK points at an empty place so that no half-filled pack is used)."""
import os, sys
os.environ.setdefault("CANDY_PACK", "/nonexistent")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render as R

R.VERSIONS = dict(a="va_carnival", b="vb_club", c="vc_groove")

DRUMS = ("clap", "snap", "snare", "hats", "ohat", "shaker", "wood", "rim", "tick", "tamb", "fill", "tom", "stomp", "impact")


def stem_of(bus):
    if bus.startswith("i_"):
        return "08_opening_bed"
    if bus in ("kick", "frame"):
        return "01_kick"
    if bus.startswith("bass"):
        return "02_bass"
    if bus in DRUMS:
        return "03_drums_percussion"
    if bus in ("mbox", "lead", "lead_box", "pluck_q", "vln", "harpsi_lead"):
        return "04_lead_melody"
    if bus in ("revbell",):
        return "07_bells"
    if bus == "choir":
        return "06_choir"
    if bus in ("hall", "room", "echo"):
        return "09_reverb_returns"
    return "05_harmony_and_answers"


R.stem_of = stem_of

if __name__ == "__main__":
    a = sys.argv[1:]
    tmp = a[a.index("--tmp") + 1] if "--tmp" in a else None
    X = [q for q in a if q in R.VERSIONS] or list(R.VERSIONS)
    for x in X:
        R.go(x, tmp, "--stems" in a)
