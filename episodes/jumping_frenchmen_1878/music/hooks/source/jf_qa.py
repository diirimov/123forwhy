"""python3 jf_qa.py [DIR] [1 2 3]: every preview against the reference masters (REF_DIR: KURU_V3.wav, TETANUS.wav, ...), same meters.
Prints groove, bands, per-bar loudness, phone proxy, mono, grit, harshness, first sound, clicks, lead/bass pitch against the score."""
import sys, os, json, glob, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt
import groove_meter as G, grit_check as GR
from jl_inst import f0_near
from multiprocessing import Pool
a = sys.argv[1:]; ks = [x for x in a if x in "123"] or list("123"); d = next((x for x in a if x not in ("1", "2", "3")), ".."); REF = os.environ.get("REF_DIR", "")
M = lambda y: pyln.Meter(48000).integrated_loudness(y)
bp = lambda y, lo, hi: sosfilt(butter(4, [lo, hi], "band", fs=48000, output="sos"), y, axis=0)


def extra(y):
    m = y.mean(1); L = M(y); g = GR.windows(m, 48000); f = np.fft.rfft(m); S = np.abs(f) ** 2; h = np.fft.rfftfreq(len(m), 1 / 48000); e = lambda lo, hi: 10 * np.log10(S[(h > lo) & (h < hi)].sum() / S.sum())
    # onset strength per second in 200 Hz - 8 kHz (how busy/physical), and pulse clarity at the beat
    return dict(phone=round(float(M(bp(y, 350, 9000)) - L), 1), mono=round(float(M(np.repeat(m[:, None], 2, 1)) - L), 2), grit=round(float(np.median(g)), 1), grit_worst=round(float(g.max()), 1), harsh_3_8k=round(float(e(3000, 8000)), 1), corr=round(float(np.corrcoef(y.T)[0, 1]), 2))


def ref(z):
    n, bpm, st, sw = z; m = G.measure(f"{REF}/{n}.wav", bpm, st, 8, sw); y, _ = sf.read(f"{REF}/{n}.wav"); i = int(st * 48000); return n + " @%.0fs" % st, m, extra(y[i:i + 15 * 48000])


def trip(p, bpm, nb=8):
    """the groove meter's low-end gaps on a triplet grid (V3)"""
    y, sr = sf.read(p); m = y.mean(1); u = 60 / bpm / 3; o = {}
    for nm, lo, hi in (("off_gap", 40, 250), ("bass_gap", 80, 250)):
        z = G.band(m, lo, hi, sr); e = np.zeros(12)
        for k in range(nb * 12 - 3): i = int(k * u * sr); e[k % 12] += np.mean(z[i:i + int(u * .9 * sr)] ** 2)
        e = 10 * np.log10(e + 1e-12); a = lambda ix: 10 * np.log10(np.mean([10 ** (e[i] / 10) for i in ix])); o[nm] = round(a([1, 2, 4, 5, 7, 8, 10, 11]) - a([0, 3, 6, 9]), 1)
        if nm == "bass_gap": o["bass_8off"] = round(a([2, 5, 8, 11]) - a([0, 3, 6, 9]), 1)
    return o


def line(n, m, x): print("%-34s LUFS %.1f crest %.1f off_gap %.1f bass_gap %.1f b8off %.1f bloom %.0f side %.1f |" % (n[:34], m["lufs"], m["crest"], m["off_gap"], m["bass_gap"], m["bass_8off"], m["kick_bloom_ms"], m["side_mid"]), " ".join("%.0f" % v for v in m["bands"].values()), "|", x)


def one(k):
    out = []; p = glob.glob(f"{d}/JUMPING_FRENCHMEN_V{k}_*.wav")[0]; n = os.path.basename(p)[:-4]; c = json.load(open(f"{d}/cues/{n}_BEATS.json")); y, sr = sf.read(p); m = y.mean(1); bar = 240 / c["bpm"]
    g = G.measure(p, c["bpm"], 0, 8, c["swing_16th"] if c["grid"][:2] == "16" else .5)
    if c["grid"][:2] == "12": g.update(trip(p, c["bpm"]))
    g["sub16"] = [float(v) for v in g["sub16"]]; st = {os.path.basename(f)[:-5]: sf.read(f)[0] for f in glob.glob(f"{d}/stems/{n}/*.flac")}; o = [f"   frames {len(y)} ({len(y)/sr:.3f} s) {sr} Hz; first |x|>.05 at {1000*np.argmax(np.abs(m)>.05)/sr:.1f} ms; last 10 ms rms {np.sqrt((m[-480:]**2).mean()):.5f}; final hit {c['final_hit_s']} s; peak {20*np.log10(np.abs(y).max()):.2f} dBFS; master {c['master']}"]
    o.append("   per bar LUFS " + str([float(round(M(y[int(b * bar * sr):int((b + 1) * bar * sr)]), 1)) for b in range(8)]) + "  phone " + str([float(round(M(bp(y[int(b * bar * sr):int((b + 1) * bar * sr)], 350, 9000)), 1)) for b in range(8)]))
    o.append("   sub16 " + str(g["sub16"])); k0 = M(st["kick"]) if "kick" in st else 0; o.append("   stems LU re kick " + str(dict(sorted(((a, round(float(M(v) - k0), 1)) for a, v in st.items() if np.isfinite(M(v))), key=lambda z: -z[1]))))
    for lay, tr in c.get("qa_tracks", dict(lead=["fiddle"] if "fiddle" in st else ["vls", "solo"], bass=["bass"], **({"copy": ["acc"]} if "acc" in st else {}))).items():
        ns = c["notes"].get(lay, []); x = sum(st[t].mean(1) for t in tr if t in st); er = []
        for z in ns:
            i = int(z["t"] * sr); q = x[i + int(.02 * sr): i + int(max(.085, min(z["dur"], .35)) * sr)]; q = np.pad(q, (0, max(0, 12000 - len(q)))); er.append(100 * (f0_near(q, z["midi"], 0, .25)[0] - z["midi"]))
        if er: o.append("   %s pitch: median %.0f c, |>35c| %d of %d: %s" % (lay, np.median(er), sum(abs(e) > 35 for e in er), len(er), [(z["t"], z["midi"], int(e)) for z, e in zip(ns, er) if abs(e) > 35][:7]))
    dd = np.abs(np.diff(sosfiltfilt(butter(4, 9000, "high", fs=sr, output="sos"), m))); i = np.argsort(dd)[::-1][:1]; o.append("   sharpest HF step %.3f at %.3f s" % (dd[i[0]], i[0] / sr)); return n, g, extra(y), o


if __name__ == "__main__":
    with Pool(4) as P:
        R = P.map_async(ref, [("KURU_V3", 140, 6.857, .5), ("KURU_V3", 140, 48., .5), ("TETANUS", 136, 3.529, .5), ("TETANUS", 136, 38.82, .5)] if REF else []); O = P.map_async(one, ks)
        for r in R.get(): line(*r)
        for n, g, x, o in O.get(): line(n, g, x); print("\n".join(o))
