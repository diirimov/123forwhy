# experiments/3d_cinematic: isolated 3D experiment

This folder is a **separate creative experiment** for a possible second account. It is not part of the 2D channel.

- Everything lives in this folder, on the branch `experiment/pompeii-3d-cinematic`. Never merge it into `production`.
- It imports nothing from the 2D engine and changes nothing in it. The 2D look stays the only house style of the channel; do not use this folder as a style reference for 2D episodes.
- Use its own Python environments (`tools/setup.sh` creates them outside the repository). Do not install into the system Python.
- Third-party data (MakeHuman base mesh, CMU motion capture, VCSL samples, Kokoro voices) is fetched outside the repository and never committed.
- Do not commit frames (`*.exr`, `*.png` sequences), caches or models. Commit source, the approved MP4 (< 100 MB), preview stills.
- Every frame is a pure function of its frame number. The only state is the cloth simulation, which is computed once per shot and cached.
- The user approves a preview before any longer version is made.

Projects: `pompeii_79ad/` (15 s opening, see its README).
