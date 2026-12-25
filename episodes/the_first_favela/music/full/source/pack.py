"""python3 pack.py: plays the three scores and writes every recording they really use to ../samples (24-bit FLAC + index), so that a rebuild needs no download"""
import samp, song_a, song_b, song_c
for m in (song_a, song_b, song_c): samp.reset(); m.song()
samp.pack(samp.USED); print(len(samp.USED), "instruments,", sum(len(v) for v in samp.USED.values()), "recordings")
