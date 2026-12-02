"""
FORGOTTEN GODS -- the voices.

Sampled (VCSL, CC0), all keyed by MEASURED pitch so they can be retuned to equal temperament:
  mbira()      mbira dzaVadzimu ("mbira of the ancestral spirits", Zimbabwe): the hook
  kalimba()    Tanzanian kalimba: the high sparkle an octave above
  vibes()      vibraphone, soft mallets (chord stabs) and bowed (halo pads)
  balafon()    West-African gourd xylophone (traditional mallet)
  saxello()    curved soprano sax: the human voice of the song (no singing, no chanting)

Synthesised:
  logdrum()    the bass: a pitched hollow 'log' with FM knock, wah filter and glides between notes
  kick()       deep, soft, round kick (not a club punch)
  cajon(), cabasa(), guiro(), ocean() are sample kits in song.py
"""
import glob, os, re, pickle
import numpy as np
import dsp as D
from dsp import SR, mtof, lp, hp, bp, peq, noise, adsr, resample_play, onepole_lp
import samples as S

V = S.VCSL
NOTE_ANY = re.compile(r"(?:^|[_ ])([A-G]#?)(\d)(?=[_.])")


class Measured:
    """multisample whose zones are keyed by measured pitch (yin on the steady part)"""

    def __init__(self, name, globs, fmin, fmax, t0=0.06, t1=0.5, name_oct=0, early=False):
        cp = os.path.join(S.CACHE_DIR, f"m_{name}.pkl")
        if os.path.exists(cp):
            with open(cp, "rb") as f:
                self.zones = pickle.load(f)
            return
        import librosa
        self.zones = {}
        for art, pat in globs.items():
            z = []
            for p in sorted(glob.glob(os.path.join(V, pat), recursive=True)):
                x = S.onset_trim(S.load(p), 0.02)
                seg = x[int(t0 * SR):int(t1 * SR)]
                if len(seg) < 4096:
                    seg = np.pad(x, (0, max(0, 4096 - len(x))))
                f0 = float(np.median(librosa.yin(seg, fmin=fmin, fmax=fmax, sr=SR, frame_length=4096)))
                X = np.abs(np.fft.rfft(seg * np.hanning(len(seg))))
                fr = np.fft.rfftfreq(len(seg), 1 / SR)
                sel = fr > fmin
                cands = [69 + 12 * np.log2(f0 / 440), 69 + 12 * np.log2(fr[sel][np.argmax(X[sel])] / 440)]
                mm = NOTE_ANY.search(os.path.basename(p).replace("pluck_Main_", "x_").replace("MainSpirit_", "x_"))
                if mm:
                    nom = 12 * (int(mm.group(2)) + 1) + S.PC[mm.group(1)] + name_oct
                    m = float(nom)
                    best = 9.0
                    for c in cands:          # keep the measured fine tuning when its pitch class agrees
                        k = round((c - nom) / 12)
                        dev = c - (nom + 12 * k)
                        if abs(dev) < 0.7 and abs(dev) < best:
                            best = abs(dev); m = nom + dev
                else:
                    m = cands[0]
                if early:          # what the ear hears: the pitch of the first 150 ms of the pluck
                    w = librosa.resample(x[int(0.02 * SR):int(0.16 * SR)], orig_sr=SR, target_sr=16000)
                    fe, ve, _ = librosa.pyin(w, fmin=librosa.midi_to_hz(m - 5), fmax=librosa.midi_to_hz(m + 5), sr=16000,
                                             frame_length=512, hop_length=64)
                    if ve.any():
                        me = float(np.nanmedian(librosa.hz_to_midi(fe[ve])))
                        if abs(me - m) < 1.2:
                            m = me
                pk = float(np.abs(x[:int(0.15 * SR)]).max())
                z.append(dict(path=p, midi=float(m), peak=pk, len=len(x) / SR))
            self.zones[art] = sorted(z, key=lambda d: d["midi"])
        with open(cp, "wb") as f:
            pickle.dump(self.zones, f)

    def pick(self, art, midi, rr=0):
        z = self.zones[art]
        d = np.array([abs(q["midi"] - midi) for q in z])
        best = np.argsort(d)
        # round-robin between the two nearest zones when both are within a tone
        if rr and len(best) > 1 and d[best[1]] <= 1.0:
            return z[best[rr % 2]]
        return z[best[0]]

    def audio(self, zone):
        return S.onset_trim(S.load(zone["path"]), 0.02)


