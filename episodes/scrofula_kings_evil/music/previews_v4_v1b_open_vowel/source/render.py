"""python3 render.py v1 v2 v3 [--stems] [--tmp]
Second round: previews WITH the narrator. The whole piece (intro, drop, ten more bars) is mixed and mastered, the narrator is laid on top, then the first 15.000 s are cut out; nothing is done to the last samples.
-> ../SCROFULA_*_NARRATED.wav (15.000 s, 48 kHz, 24 bit), ../music_only/ (the same 15 s without the voice and the whole piece), ../cues/*_BEATS.json. --tmp: all of it into $SCROF_TMP. --stems: every bus into $SCROF_TMP/stems."""
import sys, os, json, importlib, time
import numpy as np, soundfile as sf
import studio
from studio import SR, hp, lp, db, over, floor_, compressor_gain, limiter_gain
import samp
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); TMP = os.environ.get("SCROF_TMP", "/tmp/scrofula"); CUT = 15 * SR; NARR = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../previews_v2/narration"))


def master(x, lufs, ceiling, tone=None, knee=.72, glue=(-12., 1.6, .020, .12), a=0):
    """HP 25 -> mono below 110 Hz -> tone -> bus glue -> clipper (drum tips) -> limiter; the loudness target is read from the drop (sample a) to 15 s, the processing runs through"""
    import pyloudnorm as pyln
    x = hp(floor_(x), 25); lo = lp(x, 110, 4); x = x - lo + lo.mean(1, keepdims=True)
    if tone: x = tone(x)
    M = pyln.Meter(SR); x = x * db(-15. - M.integrated_loudness(x[a:CUT])); g = compressor_gain(np.abs(x).max(1), *glue, knee=6.)[:, None]; pre = 1.; c = db(ceiling)
    def cl(u): a = np.abs(u); k = knee * c; r = .985 * c - k; return np.sign(u) * np.where(a <= k, a, k + r * np.tanh((a - k) / r))
    for _ in range(7): y = over(x * g * pre, cl); lim = limiter_gain(y, ceiling_db=ceiling - .1); out = y * lim[:, None]; pre *= db(lufs - M.integrated_loudness(out[a:CUT]))
    return out, dict(lufs=round(float(M.integrated_loudness(out[a:CUT])), 2), glue_db=round(float(-20 * np.log10(g.min())), 1), clip_db=round(float(20 * np.log10(np.abs(x[a:CUT] * g[a:CUT] * pre).max() / c)), 1), limiter_db=round(float(-20 * np.log10(lim[a:CUT].min())), 2))


