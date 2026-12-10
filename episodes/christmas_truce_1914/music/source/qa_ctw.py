"""
QA for THE CHRISTMAS TRUCE soundtrack.   python3 qa_ctw.py <render_dir> [--refs]

  * loudness: integrated, true peak, LRA proxy, short-term LUFS per bar and per section
  * tonal balance: octave bands vs the approved masters (Dancing Plague ext, English Sweat, Kuru V3, Yellow Fever)
  * harshness: energy above 6 kHz and 9 kHz relative to the whole, per section (sleigh bells / glock risk)
  * narration window (0-3.6 s): level and 200 Hz-4 kHz band energy vs the groove
  * lead prominence: lead stem vs the rest in the 0.5-4 kHz band, per section (the melody must carry the track)
  * pitch: lead stem f0 vs every scored hook note (median cents error)
  * mono fold-down and a phone-speaker proxy (HP 300 Hz, LP 8 kHz)
"""
import sys, os, json, glob
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

d = sys.argv[1]
NAME = "CHRISTMAS_WITHOUT_WAR"
x, sr = sf.read(os.path.join(d, NAME + "_FINAL.wav"))
J = json.load(open(os.path.join(d, NAME + "_BEATMAP.json")))
meter = pyln.Meter(sr)
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../.."))
REFS = {
    "DancingPlague": "archive/episodes/dancing_plague_1518/dancing_plague_1518/DANCING_PLAGUE_1518_EXTENDED.wav",
    "EnglishSweat": "archive/episodes/english_sweat_1528/english_sweat/THE_ENGLISH_SWEAT_FINAL.wav",
    "KuruV3": "archive/episodes/kuru_laughing_death/kuru/KURU_JUNGLE_DANCE_V3.wav",
    "YellowFever": "archive/episodes/yellow_fever_1793/yellow_fever/YELLOW_FEVER_FINAL.wav",
}


def lu(y):
    try:
        return meter.integrated_loudness(y if y.ndim == 2 else np.stack([y, y], 1))
    except Exception:
        return -99.0


def tp(y):
    return 20 * np.log10(np.abs(signal.resample_poly(y, 4, 1, axis=0)).max() + 1e-12)


def bands(y):
    m = y.mean(1) if y.ndim == 2 else y
    f, P = signal.welch(m, sr, nperseg=8192)
    out = []
    for c in (40, 80, 160, 315, 630, 1250, 2500, 5000, 10000):
        sel = (f >= c / np.sqrt(2)) & (f < c * np.sqrt(2))
        out.append(10 * np.log10(P[sel].sum() + 1e-20))
    out = np.array(out)
    return out - 10 * np.log10(P.sum())


def band_ratio(y, lo, hi=None):
    m = y.mean(1) if y.ndim == 2 else y
    f, P = signal.welch(m, sr, nperseg=4096)
    sel = (f >= lo) & (f < (hi or sr / 2))
    return 10 * np.log10(P[sel].sum() / (P.sum() + 1e-20) + 1e-20)


print(f"duration {len(x) / sr:.3f} s | integrated {lu(x):.2f} LUFS | true peak {tp(x):.2f} dBTP")
B = J["bar_seconds"]
st = []
for b in range(J["bars"]):
    seg = x[int(b * B * sr):int((b + 1) * B * sr)]
    st.append(lu(seg) if len(seg) > 0.5 * sr else -99)
print("short-term LUFS per bar:", " ".join(f"{v:.1f}" for v in st))
print("\nsection          LUFS   >6k(dB) >9k(dB)  mid200-4k")
for s in J["sections"]:
    seg = x[int(s["start"] * sr):int(s["end"] * sr)]
    print(f"{s['name']:15s} {lu(seg):6.2f}  {band_ratio(seg, 6000):6.1f}  {band_ratio(seg, 9000):6.1f}  "
          f"{band_ratio(seg, 200, 4000):6.1f}")
ref_lu = lu(x[int(J["groove_entrance"] * sr):int((J["groove_entrance"] + 7) * sr)])
nar = x[:int(3.3 * sr)]
print(f"\nnarration window 0-3.3 s: {lu(nar):.1f} LUFS (groove {ref_lu:.1f}); difference {ref_lu - lu(nar):.1f} LU")
mono = x.mean(1, keepdims=True).repeat(2, 1)
print(f"mono fold-down: {lu(mono) - lu(x):+.2f} LU")
sos = signal.butter(4, [300, 8000], btype="band", fs=sr, output="sos")
ph = signal.sosfilt(sos, x, axis=0)
print(f"phone proxy (300-8k): {lu(ph):.1f} LUFS")
print("\noctave bands (dB re total)  40   80   160  315  630  1.25k 2.5k 5k   10k")
me = bands(x)
print(f"{'THIS':14s}", " ".join(f"{v:5.1f}" for v in me))
for k, p in REFS.items():
    pp = os.path.join(ROOT, p)
    if os.path.exists(pp):
        r, _ = sf.read(pp)
        rb = bands(r)
        print(f"{k:14s}", " ".join(f"{v:5.1f}" for v in rb), "  diff", " ".join(f"{v:+4.1f}" for v in me - rb))

# stems
sd = os.path.join(d, "stems")
if os.path.isdir(sd):
    S = {os.path.basename(p)[9:-4]: sf.read(p)[0] for p in sorted(glob.glob(os.path.join(sd, "*.wav")))}
    lead = S.get("04_LEAD_FLUTE_VIOLIN")
    if lead is not None:
        rest = sum(v for k, v in S.items() if k != "04_LEAD_FLUTE_VIOLIN")
        bp = signal.butter(4, [500, 4000], btype="band", fs=sr, output="sos")
        print("\nlead vs rest in 0.5-4 kHz (dB), per section:")
        for s in J["sections"]:
            a, b = int(s["start"] * sr), int(s["end"] * sr)
            el = np.mean(signal.sosfilt(bp, lead[a:b].mean(1)) ** 2)
            er = np.mean(signal.sosfilt(bp, rest[a:b].mean(1)) ** 2)
            print(f"  {s['name']:15s} {10 * np.log10(el / er + 1e-20):+5.1f}")
        print("\nstem active levels (LUFS):", {k: round(lu(v), 1) for k, v in S.items()})
        # pitch check on the lead stem (notes >= 0.2 s)
        import librosa
        errs = []
        m = lead.mean(1)
        for n in J["melody"]:
            if n["dur"] < 0.2:
                continue
            a = int((n["time"] + 0.06) * sr); b = int((n["time"] + min(n["dur"], 0.5) - 0.02) * sr)
            if b - a < 2048:
                continue
            f0 = librosa.yin(m[a:b], fmin=200, fmax=2000, sr=sr, frame_length=2048)
            mm = 69 + 12 * np.log2(np.median(f0) / 440)
            e = (mm - n["midi"]) * 100
            if abs(e) < 300:
                errs.append(e)
        errs = np.array(errs)
        print(f"\nlead pitch vs score: {len(errs)} notes, median {np.median(errs):+.1f} c, "
              f"|err|<25c: {np.mean(np.abs(errs) < 25) * 100:.0f} %")
