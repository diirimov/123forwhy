"""THE MAD HATTERS - hook-preview instruments (new for this episode). Mono unless stated; the mixer pans.

Built on the house engines vendored next to this file (byte-identical copies from the SOCIAL ANXIETY V2 / KONZO
hook engine on claude/relaxed-meitner-v704r9, which itself carries TETANUS's instruments unchanged):
  * tet_inst  - TETANUS's kick, clap, frame drum, snare, hats, shaker, tambourine, cymbal, PolyBLEP bass
  * sa2_inst  - the VSCO-2 CE sampler (measured pitch per take, dynamic layers, round robins, scoops, falls,
                vibrato) and `rubber()`, TETANUS's bass voice with an elastic pitch snap
  * cp_inst   - the VCSL upright / grand piano, the plucked double bass, the rolling pulse bass
  * samples   - VCSL percussion kits (hats, claps, snares, woodblock, claves, tambourines, crash ...)

New here (all deterministic: the same call always renders the same samples):
  * more VSCO-2 sets: string sections spiccato and sustain (violin, viola, cello), solo violin spiccato,
    contrabass pizzicato, glockenspiel, oboe staccato; VCSL Hohner Super-64 harmonica (free reed)
  * musette()   - an ACCORDION voice: two real harmonica (free-reed) takes per note, one tuned 14 cents sharp
                  (the French "musette" tremolo of a two-reed accordion), a bellows swell and a reed-box body
  * musicbox()  - a MUSIC BOX: a real glockenspiel take (the metal strike) layered with a modal steel-comb tine
                  (cantilever partials 1 : 6.27 : 17.5, slight detune beating) and a wooden box resonance
  * watch()     - a POCKET WATCH escapement tick ("tick" / "tock"): two tiny metal clicks through brass-wheel
                  resonances, band-limited below 8 kHz
  * scissors()  - a pair of tailor's SHEARS closing: a short blade slide + the closing click with a tuned ring
  * hatblock()  - the hatter's wooden block and mallet: a real VCSL woodblock / slit-drum take with a low body
  * piston()    - a steam-hammer / piston CHUFF for the factory: a low thud + a filtered steam burst
  * gear()      - a gear tooth / ratchet click (a real VCSL ratchet take, cut to one tooth)
  * anvil()     - a real VCSL anvil take, retuned into the key, low-passed (no harsh top)
  * logdrum()   - a real VSCO-1 log (slit) drum take
  * timp()      - a real VSCO-2 timpani hit
"""
import os
import glob
import functools
import numpy as np
from dsp import SR, midi_hz, butter, filt, softclip
import sa2_inst as A
import samples as S

TAU = 2 * np.pi
VCSL = S.VCSL
VSCO = A.V2

# ---------------------------------------------------------------------------------------------------- VSCO sets
# every set below measured: the sound is an octave ABOVE the file label (pYIN, 4 takes per set), like the rest
A.SETS.update({
    "vln_spic": ("Strings/Violin Section/Spic/*.wav", 12, "stac"),
    "vla_spic": ("Strings/Viola Section/spic/*.wav", 12, "stac"),
    "vc_spic": ("Strings/Cello Section/spic/*.wav", 12, "stac"),
    "vln_sus": ("Strings/Violin Section/susVib/*.wav", 12, "sus"),
    "vla_sus": ("Strings/Viola Section/susvib/*.wav", 12, "sus"),
    "vc_sus": ("Strings/Cello Section/susvib/*.wav", 12, "sus"),
    "svln_spic": ("Strings/Solo Violin/spic/*.wav", 12, "stac"),
    "oboe_stac": ("Woodwinds/Oboe/Stacc/*.wav", 12, "stac"),
})
vsco = A.vsco


def _taper(y, ms=4.0):
    f = min(int(ms * 0.001 * SR), len(y))
    if f > 1:
        y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    return y


def _rng(seed):
    return np.random.default_rng(int(seed) & 0xFFFFFFFF)


def _onset(y, thresh_db=-30.0, pre=0.0008):
    e = np.abs(y)
    i = int(np.argmax(e > e.max() * 10 ** (thresh_db / 20)))
    return y[max(i - int(pre * SR), 0):].copy()


@functools.lru_cache(maxsize=None)
def _file(path):
    return _onset(S.load(path))


def _files(pattern):
    fs = sorted(glob.glob(os.path.join(VCSL, pattern)))
    if not fs:
        raise FileNotFoundError(pattern)
    return fs


