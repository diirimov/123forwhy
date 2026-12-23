"""JUMP! / AGAIN! / HEY! from REAL men. No speech synthesis and no voice model.
Source: Multilingual Spoken Words Corpus (MLCommons, CC BY 4.0), single words read by many different people (cut from
Common Voice). This script scans every take of a word, keeps the most forceful clean male ones (one take per file), and
turns each reading into a shout the way a throat does it: pitch up and a rise-fall contour (Praat PSOLA, which keeps the
man's own vowel), longer vowel, more 1-4 kHz (a pressed voice has a flatter spectrum), dense level.
usage: MSWC_DIR=~/.cache/hms/mswc python3 build_voices.py   ->  ../../samples/voices/{jump,again,hey}_NN.wav + voices.json"""
import os, sys, glob, json, numpy as np, soundfile as sf, parselmouth as pm
from parselmouth.praat import call
from multiprocessing import Pool
from scipy import signal
from scipy.linalg import solve_toeplitz
D = os.path.expanduser(os.environ.get("MSWC_DIR", "~/.cache/hms/mswc"))
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../samples/voices"))
HOP, WIN = 80, 640

def read(p):
    y, sr = sf.read(p)
    if y.ndim > 1: y = y.mean(1)
    if sr != 16000: y = signal.resample_poly(y, 16000, sr)
    nz = np.where(np.abs(y) > 2e-4)[0]                              # the corpus pads the word with digital silence
    if len(nz) < 3000: return None
    a, b = nz[0], nz[-1]; return y[a:b + 1] / (np.abs(y).max() + 1e-9)

def track(y):
    R = []
    for i in range(0, len(y) - WIN, HOP):
        s = y[i:i + WIN] * np.hanning(WIN); r = np.sqrt(np.mean(s ** 2)); a = np.fft.irfft(np.abs(np.fft.rfft(s, 2048)) ** 2)
        L = np.arange(50, 229); k = L[np.argmax(a[L])]; R.append((r, 16000 / k, a[k] / (a[0] + 1e-12)))
    return np.array(R)

def scan(p):
    y = read(p)
    if y is None or not .24 < len(y) / 16000 < .62: return None
    T = track(y)
    if len(T) < 12: return None
    r = T[:, 0]; mx = r.max(); v = (r > mx * .3) & (T[:, 2] > .55)
    if v.sum() < 16: return None
    f0 = float(np.median(T[v, 1])); hnr = float(np.median(T[v, 2]))
    jump = np.abs(np.diff(np.log2(T[v, 1]))).max()
    if not 85 < f0 < 168 or hnr < .72 or jump > .35: return None    # clean low voice, no octave breaks
    fm = pm.Sound(y, 16000).to_formant_burg(.01, 5, 5000, .03, 50); q = [t for t in fm.xs() if r[min(int(t * 16000 / HOP), len(r) - 1)] > .35 * mx]
    F = [np.nanmedian([fm.get_value_at_time(i, t) for t in q]) for i in (1, 2, 3, 4)] if len(q) > 5 else [np.nan]
    if not np.all(np.isfinite(F)): return None
    vtl = float(np.mean([34300 * (2 * i + 1) / (4 * F[i]) for i in (2, 3)]))                       # vocal-tract length: men 16.5-19 cm
    if vtl < 16.6: return None
    edge = max(r[:2].max(), r[-2:].max()) / mx                      # the word must start and end quietly (no neighbour)
    if edge > .45: return None
    if np.mean(np.abs(y) > .98) > .002: return None                 # clipped
    S = np.abs(np.fft.rfft(y * signal.windows.tukey(len(y), .05))) ** 2; f = np.fft.rfftfreq(len(y), 1 / 16000)
    b = lambda a, c: 10 * np.log10(S[(f > a) & (f < c)].sum() + 1e-9)
    tilt = b(900, 4000) - b(80, 900); air = b(4000, 7500) - b(900, 4000)
    return dict(p=p, f0=round(f0, 1), hnr=round(hnr, 3), vtl=round(vtl, 1), tilt=round(float(tilt), 1), air=round(float(air), 1), edge=round(float(edge), 2), len=round(len(y) / 16000, 3))

