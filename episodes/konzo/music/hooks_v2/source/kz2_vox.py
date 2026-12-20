"""KONZO V2 - the human voices (copied from the Guinea Worm hooks, gw_vox.py). REAL recordings only (no synthesis, no TTS).

Source: ../../samples/vox_cc0/ - eight short CC0 vocal one-shots (provenance in that folder's README.md):
  hey1  a male tenor shout "HEY!" (~G#4)            hey2  a male "AYY/HEY" chant (~D3, falling)
  yeah2 a male "ah - YEAH" (two syllables)           yeah1 a deep "oh yeah"
  letsgo1 a male "let's GO"                          woo1  a group of men shouting "WOO! ... woo!"
  chop1 a sung vocal-chop phrase ("ah" vowels, B3-E4) ooh1 a breathy crowd "ooh" (unpitched)

What is done to them (nothing else):
  * cut into syllables at measured boundaries (SEG), onset-trimmed with 3 ms of pre-roll, 4 ms fade-in and a
    15 ms fade-out, peak-normalised;
  * tuned to a chord tone with Rubber Band R3 and FORMANT PRESERVATION (the timbre stays the speaker's): the
    syllable's median voiced pitch (pYIN) is moved to the target note;
  * 'group' stacks: several copies, each from a different take where possible, a slightly different pitch
    (10-40 cents), a slightly different formant scale (a small resample after a formant-preserving shift, i.e. a
    'bigger' or 'smaller' throat), 6-32 ms apart, panned across the stereo field. This is how gang vocals are
    produced in the studio, and every layer is a human voice.
Results are cached in ~/.cache/hms/gw_vox (Rubber Band is deterministic, so rebuilds are identical).
"""
import os
import hashlib
import functools
import subprocess
import tempfile
import numpy as np
import soundfile as sf
import librosa
from scipy import signal
from dsp import SR, butter, filt

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, "..", "..", "samples", "vox_cc0"))
CACHE = os.path.expanduser("~/.cache/hms/gw_vox")

# syllable cuts (seconds in the original file), from the measured level/pitch timeline (README, 'voices')
SEG = {
    "hey_hi": ("hey1", 0.030, 0.400),      # tenor shout, ~G#4
    "hey_lo": ("hey2", 0.000, 0.260),      # 'ayy', ~D3 falling to G2
    "ah": ("yeah2", 0.000, 0.470),         # 'ah' (rising 120 -> 165 Hz)
    "yeah": ("yeah2", 0.490, 1.150),       # 'YEAH' (peak ~199 Hz)
    "ahyeah": ("yeah2", 0.000, 1.150),
    "go": ("letsgo1", 0.262, 0.560),       # 'GO' (115 -> 95 Hz)
    "woo": ("woo1", 0.000, 0.520),         # group 'WOO!' rising 474 -> 779 Hz
    "woo_b": ("woo1", 0.535, 1.000),       # the second, softer 'woo'
    "chop_a": ("chop1", 0.000, 0.342),     # sung 'ah' ~A#3
    "chop_b": ("chop1", 0.425, 0.830),     # glides A#3 -> C#4
    "chop_c": ("chop1", 0.845, 1.000),     # ~C#4 short
    "chop_d": ("chop1", 1.375, 1.528),     # ~C#4 short
    "chop_e": ("chop1", 1.560, 1.712),     # ~E4 short
    "ooh": ("ooh1", 0.000, 1.340),         # breathy crowd ooh (unpitched)
}


