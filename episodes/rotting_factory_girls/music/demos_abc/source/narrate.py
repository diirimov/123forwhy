"""python3 narrate.py a b c [--tmp]: puts the narrator's locked line over the demos -> ../?_ROTTING_FACTORY_GIRLS_WITH_NARRATOR.wav. The music files are not touched.
The line, word for word: "In Victorian England, factory girls were paid to work while their jaws rotted."  Kokoro bm_george (the channel's narrator), speed 0.95, one take (../narration/narrator_take_24k.wav).
Only its two pauses are set, inside the silence, so that "rotted" falls on the pulse of each song. While he speaks the speech band of the song steps back; 0.2 s after his last word the song is the music file again, sample for sample, at one fixed gain."""
import os, sys, importlib, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, lfilter, firwin, fftconvolve
from scipy.ndimage import minimum_filter1d, uniform_filter1d
H = os.path.dirname(os.path.abspath(__file__)); N_ = H + "/../narration"; SR = 48000; M = pyln.Meter(SR); db = lambda x: 10 ** (np.asarray(x) / 20); TMP = os.environ.get("CENSUS_TMP", "/tmp/census")
GAIN = -.8; VOICE = -14.2; DUCK = dict(a=9., b=6., c=8.5); REST = 3.
# start of the first word; where the vowel of "rotted" falls, in beats; the first pause in seconds
PLACE = dict(a=(.14, 11., .33), b=(.05, 9.5, .19), c=(.06, 9.5, .22)); ROT = .72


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


def place(P, x, bpm):
    t0, beat, p1 = PLACE[x]; d = [len(p) / SR for p in P]; t1 = t0 + d[0] + p1; t2 = beat * 60 / bpm - ROT; assert t2 - t1 - d[1] > .12, (t2, t1 + d[1]); v = np.zeros(int(6.6 * SR))
    for p, t in zip(P, (t0, t1, t2)): i = int(t * SR); v[i:i + len(p)] += p
    s = np.where(np.abs(v) > .02 * np.abs(v).max())[0]; return v, s[-1] / SR, dict(victorian=t0, factory=round(t1, 3), while_=round(t2, 3), rotted=round(t2 + ROT, 3), pauses=(round(p1, 2), round(t2 - t1 - d[1], 2)))


def mix(x, src, out):
    m = importlib.import_module("song_" + x); song, _ = sf.read(src); N = len(song); t = np.arange(N) / SR; v, end, info = place(dry(), x, m.BPM); v = np.pad(v, (0, N - len(v))); v *= db(VOICE - M.integrated_loudness(v[: int(end * SR)]))
    for _ in range(2): v = v * uniform_filter1d(minimum_filter1d(np.minimum(1, .56 / (np.abs(v) + 1e-9)), 481), 241)
    r = np.random.default_rng(1888); k = np.arange(int(.4 * SR)) / SR; bp = lambda z, a, b: sosfilt(butter(2, [a, b], "band", fs=SR, output="sos"), z, axis=0); ir = np.stack([bp(r.standard_normal(len(k)) * np.exp(-k / .06), 200, 3400) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); nar = v[:, None] + np.roll(np.stack([fftconvolve(v, ir[:, c])[:N] for c in (0, 1)], 1) * db(-20), 600, 0); nar[int((end + .5) * SR):] = 0
    a0 = info["victorian"]; d = np.interp(t, [0, a0, a0 + .10, end - .02, end + .18, 99], [0, .3, 1, 1, 0, 0]); d = d * d * (3 - 2 * d); h = firwin(2401, [250, 5000], pass_zero=False, fs=SR); band = np.stack([fftconvolve(np.pad(song[:, c], 1200), h, "valid") for c in (0, 1)], 1); s = np.where(d[:, None] > 0, band * db(-DUCK[x] * d)[:, None] + (song - band) * db(-REST * d)[:, None], song); y = (s + nar) * db(GAIN)
    up = resample_poly(y, 4, 1, axis=0); hot = np.abs(up).max(1).reshape(-1, 4).max(1); lim = uniform_filter1d(minimum_filter1d(np.minimum(1, db(-1.9) / np.maximum(hot, 1e-9)), 385), 193); y = y * lim[:, None]; free = (t > end + .55) & (lim > .99999); sf.write(out, y, SR, subtype="PCM_24")
    b3 = sosfiltfilt(butter(4, [300, 4000], "band", fs=SR, output="sos"), np.stack([nar.mean(1), s.mean(1)], 1), axis=0)[: int(end * SR)]; e = np.sqrt(np.stack([np.convolve(b3[:, c] ** 2, np.ones(2400) / 2400, "same") for c in (0, 1)], 1)); on = e[:, 0] > .15 * e[:, 0].max(); q = 20 * np.log10(e[on, 0] / e[on, 1]); D0 = m.UP * 60 / m.BPM; L = lambda a, z: M.integrated_loudness(y[int(a * SR):int(z * SR)])
    print(f"{os.path.basename(out)}: he speaks {a0:.2f}-{end:.2f} s ({end - a0:.2f} s), drop {D0:.2f}; {info}; voice over song in the speech band median {np.median(q):+.1f} dB, weakest tenth {np.percentile(q, 10):+.1f}; LUFS while he speaks {L(a0, end):.1f}, drop {L(D0, D0 + 4):.1f}, whole {M.integrated_loudness(y):.1f}; true peak {20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()):.2f}; song untouched after {end + .55:.2f} s ({np.abs(y[free] / db(GAIN) - song[free]).max():.0e})"); return out, end


if __name__ == "__main__":
    tmp = "--tmp" in sys.argv; F = []
    for x in [q for q in sys.argv[1:] if q[0] != "-"]: n = importlib.import_module("song_" + x).NAME; F.append(mix(x, f"{TMP}/{n}.wav" if tmp else f"{H}/../music_only/{n}_MUSIC_ONLY.wav", f"{TMP}/{n}_WITH_NARRATOR.wav" if tmp else f"{H}/../{n}_WITH_NARRATOR.wav"))
    W = os.path.expanduser("~/.cache/hms/models/sherpa-onnx-whisper-base")
    if os.path.isdir(W):
        import sherpa_onnx; R = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f"{W}/base-encoder.int8.onnx", decoder=f"{W}/base-decoder.int8.onnx", tokens=f"{W}/base-tokens.txt", language="en")
        for f, end in F:
            y, _ = sf.read(f, frames=int((end + .1) * SR)); y = y.mean(1); ph = sosfilt(butter(4, [350, 7000], "band", fs=SR, output="sos"), y)
            for nm, z in (("plain", y), ("phone", ph)): q = resample_poly(z, 1, 3).astype(np.float32); s = R.create_stream(); s.accept_waveform(16000, q / np.abs(q).max() * .8); R.decode_stream(s); print("   a speech recogniser hears (%s):" % nm, s.result.text)
