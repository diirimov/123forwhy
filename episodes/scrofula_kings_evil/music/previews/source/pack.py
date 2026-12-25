"""python3 pack.py: plays the three scores and writes every recording they really use to ../samples (24-bit FLAC + index), so that a rebuild needs no download"""
import samp, song_v1, song_v2, song_v3
for m in (song_v1, song_v2, song_v3): samp.reset(); m.song()
samp.pack(samp.USED); print(len(samp.USED), "instruments,", sum(len(v) for v in samp.USED.values()), "recordings")
