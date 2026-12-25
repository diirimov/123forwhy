"""python3 birdvoice.py: the bird counts. -> ../COUNTDOWN_VOICE_TEST_ON_B.wav, a test of the idea, not a fourth demo.
THE VOICE. A bird has no larynx but a syrinx, two sound sources that can sing two notes at once. So it says every number with two mouths: a deep one (Kokoro bm_lewis with am_onyx, throat 12 % longer than a man's)
and a dry, breathy one an octave above (af_nicole). Neither has any melody: each number is held on ONE pitch, as a psalm is recited, and that pitch belongs to the song. No growl, no scream, no emotion.
THE RHYTHM. Two numbers in a bar, two in the next, then four, then six on the eighths, each of them on its own note of the falling riff (B A G# F E D#). Then a beat of nothing. Nobody ever says zero.
Music: bars 13 to 16 and then 5 to 8 of the continuous B (the join lies in the silence)."""
import os, numpy as np, soundfile as sf, parselmouth, pyloudnorm as pyln
from parselmouth.praat import call
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import song_b as B; from studio import nn, hz, lp, hp, over
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; db = lambda x: 10 ** (np.asarray(x) / 20); M = pyln.Meter(SR); K = os.path.expanduser("~/.cache/kokoro"); CACHE = H + "/../narration"
WORDS = "fourteen thirteen twelve eleven ten nine eight seven six five four three two one".split()
SCORE = [(0, 0, "fourteen", "B2", .95), (0, 8, "thirteen", "B2", .95), (1, 0, "twelve", "C3", .80), (1, 8, "eleven", "C3", .80), (2, 0, "ten", "B2", .42), (2, 4, "nine", "B2", .42), (2, 8, "eight", "B2", .40), (2, 12, "seven", "B2", .42)] + [(3, 2 * i, w, n, .225) for i, (w, n) in enumerate(zip("six five four three two one".split(), "B2 A2 G#2 F2 E2 D#2".split()))]


def takes():
    """raw words, recorded once -> narration/bird_raw_24k.npz"""
    p = CACHE + "/bird_raw_24k.npz"
    if not os.path.exists(p):
        from kokoro_onnx import Kokoro
        k = Kokoro(K + "/kokoro-v1.0.onnx", K + "/voices-v1.0.bin"); deep = (.6 * k.get_voice_style("bm_lewis") + .4 * k.get_voice_style("am_onyx")).astype(np.float32); o = {}
        for w in WORDS: o["d_" + w] = k.create(w.capitalize() + ".", voice=deep, speed=.80, lang="en-gb")[0].astype(np.float32); o["b_" + w] = k.create(w.capitalize() + ".", voice="af_nicole", speed=.95, lang="en-us")[0].astype(np.float32)
        np.savez_compressed(p, **o)
    return np.load(p)


def word(a, m, dur, throat, floor_, ceil_):
    """trim, set the length, put the whole word on one pitch, lengthen the throat. -> 48 kHz mono, seconds until the voice sets in"""
    e = np.sqrt(np.convolve(a ** 2, np.ones(240) / 240, "same")); on = np.where(e > .03 * e.max())[0]; a = a[max(on[0] - 120, 0): on[-1] + 480].astype(float); s = parselmouth.Sound(np.pad(a, 1200), 24000); T = s.duration; k = float(np.clip(dur / (T - .1), .30, 1.6))
    mn = call(s, "To Manipulation", .005, floor_, ceil_); pt = call("Create PitchTier", "p", 0, T); [call(pt, "Add point", t, float(hz(m)) * throat * (1 + .004 * np.sin(9 * t))) for t in np.arange(0, T, .05)]
    dt = call("Create DurationTier", "d", 0, T); call(dt, "Add point", T / 2, k); call([mn, pt], "Replace pitch tier"); call([mn, dt], "Replace duration tier"); y = call(mn, "Get resynthesis (overlap-add)").values[0]
    # played slower by `throat` the whole head grows; the pitch was raised by the same amount before, so the note is right
    n = int(len(y) * throat); y = np.interp(np.arange(n) / throat, np.arange(len(y)), y); y = resample_poly(y, 2, 1); l = sosfiltfilt(butter(2, [70, 700], "band", fs=SR, output="sos"), y); e = np.sqrt(np.convolve(l ** 2, np.ones(480) / 480, "same")); return y / (np.sqrt(np.mean(y[np.abs(y) > .05 * np.abs(y).max()] ** 2)) + 1e-9) * .1, int(np.argmax(e > .30 * e.max())) / SR


