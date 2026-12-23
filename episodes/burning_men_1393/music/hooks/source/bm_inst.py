"""THE BURNING MEN instrument kit: a French court band of 1393 wired into a club.

Winds and strings are REAL recordings (VCSL and VSCO-2 CE, both CC0), pitch measured and levelled at load, played as
whole PHRASES into one buffer per player: tongued attacks are staccato takes crossfaded into sustains, slurs glide,
grace notes are finger flicks, held notes get a delayed vibrato. Each player's buffer then goes through its instrument.

shawm    - oboe takes driven like a wide-bore reed (asymmetric saturation + the shawm's 1.1 / 2.8 kHz formants), always
           two or three players a few cents and milliseconds apart (an "alta capella")
bombard  - the low dark reed: bassoon takes through the same reed drive
recorder - baroque soprano / alto / tenor recorders;  flute - VSCO flute (kz2_inst)
fiddle   - solo violin: spiccato bite crossfaded into the arco body
gurdy    - additive wheel strings + bowed-psaltery-like steadiness + the trompette (buzzing bridge) as a rhythm part
lute     - fretted strumstick + harp plucks, double courses, short hand-damped: rhythm, never the lead
chains   - iron links as granular clusters (free-bar modes + recorded anvil / brake drum)
crowd    - HEY / HO: 8-20 different REAL men per shout (build_voices.py). Nothing sung or spoken is synthesised.
"""
import os, glob, json, functools, re
import numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import uniform_filter1d
import gw_inst as GW, samples as S, kz_inst as K
from dsp import SR, butter, filt, midi_hz, db, body_ir
TAU = 2 * np.pi; HERE = os.path.dirname(os.path.abspath(__file__)); SMP = os.path.join(HERE, "../samples")
rng = np.random.default_rng
def norm(y): return y / (np.max(np.abs(y)) + 1e-12)
def bp(x, a, b, o=2): return butter(x, "band", [a, b], order=o)
def taper(y, ms=4.0):
    k = min(int(ms * SR / 1000), len(y)); y = y.copy(); w = np.cos(np.linspace(0, np.pi / 2, k)) ** 2; y[-k:] = (y[-k:].T * w).T; return y
def _rs(y, semis): r = 2 ** (semis / 12); return np.interp(np.arange(int(len(y) / r)) * r, np.arange(len(y)), y)


# ================================================================================================ sample banks
RC = "Aerophones/Edge-blown Aerophones/Baroque {} Recorder/{}/*.wav"
BANKS = {
    "oboe": (("V2", "Woodwinds/Oboe/Stacc/*_v[23]_*.wav", 12), ("V2", "Woodwinds/Oboe/Sus/*_v3_*.wav", 12)),
    "bassoon": (("V2", "Woodwinds/Bassoon/stac/*_v2_*.wav", 12), ("V2", "Woodwinds/Bassoon/sus/*_v2_*.wav", 12)),
    "sax": (("VC", "Aerophones/Reed Aerophones/Saxello/Staccato/*_vl2_*.wav", 12), ("VC", "Aerophones/Reed Aerophones/Saxello/Non-Vibrato/*_vl2_*.wav", 12)),
    "soprano": (("VC", RC.format("Soprano", "Staccato"), 12), ("VC", RC.format("Soprano", "Sustain"), 12)),
    "alto": (("VC", RC.format("Alto", "Staccato"), 12), ("VC", RC.format("Alto", "Sustain"), 12)),
    "tenor": (("VC", RC.format("Tenor", "Staccato"), 12), ("VC", RC.format("Tenor", "Sustain"), 12)),
    "violin": (("V2", "Strings/Solo Violin/spic/*_v2_*.wav", 12), ("V2", "Strings/Solo Violin/Arco Vib/*_f.wav", 0)),
}
ROOT = {"V2": K.V2, "VC": S.VCSL}
XF = {"violin": (.045, .05), "soprano": (.05, .05), "alto": (.05, .05), "tenor": (.05, .05)}             # attack kept (s), crossfade (s)


