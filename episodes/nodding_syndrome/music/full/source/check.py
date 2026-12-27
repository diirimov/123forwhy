"""python3 check.py DIR [v1 v2 v3] : the numbers of the drafts written by render.py --tmp DIR (needs the .npz files)"""
import sys, json, glob, os, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, subprocess, tempfile
from concurrent.futures import ProcessPoolExecutor
from desk import *
q = lambda z: 10 * np.log10(np.mean(z ** 2) + 1e-12); B_ = lambda x, a, b: bw(x, "band", [a, b], 4, True)
REF = "(Kuru -17 0 -4 -13 -13 -11 -16 -20 -25; Tetanus -23 0 -8 -13 -7 -8 -11 -17 -25)"
def one(a):
    D, x = a; J = json.load(open(glob.glob(f"{D}/cues/NODDING_{x.upper()}_*.json")[0])); n = J["name"]; y, _ = sf.read(f"{D}/{n}.wav"); mu, _ = sf.read(f"{D}/music_only/{n}_MUSIC.wav"); d = J["drop_s"]; b = J["beat_s"]; Z = np.load(f"{D}/{x}.npz"); g = float(Z["gain"]); s = slice(int(d * SR), int((d + 16 * b) * SR)); mo = mu[s].mean(1); o = []; L = M.integrated_loudness
    TP = 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()); o.append(f"== {n} drop {d} | {len(y)} frames | true peak {TP:.2f} | drop {L(mu[s]):.1f} LUFS crest {20*np.log10(np.abs(mo).max())-q(mo):.1f} | L-R {q(mu[s][:,0])-q(mu[s][:,1]):+.1f} dB, side/mid {q((mu[s][:,0]-mu[s][:,1])/2)-q(mo):.1f}")
    v = np.array([q(B_(mo, f / 2 ** .5, min(f * 2 ** .5, 23000))) for f in (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000)]); o.append("   octaves 31..8k: " + " ".join("%.0f" % w for w in v - v.max()) + "  " + REF)
    T = lambda k: (k // 2 * 2 + (0 if k % 2 == 0 else J["swing"] * 2)) * b / 4
    for nm, lo in (("30-150", B_(mo, 30, 150)), ("80-250", B_(mo, 80, 250))):
        e = np.zeros(16)
        for k in range(64): i = int(T(k) * SR); e[k % 16] += np.mean(lo[i:i + int(.85 * b / 4 * SR)] ** 2)
        e = 10 * np.log10(e); o.append(f"   {nm} Hz per 16th: " + " ".join("%.0f" % w for w in e - e.max()))
    lead = Z["b_lead"][s].mean(1); rest = sum(Z[k][s] for k in Z if k.startswith("b_") and k != "b_lead").mean(1); o.append("   tune over the band, 350-4500 Hz: %+.1f dB" % (q(B_(lead, 350, 4500)) - q(B_(rest, 350, 4500))))
    o.append("   buses in the drop: " + " ".join("%s:%.0f" % (k[2:], L(Z[k][s]) + 20 * np.log10(g)) for k in Z if k.startswith("b_") and np.isfinite(L(Z[k][s]))))
    i = slice(int(.15 * SR), int((d - .05) * SR)); V, mm = Z["V"][i].mean(1), Z["mus"][i].mean(1); w = int(.05 * SR); fr = lambda z, a, c: np.array([q(p) for p in B_(z, a, c)[: len(z) // w * w].reshape(-1, w)]); on = fr(V, 300, 4000); m = on > on.max() - 22; df = (on - fr(mm, 300, 4000))[m]; o.append("   narrator over music 300-4000 Hz: median %+.1f, weakest tenth %+.1f dB; music %.1f LUFS, first second %.1f, narrator %.1f" % (np.median(df), np.percentile(df, 10), L(Z["mus"][i]), L(mu[:SR]), L(Z["V"][i])))
    ph = lambda z: (lambda c: np.stack([c, c], 1))(lp(hp(z.mean(1), 250, 4), 9000)); k = int(d * SR); t = tempfile.mkdtemp(); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/{n}.wav", "-c:a", "aac", "-b:a", "128k", t + "/a.m4a"], check=True); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", t + "/a.m4a", "-c:a", "pcm_f32le", t + "/a.wav"], check=True)
    mono = np.stack([mu.mean(1)] * 2, 1); o.append("   music before/after the drop: full %.1f / %.1f, phone speaker %.1f / %.1f | mono loses %.1f dB | peak after AAC %.2f dBFS" % (L(mu[:k]), L(mu[k:]), L(ph(mu[:k])), L(ph(mu[k:])), L(mu[k:]) - L(mono[k:]), 20 * np.log10(np.abs(sf.read(t + "/a.wav")[0]).max())))
    o.append("   music loudness every .4 s: " + " ".join("%.0f" % L(mu[int(t * SR):int((t + .4) * SR)]) for t in np.arange(0, 14.6, .4))); o.append("   last 100 ms %+.1f dB against the four bars before" % (q(mu[-4800:]) - q(mu[-int(16 * b * SR):]))); return "\n".join(o)
if __name__ == "__main__":
    X = [a for a in sys.argv[2:]] or ["v4", "v5", "v6"]
    with ProcessPoolExecutor(3) as p: print("\n".join(p.map(one, [(sys.argv[1], x) for x in X])))
