"""KONZO V2 instruments (new for the V2 hooks). Mono unless stated; the mixer pans and widens.

Real recordings (CC0), pitch MEASURED at load:
  * flute     - VSCO-2 'LDFlute' staccato (3 dynamic layers x 2 round robins), non-vibrato sustains and
                vibrato sustains. Every label sounds an OCTAVE above the label (measured +11.93..+12.03 st with
                pYIN), so the bank is loaded with shift=+12 and each take is then measured again.
                The phrasing is the KURU V2 wind model (archive/episodes/kuru_laughing_death/kuru/v2/wind.py),
                rewritten for this bank: scoops (a note starts flat and bends up), slurs (the tongued attack is
                skipped and the pitch glides from the previous note), a delayed and slightly irregular breath
                vibrato on held notes, a fall at phrase ends, breath noise that follows the note, and a darker,
                woodier top (no orchestral brilliance). A tongued long note is the staccato take's attack
                crossfaded into the sustain take's body, so it speaks exactly on the grid.
  * marimba   - VCSL Outrigger marimba (gw_inst.marimba) made expressive: a velocity-chosen layer, a few cents of
                per-stroke variation (there is only one take per note), a softer/brighter mallet colour, real
                two-mallet ROLLS on long notes (alternating hands at ~15 strokes/s, the first stroke accented)
                and dead strokes.
  * stomp     - a bare foot on packed earth, LAYERED from real hand-drum recordings (a cajon bass tone tuned
                down, a muted frame drum, a muffled tumba) plus a short band-limited scuff. NOT a recording of a
                foot: no CC0 stomp recording is available to this project, and the README says so.
  * pestle    - a wooden pestle in a wooden mortar (pounding cassava): the VCSL low slit log tuned down a
                major sixth, a cajon bass thump and a claves knock tuned two octaves down; wood on wood.
  * kick_l    - the house electronic kick (instruments.kick) layered with a real frame-drum hit (Kuru V2 did
                this: the skin makes the kick sound played).
Synthesised (physical model, no samples):
  * guitar    - the LAKE NYOS clean electric guitar (episodes/lake_nyos_1986/.../engine/lninst.py, branch
                claude/modest-faraday-byucdv), ported unchanged in method: a waveguide string (fractional-delay
                allpass, one-zero loop filter) excited by a shaped pick, a pick-position comb, a pickup comb,
                palm muting, slides and vibrato by time-varying resampling, and `guitar_amp` (clean amp and
                closed-back cab).
Everything is deterministic (seeded): the same note always renders the same.
"""
import os
import glob
import functools
import numpy as np
import soundfile as sf
import librosa
from numba import njit
from scipy import signal
from dsp import SR, midi_hz, butter, filt, softclip
import gw_inst as GW
import instruments as I
import kz_inst as K

TAU = 2 * np.pi
V2 = K.V2
FLUTE = {"stac": "Woodwinds/Flute/stac/*.wav", "sus": "Woodwinds/Flute/susNV/*.wav",
         "vib": "Woodwinds/Flute/susvib/*.wav"}


def _rng(seed):
    return np.random.default_rng(seed)


def _taper(y, ms=4.0):
    f = min(int(ms * 0.001 * SR), len(y))
    if f > 1:
        w = np.cos(np.linspace(0, np.pi / 2, f)) ** 2
        y[-f:] *= w[:, None] if y.ndim == 2 else w
    return y


def _norm(y):
    return y / (np.max(np.abs(y)) + 1e-12)


def _vplay_curve(x, semis, start=0.0):
    """Play mono x from sample `start` with a time-varying pitch offset `semis` (array, semitones)."""
    ratio = 2 ** (semis / 12.0)
    pos = start + np.cumsum(ratio) - ratio[0]
    pos = np.clip(pos, 0, len(x) - 2)
    i = pos.astype(np.int64)
    fr = pos - i
    return x[i] * (1 - fr) + x[i + 1] * fr


