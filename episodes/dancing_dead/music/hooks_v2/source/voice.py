"""Real people, cut into chops. A take is cleaned, tuned to a note (Praat PSOLA: the speaker's own vowel and throat are kept, the
inflection is kept in proportion), pushed forward like a produced vocal, and cut. No synthesis, no voice model."""
import os, functools, numpy as np, soundfile as sf, parselmouth as pm
from parselmouth.praat import call, run
from scipy.signal import resample_poly
from studio import SR, hp, lp, bp, filt, drive, fade, peak, hz, TAU, _ef, db, rng, punch
D = os.path.expanduser("~/.cache/hms/data"); LOCAL = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../samples/voices"))
CAST = {  # name: (file, language) ; the best of several hundred speakers per word, see cast.py
    "vem_m": ("pt/pt/clips/vem/common_voice_pt_21397489.opus", "pt"), "vem_m2": ("pt/pt/clips/vem/common_voice_pt_19564742.opus", "pt"), "vem_m3": ("pt/pt/clips/vem/common_voice_pt_19459765.opus", "pt"),
    "olha_f": ("pt/pt/clips/olha/common_voice_pt_20080956.opus", "pt"), "olha_f2": ("pt/pt/clips/olha/common_voice_pt_19798107.opus", "pt"), "olha_m": ("pt/pt/clips/olha/common_voice_pt_19496107.opus", "pt"),
    "vai_m": ("pt/pt/clips/vai/common_voice_pt_21765123.opus", "pt"), "vai_f": ("pt/pt/clips/vai/common_voice_pt_19486372.opus", "pt"),
    "mu": ("ha/ha/clips/mu/common_voice_ha_26869279.opus", "ha"), "tafi": ("ha/ha/clips/tafi/common_voice_ha_26869279.opus", "ha"), "tafi_f": ("ha/ha/clips/tafi/common_voice_ha_26716928.opus", "ha"), "mu_f": ("ha/ha/clips/mu/common_voice_ha_26703256.opus", "ha"), "tafi_3": ("ha/ha/clips/tafi/common_voice_ha_26874969.opus", "ha"), "tafi_4": ("ha/ha/clips/tafi/common_voice_ha_26838062.opus", "ha"), "tafi_5": ("ha/ha/clips/tafi/common_voice_ha_26878754.opus", "ha"), "mu_3": ("ha/ha/clips/mu/common_voice_ha_26870057__2.opus", "ha"), "mu2": ("ha/ha/clips/mu/common_voice_ha_26875363.opus", "ha"), "tafi2": ("ha/ha/clips/tafi/common_voice_ha_26875363.opus", "ha"), "kai": ("ha/ha/clips/kai/common_voice_ha_26720752.opus", "ha"), "zo": ("ha/ha/clips/zo/common_voice_ha_26837380.opus", "ha"), "zo2": ("ha/ha/clips/zo/common_voice_ha_26803574.opus", "ha"),
    "follow_f": ("sc/follow/a95dbfd4_nohash_1.wav", "en"), "follow_f2": ("sc/follow/94d370bf_nohash_3.wav", "en"),
    "happy_f": ("sc/happy/7e843da8_nohash_1.wav", "en"), "happy_f2": ("sc/happy/3e3b65eb_nohash_2.wav", "en"), "happy_m": ("sc/happy/9aa21fa9_nohash_0.wav", "en"),
}


@functools.lru_cache(maxsize=None)
def raw(name):
    """trimmed at the first sound of the word, consonant included -> (16 kHz mono)"""
    f = CAST[name][0]; p = f"{LOCAL}/{name}.wav"; p = p if os.path.exists(p) else f"{D}/{f}"; y, sr = sf.read(p); y = y if y.ndim == 1 else y.mean(1)
    if sr != 16000: y = resample_poly(y, 16000, sr)
    nz = np.where(np.abs(y) > 2e-4)[0]; y = y[nz[0]:nz[-1] + 1]; y = y / np.abs(y).max(); e = np.sqrt(np.convolve(y ** 2, np.ones(160) / 160, "same")); on = np.where(e > .045 * e.max())[0]; a = max(on[0] - 120, 0); b = min(on[-1] + 400, len(y)); y = y[a:b]; k = 80; y = y.copy(); y[:k] *= np.linspace(0, 1, k); y[-400:] *= np.cos(np.linspace(0, np.pi / 2, 400)) ** 2; return y


