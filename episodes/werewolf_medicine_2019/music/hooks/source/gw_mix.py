"""GUINEA WORM mix: the shared hook mix (mix.py) extended for the human voices (a copy of CATAPLEXY cp_mix.py with the
voice group keyed on track names starting with `vox`).

* Tracks named `vox*` form the VOICE group: their own short plate, never gated, never kick-ducked.
* `degrit` (dB or (dB, f0)) on a music track: the Vampire de-grit on that channel (mallet haze, gourd buzz).
* `ld` (dB) on a music track: it dips by up to that much under the voices (an envelope follower on the voice
  group, 5 ms attack, 140 ms release), so the instruments make room for the voices.
* song.mutes: the MUSIC bus (dry and its reverbs/delays) is silenced over each span, with 2 ms edges, while the
  voice group continues (version B's interruption).
* Stems: every track after its channel processing, plus `fx_music` and `fx_voice` (the reverb/delay returns),
  each with the same low-end mono fold as the bus, so the stems sum to the pre-master mix sample for sample.
"""
import numpy as np
from numba import njit
from dsp import SR, db, butter, filt, convolve_st, sidechain_env, make_ir
from synthcore import pingpong, tape, chorus
import mix as M


@njit(cache=True)
def _follow(v, a, r):
    out = np.zeros_like(v)
    e = 0.0
    for i in range(v.shape[0]):
        c = a if v[i] > e else r
        e = c * e + (1 - c) * v[i]
        out[i] = e
    return out


def _env_follow(x, att=0.005, rel=0.14):
    return _follow(np.abs(x), np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)))


def degrit(x, att_db, f0=1800.0):
    """Vampire Epidemic's de-grit (engine/audio/vampire_degrit/render.py), unchanged in method: STFT median
    separation into sustained partials (median along time) and clean transients (median along frequency); the
    residual that is neither (mallet/membrane haze, sample noise) is attenuated by att_db above ~f0. Notes,
    attacks and the body are untouched."""
    from scipy.signal import stft, istft
    from scipy.ndimage import median_filter
    a = db(-att_db)
    y = np.zeros_like(x)
    for c in range(x.shape[1]):
        f, t, Z = stft(x[:, c], SR, nperseg=2048, noverlap=1536)
        M = np.abs(Z) + 1e-12
        H = median_filter(M, size=(1, 17))
        P = median_filter(M, size=(17, 1))
        K = np.minimum(np.maximum(H, P), M)
        R = M - K
        g = np.sqrt(K ** 2 + (a * R) ** 2) / M
        w = np.clip((f - f0 * 0.75) / (f0 * 0.5), 0, 1)[:, None]
        g = 1 - w * (1 - g)
        _, yy = istft(Z * g, SR, nperseg=2048, noverlap=1536)
        y[:, c] = np.pad(yy, (0, max(0, len(x) - len(yy))))[:len(x)]
    return y


def _fold(y):
    lo = butter(y, "low", 120, order=4)
    return y - lo + lo.mean(axis=1, keepdims=True)


