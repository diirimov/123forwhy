"""Film mix: THE_DEAD_QUEENS_DANCE_V2.wav (the approved soundtrack, not edited) + the one opening line.

The music is not re-mastered, re-timed or limited. The only change is a -4 dB dip under the voice
(fade in over 0.12 s, out over 0.4 s right after the line); from the first groove kick (3.609 s) on, the samples
are bit-identical to the soundtrack. Voice: Kokoro bm_george, speed 1.25, placed at T0 so the vowel of
"queen" lands on the fiddles' answer at 3.158 s and the line ends just before the groove's first kick.
"""
import sys, os, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
sys.path.insert(0, os.path.join(ROOT, '..', 'source_v2'))
import dsp as D
SR = 48000
mus, sr = sf.read(os.path.join(ROOT, '..', 'THE_DEAD_QUEENS_DANCE_V2.wav'), always_2d=True); assert sr == SR
v, vsr = sf.read(os.path.join(ROOT, 'assets', 'narration_opening_bm_george.wav')); assert vsr == SR
v = D.hp(v[:, None].repeat(2, 1), 90)
v = D.peq(v, 230, 1.5, 1.0); v = D.peq(v, 3200, 3.0, 0.9); v = D.peq(v, 7500, -2.0, 1.0)
v = D.compress(v, -22, 3.0, 0.004, 0.08)
v = v / np.sqrt(np.mean(v[np.abs(v[:, 0]) > 0.01] ** 2)) * D.db(-12.5)
pk = np.abs(v).max(); v = v * min(1.0, D.db(-6.0) / pk)
T0 = 0.138
VEND = T0 + len(v) / SR
n = len(mus); t = np.arange(n) / SR
dk = D.db(-4.0)
duck = np.ones(n); duck[t < VEND] = dk
att = t < 0.12; duck[att] = 1 - (1 - dk) * (0.5 - 0.5 * np.cos(np.pi * t[att] / 0.12))
rel = (t >= VEND) & (t < VEND + 0.08); u = (t[rel] - VEND) / 0.08; duck[rel] = dk + (1 - dk) * (0.5 - 0.5 * np.cos(np.pi * u))
out = mus * duck[:, None]
i0 = int(T0 * SR); out[i0:i0 + len(v)] += v[:n - i0]
tp = D.true_peak_db(out)
same_from = VEND + 0.08
print(f'voice {T0:.3f}-{VEND:.3f} s; mix LUFS {D.lufs(out):.2f}, TP {tp:.2f} dBTP; music bit-identical from {same_from:.3f} s:',
      bool(np.array_equal(out[int(same_from * SR) + 1:], mus[int(same_from * SR) + 1:])))
assert tp < -1.0
sf.write(os.path.join(ROOT, 'DQ_FILM_MIX.wav'), out, SR, subtype='PCM_24')
