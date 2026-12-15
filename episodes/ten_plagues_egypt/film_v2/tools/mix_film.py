#!/usr/bin/env python3
"""Film mix = the APPROVED soundtrack (never edited) + the one opening narration line.

Generalised from Dead Queen V2 tools/mix_film.py (the house method, used since Vampire Epidemic):
  * the music is not re-mastered, re-timed or limited;
  * it is dipped by --duck dB ONLY while the voice speaks: raised-cosine ease-in over --attack s from 0
    (so the first hit still lands), held under the line, released over --release s right after it;
  * outside [0, voice_end + release] the output samples are bit-identical to the approved WAV (asserted);
  * the voice gets the house chain: HP 90 Hz, +1.5 dB @230, +3 dB @3.2 kHz, -2 dB @7.5 kHz, gentle 3:1
    compression, RMS to --voice-rms dBFS, peak <= -6 dBFS;
  * the result must have a true peak < -1 dBTP (asserted), optional --gain trims the whole mix.

  python3 tools/film/mix_film.py --music ../music/<NAME>_FINAL.wav --voice assets/narration.wav \
      --start 0.138 --duck 4 --out FILM_MIX.wav
"""
import argparse, json, sys, numpy as np, soundfile as sf
from scipy import signal

ap = argparse.ArgumentParser()
ap.add_argument('--music', required=True); ap.add_argument('--voice', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--start', type=float, default=0.12, help='voice start (s); put the key word on a musical hit')
ap.add_argument('--duck', type=float, default=4.0, help='music dip under the voice, dB (house range 3-10)')
ap.add_argument('--attack', type=float, default=0.12); ap.add_argument('--release', type=float, default=0.08,
               help='Dead Queen used 0.08 s; CLAUDE.md allows up to 0.45 s')
ap.add_argument('--voice-rms', type=float, default=-12.5); ap.add_argument('--gain', type=float, default=0.0,
               help='overall trim in dB (the only other allowed change); breaks bit-identity by design')
ap.add_argument('--no-voice-chain', action='store_true', help='use the narration WAV exactly as rendered')
ap.add_argument('--voice-peak', type=float, default=-6.0, help='V2: sample-peak ceiling of the processed voice (dBFS)')
ap.add_argument('--presence', type=float, default=3.0, help='V2: presence boost at 3.2 kHz (dB)')
ap.add_argument('--comp-thr', type=float, default=-22.0); ap.add_argument('--comp-ratio', type=float, default=3.0)
A = ap.parse_args()

db = lambda x: 10 ** (x / 20)
mus, sr = sf.read(A.music, always_2d=True); SR = sr
v, vsr = sf.read(A.voice, always_2d=True)
if vsr != SR: v = signal.resample_poly(v, SR, vsr, axis=0)
v = v.mean(1)

def biquad_peq(x, f, g, q):
    a = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * a, -2 * np.cos(w), 1 - al * a]; aa = [1 + al / a, -2 * np.cos(w), 1 - al / a]
    return signal.lfilter(np.array(b) / aa[0], np.array(aa) / aa[0], x)

def compress(x, thr, ratio, att, rel):
    env = np.abs(x); out = np.empty_like(env); e = 0.0
    ka, kr = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR))
    for i, s in enumerate(env):
        e = ka * e + (1 - ka) * s if s > e else kr * e + (1 - kr) * s
        out[i] = e
    lv = 20 * np.log10(np.maximum(out, 1e-9)); gr = np.minimum(0, (thr - lv) * (1 - 1 / ratio))
    return x * db(gr)

def true_peak_db(x):
    return 20 * np.log10(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max() + 1e-12)

if not A.no_voice_chain:
    v = signal.sosfilt(signal.butter(2, 90, 'hp', fs=SR, output='sos'), v)
    v = biquad_peq(v, 230, 1.5, 1.0); v = biquad_peq(v, 3200, A.presence, 0.9); v = biquad_peq(v, 7500, -2.0, 1.0)
    v = compress(v, A.comp_thr, A.comp_ratio, 0.004, 0.08)
    v = v / np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2)) * db(A.voice_rms)
    pk = db(A.voice_peak); v = np.where(np.abs(v) > pk * 0.7, np.sign(v) * (pk * 0.7 + pk * 0.3 * np.tanh((np.abs(v) - pk * 0.7) / (pk * 0.3))), v)   # soft knee into the ceiling
v = np.repeat(v[:, None], mus.shape[1], 1)

T0 = A.start; VEND = T0 + len(v) / SR
n = len(mus); t = np.arange(n) / SR; dk = db(-abs(A.duck))
duck = np.ones(n); duck[t < VEND] = dk
att = t < A.attack; duck[att] = 1 - (1 - dk) * (0.5 - 0.5 * np.cos(np.pi * t[att] / A.attack))
rel = (t >= VEND) & (t < VEND + A.release); u = (t[rel] - VEND) / A.release
duck[rel] = dk + (1 - dk) * (0.5 - 0.5 * np.cos(np.pi * u))
out = mus * duck[:, None]
i0 = int(round(T0 * SR)); out[i0:i0 + len(v)] += v[:max(0, n - i0)]
same_from = VEND + A.release; k = int(same_from * SR) + 1
identical = bool(np.array_equal(out[k:], mus[k:]))
out *= db(A.gain)
tp = true_peak_db(out)
try:
    import pyloudnorm as pyln; L = pyln.Meter(SR).integrated_loudness(out)
except Exception: L = float('nan')
rep = dict(music=A.music, voice=A.voice, voice_start=T0, voice_end=round(VEND, 3), duck_db=A.duck,
           music_identical_from_s=round(same_from, 3), identical=identical, gain_db=A.gain,
           mix_lufs=round(L, 2), true_peak_dbtp=round(tp, 2))
print(json.dumps(rep, indent=1))
assert identical or A.gain != 0, 'music changed outside the narration window'
assert tp < -1.0, f'true peak {tp:.2f} dBTP >= -1: pass --gain -1 (or lower)'
sf.write(A.out, out, SR, subtype='PCM_24')
json.dump(rep, open(A.out.rsplit('.', 1)[0] + '_report.json', 'w'), indent=1)
