"""CLAP! and HELLO! for the full track: the method of hooks/source/build_voices.py (real men from the Multilingual Spoken Words
Corpus, CC BY 4.0, turned from reading into shouting; no synthesis), two more words. Appends to ../../samples/voices.
HELLO is built twice: hello_NN (the man who shouts it) and helloe_NN (the man who has to repeat it: higher, tighter, less effort)."""
import sys, os, glob, json, tempfile, numpy as np, soundfile as sf
from multiprocessing import Pool
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../hooks/source")); import build_voices as V
from scipy import signal

def recogniser(words):
    from pocketsphinx import Decoder
    f = tempfile.NamedTemporaryFile("w", suffix=".gram", delete=False); f.write("#JSGF V1.0; grammar g; public <w> = " + " | ".join(words) + " ;"); f.close(); D = Decoder(samprate=16000, logfn="/dev/null", jsgf=f.name)
    def go(z):
        y = signal.resample_poly(z, 1, 3); y = np.concatenate([np.zeros(4000), y / np.abs(y).max() * .6, np.zeros(4000)]); y = y + np.random.default_rng(1).normal(0, 1e-4, len(y)); D.start_utt(); D.process_raw((y * 32000).astype("<i2").tobytes(), full_utt=True); D.end_utt(); h = D.hyp(); return h.hypstr if h else "-"
    return go

ALT = dict(clap="clap clamp clip club crap cap lap flap plan cloud clock class glad black claps laugh pal".split(), hello="hello hollow yellow below fellow halo hell low hey alone hallow follow mellow a-la".split()[:-1])
def anchor(z, w):
    x = signal.sosfiltfilt(signal.butter(2, [250, 1200], "band", fs=48000, output="sos"), z); e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same")); e /= e.max()
    if w == "clap": return int(np.argmax(e > .5)) / 48000
    lo, hi = int(.25 * len(e)), int(.62 * len(e)); i = lo + int(np.argmin(e[lo:hi])); return (i + int(np.argmax(e[i:] > .5))) / 48000       # hel-LO: the beat is the second syllable
def scan_wide(p):
    import parselmouth as pm
    y = V.read(p)
    if y is None or not .18 < len(y) / 16000 < .8: return None
    T = V.track(y); r = T[:, 0]; mx = r.max(); v = (r > mx * .3) & (T[:, 2] > .5)
    if v.sum() < 10: return None
    f0 = float(np.median(T[v, 1])); hnr = float(np.median(T[v, 2]))
    if not 80 < f0 < 185 or hnr < .6: return None
    fm = pm.Sound(y, 16000).to_formant_burg(.01, 5, 5000, .03, 50); q = [t for t in fm.xs() if r[min(int(t * 16000 / V.HOP), len(r) - 1)] > .35 * mx]
    F = [np.nanmedian([fm.get_value_at_time(i, t) for t in q]) for i in (1, 2, 3, 4)] if len(q) > 3 else [np.nan]
    if not np.all(np.isfinite(F)): return None
    vtl = float(np.mean([34300 * (2 * i + 1) / (4 * F[i]) for i in (2, 3)]))
    if vtl < 15.6: return None
    S = np.abs(np.fft.rfft(y * signal.windows.tukey(len(y), .05))) ** 2; f = np.fft.rfftfreq(len(y), 1 / 16000); b = lambda a, c: 10 * np.log10(S[(f > a) & (f < c)].sum() + 1e-9)
    return dict(p=p, f0=round(f0, 1), hnr=round(hnr, 3), vtl=round(vtl, 1), tilt=round(float(b(900, 4000) - b(80, 900)), 1), air=round(float(b(4000, 7500) - b(900, 4000)), 1), edge=0., len=round(len(y) / 16000, 3))
J = f"{V.OUT}/voices.json"; meta = json.load(open(J))
for tag, w, k, base, stretch in (("clap", "clap", 6, 214, 1.15), ("hello", "hello", 8, 205, 1.05), ("helloe", "hello", 3, 262, 1.0)):
    fs = sorted(glob.glob(f"{V.D}/{w}/*.opus")); 
    scan = V.scan if w == 'hello' else scan_wide                                   # only 32 recordings of 'clap' exist: accept a rougher take
    with Pool(4) as P: M = [m for m in P.map(scan, fs, 8) if m]
    M.sort(key=lambda m: -(m["tilt"] + 14 * m["hnr"] + .03 * (m["f0"] - 120) - 5 * m["edge"] + 8 * min(m["len"], .42) - .25 * max(m["air"] + 6, 0))); asr = recogniser(ALT[w]); print(tag, len(fs), "takes,", len(M), "usable"); i = 0; skip = 0
    for q, m in enumerate(M):
        if i == k: break
        r = np.random.default_rng(700 + q); tgt = float(np.clip(r.normal(base, 20), base - 38, base + 40)); st = float(np.clip(12 * np.log2(tgt / m["f0"]), 1.5, 11 if tag == "helloe" else 8.5)); z = V.shout(m["p"], 31 * q + len(tag), st, stretch)
        if z is None or not .2 < len(z) / 48000 < .72: continue
        h = asr(z); print("     ", os.path.basename(m["p"]), "f0", m["f0"], "vtl", m["vtl"], "heard as", h) if w == "clap" else None; ok = h in ((w,) if w == "hello" else ("clap", "claps"))
        if not ok: continue
        a = anchor(z, w); fn = f"{tag}_{i:02d}.wav"; sf.write(f"{V.OUT}/{fn}", z, 48000, subtype="PCM_16"); meta[fn] = dict(src=f"{w}/{os.path.basename(m['p'])}", f0_read=m["f0"], up_semitones=round(st, 1), vtl_cm=m["vtl"], tilt=m["tilt"], hnr=m["hnr"], anchor=round(a, 4), len=round(len(z) / 48000, 3)); i += 1; print(" ", fn, meta[fn])
json.dump(meta, open(J, "w"), indent=1)
