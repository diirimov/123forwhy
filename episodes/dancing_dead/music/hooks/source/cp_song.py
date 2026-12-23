"""CATAPLEXY song grid: the Stockholm/COVID `Song` plus
  * t0     - the time of bar 1 beat 1 (A starts with the girl's breathy 'h' 40 ms before the first downbeat, so her
             first 'HA' and the first kick land together)
  * swing8 - 8th-note swing for the electro-swing version (the '&' of each beat lands at `swing8` of the beat;
             16ths inside each swung 8th are spread proportionally). 0.5 = straight.
  * tr()   - triplet positions (straight, unswung): the laughing triplet runs of version C
  * add()  - (GUINEA WORM) clamps jitter-sized negative times to 0, so a humanised sample-0 note keeps its attack
  * mutes  - [(t0, t1)] spans where the whole MUSIC bus is silenced (the laughs keep going): B's interruption
"""
import numpy as np
from song import Song as _Song, N, LENGTH  # noqa: F401


class Song(_Song):
    def __init__(self, name, title, bpm, swing=0.5, key="", t0=0.0, swing8=0.5):
        super().__init__(name, title, bpm, swing=swing, key=key)
        self.t0 = t0
        self.swing8 = swing8
        self.mutes = []
        self.laughs = []            # dict(t, file, anchor syllable, syllable times)

    def t(self, bar, step=0.0):
        if self.swing8 == 0.5:
            return self.t0 + super().t(bar, step)
        g = bar * 16 + step
        beat = np.floor(g / 4.0)
        u = (g - 4 * beat) / 4.0                       # 0..1 inside the beat
        s = self.swing8
        u2 = u * (s / 0.5) if u <= 0.5 else s + (u - 0.5) * ((1 - s) / 0.5)
        return self.t0 + (beat + u2) * self.beat

    def tr(self, bar, beat, k, div=3):
        """k-th of `div` equal parts of beat `beat` (0-based) in bar `bar` (straight triplets)."""
        return self.t0 + (bar * 4 + beat + k / div) * self.beat

    def add(self, track, y, t, pan=0.0, gain=1.0):
        # GUINEA WORM: humanisation can put a sample-0 note a millisecond before 0; clamp it so its attack is
        # never cut off (only jitter-sized offsets are clamped)
        if -0.012 < t < 0:
            t = 0.0
        super().add(track, y, t, pan=pan, gain=gain)

    def note(self, layer, t, midi, dur, vel):
        super().note(layer, max(t, 0.0) if t > -0.012 else t, midi, dur, vel)

    def mute(self, t_a, t_b, label):
        self.mutes.append((t_a, t_b))
        self.cue(t_a, "INTERRUPT", label, 3)
