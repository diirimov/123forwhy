"""
THE BLACK DEATH (1347) -- instruments added on top of the frozen Dancing Plague engine (engine.py).

New here
  gurdy_line()   hurdy-gurdy melody rendered as one wheel-bowed voice per phrase: the wheel never stops, the keys
                 change the pitch inside a continuous tone, and articulation comes from wheel accents
                 ("coup de poignet"), exactly how the instrument phrases. Additive (band-limited), no saturation,
                 pitch-synchronous wheel noise kept ~30 dB down (grit-safe).
  fiddle_clean() the DP bowed fiddle with the rosin/scrape noise removed (the Vampire grit lesson).
  church_bell()  tuned additive church bell: prime on the note, hum an octave below, minor-third tierce, quint,
                 nominal -- so a D bell rings the D-minor triad itself. Optional VCSL tubular-bell strike layer.
  carillon()     small, faster-decaying tuned bell for melodic doubling.
  Sampler        VCSL (CC0) recordings with every zone retuned by MEASURED pitch (labels are often an octave off):
                 Renaissance organ, soprano recorder, frame drum, tambourine, rope-tension snare, darbuka,
                 bass drum, solo claps.
Everything is deterministic (seeded).
"""
import glob
import json
import os

import numpy as np
import soundfile as sf
from scipy import signal

import engine as E
from engine import SR, filt, peq, shelf, mtof, smooth

HERE = os.path.dirname(os.path.abspath(__file__))
VCSL = os.environ.get("VCSL_DIR", os.path.expanduser("~/.cache/hms/VCSL"))
rng = np.random.default_rng(1347)


def reseed(seed):
    global rng
    rng = np.random.default_rng(seed)