@functools.lru_cache(maxsize=None)
def say(name, midi=None, dur=None, keep=.45, form=0., rise=0., shift=0.):
    """midi: the note the vowel sits on (None = as spoken); keep: how much of the spoken melody survives; dur: seconds of the whole word;
    form: formant move in semitones (+ smaller / - bigger person); rise: extra semitones towards the end (a question)"""
    run("random_initializeWithSeedUnsafelyButPredictably (5489)")          # Praat dithers with a random seed; without this no two renders are the same
    y = raw(name); s = pm.Sound(y, 16000)
    if midi is not None or dur or rise:
        m = call(s, "To Manipulation", .005, 75, 500); pt = call(m, "Extract pitch tier"); n = call(pt, "Get number of points"); T = np.array([call(pt, "Get time from index...", i + 1) for i in range(n)]); F = np.array([call(pt, "Get value at index...", i + 1) for i in range(n)])
        if n:
            st = 12 * np.log2(F / np.median(F)); st = np.clip(st, -7, 7); base = midi if midi is not None else 69 + 12 * np.log2(np.median(F) / 440); u = (T - T[0]) / max(T[-1] - T[0], 1e-3); tgt = hz(base - form + st * keep + rise * u ** 2); call(pt, "Remove points between", 0, s.duration)
            for t, f in zip(T, tgt): call(pt, "Add point", float(t), float(f))
            call([pt, m], "Replace pitch tier")
        if dur: dt = call("Create DurationTier", "d", 0, s.duration); call(dt, "Add point", s.duration / 2, dur * 2 ** (form / 12) / s.duration); call([dt, m], "Replace duration tier")
        y = call(m, "Get resynthesis (overlap-add)").values[0]
    x = resample_poly(y, 3, 1)
    if form: n = int(len(x) / 2 ** (form / 12)); x = np.interp(np.arange(n) * 2 ** (form / 12), np.arange(len(x)), x)
    return front(x)


def front(x):
    """studio chain: rumble out, de-box, level, presence, and new top end above the telephone band made from the voice's own highs"""
    x = hp(x, 130); x = filt(x, "peak", 420, 1., -2.5); e = _ef(np.abs(x), .003, .06); g = (np.maximum(e, .03 * e.max()) / e.max()) ** -.45; x = x * g; x = filt(filt(x, "peak", 2900, .9, 4.), "highshelf", 5200, .7, 3.); x = drive(peak(x), 1.6, .05); a = hp(x, 3600, 3); ex = hp(np.abs(a) - np.mean(np.abs(a)), 6500, 3); x = x + .9 * ex; return fade(peak(x), .001, .008)


def cut(x, sec, r=.012): return fade(x[: int(sec * SR)], .0005, r)


def stutter(x, piece, times, gap=None):
    """the first `piece` seconds, `times` times, then the whole word"""
    gap = gap or piece; n = int(gap * SR); out = np.zeros(n * times + len(x)); p = cut(x, piece, .006)
    for i in range(times): out[i * n:i * n + len(p)] += p * (.72 + .28 * i / max(times, 1))
    out[n * times:] += x; return out


def understand(x, lang="pt"):
    """what a speech recogniser hears (x at 48 kHz)"""
    import sherpa_onnx as so
    M = os.path.expanduser("~/.cache/hms/models/sherpa-onnx-whisper-base"); r = so.OfflineRecognizer.from_whisper(encoder=f"{M}/base-encoder.int8.onnx", decoder=f"{M}/base-decoder.int8.onnx", tokens=f"{M}/base-tokens.txt", language=lang, task="transcribe", num_threads=3); s = r.create_stream(); m = x.mean(1) if x.ndim == 2 else x; s.accept_waveform(16000, resample_poly(np.pad(m, (9600, 24000)), 1, 3).astype(np.float32)); r.decode_stream(s); return s.result.text.strip()
