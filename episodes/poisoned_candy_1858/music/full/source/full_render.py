"""python3 full_render.py : renders the 60 s song (continuous/, stems/, cues/), then full_master.py cuts and joins it"""
import os, sys
os.environ.setdefault("CANDY_PACK", "/nonexistent")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render as R
R.VERSIONS = dict(f="song")
R.Z = 15 * R.SR
DRUMS = ("clap", "snap", "snare", "hats", "ohat", "shaker", "wood", "rim", "tick", "tamb", "fill", "impact", "march")


def stem_of(k):
    if k.startswith("i_"):
        return "08_opening_bed"
    if k == "kick":
        return "01_kick"
    if k.startswith("bass"):
        return "02_bass"
    if k in DRUMS:
        return "03_drums_percussion"
    if k in ("mbox", "lead", "lead_box", "pluck_q", "vln", "harpsi_lead", "low"):
        return "04_lead_melody"
    if k in ("revbell", "toll", "handbell"):
        return "07_bells"
    if k == "choir":
        return "06_choir"
    if k in ("hall", "room", "echo"):
        return "09_reverb_returns"
    return "05_harmony_and_answers"


R.stem_of = stem_of
if __name__ == "__main__":
    R.go("f", None, "--stems" in sys.argv)
