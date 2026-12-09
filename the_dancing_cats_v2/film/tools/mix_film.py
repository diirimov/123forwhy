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
ap.add_argument('--voice-rms', type=float, default=-12.5); ap.add_argument('--voice-peak', type=float, default=-6.0); ap.add_argument('--gain', type=float, default=0.0,
               help='overall trim in dB (the only other allowed change); breaks bit-identity by design')
ap.add_argument('--voice-gain', type=float, default=0.0, help='narration stem gain in dB after the chain (V3: +4)')
ap.add_argument('--voice-comp2', type=str, default='', help='second gentle compressor "thr,ratio" (dBFS, ratio) before the gain')
ap.add_argument('--voice-limit', type=float, default=None, help='lookahead peak limiter ceiling for the voice stem, dBFS')
ap.add_argument('--clarity', type=float, default=0.0, help='extra presence shelf dB @ 2.5-5 kHz and a -dB cut @ 300 Hz (mud)')
ap.add_argument('--bus-ceiling', type=float, default=None, help='dBTP ceiling for a limiter on the mix inside the narration window only')
ap.add_argument('--stems', type=str, default='', help='write PREFIX_voice.wav / PREFIX_music.wav (as mixed) for measurement')
ap.add_argument('--no-voice-chain', action='store_true', help='use the narration WAV exactly as rendered')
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
    v = v / np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2)) * db(A.voice_rms)
    v = v * min(1.0, db(A.voice_peak) / np.abs(v).max())
v_ref = v.copy()   # the stem as the previous (V2) mix used it: the measurement baseline
if A.clarity:
    v = biquad_peq(v, 3600, A.clarity, 0.7); v = biquad_peq(v, 300, -A.clarity * 0.6, 1.2)
    v = v / np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2)) * np.sqrt(np.mean(v_ref[np.abs(v_ref) > 0.01] ** 2))
if A.voice_comp2:
    pp = list(map(float, A.voice_comp2.split(','))); thr, ratio = pp[:2]; att_ms = pp[2] if len(pp) > 2 else 6
    pre = np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2)); v = compress(v, thr, ratio, att_ms / 1000, 0.12)
    v = v * pre / np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2))     # make-up: same speech RMS, smaller peaks
v = v * db(A.voice_gain)
lim_gr = 0.0; lim_active = 0.0
if A.voice_limit is not None:
    L_ = db(A.voice_limit); need = np.minimum(1.0, L_ / np.maximum(np.abs(v), 1e-9)); la = int(0.003 * SR)
    from scipy.ndimage import minimum_filter1d; g = minimum_filter1d(need, 2 * la + 1)
    kr = np.exp(-1 / (0.06 * SR)); sm = np.empty_like(g); e = 1.0
    for i, x in enumerate(g): e = x if x < e else kr * e + (1 - kr) * x; sm[i] = e
    lim_gr = float(-20 * np.log10(sm.min())); lim_active = float(np.mean(sm < db(-1)) * len(sm) / SR); v = v * sm
vm = v.copy(); v = np.repeat(v[:, None], mus.shape[1], 1)

