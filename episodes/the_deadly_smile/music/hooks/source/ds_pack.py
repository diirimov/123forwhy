"""python3 ds_pack.py : writes the recordings the three scores really use to ../../samples/pack (trimmed, lossless FLAC + index), so a
re-render needs no download. Reads the .banks_*.json lists that render_ds.py leaves."""
import json, glob, os, shutil
import ds_samp as S, dd_samp as D
HERE = os.path.dirname(os.path.abspath(__file__)); names = sorted({tuple(x) for p in glob.glob(f"{HERE}/.banks_*.json") for x in json.load(open(p))}); os.makedirs(D.PACK, exist_ok=True); new = []
for k, n in names:
    if os.path.exists(f"{D.PACK}/{k}_{n}.flac"): continue
    old = f"{D.HOME}/ddpack/{k}_{n}"
    if os.path.exists(old + ".flac"): [shutil.copy(old + e, D.PACK) for e in (".flac", ".json")]
    else: new.append((k, n))
D.pack(new); print(len(names), "banks,", round(sum(os.path.getsize(p) for p in glob.glob(f"{D.PACK}/*")) / 1e6, 1), "MB")
