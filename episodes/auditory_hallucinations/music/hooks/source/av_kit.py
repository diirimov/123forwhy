"""AUDITORY HALLUCINATIONS hooks: the new sounds and helpers (everything else is the house engine, unchanged).

* whisper()  - breath textures that work as percussion. Noise through moving vocal-tract-like formants with an
               inhale/exhale envelope. No words, no pitch, no speech synthesis: they read as "somebody is there".
* near()     - places a breath beside one ear (level + 0.6 ms arrival difference + a duller far ear).
* detuned()  - V2's pluck: concert harp + harpsichord lute stop recorded takes, two copies mistuned apart, and an
               optional pitch sag at the end of the note.
* spic / pizz / cpizz / bsn - VSCO-2 string and bassoon short notes.
* level()    - sets every track to the same measured loudness before the mix, so MIX gains are real balances.
"""
import numpy as np
import pyloudnorm as pyln
import kz_inst as K
import gw_inst as GW
import instruments as I
import samples as S
from dsp import SR, butter, filt, svf_tv, db, limiter_gain

TAU = 2 * np.pi
_F = {  # formant glide (start -> end, Hz), high-band share, attack, decay
    "ha": ((650, 1250, 2700), (820, 1500, 2900), 0.25, 0.018, 0.075),
    "sh": ((1900, 2900, 4300), (1700, 2600, 3900), 0.35, 0.012, 0.055),
    "ts": ((4200, 5600, 7200), (4600, 6000, 7600), 0.9, 0.002, 0.022),
    "ka": ((1500, 2300, 3300), (900, 1700, 2800), 0.35, 0.002, 0.045),
    "hu": ((420, 1000, 2300), (330, 850, 2200), 0.12, 0.03, 0.11)}


def whisper(kind, vel=1.0, seed=0, stretch=1.0, inhale=False):
    f0, f1, hi, att, dec = _F[kind]
    n = int((att + dec * 5) * stretch * SR)
    t = np.arange(n) / SR
    r = np.random.default_rng(4000 + seed)
    nz = r.standard_normal(n)
    u = np.clip(t / (dec * 2 * stretch), 0, 1)
    j = 2 ** (r.uniform(-1.5, 1.5) / 12)                   # another mouth each time
    y = np.zeros(n)
    for a, b, g, q in zip(f0, f1, (1.0, 0.8, 0.5), (4.0, 5.0, 5.0)):
        y += g * svf_tv(nz, (a + (b - a) * u) * j, q, 1)
    y = y / np.std(y) + hi * butter(nz, "band", [5000, 9500]) / 0.45
    env = np.minimum(t / (att * stretch), 1) ** 1.5 * np.exp(-np.maximum(t - att * stretch, 0) / (dec * stretch))
    if inhale:
        env = env[::-1].copy()
        k = int(0.006 * SR)
        env[-k:] *= np.linspace(1, 0, k)
    y = butter(butter(y * env, "high", 350), "low", 9500)
    return y / np.max(np.abs(y)) * vel


def near(y, side):
    """side -1 = left ear ... +1 = right ear -> stereo."""
    a = abs(side)
    d = int(0.0006 * a * SR)
    far = np.concatenate([np.zeros(d), butter(y, "low", 9000 - 5500 * a)])
    nr = np.concatenate([y, np.zeros(d)])
    out = np.stack([nr, far * db(-13 * a)], axis=1)
    return out if side < 0 else out[:, ::-1].copy()


def _ps(y, semis):
    """play y with a per-sample pitch offset (semitones)."""
    pos = np.cumsum(2 ** (semis / 12.0))
    pos = pos[pos < len(y) - 1]
    return np.interp(pos, np.arange(len(y)), y)


_LUTE = "Chordophones/Zithers/Harpsichord, English/Sustains/Lute/ZuckermannKitHarpsi_Lute_Sus_*.wav"


def lute(midi, dur, vel=1.0):
    zs = GW.lzones(_LUTE, r"_Sus_([A-G]#?)(\d)_rr", 12, lo=36, hi=100)
    return butter(GW._play(zs, midi, vel, max(dur, 0.12), 0.09), "high", 160)


def harp(midi, dur, vel=1.0):
    y = S.harp(midi, 1.0, length=max(dur, 0.16), release=0.16)
    r = np.sqrt(np.mean(y[: int(0.12 * SR)] ** 2)) + 1e-9
    return y / r * 0.22 * vel


