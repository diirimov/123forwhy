"""
KURU V2 -- extra sampled voices: nyunga-nyunga mbira (Mozambique; VCSL, CC0), measured and retuned to equal
temperament (its own tuning is traditional, up to half a semitone off), plus thin wrappers around the V1
instruments (balafon, marimba, kalimba, drums, bass) so the score reads cleanly.
"""
import os, glob, pickle
import numpy as np
import soundfile as sf
import librosa
import common as C
import dsp as D
from dsp import SR
import instruments as I

_bank = {}


def nyunga():
    if "ny" in _bank:
        return _bank["ny"]
    cp = os.path.join(C.CACHE, "nyunga.pkl")
    if os.path.exists(cp):
        _bank["ny"] = pickle.load(open(cp, "rb"))
        return _bank["ny"]
    PC = C._PC
    files = sorted(glob.glob(os.path.join(C.VCSL, "Idiophones/Plucked Idiophones/Nyunga Nyunga, Mozambique, Low F/*.wav")))
    zones = []
    for p in files:
        lab = os.path.basename(p).split("_")[3]
        lm = 12 * (int(lab[-1]) + 2) + PC[lab[:-1]]          # labelled an octave low
        x, sr = sf.read(p, always_2d=True)
        m = x.mean(1)
        a = np.abs(m)
        i0 = int(np.argmax(a > 0.03 * a.max()))
        m = m[max(0, i0 - int(0.001 * SR)):]
        seg = m[int(0.04 * SR):int(0.6 * SR)]
        f0, _, _ = librosa.pyin(seg, fmin=120, fmax=1500, sr=SR, frame_length=4096)
        f = float(np.nanmedian(f0))
        mm = 69 + 12 * np.log2(f / 440)
        if abs(mm - lm) > 1.0:
            continue
        zones.append(dict(x=m.astype(np.float32), midi=mm, rms=float(np.sqrt(np.mean(m[:int(0.25 * SR)] ** 2)) + 1e-6)))
    pickle.dump(zones, open(cp, "wb"))
    _bank["ny"] = zones
    return zones


def mbira(midi, dur, vel, ring=0.5):
    zs = nyunga()
    z = min(zs, key=lambda z: abs(z["midi"] - midi) + (0.3 if z["midi"] < midi else 0))
    r = 2 ** ((midi - z["midi"]) / 12)
    x = z["x"].astype(np.float64)
    n_out = int(min(len(x) / r - 2, (dur + ring + 0.4) * SR))
    y = D.resample_play(x, r, n_out)
    t = np.arange(len(y)) / SR
    y *= np.where(t < dur, 1.0, np.exp(-(t - dur) / ring))
    k = int(0.004 * SR)
    y[-k:] *= np.linspace(1, 0, k)
    return y * vel * 0.05 / z["rms"]


# ---------------------------------------------------------------------------- extra kits (V1 kit loader untouched)
import samples as S
_k2 = {}
_PATS = {
    "cajon": {"slap": "Idiophones/Struck Idiophones/Cajon/Cajon_hit3_f_*", "slap_mp": "Idiophones/Struck Idiophones/Cajon/Cajon_hit3_mp_*",
              "tone": "Idiophones/Struck Idiophones/Cajon/Cajon_hit2_f_*"},
    "lshaker": {"shake": "Idiophones/Struck Idiophones/Shaker, Large/LShaker_Shake1*", "hit": "Idiophones/Struck Idiophones/Shaker, Large/LShaker_Hit*"},
}


def play_kit(kit, layer, vel=1.0, rr=None, pitch=0.0, damp=None):
    if kit not in _PATS:
        return I.play_kit(kit, layer, vel, rr, pitch, damp)
    if kit not in _k2:
        _k2[kit] = {k: [S.onset_trim(S.load(p, mono=False)) for p in sorted(glob.glob(os.path.join(C.VCSL, v) + ".wav"))]
                    for k, v in _PATS[kit].items()}
    xs = _k2[kit][layer]
    x = D.to_st(xs[int(I.rng().integers(len(xs))) if rr is None else rr % len(xs)])
    if pitch:
        r = 2 ** (pitch / 12)
        x = np.stack([D.resample_play(x[:, c], r) for c in range(2)], axis=1)
    return x / (np.abs(x).max() + 1e-9) * vel * 0.5


sampled = I.sampled
wood = I.wood
pluck = I.pluck
kora = I.kora
bounce_bass = I.bounce_bass
sub_boom = I.sub_boom
kick = I.kick
clap = I.clap
soft_hat = I.soft_hat
riser = I.riser
reverse_swell = I.reverse_swell
hum = I.hum
rng = I.rng
reseed = I.reseed
