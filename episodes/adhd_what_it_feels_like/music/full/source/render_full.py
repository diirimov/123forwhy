"""Render ADHD_BEAUTIFUL_CHAOS_FINAL.wav (+ stems, SYNC json).   usage: python3 render_full.py [OUTDIR=..]"""
import os, sys, json
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
import adhd_mix
from adhd_mix import balance, master, db
from dsp import SR
import score_full as F

out = sys.argv[1] if len(sys.argv) > 1 else ".."
adhd_mix.TARGET_LUFS = -13.0
G = F.hook_gains()                               # stem gains of the approved preview
S = F.build_full()
F.fx_chain(S)
for k, g in G.items():
    S.stems[k] *= g
balance(S.stems, dict(whistle=-21.5, lead=-18.5, pad=-23.5, foley=-21.5))
S.stems["foley"] = np.tanh(S.stems["foley"] / db(-8.0)) * db(-8.0)
n = S.n
fade = np.ones(n); f0 = n - int(0.5 * SR); fade[f0:] = np.cos(np.linspace(0, np.pi / 2, n - f0)) ** 2
for k in S.stems: S.stems[k] = S.stems[k][:n] * fade[:, None]
mix, L, gr = master(S.stems, n)
raw = sum(S.stems.values()); kg = np.sqrt(np.mean(mix ** 2) / np.mean(raw ** 2))
rng = np.random.default_rng(7); dith = (rng.random(mix.shape) - rng.random(mix.shape)) / 2 ** 23
os.makedirs(out, exist_ok=True)
sf.write(os.path.join(out, S.name + ".wav"), mix + dith, SR, subtype="PCM_24")
sd = os.path.join(out, "stems"); os.makedirs(sd, exist_ok=True)
for k, v in S.stems.items():
    sf.write(os.path.join(sd, f"{S.name}_STEM_{k.upper()}.flac"), np.clip(v * kg, -1, 1), SR, subtype="PCM_24")
tp = 20 * np.log10(np.max(np.abs(signal.resample_poly(mix, 4, 1, axis=0))))
beat = S.s16 * 4
beats = [dict(i=i, t=round(i * beat, 6), frame60=int(round(i * beat * 60)), bar=i // 4 + 1, beat=i % 4 + 1)
         for i in range(int(n / SR / beat) + 1)]
sections = [("HOOK", 0), ("THOUGHTS", 8), ("THE ROOM", 14), ("THE TUNE", 20), ("WARM", 24), ("TOGETHER", 28), ("ENDING", 32), ("HIT", 34)]
meta = dict(file=S.name + ".wav", title="Beautiful Chaos", bpm=136, key="F# minor", swing=S.swing, duration_s=round(n / SR, 3),
            sample_rate=SR, bit_depth=24, lufs_integrated=round(L, 2), true_peak_dbtp=round(float(tp), 2),
            limiter_max_gr_db=round(float(gr), 2), beat_s=round(beat, 6), bar_s=round(S.bar, 6), s16_s=round(S.s16, 6),
            final_hit_s=round(S.t(34, 0), 4),
            sections=[dict(name=nm, bar=b + 1, t=round(S.t(b, 0), 4)) for nm, b in sections],
            chords_per_bar=[c if isinstance(c, str) else " | ".join(c) for c in F.BARS] + ["F#m9 (hit)"],
            cues=sorted(S.cues, key=lambda c: c["t"]), beats=beats, kicks=sorted(round(k, 4) for k in S.kicks), events=S.log)
json.dump(meta, open(os.path.join(out, "ADHD_BEAUTIFUL_CHAOS_SYNC.json"), "w"), indent=1)
print(f"{S.name}: {n / SR:.3f} s  {L:.2f} LUFS  TP {tp:.2f} dBTP  limiter GR max {gr:.1f} dB")
