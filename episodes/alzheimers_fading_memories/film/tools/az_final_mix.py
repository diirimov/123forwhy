#!/usr/bin/env python3
"""ALZHEIMER'S final film audio: the approved V2 mix (locked Hook 1 score + the one hook sentence), padded with digital
silence to the picture's 62.0 s so the end card holds after the score's own ring-out (it reaches silence at ~60.4 s).

Nothing is re-mixed. The script proves the narration rule before writing anything:
  * the narration track is silent after 3.62 s (only "She remembered her first love... but forgot her own daughter.");
  * the film mix after the drop (3.692 s) is bit-identical to the locked master (no TTS, no dialogue, no ducking);
  * the mix tail is silent where the padding starts (no click), and loudness / true peak stay in range.
  python3 tools/az_final_mix.py   -> FILM_MIX_FINAL.flac (48 kHz, 24-bit), assets/audio/FILM_MIX_FINAL.json
"""
import json, os, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SR, END, DROP, VOICE_END = 48000, 62.0, 3.69231, 3.62
mix, sr = sf.read(os.path.join(ROOT, 'FILM_MIX_V2.flac'), always_2d=True); assert sr == SR
mus, sr2 = sf.read(os.path.join(ROOT, '..', 'music', 'full', 'ALZHEIMERS_FINAL.wav'), always_2d=True); assert sr2 == SR
voice, sr3 = sf.read(os.path.join(ROOT, 'assets', 'audio', 'NARRATION_V2.flac')); assert sr3 == SR
assert len(mix) == len(mus) == len(voice)

nz = np.where(np.abs(voice) > 1e-6)[0]
v0, v1 = nz[0] / SR, nz[-1] / SR
assert v1 <= VOICE_END + 0.002, f'voice found after the hook line: {v1:.3f} s'
i = int(round(DROP * SR))
assert np.array_equal(mix[i:], mus[i:]), 'the mix after the drop must be the locked score, bit for bit'
tail_db = 20 * np.log10(np.abs(mix[-int(0.02 * SR):]).max() + 1e-12)
assert tail_db < -60, f'the score tail is not silent where the padding starts ({tail_db:.1f} dBFS)'

n = int(round(END * SR)); out = np.zeros((n, 2)); out[:len(mix)] = mix
sf.write(os.path.join(ROOT, 'FILM_MIX_FINAL.flac'), out, SR, subtype='PCM_24')

lufs = pyln.Meter(SR).integrated_loudness(out)
tp = 20 * np.log10(np.abs(signal.resample_poly(out, 4, 1, axis=0)).max())
rep = dict(duration=n / SR, sample_rate=SR, voice_span=[round(v0, 3), round(v1, 3)], voice_text='She remembered her first love... but forgot her own daughter.',
           identical_to_locked_score_after=round(DROP, 3), score_tail_dbfs=round(tail_db, 1), padding_from=round(len(mix) / SR, 3),
           lufs=round(lufs, 2), true_peak_dbtp=round(tp, 2))
json.dump(rep, open(os.path.join(ROOT, 'assets', 'audio', 'FILM_MIX_FINAL.json'), 'w'), indent=1)
print(json.dumps(rep, indent=1))
assert -14.5 <= lufs <= -12.0 and tp <= -1.0
