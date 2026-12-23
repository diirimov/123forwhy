"""python3 pack.py: writes every recording the song plays to ../samples (needs the public libraries, see ../README.md)"""
import samp, song_full
samp.reset(); samp.USED.clear(); song_full.song(); samp.pack(samp.USED); print(len(samp.USED), "banks,", sum(len(v) for v in samp.USED.values()), "recordings")
