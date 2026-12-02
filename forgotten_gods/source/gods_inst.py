"""
FORGOTTEN GODS -- instruments added on top of the shared engine (dsp / samples / instruments / extra_inst).

  Measured        multisampled pitched instrument whose zones are keyed by MEASURED pitch (VCSL names
                  are often an octave off, and the dan tranh is tuned to its own pentatonic scale)
  lead()          the temple flute: baroque alto recorder body + clay ocarina layer + breath, with
                  ney-style scoops, grace notes, mordents, trills and controllable vibrato
  dantranh()      sampled Vietnamese zither (plucked, vibrato, tremolo): the 'ancient lute' colour
  harp()          sampled folk harp (light: Manichaean arpeggios)
  chime()         sampled hand chimes (light bells)
  aulos()         synthesised double-pipe aulos (Cybele's instrument): melody pipe + drone pipe,
                  reed buzz, nasal bore formants
  kick()          modern dance kick tuned to A
  bass()          groovy plucked bass: sine core + filtered saturated saw with a filter 'bounce'
  reese()         dark detuned-saw bass (the darkness of Manichaeism, the cave of Mithras)
  sub808()        long sub boom with a pitch dive (impacts)
  stone()         resonant stone percussion (modal synthesis: inharmonic slab modes + grit)
  dark_pad()      low detuned pad (modern glue under the ritual)
  noise_riser(), downlifter(), reverse()   transitions
"""
import glob, os, re, pickle
import numpy as np
from scipy.ndimage import uniform_filter1d
import dsp as D
from dsp import SR, mtof, lp, hp, bp, peq, hs, ls, noise, pink, adsr, resample_play, rng, onepole_lp
import samples as S
import instruments as I
import extra_inst as W

V = S.VCSL


# =========================================================================== measured multisample
NOTE_ANY = re.compile(r"(?:^|[_ ])([A-G]#?)(\d)(?=[_.])")


class Measured:
    def __init__(self, name, globs, fmin, fmax, t0=0.08, t1=0.6):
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
                if "_rel" in os.path.basename(p):
                    continue
                x = S.onset_trim(S.load(p), 0.02)
                seg = x[int(t0 * SR):int(t1 * SR)]
                if len(seg) < 4096:
                    seg = x[:max(4096, len(x))]
                f0 = float(np.median(librosa.yin(seg, fmin=fmin, fmax=fmax, sr=SR, frame_length=4096)))
                m = 69 + 12 * np.log2(f0 / 440)
                mm = NOTE_ANY.search(os.path.basename(p))
                if mm:      # snap the octave to the name when the name's pitch class agrees with the measurement
                    nom = 12 * (int(mm.group(2)) + 1) + S.PC[mm.group(1)]
                    k = round((m - nom) / 12)
                    if abs(m - (nom + 12 * k)) < 0.6:
                        m = nom + 12 * k + (m - (nom + 12 * k))
                pk = np.abs(x[:int(0.2 * SR)]).max()
                sus = x[int(0.15 * SR):int(0.6 * SR)]
                rms = np.sqrt(np.mean(sus ** 2)) if len(sus) > 1000 else pk * 0.3
                z.append(dict(path=p, midi=float(m), f0=f0, peak=float(pk), rms=float(rms), len=len(x) / SR))
            self.zones[art] = sorted(z, key=lambda d: d["midi"])
        with open(cp, "wb") as f:
            pickle.dump(self.zones, f)

    def pick(self, art, midi, prefer_down=True):
        z = self.zones[art]
        # resampling down sounds more natural than up (formants), so prefer a zone at/above the note
        d = [abs(q["midi"] - midi) + (0.4 if (prefer_down and q["midi"] < midi - 0.3) else 0) for q in z]
        return z[int(np.argmin(d))]

    def audio(self, zone):
        return S.onset_trim(S.load(zone["path"]), 0.02)


_I = {}


