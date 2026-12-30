"""python3 ablate.py DRAFT.npz DROP_SECONDS [bus,bus ...] ... : the listener models on the drop with buses taken out
(or, with a leading '=', with only these buses)"""
import sys, tempfile, numpy as np, soundfile as sf
from candy import SR
from ears import report

Z = np.load(sys.argv[1])
drop = float(sys.argv[2])
keys = [k for k in Z.files if k.startswith("b_")]
paths = []
d = tempfile.mkdtemp()
for spec in ["-"] + sys.argv[3:]:
    only = spec.startswith("=")
    names = spec.lstrip("=").split(",")
    use = [k for k in keys if (k[2:] in names) == only] if spec != "-" else keys
    y = sum(Z[k] for k in use)[int(drop * SR):]
    y = y / (np.abs(y).max() + 1e-9) * .8
    p = f"{d}/{'all' if spec == '-' else spec.replace(',', '+')}.wav"
    sf.write(p, y, SR)
    paths.append(p)
report(paths, quiet=True)
