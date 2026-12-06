"""
KURU V2 -- the laughter, as a musical instrument.

Source: three performed laughter recordings supplied by the user for this track (laughs_src/):
  contagious_giggle.wav     -> PLAYFUL   : a bright, breathy female giggle, ~20 "hee" pulses (C#4-F#4)
  uncontrollable_laugh.wav  -> ENERGETIC + UNSETTLING : falling "ha-ha-ha", slow tired "haa.. haa..",
                               a gasp, a high wheeze (~Bb5), and two hysterical bursts on D5 / E5-D5-C#5-B4-Bb4
  group_laugh.wav           -> CROWD     : a small group laughing (+ a few low male "ha"s at the end)

Nothing here is synthesised. Syllables are cut at the measured energy valleys (20-35 dB deep), keep their own
breath and decay, are placed so that their ATTACK (not the file start) sits on the grid, and are only ever
nudged in pitch when they are already within ~1 semitone of a chord tone (plain resampling, no formant
processing, no vocoder). Most uses are completely unshifted.
"""
import os
import numpy as np
import soundfile as sf
from scipy import signal
import common as C
import dsp as D
from dsp import SR

FILES = {"G": "contagious_giggle.wav", "U": "uncontrollable_laugh.wav", "C": "group_laugh.wav"}

# name: (file, start s, end s, f0 Hz or None)   -- boundaries from the measured energy valleys
SYL = {
    # ---- PLAYFUL giggle
    "g_in": ("G", 0.06, 0.482, None),           # the little intake of breath before the giggle
    "g1": ("G", 0.480, 0.600, 281), "g2": ("G", 0.600, 0.730, 308), "g3": ("G", 0.730, 0.906, 326),
    "g4": ("G", 0.906, 1.086, 371), "g5": ("G", 1.086, 1.252, 323), "g6": ("G", 1.252, 1.426, 323),
    "g7": ("G", 1.426, 1.570, 298), "g8": ("G", 1.570, 1.728, 288), "g9": ("G", 1.728, 1.882, 253),
    "g10": ("G", 1.882, 2.062, 284), "g11": ("G", 2.062, 2.230, 241),
    "g12": ("G", 2.230, 2.362, None), "g13": ("G", 2.362, 2.514, None), "g14": ("G", 2.514, 2.676, None),
    "g17": ("G", 2.730, 2.842, None), "g18": ("G", 2.842, 2.994, None), "g19": ("G", 2.994, 3.170, None),
    # ---- ENERGETIC (uncontrollable, first run: up and down)
    "u4": ("U", 0.610, 0.768, 470), "u5": ("U", 0.768, 0.946, 556), "u7": ("U", 0.946, 1.152, 606),
    "u8": ("U", 1.152, 1.398, 560), "u11": ("U", 1.398, 1.608, 531), "u12": ("U", 1.608, 1.788, 429),
    "u13": ("U", 1.788, 1.940, 417),
    # ---- UNSETTLING: slow, tired "haa.. haa.." (C#4)
    "u14": ("U", 1.940, 2.234, 281), "u15": ("U", 2.234, 2.468, 283), "u16": ("U", 2.468, 2.704, 278),
    "u17": ("U", 2.704, 2.916, 280), "u18": ("U", 2.916, 3.200, 281), "u19": ("U", 3.200, 3.454, 255),
    "u_gasp": ("U", 3.454, 4.664, None),         # the breath after it
    "u_wheeze": ("U", 4.664, 5.748, 951),        # high hysterical wheeze, ~Bb5
    # ---- ENERGETIC / HYSTERICAL burst on D5
    "u22": ("U", 5.748, 5.892, 414), "u23": ("U", 5.892, 6.056, 487), "u25": ("U", 6.056, 6.204, 572),
    "u26": ("U", 6.204, 6.342, 598), "u28": ("U", 6.342, 6.528, 598), "u30": ("U", 6.528, 6.676, 589),
    "u31": ("U", 6.676, 6.954, 569),
    # ---- HYSTERICAL falling run E5 D5 D5 C#5 B4 Bb4 (+ tail)
    "u39": ("U", 7.588, 7.864, 589), "u41": ("U", 7.864, 8.000, None), "u42": ("U", 8.000, 8.180, 646),
    "u43": ("U", 8.180, 8.360, 572), "u44": ("U", 8.360, 8.528, 572), "u45": ("U", 8.528, 8.722, 540),
    "u46": ("U", 8.722, 8.962, 500), "u50": ("U", 8.962, 9.064, 477),
    "u_tail": ("U", 9.064, 11.40, None),
    # ---- CROWD
    "c_burst": ("C", 0.18, 2.06, None),          # the group bursts out laughing
    "c_mid": ("C", 5.50, 6.36, None),            # second wave
    "c_wane": ("C", 2.06, 4.20, None),
    # low male "ha"s (F3 / E3)
    "m89": ("C", 8.112, 8.222, 152), "m90": ("C", 8.222, 8.346, 172), "m93": ("C", 8.460, 8.568, 173),
    "m94": ("C", 8.568, 8.686, 177), "m96": ("C", 8.762, 8.846, 160), "m97": ("C", 8.846, 9.008, 161),
    "m98": ("C", 9.008, 9.160, 153),
}
# phrases (natural timing, never chopped)
PHR = {
    "giggle_full": ("G", 0.06, 3.75, None),
    "giggle_short": ("G", 0.06, 1.43, None),     # breath + 5 hee's
    "ha_run": ("U", 0.60, 1.95, None),           # ha-HA-HA-ha-ha-ha (up then down)
    "tired": ("U", 1.94, 3.46, None),            # haa.. haa.. haa.. (slow, C#4)
    "gasp_wheeze": ("U", 3.46, 5.75, None),      # breath in .. high wheeze
    "burst_d5": ("U", 5.75, 6.96, None),         # hysterical ha-ha-ha on D5
    "falling": ("U", 7.59, 9.30, None),          # E5-D5-C#5-B4-Bb4 falling hysteria
    "falling_tail": ("U", 7.59, 11.4, None),
    "crowd": ("C", 0.18, 2.10, None),
    "crowd_long": ("C", 0.18, 4.40, None),
}