def inst(name):
    if name in _I:
        return _I[name]
    A = "Aerophones/Edge-blown Aerophones/"
    if name == "oca":
        o = Measured("oca", {"sus": A + "Ocarina, Typical/Sustains/Sus/*.wav",
                             "vib": A + "Ocarina, Typical/Sustains/SusVib/*.wav",
                             "ssus": A + "Ocarina, Small/Sustain/*.wav",
                             "stac": A + "Ocarina, Small/Staccato/*.wav"}, 300, 2400)
    elif name == "dantranh":
        B = "Chordophones/Zithers/Dan Tranh/"
        o = Measured("dantranh", {"f": B + "Normal/*_f_1.wav", "ff": B + "Normal/*_ff_1.wav",
                                  "vib": B + "Vibrato/*_vib_ff_1.wav", "trem": B + "Tremolo/*_Trem_1.wav"}, 90, 1400)
    elif name == "harp":
        o = Measured("harp", {"v3": "Chordophones/Composite Chordophones/Folk Harp/*_v3_RR1.wav",
                              "v2": "Chordophones/Composite Chordophones/Folk Harp/*_v2_RR1.wav"}, 50, 1800)
    elif name == "chime":
        o = Measured("chime", {"sus": "Idiophones/Struck Idiophones/Hand Chimes/*.wav"}, 200, 2400)
    else:
        raise KeyError(name)
    _I[name] = o
    return o


def _play(I_, art, midi, dur, release, cents=None, start=0.0):
    z = I_.pick(art, midi)
    x = I_.audio(z)
    r0 = 2 ** ((midi - z["midi"]) / 12)
    n = int((dur + release) * SR)
    ratio = r0 if cents is None else r0 * 2 ** (cents[:n] / 1200)
    y = resample_play(x, ratio, n_out=n if cents is None else None, start=start)
    if len(y) < n:
        y = np.pad(y, (0, n - len(y)))
    return y[:n], z