T0 = A.start; VEND = T0 + len(v) / SR
n = len(mus); t = np.arange(n) / SR; dk = db(-abs(A.duck))
duck = np.ones(n); duck[t < VEND] = dk
att = t < A.attack; duck[att] = 1 - (1 - dk) * (0.5 - 0.5 * np.cos(np.pi * t[att] / A.attack))
rel = (t >= VEND) & (t < VEND + A.release); u = (t[rel] - VEND) / A.release
duck[rel] = dk + (1 - dk) * (0.5 - 0.5 * np.cos(np.pi * u))
out = mus * duck[:, None]
i0 = int(round(T0 * SR)); out[i0:i0 + len(v)] += v[:max(0, n - i0)]
bus_gr = 0.0
if A.bus_ceiling is not None:   # safety limiter on the mix bus, ONLY inside the narration window (music outside untouched)
    from scipy.ndimage import minimum_filter1d
    wn = int((VEND + A.release) * SR); seg = out[:wn]; up = np.abs(signal.resample_poly(seg, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[:wn]
    need = np.minimum(1.0, db(A.bus_ceiling) / np.maximum(up, 1e-9)); g = minimum_filter1d(need, 2 * int(0.004 * SR) + 1)
    kr = np.exp(-1 / (0.08 * SR)); sm = np.empty_like(g); e = 1.0
    for i, x in enumerate(g): e = x if x < e else kr * e + (1 - kr) * x; sm[i] = e
    sm[-int(0.002 * SR):] = np.maximum(sm[-int(0.002 * SR):], 1.0) if sm[-1] > 0.999 else sm[-int(0.002 * SR):]
    bus_gr = float(-20 * np.log10(sm.min())); bus_time = float(np.mean(sm < db(-0.5)) * len(sm) / SR); out[:wn] *= sm[:, None]
    assert sm[-1] > 0.9999, 'bus limiter still active at the window end: raise --release'
same_from = VEND + A.release; k = int(same_from * SR) + 1
identical = bool(np.array_equal(out[k:], mus[k:]))
out *= db(A.gain)
tp = true_peak_db(out)
try:
    import pyloudnorm as pyln; L = pyln.Meter(SR).integrated_loudness(out)
except Exception: L = float('nan')
def lufs(x):
    try: return round(pyln.Meter(SR, block_size=0.4).integrated_loudness(x), 2)
    except Exception: return float('nan')
def st(x):
    a = x[np.abs(x) > 0.01]; return dict(rms_dbfs=round(20 * np.log10(np.sqrt(np.mean(a ** 2))), 2), peak_dbfs=round(20 * np.log10(np.abs(x).max()), 2), lufs=lufs(x))
w0, w1 = 0, int(round((VEND + A.release) * SR)); mus_d = mus * duck[:, None]
meas = dict(voice_stem_v2_baseline=st(v_ref), voice_stem_now=st(vm), voice_gain_vs_v2_db=round(st(vm)['lufs'] - st(v_ref)['lufs'], 2),
            limiter_max_gr_db=round(lim_gr, 2), limiter_time_over_1db_s=round(lim_active, 3), music_in_hook_window_undDucked_lufs=lufs(mus[w0:w1]), music_in_hook_window_ducked_lufs=lufs(mus_d[w0:w1]),
            bus_limiter_max_gr_db=round(bus_gr, 2), bus_limiter_time_over_0_5db_s=round(bus_time if A.bus_ceiling is not None else 0, 3), mix_hook_window_lufs=lufs(out[w0:w1]), mix_hook_window_true_peak_dbtp=round(true_peak_db(out[w0:w1]), 2))
if A.stems:
    sf.write(A.stems + '_voice.wav', np.repeat(np.concatenate([np.zeros(i0), vm])[:n, None], mus.shape[1], 1) if True else None, SR, subtype='PCM_24')
    sf.write(A.stems + '_music.wav', mus_d, SR, subtype='PCM_24')
rep = dict(measurements=meas, voice_gain_db=A.voice_gain, voice_comp2=A.voice_comp2, voice_limit=A.voice_limit, clarity=A.clarity, release_s=A.release, attack_s=A.attack, music=A.music, voice=A.voice, voice_start=T0, voice_end=round(VEND, 3), duck_db=A.duck,
           music_identical_from_s=round(same_from, 3), identical=identical, gain_db=A.gain,
           mix_lufs=round(L, 2), true_peak_dbtp=round(tp, 2))
print(json.dumps(rep, indent=1))
assert identical or A.gain != 0, 'music changed outside the narration window'
assert tp < -1.0, f'true peak {tp:.2f} dBTP >= -1: pass --gain -1 (or lower)'
sf.write(A.out, out, SR, subtype='PCM_24')
json.dump(rep, open(A.out.rsplit('.', 1)[0] + '_report.json', 'w'), indent=1)