def voice(D, x, start, duck_=1.5, over=-4.7, carve=6.):
    """the narrator on top: the song dips a little while he speaks, and more in the band of the consonants (700 to 4200 Hz) than elsewhere, so that one still hears it build, he sits in a small room; a safety limiter for the sum"""
    from scipy.signal import fftconvolve
    import pyloudnorm as pyln
    v, _ = sf.read(f"{NARR}/narration_dry.wav"); J = json.load(open(f"{NARR}/narration.json")); n = len(x); t = np.arange(n) / SR; i = int(start * SR); q = np.zeros(n); q[i:i + len(v)] = v; end = start + J["end"]; q *= db(-13. + over - pyln.Meter(SR).integrated_loudness(v))
    pk = np.abs(q).max(); q = np.where(np.abs(q) > .5, np.sign(q) * (.5 + .22 * np.tanh((np.abs(q) - .5) / .22)), q); r = np.random.default_rng(3); k = np.arange(int(.35 * SR)) / SR; ir = np.stack([studio.bp(r.standard_normal(len(k)) * np.exp(-k / .05), 200, 3400) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([fftconvolve(q, ir[:, c])[:n] for c in (0, 1)], 1) * db(-23)
    e = np.interp(t, [0, start, start + .06, end - .05, end + .12, 99], [1, 1, 1, 1, 0, 0]); e = e * e * (3 - 2 * e); g = db(-duck_ * e)[:, None]; mid = studio.lp(studio.hp(x, 700, 1), 4200, 1); xg = (x - mid * (1 - db(-carve * e))[:, None]) * g; y = xg + q[:, None] + np.roll(wet, 500, 0); lim = limiter_gain(y, ceiling_db=-1.7)[:, None]; sp = slice(int((start + .05) * SR), int(end * SR)); b = lambda u: studio.bp(u, 300, 4000); w = int(.05 * SR); f = lambda u: np.sqrt(np.convolve(u ** 2, np.ones(w) / w, "same")); ev, em = f(b(q[sp])), f(b(xg[sp].mean(1))); on = ev > .15 * ev.max(); snr = 20 * np.log10(ev[on] / em[on]); return y * lim, dict(voice="%.2f-%.2f s" % (start + J["start"], end), voice_over_music="median %+.1f dB, weakest tenth %+.1f" % (np.median(snr), np.percentile(snr, 10)), limiter="%.1f dB" % (20 * np.log10(lim[:CUT].min())))


def run(x, only=None, stems=False, out=OUT):
    from lep import mixdown
    t0 = time.time(); m = importlib.import_module(f"song_{x}"); samp.reset(); D = m.song(only); P = mixdown(D, m.T, m.FX, getattr(m, "INTRO", None), getattr(m, "IBARS", 2), getattr(m, "RIDES", None)); P = m.post(P, D) if hasattr(m, "post") else P
    y, info = master(sum(P.values()), m.LUFS, m.CEIL, getattr(m, "TONE", None), a=int(D.t(0) * SR), **getattr(m, "MASTER", {})); dith = lambda y: np.clip(y + (np.random.default_rng(7).random(y.shape) - np.random.default_rng(8).random(y.shape)) / 2 ** 23, -1, 1); y[:24] *= np.linspace(0, 1, 24)[:, None]; [os.makedirs(f"{out}/{d}", exist_ok=True) for d in ("music_only", "cues")]
    z, vi = voice(D, y, m.VOICE, getattr(m, "DUCK", 1.5)); end = int(D.t(m.NB) * SR); f = f"{out}/{m.NAME}_NARRATED.wav"; sf.write(f, dith(z)[:CUT], SR, subtype="PCM_24"); sf.write(f"{out}/music_only/{m.NAME}_MUSIC.wav", dith(y)[:CUT], SR, subtype="PCM_24"); sf.write(f"{out}/music_only/{m.NAME}_CONTINUOUS.wav", dith(y)[:end], SR, subtype="PCM_24"); sf.write(f"{out}/music_only/{m.NAME}_CONTINUOUS_NARRATED.wav", dith(z)[:end], SR, subtype="PCM_24")
    if stems:
        d = f"{TMP}/stems/{m.NAME}"; os.makedirs(d, exist_ok=True); [os.remove(f"{d}/{q}") for q in os.listdir(d)]; [sf.write(f"{d}/{b}.wav", v[:end], SR, subtype="FLOAT") for b, v in P.items()]
    json.dump(dict(file=f"{m.NAME}_NARRATED.wav", bpm=m.BPM, key=m.KEY, swing_16th=m.SW, seconds_per_bar=round(4 * D.beat, 5), drop=round(D.t(0), 4), narration=vi["voice"], note="bar 1 starts at the drop; earlier bars are 0, -1, -2", sections=[dict(name=n, bars=[a + 1, z], t0=round(max(D.t(a), 0), 4), t1=round(D.t(z), 4)) for a, z, n in m.CHECK], cues=sorted(D.marks, key=lambda q: q["t"]), kicks=[round(k, 4) for k in sorted(D.kicks)], notes=D.log), open(f"{out}/cues/{m.NAME}_BEATS.json", "w"), indent=0)
    print(m.NAME, info, vi, "%.0f s" % (time.time() - t0)); return f


if __name__ == "__main__":
    a = [q for q in sys.argv[1:] if not q.startswith("--")]
    if len(a) > 1:
        import subprocess
        sys.exit(max(p.wait() for p in [subprocess.Popen([sys.executable, __file__, x] + [q for q in sys.argv[1:] if q.startswith("--")]) for x in a]))
    run(a[0], None, "--stems" in sys.argv, TMP if "--tmp" in sys.argv else OUT)
