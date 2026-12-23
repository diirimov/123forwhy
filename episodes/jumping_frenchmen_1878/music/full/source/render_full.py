"""python3 render_full.py [--stems] [--balance] [--out DIR]
-> ../JUMPING_FRENCHMEN_V2_FULL_SOUNDTRACK.wav (48 kHz / 24 bit, 60.000 s, loops), ../..._INSTRUMENTAL.wav (the same master without
the voices, for ElevenLabs or studio shouts in cues.vocal_slots), ../cues, ../midi, ../stems/*.flac.
Circular: tails past bar 34 wrap onto bar 1, and mix and master run over [last 4 bars | 34 bars | first 2 bars]; the middle
2,880,000 samples are kept, so reverb, sidechain, compressor and limiter are continuous at the loop. The approved V2 channel
settings and gains; -13.0 LUFS (the preview was -12.5: half a dB more air for the narrator and the peak section)."""
import os, sys, json
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly
from dsp import SR, db, butter, filt, compressor_gain, limiter_gain
from kz_master import dither24
from gw_mix import mix
import mix as MX, full_v2 as F
from render_midi import midi
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(os.path.join(HERE, "..")); TARGET, CEIL = -13.0, -1.35
tone = lambda x: filt(filt(x, "peak", 260, .8, -1.0), "highshelf", 11500, .7, -1.5)
M = pyln.Meter(SR)


def main(out=OUT, stems=False, balance=False):
    MX._IR = MX._IR or MX._irs(); s = F.build(); N = s.N; assert N == 2880000
    pre, post = round(4 * N / 34), round(2 * N / 34); ext = {}
    for k, x in s.tracks.items(): y = x[:N].copy(); z = x[N:]; y[:len(z)] += z; ext[k] = np.concatenate([y[-pre:], y, y[:post]])
    dt = pre / SR; L = N / SR; kk = list(s.kicks); s.tracks = ext; s.n = pre + N + post; core = slice(pre, pre + N)
    s.kicks = sorted([t + dt for t in kk] + [t + dt - L for t in kk if t >= L - dt] + [t + dt + L for t in kk if t < post / SR])
    spec = {a: dict(b) for a, b in F.MIX.items()}; gp = f"{HERE}/gains_full.json"; g = json.load(open(gp)) if os.path.exists(gp) else json.load(open(f"{HERE}/gains_v2.json"))
    if balance:                                                              # only for the tracks the preview did not have; the approved gains stay
        for a in spec: spec[a]["g"] = g.get(a, 0.) if a in json.load(open(f"{HERE}/gains_v2.json")) else 0.
        _, st = mix(s, spec, F.DELAY); k0 = M.integrated_loudness(st["kick"][core]); old = json.load(open(f"{HERE}/gains_v2.json")); g = dict(old)
        for a in spec:
            if a not in old and a in st: g[a] = round(float(F.T.get(a, 0) - (M.integrated_loudness(st[a][core]) - k0)), 2)
        json.dump(g, open(gp, "w"), indent=1, sort_keys=True)
    for a, v in g.items():
        if a in spec: spec[a]["g"] = v
    m, st = mix(s, spec, F.DELAY); tb = (np.arange(len(m)) / SR - dt) % L / (L / 34); rd = db(np.interp(tb, [a for a, _ in F.RIDE], [b for _, b in F.RIDE])); m = m * rd[:, None]; st = {a: b * rd[:, None] for a, b in st.items()}; voices = sum(st[k] for k in ("vox", "voxe", "fx_voice") if k in st)
    x = tone(butter(m, "high", 26, order=2)); k = db(-18.0 - M.integrated_loudness(x[core])); x = x * k
    glue = compressor_gain(np.max(np.abs(x), axis=1), -12.0, 1.7, .02, .16, knee=8.0); gg = 1.
    for _ in range(8): y = x * (glue * gg)[:, None]; lim = limiter_gain(y, ceiling_db=CEIL); o = y * lim[:, None]; gg *= db(TARGET - M.integrated_loudness(o[core]))
    y = dither24(o[core], seed=99); name = s.name; os.makedirs(out, exist_ok=True); sf.write(f"{out}/{name}.wav", y, SR, subtype="PCM_24")
    xi = tone(butter(m - voices, "high", 26, order=2)) * k * (glue * gg)[:, None]; oi = xi * np.minimum(lim, limiter_gain(xi, ceiling_db=CEIL))[:, None]; sf.write(f"{out}/{name.replace('SOUNDTRACK', 'INSTRUMENTAL')}.wav", dither24(oi[core], seed=98), SR, subtype="PCM_24")
    v = (tone(butter(voices, "high", 26, order=2)) * k * (glue * gg * lim)[:, None])[core]; sf.write(f"{out}/{name.replace('SOUNDTRACK', 'VOICES')}.wav", dither24(v, seed=97), SR, subtype="PCM_24")
    c2 = resample_poly(np.concatenate([y[-4800:], y, y[:4800]]), 4, 1, axis=0)
    info = dict(lufs=round(M.integrated_loudness(y), 2), true_peak_dbtp=round(20 * np.log10(np.abs(c2).max()), 2), glue_gr_db=round(-20 * np.log10(glue[core].min()), 2), limiter_gr_db=round(-20 * np.log10(lim[core].min()), 2), samples=len(y), instrumental_lufs=round(M.integrated_loudness(oi[core]), 2))
    os.makedirs(f"{out}/cues", exist_ok=True); srt = lambda q: sorted(q, key=lambda z: z["t"])
    secs = [dict(name=n, start=round(s.t(a), 4), end=round(s.t(b), 4), bars=[a + 1, b]) for a, b, n in F.SECTIONS]
    json.dump(dict(title=s.title, file=f"{name}.wav", bpm=136, key=s.key, swing_16th=s.swing, duration_s=60.0, loop=True, bars=[round(s.t(b), 5) for b in range(34)], sections=secs, chords=srt(s.chords), moves=srt(s.moves), commands=s.commands, vocal_slots=s.slots, cues=srt(s.cues),
                   kicks=[round(t, 4) for t in sorted(kk)], hits={a: [[round(t, 4), round(v_, 3)] for n_, t, m_, d_, v_ in sorted(s.ev, key=lambda e: e[1]) if n_ == a] for a in sorted({e[0] for e in s.ev}) if a in F.PERC}, notes={a: srt(b) for a, b in s.notes.items()}, master=info), open(f"{out}/cues/{name}_BEATS.json", "w"), indent=1)
    midi(s, f"{out}/midi/{name}.mid")
    if stems:
        d = f"{out}/stems"; os.makedirs(d, exist_ok=True); gs = min(1., .89 / max(np.abs(q[core]).max() for q in [m, *st.values()]))
        for a, b in {**st, "premaster": m}.items():
            if np.any(b[core]): sf.write(f"{d}/{a}.flac", b[core] * gs, SR, subtype="PCM_24")
    print(name, json.dumps(info), flush=True)


if __name__ == "__main__":
    a = sys.argv[1:]; main(a[a.index("--out") + 1] if "--out" in a else OUT, "--stems" in a, "--balance" in a)