_I = {}


def inst(name):
    if name in _I:
        return _I[name]
    P = "Idiophones/Plucked Idiophones/"
    Q = "Idiophones/Struck Idiophones/"
    if name == "mbira":
        o = Measured("mbira", {"n": P + "Mbira dzaVadzimu Nyamaropa, Zimbabwe, Low B/*.wav"}, 60, 1500, name_oct=12, early=True)
    elif name == "kalimba":
        o = Measured("kalimba", {"n": P + "Kalimba, Tanzania/*.wav"}, 60, 2500, name_oct=12, early=True)
    elif name == "vibes":
        o = Measured("vibes", {"soft": Q + "Vibraphone/Soft Mallets/Vibes_soft_*_v2_*.wav",
                               "bow": Q + "Vibraphone/Bowed/*.wav"}, 80, 2000, name_oct=12)
    elif name == "balafon":
        o = Measured("balafon", {"n": Q + "Balafon/Traditional Mallet/*_vl3_*.wav",
                                 "s": Q + "Balafon/Traditional Mallet/*_vl2_*.wav"}, 100, 1500, name_oct=12)
    elif name == "sax":
        R = "Aerophones/Reed Aerophones/Saxello/"
        o = Measured("sax", {"vib": R + "Vibrato/*_vl2_*.wav", "nv": R + "Non-Vibrato/*_vl3_*.wav",
                             "stac": R + "Staccato/*_vl2_*.wav"}, 100, 1200, name_oct=12)
    else:
        raise KeyError(name)
    _I[name] = o
    return o


