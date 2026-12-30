"""python3 balance.py DRAFT.npz DROP_SECONDS bus:+dB,bus:-dB ... : the listener model on the drop with faders moved"""
import sys, tempfile, numpy as np, soundfile as sf
from candy import SR, db
from ears import report

Z = np.load(sys.argv[1])
drop = float(sys.argv[2])
keys = [k for k in Z.files if k.startswith("b_")]
d = tempfile.mkdtemp()
paths = []
for n, spec in enumerate(["-"] + sys.argv[3:]):
    move = {} if spec == "-" else {a.split(":")[0]: float(a.split(":")[1]) for a in spec.split(",")}
    y = sum(Z[k] * db(move.get(k[2:], 0.)) for k in keys)[int(drop * SR):]
    y = y / (np.abs(y).max() + 1e-9) * .8
    p = f"{d}/{n:02d}_{'as_is' if spec == '-' else spec.replace(':', '').replace(',', ' ')}.wav"
    sf.write(p, y, SR)
    paths.append(p)
report(paths, quiet=True)
