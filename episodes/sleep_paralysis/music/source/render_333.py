"""python3 render_333.py [--stems DIR] -> ../SLEEP_PARALYSIS_333AM_FINAL.wav (48 kHz / 24-bit, 60.000 s, seamless loop) + ../cues/*.json"""
import os, sys, json
import numpy as np, soundfile as sf, pyloudnorm as pyln
from dsp import SR
from gw_mix import mix
from kz_master import master, dither24
from render_dance import tone
import dance3_full as F
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
s = F.build(); print("built", flush=True)
m, st = mix(s, F.MIX, F.DELAY)
wrap = lambda y: np.concatenate([y[:s.n - s.N] + y[s.N:s.n], y[s.n - s.N:s.N]])          # what still rings at 60.000 s rings on under bar 1
bars = np.arange(s.N) / SR / s.bar; ride = np.interp(bars, *zip(*[(b + (1e-3 * i), g) for i, (b, g) in enumerate(F.RIDE)]))
m = wrap(m) * 10 ** (ride / 20)[:, None]; pad = SR
out, info = master(np.concatenate([m[-pad:], m, m[:pad]]), s.N + 2 * pad, -11.3, tone=tone, fade_out=.02)   # mastered as a loop: the edges are cut off afterwards
out = out[pad:pad + s.N]
sf.write(f"{OUT}/{s.name}.wav", dither24(out, seed=333), SR, subtype="PCM_24")
info["lufs"] = round(pyln.Meter(SR).integrated_loudness(out), 2)
json.dump(dict(title=s.title, file=s.name + ".wav", bpm=s.bpm, key=s.key, swing_16th=s.swing, bar_s=s.bar, duration_s=s.length, sections=s.sections, chords=s.chords, cues=sorted(s.cues, key=lambda c: c["t"]),
               kicks=[round(t, 4) for t in sorted(s.kicks)], notes=s.notes, master=info), open(f"{OUT}/cues/{s.name}_BEATS.json", "w"), indent=1)
if "--stems" in sys.argv:
    d = f"{sys.argv[sys.argv.index('--stems') + 1]}/{s.name}"; os.makedirs(d, exist_ok=True)
    for k, y in dict(st, premaster=m).items():
        sf.write(f"{d}/{k}.wav", y[:s.N], SR, subtype="FLOAT")
print(s.name, json.dumps(info), flush=True)
