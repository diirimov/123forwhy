"""
THE KILLER LAKE (Lake Nyos, 1986) -- new instrument models for the three hook previews.

Added on top of the copied Kuru / Tetanus / Haunted-Dance engines (those files are unchanged except paths):

  guitar()      clean single-coil electric guitar (Makossa / highlife lead and rhythm parts):
                waveguide string (Tetanus `_ks`), pick-position comb, two-pickup comb blend, palm-mute
                option, slides/hammer-ons via a short pitch glide, clean amp (gentle asymmetric drive),
                closed-back cabinet EQ. No fizz above ~6 kHz.
  sax()         VCSL tenor saxophone (CC0), staccato and sustained zones measured with pYIN and resampled to
                the exact pitch (file names are not trusted), with a short fall option for brass-like accents.
  funk_bass()   finger-style electric bass: PolyBLEP saw through a plucked low-pass envelope, a sine
                fundamental, finger "thump", ghost-note option and pitch slides.
  roll_bass()   short rolling 16th bass for the 138 BPM version: round, pitch-stable, filter "pluck".
  bubble()      a musical CO2 bubble: a sine whose pitch rises as the bubble shrinks (Minnaert-style chirp),
                tuned to a scale note, soft and low-passed (no hiss).
  pad()         dark, slow-attack warm chord bed (detuned saws, low-passed at ~1.4 kHz) for harmonic undertone.
  impact()      a satisfying low impact: sub drop + VCSL bass-drum skin + soft room.
"""
import os, glob, pickle
import numpy as np
import soundfile as sf
import librosa
from scipy import signal

import hd_dsp as H
from hd_dsp import SR, midi_hz, svf_tv, butter, filt, softclip
import tet_inst as TI
import hd_inst as HI

VCSL = os.environ.get("VCSL_DIR", "/root/.cache/hms/VCSL")
CACHE = os.environ.get("LN_CACHE", os.path.expanduser("~/.cache/hms/leprosy_cache"))
os.makedirs(CACHE, exist_ok=True)


# ============================================================================ electric guitar
def _comb(x, d, g):
    if d < 1:
        return x
    y = x.copy()
    y[d:] -= g * x[:-d]
    return y


def guitar(midi, dur, vel=0.8, rng=None, mute=0.0, bright=1.0, pick=0.25, pickup=0.22, slide_from=None,
           slide_t=0.045, vib=0.0, ring=None):
    """one clean electric-guitar note (mono). mute 0..1 = palm mute amount."""
    rng = rng or np.random.default_rng()
    f0 = float(midi_hz(midi)) * 2 ** (rng.uniform(-3, 3) / 1200)
    ring = ring if ring is not None else (0.12 + 0.9 * (1 - mute))
    L = dur + min(ring, 0.6) + 0.05
    n = int(L * SR)
    # excitation: a short pick (sharper for bright), filtered noise + impulse
    w = max(int((0.0009 + 0.0012 * (1 - bright) + 0.0015 * mute) * SR), 3)
    e = np.hanning(2 * w)[:w][::-1] * (1.0 + 0.1 * rng.standard_normal(w))
    e = np.concatenate([[0.0], e])
    e = _comb(np.concatenate([e, np.zeros(int(SR / f0) + 4)]), int(pick * SR / f0), 0.9)
    t60 = (1.6 if mute < 0.5 else 0.25) * (330.0 / f0) ** 0.4 * (1 - 0.85 * mute)
    s = 0.08 + 0.35 * mute + 0.1 * (1 - bright)
    if slide_from is None and vib == 0:
        y = TI.ks_string(f0, L, e * vel, t60=max(t60, 0.04), s=min(s, 0.6))
    else:
        # pitch glide / vibrato: render at the base pitch and resample with a time-varying ratio
        y0 = TI.ks_string(f0, L * 1.2, e * vel, t60=max(t60, 0.04), s=min(s, 0.6))
        tt = np.arange(n) / SR
        semis = np.zeros(n)
        if slide_from is not None:
            semis += (slide_from - midi) * np.exp(-tt / (slide_t / 3))
        if vib:
            semis += (vib / 100) * np.sin(2 * np.pi * 5.6 * tt) * np.clip((tt - 0.12) / 0.15, 0, 1)
        ratio = 2 ** (semis / 12)
        pos = np.cumsum(ratio)
        pos = np.clip(pos, 0, len(y0) - 2)
        i = pos.astype(int)
        fr = pos - i
        y = y0[i] * (1 - fr) + y0[i + 1] * fr
    y = y[:n]
    # pickup position comb (neck/middle blend) -> the hollow "clean single-coil" colour
    y = 0.55 * _comb(y, int(pickup * SR / f0), 0.8) + 0.45 * _comb(y, int(0.11 * SR / f0), 0.8)
    t = np.arange(len(y)) / SR
    env = np.where(t < dur, 1.0, np.exp(-(t - dur) / (0.025 + 0.05 * (1 - mute))))
    env[:8] *= np.linspace(0, 1, 8)
    y = y * env
    return y


