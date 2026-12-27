"""The band of the second round: Surge XT presets (real synthesizer, factory sounds) for everything with a pitch, recorded club drums (Sonic Pi sample set and the CC0 clap/snare recordings) for everything without."""
import functools, json, os
import soundfile as sf
from desk import *
from desk import _gate
import surge
HERE = os.path.dirname(os.path.abspath(__file__)); SPI = os.environ.get("SPI_DIR", os.path.normpath(HERE + "/../../previews_3/samples/spi")); TUNE = json.load(open(HERE + "/tuning.json"))      # preset -> semitones it sounds away from the key pressed


@functools.lru_cache(None)
def smp(n, semi=0., cut=None, rel=.03):
    """a recording at 48 kHz, moved by `semi` semitones like a tape, cut to `cut` seconds"""
    y, sr = sf.read(f"{SPI}/{n}.flac", always_2d=True); y = y.mean(1); i = np.argmax(np.abs(y) > .02 * np.abs(y).max()); y = y[max(i - 8, 0):]; r = 2 ** (semi / 12) * sr / SR; k = np.arange(int(len(y) / r) - 1) * r; y = np.interp(k, np.arange(len(y)), y) if r < 1.05 else np.interp(k, np.arange(len(y)), lp(y, .45 * SR / r))
    if cut: y = y[: int(cut * SR)]
    return ends(unit(y), .0002, min(rel, .5 * len(y) / SR))


def kick(root, tail=.26, knock=.35, click=.25, body="bd_haus", base=55., g=1.35):
    """a produced house kick tuned to the song, the knock of a techno kick and a short beater in front"""
    y = smp(body, 12 * np.log2(root / base), tail, .10); y = drive(y, g); k = hp(smp("bd_tek", 0, .06, .03), 180); c = hp(smp("bd_zum", 5, .03, .02), 1500); return ends(mixin((unit(y), 1., 0), (unit(k), knock, 0), (unit(c), click, 0)), .0002, .02)


def clap(i=0, v=1., snare=.5, bite=.5):
    """three recordings of clapping hands, a tight electronic snare and a dry snap under them"""
    r = rng("clap", i); m = [(st(rms1(hp(S.drum("clap_g", .92, idx=i), 420)), -.55), .75, r.uniform(0, 90)), (st(rms1(hp(S.drum("clap_w0", .95, idx=i), 500)), .55), .75, r.uniform(20, 120)), (st(rms1(hp(S.drum("clap_1", .99, idx=i), 500))), .8, 0),
        (st(rms1(hp(smp("sn_dub", 2, .16, .08), 170))), snare, 0), (st(rms1(hp(smp("perc_snap", 0, .10, .05), 900))), bite, 0)]
    return mixin(*m) * v


def chh(i=0, v=1., n="hat_zap", semi=0.): return hp(smp(n, semi + (0, .3, -.3)[i % 3], .07, .04), 5000) * v
def ohh(v=1., n="hat_raw", semi=0., d=.13): return hp(mixin((rms1(smp(n, semi, d, .05), .05), 1., 0), (rms1(hp(smp("drum_cymbal_open", 2, d, .06), 5500), .05), .6, 0)), 5000) * v
def crash(d=1.6): return st(hp(smp("drum_cymbal_hard", 1, d, .8), 1800))
def rise(d, a=500, b=7000):
    """half a bar of air before the drop, quiet"""
    n = int(d * SR); w = rng("rise").standard_normal((n, 2)); u = np.arange(n) / n; o = np.zeros((n, 2)); E = np.geomspace(a, b, 9)
    for k in range(8): o += bp(w, E[k], E[k + 1]) * np.exp(-((u * 8 - k - .5) / 1.3) ** 2)[:, None]
    return ends(o, .02, .006) * (u ** 1.8)[:, None]


def synth(name, ev, C, bpm, oct=0, len_=.92, vel=1., set=None, auto=None, least=.03):
    """one preset plays a list of events (dicts with t, d, m, v) from the first to the last bar -> audio as long as the piece, at a fixed loudness"""
    off = TUNE.get(name, 0); y = surge.play(name, [(max(e["t"], .001), max(e["d"] * len_, least), e["m"] - off + 12 * oct, min(1., e["v"] * vel)) for e in ev], C.n / SR, bpm, set, auto)
    y = np.pad(y, ((0, max(0, C.n - len(y))), (0, 0)))[: C.n]; l = loudness(y); return y * db(-20 - l) if np.isfinite(l) else y


def stack(layers, ev, C, bpm):
    """layers = [(preset, octave, dB, options)] -> their sum"""
    o = 0
    for l in layers: o = o + synth(l[0], ev, C, bpm, l[1], **(l[3] if len(l) > 3 else {})) * db(l[2])
    return o


def opened(y, C, a=700., b=5200., till=None):
    """the filter that opens under the narrator: from a to b Hz until the drop"""
    F = np.geomspace(a, b, 6); u = np.clip(np.arange(len(y)) / (C.drop * SR), 0, 1) * 5; o = np.zeros_like(y)
    for k, f in enumerate(F): w = np.clip(1 - np.abs(u - k), 0, 1)[:, None]; o += w * lp(y, f, 2)
    return o


def evs(C, tab, form, first=0): return [e for b, f in enumerate(form) if f is not None for e in line(C, b + first, tab[f])]
def chords(C, tab, form, steps, first=0): return [dict(t=C.t(b + first, s), d=C.d(b + first, s, l), m=nn(x), v=v) for b, f in enumerate(form) for s, l, v in steps for x in tab[f].split()]