# ============================================================================ hurdy-gurdy
def gurdy_line(notes, vel=1.0, bright=1.0, det_cents=0.9, accent=0.32, release=0.035, gap_cut=0.028,
               low_octave=False):
    """notes: list of (t, dur, midi, v) with t relative to the first note (seconds).
    Returns a mono buffer starting at notes[0].t."""
    notes = sorted(notes)
    t0 = notes[0][0]
    end = max(t + d for t, d, m, v in notes) - t0
    n = int((end + release + 0.06) * SR)
    t = np.arange(n) / SR
    f = np.zeros(n)
    amp = np.zeros(n)
    bump = np.zeros(n)
    for i, (tn, d, m, v) in enumerate(notes):
        a = int((tn - t0) * SR)
        nxt = notes[i + 1][0] - t0 if i + 1 < len(notes) else None
        legato_next = nxt is not None and (nxt - (tn - t0 + d)) < gap_cut
        b = int((nxt if legato_next else tn - t0 + d) * SR)
        b = min(max(b, a + 1), n)
        f[a:] = mtof(m) * (0.5 if low_octave else 1.0)
        # note envelope: 5 ms attack (or none when slurred), hold, release
        prev_end = (notes[i - 1][0] + notes[i - 1][1] - t0) if i > 0 else -1
        slurred = i > 0 and (tn - t0 - prev_end) < gap_cut
        att = int((0.002 if slurred else 0.006) * SR)
        env = np.ones(b - a) * v
        env[:att] *= np.linspace(0.35 if slurred else 0.0, 1, att)[: len(env[:att])]
        amp[a:b] = np.maximum(amp[a:b], env)
        r = int(release * SR)
        if not legato_next and b < n:
            k = min(r, n - b)
            amp[b:b + k] = np.maximum(amp[b:b + k], v * np.exp(-np.arange(k) / (0.012 * SR)))
        # wheel accent: a short swell in level and brightness at every key change
        k = min(int(0.09 * SR), n - a)
        bump[a:a + k] = np.maximum(bump[a:a + k], v * np.exp(-np.arange(k) / (0.028 * SR)))
        # repeated same pitch: the player lifts the wheel pressure for an instant
        if slurred and i > 0 and notes[i - 1][2] == m:
            k = int(0.018 * SR)
            amp[max(0, a - k):a] *= np.linspace(1, 0.45, min(k, a))
    # tangent strike: 7 ms glide between keys (keys, not fingers: fast and clean)
    k = int(0.007 * SR)
    f[f == 0] = f[f > 0][0]
    f = np.convolve(np.pad(f, (k, 0), mode="edge"), np.ones(k) / k, mode="valid")[:n]
    wheel = 1 + 0.0016 * np.sin(2 * np.pi * 2.3 * t + rng.uniform(0, 6)) + 0.0009 * filt(rng.normal(0, 1, n), "low", 12)
    amp = filt(amp, "low", 180)
    lvl = amp * (1 + accent * bump)
    br = np.clip(bright * (0.78 + 0.45 * bump), 0.4, 1.6)
    y = np.zeros(n)
    for s, (dc, sw) in enumerate(((0.0, 1.0), (det_cents, 0.4))):   # two chanterelles: the second faint
        # (a strong +-3 cent pair beats at 20-40 Hz in the upper partials = audible roughness, measured as grit)
        fs = f * wheel * 2 ** (dc / 1200) * (1 + 0.0007 * filt(rng.normal(0, 1, n), "low", 8))
        ph = 2 * np.pi * np.cumsum(fs) / SR + rng.uniform(0, 6)
        for h in range(1, 36):
            fh = fs * h
            lim = np.clip((0.43 * SR - fh) / (0.04 * SR), 0, 1)          # band-limit per sample
            if lim.max() <= 0:
                break
            # bowed (Helmholtz) slope, odd/even balance of the wheel contact point, brightness with accent
            a_h = sw * (1.0 / h ** 1.22) * (0.72 if h % 2 == 0 else 1.0) * br ** np.log2(h)
            y += a_h * lim * np.sin(h * ph + 0.37 * h * s)
    y *= 0.62
    # pitch-synchronous wheel noise (rosin), far down and soft-toned
    ph1 = 2 * np.pi * np.cumsum(f) / SR
    nz = filt(rng.normal(0, 1, n), "bp", (900, 4200)) * (0.5 + 0.5 * np.cos(ph1)) ** 6
    y += nz * 0.05
    for f0, g, q in ((620, 3.0, 1.3), (1500, 4.5, 1.5), (2900, 2.5, 1.6), (240, -2.0, 0.9)):
        y = peq(y, f0, g, q)
    y = shelf(y, 5200, -4.0)
    y = filt(y, "high", 170)
    return y * lvl * vel * 0.07


# ============================================================================ lute (lead doubling)
def lute2(m, dur, vel=1.0, bright=0.58):
    """DP lute with the second course detuned 0.9 cent instead of 3.8 (no roughness when doubling a lead)"""
    f = mtof(m) * 2 ** (rng.normal(0, 1.2) / 1200)
    ring = dur + 0.35
    x = E.ks(f, ring, bright, 0.9965) + 0.5 * E.ks(f * 1.00052, ring, bright * 0.92, 0.996)
    off = int(dur * SR)
    if off < len(x):
        x[off:] *= np.exp(-np.arange(len(x) - off) / (0.05 * SR))
    for f0, g, q in ((200, 3, 1.5), (420, 2, 2), (1300, 3, 1.4), (2900, 2, 1.0)):
        x = peq(x, f0, g, q)
    x = shelf(x, 3800, -8)
    return filt(x, "high", 80) * vel * 0.45


# ============================================================================ clean fiddle
def _bowed_clean(fn, dur, harm=36, vib=0.0055, att=0.03, rel=0.08, spic=False):
    n = int((dur + rel + 0.05) * SR); t = np.arange(n) / SR
    f = fn(t)
    ve = np.clip((t - 0.15) / 0.22, 0, 1)
    f = f * (1 + vib * ve * np.sin(2 * np.pi * 5.6 * t + rng.uniform(0, 6)))
    f = f * (1 + 0.0012 * filt(rng.normal(0, 1, n), "low", 20))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.zeros(n); fm = f.max()
    for h in range(1, harm + 1):
        if h * fm > SR * 0.4:
            break
        y += (1.0 / h) * np.sin(h * ph + rng.uniform(0, 6.28))
    if spic:
        e = np.minimum(1, t / 0.005) * np.exp(-t / max(0.05, dur * 0.55))
    else:
        e = E.adsr(n, att, 0.12, 0.86, rel, dur)
    y += filt(rng.normal(0, 1, n), "bp", (1200, 3500)) * 0.012 * e      # a breath of bow, no scrape
    return y * e