def shout(p, seed, peak_st, stretch):
    """one man: PSOLA to a shouted contour. returns 48 kHz wave"""
    r = np.random.default_rng(seed); y = read(p); y = np.concatenate([np.zeros(400), y, np.zeros(400)])
    s = pm.Sound(y, 16000); man = call(s, "To Manipulation", .005, 70, 320); pt = call(man, "Extract pitch tier"); n = call(pt, "Get number of points")
    if n < 6: return None
    t = np.array([call(pt, "Get time from index", i + 1) for i in range(n)]); h = np.array([call(pt, "Get value at index", i + 1) for i in range(n)])
    base = np.median(h); own = 12 * np.log2(h / base); u = (t - t[0]) / (t[-1] - t[0] + 1e-9)
    c = np.interp(u, [0, .22, .5, 1], [-3.5, 0, -1.2, -6.5]) + .35 * own + np.cumsum(r.normal(0, .07, n))      # rise, peak, fall + the man's own melody
    call(pt, "Remove points between", 0, s.duration)
    for a, b in zip(t, base * 2 ** ((peak_st + c) / 12)): call(pt, "Add point", float(a), float(b))
    call([pt, man], "Replace pitch tier")
    dt = call(man, "Extract duration tier"); m0, m1 = t[0] + .15 * (t[-1] - t[0]), t[0] + .85 * (t[-1] - t[0])
    for a, b in ((0, 1), (m0 - .001, 1), (m0, stretch), (m1, stretch), (m1 + .001, 1)): call(dt, "Add point", float(max(a, 0)), float(b))
    call([dt, man], "Replace duration tier"); z = call(man, "Get resynthesis (overlap-add)").values[0]
    z = signal.resample_poly(z, 3, 1); sr = 48000
    z = signal.sosfilt(signal.butter(2, 95, "high", fs=sr, output="sos"), z)
    # vocal effort: +7 dB/oct-ish lift from 700 Hz to 3 kHz, then a dense level
    f = np.fft.rfftfreq(len(z), 1 / sr); g = np.interp(np.log2(np.maximum(f, 20)), np.log2([20, 300, 700, 1500, 3000, 4500, 7000, 24000]), [-2, -2, 0, 5, 7, 4, 0, -14]); z = np.fft.irfft(np.fft.rfft(z) * 10 ** (g / 20), len(z))
    e = np.sqrt(np.convolve(z ** 2, np.ones(480) / 480, "same")) + 1e-3; z = z / e ** .55; z = np.tanh(1.5 * z / np.abs(z).max())
    e = np.sqrt(np.convolve(z ** 2, np.ones(240) / 240, "same")); a = max(np.argmax(e > .05 * e.max()) - 240, 0); b = len(e) - np.argmax(e[::-1] > .06 * e.max()); z = z[a:b]
    k = 96; z[:k] *= np.linspace(0, 1, k); k = min(1600, len(z) // 4); z[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    return z / np.abs(z).max() * .9

def anchor(z, word):
    """time of the stressed vowel's onset: the beat a listener hears (AGAIN: the second syllable)"""
    x = signal.sosfiltfilt(signal.butter(2, [250, 1200], "band", fs=48000, output="sos"), z); e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same")); e /= e.max()
    if word == "again":
        lo, hi = int(.18 * len(e)), int(.62 * len(e)); i = lo + int(np.argmin(e[lo:hi])); return (i + int(np.argmax(e[i:] > .5))) / 48000
    return int(np.argmax(e > .5)) / 48000

def recogniser():
    """a small offline word recogniser: only shouts it still hears as the right word are kept"""
    import tempfile; from pocketsphinx import Decoder
    f = tempfile.NamedTemporaryFile("w", suffix=".gram", delete=False)
    f.write("#JSGF V1.0; grammar g; public <w> = jump | dump | champ | job | jam | john | them | shop | again | begin | gun | then | can | when | hey | hi | they | hate | hell | who | how | jumped | gym | dumb | bump | cup | ham | king | ago | gain | the ;"); f.close()
    D = Decoder(samprate=16000, logfn="/dev/null", jsgf=f.name)
    def go(z):
        y = signal.resample_poly(z, 1, 3); y = np.concatenate([np.zeros(4000), y / np.abs(y).max() * .6, np.zeros(4000)]); y = y + np.random.default_rng(1).normal(0, 1e-4, len(y))
        D.start_utt(); D.process_raw((y * 32000).astype("<i2").tobytes(), full_utt=True); D.end_utt(); h = D.hyp(); return h.hypstr if h else "-"
    return go

OKW = dict(jump=("jump", "jumped"), again=("again",), hey=("hey",))
N = dict(jump=10, again=10, hey=10)
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); meta = {}; asr = recogniser()
    for w, k in N.items():
        fs = sorted(glob.glob(f"{D}/{w}/*.opus"))[:6000]
        with Pool(4) as P: M = [m for m in P.map(scan, fs, 32) if m]
        M.sort(key=lambda m: -(m["tilt"] + 14 * m["hnr"] + .03 * (m["f0"] - 120) - 5 * m["edge"] + 8 * min(m["len"], .42) - .25 * max(m["air"] + 6, 0)))
        print(w, len(fs), "takes,", len(M), "usable"); i = 0
        for q, m in enumerate(M):
            if i == k: break
            r = np.random.default_rng(900 + q); tgt = float(np.clip(r.normal(218, 24), 172, 262)); st = float(np.clip(12 * np.log2(tgt / m["f0"]), 1.5, 8.5))
            z = shout(m["p"], 31 * q + len(w), st, 1.18 if w != "again" else 1.05)
            if z is None or not .2 < len(z) / 48000 < .66 or asr(z) not in OKW[w]: continue
            a = anchor(z, w); fn = f"{w}_{i:02d}.wav"; sf.write(f"{OUT}/{fn}", z, 48000, subtype="PCM_16")
            meta[fn] = dict(src=f"{w}/{os.path.basename(m['p'])}", f0_read=m["f0"], up_semitones=round(st, 1), vtl_cm=m["vtl"], tilt=m["tilt"], hnr=m["hnr"], anchor=round(a, 4), len=round(len(z) / 48000, 3)); i += 1; print(" ", fn, meta[fn])
    json.dump(meta, open(f"{OUT}/voices.json", "w"), indent=1)
