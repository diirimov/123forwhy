"""python3 narrate.py [take]: puts the narrator's opening line over the three demos -> ../?_*_WITH_NARRATOR.wav. The music files are not touched.
The line: "In 1327, a strange bird appeared outside a village and started counting people."  Kokoro bm_george, speed 1.1, one take (../narration/narrator_take_24k.wav; `take` records it again).
Only its two pauses are shortened, inside the silence, so that "counting" and "people" fall on the beat of each song. While he speaks the speech band of the song (250-5000 Hz) steps back 6.5 dB and the rest 3 dB;
0.25 s after his last word the song is back in full: from there on it is the music file again, sample for sample, at one fixed gain."""
import os, sys, json, importlib, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, lfilter, firwin, fftconvolve
from scipy.ndimage import minimum_filter1d, uniform_filter1d
H = os.path.dirname(os.path.abspath(__file__)); N_ = H + "/../narration"; SR = 48000; GAIN = -1.5; M = pyln.Meter(SR); db = lambda x: 10 ** (np.asarray(x) / 20)
if "take" in sys.argv:
    from kokoro_onnx import Kokoro
    K = os.path.expanduser("~/.cache/kokoro"); a, sr = Kokoro(K + "/kokoro-v1.0.onnx", K + "/voices-v1.0.bin").create("In thirteen twenty-seven, a strange bird appeared outside a village and started counting people.", voice="bm_george", speed=1.1, lang="en-gb"); w = int(.01 * sr); e = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)]); on = np.where(e > .02 * e.max())[0]; sf.write(N_ + "/narrator_take_24k.wav", a[max(0, on[0] * w - 200):(on[-1] + 1) * w + 1200], sr)


def dry():
    """48 kHz, a little chest, a little less box, clearer consonants, even level; cut into its three phrases"""
    a, sr = sf.read(N_ + "/narrator_take_24k.wav"); y = resample_poly(a, 2, 1)
    def pk(x, f, Q, g): A = 10 ** (g / 40); W = 2 * np.pi * f / SR; al = np.sin(W) / 2 / Q; b = np.array([1 + al * A, -2 * np.cos(W), 1 - al * A]); d = np.array([1 + al / A, -2 * np.cos(W), 1 - al / A]); return lfilter(b / d[0], d / d[0], x)
    y = sosfilt(butter(2, 70, "high", fs=SR, output="sos"), y); y = pk(pk(pk(y, 130, .8, 2.2), 380, 1., -2.), 3000, .9, 3.0); env = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6; ref = np.percentile(env[env > .01], 60); y *= np.clip((ref / env) ** .35, .5, 1.6)
    w = int(.005 * SR); e = np.array([np.sqrt((y[i:i + w] ** 2).mean()) for i in range(0, len(y) - w, w)]); q = np.r_[e < .012 * e.max(), False]; G, i = [], 0
    while i < len(q):
        j = i
        while q[j]: j += 1
        if j - i >= 36 and 20 < i and j < len(q) - 10: G.append((i * w, j * w))
        i = j + 1
    assert len(G) == 2, G; f = int(.010 * SR); P = [y[: G[0][0] + f], y[G[0][1] - f: G[1][0] + f], y[G[1][1] - f:]]
    for p in P: p[:f] *= np.linspace(0, 1, f); p[-f:] *= np.linspace(1, 0, f)
    return P


COUNT, PEOPLE = .72, 1.17                                                        # s from the start of "and" to the vowels of "counting" and "people"
def place(P, bpm, beat):
    """beat = the beat (counted from 0) on which 'counting' falls"""
    t2 = beat * 60 / bpm - COUNT; t0 = .05; d = [len(p) / SR for p in P]; free = t2 - t0 - d[0] - d[1]; p1 = float(np.clip(free * .5, .10, .24)); t1 = t0 + d[0] + p1; v = np.zeros(int(6.4 * SR)); end = t2 + d[2]
    for p, t in zip(P, (t0, t1, t2)): i = int(t * SR); v[i:i + len(p)] += p
    s = np.where(np.abs(v) > .01 * np.abs(v).max())[0]; return v, s[-1] / SR, (round(p1, 2), round(free - p1, 2))