def _resample(x, semis):
    if abs(semis) < 1e-6:
        return x.copy()
    r = 2 ** (semis / 12.0)
    pos = np.arange(0, len(x) - 1, r)
    i = pos.astype(np.int64)
    fr = pos - i
    return x[i] * (1 - fr) + x[i + 1] * fr


# ---------------------------------------------------------------------------------------------------- accordion
HARM = "Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Normal/*.wav"


@functools.lru_cache(maxsize=None)
def _harm_zones():
    out = []
    for f in _files(HARM):
        b = os.path.basename(f).replace(" _", "_")
        nm = b.split("_")[-1][:-4]
        m = 12 * (int(nm[-1]) + 1) + A._NOTE[nm[:-1]] + 12          # labels an octave below the sound
        x = S.load(f)
        x = _onset(x, -36.0, 0.003)
        lev = np.sqrt(np.mean(x[int(0.15 * SR):int(0.6 * SR)] ** 2)) + 1e-9
        out.append((m, x, lev))
    out.sort(key=lambda z: z[0])
    med = np.median([z[2] for z in out])
    return tuple((m, x, med / lev) for m, x, lev in out)


def _harm_note(midi, dur, cents=0.0, seed=0, start=0.03):
    zs = _harm_zones()
    m, x, g = min(zs, key=lambda z: abs(z[0] - midi) + (0.4 if z[0] < midi else 0))
    n = int((dur + 0.12) * SR)
    semis = (midi - m) + cents / 100.0
    r = 2 ** (semis / 12.0)
    st = int(start * SR)                     # skip the breath onset: the bellows envelope makes the attack
    need = int(n * r) + 4
    src = x[st:]
    if len(src) < need:                      # sustain past the take: loop the steady middle with a crossfade
        a, b = int(0.25 * SR), max(int(0.25 * SR) + 4800, len(src) - int(0.1 * SR))
        loop = src[a:b]
        while len(src) < need:
            xf = min(2400, len(loop) // 4)
            w = np.linspace(0, 1, xf)
            src = np.concatenate([src[:-xf], src[-xf:] * (1 - w) + loop[:xf] * w, loop[xf:]])
    pos = np.arange(n) * r
    i = pos.astype(np.int64)
    fr = pos - i
    y = src[i] * (1 - fr) + src[i + 1] * fr
    return y * g


def musette(midis, dur, vel=0.8, seed=0, swell=0.02, release=0.06, detune=14.0, bright=0.0):
    """Accordion (two-reed musette). midis: a note or a chord. Bellows: a short swell in, a held level with a
    slow breath, a reed-stop release. Mono."""
    if np.isscalar(midis):
        midis = [midis]
    r = _rng(seed + 17)
    n = int((dur + release * 6 + 0.02) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k, m in enumerate(sorted(midis)):
        a = _harm_note(m, dur + release * 6, 0.0, seed)[:n]
        b = _harm_note(m, dur + release * 6, detune + r.uniform(-1.5, 1.5), seed + 1)[:n]
        lo = _harm_note(m - 12, dur + release * 6, -2.0, seed + 2)[:n] if k == 0 and m >= 60 else 0.0
        y[: len(a)] += a * 0.62 + b[: len(a)] * 0.5 + (lo * 0.22 if np.ndim(lo) else 0.0)
    env = np.minimum(t / max(swell, 1e-3), 1.0) ** 1.5
    env *= 1.0 + 0.05 * np.sin(TAU * 0.9 * t + r.uniform(0, 6))
    nd = int(dur * SR)
    env[nd:] *= np.exp(-(t[nd:] - t[nd]) / release)
    y = y * env
    y = filt(y, "peak", 420, 1.0, 2.0)          # reed-box body
    y = filt(y, "peak", 2600, 1.2, -2.0)        # less harmonica 'blare'
    if bright:
        y = filt(y, "highshelf", 3000, 0.7, bright)
    y = butter(y, "low", 9000, order=2)
    return _taper(y / np.sqrt(len(midis))) * vel * 0.9


# ---------------------------------------------------------------------------------------------------- music box
GLOCK = "Idiophones/Struck Idiophones/Glockenspiel/glock_{d}_*.wav"


@functools.lru_cache(maxsize=None)
def _glock_zones(d="soft"):
    out = []
    for f in _files(GLOCK.format(d=d)):
        nm = os.path.basename(f).split("_")[2]
        m = 12 * (int(nm[-1]) + 1) + A._NOTE[nm[:-1]] + 12        # sounds an octave above the label (measured)
        x = _file(f)
        out.append((m, x / (np.max(np.abs(x)) + 1e-9)))
    return tuple(sorted(out, key=lambda z: z[0]))


def glock_hit(midi, d="soft"):
    m, x = min(_glock_zones(d), key=lambda z: abs(z[0] - midi))
    return _resample(x, midi - m)


def musicbox(midi, vel=0.8, seed=0, ring=1.4, glock=0.55, detune=0.0):
    """Music-box comb tine + real glockenspiel strike. Mono."""
    r = _rng(seed * 31 + int(midi * 10))
    f0 = float(midi_hz(midi + detune / 100.0))
    n = int((ring * 2.2 + 0.05) * SR)
    t = np.arange(n) / SR
    tine = np.zeros(n)
    # cantilever-beam partials of a steel tine; the fundamental carries, the upper modes give the 'ting'
    for ratio, amp, dec in ((1.0, 1.0, ring), (1.0021, 0.35, ring * 0.8), (2.0, 0.12, ring * 0.35),
                            (6.27, 0.22, 0.09), (17.55, 0.05, 0.018)):
        f = f0 * ratio
        if f > 9500:
            continue
        tine += amp * np.sin(TAU * f * t + r.uniform(0, TAU)) * np.exp(-t / dec)
    tine *= np.minimum(t / 0.0006, 1.0)
    pin = butter(r.standard_normal(n), "band", [1800, 5200], order=2) * np.exp(-t / 0.0025) * 0.25
    y = tine + pin
    # small wooden box (two low modes excited by the tine): warmth, not boom
    y = y + 0.18 * filt(y, "peak", 520, 4.0, 9.0) * np.exp(-t / 0.25)
    if glock > 0:
        g = glock_hit(midi, "soft" if vel < 0.85 else "medium")
        g = g[:n] if len(g) >= n else np.pad(g, (0, n - len(g)))
        g = g / (np.max(np.abs(g)) + 1e-9)
        y = y / (np.max(np.abs(y)) + 1e-9) + glock * g
    y = butter(y, "low", 8500, order=2)
    y = y / (np.max(np.abs(y)) + 1e-9)
    return _taper(y) * vel * 0.5


# ---------------------------------------------------------------------------------------------------- watch
def watch(vel=0.5, tock=False, seed=0):
    """Pocket-watch escapement tick. Very short, band-limited (1.5-7.5 kHz), soft."""
    r = _rng(seed + (7 if tock else 3))
    n = int(0.045 * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    base = 0.86 if tock else 1.0
    for k, (d, a) in enumerate(((0.0, 1.0), (0.0042 * (1.15 if tock else 1.0), 0.55))):
        tt = np.maximum(t - d, 0)
        on = (t >= d)
        click = r.standard_normal(n) * np.exp(-tt / 0.0006) * on
        for f, q, dec in ((3150, 18, 0.006), (4650, 22, 0.004), (2250, 14, 0.008)):
            fr = f * base * r.uniform(0.98, 1.02)
            y += a * np.sin(TAU * fr * tt + r.uniform(0, 6)) * np.exp(-tt / dec) * on * 0.5
        y += a * click * 0.6
    y = butter(y, "band", [1500, 7500], order=2)
    return _taper(y / (np.max(np.abs(y)) + 1e-9)) * vel * 0.35


# ---------------------------------------------------------------------------------------------------- scissors
def scissors(vel=0.7, seed=0, ring_midi=91.0):
    """Tailor's shears closing: a 25 ms blade slide (band-limited noise sweeping up), then the click of the
    blades meeting with a short tuned steel ring. Nothing above ~8 kHz."""
    r = _rng(seed + 101)
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    slide_len = 0.024
    e = np.clip(t / slide_len, 0, 1) ** 1.4 * (t < slide_len)
    nz = r.standard_normal(n)
    slide = butter(nz, "band", [1800, 4200], order=2) * 0.5 + butter(nz, "band", [3800, 6800], order=2) * \
        np.clip(t / slide_len, 0, 1) * 0.6
    slide = slide * e * 0.35
    tc = np.maximum(t - slide_len, 0)
    on = t >= slide_len
    click = r.standard_normal(n) * np.exp(-tc / 0.0007) * on
    click = butter(click, "band", [1500, 7000], order=2)
    f0 = float(midi_hz(ring_midi))
    ring = sum(a * np.sin(TAU * f0 * k * tc + r.uniform(0, 6)) * np.exp(-tc / d)
               for k, a, d in ((1.0, 1.0, 0.022), (1.51, 0.35, 0.012), (2.38, 0.15, 0.007))) * on
    y = slide + click * 0.9 + ring * 0.28
    y = butter(y, "low", 8000, order=2)
    y = butter(y, "high", 900, order=2)
    return _taper(y / (np.max(np.abs(y)) + 1e-9)) * vel * 0.4


# ---------------------------------------------------------------------------------------------------- wood
WOOD = "Idiophones/Struck Idiophones/Woodblock/wood_click*.wav"


def hatblock(vel=0.7, idx=0, pitch=0.0, body=1.0):
    """The hatter's block: a real VCSL woodblock take, tuned, with a low hollow body under it."""
    fs = _files(WOOD)
    x = _file(fs[idx % len(fs)])
    x = _resample(x, pitch)[: int(0.25 * SR)]
    x = x / (np.max(np.abs(x)) + 1e-9)
    t = np.arange(len(x)) / SR
    if body:
        b = np.sin(TAU * 310 * 2 ** (pitch / 12) * t) * np.exp(-t / 0.03) * 0.35 * body
        x = x + b
    x = butter(x, "low", 9000, order=2)
    return _taper(x / (np.max(np.abs(x)) + 1e-9)) * vel * 0.5


LOG = "VSCO 1 Percussion/varWood/log_drum"


@functools.lru_cache(maxsize=None)
def _log_takes():
    fs = sorted(glob.glob(os.path.join(VSCO, LOG, "slitdrum*_ff_*.wav")) +
                glob.glob(os.path.join(VSCO, LOG, "slitdrum*_mp_*.wav")))
    return tuple(fs)


def logdrum(vel=0.8, which=0, idx=0, pitch=0.0):
    """VSCO-1 log (slit) drum; `which` picks the tongue (0-3, low to high), idx the round robin."""
    fs = [f for f in _log_takes() if os.path.basename(f).startswith(f"slitdrum{which % 4}")] or list(_log_takes())
    x = _onset(S.load(fs[idx % len(fs)]), -30.0)
    x = _resample(x, pitch)[: int(0.5 * SR)]
    x = butter(x, "low", 9000, order=2)
    return _taper(x / (np.max(np.abs(x)) + 1e-9)) * vel * 0.55


# ---------------------------------------------------------------------------------------------------- factory
def piston(vel=0.8, seed=0, f=62.0, steam=1.0):
    """Steam-hammer chuff: a short low thud (pitch drop) + a band-passed steam burst. Rhythmic, not noisy."""
    r = _rng(seed + 211)
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    ff = f * (1 + 0.6 * np.exp(-t / 0.012))
    thud = np.sin(TAU * np.cumsum(ff) / SR) * np.exp(-t / 0.05) * np.minimum(t / 0.001, 1)
    e = (t / 0.008) ** 1.5 * np.exp(-t / 0.035)
    e /= e.max()
    st = butter(r.standard_normal(n), "band", [450, 2400], order=2) * e
    st = filt(st, "peak", 900, 1.2, 4.0)
    y = softclip(thud * 1.4, 1.2) * 0.8 + st * 0.5 * steam
    return _taper(y / (np.max(np.abs(y)) + 1e-9)) * vel * 0.55


RATCHET = "Idiophones/Struck Idiophones/Ratchet/Ratchet2_Slow_rr1_Mid.wav"


@functools.lru_cache(maxsize=None)
def _teeth():
    """Single ratchet teeth cut from the slow VCSL take (energy peaks), strongest first."""
    x = S.load(_files(RATCHET)[0])
    e = np.sqrt(np.convolve(x ** 2, np.ones(96) / 96, "same"))
    pk = []
    i = 0
    thr = e.max() * 0.25
    while i < len(e) - 2400:
        if e[i] > thr and e[i] == e[max(0, i - 480):i + 480].max():
            pk.append(i)
            i += 1200
        else:
            i += 1
    out = []
    for p in pk:
        a = max(p - int(0.002 * SR), 0)
        seg = x[a:a + int(0.035 * SR)].copy()
        seg *= np.cos(np.linspace(0, np.pi / 2, len(seg))) ** 2
        out.append(seg / (np.max(np.abs(seg)) + 1e-9))
    return tuple(out[:12])


def gear(vel=0.5, idx=0, pitch=0.0):
    th = _teeth()
    x = _resample(th[idx % len(th)], pitch)
    x = butter(x, "band", [700, 7000], order=2)
    return _taper(x / (np.max(np.abs(x)) + 1e-9)) * vel * 0.4


ANVIL = "Idiophones/Struck Idiophones/Anvil/Anvil_Hit{h}_v{v}_rr1_Mid.wav"


@functools.lru_cache(maxsize=None)
def _anvil_f0(h, v):
    import librosa
    x = _file(_files(ANVIL.format(h=h, v=v))[0])
    seg = x[int(0.01 * SR): int(0.25 * SR)]
    S_ = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), 1 << 16))
    f = np.fft.rfftfreq(1 << 16, 1 / SR)
    band_ = (f > 600) & (f < 4000)
    return float(f[band_][np.argmax(S_[band_])])


