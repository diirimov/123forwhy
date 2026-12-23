"""QA for one hook: python3 av_qa.py K STEMS_DIR [--full]. Reference targets are the KURU V2 and TETANUS masters."""
import os, sys, json, glob
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal
from groove import measure
from qa import true_peak, phone, clicks
import grit_check

OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
LEAD = {"1": ["marimba", "flute", "bass", "bassoon"], "2": ["clarinet", "bass", "pluck"], "3": ["xylo", "synth", "bass", "bassoon"]}
HOOK = {"1": ["marimba", "flute", "kalimba"], "2": ["pluck", "pizzlead", "glock"], "3": ["xylo", "synth", "violins", "cellos"]}
db = lambda v: 20 * np.log10(np.maximum(v, 1e-9))


def bandrms(y, lo, hi, sr=48000):
    return np.sqrt(np.mean(signal.sosfiltfilt(signal.butter(4, [lo, hi], "band", fs=sr, output="sos"), y) ** 2))


def main(k, stems):
    path = glob.glob(os.path.join(OUT, f"VOICES_MUSIC_V{k}_*.wav"))[0]
    nm = os.path.basename(path)[:-4]
    meta = json.load(open(os.path.join(OUT, "cues", nm + "_BEATS.json")))
    x, sr = sf.read(path, always_2d=True)
    M = pyln.Meter(sr)
    mono = x.mean(1)
    L = M.integrated_loudness(x)
    inf = sf.info(path)
    p = int(meta["payoff_s"] * sr)
    r = dict(name=nm, fmt=f"{inf.samplerate}/{inf.subtype}/{inf.channels}ch", seconds=len(x) / sr, lufs=round(L, 2), tp=round(true_peak(x, sr), 2),
             clipped=int((np.abs(x) >= .9999).sum()), first_ms=round(float(np.argmax(np.abs(x).max(1) > .01)) / 48, 2),
             lufs_pocket=round(M.integrated_loudness(x[:p]), 2), lufs_payoff=round(M.integrated_loudness(x[p:2 * p]), 2),
             lufs_peak=round(M.integrated_loudness(x[int(3 * p):int(3.8 * p)]), 2),
             mono_lu=round(M.integrated_loudness(np.stack([mono] * 2, 1)) - L, 2), phone_drop=round(M.integrated_loudness(phone(x, sr)) - L, 2),
             clicks=clicks(x, sr), master=meta["master"])
    g = grit_check.windows(mono, sr)
    r["grit"] = [round(float(np.median(g)), 1), round(float(g.max()), 1)]
    m = measure(path, meta["bpm"], meta["payoff_s"], 4, meta["swing_16th"])
    r["groove"] = {q: m[q] for q in ("crest", "off_gap", "bass_gap", "kick_bloom_ms", "side_mid", "side_mid_lo", "bands", "sub16", "hi16")}
    S = {os.path.basename(f)[:-4]: sf.read(f)[0] for f in glob.glob(os.path.join(stems, nm, "*.wav"))}
    pm = S.pop("premaster").mean(1)
    hot = np.abs(pm) >= np.percentile(np.abs(pm), 99.5)
    rows = []
    for n, y in S.items():
        y = y.mean(1)
        rows.append((n, round(db(np.sqrt(np.mean(y ** 2))) - db(np.sqrt(np.mean(pm ** 2))), 1), round(db(np.abs(y).max()) - db(np.abs(pm).max()), 1),
                     round(100 * float(np.mean(y[hot] * np.sign(pm[hot])) / np.mean(np.abs(pm[hot]))), 1)))
    r["stems_rms_peak_hot%"] = sorted(rows, key=lambda z: -z[3])
    hk = sum(S[n] for n in HOOK[k] if n in S).mean(1)
    rest = pm - hk
    r["hook_vs_rest_db"] = {f"{lo}-{hi}": round(db(bandrms(hk, lo, hi)) - db(bandrms(rest, lo, hi)), 1) for lo, hi in ((400, 1200), (1200, 3500), (3500, 8000))}
    r["voice_band_pocket_vs_payoff_db"] = round(db(bandrms(mono[:p], 700, 4000)) - db(bandrms(mono[p:2 * p], 700, 4000)), 1)
    pit = {}
    for n in LEAD[k]:
        y, cs = S[n].mean(1), []
        for e in meta["notes"].get(n, []):
            a = int((e["t"] + .03) * sr)
            seg = y[a:a + int(max(.06, min(.14, e["dur"])) * sr)]
            if len(seg) < 2000 or np.abs(seg).max() < 1e-4:
                continue
            sp = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), 1 << 17))
            fr = np.fft.rfftfreq(1 << 17, 1 / sr)
            f0 = 440 * 2 ** ((e["midi"] - 69) / 12)
            w = (fr > f0 * 2 ** (-80 / 1200)) & (fr < f0 * 2 ** (80 / 1200))
            cs.append(1200 * np.log2(fr[np.argmax(sp * w)] / f0))
        pit[n] = [round(float(np.median(cs)), 1), round(float(np.percentile(np.abs(cs), 90)), 1), len(cs)] if cs else None
    r["pitch_cents_median_p90_n"] = pit
    return r


if __name__ == "__main__":
    print(json.dumps(main(sys.argv[1], sys.argv[2])).replace('], [', '],\n   [').replace('", "', '",\n "').replace(', "', ',\n "'))
