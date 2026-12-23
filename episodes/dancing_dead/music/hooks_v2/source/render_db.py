"""drums and bass only: python3 render_db.py v5_house ... -> OUT/<module>_DB.wav"""
import sys, importlib, soundfile as sf
from studio import *
out = sys.argv[1]
for m in sys.argv[2:]:
    M = importlib.import_module(m); D = M.rhythm(Desk(m, M.BPM, M.SW)); y, i = master(M.mix(D), D.N, getattr(M, "LUFS", -9.)); sf.write(f"{out}/{m}_DB.wav", y, SR, subtype="PCM_24"); print(m, i)