def _rel(y, release):
    R = int(release * SR)
    if R > 1 and len(y) > R:
        y[-R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 2
    return y


# =========================================================================== the temple flute
def _ocarina(midi, dur, vel, cents, release, art):
    I_ = inst("oca")
    if art is None:
        art = "stac" if dur < 0.16 else ("vib" if dur > 0.6 else "sus")
    if art == "stac" and midi < 70:
        art = "sus"
    y, z = _play(I_, art, midi, dur, release, cents)
    ref = np.sqrt(np.mean(I_.audio(z)[int(0.02 * SR):int(0.12 * SR)] ** 2)) + 1e-9
    return y / ref * 0.12 * vel


def lead(midi, dur, vel=1.0, scoop=0.0, scoop_t=0.06, vib=0.0, trill=None, grace=None, mordent=False,
         release=0.06, oca=0.55, rec=1.0, breath=0.5, which="alto", fall=0.0, slur=False):
    """one note of the temple flute (mono).
    grace: semitone offset of a quick grace note sounding in the first 45 ms (ney ornament)
    mordent: quick down-and-back turn on the attack"""
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    c = I._cents_curve(n, scoop=scoop, scoop_t=scoop_t, vib=vib, fall=fall, trill=trill, drift=3.0)
    if grace is not None:
        g = np.clip(1 - (t - 0.038) / 0.012, 0, 1)
        c += grace * 100 * g
    if mordent:
        w = ((t > 0.035) & (t < 0.075)).astype(float)
        c += -100 * onepole_lp(w, 120)
    y = np.zeros(n)
    if rec:
        R = S.inst(which)
        art = "stac" if (dur < 0.12 and not slur) else ("vib" if (dur > 0.55 and "vib" in R.zones and vib == 0) else "sus")
        z = R.pick(art, midi)
        xs = R.audio(z)
        ratio = mtof(midi) / z["f0"] * 2 ** (c / 1200)
        yr = resample_play(xs, ratio, start=(0.045 * SR if slur else 0.0))
        R_ = int(release * SR)
        w = xs[int(0.012 * SR):int(0.11 * SR)]
        yr = yr / (np.sqrt(np.mean(w ** 2)) + 1e-9) * 0.12 * vel * (1.0 + 0.012 * (midi - 76))
        y += yr[:n] * rec if len(yr) >= n else np.pad(yr, (0, n - len(yr))) * rec
    if oca and midi >= 68:
        y += _ocarina(midi, dur, vel, c, release, None) * oca
    if breath:
        e = adsr(n, 0.015, 0.06, 0.35, release) * (1 + 1.5 * np.exp(-t / 0.03))
        b = bp(noise(n), 1800 + 900 * (midi - 72) / 12, 0.7) + 0.6 * bp(noise(n), 5200, 1.2)
        y += b * e * breath * 0.018 * vel
    env = np.ones(n)
    if slur:
        k = int(0.012 * SR); env[:k] = np.linspace(0, 1, k)
    y *= env
    return _rel(y, release)


# =========================================================================== plucked strings / bells
def dantranh(midi, dur, vel=1.0, art="ff", release=0.08, bend=0.0, bend_t=0.12):
    """dan tranh pluck. bend: semitones of a left-hand press bend arriving after bend_t (the
    characteristic sliding pitch of East-Asian zithers)."""
    I_ = inst("dantranh")
    n = int((dur + release) * SR)
    cents = None
    if bend:
        t = np.arange(n) / SR
        cents = bend * 100 * np.clip((t - 0.02) / bend_t, 0, 1) ** 1.5
    y, z = _play(I_, art, midi, dur, release, cents)
    y = y / (z["peak"] + 1e-9) * 0.3 * vel
    return _rel(y, release)


def harp(midi, dur, vel=1.0, release=0.3, layer="v3"):
    I_ = inst("harp")
    y, z = _play(I_, layer, midi, dur, release)
    y = y / (z["peak"] + 1e-9) * 0.3 * vel
    return _rel(y, release)


def chime(midi, dur=2.5, vel=1.0, release=0.6):
    I_ = inst("chime")
    y, z = _play(I_, "sus", midi, dur, release)
    y = y / (z["peak"] + 1e-9) * 0.3 * vel
    return _rel(y, release)


# =========================================================================== aulos (double pipe)
def aulos(notes, total, vel=1.0, seed=0, drone=None, drone_gain=0.5, vib=10, bright=1.0, legato=0.9):
    """notes: [(t_rel, dur, midi, v)]. drone: midi of the second pipe (a held drone) or None."""
    y = W.shawm(notes, total, vel, seed=seed, vib=vib, vib_rate=5.2, legato=legato, bright=0.6 * bright)
    # warmer, older bore than the Tudor shawm: less 2.5k bite, more 'cane' body around 900 Hz, a nasal 1.6k
    y = peq(y, 900, 3.0, 1.2)
    y = peq(y, 1600, 2.5, 3.0)
    y = peq(y, 3000, -3.0, 1.2)
    y = lp(y, 6000)
    if drone is not None:
        dn = [(0.0, total, drone, 1.0)]
        z = W.shawm(dn, total, vel * drone_gain, seed=seed + 50, vib=3, legato=1.0, bright=0.4)
        z = lp(peq(z, 900, 2.0, 1.2), 3500)
        # the drone pipe breathes with the player: it dips when the melody pipe tongues
        m = min(len(y), len(z))
        y = y[:m] + z[:m]
    return y


# =========================================================================== modern low end
def kick(vel=1.0, tune=45.0, decay=0.2, punch=1.0, click=1.0):
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    f = tune + (260 - tune) * np.exp(-t / 0.024) + 70 * np.exp(-t / 0.0025)
    ph = 2 * np.pi * np.cumsum(f) / SR
    amp = np.exp(-t / decay) * (1 - np.exp(-t / 0.0006))
    amp *= 1 - 0.45 * np.clip((t - 0.14) / 0.18, 0, 1)
    body = np.sin(ph) * amp
    body = np.tanh(body * 2.8 * punch) / np.tanh(2.8 * punch)
    knock = np.sin(2 * np.pi * 120 * t) * np.exp(-t / 0.03) * 0.28
    tok = (bp(noise(n), 3200, 1.3) * np.exp(-t / 0.005) * 0.32 + np.sin(2 * np.pi * 1300 * t) * np.exp(-t / 0.01) * 0.1) * click
    y = body + knock + tok
    return y * vel * 0.92


def bass(midi, dur, vel=1.0, bright=1.0, release=0.03, sub=1.0, bounce=1.0):
    """plucked dance bass: sine sub + saturated saw through a bouncing filter envelope"""
    f = mtof(midi)
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    fc = f * 2 ** ((35 * np.exp(-t / 0.01)) / 1200)
    ph = 2 * np.pi * np.cumsum(fc) / SR
    core = np.sin(ph) * sub
    K = int(min(48, (SR / 2.4) / f))
    saw = sum(np.sin(k * ph) / k * (-1) ** k for k in range(2, K + 1))
    dark = lp(saw, 160, 0.9)
    brt = lp(saw, 160 + 1400 * bright * vel, 1.6)
    k = np.exp(-t / (0.055 * bounce))
    y = core + 0.9 * (dark + (brt - dark) * k)
    env = adsr(n, 0.003, 0.08, 0.75, release)
    y = np.tanh(2.2 * y * env) / np.tanh(2.2)
    y = peq(y, 2 * f, 2.0, 1.2)
    y = y + bp(np.tanh(5 * y), 900, 1.0) * 0.05 * bright
    return y * vel * 0.5


def reese(midi, dur, vel=1.0, release=0.05, cutoff=420.0, drive=2.5, seed=0, motion=1.0):
    """dark detuned saw bass with a slowly moving filter (the sound of darkness)"""
    f = mtof(midi)
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    r = np.random.default_rng(seed)
    y = np.zeros(n)
    K = int(min(40, (SR / 2.4) / (f * 1.02)))
    for det in (-14, 0, 13):
        ph = 2 * np.pi * np.cumsum(np.full(n, f * 2 ** (det / 1200))) / SR + r.uniform(0, 6)
        y += sum(np.sin(k * ph) / k for k in range(1, K + 1))
    y /= 3
    fc = cutoff * (1 + 0.6 * motion * np.sin(2 * np.pi * 0.55 * t + r.uniform(0, 6))) * (1 + 1.2 * np.exp(-t / 0.08))
    y = D.tv_lp(y, fc, 1.2)
    sub = np.sin(2 * np.pi * np.cumsum(np.full(n, f)) / SR)
    env = adsr(n, 0.006, 0.1, 0.85, release)
    y = np.tanh(drive * y * env) / np.tanh(drive) + sub * env * 0.8
    return y * vel * 0.42


def sub808(midi, dur, vel=1.0, dive=12.0, release=0.2):
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    f = mtof(midi) * 2 ** ((dive * np.exp(-t / 0.05)) / 12)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR)
    y = np.tanh(1.6 * y) / np.tanh(1.6)
    env = adsr(n, 0.002, 0.3, 0.7, release) * np.exp(-t / (dur * 0.9 + 0.1))
    return y * env * vel * 0.55