def _pitch(y, lab, a, b):
    s = y[int(a * SR):int(b * SR)]
    if len(s) < 3000: return float(lab)
    Y = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1 / SR); c = np.arange(lab - 1.4, lab + 1.4, .01)
    m = float(c[np.argmax([sum(np.interp(k * midi_hz(x), f, Y) / k ** .5 for k in range(1, 7)) for x in c])]); return m if abs(m - lab) < 1.3 else float(lab)


@functools.lru_cache(None)
def bank(name, sus):
    root, pat, shift = BANKS[name][1 if sus else 0]; out = []
    for f in sorted(glob.glob(os.path.join(ROOT[root], pat))):
        b = os.path.basename(f); mm = re.search(r"_([A-G]#?)(-?\d)", b)
        if not mm: continue
        lab = 12 * (int(mm.group(2)) + 1) + S._NOTE[mm.group(1)] + shift; y = K._onset_trim(K._load(f), -20.0)
        if lab > 100: continue
        if sus: y = y[:int(4.5 * SR)]; m = _pitch(y, lab, .5, 2.0); lv = y[int(.5 * SR):int(1.8 * SR)]
        else: m = _pitch(y, lab, .025, .16); lv = y[int(.012 * SR):int(.11 * SR)]
        out.append((m, y / (np.sqrt(np.mean(lv ** 2)) + 1e-9)))
    if not out: raise FileNotFoundError(pat)
    return tuple(sorted(out, key=lambda z: z[0]))


@functools.lru_cache(None)
def flat(inst, m):
    """The solo-violin sustains were recorded with a wide concert vibrato (up to +-45 cents), which lands short dance notes
    out of tune. Track the fundamental and play the take against its own wobble (and its own swells); tone() adds a small vibrato."""
    y = next(z[1] for z in bank(inst, True) if z[0] == m); f = midi_hz(m)
    if inst != "violin": e = np.sqrt(np.maximum(uniform_filter1d(y ** 2, 4800, mode="constant"), 0)) + 1e-3; return y / e             # non-vibrato winds: only the swell is evened out
    a = signal.hilbert(butter(y, "band", [f * .84, f * 1.19], order=2)); q = np.angle(a[1:] * np.conj(a[:-1])) * SR / TAU
    w = np.hanning(int(.018 * SR)); w /= w.sum(); g = np.abs(a[1:]) ** 2 + 1e-9; q = np.convolve(q * g, w, "same") / np.convolve(g, w, "same"); c = np.clip(12 * np.log2(np.clip(q, f * .8, f * 1.25) / f), -.7, .7)
    y = _read(y[:-1], -c); e = np.sqrt(np.maximum(uniform_filter1d(y ** 2, 4800, mode="constant"), 0)) + 1e-3; return y / e


def _pick(zs, midi, idx):
    near = min(zs, key=lambda z: abs(z[0] - midi) + (.3 if z[0] < midi - .05 else 0))[0]; c = [z for z in zs if abs(z[0] - near) < .45]; return c[idx % len(c)]


def _read(x, semis, start=0.0):
    r = 2 ** (semis / 12); p = np.clip(start + np.cumsum(r) - r[0], 0, len(x) - 2); i = p.astype(int); f = p - i; return x[i] * (1 - f) + x[i + 1] * f