def mix(x, beat):
    m = importlib.import_module("song_" + x); song, _ = sf.read(f"{H}/../{m.NAME}_MUSIC_ONLY.wav"); N = len(song); t = np.arange(N) / SR; v, end, ps = place(dry(), m.BPM, beat); v = np.pad(v, (0, N - len(v))); v *= db(-10.6 - M.integrated_loudness(v[: int(end * SR)]))
    for _ in range(2): v = v * uniform_filter1d(minimum_filter1d(np.minimum(1, .60 / (np.abs(v) + 1e-9)), 481), 241)
    r = np.random.default_rng(1327); k = np.arange(int(.4 * SR)) / SR; bp = lambda z, a, b: sosfilt(butter(2, [a, b], "band", fs=SR, output="sos"), z, axis=0); ir = np.stack([bp(r.standard_normal(len(k)) * np.exp(-k / .06), 200, 3400) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); nar = v[:, None] + np.roll(np.stack([fftconvolve(v, ir[:, c])[:N] for c in (0, 1)], 1) * db(-21), 600, 0); nar[int((end + .5) * SR):] = 0
    d = np.interp(t, [0, end - .02, end + .23, 99], [1, 1, 0, 0]); d = d * d * (3 - 2 * d); h = firwin(2401, [250, 5000], pass_zero=False, fs=SR); band = np.stack([fftconvolve(np.pad(song[:, c], 1200), h, "valid") for c in (0, 1)], 1); s = np.where(d[:, None] > 0, band * db(-6.5 * d)[:, None] + (song - band) * db(-3. * d)[:, None], song); y = (s + nar) * db(GAIN)
    up = resample_poly(y, 4, 1, axis=0); hot = np.abs(up).max(1).reshape(-1, 4).max(1); lim = uniform_filter1d(minimum_filter1d(np.minimum(1, db(-1.9) / np.maximum(hot, 1e-9)), 385), 193); y = y * lim[:, None]; free = (t > end + .55) & (lim > .99999); f = f"{H}/../{m.NAME}_WITH_NARRATOR.wav"; sf.write(f, y, SR, subtype="PCM_24")
    b3 = sosfiltfilt(butter(4, [300, 4000], "band", fs=SR, output="sos"), np.stack([nar.mean(1), s.mean(1)], 1), axis=0)[: int(end * SR)]; e = np.sqrt(np.stack([np.convolve(b3[:, c] ** 2, np.ones(2400) / 2400, "same") for c in (0, 1)], 1)); on = e[:, 0] > .15 * e[:, 0].max(); q = 20 * np.log10(e[on, 0] / e[on, 1])
    print(f"{m.NAME}: he speaks {0.05:.2f}-{end:.2f} s, pauses {ps}, 'counting' on beat {beat:g} = {beat * 60 / m.BPM:.2f} s; voice over song in the speech band median {np.median(q):+.1f} dB, weakest tenth {np.percentile(q, 10):+.1f}; song untouched after {end + .55:.2f} s (largest deviation {np.abs(y[free] / db(GAIN) - song[free]).max():.0e}); {M.integrated_loudness(y):.1f} LUFS, true peak {20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()):.2f}"); return f, end


if __name__ == "__main__":
    F = [mix(x, b) for x, b in (("a", 11), ("b", 11.5), ("c", 11))]; W = os.path.expanduser("~/.cache/hms/models/sherpa-onnx-whisper-base")
    if os.path.isdir(W):
        import sherpa_onnx; R = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f"{W}/base-encoder.int8.onnx", decoder=f"{W}/base-decoder.int8.onnx", tokens=f"{W}/base-tokens.txt", language="en")
        for f, end in F: y, _ = sf.read(f, frames=int((end + .1) * SR)); q = resample_poly(y.mean(1), 1, 3).astype(np.float32); s = R.create_stream(); s.accept_waveform(16000, q / np.abs(q).max() * .8); R.decode_stream(s); print("   a speech recogniser hears:", s.result.text)