def _render(I_, art, midi, dur, release, cents=None, rr=0, start=0.0):
    z = I_.pick(art, midi, rr)
    x = I_.audio(z)
    n = int((dur + release) * SR)
    r0 = 2 ** ((midi - z["midi"]) / 12)
    ratio = r0 if cents is None else r0 * 2 ** (cents[:n] / 1200)
    y = resample_play(x, ratio, n_out=n if cents is None else None, start=start)
    if len(y) < n:
        y = np.pad(y, (0, n - len(y)))
    y = y[:n] / (z["peak"] + 1e-9)
    R = int(release * SR)
    if R > 1:
        y[-R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 2
    return y


# =========================================================================== lamellophones / mallets
def mbira(midi, dur=0.6, vel=1.0, rr=0, release=0.08, buzz=0.25):
    """one mbira key. The bottle-cap buzz (deze) is reinforced with a gated rattle on the attack."""
    y = _render(inst("mbira"), "n", midi, dur, release, rr=rr) * 0.4 * vel
    if buzz:
        n = len(y)
        t = np.arange(n) / SR
        env = np.abs(onepole_lp(np.abs(y), 30.0))
        rat = bp(noise(n), 3200, 1.0) * env * (0.6 + 0.4 * np.exp(-t / 0.15))
        y = y + rat * buzz * 0.9
    return y


def kalimba(midi, dur=0.5, vel=1.0, rr=0, release=0.08):
    return _render(inst("kalimba"), "n", midi, dur, release, rr=rr) * 0.35 * vel


def vibes(midi, dur=1.0, vel=1.0, art="soft", release=0.25, motor=0.0, motor_hz=5.5):
    y = _render(inst("vibes"), art, midi, dur, release) * 0.3 * vel
    if art == "bow":
        y *= 0.035         # bowed samples swell from silence: their attack peak is not their level
    if motor:
        t = np.arange(len(y)) / SR
        y *= 1 - motor * (0.5 + 0.5 * np.sin(2 * np.pi * motor_hz * t))
    return y


def balafon(midi, dur=0.4, vel=1.0, rr=0, release=0.05, soft=False):
    return _render(inst("balafon"), "s" if soft else "n", midi, dur, release, rr=rr) * 0.35 * vel


# =========================================================================== saxello
def saxello(notes, total, vel=1.0, seed=0):
    """legato phrase. notes: [(t_rel, dur, midi, opts)] where opts is a dict:
       scoop (cents from below), fall (cents at the end), vib (cents), bend_to (semitones, glides
       into the next pitch over the last 30% of the note), art ('vib'|'nv'|'stac')."""
    n_tot = int((total + 0.4) * SR)
    out = np.zeros(n_tot)
    I_ = inst("sax")
    r = np.random.default_rng(seed)
    for i, (t, d, m, o) in enumerate(notes):
        art = o.get("art", "vib" if d > 0.45 else ("stac" if d < 0.16 else "nv"))
        rel = 0.06 if art != "stac" else 0.03
        n = int((d + rel) * SR)
        tt = np.arange(n) / SR
        c = np.zeros(n)
        if o.get("scoop"):
            c += o["scoop"] * np.exp(-tt / 0.05)
        if o.get("fall"):
            q = np.clip((tt - d * 0.7) / (d * 0.3 + rel), 0, 1)
            c += o["fall"] * q ** 2
        if o.get("bend_to") is not None:
            q = np.clip((tt - d * 0.7) / (d * 0.3), 0, 1)
            c += o["bend_to"] * 100 * (q ** 2 * (3 - 2 * q))
        if o.get("vib") and art != "vib":
            ramp = np.clip((tt - 0.15) / 0.3, 0, 1)
            c += o["vib"] * ramp * np.sin(2 * np.pi * 5.2 * tt + r.uniform(0, 6))
        drift = onepole_lp(r.standard_normal(n), 2.0); drift = drift / (np.abs(drift).max() + 1e-9) * 4
        y = _render(I_, art, m, d, rel, cents=c + drift, start=(0.03 * SR if o.get("slur") else 0.0))
        if o.get("slur"):
            k = int(0.015 * SR); y[:k] *= np.linspace(0, 1, k)
        a = int(t * SR)
        mm = min(n, n_tot - a)
        out[a:a + mm] += y[:mm] * o.get("v", 1.0)
    # body: a touch of breath and a soft high cut so it sits like a real horn in a room
    out = hp(out, 140)
    out = peq(out, 2400, -2.0, 1.0)
    out = lp(out, 9000)
    return out * 0.22 * vel


# =========================================================================== log drum (the bass)
def logdrum(notes, total, vel=1.0):
    """amapiano-style log drum line, rendered as ONE continuous oscillator so glides are real.
    notes: [(t_rel, dur, midi, v, glide_to_midi_or_None)]"""
    n = int((total + 0.6) * SR)
    pitch = np.zeros(n)
    amp = np.zeros(n)
    strike = np.zeros(n)
    idx = np.zeros(n)
    cur = notes[0][2]
    pitch[:] = cur
    for (t, d, m, v, g) in notes:
        a = int(t * SR)
        L = int((d + 0.25) * SR)
        b = min(n, a + L)
        tt = np.arange(b - a) / SR
        p = m + 7.0 * np.exp(-tt / 0.012)          # the stick 'pops' the pitch on impact
        if g is not None:
            q = np.clip((tt - d * 0.45) / (d * 0.55), 0, 1)
            p = p + (g - m) * (q ** 1.5)
        pitch[a:b] = p
        pitch[b:] = p[-1]
        decay = 0.18 + 0.35 * min(d, 0.6)
        e = np.exp(-tt / decay) * (1 - np.exp(-tt / 0.0015))
        e *= np.clip((d + 0.2 - tt) / 0.05, 0, 1)
        amp[a:b] = np.maximum(amp[a:b] * 0.35, e * v)
        strike[a:b] = np.maximum(strike[a:b], np.exp(-tt / 0.03) * v)
        idx[a:b] = np.maximum(idx[a:b], np.exp(-tt / 0.06) * v)
    f = mtof(pitch)
    ph = 2 * np.pi * np.cumsum(f) / SR
    # FM hollow-log tone: modulator at 2x, index follows the strike
    y = np.sin(ph + (0.25 + 1.3 * idx) * np.sin(2 * ph)) * amp
    y = y + 0.55 * np.sin(ph) * amp           # keep the fundamental strong (sub weight)
    # 'wah' of the log: low-pass opening with each strike
    fc = 220 + 1100 * strike
    y = D.tv_lp(y, fc, 1.6, block=32)
    knock = bp(noise(n), 1100, 2.5) * strike ** 6 * 0.35
    y = np.tanh(1.7 * (y + knock)) / np.tanh(1.7)
    return y * vel * 0.6


def kick(vel=1.0):
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    f = 43 + 85 * np.exp(-t / 0.04) + 60 * np.exp(-t / 0.004)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.32) * (1 - np.exp(-t / 0.002))
    body = np.tanh(1.5 * body) / np.tanh(1.5)
    thump = lp(noise(n), 220) * np.exp(-t / 0.012) * 0.35
    return (body + thump) * vel * 0.85