def anvil(midi, vel=0.8, hit=2, layer=2, length=0.6, lp=7000.0):
    """A real anvil strike retuned so its strongest partial (600 Hz-4 kHz) lands on `midi`; low-passed."""
    x = _file(_files(ANVIL.format(h=hit, v=layer))[0])
    f0 = _anvil_f0(hit, layer)
    semis = 12 * np.log2(float(midi_hz(midi)) / f0)
    y = _resample(x, semis)[: int(length * SR)]
    y = butter(y, "low", lp, order=2)
    y = butter(y, "high", 250, order=2)
    t = np.arange(len(y)) / SR
    y *= np.exp(-t / (length * 0.45))
    return _taper(y / (np.max(np.abs(y)) + 1e-9)) * vel * 0.45


TIMP = "Percussion/Timpani/Timpani{d}_Hit_v{v}_rr{r}_Sum.wav"


def timp(drum=3, vel=0.9, layer=4, rr=1, pitch=0.0, length=1.2):
    p = os.path.join(VSCO, TIMP.format(d=drum, v=layer, r=rr))
    x = _onset(S.load(p), -30.0)
    x = _resample(x, pitch)[: int(length * SR)]
    t = np.arange(len(x)) / SR
    x *= np.minimum(1.0, np.exp(-(t - length * 0.6) / 0.15))
    return _taper(x / (np.max(np.abs(x)) + 1e-9)) * vel * 0.7


