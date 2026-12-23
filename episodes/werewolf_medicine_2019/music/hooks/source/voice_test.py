"""python3 voice_test.py DIR VOICE.wav [REF.wav ...]: is there room for the narrator in bars 1-2, and does the master survive AAC?
A stand-in line by the channel's narrator (an older episode's recording; no narration exists for this one yet) is set to -14 LUFS over the
opening. Per octave band 250 Hz - 4 kHz: speech level minus music level, weighted into an intelligibility index (ANSI S3.5 style, 0-1;
over 0.45 is good, over 0.75 excellent) with the music as delivered and ducked by 3 / 5 dB. Then: true peak after 128 kbit/s AAC."""
import sys, glob, subprocess, tempfile, os, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, resample_poly
from multiprocessing import Pool
SR = 48000; W = {250: .0617, 500: .1671, 1000: .2373, 2000: .2648, 4000: .2142}
M = lambda y: pyln.Meter(SR).integrated_loudness(y)


def bands(x): return {c: np.sqrt(np.mean(sosfiltfilt(butter(4, [c / 2 ** .5, c * 2 ** .5], "band", fs=SR, output="sos"), x) ** 2)) for c in W}


def run(a):
    p, vp = a; y, sr = sf.read(p, always_2d=True); v, vs = sf.read(vp, always_2d=True); v = v.mean(1); v = resample_poly(v, SR // 1000, vs // 1000) if vs != SR else v; v = v[: int(3.6 * SR)]; v = v * 10 ** ((-14 - M(v)) / 20)
    m = y[int(.1 * SR): int(.1 * SR) + len(v)].mean(1); e = np.convolve(v ** 2, np.ones(4800) / 4800, "same"); act = e > .05 * np.percentile(e, 95); V = bands(v[act]); B = bands(m[: len(v)][act[: len(m)]]); o = {}
    snr = {c: 20 * np.log10(V[c] / B[c]) for c in W}
    for d in (0, 3, 5): o[d] = sum(W[c] * np.clip((snr[c] + d + 12) / 30, 0, 1) for c in W) / sum(W.values())
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-c:a", "aac", "-b:a", "128k", f"{t}/a.m4a"], check=True); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{t}/a.m4a", "-c:a", "pcm_f32le", f"{t}/b.wav"], check=True); z, _ = sf.read(f"{t}/b.wav", always_2d=True); z = z[: int(20 * SR)]
        pk = 20 * np.log10(np.abs(resample_poly(z, 4, 1, axis=0)).max())
    return f"{os.path.basename(p)[:44]:44s} speech minus music dB " + " ".join(f"{c}:{q:+.0f}" for c, q in snr.items()) + "  index " + " ".join(f"duck{d}:{q:.2f}" for d, q in o.items()) + f"  | AAC 128k peak {pk:+.2f} dBFS"


if __name__ == "__main__":
    with Pool(4) as P: print("\n".join(P.map(run, [(p, sys.argv[2]) for p in sorted(glob.glob(sys.argv[1] + "/WEREWOLF_*.wav")) + sys.argv[3:]])))
