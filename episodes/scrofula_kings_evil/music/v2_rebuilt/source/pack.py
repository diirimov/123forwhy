"""python3 pack.py: plays every part once and writes the recordings it really uses to ../samples (24-bit FLAC and an index), so that a rebuild needs no download"""
import samp, track
for f, a in track.JOBS: f(*a)
samp.pack(samp.USED); print(len(samp.USED), "instruments,", sum(len(v) for v in samp.USED.values()), "recordings")
