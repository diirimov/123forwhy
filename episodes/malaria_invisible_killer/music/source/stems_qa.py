"""python3 stems_qa.py : loudness of every stem after the drop, whole band and in the phone band (450 Hz - 7 kHz)."""
import glob, json, os, numpy as np, soundfile as sf
from engine import lufs, bp
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(H, "..")
for d in sorted(glob.glob(O + "/stems/*")):
    n = os.path.basename(d); J = json.load(open(f"{O}/cues/{n}_BEATMAP.json")); a = int(J["drop_s"] * 48000)
    print(n)
    for p in sorted(glob.glob(d + "/*.flac")):
        y = sf.read(p)[0][a:15 * 48000] * 10 ** (-J["stem_pad_db"] / 20)
        if np.abs(y).max() < 1e-5: continue
        print("   %-10s %6.1f  phone %6.1f  peak %5.1f" % (os.path.basename(p)[:-5], lufs(y), lufs(bp(y, 450, 7000)), 20 * np.log10(np.abs(y).max())))