def tone(inst, midi, dur, vel=1.0, prev=None, scoop=0.0, scoop_t=.05, vib=None, vib_hz=5.4, fall=0.0, bend=0.0, grace=None, grace_t=.042, turn=None, detune=0.0, rel=.035, seed=0, acc=0.0):
    """One performed note. prev: slurred from that pitch (no tongue). grace: starts on that pitch and flicks to the note.
    turn: trill interval in semitones on the last 60 % of the note. bend: drifts by this many semitones over the note."""
    r = rng(seed * 7919 + int(midi * 10)); n = int((dur + rel + .02) * SR); t = np.arange(n) / SR; c = np.zeros(n) + detune / 100
    if prev is not None: c += (prev - midi) * np.exp(-t / .009)
    if scoop: c -= scoop * np.exp(-t / (scoop_t / 2.2))
    if grace is not None: c += (grace - midi) / (1 + np.exp((t - grace_t) / .003))
    if turn: c += turn * .5 * (1 + signal.sawtooth(TAU * 11.5 * t, .5).clip(-.35, .35) / .35) * ((t > dur * .30) & (t < dur - .05))
    V = (17 if dur > .27 else 0) if vib is None else vib
    if V: c += V / 100 * np.clip((t - min(.13, dur * .4)) / .16, 0, 1) * np.sin(TAU * np.cumsum(vib_hz + .4 * np.sin(TAU * .7 * t + r.uniform(0, 6))) / SR + r.uniform(0, 6))
    if bend: c += bend * np.clip(t / dur, 0, 1) ** 1.6
    if fall: c -= fall * np.clip((t - (dur - .10)) / .10, 0, 1) ** 2
    c += .03 * np.sin(TAU * .9 * t + r.uniform(0, 6))
    s_m, s_y = _pick(bank(inst, False), midi, seed); l_m, l_y = _pick(bank(inst, True), midi, seed); keep, xf = XF.get(inst, (.055, .055))
    if prev is None and dur < keep + xf + .04: y = _read(s_y, c + midi - s_m)
    else:
        y = _read(flat(inst, l_m), c + midi - l_m, .45 * SR + r.uniform(0, .2) * SR) * .9
        if prev is None:
            a = _read(s_y, c + midi - s_m); u = np.clip((t - keep) / xf, 0, 1); y = a * np.cos(u * np.pi / 2) + y * np.sin(u * np.pi / 2)
        else: y *= np.sin(np.clip(t / .014, 0, 1) * np.pi / 2)
    k = slice(int(.012 * SR), int(min(max(dur * .85, .06), .16) * SR)); y = y / (np.sqrt(np.mean(y[k] ** 2)) + .05) * 1.05         # every note equally loud before the player's accents
    if acc: y *= 1 + acc * np.exp(-t / .05)
    if dur > .26: y *= .93 + .10 * np.sin(np.pi * np.clip(t / dur, 0, 1))
    y *= np.where(t < dur, 1, np.exp(-(t - dur) / (rel / 3.2))); k = int(.0015 * SR); y[:k] *= np.linspace(0, 1, k); return taper(y * vel, 6)


# ================================================================================================ phrases
class Player:
    """One musician: phrases go into one mono buffer; `fx` turns it into the instrument; then it takes its place."""
    def __init__(self, song, track, inst, fx=None, pan=0.0, seed=0, detune=0.0, late=0.0, hum=1.6, layer=None, gain=1.0, tmap=None, legato=False, **kw):
        self.s, self.track, self.inst, self.fx, self.pan, self.detune, self.late, self.hum, self.layer, self.gain, self.legato, self.kw = song, track, inst, fx, pan, detune, late, hum, layer, gain, legato, kw
        self.r = rng(seed + 31); self.seed = seed; self.k = 0; self.log = []; self.buf = np.zeros(song.n); self.tmap = tmap or song.t

    def play(self, bar, notes, vel=1.0, octave=0, **kw):
        """notes: (pos, len, midi[, dict]); opts: v, slur (True/False), tone() options, gate."""
        pe = pm = None
        for q, nt in enumerate(notes):
            p, l, m = nt[:3]; m = m + octave; o = {**self.kw, **kw, **(nt[3] if len(nt) > 3 else {})}; v = vel * o.pop("v", 1.0) * self.r.uniform(.96, 1.03); gate = o.pop("gate", .92); sl = o.pop("slur", self.legato)
            touch = pe is not None and abs(pe - p) < 1e-6; slur = sl and touch and pm != m; nx = notes[q + 1] if q + 1 < len(notes) else None
            nsl = nx is not None and abs(nx[0] - p - l) < 1e-6 and (nx[3] if len(nx) > 3 else {}).get("slur", self.legato) and nx[2] + octave != m
            t0, t1 = self.tmap(bar, p), self.tmap(bar, p + l); t = t0 + self.late + self.r.normal(0, self.hum / 1000) - (.007 if slur else 0)
            for g in ("grace",):
                if o.get(g) is not None: o[g] += octave
            y = tone(self.inst, m, (t1 - t0) * (1.0 if nsl else gate), v, prev=pm if slur else None, detune=self.detune + self.r.normal(0, 1.5), rel=.016 if nsl else .035, seed=self.seed * 13 + self.k, **o)
            i = max(int(round(t * SR)), 0); y = y[:len(self.buf) - i]; self.buf[i:i + len(y)] += y; self.k += 1; self.log.append((t0, t1, v))
            if self.layer: self.s.note(self.layer, max(t0, 0), m, t1 - t0, v)
            pe, pm = p + l, m

    def out(self): return (self.fx(self.buf) if self.fx else self.buf) * self.gain
    def done(self): done([self])


