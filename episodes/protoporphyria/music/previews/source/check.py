"""python3 check.py DIR : measurements and listening models on the rendered previews in DIR (needs sherpa-onnx models in ~/.cache/hms/models). Not a listening test."""
import sys, os, glob, csv, subprocess, tempfile, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import resample_poly, butter, sosfilt, sosfiltfilt
H = os.path.expanduser("~/.cache/hms/models/"); SR = 48000; M = pyln.Meter(SR)
B = ((30, 60), (60, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 15000))
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
band = lambda x, a, b: sosfiltfilt(butter(3, [a, b], "band", fs=SR, output="sos"), x, axis=0)
def words(x):
    import sherpa_onnx; m = H + "sherpa-onnx-whisper-base.en/base.en-"; R = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=m + "encoder.int8.onnx", decoder=m + "decoder.int8.onnx", tokens=m + "tokens.txt", num_threads=1); y = resample_poly(x.mean(1), 1, 3); o = []
    for f in (None, [400, 7000]): z = y if f is None else sosfilt(butter(4, f, "band", fs=16000, output="sos"), y); s = R.create_stream(); s.accept_waveform(16000, (z / np.abs(z).max() * .7).astype(np.float32)); R.decode_stream(s); o.append(s.result.text.strip())
    return o
def tagger():
    import sherpa_onnx as so; d = H + "sherpa-onnx-ced-small-audio-tagging-2024-04-19/"; return so.AudioTagging(so.AudioTaggingConfig(model=so.AudioTaggingModelConfig(ced=d + "model.int8.onnx", num_threads=1), labels=d + "class_labels_indices.csv", top_k=9))
def tags(T, x): s = T.create_stream(); s.accept_waveform(16000, resample_poly(x.mean(1), 1, 3).astype(np.float32)); return ", ".join("%s %.0f" % (e.name, 100 * e.prob) for e in T.compute(s))
def go(p):
    n = os.path.basename(p)[:-4]; W = os.path.dirname(p); J = json.load(open(f"{W}/cues/{n}_BEATMAP.json")); x, _ = sf.read(p); c, _ = sf.read(f"{W}/continuous/{n}_CONTINUOUS.wav"); u, _ = sf.read(f"{W}/instrumental/{n}_INSTRUMENTAL.wav"); a = int(J["drop_s"] * SR); d = x[a:]; o = [f"=== {n}  {len(x)/SR:.3f} s"]
    o.append("  words: " + " || ".join(words(x[: a + 4000]))); b = np.array([rms(band(d.mean(1), *q)) for q in B]); o.append("  bands " + " ".join("%.0f" % v for v in b - b.max()) + "  crest %.1f" % (20 * np.log10(np.abs(d).max()) - rms(d)) + "  mono loss %.1f LU" % (M.integrated_loudness(d) - M.integrated_loudness(np.repeat(d.mean(1, keepdims=True), 2, 1))) + "  phone loss %.1f" % (M.integrated_loudness(d) - M.integrated_loudness(band(d, 350, 9000))))
    bt = J["beat_s"]; w = lambda k0, k1: M.integrated_loudness(np.tile(x[int(k0 * bt * SR):int(k1 * bt * SR)], (4, 1))); o.append("  LUFS beats 0-6 %.1f | beat before drop %.1f | first 2 beats of drop %.1f | per bar after drop: " % (w(0, 6), w(7, 8), w(8, 10)) + " ".join("%.1f" % M.integrated_loudness(x[int(t * SR):int((t + J["bar_s"]) * SR)]) for t in (J["drop_s"] + k * J["bar_s"] for k in range(6))) + " | last s before cut %.1f, first s after %.1f" % (M.integrated_loudness(c[14 * SR:15 * SR]), M.integrated_loudness(c[15 * SR:16 * SR])))
    O = np.load(f"{W}/{n}_buses.npz"); lead = {"V1": ("violins", "harpsi", "answer"), "V2": ("lute", "spic", "answer"), "V3": ("violin", "violin2", "section")}[n[15:17]]; z = slice(a, 15 * SR); L = sum(O[k][z] for k in lead); R = sum(O[k][z] for k in O.files if k not in lead and not k.startswith("i_")); o.append("  tune over band 350-4500 Hz: %+.1f dB" % (rms(band(L, 350, 4500)) - rms(band(R, 350, 4500))) + "   voice over music: %s" % "")
    f = tempfile.mktemp(".m4a"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-c:a", "aac", "-b:a", "128k", f]); r = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; o.append("  true peak after AAC: " + r.split("Peak:")[-1].strip()); os.remove(f)
    j = np.abs(np.diff(x, axis=0)).max(1); o.append("  biggest sample step %.3f at %.3f s, clipped %d" % (j.max(), j.argmax() / SR, (np.abs(x) > .999).sum())); T = tagger(); o.append("  mix heard as: " + tags(T, u[a:15 * SR])); o.append("  under narrator: " + tags(T, u[:a]))
    for k in O.files:
        if any(q in k for q in ("violin", "lute", "harpsi", "choir", "organ", "figure", "answer", "spic", "bass", "ghost", "pah", "strum", "hands")): y = O[k][:a] if k.startswith("i_") else O[k][z]; o.append(f"    {k:10s} " + tags(T, y * (.5 / (np.abs(y).max() + 1e-9))))
    return "\n".join(o)
if __name__ == "__main__":
    with ProcessPoolExecutor(3) as e: [print(r) for r in e.map(go, sorted(glob.glob(sys.argv[1] + "/PROTO*.wav")))]
    subprocess.run([sys.executable, "grit_check.py", *sorted(glob.glob(sys.argv[1] + "/instrumental/*.wav"))])
