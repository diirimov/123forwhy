"""COTARD SYNDROME hook previews: instruments added on top of the TETANUS engine (dsp.py, instruments.py) and
the ALZHEIMER'S additions (alz_inst.py: music box, string ensemble, tape), all copied unchanged.

* honky_piano   the real VCSL Knight upright, slightly out of tune the way an old theatre piano is: every key
                has its own fixed offset (up to +/- `key_cents`), and each note is a two-string unison only
                `cents` apart, panned apart, so it shimmers slowly instead of beating fast (Hook A).
* sax_section   real VCSL tenor-saxophone staccato notes stacked into rootless chords with a few ms of
                spread and a few cents of detune per player: a small horn section for stabs (Hook A).
* gut_pluck     Karplus-Strong gut string with a soft finger excitation and a dark wooden body (Hook B).
* heart_lub     the soft, low "lub" thump that precedes the kick (Hook B's heartbeat groove).

No voices of any kind (house rule): every sound here is an instrument.
"""
import numpy as np
from scipy import signal
from dsp import SR, midi_hz, butter, filt, softclip, body_ir
from instruments import ks_string, hammer_exc, kick as synth_kick
import samples as S


def _place(out, x, t):
    i0 = int(round(t * SR))
    if i0 < 0:
        x = x[-i0:]
        i0 = 0
    i1 = min(i0 + len(x), len(out))
    if i1 > i0:
        out[i0:i1] += x[: i1 - i0]


def _gate(x, dur, rel):
    """damp a sampled note after `dur` s (piano damper / player stopping)"""
    nd = int(dur * SR)
    if nd < len(x):
        x = x.copy()
        r = len(x) - nd
        x[nd:] *= np.exp(-np.arange(r) / (rel * SR / 5.0))
    a = min(len(x), int(0.0008 * SR))
    return x


def key_offset(midi, key_cents):
    """a fixed, reproducible tuning error per key (cents)"""
    r = np.random.default_rng(int(round(midi * 7)) + 1931)
    return float(r.uniform(-key_cents, key_cents))


def honky_piano(notes, n, cents=3.0, key_cents=6.0, seed=1, layer_thr=0.62, damp=0.09, max_len=3.0, spread=0.32):
    """notes: {t, dur, midi, vel}. Returns stereo."""
    pno = S.inst("knight")
    rng = np.random.default_rng(seed)
    out = np.zeros((n + 4 * SR, 2))
    for nt in notes:
        lay = "hard" if nt["vel"] >= layer_thr else "soft"
        ko = key_offset(nt["midi"], key_cents)
        for side, c in ((-1.0, -cents / 2), (1.0, cents / 2)):
            x, rms = pno.note(nt["midi"] + (ko + c + rng.uniform(-0.5, 0.5)) / 100.0, lay, max_len=max_len)
            x = _gate(x, nt["dur"], damp) / (rms + 1e-6) * 0.08 * nt["vel"]
            th = (side * spread + 1) * np.pi / 4
            t = nt["t"] + rng.uniform(0.0, 0.0035)
            _place(out[:, 0], x * np.cos(th), t)
            _place(out[:, 1], x * np.sin(th), t)
    return out[:n]


def sax_section(stabs, n, seed=3, rel=0.05, spread=0.5):
    """stabs: {t, dur, notes[midi], vel}. Each chord tone is a separate 'player'. Returns stereo."""
    sx = S.inst("sax")
    rng = np.random.default_rng(seed)
    out = np.zeros((n + 2 * SR, 2))
    for sb in stabs:
        k = len(sb["notes"])
        for j, mi in enumerate(sorted(sb["notes"])):
            lay = "hard" if sb["vel"] > 0.8 else "soft"
            x, rms = sx.note(mi + rng.uniform(-4, 4) / 100.0, lay, max_len=sb["dur"] + rel * 3)
            x = _gate(x, sb["dur"], rel)
            a = int(0.003 * SR)
            x[:a] *= np.linspace(0, 1, a)
            x = x / (rms + 1e-6) * 0.05 * sb["vel"] * (1.0 if j == k - 1 else 0.82)   # lead player on top
            p = (j / max(k - 1, 1) - 0.5) * 2 * spread
            th = (p + 1) * np.pi / 4
            t = sb["t"] + rng.uniform(0.0, 0.009)
            _place(out[:, 0], x * np.cos(th), t)
            _place(out[:, 1], x * np.sin(th), t)
    out = filt(out, "hp", 140, 0.7)
    out = filt(out, "peak", 420, 1.0, -1.5)          # less honk
    out = filt(out, "peak", 1500, 0.9, 1.5)          # bite
    out = butter(out, "low", 9000)
    return out[:n]