def number(R, w, m, dur, i):
    d, od = word(R["d_" + w], m, dur, 1.12, 60, 300); b, ob = word(R["b_" + w], m + 12.12, dur * .95, 1.05, 90, 500); L = int((dur * 1.35 + .35) * SR); o = np.zeros((L, 2)); lead = max(od, ob)
    def put(x, on, g, p): j = int((lead - on) * SR); k = min(len(x), L - j); a = (p + 1) * np.pi / 4; o[j:j + k] += x[:k, None] * g * np.array([np.cos(a), np.sin(a)]) * 1.41
    t = np.arange(len(d)) / SR; throat = .86 + .14 * np.sin(2 * np.pi * 27 * t); f = float(hz(m)); env = np.sqrt(np.convolve(d ** 2, np.ones(960) / 960, "same")); under = np.sin(2 * np.pi * f / 2 * t) * env * .9
    put(over(d * throat * 4, np.tanh) / 4, od, 1., -.06); put(hp(b, 260), ob, .34, .22); put(np.roll(hp(b, 260), 500), ob, .22, -.3); put(lp(under, 300), od, .55, 0.); return o, lead


def main():
    R = takes(); c, _ = sf.read(f"{H}/../continuous/{B.NAME}_CONTINUOUS.wav"); bar = 240 / B.BPM; cut = lambda a, z: c[int(round(a * bar * SR)):int(round(z * bar * SR))]; song = np.concatenate([cut(12, 16), cut(4, 8)]); N = len(song); six = bar / 16; v = np.zeros((N + SR, 2)); act = np.zeros(N + SR)
    for i, (b, st, w, n, d) in enumerate(SCORE):
        o, lead = number(R, w, nn(n), d, i); t = b * bar + st * six
        if d < .3: k = int((lead + 2.1 * six) * SR); o = o[:k]; q = int(.02 * SR); o[-q:] *= np.linspace(1, 0, q)[:, None]
        j = int((t - lead) * SR); x = o[max(-j, 0):]; j = max(j, 0); v[j:j + len(x)] += x; act[j:j + int((lead + d) * SR)] = 1
    v = v[:N]; act = np.convolve(act[:N], np.hanning(4800) / np.hanning(4800).sum(), "same"); r = np.random.default_rng(7); k = np.arange(int(1.6 * SR)) / SR; ir = np.stack([sosfilt(butter(2, [180, 3200], "band", fs=SR, output="sos"), r.standard_normal(len(k)) * np.exp(-k / .32)) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([fftconvolve(v[:, a], ir[:, a])[:N] for a in (0, 1)], 1)
    g = np.ones(N); z0, z1 = int((3 * bar + 12.3 * six) * SR), int(4 * bar * SR); g[z0:z1] = np.linspace(1, .0, z1 - z0) ** 1.5; g[z1:] = 0; v = v + wet * db(-13) * g[:, None]; v *= db(-10.5 - M.integrated_loudness(v[: int(3.8 * bar * SR)]))
    band = np.stack([sosfiltfilt(butter(2, [250, 4500], "band", fs=SR, output="sos"), song[:, a]) for a in (0, 1)], 1); y = (song - band * (1 - db(-7. * act))[:, None] + v) * db(-1.5); up = resample_poly(y, 4, 1, axis=0); hot = np.abs(up).max(1).reshape(-1, 4).max(1); lim = uniform_filter1d(minimum_filter1d(np.minimum(1, db(-1.9) / np.maximum(hot, 1e-9)), 385), 193); y = y * lim[:, None]
    sf.write(f"{H}/../COUNTDOWN_VOICE_TEST_ON_B.wav", y, SR, subtype="PCM_24"); sf.write(os.environ.get("CENSUS_TMP", "/tmp") + "/bird_dry.wav", v, SR, subtype="PCM_24"); print("countdown test %.2f s, %.1f LUFS, silence at %.2f s, drop at %.2f s" % (N / SR, M.integrated_loudness(y), 3 * bar + 12 * six, 4 * bar))
    W = os.path.expanduser("~/.cache/hms/models/sherpa-onnx-whisper-base")
    if os.path.isdir(W):
        import sherpa_onnx; Q = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f"{W}/base-encoder.int8.onnx", decoder=f"{W}/base-decoder.int8.onnx", tokens=f"{W}/base-tokens.txt", language="en")
        for nm, x in (("alone", v), ("with music", y)): q = resample_poly(x[: int(4 * bar * SR)].mean(1), 1, 3).astype(np.float32); s = Q.create_stream(); s.accept_waveform(16000, q / np.abs(q).max() * .8); Q.decode_stream(s); print("   recogniser,", nm + ":", s.result.text)
    x = v.mean(1); f0 = []
    for b, st, w, n, d in SCORE: i = int((b * bar + st * six + .04) * SR); s = parselmouth.Sound(x[i:i + int(min(d, .30) * .75 * SR)], SR).to_pitch_ac(time_step=.01, pitch_floor=55, pitch_ceiling=220).selected_array["frequency"]; s = s[s > 0]; f0.append("%s %+.0f" % (w, 1200 * np.log2(np.median(s) / hz(nn(n)))) if len(s) else w + " ?")
    print("   pitch against the written note, cents:", ", ".join(f0))


if __name__ == "__main__": main()
