"""Render the 60 s track:  python3 render_full.py [--stems DIR] [--out DIR]
Circular: note tails past bar 32 wrap onto bar 1, then the approved mix and master run over [last 4 bars | 32 bars | first
2 bars] and the middle 2,880,000 samples are kept, so reverb, sidechain, compressor and limiter are all continuous at the
loop. Same chain as the hooks (gw_mix + kz_master: HP, tone EQ, glue, 4x true-peak limiter); -14.0 LUFS."""
import os, sys, json
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly
from dsp import SR, db, butter, filt, compressor_gain, limiter_gain
from kz_master import dither24
from gw_mix import mix
import mix as MX, full_c as F
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(os.path.join(HERE, ".."))
TARGET, CEIL = -14.0, -1.35
tone = lambda x: filt(filt(x, "peak", 260, 0.8, -1.0), "highshelf", 11500, 0.7, -1.5)      # render_jl.tone


def main(out=OUT, stems=None):
    MX._IR = MX._IR or MX._irs()
    s = F.build(); N = s.N; assert N == 2880000
    pre, post = 4 * N // 32, 2 * N // 32
    ext = {}
    for k, x in s.tracks.items():
        y = x[:N].copy(); y[:s.n - N] += x[N:]; ext[k] = np.concatenate([y[-pre:], y, y[:post]])
    dt = pre / SR; T = N / SR; kk = s.kicks
    s.tracks = ext; s.n = pre + N + post
    s.kicks = sorted([t + dt for t in kk] + [t + dt - T for t in kk if t >= T - dt] + [t + dt + T for t in kk if t < post / SR])
    m, st = mix(s, F.MIX, F.DELAY); m = F.ride(s, F._RADIO(s, m), pre)
    core = slice(pre, pre + N); M = pyln.Meter(SR)
    x = tone(butter(m, "high", 26, order=2)); x = x * db(-18.0 - M.integrated_loudness(x[core]))
    glue = compressor_gain(np.max(np.abs(x), axis=1), -12.0, 1.7, 0.02, 0.16, knee=8.0); g = 1.0
    for _ in range(8):
        y = x * (glue * g)[:, None]; lim = limiter_gain(y, ceiling_db=CEIL); o = y * lim[:, None]; g *= db(TARGET - M.integrated_loudness(o[core]))
    y = dither24(o[core], seed=99); p = os.path.join(out, "JAKE_LEG_C_FINAL.wav"); os.makedirs(out, exist_ok=True); sf.write(p, y, SR, subtype="PCM_24")
    c2 = resample_poly(np.concatenate([y[-4800:], y, y[:4800]]), 4, 1, axis=0)
    info = dict(lufs=round(M.integrated_loudness(y), 2), true_peak_dbtp=round(20 * np.log10(np.abs(c2).max()), 2), glue_gr_db=round(-20 * np.log10(glue[core].min()), 2), limiter_gr_db=round(-20 * np.log10(lim[core].min()), 2), samples=len(y))
    os.makedirs(f"{out}/cues", exist_ok=True); srt = lambda v: sorted(v, key=lambda z: z["t"])
    json.dump(dict(title=s.title, file="JAKE_LEG_C_FINAL.wav", bpm=128, key=s.key, swing_16th=s.swing, duration_s=60.0, bars=[round(s.t(b), 5) for b in range(32)],
                   sections=[dict(name=n, start=round(s.t(a), 4), end=round(s.t(b), 4), bars=[a + 1, b]) for a, b, n in F.SECTIONS],
                   chords=srt(s.chords), kicks=[round(t, 4) for t in sorted(kk)], claps=[round(t, 4) for t in sorted(s.clap_t)], hits={k: srt(v) for k, v in s.hit_t.items()},
                   footsteps=srt(s.steps), notes={k: srt(v) for k, v in s.notes.items()}, master=info), open(f"{out}/cues/JAKE_LEG_C_BEATS.json", "w"), indent=1)
    if stems:
        os.makedirs(stems, exist_ok=True)
        for k, v in {**st, "premaster": m}.items(): sf.write(f"{stems}/{k}.wav", v[core], SR, subtype="FLOAT")
    print(json.dumps(info))


if __name__ == "__main__":
    a = sys.argv[1:]; main(a[a.index("--out") + 1] if "--out" in a else OUT, a[a.index("--stems") + 1] if "--stems" in a else None)
