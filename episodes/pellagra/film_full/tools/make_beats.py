"""python3 tools/make_beats.py : the approved beat map of MISSISSIPPI FEVER (full song) -> src/pe_beats.js, checked against the locked WAV (kick rise, loudness curve)"""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.normpath(H + "/../../music/full"); N = "PELLAGRA_MISSISSIPPI_FEVER_FULL"
J = json.load(open(f"{P}/cues/{N}_BEATMAP.json")); y, sr = sf.read(f"{P}/{N}.wav"); m = y.mean(1)
G = dict(bpm=J["bpm"], drop=J["drop_s"], kicks=[t for t in J["kicks"] if t < 62], words=J["narrator"]["words"])
for k, L in J["events"].items(): G[k] = [([round(e["t"], 4), e.get("midi", 0), round(e.get("dur", 0), 4)] if isinstance(e, dict) else e) for e in L if (e["t"] if isinstance(e, dict) else e) < 62]
e = np.array([np.sqrt((m[max(0, int((i / 60 - .02) * sr)):int((i / 60 + .03) * sr)] ** 2).mean() + 1e-12) for i in range(3720)]); G["env"] = [round(float(v), 3) for v in np.clip(e / np.percentile(e, 97), 0, 1.2)]
lo = np.abs(sosfiltfilt(butter(4, 120, "low", fs=sr, output="sos"), m)); d = []
for t in G["kicks"]:
    if t < 61.5: i = int((t - .03) * sr); w = lo[i:i + int(.09 * sr)]; d.append(1000 * (np.argmax(w > .5 * w.max()) / sr - .03))
print("kicks", len(d), "low end rises after the written time: median %.0f ms" % np.median(d), {k: len(v) for k, v in G.items() if isinstance(v, list)})
open(H + "/../src/pe_beats.js", "w").write("// written by tools/make_beats.py: seconds; slide, harp [t, midi, seconds]; words [word, start, end]; env 60 per second\nconst LAB_ = " + json.dumps(G) + ";\n")