def guitar_amp(x, drive=1.4, bright=1.0):
    """clean amp + closed-back cab: HPF, gentle asymmetric drive, presence, low-pass at the cab roll-off"""
    y = butter(x, "high", 90)
    y = filt(y, "peak", 420, 0.8, -2.5)
    y = np.tanh(drive * y + 0.06) - np.tanh(0.06)
    y = y / max(np.tanh(drive), 1e-6)
    y = filt(y, "peak", 2400, 0.9, 1.0 * bright)
    y = filt(y, "peak", 900, 1.2, 1.5)
    y = butter(y, "low", 5200, order=4)
    return y


# ============================================================================ tenor saxophone (VCSL)
_SAX = {}


def _sax_bank(kind):
    if kind in _SAX:
        return _SAX[kind]
    cp = os.path.join(CACHE, f"sax_{kind}.pkl")
    if os.path.exists(cp):
        _SAX[kind] = pickle.load(open(cp, "rb"))
        return _SAX[kind]
    d = {"stac": "Staccato", "sus": "Non-Vibrato", "vib": "Vibrato"}[kind]
    files = sorted(glob.glob(os.path.join(VCSL, "Aerophones/Reed Aerophones/Tenor Saxophone", d, "*.wav")))
    zones = []
    for p in files:
        x, sr = sf.read(p, always_2d=True)
        m = x.mean(1)
        if sr != SR:
            m = librosa.resample(m, orig_sr=sr, target_sr=SR)
        a = np.abs(m)
        i0 = int(np.argmax(a > 0.04 * a.max()))
        m = m[max(0, i0 - int(0.001 * SR)):]
        seg = m[int(0.02 * SR):int(0.35 * SR)] if kind == "stac" else m[int(0.12 * SR):int(0.8 * SR)]
        if len(seg) < 2048:
            continue
        f0, vf, _ = librosa.pyin(seg, fmin=70, fmax=1200, sr=SR, frame_length=2048)
        if np.sum(~np.isnan(f0)) < 3:
            continue
        mm = 69 + 12 * np.log2(float(np.nanmedian(f0)) / 440)
        st = m[:int(0.12 * SR)] if kind == "stac" else m[int(0.1 * SR):int(0.5 * SR)]
        vl = 2
        b = os.path.basename(p)
        for k in (1, 2, 3):
            if f"_vl{k}_" in b:
                vl = k
        zones.append(dict(x=m.astype(np.float32), midi=float(mm), rms=float(np.sqrt(np.mean(st ** 2)) + 1e-6),
                          vl=vl, name=b))
    pickle.dump(zones, open(cp, "wb"))
    _SAX[kind] = zones
    return zones


def sax(midi, dur, vel=0.8, kind="stac", fall=0.0, scoop=0.0, rng=None):
    zs = _sax_bank(kind)
    want_vl = 1 if vel < 0.6 else 2
    cand = sorted(zs, key=lambda z: abs(z["midi"] - midi) + 0.4 * abs(z["vl"] - want_vl))
    z = cand[0]
    x = z["x"].astype(np.float64)
    n = int((dur + 0.08) * SR)
    t = np.arange(n) / SR
    semis = np.full(n, midi - z["midi"])
    if fall:
        semis -= fall * np.clip((t - dur * 0.55) / (dur * 0.45 + 1e-3), 0, 1) ** 2
    if scoop:
        semis -= scoop * np.exp(-t / 0.025)
    ratio = 2 ** (semis / 12)
    pos = np.cumsum(ratio)
    pos = np.clip(pos, 0, len(x) - 2)
    i = pos.astype(int)
    fr = pos - i
    y = x[i] * (1 - fr) + x[i + 1] * fr
    env = np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.02))
    y = y * env
    k = int(0.006 * SR)
    y[-k:] *= np.linspace(1, 0, k)
    return y * vel * 0.06 / z["rms"]


# ============================================================================ basses
def _saw(f, phase0=0.0):
    return TI._polyblep_saw(np.asarray(f, dtype=np.float64), phase0)