def fiddle_clean(m, dur, vel=1.0, spic=False, slide_from=None, stime=0.06, det=0.0):
    f1 = mtof(m) * 2 ** ((det + rng.normal(0, 1.5)) / 1200)
    if slide_from is not None:
        f0 = mtof(slide_from)
        fn = lambda t: f0 * (f1 / f0) ** smooth(np.clip(t / stime, 0, 1))
    else:
        fn = lambda t: np.full_like(t, f1)
    x = _bowed_clean(fn, dur, vib=0.002 if (spic or dur < 0.25) else 0.0055, spic=spic)
    for f0, g, q in ((290, 5, 2), (480, 2, 2.5), (1050, 3, 1.8), (2800, 2, 1.5)):
        x = peq(x, f0, g, q)
    x = shelf(x, 5000, -5)
    return filt(x, "high", 190) * vel * 0.085


# ============================================================================ bells
# ratios to the prime; amplitude; decay (s) for a ~D3 bell (scaled by size)
# Every partial is voiced inside D minor (for a D bell: D D F A D F G A D G Bb). A real casting's major-tenth
# partial (2.52) gives F# against the minor-third tierce: a false relation, so it is tuned to a minor tenth here.
BELL_P = [(0.5, 0.80, 7.5), (1.0, 0.70, 4.8), (2 ** (3 / 12), 0.52, 3.6), (2 ** (7 / 12), 0.20, 2.4),
          (2.0, 0.85, 2.9), (2 * 2 ** (3 / 12), 0.20, 1.6), (2 * 2 ** (5 / 12), 0.15, 1.3), (3.0 * 0.99887, 0.20, 1.1),
          (4.0, 0.16, 0.8), (4 * 2 ** (5 / 12), 0.07, 0.45), (4 * 2 ** (8 / 12), 0.04, 0.3)]


def church_bell(midi, vel=1.0, length=7.0, size=1.0, bright=1.0, strike_layer=False):
    """tuned church bell (prime = midi). size>1: bigger, slower bell. Returns stereo (n, 2)."""
    f = mtof(midi)
    n = int(length * SR); t = np.arange(n) / SR
    L = np.zeros(n); R = np.zeros(n)
    for r, a, d in BELL_P:
        fr = f * r
        if fr > 14000:
            continue
        d = d * size * (220 / max(f, 60)) ** 0.35
        a = a * (bright ** np.log2(max(r, 0.5) * 2) if r > 2 else a)
        beat = rng.uniform(0.25, 1.1)                      # doublet beating of a real casting
        L += a * np.sin(2 * np.pi * (fr - beat / 2) * t + rng.uniform(0, 6)) * np.exp(-t / d)
        R += a * np.sin(2 * np.pi * (fr + beat / 2) * t + rng.uniform(0, 6)) * np.exp(-t / d)
    strike = filt(rng.normal(0, 1, n), "bp", (250, 2400)) * np.exp(-t / 0.006) * 0.8      # clapper on bronze
    strike += np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.035) * 0.35   # the "dong" on the nominal
    strike += np.sin(2 * np.pi * f * 0.5 * t) * np.exp(-t / 0.09) * 0.25  # body thump on the hum
    st = np.stack([L + strike, R + strike * 0.9], 1)
    if strike_layer:
        tb = SMP.tubular(midi + 12, length)
        if tb is not None:
            k = min(len(tb), n)
            st[:k] += tb[:k] * 0.55
    att = np.minimum(1, t / 0.0015)[:, None]
    fade = np.clip((length - t) / 0.6, 0, 1)[:, None]
    st = st * att * fade
    st = filt(st, "high", 45)
    return shelf(st, 4500, -5.0) * vel * 0.085


