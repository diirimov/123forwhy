"""python3 pack.py: plays the three demo scores and the full song and writes every recording they really use to ../samples (24-bit FLAC + index), so that a rebuild needs no download"""
import samp, song_a, song_b, song_c, song_full
for m in (song_a, song_b, song_c, song_full): samp.reset(); m.song()
samp.pack(samp.USED); print({k: len(v) for k, v in sorted(samp.USED.items())})