def funk_bass(midi, dur, vel=1.0, rng=None, ghost=False, slide_from=None, slide_t=0.05, tone=1.0, pop=False):
    """finger-style electric bass note (mono)."""
    rng = rng or np.random.default_rng()
    L = dur + 0.06
    n = int(L * SR)
    t = np.arange(n) / SR
    m = np.full(n, float(midi))
    if slide_from is not None:
        m += (slide_from - midi) * np.exp(-t / (slide_t / 3))
    f = midi_hz(m)
    # fixed phases: a random saw/sine phase relation changes the level of each note by several dB
    saw = _saw(f, 0.0)
    sine = np.sin(2 * np.pi * np.cumsum(f) / SR)
    if ghost:
        fc = 260 + 500 * np.exp(-t / 0.012)
        amp = np.minimum(t / 0.002, 1) * np.exp(-t / 0.035)
        y = svf_tv(saw, fc, 0.9, 0) * 0.8 + 0.4 * sine
        y *= amp
        return y * vel * 0.55
    fc = 180 + (900 + 1400 * pop) * tone * vel * np.exp(-t / (0.05 + 0.03 * pop)) + 160 * tone
    body = svf_tv(saw, fc, 1.1, 0)
    amp = np.minimum(t / 0.0025, 1) * (0.72 + 0.28 * np.exp(-t / 0.08)) * np.exp(-t / 1.4)
    nd = int(dur * SR)
    if nd < n:
        rel = np.clip(1 - (t[nd:] - t[nd]) / 0.035, 0, 1) ** 2
        amp[nd:] *= rel
    thump = butter(rng.standard_normal(int(0.012 * SR)), "band", [120, 900]) * np.exp(-np.arange(int(0.012 * SR)) / (0.002 * SR))
    y = softclip(body * 1.5, 1.3) * 0.62 + sine * 0.95
    y = y * amp
    y[:len(thump)] += thump * 0.18 * vel
    return y * vel


def roll_bass(midi, dur, vel=1.0, rng=None, open_=0.5):
    """short rolling 16th bass: pitch-stable saw+sub through a plucked filter; `open_` brightens it."""
    rng = rng or np.random.default_rng()
    L = dur + 0.03
    n = int(L * SR)
    t = np.arange(n) / SR
    f = np.full(n, float(midi_hz(midi)))
    saw = _saw(f, 0.0) * 0.6 + _saw(f * 1.004, 0.37) * 0.4
    sine = np.sin(2 * np.pi * f * t)
    fc = 140 + (500 + 1300 * open_) * np.exp(-t / 0.045)
    body = svf_tv(saw, fc, 1.25, 0)
    amp = np.minimum(t / 0.0015, 1)
    nd = int(dur * SR)
    if nd < n:
        amp[nd:] *= np.clip(1 - (t[nd:] - t[nd]) / 0.02, 0, 1)
    amp *= 0.8 + 0.2 * np.exp(-t / 0.05)
    y = softclip(body * 1.7, 1.4) * 0.55 + sine * 0.9
    return y * amp * vel


# ============================================================================ bubble (CO2)
def bubble(midi, vel=0.5, rng=None, size=1.0, L=None):
    """a pitched 'bloop': the frequency rises as the bubble shrinks; tuned so that it settles near `midi`"""
    rng = rng or np.random.default_rng()
    f_end = float(midi_hz(midi))
    tau = 0.018 + 0.03 * size
    L = L or (tau * 4.0 + 0.02)
    n = int(L * SR)
    t = np.arange(n) / SR
    f = f_end * (0.62 + 0.38 * (1 - np.exp(-t / (tau * 0.9))))       # rising chirp
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.minimum(t / 0.0015, 1) * np.exp(-t / tau)
    y = np.sin(ph) * env + 0.12 * np.sin(2 * ph) * env ** 2
    y = butter(y, "low", 3200)
    return y * vel * 0.5


# ============================================================================ pad (harmonic undertone)
def pad(midis, dur, vel=0.5, rng=None, cutoff=1400, attack=0.25, release=0.4):
    rng = rng or np.random.default_rng()
    L = dur + release + 0.05
    n = int(L * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for m in midis:
        for d in (-6, 0, 7):
            f = np.full(n, float(midi_hz(m)) * 2 ** (d / 1200))
            y += _saw(f, rng.uniform())
    y /= 3 * len(midis)
    y = butter(y, "low", cutoff, order=2)
    y = filt(y, "peak", 450, 0.8, -3)
    env = np.minimum(t / attack, 1)
    nd = int(dur * SR)
    if nd < n:
        env[nd:] *= np.exp(-(t[nd:] - t[nd]) / (release / 3))
    return y * env * vel


# ============================================================================ impact
def impact(vel=1.0, rng=None, f0=70.0, f1=33.0):
    rng = rng or np.random.default_rng()
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.16)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.5) * np.minimum(t / 0.002, 1)
    y = softclip(y * 1.4, 1.3)
    sk = HI.hit("tapan", 1.0, rng).mean(1)
    sk = butter(sk, "high", 60)
    m = min(len(sk), n)
    y[:m] += 0.6 * sk[:m] / (np.abs(sk).max() + 1e-9)
    return y * vel