def carillon(midi, vel=1.0, length=2.2):
    """small tuned bell for melodic doubling (climax). Few, gentle inharmonic partials."""
    f = mtof(midi)
    n = int(length * SR); t = np.arange(n) / SR
    y = np.zeros(n)
    for r, a, d in ((1.0, 1.0, 1.4), (2.0, 0.45, 0.8), (2 ** (3 / 12) * 2, 0.22, 0.6), (3.0, 0.12, 0.35),
                    (0.5, 0.25, 1.6), (4.2, 0.05, 0.18)):
        fr = f * r
        if fr < 15000:
            y += a * np.sin(2 * np.pi * fr * t + rng.uniform(0, 6)) * np.exp(-t / d)
    y += filt(rng.normal(0, 1, n), "bp", (1500, 6000)) * np.exp(-t / 0.002) * 0.3
    y *= np.minimum(1, t / 0.001) * np.clip((length - t) / 0.3, 0, 1)
    return shelf(y, 6000, -4) * vel * 0.06


# ============================================================================ VCSL sampler
def _resample_to48(x, sr):
    if sr == SR:
        return x
    g = np.gcd(SR, sr)
    return signal.resample_poly(x, SR // g, sr // g, axis=0)


class _Sampler:
    """lazy VCSL loader. Pitched zones are retuned by measured f0 (cached in pitch_cache.json)."""

    def __init__(self):
        self.cache = {}
        self.pc_path = os.path.join(HERE, "pitch_cache.json")
        self.pitch = json.load(open(self.pc_path)) if os.path.exists(self.pc_path) else {}
        self.rr = {}

    def load(self, path):
        if path not in self.cache:
            x, sr = sf.read(path, always_2d=True)
            x = _resample_to48(x.astype(np.float64), sr)
            if x.shape[1] == 1:
                x = np.repeat(x, 2, 1)
            self.cache[path] = x[:, :2]
        return self.cache[path]

    def files(self, pattern):
        fs = sorted(glob.glob(os.path.join(VCSL, pattern)))
        return fs

    def measured(self, path):
        key = os.path.relpath(path, VCSL)
        if key not in self.pitch:
            import librosa
            x = self.load(path).mean(1)
            a = int(0.12 * SR); seg = x[a:a + int(0.8 * SR)]
            if len(seg) < 4096:
                seg = x[: int(0.8 * SR)]
            fz, _, _ = librosa.pyin(seg.astype(np.float32), fmin=40, fmax=3000, sr=SR, frame_length=4096)
            fz = fz[~np.isnan(fz)]
            self.pitch[key] = float(librosa.hz_to_midi(np.median(fz))) if len(fz) else None
            json.dump(self.pitch, open(self.pc_path, "w"), indent=0, sort_keys=True)
        return self.pitch[key]

    def pick(self, pattern):
        fs = self.files(pattern)
        if not fs:
            return None
        i = self.rr.get(pattern, int(rng.integers(len(fs))))
        self.rr[pattern] = (i + 1 + int(rng.integers(0, 2))) % len(fs)
        return fs[i % len(fs)]

    def hit(self, pattern, vel=1.0, maxlen=None, rate=1.0):
        p = self.pick(pattern)
        if p is None:
            return None
        x = self.load(p)
        if rate != 1.0:
            idx = np.arange(0, len(x) - 1, rate)
            x = np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
        # trim leading silence so the transient lands on the grid
        env = np.abs(x).max(1); th = env.max() * 0.04
        s = max(0, int(np.argmax(env > th)) - 24)
        x = x[s:]
        if maxlen:
            k = int(maxlen * SR)
            x = x[:k].copy()
            r = min(len(x), int(0.03 * SR)); x[-r:] *= np.linspace(1, 0, r)[:, None]
        return x * vel

    def pitched(self, pattern_dir, midi, dur, vel=1.0, release=0.12, maxshift=7):
        """nearest measured zone in a folder, resampled to the exact pitch"""
        best = None
        for p in self.files(pattern_dir):
            m = self.measured(p)
            if m is None:
                continue
            d = abs(m - midi)
            if best is None or d < best[0]:
                best = (d, p, m)
        if best is None or best[0] > maxshift:
            return None
        _, p, m = best
        x = self.load(p)
        ratio = 2 ** ((midi - m) / 12)
        need = int((dur + release) * SR * ratio) + 2
        x = x[:need]
        idx = np.arange(0, len(x) - 1, ratio)
        y = np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
        k = int(dur * SR)
        if k < len(y):
            r = len(y) - k
            y[k:] *= np.exp(-np.arange(r) / (release / 3 * SR))[:, None]
        a = min(len(y), int(0.004 * SR)); y[:a] *= np.linspace(0, 1, a)[:, None]
        return y * vel

    # --- instruments
    def organ(self, midi, dur, vel=1.0, stop="8'"):
        return self.pitched(f"Aerophones/Edge-blown Aerophones/Renaissance Organ/{stop}/*.wav", midi, dur, vel,
                            release=0.35, maxshift=2)

    def recorder(self, midi, dur, vel=1.0):
        kind = "Staccato" if dur < 0.3 else "Sustain"
        y = self.pitched(f"Aerophones/Edge-blown Aerophones/Baroque Soprano Recorder/{kind}/*.wav", midi, dur, vel,
                         release=0.06 if kind == "Staccato" else 0.1, maxshift=3)
        if y is None:
            y = self.pitched("Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/*/*.wav", midi, dur, vel,
                             release=0.08, maxshift=3)
        return y

    def tubular(self, midi, length):
        y = self.pitched("Idiophones/Struck Idiophones/Tubular Bells 1/chimes_*3_ff_*.wav", midi, length - 0.2, 1.0,
                         release=0.4, maxshift=14)
        if y is None:
            return None
        return filt(y, "low", 3500)


SMP = _Sampler()

PERC = {
    "frame_open": "Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v*",
    "frame_mute": "Membranophones/Struck Membranophones/Frame Drum/HDrumS_HitMuted_v*",
    "frame_small": "Membranophones/Struck Membranophones/Frame Drum/HDrumS_Hit_v*",
    "tamb": "Idiophones/Struck Idiophones/Tambourine 1/Tamb1_Hit_v*",
    "tamb2": "Idiophones/Struck Idiophones/Tambourine 2/Tamb2_Hit_v*",
    "tamb_shake": "Idiophones/Struck Idiophones/Tambourine 2/Tamb2_Shake*",
    "rope_snare": "Membranophones/Struck Membranophones/Snare Drum, Rope Tension/Low/RopeSnare_low_sn_*",
    "rope_snare_hi": "Membranophones/Struck Membranophones/Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_*vl[34]*",
    "rope_ghost": "Membranophones/Struck Membranophones/Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_*vl1*",
    "darb_doum": "Membranophones/Struck Membranophones/Darbuka/Darbuka_1_*",
    "darb_tek": "Membranophones/Struck Membranophones/Darbuka/Darbuka_3_*",
    "darb_ka": "Membranophones/Struck Membranophones/Darbuka/Darbuka_4_*",
    "bass_drum": "Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v[57]*",
    "clap": "Idiophones/Struck Idiophones/Claps/SoloClap_vl[34]*",
}


def perc(name, vel=1.0, maxlen=None):
    return SMP.hit(PERC[name] + ".wav", vel, maxlen=maxlen)


def rev_swell(midi, dur, vel=1.0):
    """reversed church bell rising into a downbeat (no noise risers)"""
    b = church_bell(midi, 1.0, length=dur + 0.4, size=0.8, strike_layer=False)
    b = b[::-1][-int(dur * SR):]
    t = np.linspace(0, 1, len(b))[:, None]
    return b * t ** 1.6 * vel * 1.6