# =========================================================================== stone & metal
def stone(vel=1.0, f0=170.0, decay=0.18, seed=0):
    """a struck stone slab: inharmonic plate modes, quick decay, gritty contact noise"""
    r = np.random.default_rng(seed)
    n = int((decay * 4 + 0.05) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for ratio, a, dk in ((1.0, 1.0, 1.0), (2.31, 0.6, 0.7), (3.89, 0.45, 0.5), (5.37, 0.3, 0.35),
                         (7.12, 0.2, 0.25), (9.6, 0.12, 0.18)):
        ff = f0 * ratio * r.uniform(0.99, 1.01)
        y += a * np.sin(2 * np.pi * ff * t + r.uniform(0, 6)) * np.exp(-t / (decay * dk))
    grit = bp(noise(n), 2600, 0.8) * np.exp(-t / 0.006) * 0.5 + lp(noise(n), 600) * np.exp(-t / 0.012) * 0.6
    y = y * (1 - np.exp(-t / 0.0008)) + grit
    return np.tanh(y * 1.2) * vel * 0.6


def metal(vel=1.0, f0=420.0, decay=0.9, seed=0):
    """a temple gong-plate / ritual metal: inharmonic bell partials, beating, bright strike"""
    r = np.random.default_rng(seed)
    n = int((decay * 3) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for ratio, a, dk in ((1.0, 1.0, 1.0), (1.51, 0.7, 0.8), (2.17, 0.6, 0.6), (2.98, 0.45, 0.45),
                         (4.13, 0.35, 0.3), (5.4, 0.25, 0.22), (6.83, 0.15, 0.15)):
        ff = f0 * ratio
        y += a * np.sin(2 * np.pi * ff * t + r.uniform(0, 6)) * np.exp(-t / (decay * dk))
        y += a * 0.5 * np.sin(2 * np.pi * ff * 1.004 * t + r.uniform(0, 6)) * np.exp(-t / (decay * dk))
    y += hp(noise(n), 3000) * np.exp(-t / 0.004) * 0.6
    return y * vel * 0.3


# =========================================================================== pads & transitions
def dark_pad(midis, dur, vel=1.0, cutoff=900.0, attack=0.4, release=0.6, seed=0):
    """low detuned pulse/saw stack, slow filter breathing; stereo"""
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    r = np.random.default_rng(seed)
    out = np.zeros((n, 2))
    for m in midis:
        f = mtof(m)
        K = int(min(30, 9000 / f))
        for c in range(2):
            for det in (-9, 7):
                ph = 2 * np.pi * f * 2 ** ((det + r.normal(0, 2)) / 1200) * t + r.uniform(0, 6)
                out[:, c] += sum(np.sin(k * ph) / k for k in range(1, K + 1))
    fc = cutoff * (1 + 0.35 * np.sin(2 * np.pi * 0.21 * t))
    for c in range(2):
        out[:, c] = D.tv_lp(out[:, c], fc, 0.9)
    env = adsr(n, attack, 0.2, 0.9, release)
    out *= env[:, None]
    return out / (np.abs(out).max() + 1e-9) * 0.3 * vel


def noise_riser(dur, vel=1.0, f0=300.0, f1=11000.0, q=2.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    fc = f0 * (f1 / f0) ** ((t / dur) ** 1.6)
    z = np.stack([D.tv_lp(pink(n), fc, q), D.tv_lp(pink(n), fc * 1.05, q)], 1)
    z /= np.abs(z).max() + 1e-9
    env = (t / dur) ** 2.4
    return z * env[:, None] * vel


def downlifter(dur, vel=1.0, f0=9000.0, f1=200.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    fc = f0 * (f1 / f0) ** (t / dur) ** 0.7
    z = np.stack([D.tv_lp(pink(n), fc, 1.8), D.tv_lp(pink(n), fc * 1.07, 1.8)], 1)
    z /= np.abs(z).max() + 1e-9
    env = np.exp(-t / (dur * 0.35)) * (1 - np.exp(-t / 0.01))
    return z * env[:, None] * vel


def reverse(x, length=None):
    """reverse a (stereo) one-shot, optionally cropped to its first `length` seconds before reversing"""
    if length is not None:
        x = x[:int(length * SR)]
    y = x[::-1].copy()
    k = int(0.01 * SR)
    y[:k] *= np.linspace(0, 1, k)[:, None] if y.ndim == 2 else np.linspace(0, 1, k)
    return y
