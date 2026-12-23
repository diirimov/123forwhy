"""Cut the real human recordings into the chops used by the scores: python3 extract_human.py COSWARA_DIR USER_DIR
COSWARA_DIR holds the extracted 20200424/ and 20200502/ archives (iiscleap/Coswara-Data, CC BY 4.0);
USER_DIR holds the recordings the user supplied for earlier episodes (Medieval Medicine gasp, Kuru group laugh).
Only trimming, a high-pass, fades, resampling and level are applied. Nothing is synthesised."""
import os, sys, glob
import numpy as np, soundfile as sf
from dsp import SR, butter
COS, USR = sys.argv[1:3]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "samples", "human")
def cos(i, k): return glob.glob(f"{COS}/*/{i}*/{k}.wav")[0]
BD, BS = "breathing-deep", "breathing-shallow"
CUTS = {  # name: (file, start, end, fade-in, fade-out)
    **{f"puff{n+1}": (cos("D246k", BS), a, b, .003, .05) for n, (a, b) in enumerate([(1.46, 1.76), (2.2, 2.5), (2.9, 3.14), (3.6, 3.82), (4.28, 4.5), (4.92, 5.13)])},
    **{f"fout{n+1}": (cos("LuWrK", BS), a, b, .008, .08) for n, (a, b) in enumerate([(3.41, 3.97), (4.7, 5.28), (6.0, 6.56), (7.23, 7.84)])},
    **{f"fin{n+1}": (cos("LuWrK", BS), a, b, .02, .05) for n, (a, b) in enumerate([(4.04, 4.56), (5.33, 5.86), (7.88, 8.36)])},
    "flong1": (cos("D246k", BD), 6.7, 7.64, .01, .12), "flong2": (cos("D246k", BD), 9.45, 10.36, .01, .12),
    "flong3": (cos("LuWrK", BD), 10.04, 11.12, .01, .12),
    "min1": (cos("nE9m0", BD), 3.1, 3.32, .004, .04), "min2": (cos("nE9m0", BD), 11.08, 11.36, .004, .04),
    "mlow1": (cos("34FIt", BD), 5.33, 6.2, .01, .15), "mlow2": (cos("34FIt", BD), 3.58, 4.45, .01, .15),
    "ooh_c4": (cos("R4AY1", "vowel-a"), 1.9, 4.6, .03, .1),
    "gasp_m": (f"{USR}/mm_gasp.wav", 0.0, .55, .002, .06),
    **{f"ha{n+1}": (f"{USR}/group_laugh.wav", a, b, .004, .02) for n, (a, b) in enumerate([(8.216, 8.346), (8.454, 8.568), (8.562, 8.686), (8.84, 9.0)])},
}
os.makedirs(OUT, exist_ok=True)
for nm, (f, a, b, fi, fo) in CUTS.items():
    x, sr = sf.read(f, always_2d=True); assert sr == SR
    y = butter(x.mean(1), "high", 70)[int(a * SR):int(b * SR)]
    n, i, o = len(y), int(fi * SR), int(fo * SR)
    y[:i] *= np.sin(np.linspace(0, np.pi / 2, i)) ** 2; y[-o:] *= np.cos(np.linspace(0, np.pi / 2, o)) ** 2
    sf.write(f"{OUT}/{nm}.wav", y / np.abs(y).max() * .9, SR, subtype="PCM_24")
print(len(CUTS), "chops")
