"""python3 full_qa.py OUT_DIR STEMS_DIR: every check on the 60 s master (see README)."""
import sys, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt
import sa2_groove as G
from jl_inst import f0_near, flt
d, S = sys.argv[1:3]; f = f"{d}/JAKE_LEG_C_FINAL.wav"; c = json.load(open(f"{d}/cues/JAKE_LEG_C_BEATS.json")); y, sr = sf.read(f); bar = 1.875; B = int(bar * sr)
M = lambda x: pyln.Meter(sr).integrated_loudness(x); H, _ = sf.read("../../hooks/JAKE_LEG_C_THE_CROOKED_STEP.wav")
pb = [round(M(y[b * B:(b + 1) * B]), 1) for b in range(32)]; print("LUFS %.2f peak %.2f" % (M(y), 20 * np.log10(np.abs(y).max())), "corr LR %.2f" % np.corrcoef(y.T)[0, 1])
for z in c["sections"]: a, b = z["bars"]; print("  %-13s %6.3f-%6.3f" % (z["name"], z["start"], z["end"]), "LUFS %.1f" % M(y[(a - 1) * B:b * B]), pb[a - 1:b])
print("phone drop %.1f LU, mono %.2f LU" % (M(sosfilt(butter(4, [350, 9000], "band", fs=sr, output="sos"), y, axis=0)) - M(y), M(np.repeat(y.mean(1)[:, None], 2, 1)) - M(y)))
for st in (0, 4, 8, 12, 16, 20, 24, 28):
    m = G.measure(f, 128, st * bar, 3, .56); print("  groove bar", st + 1, {k: m[k] for k in ("pah", "low_e", "hi_flat", "crest", "kick_bloom_ms")})
print("vs approved hook (gain-matched):")
for b in range(8):
    a, h = y[b * B:(b + 1) * B], H[b * B:(b + 1) * B]; g = (a * h).sum() / (h * h).sum(); print("  bar %d corr %.4f residual %.1f dB gain %.2f dB" % (b + 1, np.corrcoef(a.ravel(), h.ravel())[0, 1], 10 * np.log10(((a - g * h) ** 2).sum() / (a ** 2).sum()), 20 * np.log10(g)))
# loop seam: sample step and local energy across the join vs its neighbourhood
z = np.concatenate([y[-4800:], y[:4800]]).mean(1); hp = np.abs(flt(z, 6000)); print("seam step %.5f (99.9%% step in file %.5f)" % (abs(y[0].mean() - y[-1].mean()), np.quantile(np.abs(np.diff(y.mean(1))), .999)), "hf at seam %.4f max near %.4f" % (hp[4795:4806].max(), hp[2000:7600].max()))
# clicks: isolated HF spikes away from any drum / step event
ev = np.sort(np.concatenate([c["kicks"], c["claps"], [q["t"] for q in c["footsteps"]]] + [[q["t"] for q in v] for v in list(c["hits"].values()) + list(c["notes"].values())])); h = np.abs(flt(y.mean(1), 9000)); w = 48; e = h[: len(h) // w * w].reshape(-1, w).max(1); med = np.array([np.median(e[max(0, i - 40):i + 40]) for i in range(len(e))]); bad = [i * w / sr for i in np.where((e > 12 * med) & (e > .02))[0] if np.abs(ev - i * w / sr).min() > .03]; print("unexplained clicks", [round(q, 3) for q in bad][:10])
for lay, tr in (("lead", ["gtr"]), ("bass", ["bass"]), ("answer", ["banjo", "radio"])):
    x = sum(sf.read(f"{S}/{k}.wav")[0].mean(1) for k in tr); er = []
    for q in c["notes"][lay]:
        i = int(q["t"] * sr); s = x[i + 1440:i + int(max(.09, q["dur"]) * sr)]; s = np.pad(s, (0, max(0, 3000 - len(s)))); er.append(100 * (f0_near(s, q["midi"], 0, .4)[0] - q["midi"]))
    er = np.array(er); print(lay, "median %+.0f c, within 20 c %.0f%%" % (np.median(er), 100 * np.mean(abs(er) < 20)), "off>45:", [(round(q["t"], 2), q["midi"], int(r)) for q, r in zip(c["notes"][lay], er) if abs(r) > 45][:8])
N = [(q["t"], q["dur"], q["midi"], l) for l, v in c["notes"].items() for q in v]; out = []
for i, (t, u, m, l) in enumerate(N):
    for t2, u2, m2, l2 in N[i + 1:]:
        if l != l2 and min(t + u, t2 + u2) - max(t, t2) > .08 and (m - m2) % 12 in (1, 11): out.append((int(t / bar) + 1, round((t % bar) / bar * 16, 1), l, m, l2, m2))
print("semitone overlaps >80 ms (bar, step):", out)
a = sf.read(f"{S}/steps.wav")[0].mean(1); r = sf.read(f"{S}/premaster.wav")[0].mean(1) - a; bs = [(flt(a, lo, hi, 4), flt(r, lo, hi, 4)) for lo, hi in ((200, 700), (700, 2500), (2500, 8000))]; o = {}
for q in c["footsteps"]:
    i = int((q["t"] - .004) * sr); w = slice(max(i, 0), i + 1920); o.setdefault(next(k["name"] for k in c["sections"] if k["start"] <= q["t"] + .001 < k["end"]), []).append(max(10 * np.log10((p[w] ** 2).mean() / (n[w] ** 2).mean() + 1e-9) for p, n in bs))
print("steps over the rest, median dB:", {k: round(float(np.median(v)), 1) for k, v in o.items()})
def onset(x, t):   # steepest 2 ms energy rise within +-30 ms
    i = int(t * sr); q = np.pad(x, 4800)[i + 4800 - 1440:i + 4800 + 1440] ** 2; e = np.log(np.convolve(q, np.ones(96) / 96, "same") + 1e-7); g = e[96:] - e[:-96]; return (np.argmax(g) + 48 - 1440) / sr * 1000
for n, x, T in (("kick", flt(sf.read(f"{S}/kick.wav")[0].mean(1), 40), c["kicks"]), ("steps", a, [q["t"] for q in c["footsteps"]]), ("kick in the mix", flt(y.mean(1), None, 150), c["kicks"][1:])):
    v = np.array([onset(x, t) for t in T]); print("onset vs event,", n, "median %+.1f ms, within 30 ms-window p5..p95 %+.1f..%+.1f" % (np.median(v), *np.percentile(v, [5, 95])), len(v))