_src = {}


def src(k):
    if k not in _src:
        x, sr = sf.read(os.path.join(C.LAUGH_DIR, FILES[k]), always_2d=True)
        x = x.astype(np.float64)
        if sr != SR:
            g = np.gcd(sr, SR)
            x = signal.resample_poly(x, SR // g, sr // g, axis=0)
        x = D.hp(x, 70)                            # rumble only; the voice itself is untouched
        _src[k] = x
    return _src[k]


def _cut(spec, pre=0.008, post=0.0, fo=0.014):
    f, a, b, _ = spec
    x = src(f)
    i0 = max(0, int((a - pre) * SR))
    i1 = min(len(x), int((b + post) * SR))
    y = x[i0:i1].copy()
    k = min(len(y) // 4, int(0.004 * SR))
    y[:k] *= np.linspace(0, 1, k)[:, None]
    k = min(len(y) // 3, int(fo * SR))
    y[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
    return y


def _attack(y):
    """offset (s) from chop start to its perceptual attack (envelope first reaches 40 % of its peak)"""
    e = np.convolve(np.abs(y).max(axis=1), np.ones(96) / 96, "same")
    return int(np.argmax(e > 0.4 * e.max())) / SR


def _rms(y):
    e = np.abs(y).max(axis=1)
    core = y[e > 0.25 * e.max()]
    return float(np.sqrt(np.mean(core ** 2)) + 1e-9)


def _shift(y, semis):
    if abs(semis) < 0.05:
        return y
    r = 2 ** (semis / 12)
    return np.stack([D.resample_play(y[:, c], r) for c in range(2)], axis=1)


def snap_semis(f0, allowed_pcs, max_shift=1.05):
    """smallest shift (<= max_shift semitones) that puts f0 on one of the allowed pitch classes; 0 if none"""
    if f0 is None or not allowed_pcs:
        return 0.0
    m = 69 + 12 * np.log2(f0 / 440)
    ds = [pc + 12 * round((m - pc) / 12) - m for pc in allowed_pcs]
    bd = min(ds, key=abs)
    return bd if abs(bd) <= max_shift else 0.0


def chop(name, snap=None, max_shift=1.05, length=None, post=0.0, fo=0.014, semis=None):
    """return (stereo audio, attack offset s, applied shift) for a syllable or phrase"""
    spec = SYL.get(name) or PHR[name]
    y = _cut(spec, post=post, fo=fo)
    if length is not None and len(y) > int(length * SR):
        y = y[:int(length * SR)].copy()
        k = min(len(y) // 3, int(fo * SR))
        y[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
    sh = semis if semis is not None else (snap_semis(spec[3], snap, max_shift) if snap else 0.0)
    y = _shift(y, sh)
    return y, _attack(y), sh


# reference loudness per family, so a velocity of 1.0 means the same thing for every chop
REF = {"G": 0.085, "U": 0.085, "C": 0.07}


def place(track, name, t, vel=1.0, pan=None, snap=None, max_shift=1.05, length=None, post=0.0, fo=0.014,
          semis=None, align="attack", throw=0.0, label=None, until=None):
    """put a laugh chop/phrase on `track` so its attack lands at time t (until: hard end time, s).
    throw>0 also feeds the echo bus."""
    y, att, sh = chop(name, snap, max_shift, length, post, fo, semis)
    if until is not None:
        L = int((until - (t - att)) * SR)
        if 0 < L < len(y):
            y = y[:L].copy()
            k = min(L // 3, int(0.012 * SR))
            y[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
    spec = SYL.get(name) or PHR[name]
    g = REF[spec[0]] / _rms(y) * vel if name in SYL else REF[spec[0]] / _rms(y) * vel * 0.9
    t0 = t - (att if align == "attack" else 0.0)
    C.add(track, y * g, t0, pan=pan)
    if throw:
        C.add("lthrow", y * g * throw, t0, pan=pan)
    C.LAUGH_HITS.append(t)
    if label:
        C.ev(t, "laugh", label, 2)
    return t0, len(y) / SR


def seq(track, names, times, vel=1.0, snap=None, pan=None, gap=0.006, throw=0.0, vels=None, pans=None,
        label=None, max_shift=1.05):
    """a rhythmic run of syllables: each is trimmed so it never overlaps the next one's attack"""
    for k, (nm, t) in enumerate(zip(names, times)):
        until = None
        if k + 1 < len(times):
            until = times[k + 1] - 0.02 - gap        # next chop's own lead-in starts ~20 ms before its attack
        v = vel * (vels[k] if vels else 1.0)
        p = pans[k] if pans else pan
        place(track, nm, t, v, p, snap, max_shift, until=until,
              throw=throw if k == len(names) - 1 else throw * 0.3, label=label if k == 0 else None)
