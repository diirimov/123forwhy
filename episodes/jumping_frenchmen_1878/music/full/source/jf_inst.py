"""JUMPING FRENCHMEN instruments. Real recordings wherever a real thing exists; synthesis only for the club low end
(kick, bass) and as a quiet body under the bowed notes.
  fiddle      VSCO-2 CE solo violin, loud spiccato + sustained bow (CC0), with TETANUS's additive fiddle under it
  strings     VSCO-2 CE violin / viola / cello sections, spiccato and pizzicato (CC0)
  accordion   a Hohner button accordion, FreePats (CC0)
  banjo       6-string banjo, itsclipping "ganjo" (CC0) ; double bass thump: D. Smolken (CC0)
  axe, knock  Kenney impact and chop recordings (CC0) + VCSL claves, woodblock, slapstick, cajon, log drum (CC0)
  boots       real leather-shoe stomps on floorboards (CC0) + cajon body
  men         MSWC single words from real men (CC BY 4.0), see build_voices.py ; two CC0 shouts
  breath      Coswara volunteers (CC BY 4.0)
"""
import os, re, glob, json, functools
import numpy as np, soundfile as sf
import jl_inst as J
import tet_inst as T
from jl_inst import SR, flt, rng, read, loud, f0_near, _interp, tame, drum, HOME, VCSL, VSCO
from dsp import butter, filt