def ride(x, log, lo=300, hi=5000, amount=.85):
    """The engineer's hand on the fader: unison players beat against each other (+-6 dB from note to note); every note is
    brought back to the level its accent asks for, with 6 ms moves between notes."""
    m = bp(x.mean(1), lo, hi) if x.ndim == 2 else bp(x, lo, hi); L = []; log = sorted(log)
    for t0, t1, v in log: i, j = int((t0 + .010) * SR), int((t0 + min(max((t1 - t0) * .85, .07), .30)) * SR); L.append(20 * np.log10(np.sqrt(np.mean(m[i:j] ** 2) + 1e-12) / v))
    med = np.median(L); g = np.zeros(len(x))
    for k, (t0, t1, v) in enumerate(log): g[max(int((t0 - .004) * SR), 0):] = np.clip((med - L[k]) * amount, -9, 9)
    w = np.hanning(int(.012 * SR)); g = signal.fftconvolve(np.pad(g, len(w), mode="edge"), w / w.sum(), "same")[len(w):-len(w)]; return (x.T * db(g)).T


def reed(drive=1.5, asym=.32, bright=1.0, hp=240, lp=7200):
    """The shawm / bombard bell: a hard double reed on a wide bore. Drive adds the buzz, formants give the outdoor honk."""
    def f(x):
        y = np.tanh(drive * x * .55 + asym) - np.tanh(asym); y = butter(y, "high", hp)
        y = filt(filt(filt(filt(y, "peak", 1050, .7, 2.5), "peak", 2750, 1.2, 3.0 * bright), "peak", 4300, 1.4, -2.5), "peak", 1650, 1.4, -3.0); return butter(y, "low", lp, order=2)
    return f


def rosin(x):
    """Medieval vielle: a little drive for the gut-string rasp, more wood, less concert-hall air."""
    y = np.tanh(.6 * x + .12) - np.tanh(.12); y = filt(filt(filt(y, "peak", 520, .9, 2.0), "peak", 1500, .9, 1.5), "highshelf", 4200, .7, -5); return butter(butter(y, "high", 185), "low", 8500)


def wood(x): return butter(filt(filt(x, "peak", 1500, .8, 1.5), "highshelf", 6000, .7, -3), "high", 300)


def section(song, track, inst, fx, n=3, seed=0, width=.4, cents=6.0, spread=.007, layer=None, **kw):
    """n Players in unison; the first is dead centre-ish and on time, the others lean on the note."""
    r = rng(seed + 77); return [Player(song, track, inst, fx, pan=(0 if n == 1 else width * (2 * j / (n - 1) - 1)) if j else -.08, seed=seed + 17 * j, detune=0 if j == 0 else cents * (1 if j % 2 else -1) * r.uniform(.8, 1.1),
                                       late=0 if j == 0 else spread * r.uniform(.6, 1.2) * (1 + .5 * (j - 1)), hum=1.2 if j == 0 else 2.4, layer=layer if j == 0 else None, gain=1.0 if j == 0 else .50, **kw) for j in range(n)]


def play(players, *a, **k):
    for p in players: p.play(*a, **k)
def done(*secs):
    from dsp import pan as eqpan
    for s in secs:
        s = s if isinstance(s, list) else [s]
        if s[0].log: x = sum(eqpan(p.out(), p.pan) for p in s); s[0].s.add(s[0].track, ride(x, s[0].log), 0.0)


# ================================================================================================ lute
_BOWL = None
def _bowl():
    global _BOWL
    if _BOWL is None: _BOWL = body_ir(93, [(118, .030, .16), (205, .024, .22), (330, .016, .20), (520, .012, .18), (900, .008, .14), (1500, .006, .12), (2500, .004, .09)], n_rand=36, fmin=180, fmax=6000, decay=(.002, .010), length=.06)
    return _BOWL


