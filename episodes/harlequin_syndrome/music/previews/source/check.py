"""python3 check.py DIR [v1 v2 v3] [WAV@start ...] : numbers of the drafts written by render.py --tmp DIR, each song in its own process; extra WAVs are only judged by the listener model (yardsticks)"""
import sys, json, os, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from harl import *
import ears
NM = dict(v1="HARLEQUIN_V1_DEVILS_MASQUERADE", v2="HARLEQUIN_V2_LAUGHING_HARLEQUIN", v3="HARLEQUIN_V3_FORBIDDEN_BALL")
q = lambda z: 10 * np.log10(np.mean(z ** 2) + 1e-12); B_ = lambda x, a, b: bw(x, "band", [a, b], 4, True); K_ = list(ears.TEXT)
LEADS = ("b_lead", "b_harpsi", "b_answer", "b_saw", "b_shadow", "b_pipe", "b_bow", "b_viola")
def score(x):
    x = x * db(-11 - M.integrated_loudness(x)); r = []
    for a in (0., len(x) / SR - 10.): z = resample_poly(x[int(a * SR):int((a + 10) * SR)].mean(1), 1, 3); z = np.tile((z / np.sqrt(np.mean(z ** 2)) * .12).astype(np.float32), 2)[:240000]; r.append(ears.music(z))
    e = np.mean(r, 0); s = dict(zip(K_, 100 * T_ @ e)); g = 100 * G_ @ e; o = np.argsort(-g)[:5]; return "SCORE %+.1f | dance %.0f club %.0f viral %.0f | bg %.0f game %.0f cine %.0f midi %.0f | " % (np.mean([s["dance!"], s["club"], s["viral"]]) - np.mean([s["bg"], s["game"], s["cine"], s["midi"]]), *s.values()) + ", ".join("%s %.0f" % (list(ears.GENRE)[i], g[i]) for i in o)
def one(D, x):
    o = []; J = json.load(open(f"{D}/cues/{NM[x]}_BEATS.json")); y, _ = sf.read(f"{D}/{NM[x]}.wav"); mu, _ = sf.read(f"{D}/instrumental/{NM[x]}_INSTRUMENTAL.wav"); b = J["beat_s"]; Z = np.load(f"{D}/{x}.npz"); Z = {k: Z[k] for k in Z}; g = float(Z["gain"]); i0 = int(J["drop_s"] * SR); s = slice(i0, i0 + int(24 * b * SR)); mo = mu[s].mean(1)
    o.append(f"==== {x}: true peak {20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()):.2f}, crest {20 * np.log10(np.abs(mo).max()) - q(mo):.1f}, side/mid {q((mu[s][:, 0] - mu[s][:, 1]) / 2) - q(mo):.1f}, mono loses {M.integrated_loudness(mu[s]) - M.integrated_loudness(np.stack([mo, mo], 1)):.1f} dB")
    oc = np.array([q(B_(mo, f / 2 ** .5, min(f * 2 ** .5, 23000))) for f in (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000)]); o.append("  octaves 31..8k: " + " ".join("%.0f" % w for w in oc - oc.max()) + "   (Kuru -17 0 -4 -13 -13 -11 -16 -20 -25; Tetanus -22 0 -8 -14 -7 -7 -10 -17 -24)")
    for n, (l, h) in dict(low=(30, 130), mid=(300, 3000), high=(5000, 14000)).items():
        z = B_(mo, l, h); e = np.zeros(16)
        for k in range(96): t = ((k // 2 * 2) + (2 * J["swing"] if k % 2 else 0)) * b / 4; j = int(t * SR); e[k % 16] += np.mean(z[j:j + int(.8 * b / 4 * SR)] ** 2)
        e = 10 * np.log10(e); o.append("  %-4s per 16th: " % n + " ".join("%3.0f" % w for w in e - e.max()))
    TU = [k for k in LEADS if k in Z]; lead = sum(Z[k][s] for k in TU).mean(1); rest = sum(Z[k][s] for k in Z if k.startswith("b_") and k not in TU).mean(1); o.append("  tune over the band 350-4500 Hz: %+.1f dB" % (q(B_(lead, 350, 4500)) - q(B_(rest, 350, 4500))))
    kk, bb = B_(Z["b_kick"][s].mean(1), 30, 130), B_(Z["b_bass"][s].mean(1), 30, 130); ek, eb = np.abs(kk) / np.abs(kk).max(), np.abs(bb) / np.abs(bb).max(); w = int(.01 * SR); f = lambda z: z[: len(z) // w * w].reshape(-1, w).max(1); a, c = f(ek), f(eb); o.append("  kick and bass sound together (both within 12 dB of their peak): %.0f %% of the time; bass %.1f dB under kick in 30-130 Hz" % (100 * np.mean((a > .25) & (c > .25)), q(kk) - q(bb)))
    fz = [k for k in Z if k.startswith("b_") and np.isfinite(M.integrated_loudness(Z[k][s]))]; o.append("  buses: " + " ".join("%s:%.0f" % (k[2:], M.integrated_loudness(Z[k][s]) + 20 * np.log10(g)) for k in fz))
    i = slice(int(.12 * SR), int(2.85 * SR)); V, mm = Z["V"][i].mean(1), Z["mus"][i].mean(1); w = int(.05 * SR); fr = lambda z, a, c: np.array([q(p) for p in B_(z, a, c)[: len(z) // w * w].reshape(-1, w)]); on = fr(V, 300, 4000); m = on > on.max() - 22; dd = (on - fr(mm, 300, 4000))[m]; o.append("  narrator over music 300-4000 Hz: median %+.1f, weakest tenth %+.1f dB" % (np.median(dd), np.percentile(dd, 10)))
    o.append("  music loudness every .5 s: " + " ".join("%.0f" % M.integrated_loudness(mu[int(t * SR):int((t + .5) * SR)]) for t in np.arange(0, 14.6, .5))); return "\n".join(o), mu[s]
if __name__ == "__main__":
    D = sys.argv[1]; V = [a for a in sys.argv[2:] if a in NM] or list(NM); W = [a for a in sys.argv[2:] if a not in NM]
    with ThreadPoolExecutor(4) as p: R = list(p.map(lambda x: one(D, x), V))
    T_ = ears.text(list(ears.TEXT.values())); G_ = ears.text(list(ears.GENRE.values()))
    for t, x in R: print(t); print("  ears:", score(x))
    for a in W: f, t = a.split("@"); x, _ = sf.read(f, start=int(float(t) * SR), frames=int(10.7 * SR)); print("%-44s" % os.path.basename(f), score(x))