SMP = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../samples"))
J.SMP = SMP                                                                 # the feet live in ../../samples/feet
ST = f"{VSCO}/Strings"
#      name: (glob, regex, loudness window s, onset threshold, seconds kept)
BANKS = {
    "vl_spic": (f"{ST}/Solo Violin/spic/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .12, .10, .9),
    "vl_arco": (f"{ST}/Solo Violin/Arco Vib/*_f.wav", r"_([A-G])(#?)(\d)_f", .9, .30, 3.5),
    "vl_pizz": (f"{ST}/Solo Violin/Pizz/*_f_RR*.wav", r"_([A-G])(#?)(\d)_f", .12, .10, .9),
    "vls_spic": (f"{ST}/Violin Section/Spic/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .16, .38, .8),
    "vls_pizz": (f"{ST}/Violin Section/Pizz/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .12, .18, .8),
    "va_spic": (f"{ST}/Viola Section/spic/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .16, .35, .8),
    "va_pizz": (f"{ST}/Viola Section/pizz/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .12, .15, .8),
    "vc_spic": (f"{ST}/Cello Section/spic/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .16, .35, .9),
    "vc_pizz": (f"{ST}/Cello Section/pizzT/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .14, .15, .9),
    "acc": (f"{SMP}/accordion/Button Accordion HN *.flac", r"HN ([A-G])(#?)(\d)\.", .3, .30, 1.4),
    "marimba": (f"{VCSL}/Idiophones/Struck Idiophones/Marimba/*_loud_*.wav", r"_([A-G])(#?)(\d)_loud", .15, .10, 1.0),
}
PC = J.PC


@functools.lru_cache(maxsize=None)
def bank(name):
    """[(measured midi, wave)]: onset trimmed at the attack (sections speak late), loudness normalised, pitch MEASURED"""
    pat, rx, lw, thr, keep = BANKS[name]; raw = []
    for p in sorted(glob.glob(pat)):
        m = re.search(rx, p)
        if not m: continue
        lab = 12 * (int(m.group(3)) + 1) + PC[m.group(1).lower()] + (1 if m.group(2) else 0)
        x = read(p); e = np.sqrt(np.convolve(x ** 2, np.ones(96) / 96, "same")); pk = e[: int(1.0 * SR)].max(); i = int(np.argmax(e > thr * pk))
        x = x[max(i - int(.002 * SR), 0):][: int((keep + .6) * SR)].copy(); k = min(len(x), 72); x[:k] *= np.linspace(0, 1, k)
        raw.append((lab, x))
    if not raw: raise RuntimeError("empty bank " + name + " " + pat)
    votes = {-12: 0., 0: 0., 12: 0.}
    for lab, x in raw[:: max(1, len(raw) // 12)]:
        s = x[1200:12000]; S = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 17)); fr = np.arange(len(S)) * SR / (1 << 17); best = {}
        for o in votes:
            f = 440 * 2 ** ((lab + o - 69) / 12); w = lambda q: max(np.interp(q * r, fr, S) for r in (.985, .99, .995, 1, 1.005, 1.01, 1.015))
            best[o] = sum(w(f * h) for h in (1, 3, 5)) + .5 * w(2 * f) - sum(w(f * (h + .5)) for h in (0, 1, 2))
        votes[max(best, key=best.get)] += 1
    off = max(votes, key=votes.get); out = []
    for lab, x in raw:
        a, b = (.35, 1.2) if name in ("vl_arco", "acc") else (.02, .30)
        m, _ = f0_near(x, lab + off, a, b); out.append((m, x / (loud(x, 0 if name != "vl_arco" else .3, lw) + 1e-9) * .1))
    out.sort(key=lambda z: round(z[0], 2)); return off, out


def play(name, midi, dur, vel=.9, idx=0, rel=.05, scoop=0., scoop_t=.05, fall=0., fall_t=.10, bend=None, start=0., att=0., tilt=True):
    zs = bank(name)[1]; d = min(abs(z[0] - midi) for z in zs); c = [z for z in zs if abs(z[0] - midi) < d + .7]
    m0, x = c[idx % len(c)]; n = int((dur + rel) * SR); t = np.arange(n) / SR; p = np.full(n, float(midi) - m0)
    if scoop: p -= scoop * np.exp(-t / (scoop_t / 2.5))
    if bend: p += np.interp(t, [b[0] for b in bend], [b[1] for b in bend])
    if fall: p -= fall * np.clip((t - (dur - fall_t)) / (fall_t + rel), 0, 1) ** 1.5
    y = _interp(x, 1 + start * SR + np.cumsum(2 ** (p / 12)) - 2 ** (p[0] / 12)); k = int(dur * SR)
    y[k:] *= np.cos(np.linspace(0, np.pi / 2, n - k)) ** 2
    if att: y *= np.clip(t / att, 0, 1) ** .7
    if tilt and vel < .85: y = .5 * y + .5 * flt(y, hi=1200 + 6000 * vel, o=1)
    return y * vel


def put(out, y, o=0, g=1.0):
    m = min(len(y), len(out) - o)
    if m > 0: out[o:o + m] += g * y[:m]
    return out


# ---------------------------------------------------------------------------------------------------- bowed
@functools.lru_cache(maxsize=None)
def _add_fid(midi, dur, art, glide, seed):
    n = int((dur + .16) * SR); return T.render_fiddle([dict(t=0., dur=dur, midi=midi, vel=.85, art=art, glide=glide)], n, seed=seed)


def fiddle(midi, dur, vel=.9, idx=0, scoop=0., fall=0., drone=None, bite=1.0, slide=None, body=.85, wild=0.):
    """one bow stroke: real spiccato for the grab of the hair, the real sustained bow behind it when the note is longer than a
    16th, and the additive fiddle as an even body. drone: an open string sounding with it. slide: starts on that note and
    falls/climbs in. wild: a wide, nervous pitch shake (semitones) on held notes."""
    r = rng("fid", midi, idx); n = int((dur + .16) * SR); y = np.zeros(n); t = np.arange(n) / SR; b = [(0, slide - midi), (.055, 0)] if slide is not None else None
    if wild:
        g = np.arange(0, dur + .1, .008); b = [(float(a), float(wild * np.clip((a - .10) / .1, 0, 1) * np.sin(2 * np.pi * 7.2 * a))) for a in g]
    det = float(r.normal(0, .035))
    put(y, play("vl_spic", midi + det, min(dur, .30), 1.0, idx, rel=.07, scoop=scoop, bend=b, fall=fall if dur < .25 else 0), 0, .95 * bite)
    if dur > .15:
        a = play("vl_arco", midi + det, dur, 1.0, idx, rel=.09, scoop=scoop, scoop_t=.07, bend=b, fall=fall, start=.55, att=.05); put(y, a, 0, .85)
    art = "marcato" if dur < .15 else "accent"
    z = _add_fid(int(midi), round(float(dur), 4), art, None if not scoop else float(midi - scoop), 3 + idx % 5) if not (b and wild) and slide is None else None
    if z is not None: put(y, z / (np.sqrt(np.mean(z[: int(.1 * SR)] ** 2)) + 1e-9) * .075, 0, body)
    if drone is not None: put(y, play("vl_spic", drone, min(dur, .25), 1.0, idx + 1, rel=.06), int(.004 * SR), .42)
    return y * vel


def low_strings(midi, dur, vel=.9, idx=0, scoop=0., fall=0., **k):
    """violas or celli in unison, short and biting"""
    return play("va_spic" if midi >= 55 else "vc_spic", midi, dur, vel, idx, rel=.05, scoop=scoop, fall=fall)


def section(midis, dur, vel=.9, idx=0, rel=.05, fall=0., scoop=0.):
    """string-section stab: each note on the section it belongs to"""
    y = np.zeros(int((dur + rel + .02) * SR))
    for i, m in enumerate(midis): put(y, play("vls_spic" if m >= 62 else ("va_spic" if m >= 52 else "vc_spic"), m, dur, vel, idx + i, rel=rel, fall=fall, scoop=scoop), int(.002 * i * SR))
    return y / len(midis) ** .5


def pizz(midis, dur=.2, vel=.9, idx=0, spread=.004):
    ms = midis if np.iterable(midis) else [midis]; y = np.zeros(int((dur + .2) * SR))
    for i, m in enumerate(ms):
        a = "vls_pizz" if m >= 62 else ("va_pizz" if m >= 52 else "vc_pizz"); put(y, play(a, m, dur, vel, idx + i, rel=.08), int(i * spread * SR))
        if m >= 55: put(y, play("vl_pizz", m, dur, vel, idx + i, rel=.08), int(i * spread * SR), .7)
    return y / len(ms) ** .5


def accordion(midis, dur, vel=.9, idx=0, scoop=0., fall=0., low=.0, wrong=0., **k):
    """the real Hohner, one reed block per note, quick bellows attack; low adds the octave below"""
    ms = list(midis) if np.iterable(midis) else [midis]; y = np.zeros(int((dur + .08) * SR)); t = np.arange(len(y)) / SR
    for i, m in enumerate(ms):
        put(y, play("acc", m + wrong, dur, 1.0, idx + i, rel=.045, scoop=scoop, scoop_t=.05, fall=fall, att=.004, tilt=False))
        if low: put(y, play("acc", m - 12, dur, 1.0, idx + i, rel=.045, att=.006, tilt=False), 0, low)
    y *= 1 + .28 * np.exp(-t / .035); y = filt(y, "peak", 3000, .8, -2.5); return y / len(ms) ** .5 * vel


def banjo(midi, dur, vel=.9, idx=0, scoop=0., fall=0., **k):
    y = J.play("banjo", midi, max(dur, .16), vel, idx, rel=.07, scoop=scoop, fall=fall); return y


# ---------------------------------------------------------------------------------------------------- wood, iron, boots
@functools.lru_cache(maxsize=None)
def wood(kind):
    """[(wave)] aligned: the loudest moment of the attack is at sample 0.6 ms"""
    pat = {"chop": f"{SMP}/axe/chop.ogg", "mid": f"{SMP}/axe/impact_wood_medium_*.ogg", "heavy": f"{SMP}/axe/impact_wood_heavy_*.ogg", "light": f"{SMP}/axe/impact_wood_light_*.ogg",
           "plank": f"{SMP}/axe/impact_plank_medium_*.ogg", "slap": f"{VCSL}/Idiophones/Struck Idiophones/Slapstick/slapstick_rr*.wav", "log": f"{VCSL}/Idiophones/Struck Idiophones/Slit Drum/LogDrum*_v3_*.wav",
           "cajon": f"{VCSL}/Idiophones/Struck Idiophones/Cajon/Cajon_hit1_f*.wav"}[kind]; out = []
    for p in sorted(glob.glob(pat)):
        x = read(p); e = np.abs(x); i = int(np.argmax(e > .5 * e.max())); x = x[max(i - 60, 0):][: int(.6 * SR)].copy(); k = min(len(x), 24); x[:k] *= np.linspace(0, 1, k)
        k = min(len(x) // 3, int(.05 * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; out.append(x / (loud(x, 0, .15) + 1e-9) * .1)
    if not out: raise RuntimeError("no wood " + kind + " " + pat)
    return out


def _w(kind, idx, pitch=0., length=None):
    ts = wood(kind); x = ts[idx % len(ts)]; q = 2 ** (pitch / 12)
    if pitch: x = _interp(np.pad(x, (1, 4)), 1 + np.arange(int(len(x) / q)) * q)
    if length: k = min(len(x), int(length * SR)); x = x[:k] * np.exp(-np.arange(k) / (length * .45 * SR))
    return x


def axe(vel=1.0, idx=0, pitch=0., deep=1.0, bright=1.0):
    """an axe biting into a trunk: the blade's crack, the wood's 'tock', the trunk's thud"""
    r = rng("axe", idx); p = pitch + float(r.uniform(-.5, .5)); y = np.zeros(int(.42 * SR))
    put(y, _w("chop", 0, p - 1.0 + float(r.uniform(-1, 1)), .16), 0, .50 * bright); put(y, _w("slap", idx, p - 5, .07), 0, .22 * bright)
    put(y, _w("mid", idx, p + 1.5, .20), int(.0006 * SR), .75); put(y, _w("plank", idx + 1, p + 2, .24), int(.0012 * SR), .55 * deep)
    put(y, _w("log", 0, p + 3, .14), int(.0008 * SR), .30); y = flt(y, 95, 9500); return tame(y, .42) * vel


def knock(vel=1.0, idx=0, pitch=0., hollow=1.0):
    """knuckles on a plank door: dry, hollow, close"""
    r = rng("knock", idx); p = pitch + float(r.uniform(-.25, .25)); y = np.zeros(int(.32 * SR))
    put(y, _w("light", idx, p, .13), 0, .75); put(y, _w("mid", idx + 2, p + 3, .16), 0, .55 * hollow); put(y, _w("log", 1, p, .12), int(.0008 * SR), .45 * hollow)
    put(y, drum("claves", idx=idx, pitch=p - 13, length=.10), 0, .22); return tame(flt(y, 130, 8000), .42) * vel


def boots(vel=1.0, idx=0, n=5, spread=.013, width=.75, deep=1.0):
    """n men in boots on a plank floor, together. stereo"""
    r = rng("boots", idx); out = np.zeros((int(.5 * SR), 2))
    for k in range(n):
        x, a = J._cut("feet", "stomp_" + "LR"[(k + idx) % 2])[(idx * 3 + k) % 4]; p = float(r.uniform(-3.2, -.4)); q = 2 ** (p / 12)
        x = _interp(np.pad(x, (1, 4)), 1 + np.arange(int(len(x) / q)) * q)[int(max(a / q - .004 * SR, 0)):]; b = _w("cajon", idx + k, p - 3, .16); y = np.zeros(int(.4 * SR)); put(y, x, 0, .9); put(y, b, int(.003 * SR), .55 * deep); put(y, _w("plank", idx + k, p, .2), int(.003 * SR), .45 * deep)
        o = 0 if k == 0 else int(r.uniform(.001, spread) * SR); g = 1.0 if k == 0 else float(r.uniform(.5, .8)); pn = 0 if k == 0 else width * float(r.uniform(-1, 1)); th = (pn + 1) * np.pi / 4
        m = min(len(y), len(out) - o); out[o:o + m, 0] += g * np.cos(th) * y[:m]; out[o:o + m, 1] += g * np.sin(th) * y[:m]
    out = np.stack([tame(flt(out[:, c] / n ** .5, 55, 9000), .5) for c in (0, 1)], 1); return out * vel


# ---------------------------------------------------------------------------------------------------- men
@functools.lru_cache(maxsize=None)
def _takes(word):
    M = json.load(open(f"{SMP}/voices/voices.json")); return [(read(f"{SMP}/voices/{f}"), v["anchor"]) for f, v in sorted(M.items()) if f.startswith(word + "_")]


@functools.lru_cache(maxsize=None)
def _hey1():
    """a real shouted HEY! (CC0), cut at its onset; the vowel sits 45 ms in"""
    x = read(f"{SMP}/vox_cc0/hey1.wav"); e = np.sqrt(np.convolve(x ** 2, np.ones(240) / 240, "same")); i = int(np.argmax(e > .05 * e.max())); b = np.sqrt(np.convolve(flt(x, 250, 1200) ** 2, np.ones(480) / 480, "same")); return x[i:], max(float(np.argmax(b > .5 * b.max()) - i) / SR, 0.)


LEADERS = {"jump": (3, 0, 4), "again": (8, 8, 3), "hey": ("hey1", 1, 5), "clap": (0, 1, 2), "hello": (3, 5, 6), "helloe": (0, 0, 0)}      # who shouts out front, in turn: the least processed, clearest takes


def men(word, vel=1.0, n=7, idx=0, dur=.42, spread=.007, width=.8, lead=1.0, tune=0.):
    """n different real men shout one word together, one of them out front. -> (stereo, anchor seconds of the stressed vowel)"""
    T_ = _takes(word); r = rng("men", word, idx); A = .24 if word == "again" else .16; N = int((A + dur + .12) * SR); out = np.zeros((N, 2)); ld = LEADERS[word][idx % 3]; order = [ld] + [q for q in r.permutation(len(T_)) if q != ld]
    for k in range(min(n, len(order))):
        x, a = _hey1() if order[k] == "hey1" else T_[order[k]]; p = tune + float(r.uniform(-.6, .6)) if k else (1. if word == "again" and idx % 2 else 0.); q = 2 ** (p / 12); x = _interp(np.pad(x, (1, 4)), 1 + np.arange(int(len(x) / q)) * q); a = a / q
        if a > A: x = x[int((a - A) * SR):]; x[:480] *= np.linspace(0, 1, 480); a = A
        if word == "again": k0 = int(max(a - .015, 0) * SR); x = x.copy(); x[:k0] *= 2.0                     # the unstressed 'a-g' must survive the band
        L = int((a + dur * (1 if k == 0 else float(r.uniform(.8, 1)))) * SR); x = x[:L].copy(); e = min(int(.05 * SR), len(x) // 3); x[-e:] *= np.cos(np.linspace(0, np.pi / 2, e)) ** 2
        x = x / (np.sqrt(np.mean(np.sort(x ** 2)[-int(.12 * SR):])) + 1e-9) * .16; far = 0 if k == 0 else float(r.uniform(.2, 1))
        if far: x = flt(x, 150 + 120 * far, 6500 - 2600 * far, 1)
        o = int((A - a + (0 if k == 0 else abs(r.normal(.004, spread)))) * SR); o = max(o, 0); g = lead if k == 0 else .50 * (1 - .4 * far); pn = 0. if k == 0 else width * (2 * (k - .5) / max(n - 1, 1) - 1); th = (pn + 1) * np.pi / 4
        m = min(len(x), N - o); out[o:o + m, 0] += g * np.cos(th) * x[:m]; out[o:o + m, 1] += g * np.sin(th) * x[:m]
    return out / max(n, 1) ** .35 * vel, A


@functools.lru_cache(maxsize=None)
def _breath(k):
    x = read(f"{SMP}/breath/{k}.wav"); e = np.sqrt(np.convolve(x ** 2, np.ones(240) / 240, "same")); a = int(np.argmax(e > .22 * e.max())); x = x[max(a - 240, 0):]; return x / (loud(x, 0, .15) + 1e-9) * .1


def breath(kind, vel=1.0, dur=.12, pitch=0.):
    """a real breath, cut short: puffN (out), minN (in), finN, foutN, gasp_m"""
    x = _breath(kind); q = 2 ** (pitch / 12); x = _interp(np.pad(x, (1, 4)), 1 + np.arange(int(len(x) / q)) * q) if pitch else x
    n = min(len(x), int(dur * SR)); y = x[:n].copy(); k = min(n // 2, int(.03 * SR)); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; k = min(120, n); y[:k] *= np.linspace(0, 1, k); return flt(y, 350, 9000) * vel


# ---------------------------------------------------------------------------------------------------- low end
kick = J.kick


def bass(midi, dur, vel=1.0, idx=0, glide=None, snap=3.0, thump=1.0, growl=1.0, cut=1.0, sub8=None, ghost=False):
    """the bounce: TETANUS's rubber pluck (two detuned saws under a falling low-pass) on a clean sine, with the snap of a real
    double bass on the front. Notes above E2 get the octave below, so an octave pop never loses its floor. ghost: the
    muted 16ths right after a kick are played as string and wood only, so the kick's own tail stays whole."""
    n = int((dur + .02) * SR); t = np.arange(n) / SR; p = np.full(n, float(midi)) + snap * np.exp(-t / .013)
    if glide is not None: p += (glide - midi) * np.exp(-t / .026)
    f = J.hz(p); ph = 2 * np.pi * np.cumsum(f) / SR; env = J._env(n, dur, .003, .014)
    saw = T._polyblep_saw(f, .1) + .6 * T._polyblep_saw(f * 1.004, .43); from dsp import svf_tv
    tone = svf_tv(saw * .5, np.minimum(300 + 1500 * cut * np.exp(-t / .055), 9000), 1.0, 0)
    s8 = (.45 if midi >= 41 else 0.) if sub8 is None else sub8
    sub = (1 - .35 * (s8 > 0)) * np.sin(ph) + s8 * np.sin(ph / 2)
    w = J.play("upright", midi, dur, 1.0, idx, rel=.016, tilt=False); w = np.tanh(flt(w, 130, 1300) * 12) / 12; m = min(len(w), n)
    x = (.25 if ghost else .80) * sub + (.40 if ghost else .62) * growl * np.tanh(1.6 * tone); x[:m] += thump * 4.5 * w[:m]
    if ghost: x = flt(x, 90)                                                      # a dead note: string and wood, no floor
    return x * env * (.84 + .16 * np.exp(-t / .06)) * vel * .16


def boom(vel=1.0, f1=43.0, decay=.32, length=.9):
    n = int(length * SR); t = np.arange(n) / SR; f = f1 + 55 * np.exp(-t / .05); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / decay) * np.minimum(t / .003, 1)
    k = int(.05 * SR); y[-k:] *= np.linspace(1, 0, k); return np.tanh(1.4 * y) / 1.2 * vel * .5


def pizz_one(midi, dur, vel=.9, idx=0, **k): return pizz(midi, max(dur, .14), vel, idx)


@functools.lru_cache(maxsize=None)
def _clang(k):
    P = sorted(glob.glob(f"{VCSL}/Idiophones/Struck Idiophones/Brake Drum/BrakeDrum2_Hammer*_v2_*.wav"))
    x = read(P[k % len(P)]); e = np.abs(x); i = int(np.argmax(e > .05 * e.max())); return x[max(i - 24, 0):] / (e.max() + 1e-9)


def clang(vel=1.0, pitch=0., idx=0, dur=.32):
    """a tin plate on a wooden floor: a real struck brake drum, thinner (up), damped by the floor, dark on top"""
    x = _clang(idx); q = 2 ** ((5 + pitch) / 12); y = _interp(np.pad(x, (1, 4)), 1 + np.arange(int(min(len(x) / q, dur * SR))) * q); n = len(y); t = np.arange(n) / SR
    y = flt(y * np.exp(-t / .085), 420, 5600); k = int(.03 * SR); y[-k:] *= np.linspace(1, 0, k); return (y / np.abs(y).max() + .25 * np.pad(_w("plank", idx, 2, .12), (0, n))[:n]) * vel * .30
