"""python3 pack.py : plays all three scores once and writes every recording they really use to ../samples (24-bit FLAC), so a rebuild needs no library"""
import importlib, os, samp
from render import MOD
if os.path.isdir(samp.PACK) and any(f.endswith(".flac") for f in os.listdir(samp.PACK)): raise SystemExit("../samples is already packed: delete its *.flac and *.json first (and have the libraries of ../samples/README.md in place)")
for x in "123": samp.reset(); importlib.import_module(MOD[x]).song(None)
samp.pack(samp.USED); print(sum(os.path.getsize(f"{samp.PACK}/{f}") for f in os.listdir(samp.PACK)) // 1000, "kB")
