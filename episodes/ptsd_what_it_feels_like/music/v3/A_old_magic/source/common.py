"""Shared paths for the sample-based voices (wind.py expects these names)."""
import os
VCSL = os.environ.get("VCSL_DIR", "/root/.cache/hms/VCSL")
CACHE = os.environ.get("OM_CACHE", "/tmp/claude-0/s/281592273194/scratchpad/om_cache")
os.makedirs(CACHE, exist_ok=True)
_PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8,
       "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
