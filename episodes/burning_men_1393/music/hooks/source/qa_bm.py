"""QA for the three hooks: python3 qa_bm.py STEMS_DIR [1 2 3]. Prints groove, spectrum, stem balance, hook clarity,
phone view, pitch accuracy, loudness per bar, onset at 0 s, clicks and true peak."""
import sys, os, json, glob
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from multiprocessing import Pool
from groove import measure
SR = 48000; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
db = lambda x: 20 * np.log10(np.maximum(x, 1e-9)); rms = lambda x: np.sqrt(np.mean(x ** 2) + 1e-18)
def band(x, a, b): return signal.sosfiltfilt(signal.butter(4, [a, b], "band", fs=SR, output="sos"), x, axis=0)
LEADS = {"1": [("lead", "lead"), ("under", "under")], "2": [("lead", "lead"), ("burn", "burn")], "3": [("lead", "lead"), ("echo", "echo")]}


def f0(y, m):                                             # harmonic-sum pitch near the written note, in cents off
    Y = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 17)); f = np.fft.rfftfreq(1 << 17, 1 / SR); c = np.arange(-1.6, 1.6, .02)
    return 100 * c[np.argmax([sum(np.interp(k * 440 * 2 ** ((m + x - 69) / 12), f, Y) / k ** .5 for k in range(1, 6)) for x in c])]


def run(a):
    k, D = a; fn = sorted(glob.glob(f"{OUT}/BURNING_MEN_V{k}_*.wav"))[0]; J = json.load(open(f"{OUT}/cues/{os.path.basename(fn)[:-4]}_BEATS.json")); o = []
    y, sr = sf.read(fn); M = pyln.Meter(SR); bar = J["bar_s"]; g = measure(fn, J["bpm"], 0, 7, J["swing_16th"])
    tp = db(np.max(np.abs(signal.resample_poly(y, 4, 1, axis=0))))
    o.append(f"\n=== {J['title']}  {len(y)/sr:.3f}s {sr}Hz  LUFS {M.integrated_loudness(y):.2f}  TP {tp:.2f}  first 50ms peak {db(np.abs(y[:2400]).max()):.1f} dB")
    o.append(f"groove: bloom {g['kick_bloom_ms']} off_gap {g['off_gap']} bass_gap {g['bass_gap']} crest {g['crest']} S/M {g['side_mid']} / lo {g['side_mid_lo']}")
    o.append("bands  " + " ".join(f"{b}:{float(v):.0f}" for b, v in g["bands"].items()))
    o.append("LUFS/bar " + " ".join(f"{M.integrated_loudness(y[int(b*bar*SR):int((b+1)*bar*SR)]):.1f}" for b in range(8)))
    ph = signal.sosfiltfilt(signal.butter(3, 280, "high", fs=SR, output="sos"), y, axis=0); o.append(f"phone (>280 Hz) LUFS {M.integrated_loudness(ph):.1f}")
    st = {os.path.basename(p)[:-4]: sf.read(p)[0] for p in glob.glob(f"{D}/v{k}/*.wav")}; pm = st.pop("premaster"); tot = M.integrated_loudness(pm)
    o.append("stems LU re mix: " + " ".join(f"{n}:{M.integrated_loudness(x)-tot:.1f}" for n, x in sorted(st.items(), key=lambda z: -M.integrated_loudness(z[1]))))
    # kick / bass presence on a phone: their >200 Hz energy at hits vs everything else
    st["bass"] = st["bass"] + st["bassmid"]
    for n in ("kick", "bass"): o.append(f"  {n} 200-1200 Hz share {db(rms(band(st[n],200,1200)))-db(rms(band(pm-st[n],200,1200))):.1f} dB")
    for stem, layer in LEADS[k]:
        x = st[stem].mean(1); rest = (pm - st[stem]).mean(1); xb, rb = band(x, 500, 5000), band(rest, 500, 5000); cl, ct, bad = [], [], []
        for q in J["notes"].get(layer, []):
            i, j = int((q["t"] + .004) * SR), int((q["t"] + min(q["dur"], .16)) * SR); cl.append(db(rms(xb[i:j])) - db(rms(rb[i:j])))
            i2 = int((q["t"] + min(.05, q["dur"] * .4)) * SR) if stem != "flute" else int((q["t"] + min(.09, q["dur"] * .4)) * SR); j2 = int((q["t"] + min(q["dur"], .30)) * SR)
            if j2 - i2 > 2000:
                c = f0(x[i2:j2], q["midi"]); ct.append(c)
                if abs(c) > 35: bad.append((round(q["t"], 2), q["midi"], round(float(c))))
        o.append(f"  {stem}: vs everything else 0.5-5 kHz median {np.median(cl):.1f} dB, p10 {np.percentile(cl,10):.1f}; pitch |median| {np.median(np.abs(ct)):.0f} c, off>35c: {bad[:12]}")
    mo = np.repeat(y.mean(1)[:, None], 2, 1); o.append(f"mono fold-down: LUFS change {M.integrated_loudness(mo)-M.integrated_loudness(y):+.1f}; phone LUFS mono {M.integrated_loudness(np.repeat(ph.mean(1)[:,None],2,1)):.1f}")
    lv = [M.integrated_loudness(np.pad(st[LEADS[k][0][0]][int(q["t"]*SR):int((q["t"]+max(q["dur"],.1))*SR)], ((0, SR), (0, 0)))) for q in J["notes"]["lead"][:-1]]; lv = [v for v in lv if np.isfinite(v)]; o.append(f"  lead note-to-note level: sd {np.std(lv):.1f} dB, range {max(lv)-min(lv):.1f}") if lv else None
    d = np.abs(np.diff(y.mean(1), 2)); o.append(f"clicks: max 2nd diff {d.max():.3f} at {d.argmax()/SR:.3f}s; clipped {int((np.abs(y)>=.999).sum())}; end sample {np.abs(y[-1]).max():.5f}")
    return "\n".join(o)


if __name__ == "__main__":
    ks = sys.argv[2:] or list("123")
    with Pool(3) as p: print("\n".join(p.map(run, [(k, sys.argv[1]) for k in ks])))
