"""THE SHADOW, full track, revision 2: the approved score (sp_v2_full) with about 40% fewer whispers and nothing else changed.
Spoken whispers: 4 of 10 removed. The breathed "huh": from bar 8 on, 2 of every 5 removed (the 15th-sixteenth pickups, which carry
the groove, all stay). 0-11.9 s is untouched. Writes SLEEP_PARALYSIS_V2_FULL_60S_R2.wav; the approved file is never overwritten."""
import song
import sp_v2_full as F
MIX, DELAY = F.MIX, F.DELAY
DROP_WHISPER = (20.51, 25.81, 37.18, 54.04)
COUNT = {"vox_ha": [0, 0], "vox_whisper": [0, 0]}


def build():
    add0, cue0 = song.Song.add, song.Song.cue
    bar, six = 4 * 60 / F.BPM, 60 / F.BPM / 4

    def drop(kind, t):
        if t < 11.85:
            return False
        if kind == "vox_whisper":
            return any(abs(t - d) < .16 for d in DROP_WHISPER)
        b = int((t + .03) / bar); x = (t + .008 - b * bar) / six
        return b % 2 == 1 and abs(x - 5) < .6 or b % 2 == 1 and abs(x - 7) < .6

    def add(self, tr, y, t, *a, **k):
        if tr in COUNT:
            COUNT[tr][0] += 1
            if drop(tr, t):
                COUNT[tr][1] += 1
                return
        return add0(self, tr, y, t, *a, **k)

    def cue(self, t, kind, label, *a, **k):
        tr = {"WHISPER": "vox_whisper", "SHADOW": "vox_ha"}.get(kind)
        if tr and drop(tr, t):
            return
        return cue0(self, t, kind, label, *a, **k)
    song.Song.add, song.Song.cue = add, cue
    try:
        s = F.build()
    finally:
        song.Song.add, song.Song.cue = add0, cue0
    s.name += "_R2"
    print("whisper events (total, removed):", COUNT)
    return s
