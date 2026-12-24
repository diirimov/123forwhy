"""python3 pack.py: writes every recording the three scores play to ../samples (needs the public libraries, see README)"""
import importlib, samp
for x in ("v1", "v2", "v3"): samp.reset(); importlib.import_module(f"song_{x}").song()
samp.pack(samp.USED); print(len(samp.USED), "banks,", sum(len(v) for v in samp.USED.values()), "recordings")
