"""KONZO song grid: the CATAPLEXY/GUINEA WORM `Song` (swung 16ths, t0, triplets, cue and note logs) with a
per-song LENGTH, because these previews are ~20 s each and not the house 15.000 s."""
from cp_song import Song as _CS
from dsp import SR


class Song(_CS):
    def __init__(self, name, title, bpm, length, swing=0.5, key="", t0=0.0, swing8=0.5):
        super().__init__(name, title, bpm, swing=swing, key=key, t0=t0, swing8=swing8)
        self.length = float(length)
        self.N = int(round(self.length * SR))
        self.n = self.N + int(2.0 * SR)          # tail room; trimmed at the master