# ============================================================================ extra VCSL kits (hats, timpani, woodblock)
_VK = {}
_VPATS = {
    "hh_c": "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitC_v*_Mid.wav",
    "hh_o": "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitO_rr*_Mid.wav",
    "hh_loose": "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitLoose_rr*_Mid.wav",
    "timp": "Membranophones/Struck Membranophones/Timpani 1/Hit/Timpani*_Hit_v4_rr*_Sum.wav",
    "wblock": "Idiophones/Struck Idiophones/Woodblock/wood_click_f_rr*.wav",
    "tapan": "Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v5_rr*_Sum.wav",
    # added for MEDIEVAL LEPROSY
    "rope": "Membranophones/Struck Membranophones/Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_Main_vl4_rr*.wav",
    "rope_mp": "Membranophones/Struck Membranophones/Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_Main_vl2_rr*.wav",
    "rope_gh": "Membranophones/Struck Membranophones/Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_Main_vl1_rr*.wav",
    "rope_lo": "Membranophones/Struck Membranophones/Snare Drum, Rope Tension/Low/RopeSnare_low_sn_Main_vl2_rr*.wav",
    "tom_m": "Membranophones/Struck Membranophones/Tom 2/Mallet/TomL_HitM_v4_rr*_Mid.wav",
    "tom_s": "Membranophones/Struck Membranophones/Tom 2/Stick/TomL_HitS_v4_rr*_Mid.wav",
}


def _vload(p):
    x, sr = sf.read(p, always_2d=True)
    if sr != SR:
        x = signal.resample_poly(x, SR, sr, axis=0)
    a = np.abs(x).max(1)
    i0 = int(np.argmax(a > 0.05 * a.max()))
    x = x[max(i0 - 24, 0):]
    fl = min(int(0.03 * SR), len(x) // 4)
    x[-fl:] *= np.linspace(1, 0, fl)[:, None]
    return x / (np.abs(x).max() + 1e-9)


def vkit(name):
    if name not in _VK:
        fs = sorted(glob.glob(os.path.join(VCSL, _VPATS[name])))
        assert fs, name
        zs = []
        for p in fs:
            x = _vload(p)
            f = None
            if name == "timp":
                m = x.mean(1)[int(0.03 * SR):int(0.6 * SR)]
                S = np.abs(np.fft.rfft(m * np.hanning(len(m)), 1 << 16))
                fr = np.fft.rfftfreq(1 << 16, 1 / SR)
                b = (fr > 70) & (fr < 220)
                f = float(fr[b][np.argmax(S[b])])
            zs.append(dict(x=x, f=f, name=os.path.basename(p)))
        _VK[name] = zs
    return _VK[name]


def vhit(name, vel=1.0, rng=None, lp=None, maxlen=None, midi=None):
    rng = rng or np.random.default_rng()
    zs = vkit(name)
    if midi is not None and zs[0]["f"]:
        ft = float(midi_hz(midi))
        z = min(zs, key=lambda z: abs(np.log2(z["f"] / ft)) + 0.02 * rng.random())
        r = ft / z["f"]
        x = np.stack([np.interp(np.arange(0, len(z["x"]) - 1, r), np.arange(len(z["x"])), z["x"][:, c])
                      for c in range(2)], axis=1)
    else:
        x = zs[int(rng.integers(len(zs)))]["x"].copy()
    if maxlen:
        m = int(maxlen * SR)
        if len(x) > m:
            x = x[:m].copy()
            fl = int(0.015 * SR)
            x[-fl:] *= np.linspace(1, 0, fl)[:, None]
    if lp:
        x = butter(x, "low", lp, order=4)
    return x * vel


def chorus_st(x, depth_ms=2.2, base_ms=9.0, rate=0.7, mix=0.35):
    """light stereo chorus for clean guitars (two modulated delays, opposite LFO phases)"""
    n = len(x)
    out = x.copy()
    t = np.arange(n) / SR
    for ch, ph in ((0, 0.0), (1, np.pi)):
        d = (base_ms + depth_ms * np.sin(2 * np.pi * rate * t + ph)) * 1e-3 * SR
        pos = np.arange(n) - d
        pos = np.clip(pos, 0, n - 2)
        i = pos.astype(int)
        fr = pos - i
        src = x[:, ch]
        out[:, ch] = (1 - mix) * src + mix * (src[i] * (1 - fr) + src[i + 1] * fr)
    return out
