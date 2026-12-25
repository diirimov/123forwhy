"""python3 hum.py v1 v2 v3: can a stranger find the tune in the finished mix? A transcription network (Spotify basic-pitch) listens to the master; the score is the share of written tune notes it hears at that moment (octave ignored),
against the share it would 'hear' by chance (the same notes shifted by a tritone)."""
import sys, os, json, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
TMP = os.environ.get("SCURVY_TMP", "/tmp/scurvy")
if __name__ == "__main__":
    import onnxruntime as ort
    s = ort.InferenceSession(os.path.expanduser("~/.cache/hms/models/basic_pitch_nmp.onnx"), providers=["CPUExecutionProvider"]); L = 43844; hop = L - 30 * 256
    for v in sys.argv[1:]:
        F = importlib.import_module("song_" + v); c = json.load(open(f"{TMP}/cues/{F.NAME}_BEATS.json")); y, _ = sf.read(f"{TMP}/{F.NAME}.wav"); m = resample_poly(y.mean(1), 147, 320).astype(np.float32); m = np.concatenate([np.zeros(15 * 256, np.float32), m, np.zeros(L, np.float32)]); o = []
        for i in range(0, len(m) - L + 1, hop): r = s.run(None, {s.get_inputs()[0].name: m[i:i + L][None, :, None]}); z = max([q[0] for q in r if q.shape[-1] == 88], key=lambda q: q.sum()); o.append(z[15:-15])
        A = np.concatenate(o); fps = len(o[0]) * 22050 / hop; C = np.stack([A[:, [k for k in range(88) if (k + 21) % 12 == p and k + 21 >= 60]].max(1) for p in range(12)], 1); six = 15 / F.BPM
        for lane in ("lead", "lead2", "call"):
            q = c["notes"].get(lane, [])
            if not q: continue
            h = lambda sh: np.mean([C[int(z["t"] * fps):int((z["t"] + max(min(z["dur"], .3), .1)) * fps) + 1, (z["midi"] + sh) % 12].max() > .35 for z in q]); H = [C[int(z["t"] * fps):int((z["t"] + max(min(z["dur"], .3), .1)) * fps) + 1, z["midi"] % 12].max() > .35 for z in q]; lo = [a for a, z in zip(H, q) if z["dur"] > 1.6 * six]; ba = {}
            for a, z in zip(H, q): ba.setdefault(int((z["t"] - c["drop"]) // (16 * six)) + 1, []).append(a)
            print("   8ths and longer: %.0f %%; per bar: " % (100 * np.mean(lo)) + " ".join("%d:%d/%d" % (k, sum(w), len(w)) for k, w in sorted(ba.items()))); print(f"{v} {lane:6s} {len(q):3d} notes: found {100 * h(0):.0f} %, chance {100 * h(6):.0f} %")
