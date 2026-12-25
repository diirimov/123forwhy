"""python3 render_choir.py b [--tmp] [--stems] : the approved V1B with the open vowel. Band, narrator, notes, chords and mix are those of ../../previews_v3_choir; only the way the choir's recordings are chosen, joined and held open is new (choirlib.py, vowel.py).
The band is mixed exactly as approved, with the approved master's own gain. -> ../*_NARRATED.wav (15.000 s) and ../music_only/ (without the voice; whole piece; the choir alone)"""
import sys, os, json, importlib, time, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
import render as R, samp, song_v1 as V
from studio import SR, hp, lp, db, over, floor_, compressor_gain, limiter_gain
CUT = 15 * SR; TMP = R.TMP; OUT = R.OUT


def band():
    f = f"{TMP}/band.npz"
    if not os.path.exists(f):
        from lep import mixdown
        import song_approved as W, pyloudnorm as pyln
        os.makedirs(TMP, exist_ok=True); g = {}
        for k, m in (("ref", W), ("band", V)): samp.reset(); D = m.song(); P = m.post(mixdown(D, m.T, m.FX, getattr(m, "INTRO", None), getattr(m, "IBARS", 2), getattr(m, "RIDES", None)), D); g[k] = sum(P.values()); lead = sum(P[b] for b in m.LEADS)
        a = int(D.t(0) * SR); x = V.TONE(mono_low(g["ref"])); M = pyln.Meter(SR); norm = db(-15. - M.integrated_loudness(x[a:CUT])); _, pre = bus_master(x * norm, V.CEIL, None, a, V.LUFS); np.savez(f, band=g["band"], lead=lead, norm=norm, pre=pre, kicks=D.kicks)
    return np.load(f)


def mono_low(x): x = hp(floor_(x), 25); lo = lp(x, 110, 4); return x - lo + lo.mean(1, keepdims=True)


def bus_master(x, ceiling, pre=None, a=0, lufs=None, knee=.72, glue=(-12., 1.6, .020, .12)):
    """render.master, with its gain either searched (as approved) or given"""
    import pyloudnorm as pyln
    g = compressor_gain(np.abs(x).max(1), *glue, knee=6.)[:, None]; c = db(ceiling); find = pre is None; pre = 1. if find else pre; M = pyln.Meter(SR)
    def cl(u): q = np.abs(u); k = knee * c; r = .985 * c - k; return np.sign(u) * np.where(q <= k, q, k + r * np.tanh((q - k) / r))
    for i in range(7 if find else 1):
        used = pre; y = over(x * g * pre, cl); lim = limiter_gain(y, ceiling_db=ceiling - .1); out = y * lim[:, None]
        if find: pre *= db(lufs - M.integrated_loudness(out[a:CUT]))
    return out, used


def choir(D, C, tune=None):
    from choirlib import sing_part, desk
    for part, bars in (("S", C.S_), ("A", C.A_), ("T", C.T_), ("B", C.B_)):
        k = dict(C.MIX[part]); g = k.pop("g"); p = k.pop("p"); sing_part(D, "choir_" + part, part, {b: bars[o] for b, o in C.ORDER.items()}, g, p, **k)
    x = sum(D.bus["choir_" + q] for q in "SATB"); return desk(D, x, a=int(D.t(0) * SR), z=CUT, tune=tune, **C.DESK)


def run(v, out=OUT, stems=False):
    from scrof2 import Court
    t0 = time.time(); C = importlib.import_module("choir_" + v); b = band(); samp.reset(); D = Court(V.NAME, V.BPM, V.SW, V.LENGTH, V.UP); D.kicks = list(b["kicks"]); ch = choir(D, C, b["lead"]); t1 = time.time(); n = min(len(ch), len(b["band"])); mix = b["band"][:n] + ch[:n]
    y, _ = bus_master(V.TONE(mono_low(mix)) * float(b["norm"]), V.CEIL, float(b["pre"])); y[:24] *= np.linspace(0, 1, 24)[:, None]; z, vi = R.voice(D, y, V.VOICE, getattr(V, "DUCK", 1.5)); dith = lambda y: np.clip(y + (np.random.default_rng(7).random(y.shape) - np.random.default_rng(8).random(y.shape)) / 2 ** 23, -1, 1); end = int(D.t(V.NB) * SR); N = "SCROFULA_ROYAL_TOUCH_" + C.SUFFIX + "_OPEN_VOWEL"
    [os.makedirs(f"{out}/{d}", exist_ok=True) for d in ("music_only", "cues")]; sf.write(f"{out}/{N}_NARRATED.wav", dith(z)[:CUT], SR, subtype="PCM_24"); sf.write(f"{out}/music_only/{N}_MUSIC.wav", dith(y)[:CUT], SR, subtype="PCM_24"); sf.write(f"{out}/music_only/{N}_CONTINUOUS_NARRATED.wav", dith(z)[:end], SR, subtype="PCM_24"); sf.write(f"{out}/music_only/{N}_CONTINUOUS.wav", dith(y)[:end], SR, subtype="PCM_24")
    sf.write(f"{out}/music_only/{N}_CHOIR_ALONE.wav", np.clip(ch[:CUT] * float(b["norm"]) * float(b["pre"]), -1, 1), SR, subtype="PCM_24")
    if stems: sf.write(f"{TMP}/choir_{v}.wav", ch[:end], SR, subtype="FLOAT"); sf.write(f"{TMP}/bandonly.wav", b["band"][:end], SR, subtype="FLOAT"); sf.write(f"{TMP}/leadonly.wav", b["lead"][:end], SR, subtype="FLOAT")
    from scrof2 import line
    json.dump(dict(file=N + "_NARRATED.wav", bpm=V.BPM, drop=round(D.t(0), 4), narration=vi["voice"], choir={q: [dict(t=round(D.t(bar, st), 4), bar=bar + 1, step=st, dur=round(D.d(bar, st, l), 4), midi=m) for bar, o in C.ORDER.items() for st, l, m, _, _ in line(getattr(C, q + "_")[o])] for q in "SATB"}, chords={bar + 1: C.CHORDS[o] for bar, o in C.ORDER.items()}), open(f"{out}/cues/{N}_CHOIR.json", "w"), indent=0)
    import pyloudnorm as pyln
    print(N, "drop %.1f LUFS" % pyln.Meter(SR).integrated_loudness(y[int(D.t(0) * SR):CUT]), vi, "choir %.0f s, all %.0f s" % (t1 - t0, time.time() - t0))


if __name__ == "__main__":
    a = [q for q in sys.argv[1:] if q[0] != "-"]; band(); out = TMP if "--tmp" in sys.argv else OUT
    if len(a) > 1:
        import subprocess
        sys.exit(max(p.wait() for p in [subprocess.Popen([sys.executable, __file__, x] + [q for q in sys.argv[1:] if q[0] == "-"]) for x in a]))
    run(a[0], out, "--stems" in sys.argv)
