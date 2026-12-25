"""python3 look2.py v1 v2 v3 : numbers of a finished preview against the old openings (Tetanus, Kuru, Dancing Plague; see REF). Needs render.py --stems --tmp first"""
import sys, os, json, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, resample_poly
TMP = os.environ.get("SCROF_TMP", "/tmp/scrofula"); SR = 48000; M = pyln.Meter(SR); L = lambda y: M.integrated_loudness(y if len(y) > .42 * SR else np.concatenate([y] * 3)); q = lambda z: 10 * np.log10(np.mean(z ** 2) + 1e-12)
def B(m, lo=None, hi=None): return sosfiltfilt(butter(4, [lo, hi] if lo and hi else lo or hi, "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), m, axis=0)
def f0(y): return y


def go(x):
    m = importlib.import_module("song_" + x); n = m.NAME; z, _ = sf.read(f"{TMP}/{n}_NARRATED.wav"); y, _ = sf.read(f"{TMP}/music_only/{n}_CONTINUOUS.wav"); b = 60 / m.BPM; d = m.UP * b; c = json.load(open(f"{TMP}/cues/{n}_BEATS.json")); st = {f[:-4]: sf.read(f"{TMP}/stems/{n}/{f}", dtype="float32")[0] for f in sorted(os.listdir(f"{TMP}/stems/{n}"))}; mix = sum(st.values()); S_ = lambda a, e: slice(int(a * SR), int(e * SR)); mo = y.mean(1); low = B(mo, 30, 110)
    print(f"== {n}: drop {d:.3f} s | whole preview {L(z):.1f} LUFS, TP {20*np.log10(np.abs(resample_poly(z,4,1,axis=0)).max()):.2f} | voice+music {L(z[S_(.1, d-b)]):.1f}, music alone under it {L(y[S_(.1, d-b)]):.1f}, breath {L(y[S_(d-b, d-.02)]):.1f}, first two drop beats {L(y[S_(d, d+2*b)]):.1f}, drop bars 1-4 {L(y[S_(d, d+16*b)]):.1f} (crest {20*np.log10(np.abs(mo[S_(d, d+16*b)]).max())-q(mo[S_(d, d+16*b)]):.1f})")
    print(f"   sub under voice {q(low[S_(.1, d-b)]):.0f}, in the breath {q(low[S_(d-b, d-.02)]):.0f}, in the drop {q(low[S_(d, d+8*b)]):.0f} dB  (Tetanus -72 / -55 / -17)")
    print("   buses in the drop (LUFS):", " ".join("%s:%.0f" % (k, L(v[S_(d, 15)])) for k, v in sorted(st.items(), key=lambda w: -L(w[1][S_(d, 15)])) if np.isfinite(L(v[S_(d, 15)]))))
    for a, e, nm in m.CHECK:
        if a < 0: continue
        s = S_(d + a * 4 * b, d + e * 4 * b); ld = sum(st[k][s] for k in m.LEADS if k in st); r = mix[s] - ld; l1, r1 = B(ld, 350, 4500).mean(1), B(r, 350, 4500).mean(1); v = []
        for k in m.TUNES:
            for w in c["notes"].get(k, []):
                i, j = int(w["t"] * SR) - s.start, int((w["t"] + min(w["dur"], .4)) * SR) - s.start
                if i >= 0 and j < len(l1): v.append(q(l1[i:j]) - q(r1[i:j]))
        sg = mo[s]; o = np.array([q(B(sg, f / 2 ** .5, min(f * 2 ** .5, 23000))) for f in (63, 125, 250, 500, 1000, 2000, 4000, 8000)]); six = b / 4; e16 = np.zeros(16); lw = low[s]; T = lambda k: (k // 2 * 2 + (0 if k % 2 == 0 else m.SW * 2)) * six
        for k in range((e - a) * 16): i = int(T(k) * SR); e16[k % 16] += np.mean(lw[i:i + int(.85 * six * SR)] ** 2)
        e16 = 10 * np.log10(e16 + 1e-15); print(f"   {nm:10s} {L(y[s]):.1f} LUFS | tune over band 350-4500 Hz: {q(l1)-q(r1):+.1f}, per note {np.median(v):+.1f} (worst tenth {np.percentile(v,10):+.1f})  (Dancing Plague +6 to +10) | oct", " ".join("%.0f" % w for w in o - o.max()), "| 3-8k %.1f" % (q(B(sg, 3000, 8000)) - q(sg)), "| low 16ths", " ".join("%.0f" % w for w in e16 - e16.max()))
    print("   Tetanus drop: oct 0 -7 -14 -8 -10 -11 -18 -27, crest 12.4; Kuru 0 -4 -14 -13 -12 -17 -21 -26, crest 11.8")


for x in sys.argv[1:]: go(x)