# ---------------------------------------------------------------------------------------------------- kit helpers
def kit(name, vel=1.0, idx=0, length=None, pitch=0.0):
    """VCSL kit hit (samples.KITS) as a mono array."""
    return S.hit(name, idx, vel=vel, length=length, pitch=pitch)


# ---------------------------------------------------------------------------------------------------- clarinet
def clarinet(midi, dur, vel=0.85, idx=0, scoop=0.0, glide=None, vib=0.0, accent=False, rel=0.05):
    """VSCO-2 clarinet with a TONGUED attack on every note: the staccato take (a real tongued onset, full in
    ~10 ms) carries the first ~90 ms, and the long take, entered 90 ms in (past its slow 50-100 ms swell), takes
    over with an equal-power crossfade. Scoops, slurs and a delayed vibrato act on the long take. A slurred note
    (glide) skips the tongue and only slides."""
    lv = min(1.0, vel * (1.15 if accent else 0.95))
    if dur < 0.14:
        return A.vsco("clar_stac", midi, max(dur, 0.07), vel * 1.05, idx=idx, rel=0.03, layer_vel=lv)
    sus = A.vsco("clar_sus", midi, dur, vel, idx=idx, rel=rel, skip=0.09, scoop=scoop, scoop_t=0.06,
                 glide=glide, glide_t=0.045, vib=vib, vib_rate=5.6, vib_delay=0.14, layer_vel=lv)
    if glide is not None:
        return sus
    st = A.vsco("clar_stac", midi, 0.11, vel * 1.0, idx=idx, rel=0.03, layer_vel=lv)
    n = max(len(sus), len(st))
    y = np.zeros(n)
    t = np.arange(n) / SR
    xf = np.clip((t - 0.025) / 0.07, 0, 1)
    y[: len(st)] += st * np.cos(xf[: len(st)] * np.pi / 2)
    y[: len(sus)] += sus * np.sin(xf[: len(sus)] * np.pi / 2)
    return y