GUT_BODY = body_ir(77, [(110, 0.03, 0.9), (205, 0.022, 1.0), (390, 0.014, 0.6), (700, 0.008, 0.35),
                        (1250, 0.005, 0.25)], n_rand=50, fmin=100, fmax=5000, decay=(0.004, 0.04),
                   length=0.2)


def gut_pluck_note(midi, vel, rng, t60=1.1, dark=0.55):
    f0 = float(midi_hz(midi))
    exc = hammer_exc(1.3 + 1.4 * dark, vel, rng, pos=0.17, f0=f0)       # wide = a soft fingertip
    exc = butter(exc, "low", 2600 - 1400 * dark, order=2)
    y = ks_string(f0 * 2 ** (rng.uniform(-2, 2) / 1200), min(t60 * 1.4, 2.4), exc,
                  t60=t60 * (330 / f0) ** 0.2, s=0.3 + 0.15 * dark)
    return y


def render_gut(notes, n, seed=11, t60=1.1, dark=0.55):
    rng = np.random.default_rng(seed)
    dry = np.zeros(n + 3 * SR)
    for nt in notes:
        y = gut_pluck_note(nt["midi"], nt.get("vel", 0.8), rng, nt.get("t60", t60), dark)
        nd = int(nt.get("dur", 9) * SR)
        if nd + int(0.06 * SR) < len(y):                  # fingers re-pluck/damp at the note end
            y = y.copy()
            y[nd:] *= np.exp(-np.arange(len(y) - nd) / (0.06 * SR / 5))
        _place(dry, y, nt["t"])
    wet = 0.5 * dry + 0.5 * signal.oaconvolve(dry, GUT_BODY)[: len(dry)]
    wet = filt(wet, "hp", 150, 0.7)
    wet = filt(wet, "highshelf", 5000, 0.7, -4)
    return wet[:n]


def heart_lub(vel, rng):
    """the first heart sound: a soft, round, low thump (no click), ~45-60 Hz with a little body at 110 Hz"""
    x = synth_kick(vel, rng, tail_hz=47.0, length=0.2)
    x = butter(x, "low", 260, order=4)
    n = len(x)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 112 * t) * np.exp(-t / 0.03) * 0.25 * vel
    return softclip(x * 1.1 + body, 1.1)


def degrit_ms(x, att_db, f0=1800.0):
    """degrit on mid/side: a detuned unison panned L/R only beats in the mono fold-down (phones), so the
    residual has to be found and removed where a mono listener hears it"""
    mid, side = (x[:, 0] + x[:, 1]) / 2, (x[:, 0] - x[:, 1]) / 2
    ms = degrit(np.stack([mid, side], axis=1), att_db, f0)
    return np.stack([ms[:, 0] + ms[:, 1], ms[:, 0] - ms[:, 1]], axis=1)


def degrit(x, att_db, f0=1800.0):
    """The house de-grit (copied from engine/audio/vampire_degrit/render.py, unchanged in method): STFT median
    separation into sustained partials (median along time) and clean transients (median along frequency);
    whatever is neither is the non-tonal haze (hammer/finger noise, inharmonic shimmer). Above f0 that residual
    is attenuated by att_db. Notes, rhythm and the low/mid body are untouched. x: stereo (n, 2)."""
    from scipy.signal import stft, istft
    from scipy.ndimage import median_filter
    a = 10 ** (-att_db / 20)
    y = np.zeros_like(x)
    for c in range(x.shape[1]):
        f, t, Z = stft(x[:, c], SR, nperseg=2048, noverlap=1536)
        M = np.abs(Z) + 1e-12
        H = median_filter(M, size=(1, 17))
        P = median_filter(M, size=(17, 1))
        K = np.minimum(np.maximum(H, P), M)
        R = M - K
        g = np.sqrt(K ** 2 + (a * R) ** 2) / M
        w = np.clip((f - f0 * 0.75) / (f0 * 0.5), 0, 1)[:, None]          # smooth band split
        g = 1 - w * (1 - g)
        _, yy = istft(Z * g, SR, nperseg=2048, noverlap=1536)
        y[:, c] = np.pad(yy, (0, max(0, len(x) - len(yy))))[:len(x)]
    return y
