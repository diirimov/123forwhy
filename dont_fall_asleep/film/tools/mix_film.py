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
ap.add_argument('--voice-peak', type=float, default=-6.0, help='voice peak ceiling, dBFS')
ap.add_argument('--no-voice-chain', action='store_true', help='use the narration WAV exactly as rendered')
ap.add_argument('--voice-lufs', type=float, default=None, help='V2: set the processed voice to this integrated LUFS '
               '(after a look-ahead limiter at --voice-peak) instead of --voice-rms')
ap.add_argument('--clarity', action='store_true', help='V2: extra phone-speaker clarity (HP 110 Hz, -2 dB @ 320 Hz mud, '
               '+2 dB @ 2 kHz, second 2:1 leveller)')
ap.add_argument('--save-voice', default=None, help='write the processed voice stem (mono, as placed in the mix) here')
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
    v = biquad_peq(v, 230, 1.5, 1.0); v = biquad_peq(v, 3200, 3.0, 0.9); v = biquad_peq(v, 7500, -2.0, 1.0)
    v = compress(v, -22, 3.0, 0.004, 0.08)
    if A.clarity:
        v = signal.sosfilt(signal.butter(2, 110, 'hp', fs=SR, output='sos'), v)
        v = biquad_peq(v, 320, -2.0, 1.2); v = biquad_peq(v, 2000, 2.0, 1.0)
        v = compress(v / np.abs(v).max() * 0.5, -24, 2.0, 0.010, 0.15)
    if A.voice_lufs is None:
        v = v / np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2)) * db(A.voice_rms)
        v = v * min(1.0, db(A.voice_peak) / np.abs(v).max())
    else:
        import pyloudnorm as pyln
        meter = pyln.Meter(SR)
        def limit(x, ceil, la=0.003, rel=0.06):
            # look-ahead peak limiter: gain = min over the look-ahead window of ceil/|x|, smoothed on release
            n = int(la * SR); need = np.minimum(1.0, ceil / np.maximum(np.abs(x), 1e-9))
            need = np.minimum.reduce([np.roll(need, -k) for k in range(n)]); g = np.empty_like(need); e = 1.0
            kr = np.exp(-1 / (rel * SR)); ka = np.exp(-1 / (0.001 * SR))
            for i, q in enumerate(need):
                e = ka * e + (1 - ka) * q if q < e else kr * e + (1 - kr) * q
                g[i] = min(e, q)
            return x * g
        for _ in range(6):  # converge: scale to the loudness target, limit the peaks, repeat
            v = v * db(A.voice_lufs - meter.integrated_loudness(v)); v = limit(v, db(A.voice_peak))
        print('voice LUFS', round(meter.integrated_loudness(v), 2))
    print('voice rms (speech) dBFS', round(20 * np.log10(np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2))), 2), 'peak', round(20 * np.log10(np.abs(v).max()), 2))
if A.save_voice: sf.write(A.save_voice, v, SR, subtype='PCM_24')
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
