"""python3 make_pack.py: plays the three scores once from the full libraries and stores only the clips they use in ../../samples/pack"""
import os; os.environ["NO_PACK"] = "1"
import samp as S, glow_a, glow_b, glow_c
[m.score() for m in (glow_a, glow_b, glow_c)]; S.pack()
