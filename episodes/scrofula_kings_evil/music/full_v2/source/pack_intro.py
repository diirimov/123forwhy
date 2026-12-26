"""python3 pack_intro.py : writes the recordings the opening really uses to ../samples, so that a rebuild needs no sound library"""
import intro as I
I.play(); I.S.__file__ = I.HERE + "/samp.py"; I.S.pack(I.S.USED); print(len(I.S.USED), "instruments")