@functools.lru_cache(None)
def _plk(kind):
    pat = {"harp": "Chordophones/Composite Chordophones/Folk Harp/*_v3_*.wav", "strum": "Chordophones/Composite Chordophones/Strumstick/*/*.wav"}[kind]; o = []
    for f in sorted(glob.glob(os.path.join(S.VCSL, pat))):
        b = os.path.basename(f); mm = re.search(r"_([A-G]#?)(-?\d)", b)
        if not mm: continue
        lab = 12 * (int(mm.group(2)) + 1) + S._NOTE[mm.group(1)] + 12; y = K._onset_trim(K._load(f), -24.0)[:int(2.2 * SR)]
        if lab < 36 or lab > 98: continue
        m = _pitch(y, lab, .03, .35); o.append((m, y / (np.sqrt(np.mean(y[int(.003 * SR):int(.09 * SR)] ** 2)) + 1e-9)))
    return tuple(sorted(o, key=lambda z: z[0]))


def lute(midi, dur=.15, vel=1.0, seed=0, ring=.05, bright=1.0):
    """A plucked double course: two strings, a hair apart in time and tune, damped by the hand after `dur`."""
    r = rng(seed * 31 + int(midi)); n = int((dur + ring * 5) * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for j, (kind, g) in enumerate((("strum", .75), ("harp", .8), ("harp", .55))):
        m, x = _pick(_plk(kind), midi, seed + j); d = int(j * r.uniform(.0025, .0045) * SR); q = _read(x, np.full(n, midi - m + (0, .045, -.05)[j] + r.normal(0, .012)) + .12 * np.exp(-t / .012)); q[len(q) - 1:] = 0
        y[d:] += g * q[:n - d]
    y = .55 * y + .45 * signal.fftconvolve(y, _bowl())[:n] * 2.0; y = filt(filt(y, "peak", 1900, .9, 2.0 * bright), "highshelf", 6000, .7, -4)
    return taper(butter(y, "high", max(90, .6 * midi_hz(midi))) * np.where(t < dur, 1, np.exp(-(t - dur) / ring)) * vel * .12)


def strum(song, track, t, midis, dur, vel=1.0, up=False, pan=0.0, spread=.0085, seed=0, **kw):
    for j, m in enumerate(midis[::-1] if up else midis): song.add(track, lute(m, dur, vel * (1 - .06 * j), seed=seed + j, **kw), t + j * spread, pan)


# ================================================================================================ hurdy-gurdy
def gurdy(song, track, notes, tmap, seed=0, pan=0.0, vel=1.0, detune=0.0, layer=None, bright=1.0):
    """Melody string: a continuous wheel tone whose pitch steps with the keys. notes: (bar, pos, len, midi, v)."""
    r = rng(seed + 400); n = song.n; m = np.full(n, np.nan); a = np.zeros(n)
    for b, p, l, mm, v in notes:
        i, j = int(tmap(b, p) * SR), int(tmap(b, p + l) * SR); m[i:j] = mm; a[i:j] = v; k = min(int(.022 * SR), j - i); a[i:i + k] *= np.linspace(.35, 1, k); a[j - int(.008 * SR):j] *= .55
        if layer: song.note(layer, tmap(b, p), mm, tmap(b, p + l) - tmap(b, p), v)
    ok = ~np.isnan(m); m = np.interp(np.arange(n), np.flatnonzero(ok), m[ok]); sm = signal.lfilter([1 - np.exp(-1 / (.0035 * SR))], [1, -np.exp(-1 / (.0035 * SR))], m - m[0]) + m[0]
    w = butter(rng(seed).standard_normal(n), "low", 14); w = w / np.std(w); t = np.arange(n) / SR
    out = np.zeros(n)
    for c, g in ((-4.5, .8), (4.5, .8), (0, .55)):                                            # two chanterelles + a sympathetic octave
        f = midi_hz(sm + (12 if c == 0 else 0) + (c + detune + 1.6 * w) / 100); ph = TAU * np.cumsum(f) / SR + r.uniform(0, 6); F = np.max(f);
        for h in range(1, 26):
            if h * F > 14000: break
            out += g * (1 / h ** .95) * (.4 + .6 * abs(np.sin(np.pi * h * .11))) * np.sin(h * ph + r.uniform(0, .5))
    env = signal.filtfilt(*signal.butter(1, 60 / (SR / 2)), a); wheel = 1 + .07 * np.sin(TAU * 4.3 * t) + .04 * w
    nz = bp(r.standard_normal(n), 1500, 5500); y = (out * wheel + .10 * nz) * env
    y = np.tanh(.8 * y); y = filt(filt(filt(y, "peak", 720, 1.2, 4), "peak", 1700, 1.2, 3 * bright), "highshelf", 5500, .7, -5); song.add(track, butter(butter(y, "high", 170), "low", 7500) * vel * .2, 0, pan)


def trompette(midi=57, vel=1.0, dur=.12, seed=0):
    """The buzzing bridge ("chien"): the drone string rattles its loose foot when the player jerks the crank."""
    r = rng(seed + 60); n = int((dur + .05) * SR); t = np.arange(n) / SR; f = midi_hz(midi); ph = TAU * f * t
    pulse = np.maximum(np.sin(ph), 0) ** 7; rattle = bp(pulse * (1 + .5 * r.standard_normal(n)), 550, 3800); body = bp(np.sign(np.sin(ph)) * np.abs(np.sin(ph)) ** .4, 220, 1500)
    e = np.minimum(t / .004, 1) * np.where(t < dur, .55 + .45 * np.exp(-t / .03), np.exp(-(t - dur) / .012)); return taper(butter(norm(norm(rattle) + .55 * norm(body)) * e, "low", 5200) * vel)


# ================================================================================================ iron
def chain(vel=1.0, idx=0, links=6, spread=.030, heavy=.5, decay=1.0):
    """A shaken iron chain: `links` small collisions within `spread` s. Dull, inharmonic, irregular; never a sleigh bell."""
    r = rng(1700 + idx); n = int((spread + .22) * SR); y = np.zeros(n); an = S.VCSL + "/Idiophones/Struck Idiophones/"
    for k in range(links):
        d = int((0 if k == 0 else r.uniform(.002, spread)) * SR); u = np.arange(n - d) / SR; g = 1.0 if k == 0 else r.uniform(.25, .75); f = r.uniform(1050, 1900)
        q = sum(a * np.sin(TAU * f * h * (1 + r.normal(0, .02)) * u + r.uniform(0, 6)) * np.exp(-u / (r.uniform(.010, .030) * dd * decay)) for h, a, dd in ((1, .7, 1.2), (1.83, .8, 1), (2.76, .7, .8), (4.1, .45, .55), (5.4, .25, .4)))
        q += .5 * bp(r.standard_normal(n - d), 1800, 6500) * np.exp(-u / .0025); y[d:] += g * q
    a = _rs(_metal("Anvil/Anvil_Hit[123]_v2*", idx), 7 + r.uniform(-1, 1)); b = _rs(_metal("Brake Drum/BrakeDrum2_Hammer1_v*", idx), 5 + r.uniform(-1, 1)); y = norm(y)
    for x, g, tau in ((a, .35, .035), (b, heavy, .040)): k = min(n, len(x)); y[:k] += g * norm(x)[:k] * np.exp(-np.arange(k) / SR / tau)
    return taper(norm(butter(butter(y, "high", 420), "low", 7000, order=3)) * vel, 8)


@functools.lru_cache(None)
def _mf(p): return norm(S.trim_onset(S.load(p).copy(), thresh_db=-22))
def _metal(pat, i): fs = sorted(glob.glob(os.path.join(S.VCSL, "Idiophones/Struck Idiophones", pat))); return _mf(fs[i % len(fs)])


def drag(dur=.33, vel=1.0, idx=0, up=True):
    """Chain dragged over stone: collisions getting denser towards the beat it falls on."""
    r = rng(1900 + idx); n = int((dur + .15) * SR); y = np.zeros(n); t = 0.0
    while t < dur:
        u = t / dur; q = chain(.35 + .65 * (u if up else 1 - u), idx=int(r.integers(1e6)), links=3, spread=.012, heavy=.25, decay=.7); i = int(t * SR); q = q[:n - i]; y[i:i + len(q)] += q; t += r.uniform(.010, .024)
    return taper(norm(butter(y, "low", 6500)) * vel, 10)


# ================================================================================================ skins and hands
@functools.lru_cache(None)
def _skin(pat): return tuple(norm(S.trim_onset(S.load(f).copy(), thresh_db=-28)) for f in sorted(glob.glob(os.path.join(S.VCSL, "Membranophones/Struck Membranophones", pat))))


def tabor(vel=1.0, idx=0, tune=0.0, length=.22, decay=.07, snare=True):
    """Rope-tension drum with a gut snare: the pipe-and-tabor voice."""
    zs = _skin("Snare Drum, Rope Tension/Low/*tsn*vl%d*.wav" % (1 if vel < .4 else 2 if vel < .75 else 3) if snare else "Snare Drum, Rope Tension/Low/*_ns_*vl3*.wav"); y = _rs(zs[idx % len(zs)], tune)[:int(length * SR)]
    return taper(norm(butter(butter(y, "high", 120), "low", 9500) * np.exp(-np.arange(len(y)) / SR / decay)) * vel, 8)


def drum(vel=1.0, f0=92.0, idx=0, length=.40, decay=.12):
    """Big hand-beaten frame drum: recorded skins + a membrane model that carries the pitch."""
    r = rng(2100 + idx); n = int(length * SR); t = np.arange(n) / SR; f = f0 * r.uniform(.985, 1.015) * (1 + .32 * np.exp(-t / .02)); ph = TAU * np.cumsum(f) / SR
    y = .8 * norm(sum(g * np.sin(k * ph + r.uniform(0, .5)) * np.exp(-t / (decay * d)) for k, g, d in ((1, 1, 1), (1.59, .5, .55), (2.14, .3, .4), (2.65, .2, .3))))
    for nm, g, p in (("frame_lo", .75, 12 * np.log2(f0 / 95)), ("cajon_bass", .35, 0)): x = GW.perc(nm, 1.0, idx, pitch=float(np.clip(p, -5, 7)), length=length); k = min(n, len(x)); y[:k] += g * norm(x[:k])
    y += .22 * vel * norm(bp(r.standard_normal(n), 900, 3800) * np.exp(-t / .006)); y = np.tanh(1.3 * norm(y)) * np.exp(-np.maximum(t - .1, 0) / (decay * 1.6)); return taper(norm(butter(y, "low", 2800 + 5500 * vel)) * vel, 15)


def tambourine(vel=1.0, idx=0, length=.17, kind=None):
    y = S.hit(kind or ("tamb" if idx % 3 else "tamb2"), idx, 1.0, length=length + .05); t = np.arange(len(y)) / SR
    return taper(norm(filt(butter(y, "high", 1500), "highshelf", 8500, .7, -4)) * np.exp(-np.maximum(t - .02, 0) / (length * .4)) * vel, 8)


# ================================================================================================ the crowd
@functools.lru_cache(None)
def _voices(kind):
    M = json.load(open(os.path.join(SMP, "voices/voices.json"))); return tuple((sf.read(os.path.join(SMP, "voices", f))[0], v["f0"], v["lead"]) for f, v in sorted(M.items()) if f.startswith(kind) and v["len"] >= .23 and v["f0"] > 100)


def _shout(kind, k, target, r, dur, effort):
    """One man, his own take, moved at most +-3.5 semitones, compressed and pushed like a shout, falling at the end."""
    V = _voices(kind); x, f0, lead = V[k % len(V)]; semis = np.clip(12 * np.log2(target / f0), -3.5, 3.5); n = int((dur + .09) * SR); t = np.arange(n) / SR
    c = semis + 1.0 * np.exp(-np.maximum(t - .08, 0) / .035) - 1.6 * np.clip((t - .16) / .18, 0, 1); pos = np.cumsum(2 ** (c / 12)); ok = pos < len(x) - 1; y = np.zeros(n); y[ok] = np.interp(pos[ok], np.arange(len(x)), x); ld = int(np.searchsorted(pos, lead * SR))
    e = np.sqrt(np.maximum(uniform_filter1d(y ** 2, 384, mode="constant"), 0)) + 2e-3; y = np.tanh(1.5 * norm(y / e ** (.55 * effort)))
    y = filt(filt(filt(y, "peak", 750, .9, 2 * effort), "peak", 1500, .8, 4 * effort), "peak", 2700, .9, 3.5 * effort); y = butter(butter(y, "high", 120), "low", 7000); return taper(norm(y) * np.where(t < dur, 1, np.exp(-(t - dur) / .025)), 8), ld


def crowd(kind="hey", vel=1.0, men=12, seed=0, pitch=150.0, dur=.24, spread=.010, width=.9, effort=1.0):
    r = rng(8000 + seed); N = int((dur + .30) * SR); out = np.zeros((N, 2)); L = int(.09 * SR); o = r.permutation(len(_voices(kind)))
    for j in range(men):
        y, ld = _shout(kind, o[j % len(o)], pitch * 2 ** (r.normal(0, 1.7) / 12), r, dur * r.uniform(.85, 1.1), effort); i = max(L - ld + int(r.normal(0, spread) * SR * (j > 0)), 0); k = min(len(y), N - i)
        a = (width * (2 * (j + .5) / men - 1) * (1 if j % 2 else -1) + 1) * np.pi / 4; g = r.uniform(.7, 1); out[i:i + k, 0] += y[:k] * np.cos(a) * g; out[i:i + k, 1] += y[:k] * np.sin(a) * g
    return out / np.max(np.abs(out)) * vel, L / SR


@functools.lru_cache(None)
def cc0(name): y, sr = sf.read(os.path.join(SMP, "vox_cc0", name + ".wav"), always_2d=True); return norm(signal.resample_poly(y.mean(1), 160, 147))
LEADER = {"hey1": .068, "hey2": .012}


def shout(song, t, kind="hey", vel=1.0, track="vox", leader=True, cue=None, **kw):
    """The crowd plus, on HEY, one front man (a real CC0 shout). The vowel, not the breath, lands on the beat."""
    y, ld = crowd(kind, vel, **kw); song.add(track, y, max(t - ld + .010, 0))
    if leader and kind == "hey":
        nm = "hey1" if kw.get("seed", 0) % 2 else "hey2"; x = _rs(cc0(nm), 1.0 if nm == "hey1" else 4.0); song.add(track, taper(x) * vel * .42, max(t - LEADER[nm] / (1.06 if nm == "hey1" else 1.26) + .004, 0), pan=.12 if nm == "hey1" else -.12)
    song.cue(t, "CROWD", cue or ("HEY!" if kind == "hey" else "HO!"), 3 if vel > .85 else 2)


def choir(midis, dur, vel=1.0, men=10, seed=0, att=.2, rel=.3, bend=0.0, detune=.08, lp=2600, kind="ho"):
    """Held "oh" from overlapping grains of the same real men's vowels, each at his own pitch; bend = the whole choir
    slides by that many semitones (the unsettling texture of V3)."""
    r = rng(seed + 9100); n = int((dur + rel) * SR); out = np.zeros((n + 4800, 2)); V = _voices(kind); G = int(.075 * SR); win = np.hanning(G)
    for j in range(men):
        x, f0, ld = V[j % len(V)]; ps0 = 2 ** ((midis[j % len(midis)] + r.normal(0, detune)) / 12) * 8.1758 / f0
        while ps0 > 1.45: ps0 /= 2
        while ps0 < .7: ps0 *= 2
        a = int((ld + .05) * SR); b = max(a + 2000, int(len(x) * .70) - int(G * ps0)); y = np.zeros(n + 4800); i = 0
        while i < n - 1:
            ps = ps0 * 2 ** (bend / 12 * np.clip((i / SR - .25 * dur) / (.6 * dur), 0, 1)); T = SR / (f0 * ps); q = a + r.random() * (b - a) + np.arange(G) * ps * (1 + .005 * np.sin(TAU * 5 * i / SR + j)); y[i:i + G] += np.interp(q, np.arange(len(x)), x, right=0) * win; i += int(max(round(G / 4 / T), 1) * T)
        p = (r.uniform(-.9, .9) + 1) * np.pi / 4; y = norm(y); out[:, 0] += y * np.cos(p); out[:, 1] += y * np.sin(p)
    t = np.arange(len(out)) / SR; e = np.clip(t / att, 0, 1) ** 1.3 * np.where(t < dur, 1, np.exp(-(t - dur) / (rel / 3))); out = butter(butter(out, "low", lp), "high", 130); return out / np.max(np.abs(out)) * e[:, None] * vel
