"""python3 check.py v1 v2 v3: what a listener would trip over. (1) written notes that rub: a semitone or minor ninth held together, a major seventh against the bass; (2) the tune against the rest of the band, note by note,
350 Hz - 5 kHz (a phone); (3) the loop seam and clicks; (4) the longest hole between two hits. Needs render.py --stems --tmp first."""
import sys, os, json, importlib, warnings; warnings.filterwarnings("ignore")
from multiprocessing import Pool
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
TMP = os.environ.get("SCURVY_TMP", "/tmp/scurvy"); SR = 48000; NM = "C C# D D# E F F# G G# A A# B".split(); nm = lambda m: NM[int(m) % 12] + str(int(m) // 12 - 1)
bp = lambda x, a, b: sosfiltfilt(butter(4, [a, b], "band", fs=SR, output="sos"), x)


def go(v):
    F = importlib.import_module("song_" + v); c = json.load(open(f"{TMP}/cues/{F.NAME}_BEATS.json")); o = [f"== {F.NAME}"]; six = 15 / F.BPM; drop = c["drop"]; at = lambda t: "bar %d.%g" % ((t - drop) // (16 * six) + 1, round(((t - drop) / six) % 16, 1))
    L = [(k, q["t"], q["t"] + q["dur"], q["midi"]) for k, z in c["notes"].items() if k not in ("kick", "snare", "tooth") for q in z]; hit = {}
    for b, P in F.PLAN.items():
        for i, (st, ch) in enumerate(P):
            t0 = drop + (b * 16 + st) * six; t1 = drop + (b * 16 + (P[i + 1][0] if i + 1 < len(P) else 16)) * six; L += [("chord " + ch, t0, t1, __import__("scurvy").nn(n) + getattr(F, "UPK", {}).get(b, 0) + getattr(F, "K", 0)) for n in F.CH[ch].split()]
    for i, a in enumerate(L):
        for b in L[i + 1:]:
            if a[0] == b[0]: continue
            w = min(a[2], b[2]) - max(a[1], b[1]); iv = abs(a[3] - b[3]); low = "bass" in (a[0], b[0])
            if w > six * 1.3 and (iv in (1, 13) or (low and iv % 12 in (1, 11) and iv < 40)): x, y = sorted((a, b), key=lambda q: q[1]); hit.setdefault(f"{x[0]} {nm(x[3])} x {y[0]} {nm(y[3])}", []).append(at(y[1]) + " (%.1f)" % (w / six))
    o.append(f"  rubs: {len(hit)}"); o += [f"     {k}: {', '.join(z[:5])}{' ...' if len(z) > 5 else ''}" for k, z in sorted(hit.items())]
    d = f"{TMP}/stems/{F.NAME}"; st = {f[:-4]: sf.read(f"{d}/{f}")[0].mean(1) for f in os.listdir(d)}; full = sum(st.values()); lead = sum(st[k] for k in F.LEADS if k in st); a, b = bp(lead, 350, 5000), bp(full - lead, 350, 5000); r = []
    for k in ("lead", "lead2", "call", "follower"):
        for q in c["notes"].get(k, []): i, j = int(q["t"] * SR), int((q["t"] + min(q["dur"], .25)) * SR); r.append((10 * np.log10((np.mean(a[i:j] ** 2) + 1e-12) / (np.mean(b[i:j] ** 2) + 1e-12)), q["t"], q["midi"], k))
    bars = {}
    for x in r: bars.setdefault(int((x[1] - drop) // (16 * six)) + 1, []).append(x[0])
    o.append("  tune against the band, dB, per bar: " + " ".join(f"{k}:{np.median(z):+.0f}" for k, z in sorted(bars.items()))); o.append("     quietest notes: " + ", ".join(f"{nm(m)} {at(t)} {x:+.0f}" for x, t, m, k in sorted(r)[:6]))
    y, _ = sf.read(f"{TMP}/{F.NAME}.wav"); z = np.concatenate([y[-4800:], y[:4800]]); g = np.abs(np.diff(z, axis=0)).max(1); o.append("  seam: step %.4f; largest step within 0.1 s of it %.4f" % (g[4799], g.max()))
    e = np.sqrt(np.convolve(y.mean(1) ** 2, np.ones(960) / 960, "same"))[::480]; e = 20 * np.log10(e / np.median(e) + 1e-9); lo = [i * .01 for i in np.where(e < -16)[0]]; o.append("  moments more than 16 dB under the median: " + (", ".join("%.2f s" % t for t in lo[:10]) or "none")); return "\n".join(o)


if __name__ == "__main__":
    with Pool(3) as P: [print(l, flush=True) for l in P.imap(go, sys.argv[1:])]
