"""python3 tools/narrator.py [KOKORO_DIR]: the one spoken line, word for word, with the narrator of THE DEADLY BLUE GLOW and the same settings (Kokoro bm_george, en-gb, speed 1.05, one take, nothing done to it).
-> audio/narration_raw_24k.wav, audio/narration.json ("2.0" is spoken "two point oh", the way people say it; the model would read "two point zero").
(word times from the model's own phoneme durations are not exposed, so words are found in the loudness curve) and src/cv_narr.js"""
import os, sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/.cache/kokoro"); H = os.path.dirname(os.path.abspath(__file__)); LINE = "China just dropped Coronavirus 2.0"; SAY = LINE.replace("2.0", "two point oh"); START = float(os.environ.get("START", ".285"))
k = Kokoro(f"{D}/kokoro-v1.0.onnx", f"{D}/voices-v1.0.bin"); print("phonemes:", k.tokenizer.phonemize(LINE, "en-gb"), "| two point oh:", k.tokenizer.phonemize("two point oh", "en-gb")); a, sr = k.create(SAY, voice="bm_george", speed=1.05, lang="en-gb"); nz = np.where(np.abs(a) > .01)[0]; a = a[max(0, nz[0] - 200): nz[-1] + 2400]; sf.write(H + "/../audio/narration_raw_24k.wav", a, sr, subtype="PCM_24")
e = np.sqrt(np.convolve(a ** 2, np.ones(240) / 240, "same"))[::120]; T = np.arange(len(e)) * 120 / sr; np.save("/tmp/_e.npy", e); s = "".join(" .:-=+*#%@"[min(int(v / e.max() * 9.9), 9)] for v in e[::2]); print(len(a) / sr, s)
W = json.load(open(H + "/../audio/narration.json"))["rel"] if os.path.exists(H + "/../audio/narration.json") else None
if W: words = [[w, round(START + t, 3)] for w, t in W]; end = round(START + (nz[-1] - max(0, nz[0] - 200)) / sr, 3); open(H + "/../src/cv_narr.js", "w").write("// tools/narrator.py: the spoken line on the film's clock\nconst NARR = " + json.dumps(dict(line=LINE, start=START, end=end, words=words)) + ";\n"); print(words, end)