def mix(song, spec, delay_s, levels_only=False, pre=None):
    """levels_only: (THE WEREWOLF MEDICINE) returns just the processed tracks, without reverbs and mono fold, for balancing;
    pre: those tracks again (the chain is linear, so a track without tape only needs its gain)"""
    if M._IR is None:
        M._IR = M._irs()
    IR = M._IR
    voice_ir = make_ir(0.8, predelay=0.018, bright=0.9, seed=61, er_density=20, er_time=0.022, width=0.9)
    n = song.n
    kicks = sorted(song.kicks)
    voice = {k: v for k, v in song.tracks.items() if k.startswith("vox")}
    music = {k: v for k, v in song.tracks.items() if not k.startswith("vox")}
    # ---------------------------------------------------------------- voice group
    vdry = np.zeros((n, 2))
    vsend = np.zeros((n, 2))
    vdly = np.zeros((n, 2))
    stems = {}
    for name, x in voice.items():
        p = spec.get(name, spec.get("vox", {}))
        y = x * db(p.get("g", 0.0))
        y = butter(y, "high", p.get("hp", 110), order=2)
        for f0, q, gdb in p.get("eq", ((3200, 0.9, 1.5), (240, 1.0, -1.0))):
            y = filt(y, "peak", f0, q, gdb)
        vdry += y
        stems[name] = y
        vsend += y * db(p.get("plate", -15))
        if p.get("dly") is not None:
            vdly += y * db(p["dly"])
    vwet = convolve_st(vsend, voice_ir)
    if np.any(vdly):
        vwet += pingpong(vdly, delay_s, fb=0.3, lp=3800, hp=500) * 0.8
    vwet = butter(vwet, "high", 300, order=2)
    duck_key = _env_follow(vdry.mean(axis=1))
    ref = np.percentile(duck_key[duck_key > 1e-4], 95) if np.any(duck_key > 1e-4) else 1.0
    duck_key = np.clip(duck_key / (ref + 1e-9), 0, 1)
    # ---------------------------------------------------------------- music group
    sends = {k: np.zeros((n, 2)) for k in ("plate", "hall", "room", "dly")}
    dry = np.zeros((n, 2))
    sc_cache = {}
    for name, x in music.items():
        p = spec.get(name, {})
        if pre is not None and not p.get("tape") and not p.get("degrit"):
            y = pre[name] * db(p.get("g", 0.0))
            dry += y
            stems[name] = y
            for s in sends:
                if p.get(s) is not None:
                    sends[s] += y * db(p[s])
            continue
        y = x * db(p.get("g", 0.0))
        if p.get("degrit"):
            y = degrit(y, *p["degrit"]) if isinstance(p["degrit"], tuple) else degrit(y, p["degrit"])
        if p.get("hp"):
            y = butter(y, "high", p["hp"], order=2)
        if p.get("lp"):
            y = butter(y, "low", p["lp"], order=2)
        for f0, q, gdb in p.get("eq", ()):
            y = filt(y, "peak", f0, q, gdb)
        if p.get("tape"):
            y = tape(y, p["tape"])
        if p.get("chorus"):
            y = chorus(y, mix=p["chorus"], seed=sum(map(ord, name)) % 7)
        if p.get("sc"):
            # SOCIAL ANXIETY V2: "sc_key" names a song attribute holding the kick times this track ducks to (e.g. the
            # kicks a bass does NOT play with, so a bass note meant to punch together with a kick is not ducked)
            kl = sorted(getattr(song, p["sc_key"])) if p.get("sc_key") else kicks
            key = (p["sc"], p.get("rel", 0.14), p.get("sc_key"))
            if key not in sc_cache:
                sc_cache[key] = sidechain_env(kl, n, p["sc"], release=p.get("rel", 0.14), hold=0.006)
            y = y * sc_cache[key][:, None]
        if p.get("ld"):
            y = y * db(-p["ld"] * duck_key)[:, None]
        dry += y
        stems[name] = y
        for s in sends:
            if p.get(s) is not None:
                sends[s] += y * db(p[s])
    if levels_only:
        return None, stems
    wet = np.zeros((n, 2))
    for s in ("plate", "hall", "room"):
        if np.any(sends[s]):
            wet += convolve_st(sends[s], IR[s])
    if np.any(sends["dly"]):
        wet += pingpong(sends["dly"], delay_s, fb=0.38, lp=4200, hp=350) * 0.9
    wet = butter(wet, "high", 250, order=2)
    wet *= sidechain_env(kicks, n, 4.0, release=0.2)[:, None]
    # ---------------------------------------------------------------- the interruption (B)
    gate = np.ones(n)
    for a, b in song.mutes:
        i0, i1 = int(round(a * SR)), int(round(b * SR))
        e = int(0.002 * SR)
        gate[i0:i1] = 0.0
        gate[i0 - e:i0] = np.cos(np.linspace(0, np.pi / 2, e)) ** 2
        gate[i1:i1 + e] = np.sin(np.linspace(0, np.pi / 2, e)) ** 2
    if song.mutes:
        dry *= gate[:, None]
        wet *= gate[:, None]
        for k in music:
            stems[k] = stems[k] * gate[:, None]
    stems = {k: _fold(v) for k, v in stems.items()}
    stems["fx_music"] = _fold(wet)
    stems["fx_voice"] = _fold(vwet)
    out = _fold(dry + wet + vdry + vwet)
    return out, stems
