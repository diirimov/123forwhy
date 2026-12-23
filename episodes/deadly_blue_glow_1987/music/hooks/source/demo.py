"""python3 demo.py a b c [--music DIR] [--out DIR]: the delivered demos = the music with the channel narrator over its first bars.
Voice: Kokoro bm_george, en-gb, speed 1.05, one take (voice_raw.py), with the voice chain of THE BURNING MEN / THE KING'S LAST BALL; the duck is a little shallower there and here the music stays closer (slightly quieter, not gone).
Only the pause between the two sentences is re-cut, so that "radioactive" falls where each piece stops for it. After the line the file is the music, sample for sample."""
import os, sys, json, importlib
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from pedalboard import Pedalboard, HighpassFilter, LowShelfFilter, PeakFilter, HighShelfFilter, Compressor, Limiter
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; lin = lambda d: 10 ** (d / 20); dbs = lambda x: 20 * np.log10(np.maximum(x, 1e-9)); M = pyln.Meter(SR); LINE = "People found a beautiful glowing powder. It was radioactive."
CUT = 2.33; WORDS = [("People", .0), ("found", .29), ("a", .66), ("beautiful", .71), ("glowing", 1.29), ("powder.", 1.73), ("It", 2.52), ("was", 2.63), ("radioactive.", 2.86)]; END = 3.88
SHIFT = {"a": (.08, -.155), "b": (.10, .035), "c": (.06, -.185)}                      # seconds added to sentence 1 / sentence 2
bp = lambda x, l, h: signal.sosfilt(signal.butter(4, [l, h], "band", fs=SR, output="sos"), x, axis=0); rm = lambda x: np.sqrt(np.mean(x ** 2) + 1e-18)


def voice(k, n):
    raw, sr = sf.read(f"{H}/../../samples/voice/narration_raw_24k.wav"); up = signal.resample_poly(raw, 2, 1); c = int(CUT * SR); s1, s2 = SHIFT[k]; v = np.zeros(int(4.6 * SR)); a = up[:c].copy(); f = int(.02 * SR); a[-f:] *= np.linspace(1, 0, f); b = up[c:].copy(); b[:f] *= np.linspace(0, 1, f); i = int(s1 * SR); v[i:i + c] += a; i = int((s2 + CUT) * SR); v[i:i + len(b)] += b
    v = Pedalboard([HighpassFilter(85), LowShelfFilter(170, 1.5), PeakFilter(420, -1.5, 1.), PeakFilter(2900, 3., .9), HighShelfFilter(8500, -1.5), Compressor(-26, 3.5, 3, 70), Limiter(-3.5, 80)])(v.astype(np.float32)[None], SR)[0].astype(float)
    from dsp import limiter_gain
    for _ in range(4): v *= lin(-13. - M.integrated_loudness(v)); v *= limiter_gain(np.stack([v, v], 1), -4.2, .003, .05)          # the voice gives way at its own peaks, so the band never has to
    V = np.zeros(n); V[:len(v)] = v; at = lambda t: round(t + (s1 if t < CUT else s2), 3); return V, [[w, at(t)] for w, t in WORDS], at(END)


def demo(k, mus, out, duck=6., low=2.):
    G = importlib.import_module("glow_" + k); m = sf.read(f"{mus}/{G.NAME}_MUSIC.wav")[0]; N = len(m); V, words, end = voice(k, N); d = np.zeros(N); s0, s1 = int(max(words[0][1], .1) * SR), int((end - .06) * SR); a, r = int(.09 * SR), int(.16 * SR)
    d[s0:s1] = 1; d[s0 - a:s0] = .5 - .5 * np.cos(np.linspace(0, np.pi, a)); d[s1:s1 + r] = .5 + .5 * np.cos(np.linspace(0, np.pi, r)); w1 = s1 + r; q = np.concatenate([m[SR:0:-1], m, m[-2:-SR - 2:-1]]); lo = signal.sosfiltfilt(signal.butter(2, 190, "low", fs=SR, output="sos"), q, axis=0)[SR:SR + N]
    bed = m.copy(); bed[:w1] = (lo * lin(-low * d)[:, None] + (m - lo) * lin(-duck * d)[:, None])[:w1]; mix = bed + V[:, None]; w = int(.004 * SR); tp = np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1); g = uniform_filter1d(minimum_filter1d(np.minimum(1, lin(-1.5) / np.maximum(tp, 1e-9)), 2 * w + 1), w); e = int(4.7 * SR); g[e:] = 1; mix *= g[:, None]
    os.makedirs(out, exist_ok=True); p = f"{out}/{G.NAME}.wav"; sf.write(p, mix, SR, subtype="PCM_24"); y = sf.read(p)[0]; o = dict(line=LINE, voice="Kokoro bm_george, en-gb, speed 1.05", words=words, end=end, duck_db=dict(above_190hz=duck, below=low), duck_over_s=round(w1 / SR, 3))
    z = slice(s0, s1); vb = [dbs(rm(bp(V, l, h)[z])) - dbs(rm(bp(bed.mean(1), l, h)[z])) for l, h in ((300, 3400), (1000, 4000))]
    print(f"{k}: {N / SR:.2f} s, {M.integrated_loudness(y):.2f} LUFS, true peak {dbs(np.abs(signal.resample_poly(y, 4, 1, axis=0)).max()):.2f} dBTP, clipped {int((np.abs(y) >= 1).sum())}; voice over music {vb[0]:+.1f} dB (300-3400), {vb[1]:+.1f} dB (1-4 k); safety gain {dbs(g.min()):.2f} dB, over 1.5 dB for {1000 * np.mean(g < lin(-1.5)) * N / SR:.0f} ms; voice {M.integrated_loudness(V[:int(4.3 * SR)]):.1f} LUFS; voice ends {end:.2f}, music alone from {w1 / SR:.2f} s, identical after 4.7 s: {bool(np.abs((y - m)[e:]).max() < 2e-7)}"); return o


if __name__ == "__main__":
    a = sys.argv[1:]; mus = a[a.index("--music") + 1] if "--music" in a else f"{H}/../music_only"; out = a[a.index("--out") + 1] if "--out" in a else f"{H}/.."
    json.dump({k: demo(k, mus, out) for k in a if k in ("a", "b", "c")}, open(f"{out}/NARRATION_TIMES.json", "w"), indent=1)
