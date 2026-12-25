"""python3 pack.py (with CENSUS_PACK=the wide pool of ../../demos_abc/source/pool.py): plays the whole song and writes every recording it really uses to ../samples (24-bit FLAC + index), so that a rebuild needs no download"""
import samp, song_b, song_full
for m in (song_b, song_full): samp.reset(); m.song()
samp.pack(samp.USED); print(len(samp.USED), "instruments,", sum(len(v) for v in samp.USED.values()), "recordings")