# ============================================================================ flute (VSCO-2, Kuru phrasing)
@functools.lru_cache(maxsize=None)
def flute_bank(kind):
    """Every take of one articulation: list of dict(m=measured midi, L=layer, rr, x=wave, rms=steady level)."""
    out = []
    for f in sorted(glob.glob(os.path.join(V2, FLUTE[kind]))):
        b = os.path.basename(f)
        import re
        mm = re.search(r"_([A-G]#?)(\d)_v(\d)", b)
        if not mm:
            continue
        lab = 12 * (int(mm.group(2)) + 1) + K._NOTE[mm.group(1)] + 12
        rr = re.search(r"_rr(\d)", b)
        x, sr = sf.read(f, always_2d=True)
        x = x.mean(axis=1)
        if sr != SR:
            x = signal.resample_poly(x, SR // 100, sr // 100) if sr % 100 == 0 else librosa.resample(x, orig_sr=sr, target_sr=SR)
        a = np.convolve(np.abs(x), np.ones(96) / 96, "same")
        i0 = int(np.argmax(a > 0.06 * a.max()))
        x = x[max(0, i0 - int(0.0015 * SR)):]
        if kind == "stac":
            seg = x[int(0.02 * SR): int(0.2 * SR)]
            lev = x[int(0.01 * SR): int(0.12 * SR)]
        else:
            seg = x[int(0.4 * SR): int(1.2 * SR)]
            lev = x[int(0.5 * SR): int(1.5 * SR)]
        f0, _, _ = librosa.pyin(seg, fmin=midi_hz(lab - 3), fmax=midi_hz(lab + 3), sr=SR, frame_length=2048)
        m = float(np.nanmedian(librosa.hz_to_midi(f0))) if np.any(~np.isnan(f0)) else float(lab)
        if abs(m - lab) > 1.3:
            m = float(lab)
        out.append(dict(m=m, L=int(mm.group(3)), rr=int(rr.group(1)) if rr else 1, x=x.astype(np.float64),
                        rms=float(np.sqrt(np.mean(lev ** 2)) + 1e-9), f=b))
    if not out:
        raise FileNotFoundError(FLUTE[kind])
    out.sort(key=lambda z: (z["m"], z["L"], z["rr"]))
    return tuple(out)


def _fl_pick(kind, midi, vel, idx):
    zs = flute_bank(kind)
    # prefer the zone at or just above the target (shifting a flute down keeps its air natural)
    near = min({round(z["m"], 2) for z in zs}, key=lambda m: abs(m - midi) + (0.4 if m < midi - 0.05 else 0.0))
    cand = [z for z in zs if abs(z["m"] - near) < 0.05]
    Ls = sorted({z["L"] for z in cand})
    L = Ls[min(int(vel * len(Ls) - 1e-9), len(Ls) - 1)] if len(Ls) > 1 else Ls[0]
    takes = [z for z in cand if z["L"] == L]
    return takes[idx % len(takes)]


def flute(midi, dur, vel=0.8, art="tongue", prev=None, scoop=0.0, scoop_t=0.06, vib=None, fall=0.0, fall_t=0.12,
          breath=0.1, rel=0.05, seed=0, dark=1.0):
    """One flute note (mono). art: 'tongue' | 'slur' (glide from `prev`, no attack) | 'stac' (short staccato
    take). vib: None = automatic (held notes only), 0 = off, else depth in cents. Level: a staccato and a long
    note at the same vel peak alike."""
    r = _rng(seed)
    L = dur + rel + 0.03
    n = int(L * SR)
    t = np.arange(n) / SR

    def curve(z, glide):
        p = np.full(n, midi - z["m"])
        if glide and prev is not None:
            p += (prev - midi) * np.exp(-t / (0.038 / 3))
        if scoop:
            p -= scoop * np.exp(-t / (scoop_t / 2.5))
        vv = (20 if dur > 0.3 else 0) if vib is None else vib
        if vv and dur > 0.22:
            onset = min(0.15, dur * 0.4)
            ramp = np.clip((t - onset) / 0.18, 0, 1)
            rate = 5.2 + 0.45 * np.sin(TAU * 0.7 * t + r.uniform(0, 6))
            ph = TAU * np.cumsum(rate) / SR + r.uniform(0, 6)
            p += (vv / 100) * ramp * np.sin(ph) * (t < dur + 0.01)
        if fall:
            p -= fall * np.clip((t - (dur - fall_t)) / fall_t, 0, 1) ** 2
        p += 0.035 * np.sin(TAU * 0.9 * t + r.uniform(0, 6))      # a held breath is never perfectly still
        return p

    short = art == "stac" or (art == "tongue" and dur < 0.2)
    if short:
        z = _fl_pick("stac", midi, vel, seed)
        y = _vplay_curve(z["x"], curve(z, False)) * (0.07 / z["rms"])
        env = np.where(t < dur, 1.0, np.exp(-(t - dur) / max(rel * 0.6, 0.01)))
        y = y * env
    else:
        zs_ = _fl_pick("sus", midi, vel, seed)
        start = 0.32 * SR                                  # the sustain take's plateau (its swell is skipped)
        body = _vplay_curve(zs_["x"], curve(zs_, art == "slur"), start=start) * (0.055 / zs_["rms"])
        env = np.ones(n)
        if art == "slur":
            a = int(0.02 * SR)
            env[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
            y = body * env
        else:
            za = _fl_pick("stac", midi, vel, seed)
            att = _vplay_curve(za["x"], curve(za, False)) * (0.07 / za["rms"])
            xs, xf = int(0.055 * SR), int(0.06 * SR)
            wa = np.zeros(n)
            wa[:xs] = 1.0
            wa[xs:xs + xf] = np.cos(np.linspace(0, np.pi / 2, xf)) ** 2
            wb = 1.0 - wa
            y = att * wa + body * wb
        if dur > 0.3:                                      # held notes breathe: a small swell, then ease
            y *= 0.9 + 0.12 * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
        e0 = int(dur * SR)
        R = int(rel * SR)
        if e0 < n:
            y[e0:e0 + R] *= np.cos(np.linspace(0, np.pi / 2, len(y[e0:e0 + R]))) ** 2
            y[e0 + R:] = 0.0
    if breath:
        nz = butter(r.standard_normal(n), "band", [1500, 5200])
        ae = np.abs(y)
        ae = np.convolve(ae, np.ones(480) / 480, "same")
        ae = ae / (ae.max() + 1e-9) * (1.0 + 1.6 * np.exp(-t / 0.05) * (art != "slur"))
        y = y + _norm(nz) * ae * breath * 0.12 * np.max(np.abs(y))
    # a wooden, breathy flute rather than an orchestral one
    y = filt(y, "peak", 1150, 0.9, 1.5 * dark)
    y = filt(y, "highshelf", 4200, 0.7, -3.5 * dark)
    y = butter(y, "low", 7800, order=2)
    k = min(int(0.003 * SR), n)
    if art != "slur":
        y[:k] *= np.linspace(0, 1, k)
    return _taper(y * vel, 6.0)


def flute_phrase(notes, t_of, vel=1.0, seed=1, legato=True, scoop=0.0, dark=1.0):
    """notes: list of dict(s=start_step, l=len_steps, m=midi, [art, scoop, vib, fall, v, gate, tongue]);
    t_of(step) -> absolute seconds. A note slurs from its predecessor when it starts exactly where that one
    ends (unless tongue=True). Returns [(t, mono)]."""
    arts = []
    for k, nt in enumerate(notes):
        a = nt.get("art")
        if a is None:
            adj = k > 0 and abs(notes[k - 1]["s"] + notes[k - 1]["l"] - nt["s"]) < 1e-6
            same = k > 0 and notes[k - 1]["m"] == nt["m"]
            a = "slur" if (legato and not nt.get("tongue") and adj and not same) else "tongue"
        arts.append(a)
    out = []
    for k, nt in enumerate(notes):
        ts, te = t_of(nt["s"]), t_of(nt["s"] + nt["l"])
        nxt_slur = k + 1 < len(notes) and arts[k + 1] == "slur"
        d = (te - ts) * (1.0 if nxt_slur else nt.get("gate", 0.9))
        prev = notes[k - 1]["m"] if (k > 0 and arts[k] == "slur") else None
        y = flute(nt["m"], d, vel * nt.get("v", 1.0), arts[k], prev, nt.get("scoop", scoop), nt.get("scoop_t", 0.06),
                  nt.get("vib"), nt.get("fall", 0.0), nt.get("fall_t", 0.12), nt.get("breath", 0.1),
                  rel=0.03 if nxt_slur else 0.05, seed=seed * 101 + k, dark=dark)
        out.append((ts - (0.012 if arts[k] == "slur" else 0.0), y))
    return out


# ============================================================================ marimba (VCSL, expressive)
def marimba(midi, dur, vel=0.9, seed=0, bright=0.0, dead=False):
    """One marimba stroke. bright > 0 = a harder mallet colour (presence lift), < 0 = softer (top rolled off).
    dead = a dead stroke (the mallet stays on the bar: short, woody)."""
    r = _rng(seed)
    y = GW.marimba(midi + r.uniform(-0.035, 0.035), max(dur, 0.12), vel * r.uniform(0.97, 1.03),
                   release=0.035 if dead else 0.1)
    if dead:
        n = len(y)
        y = y * np.exp(-np.arange(n) / (0.06 * SR))
        y = y[: int(0.2 * SR)]
    if bright:
        y = filt(y, "peak", 2600, 0.8, 3.0 * bright)
        if bright < 0:
            y = butter(y, "low", 4500)
    return _taper(y)


def marimba_roll(midi, dur, vel=0.85, rate=15.0, seed=0, bright=0.0, swell=0.0):
    """A two-mallet roll: strokes at `rate`/s alternating hands (the second hand a little softer and a few ms
    off the grid), the first stroke accented, `swell` > 0 grows through the note."""
    r = _rng(seed + 7)
    n = int((dur + 0.5) * SR)
    out = np.zeros(n)
    k, t = 0, 0.0
    while t < dur:
        u = t / max(dur, 1e-3)
        v = vel * (1.0 if k == 0 else (0.62 if k % 2 else 0.7)) * (1 + swell * u) * r.uniform(0.93, 1.05)
        y = marimba(midi, 0.1, min(v, 1.0), seed=seed * 31 + k, bright=bright)
        i = int((t + (r.normal(0, 0.003) if k else 0.0)) * SR)
        i = max(i, 0)
        m = min(len(y), n - i)
        out[i:i + m] += y[:m]
        k += 1
        t += 1.0 / rate * r.uniform(0.95, 1.05)
    return _taper(out[: int((dur + 0.35) * SR)])


def balafon(midi, dur=0.3, vel=0.9, seed=0, mallet="hard"):
    r = _rng(seed)
    return GW.balafon(midi + r.uniform(-0.03, 0.03), dur, vel * r.uniform(0.96, 1.03), mallet=mallet)


# ============================================================================ waveguide guitar (Lake Nyos)
@njit(cache=True)
def _wg(n, period, exc, g, s, apc):
    """Waveguide string. period in samples (float). s: loop low-pass weight. apc: fractional-delay allpass."""
    N = int(period - s - 0.5)
    if N < 2:
        N = 2
    buf = np.zeros(N + 2)
    out = np.zeros(n)
    idx = 0
    prev = 0.0
    ap_x1 = 0.0
    ap_y1 = 0.0
    ne = exc.shape[0]
    for i in range(n):
        x = buf[idx]
        lp = (1.0 - s) * x + s * prev
        prev = x
        ap = apc * lp + ap_x1 - apc * ap_y1
        ap_x1 = lp
        ap_y1 = ap
        v = g * ap
        if i < ne:
            v += exc[i]
        buf[idx] = v
        out[i] = x
        idx += 1
        if idx >= N:
            idx = 0
    return out


def wg_string(f0, dur, exc, t60=2.0, s=0.2):
    period = SR / f0
    N = int(period - s - 0.5)
    frac = min(max(period - s - N, 0.05), 0.95)
    apc = (1 - frac) / (1 + frac)
    g = 10 ** (-3.0 / (t60 * f0))
    return _wg(int(dur * SR), period, exc.astype(np.float64), g, s, apc)


def _comb(x, d, g):
    if d < 1:
        return x
    y = x.copy()
    y[d:] -= g * x[:-d]
    return y


def guitar(midi, dur, vel=0.8, seed=0, mute=0.0, bright=1.0, pick=0.25, pickup=0.22, slide_from=None,
           slide_t=0.045, vib=0.0, ring=None):
    """One clean electric-guitar note (mono, before the amp). mute 0..1 = palm mute amount."""
    rng = _rng(seed)
    f0 = float(midi_hz(midi)) * 2 ** (rng.uniform(-3, 3) / 1200)
    ring = ring if ring is not None else (0.12 + 0.9 * (1 - mute))
    L = dur + min(ring, 0.6) + 0.05
    n = int(L * SR)
    w = max(int((0.0009 + 0.0012 * (1 - bright) + 0.0015 * mute) * SR), 3)
    e = np.hanning(2 * w)[:w][::-1] * (1.0 + 0.1 * rng.standard_normal(w))
    e = np.concatenate([[0.0], e])
    e = _comb(np.concatenate([e, np.zeros(int(SR / f0) + 4)]), int(pick * SR / f0), 0.9)
    t60 = (1.6 if mute < 0.5 else 0.25) * (330.0 / f0) ** 0.4 * (1 - 0.85 * mute)
    s = min(0.08 + 0.35 * mute + 0.1 * (1 - bright), 0.6)
    if slide_from is None and vib == 0:
        y = wg_string(f0, L, e * vel, t60=max(t60, 0.04), s=s)
    else:
        y0 = wg_string(f0, L * 1.25, e * vel, t60=max(t60, 0.04), s=s)
        tt = np.arange(n) / SR
        semis = np.zeros(n)
        if slide_from is not None:
            semis += (slide_from - midi) * np.exp(-tt / (slide_t / 3))
        if vib:
            semis += (vib / 100) * np.sin(TAU * 5.6 * tt) * np.clip((tt - 0.12) / 0.15, 0, 1)
        y = _vplay_curve(y0, semis)
    y = y[:n]
    y = 0.55 * _comb(y, int(pickup * SR / f0), 0.8) + 0.45 * _comb(y, int(0.11 * SR / f0), 0.8)
    t = np.arange(len(y)) / SR
    env = np.where(t < dur, 1.0, np.exp(-(t - dur) / (0.025 + 0.05 * (1 - mute))))
    env[:8] *= np.linspace(0, 1, 8)
    return y * env


def guitar_amp(x, drive=1.4, bright=1.0):
    """Clean amp + closed-back cab: HPF, gentle asymmetric drive, presence, low-pass at the cab roll-off."""
    y = butter(x, "high", 90)
    y = filt(y, "peak", 420, 0.8, -2.5)
    y = np.tanh(drive * y + 0.06) - np.tanh(0.06)
    y = y / max(np.tanh(drive), 1e-6)
    y = filt(y, "peak", 2400, 0.9, 1.0 * bright)
    y = filt(y, "peak", 900, 1.2, 1.5)
    y = butter(y, "low", 5200, order=4)
    return y


def chika(midis, vel=0.7, seed=0, up=False):
    """The marrabenta 'chika': a fretting-hand-muted strum across 3-4 strings (pitched, short, dry)."""
    r = _rng(seed)
    order = list(midis)[::-1] if up else list(midis)
    n = int(0.16 * SR)
    y = np.zeros(n)
    for k, m in enumerate(order):
        s = guitar(m, 0.035, vel * (0.95 - 0.08 * k), seed=seed * 11 + k, mute=0.85, bright=0.8, ring=0.03)
        i = int(k * r.uniform(0.0035, 0.005) * SR)
        mm = min(len(s), n - i)
        y[i:i + mm] += s[:mm]
    return _taper(y)


# ============================================================================ body percussion and kitchen wood
def stomp(vel=1.0, idx=0, weight=1.0):
    """A bare foot stamping on packed earth (see the module note: layered from real hand-drum recordings)."""
    r = _rng(500 + idx)
    body = GW.perc("cajon_bass", 1.0, idx, pitch=-6.0 - 1.5 * weight + r.uniform(-0.6, 0.6), length=0.32, decay=0.085)
    skin = GW.perc("frame_m", 1.0, idx + 1, pitch=-5.0 + r.uniform(-0.8, 0.8), length=0.2, decay=0.045)
    low = GW.perc("tumba_m", 1.0, idx + 2, pitch=-8.0 + r.uniform(-0.5, 0.5), length=0.25, decay=0.06)
    n = max(len(body), len(skin), len(low))
    y = np.zeros(n)
    y[:len(body)] += _norm(butter(body, "low", 1400)) * 0.95 * weight
    y[:len(skin)] += _norm(butter(skin, "low", 3200)) * 0.55
    y[:len(low)] += _norm(butter(low, "low", 700)) * 0.6 * weight
    k = int(0.03 * SR)
    sc = butter(r.standard_normal(k), "band", [260, 1900]) * np.exp(-np.arange(k) / (0.007 * SR))
    y[:k] += _norm(sc) * 0.16
    return _taper(_norm(y) * vel, 8.0)


def stomps(vel=1.0, idx=0, n=5, spread_ms=22.0, width=0.7):
    """A group of people stamping together: n stomps 0..spread ms apart, panned across. Returns STEREO."""
    r = _rng(900 + idx)
    ys, L = [], 0
    for k in range(n):
        d = 0.0 if k == 0 else r.uniform(0.002, spread_ms / 1000)
        y = stomp(r.uniform(0.75, 1.0), idx * 13 + k, weight=r.uniform(0.75, 1.15))
        p = 0.0 if k == 0 else float(np.clip(r.uniform(-1, 1) * width, -0.9, 0.9))
        ys.append((int(d * SR), p, y))
        L = max(L, int(d * SR) + len(y))
    out = np.zeros((L, 2))
    for i, p, y in ys:
        a = (p + 1) * np.pi / 4
        out[i:i + len(y), 0] += y * np.cos(a)
        out[i:i + len(y), 1] += y * np.sin(a)
    return out / (np.max(np.abs(out)) + 1e-12) * vel


def pestle(vel=1.0, idx=0, tune=0.0):
    """A wooden pestle pounding into a wooden mortar: deep hollow wood, a knock, no ring."""
    r = _rng(700 + idx)
    log = GW.perc("log_lo", 1.0, idx, pitch=-9.0 + tune + r.uniform(-0.3, 0.3), length=0.42, decay=0.13)
    thump = GW.perc("cajon_bass", 1.0, idx + 3, pitch=-3.0 + tune, length=0.25, decay=0.06)
    knock = I.S.hit("claves", idx, 1.0, length=0.2, decay=0.05, pitch=-24.0 + tune)
    n = max(len(log), len(thump), len(knock))
    y = np.zeros(n)
    y[:len(log)] += _norm(log) * 0.9
    y[:len(thump)] += _norm(butter(thump, "low", 900)) * 0.7
    y[:len(knock)] += _norm(butter(knock, "low", 2600)) * 0.35
    y = butter(y, "low", 3000)
    y = butter(y, "high", 45)
    return _taper(_norm(y) * vel, 10.0)


def kick_l(vel=1.0, idx=0, frame=0.32, **kw):
    """The house kick with a real frame-drum hit underneath (Kuru V2's 'played' kick)."""
    k = I.kick(vel, **kw)
    f = GW.perc("frame_lo", 1.0, idx, length=0.3, decay=0.09)
    f = butter(f, "low", 2400)
    m = min(len(k), len(f))
    k = k.copy()
    k[:m] += _norm(f[:m]) * frame * vel * np.max(np.abs(k))
    return k
