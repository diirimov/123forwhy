"""python3 pack.py: plays the three scores once and writes every recording they really use to ../samples (24-bit FLAC + index). After that render.py needs no sample library and no synthesiser.
To write new notes: empty ../samples first and fetch the libraries (see ../samples/README.md)."""
import importlib, samp as S
if __name__ == "__main__":
    for v in ("v1", "v2", "v3"): S.reset(); importlib.import_module(f"song_{v}").song()
    S.pack(S.USED); print(len(S.USED), "banks packed")
