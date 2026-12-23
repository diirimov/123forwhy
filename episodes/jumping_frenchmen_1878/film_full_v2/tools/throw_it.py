"""THROW IT! - one man, by the method of the approved shouts (music/hooks/source/build_voices.py): real recordings from the Multilingual Spoken Words Corpus
(Common Voice, CC BY 4.0), turned from reading into shouting; no synthesis. THROW is the word; IT is the end of the word SIT, read by a voice of the same size.
-> assets/voice/throw_it.wav (48 kHz, THROW's vowel at `a1`, IT's vowel at `a2` = a1 + 0.2206 s, two sixteenths) and throw_it.json"""
import sys, os, glob, json, tempfile, numpy as np, soundfile as sf
from multiprocessing import Pool
from scipy import signal
H = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); sys.path.insert(0, f"{H}/../music/hooks/source"); import build_voices as V
def rec(words):
    from pocketsphinx import Decoder
    f = tempfile.NamedTemporaryFile("w", suffix=".gram", delete=False); f.write("#JSGF V1.0; grammar g; public <w> = " + " | ".join(words) + " ;"); f.close(); D = Decoder(samprate=16000, logfn="/dev/null", jsgf=f.name)
    def go(z): y = signal.resample_poly(z, 1, 3); y = np.concatenate([np.zeros(4000), y / np.abs(y).max() * .6, np.zeros(4000)]); y = y + np.random.default_rng(1).normal(0, 1e-4, len(y)); D.start_utt(); D.process_raw((y * 32000).astype("<i2").tobytes(), full_utt=True); D.end_utt(); return D.hyp().hypstr if D.hyp() else ""
    return go
def vowel(z, lo=250, hi=1300, k=.55): x = signal.sosfiltfilt(signal.butter(2, [lo, hi], "band", fs=48000, output="sos"), z); e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same")); return int(np.argmax(e > k * e.max()))
if __name__ == "__main__":
    ST = {}
    for w in ("throw", "sit"):
        fs = sorted(glob.glob(f"{V.D}/{w}/*.opus"))[:640]
        with Pool(4) as P: M = [m for m in P.map(V.scan, fs, 8) if m]
        M.sort(key=lambda m: -(m["tilt"] + 14 * m["hnr"] + .03 * (m["f0"] - 120) - .25 * max(m["air"] + 6, 0))); ST[w] = M; print(w, len(fs), "takes,", len(M), "usable")
    A = rec("throw it|throw at|throw|show it|grow it|no it|sew it|row it|go it|blow it|slow it|throwing|through it|throat|it".split("|")); one = rec("throw show grow row go no blow slow through crow flow though low know so toe".split()); G = int(round(2 * 60 / 136 / 4 * 48000)); best = []
    T = [];
    for q, m in enumerate(ST["throw"][:60]):
        z = V.shout(m["p"], 31 * q + 5, float(np.clip(12 * np.log2(208 / m["f0"]), 1.5, 9)), 1.0)
        if z is None or not .16 < len(z) / 48000 < .50: continue
        if one(z) in ("throw",): T.append((q, m, z))
        if len(T) == 10: break
    print("clear THROW:", len(T)); I = []
    for q, m in enumerate(ST["sit"][:70]):
        z = V.shout(m["p"], 31 * q + 9, float(np.clip(12 * np.log2(226 / m["f0"]), 1.5, 9)), 1.05)
        if z is None: continue
        a = vowel(z); hp = signal.sosfiltfilt(signal.butter(2, 3500, "high", fs=48000, output="sos"), z); s = max(a - int(.030 * 48000), 0); y = z[s:].copy(); f = int(.012 * 48000); y[:f] *= np.linspace(0, 1, f) ** 2
        if .10 < len(y) / 48000 < .30: I.append((q, m, y, a - s))
    for q, m, z in T:
        a1 = vowel(z)
        for r, n, y, ai in I[:26]:
            o = a1 + G - ai; c = z.copy(); k = o + int(.012 * 48000); c = c[:min(len(c), k)]; f = min(int(.03 * 48000), len(c) // 3); c[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2; w = np.zeros(max(o + len(y), len(c))); w[:len(c)] += c; w[o:o + len(y)] += 1.05 * y; h = A(w); d = abs(m["vtl"] - n["vtl"]) + 8 * abs(np.log2(m["f0"] / n["f0"])); best.append((h == "throw it", -d, q, r, h, w, a1, m, n))
    ok = [b for b in best if b[0]]; print("pairs", len(best), "heard as THROW IT:", len(ok)); ok.sort(key=lambda b: -b[1])
    for j, b in enumerate(ok[:4]): print(j, os.path.basename(b[7]["p"]), os.path.basename(b[8]["p"]), "size", b[7]["vtl"], b[8]["vtl"], "f0", b[7]["f0"], b[8]["f0"]); sf.write(f"/tmp/claude-0/s/136440672889/scratchpad/work/ti_{j}.wav", b[5] / np.abs(b[5]).max() * .9, 48000)
    b = ok[0]; w = b[5] / np.abs(b[5]).max() * .9; os.makedirs(f"{H}/assets/voice", exist_ok=True); sf.write(f"{H}/assets/voice/throw_it.wav", w, 48000, subtype="PCM_16"); json.dump(dict(a1=b[6] / 48000, a2=(b[6] + G) / 48000, throw=f"throw/{os.path.basename(b[7]['p'])}", it=f"sit/{os.path.basename(b[8]['p'])}", licence="Multilingual Spoken Words Corpus / Mozilla Common Voice, CC BY 4.0"), open(f"{H}/assets/voice/throw_it.json", "w"), indent=1); print(open(f"{H}/assets/voice/throw_it.json").read())
