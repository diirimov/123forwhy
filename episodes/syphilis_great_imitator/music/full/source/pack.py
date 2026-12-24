"""python3 pack.py: writes every recording the full score plays to ../samples, so that the song can be rebuilt without the public libraries"""
import samp, song_full
samp.reset(); song_full.song(); samp.pack(samp.USED); print(len(samp.USED), "banks,", sum(len(v) for v in samp.USED.values()), "recordings")
