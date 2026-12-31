"""python3 check.py [--asr WHISPER_DIR] [--plot PNG] : measures the delivered previews (format, peaks, clipping, clicks, gaps, mono,
loudness timeline, stems under the drop, speech recognition of the narration, plain and through a phone speaker)."""
import glob, json, os, re, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, resample_poly

O = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
db = lambda v: 20 * np.log10(np.maximum(v, 1e-9))
rms = lambda a: np.sqrt(np.mean(a ** 2))
M = pyln.Meter(48000)


def asr(model):
    import sherpa_onnx
    return sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f"{model}/base.en-encoder.onnx", decoder=f"{model}/base.en-decoder.onnx", tokens=f"{model}/base.en-tokens.txt")


def hear(R, y, sr):
    s = R.create_stream()
    x = np.concatenate([np.zeros(8000), resample_poly(y, 16000, sr), np.zeros(8000)]).astype(np.float32)
    s.accept_waveform(16000, x)
    R.decode_stream(s)
    return s.result.text.strip()


R = asr(sys.argv[sys.argv.index("--asr") + 1]) if "--asr" in sys.argv else None
names = sorted(os.path.basename(p)[:-4] for p in glob.glob(O + "/Y2K_V*.wav"))
for n in names:
    y, sr = sf.read(f"{O}/{n}.wav")
    info = sf.info(f"{O}/{n}.wav")
    J = json.load(open(f"{O}/cues/{n}_BEATMAP.json"))
    d = J["drop_s"]
    print(f"\n{n}: {sr} Hz {info.subtype} {info.channels} ch, {len(y)} samples = {len(y) / sr:.3f} s, drop {d} s, voice {J['narrator']['start']}-{J['narrator']['end']} s")
    print("  true peak %.2f dBTP, samples at full scale %d, DC %.1e" % (db(np.abs(resample_poly(y, 4, 1, axis=0)).max()), (np.abs(y) > .999).sum(), abs(y.mean())))
    print("  LUFS: whole %.1f, under narrator %.1f, drop %.1f" % (M.integrated_loudness(y), M.integrated_loudness(y[:int(d * sr)]), M.integrated_loudness(y[int(d * sr):])))
    w = int(.05 * sr)
    e = np.array([db(rms(y[i:i + w])) for i in range(0, len(y) - w + 1, w)])
    print("  quietest 50 ms: intro %.1f dB, drop %.1f dB (median drop %.1f); first 50 ms %.1f, last 50 ms %.1f" % (e[1:int(d / .05)].min(), e[int(d / .05) + 1:].min(), np.median(e[int(d / .05):]), e[0], e[-1]))
    h = np.abs(np.diff(y.mean(1), 2))
    z = h / (np.convolve(h, np.ones(2400) / 2400, "same") + 1e-4)
    k = np.where((z > 60) & (h > .15))[0]
    print("  isolated sample jumps (clicks): %d" % len(k), ["%.3f" % (i / sr) for i in k[:5]])
    m = y.mean(1)
    print("  mono fold-down loses %.2f LU" % (M.integrated_loudness(y) - M.integrated_loudness(np.stack([m, m], 1))))
    ph = sosfiltfilt(butter(3, [250, 7000], "band", fs=sr, output="sos"), m)
    print("  phone speaker (250-7000 Hz, mono): drop %.1f LUFS, %.1f LU under full band" % (M.integrated_loudness(np.stack([ph, ph], 1)[int(d * sr):]), M.integrated_loudness(y[int(d * sr):]) - M.integrated_loudness(np.stack([ph, ph], 1)[int(d * sr):])))
    st = {os.path.basename(p)[:-5]: sf.read(p)[0] for p in glob.glob(f"{O}/stems/{n}/*.flac")}
    seg = slice(int(d * sr), 15 * sr)
    lv = sorted(((float(db(rms(sosfiltfilt(butter(2, 200, "high", fs=sr, output="sos"), x[seg], axis=0)))), k) for k, x in st.items() if np.abs(x[seg]).max() > 0), reverse=True)
    print("  stems above 200 Hz in the drop, dB:", ", ".join(f"{k} {v:.0f}" for v, k in lv))
    if R:
        cut = y[:int((d - .005) * sr)].mean(1)
        print("  recognised, plain:        ", hear(R, cut, sr))
        print("  recognised, phone speaker:", hear(R, sosfiltfilt(butter(3, [300, 3800], "band", fs=sr, output="sos"), cut), sr))
if "--plot" in sys.argv:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    fig, ax = plt.subplots(len(names), 1, figsize=(16, 4.2 * len(names)))
    for a, n in zip(ax, names):
        y, sr = sf.read(f"{O}/{n}.wav")
        a.specgram(y.mean(1) + 1e-9, NFFT=4096, Fs=sr, noverlap=3584, cmap="magma", vmin=-125, vmax=-35)
        a.set_yscale("symlog", linthresh=300)
        a.set_ylim(30, 20000)
        a.set_title(n)
        a.axvline(json.load(open(f"{O}/cues/{n}_BEATMAP.json"))["drop_s"], color="w", lw=.6)
    plt.tight_layout()
    plt.savefig(sys.argv[sys.argv.index("--plot") + 1], dpi=90)