def detuned(midi, dur, vel=1.0, cents=13.0, sag=0.0, seed=0):
    """stereo pluck: left copy flat, right copy sharp; sag = semitones the pitch droops through the note."""
    r = np.random.default_rng(seed)
    a, b = harp(midi, dur, vel), lute(midi, dur, vel * 0.55)
    n = max(len(a), len(b))
    y = np.zeros(n)
    y[:len(a)] += a
    y[:len(b)] += b
    t = np.arange(n) / SR
    out = []
    for sgn in (-1, 1):
        c = sgn * cents * r.uniform(0.85, 1.15) / 100
        wow = 0.05 * np.sin(TAU * 3.1 * t + sgn)
        s = c + wow * np.clip(t / 0.2, 0, 1) - sag * np.clip((t - 0.05) / max(dur, 0.1), 0, 1.3) ** 1.4
        out.append(_ps(y, s))
    m = min(map(len, out))
    L, R = out[0][:m], out[1][:m]
    return np.stack([L + 0.42 * R, R + 0.42 * L], axis=1) * 0.75


def glock(midi, dur, vel=1.0, cents=-20.0):
    y = S.tuned("glock", midi + cents / 100.0, vel, length=max(dur, 0.25))
    return butter(y, "low", 7500)


def _v(pat, lo=0, hi=127):
    return K.vset(K.V2, pat, lo=lo, hi=hi)


def spic(midi, dur, vel=1.0, idx=0):
    if midi >= 57:
        zs = _v("Strings/Violin Section/Spic/*.wav")
    else:
        zs = _v("Strings/Cello Section/spic/*.wav")
    return butter(K.vplay(zs, midi, min(dur, 0.16), vel, idx, release=0.05, tail=0.3), "high", 90) * 0.2


def pizz(midi, dur, vel=1.0, idx=0):
    return K.pizz_vln(midi, dur, vel, idx) * 0.2


def cpizz(midi, dur, vel=1.0, idx=0):
    return butter(K.vplay(_v("Strings/Cello Section/pizzT/*.wav"), midi, max(dur, 0.2), vel, idx, release=0.1), "high", 70) * 0.2


def bsn(midi, dur, vel=1.0, idx=0):
    return butter(K.vplay(_v("Woodwinds/Bassoon/stac/*.wav"), midi, dur, vel, idx, release=0.04, tail=dur + 0.14), "high", 70) * 0.2


def woodblock(vel=1.0, idx=0, pitch=0.0, length=0.14):
    y = S.hit("woodblock", idx, 1.0, length=length, decay=0.04, pitch=pitch)
    y = butter(butter(y, "high", 300), "low", 7500)
    return y / (np.max(np.abs(y)) + 1e-9) * vel


def claps(s, t, v, idx, wide=0.35, track="clap"):
    s.add(track, I.clap(v, idx=idx, synth=0.35, real=0.95, tail=0.085, tone=1200), t)
    s.add(track, S.hit("clap_solo", idx + 1, 0.6 * v, pitch=-0.8), t + 0.007, pan=-wide)
    s.add(track, S.hit("clap_solo", idx + 2, 0.55 * v, pitch=0.6), t + 0.013, pan=wide)


PERC = ("hat", "ohat", "shaker", "cabasa", "rim", "tamb", "cajon", "conga", "tom", "whisper", "crash")


def level(song, ref=-20.0, crest=None, pocket=None, until=0.0):
    """Every track to `ref` LUFS (gated, so sparse parts are measured while they play). Then the spikes of each
    track are caught on the track itself (`crest` = allowed peak over ref in dB, fast look-ahead limiter), so the
    master limiter never has to duck the groove. `pocket` = {track: dB} rides parts down before `until` seconds:
    the room for the spoken opening, and what makes the payoff land."""
    meter = pyln.Meter(SR)
    crest = crest or {}
    env = 0.5 - 0.5 * np.cos(np.pi * np.clip((np.arange(song.n) / SR - until + 0.03) / 0.028, 0, 1))
    for k, x in song.tracks.items():
        L = meter.integrated_loudness(x[: song.N])
        if np.isfinite(L):
            x = x * db(ref - L)
        x = x * limiter_gain(x, ref + crest.get(k, 20.0 if k in PERC else 13.0), lookahead=0.0015, release=0.03)[:, None]
        p = (pocket or {}).get(k, 0.0)
        song.tracks[k] = x * (db(p) + (1 - db(p)) * env)[:, None] if p else x