@functools.lru_cache(maxsize=None)
def _file(name):
    y, sr = sf.read(os.path.join(SRC, name + ".wav"), always_2d=True)
    y = y.mean(axis=1)
    if sr != SR:
        y = signal.resample_poly(y, SR // 100, sr // 100) if sr % 100 == 0 else librosa.resample(y, orig_sr=sr, target_sr=SR)
    return y


def _edges(y, fin=0.004, fout=0.015):
    y = y.copy()
    a, b = min(int(fin * SR), len(y)), min(int(fout * SR), len(y))
    if a > 1:
        y[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if b > 1:
        y[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return y


@functools.lru_cache(maxsize=None)
def syl(key):
    """A syllable: cut, onset-trimmed (3 ms pre-roll), edge-faded, peak 1.0."""
    f, a, b = SEG[key]
    y = _file(f)[int(a * SR): int(b * SR)]
    env = np.abs(y)
    sm = np.convolve(env, np.ones(96) / 96, "same")
    i0 = int(np.argmax(sm > 0.06 * sm.max()))
    y = y[max(0, i0 - int(0.003 * SR)):]
    y = _edges(y)
    return y / (np.max(np.abs(y)) + 1e-12)


@functools.lru_cache(maxsize=None)
def f0_midi(key):
    """Median voiced pitch (MIDI) of the syllable's loud part, or None if unpitched."""
    y = syl(key)
    f0, vf, _ = librosa.pyin(y, fmin=65, fmax=1000, sr=SR, frame_length=2048, hop_length=240)
    yp = np.pad(y, (240, 240 + 480 * 2))
    e = np.array([np.sqrt(np.mean(yp[i:i + 480] ** 2)) for i in range(0, 240 * len(f0), 240)])
    ok = (~np.isnan(f0)) & (e > 0.25 * e.max())
    if ok.sum() < 3:
        return None
    return float(librosa.hz_to_midi(np.median(f0[ok])))


@functools.lru_cache(maxsize=None)
def loud_midi(key):
    """Median voiced pitch of the frames within 3 dB of the syllable's peak level. For a gliding syllable (the
    rising 'ah', the 'WOO' whoop) this is the pitch the ear takes from it, where the plain median is pulled
    towards the quiet start of the glide."""
    y = syl(key)
    f0, _, _ = librosa.pyin(y, fmin=65, fmax=1000, sr=SR, frame_length=2048, hop_length=240)
    e = librosa.feature.rms(y=y, frame_length=2048, hop_length=240, center=True)[0][:len(f0)]
    m = librosa.hz_to_midi(f0)
    ok = (~np.isnan(m)) & (e > db_lin(-3.0) * e.max())
    if ok.sum() < 3:
        return f0_midi(key)
    return float(np.median(m[ok]))


def db_lin(d):
    return 10 ** (d / 20.0)


def _rb(y, semis):
    """Formant-preserving pitch shift with Rubber Band R3 (CLI), cached on disk."""
    if abs(semis) < 1e-4:
        return y
    os.makedirs(CACHE, exist_ok=True)
    h = hashlib.sha1(y.astype(np.float32).tobytes() + f"{semis:.4f}".encode()).hexdigest()[:20]
    p = os.path.join(CACHE, h + ".wav")
    if not os.path.exists(p):
        with tempfile.TemporaryDirectory() as td:
            i = os.path.join(td, "in.wav")
            sf.write(i, y, SR, subtype="FLOAT")
            subprocess.run(["rubberband", "-q", "-3", "-F", "-p", f"{semis:.4f}", i, p], check=True,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    out, _ = sf.read(p)
    return out[: len(y) + int(0.02 * SR)]


def _resample_shift(y, semis):
    """Plain resampling by a fraction of a semitone: shifts pitch AND formants together (a different throat)."""
    if abs(semis) < 1e-4:
        return y
    r = 2 ** (semis / 12.0)
    n = int(len(y) / r)
    return np.interp(np.arange(n) * r, np.arange(len(y)), y)


def voice(key, midi=None, shift=0.0, throat=0.0, gain=1.0, ref="median"):
    """One human voice: syllable `key` tuned so its median pitch (ref='median') or the pitch of its loudest part
    (ref='loud', for gliding syllables) lands on `midi` (or shifted by `shift` semitones if midi is None), with
    its formants scaled by `throat` semitones (+ = smaller/brighter)."""
    y = syl(key)
    m0 = loud_midi(key) if ref == "loud" else f0_midi(key)
    semis = shift if (midi is None or m0 is None) else (midi - m0)
    semis = float(np.clip(semis, -9.0, 9.0))
    y = _rb(y, semis - throat)
    y = _resample_shift(y, throat)
    y = _edges(y, 0.002, 0.012)
    return y * gain


def group(parts, seed=0, width=0.8, ref="median"):
    """Gang vocal. parts: list of (key, midi_or_None, gain). Each part becomes 2-3 voices with different
    pitch micro-offsets (cents), throats, delays and pans. Returns stereo, peak-normalised to 1."""
    r = np.random.default_rng(seed)
    layers = []
    for k, (key, midi, g) in enumerate(parts):
        nv = 2 if k == 0 else 1
        for j in range(nv):
            cents = r.uniform(-0.25, 0.25) if (k or j) else 0.0
            throat = r.choice([-0.7, -0.4, 0.35, 0.6]) if (k or j) else 0.0
            d = 0.0 if (k == 0 and j == 0) else r.uniform(0.006, 0.032)
            pan = 0.0 if (k == 0 and j == 0) else float(np.clip(r.uniform(-1, 1) * width, -0.9, 0.9))
            y = voice(key, None if midi is None else midi + cents,
                      shift=cents if midi is None else 0.0, throat=throat, gain=g * (1.0 if j == 0 else 0.7), ref=ref)
            layers.append((d, pan, y))
    n = max(int(d * SR) + len(y) for d, _, y in layers)
    out = np.zeros((n, 2))
    for d, pan, y in layers:
        i = int(d * SR)
        a = (pan + 1) * np.pi / 4
        out[i:i + len(y), 0] += y * np.cos(a)
        out[i:i + len(y), 1] += y * np.sin(a)
    return out / (np.max(np.abs(out)) + 1e-12)


def polish(y, hp=140.0, presence=2.5, air=2.0):
    """Light vocal EQ: rumble cut, a little presence (the MP3-preview sources are dull above 3 kHz)."""
    y = butter(y, "high", hp, order=2)
    y = filt(y, "peak", 3000, 0.8, presence)
    y = filt(y, "highshelf", 6500, 0.7, air)
    y = filt(y, "peak", 300, 1.0, -1.5)
    return y


def tame(y, depth_db=5.0, att=0.001, rel=0.02):
    """A peak compressor for a gang-vocal group (what a mix engineer puts on shouted vocals): the shout's first
    transient is held to `depth_db` below its raw peak by a gain computer with `att` look-ahead and `rel`
    release, then made up to the group's original RMS: the same loudness with ~3 dB less crest, so the master
    limiter no longer has to catch the consonant spike."""
    x = np.abs(y) if y.ndim == 1 else np.abs(y).max(axis=1)
    thr = x.max() * 10 ** (-depth_db / 20.0)
    r = np.exp(-1.0 / (rel * SR))
    env = np.empty_like(x)
    e = 0.0
    for i, v in enumerate(x):
        e = v if v > e else e * r + v * (1.0 - r)
        env[i] = e
    g = np.minimum(1.0, thr / np.maximum(env, 1e-9))
    la = max(1, int(att * SR))
    g = np.concatenate([g[la:], np.full(la, g[-1])])                       # look-ahead
    g = np.minimum(g, np.concatenate([np.ones(la), g[:-la]]))              # hold through the attack
    k = np.hanning(2 * la + 1)
    g = np.convolve(g, k / k.sum(), "same")
    z = y * (g if y.ndim == 1 else g[:, None])
    return z * np.sqrt(np.mean(y ** 2) / max(np.mean(z ** 2), 1e-12))


@functools.lru_cache(maxsize=None)
def anchor(key):
    """Seconds from the syllable's first sample to its perceptual hit (the smoothed level first reaching 50 % of
    its peak: the vowel onset). Voices are placed so that THIS point lands on the grid."""
    y = syl(key)
    sm = np.convolve(np.abs(y), np.ones(240) / 240, "same")
    return float(np.argmax(sm > 0.5 * sm.max()) / SR)


def put(song, track, y, t, key, gain=1.0, label=None, strength=2):
    """Place stereo/mono voice audio so that syllable `key`'s hit lands exactly at time t; log a cue."""
    song.add(track, y * gain, t - anchor(key))
    if label:
        song.cue(t, "VOX", label, strength)
