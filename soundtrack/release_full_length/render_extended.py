"""
Release render of the full-length arrangement.
Uses the approved soundtrack's own synthesis, mix and mastering code (../render.py) unchanged on disk; only the
release-specific settings below are applied at run time:
  * arrangement + bar grid from score_extended.py, macro-dynamics arc for 88 bars
  * metallic rattles / noise risers 2–3 dB lower (no grinding noise), impacts 1 dB lower
  * gentle mid/side widening of pads, harpsichord, organ, bells and the reverb returns (lows stay mono < 120 Hz)
  * 0.4 ms attack ramp on kick/clap transients (removes single-sample clicks found by QC)
  * master ceiling -1.8 dB true peak so the 320 kbps MP3 also stays at or below -1 dBTP (it overshoots ~0.6 dB)
"""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..')); sys.path.insert(0, HERE)
import score_extended as X          # patches the score module (arrangement, bar grid, end time)
import render as R                  # builds every note/hit from the patched score at import

R.ARC = X.ARC
R.LEVEL.update({'rattle': R.LEVEL['rattle'] - 3.0, 'riser': R.LEVEL['riser'] - 2.0, 'impact': R.LEVEL['impact'] - 1.0})

_process = R.process
WIDEN = {'pad': 1.35, 'harp': 1.2, 'organ': 1.15, 'tbell': 1.3, 'cbell': 1.2, '_nave': 1.3, 'dulcimer': 1.2, 'recorder': 1.15}
def process_release(st):
    out = _process(st)
    for k, w in WIDEN.items():
        if k in out:
            x = out[k]; mid = (x[0] + x[1]) / 2; side = (x[0] - x[1]) / 2 * w
            out[k] = np.stack([mid + side, mid - side])
    return out
R.process = process_release

# 0.4 ms fade-in on the kick and clap transients: same punch, no single-sample digital step (3 clicks found in QC)
_kick, _clap = R.kick, R.clap
def _ramp(y, ms=0.4):
    return y * np.minimum(1.0, np.arange(len(y)) / (ms / 1000 * R.SR))
def kick_release(v, lpf=False):
    # identical to render.kick, except the beater click is band-limited (2.5–7 kHz) instead of open-top white noise
    n = int(0.45 * R.SR); t = np.arange(n) / R.SR
    f = 47 + 115 * np.exp(-t / 0.032) + 30 * np.exp(-t / 0.005)
    ph = 2 * np.pi * np.cumsum(f) / R.SR
    body = np.sin(ph) * np.exp(-t / 0.21) * np.minimum(1, t / 0.0015)
    click = R.bp(R.rng.normal(0, 1, n), 2500, 7000) * np.exp(-t / 0.0025) * 0.35
    knock = np.sin(2 * np.pi * 380 * t) * np.exp(-t / 0.012) * 0.25
    x = np.tanh(2.2 * (body + click + knock)) * 0.62
    if lpf: x = R.lp(x, 700)
    return _ramp(x * v)
R.kick = kick_release
R.clap = lambda v, small=False: _ramp(_clap(v, small))

_limiter = R.limiter
R.limiter = lambda x, ceiling_db=-1.8, look_ms=2.5, rel_ms=80: _limiter(x, ceiling_db, look_ms, rel_ms)

if __name__ == '__main__':
    R.main(target_lufs=float(os.environ.get('TARGET_LUFS', '-9.5')), outpath=os.path.join(HERE, 'THE_POSSESSED_NUNS_FULL_LENGTH.wav'))
