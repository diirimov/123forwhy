"""python3 demos.py: cuts the first 15.000 s out of every finished render (nothing is done to the last samples) -> ../demos/*.wav, and lays the narrator over a copy (-5 dB duck while he speaks) -> ../demos/with_narrator/*.wav"""
import os, json, importlib, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly
H = os.path.dirname(os.path.abspath(__file__)); TMP = os.environ.get("BIRD_TMP", "/tmp/bird"); O = f"{H}/../demos"; SR = 48000; N = 15 * SR; os.makedirs(O + "/with_narrator", exist_ok=True); M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20)
v, _ = sf.read(f"{H}/../../audio/narration_dry.wav"); J = json.load(open(f"{H}/../../audio/narration.json")); v = np.pad(v, (0, N))[:N]; v *= db(-13.2 - M.integrated_loudness(v[:int(J["end"] * SR)])); t = np.arange(N) / SR
for x in "abc":
    n = importlib.import_module("song_" + x).NAME; y, _ = sf.read(f"{TMP}/{n}.wav"); y = y[:N]; sf.write(f"{O}/{n}_15S.wav", y, SR, subtype="PCM_24"); L = M.integrated_loudness(y)
    g = np.interp(t, [0, .10, .22, J["end"] - .02, J["end"] + .30, 99], [0, 0, 1, 1, 0, 0]); g = db(-5. * g * g * (3 - 2 * g))[:, None]; z = y * g + v[:, None]; pk = np.abs(resample_poly(z, 4, 1, axis=0)).max(); k = min(1, db(-1.5) / pk); sf.write(f"{O}/with_narrator/{n}_15S_WITH_NARRATOR.wav", z * k, SR, subtype="PCM_24"); print(n, "%.2f LUFS" % L, "voiced: gain %.2f dB" % (20 * np.log10(k)), "drop at %.2f s, the voice ends at %.2f" % (720 / importlib.import_module("song_" + x).BPM, J["end"]))
