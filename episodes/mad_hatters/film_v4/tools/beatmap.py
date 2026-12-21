#!/usr/bin/env python3
"""
Beat map from the real waveform, for music-driven animation.

usage: beatmap.py SOUNDTRACK.wav --out DIR [--bpm 132] [--events score_events.json] [--bars bars.json] [--beats-per-bar 4]

  --events  optional symbolic events from the score code: {"kick":[t,...], "organ":[{"t":..,"p":..,"d":..},...], ...}
            each layer is matched to measured onsets (±30 ms) after removing the detector's latency.
  --bars    optional explicit bar start times (use for odd meters such as a 7/8 bar); otherwise a 4/4 grid is
            phased from the kick onsets.

writes DIR/beat_map.json, DIR/beat_map.js (const BM = ...), DIR/BEAT_MAP.md, DIR/beat_map.png
requires: numpy scipy soundfile librosa matplotlib
"""
import argparse, json, os, numpy as np, soundfile as sf, librosa
from scipy import signal

ap = argparse.ArgumentParser()
ap.add_argument('wav'); ap.add_argument('--out', required=True)
ap.add_argument('--bpm', type=float, default=128.0); ap.add_argument('--events'); ap.add_argument('--bars')
ap.add_argument('--beats-per-bar', type=int, default=4)
A = ap.parse_args(); os.makedirs(A.out, exist_ok=True)

y, sr = sf.read(A.wav, always_2d=True); mono = y.mean(1); dur = len(mono) / sr
HOP, SR2 = 128, 22050
y22 = librosa.resample(mono, orig_sr=sr, target_sr=SR2)
oenv = librosa.onset.onset_strength(y=y22, sr=SR2, hop_length=HOP)
tempo, trk = librosa.beat.beat_track(onset_envelope=oenv, sr=SR2, hop_length=HOP, units='time', start_bpm=A.bpm, tightness=200)
tempo = float(np.atleast_1d(tempo)[0])

def band_onsets(lo, hi, delta=0.07, wait=0.06):
    sos = signal.butter(4, [lo / (sr / 2), min(hi / (sr / 2), 0.99)], 'bandpass', output='sos')
    b = librosa.resample(signal.sosfiltfilt(sos, mono), orig_sr=sr, target_sr=SR2)
    env = librosa.onset.onset_strength(y=b, sr=SR2, hop_length=HOP, n_mels=32, fmax=11000)
    return np.array(librosa.onset.onset_detect(onset_envelope=env, sr=SR2, hop_length=HOP, units='time', delta=delta, wait=max(1, int(wait * SR2 / HOP))))
det = {'kick': band_onsets(30, 140), 'snare': band_onsets(900, 4000), 'hat': band_onsets(6000, 12000, 0.05, 0.04),
       'all': np.array(librosa.onset.onset_detect(onset_envelope=oenv, sr=SR2, hop_length=HOP, units='time'))}

# ---- latency of the onset detector, measured on the kick against the tracked grid (refined below with score events)
def latency(sym, d):
    pre = [d[np.argmin(np.abs(d - t))] - t for t in sym if len(d) and np.min(np.abs(d - t)) < 0.05]
    return float(np.median(pre)) if pre else 0.0

# ---- grid: explicit bars, or a 4/4 grid phased from the kicks
# ---- detector latency measured from the audio itself: onset time minus the attack (12 % of the local peak, walking back from it) of the kick band
lowband = signal.sosfiltfilt(signal.butter(4, 140 / (sr / 2), output='sos'), mono)
envk = np.convolve(np.abs(lowband), np.ones(48) / 48, 'same')
lats = []
for t in det['kick']:
    a0, a1 = int(max(0, t - 0.03) * sr), int(min(dur, t + 0.03) * sr)
    seg = envk[a0:a1]
    if len(seg) < 10 or seg.max() <= 0: continue
    p = a0 + int(np.argmax(seg)); thr = 0.12 * envk[p]; q = p
    while q > p - int(0.06 * sr) and q > 0 and envk[q] >= thr: q -= 1     # walk back from the peak to the 12 % crossing (the attack start)
    lats.append(t - q / sr)
LAT = float(np.clip(np.median(lats), 0, 0.04)) if lats else 0.018
kicks = det['kick'] - LAT
for kk in det: det[kk] = det[kk] - LAT          # all measured onsets corrected to the true transient

# ---- tempo + phase: fine search maximising kick alignment (the tracker alone can be ~0.4 % off -> 0.5 s drift/min)
def fit(bpm_lo, bpm_hi, step, ks):
    best = (-1, 0, 0)
    for bpm in np.arange(bpm_lo, bpm_hi, step):
        b = 60 / bpm
        for off in np.linspace(0, b, 120, endpoint=False):
            ph = ((ks - off) / b) % 1.0; sc = np.sum(np.minimum(ph, 1 - ph) * b < 0.022)
            if sc > best[0]: best = (sc, bpm, off)
    return best
k1 = kicks[kicks < max(20, dur * 0.4)]
_, bpm, off = fit(tempo * 0.985, tempo * 1.015, 0.02, k1)
_, bpm, off = fit(bpm - 0.03, bpm + 0.03, 0.002, k1)
tempo = float(bpm); beat = 60.0 / tempo; s16 = beat / 4
if A.bars:
    bars = json.load(open(A.bars)); meter_notes = ['bars given explicitly']
else:
    # downbeat phase: the beat (mod beats-per-bar) with the most low-end energy
    lo2 = lowband ** 2
    nb = int((dur - off) / beat); energy = [lo2[int((off + i * beat) * sr): int((off + i * beat) * sr) + int(0.05 * sr)].sum() for i in range(nb)]
    ph = int(np.argmax([np.sum(energy[p::A.beats_per_bar]) for p in range(A.beats_per_bar)]))
    start = off + ph * beat
    while start - A.beats_per_bar * beat > -0.08: start -= A.beats_per_bar * beat
    start = max(0.0, start)
    # bar tracker: walk bar by bar, snap to kicks near the expected downbeat; detect shortened/lengthened bars
    # (odd meters such as 7/8) when the kicks re-phase by whole 16ths and stay re-phased for the next two bars.
    def kick_near(t, tol): d = np.abs(kicks - t); j = np.argmin(d) if len(d) else -1; return kicks[j] if j >= 0 and d[j] < tol else None
    def score_phase(t0, nbar=2): return sum(kick_near(t0 + i * beat, 0.025) is not None for i in range(nbar * A.beats_per_bar))
    bars, meter_notes = [round(start, 4)], []
    L = A.beats_per_bar * beat
    while bars[-1] + L < dur + 1e-3:
        exp = bars[-1] + L
        cand = {0: score_phase(exp)}
        for sh in (-3, -2, -1, 1, 2):
            cand[sh] = score_phase(exp + sh * s16)
        best = max(cand, key=lambda s: (cand[s], -abs(s)))
        if best != 0 and cand[best] >= cand[0] + 3:
            meter_notes.append(f"bar {len(bars)} ({bars[-1]:.2f} s) is {A.beats_per_bar * 4 + best} sixteenths long (re-phase {best:+d}/16)")
            exp += best * s16
        k = kick_near(exp, 0.02)
        bars.append(round(float(k) if k is not None else exp, 4))
    bars.append(round(bars[-1] + L, 4))
beats = sorted(set(round(b + i * beat, 4) for j, b in enumerate(bars[:-1]) for i in range(int(round((bars[j + 1] - b) / beat))) ))

# ---- events: symbolic (matched + calibrated) or measured only
events, rep = {}, []
if A.events:
    sym = json.load(open(A.events))
    for name, lst in sym.items():
        objs = [e if isinstance(e, dict) else {'t': e} for e in lst]; objs.sort(key=lambda e: e['t'])
        ts = [e['t'] for e in objs]
        d = (det['kick'] if name in ('kick', 'impact', 'frame') else det['snare'] if name in ('clap', 'snare', 'roll') else det['hat'] if name in ('hat', 'shaker', 'riq') else det['all']) + LAT
        lat = latency(ts, d); dd = d - lat; hits = 0; offs = []
        for e in objs:
            if len(dd):
                j = np.argmin(np.abs(dd - e['t']))
                if abs(dd[j] - e['t']) <= 0.03: offs.append(dd[j] - e['t']); e['t'] = round(float(dd[j]), 4); hits += 1
        events[name] = [e['t'] if len(e) == 1 else e for e in objs]
        rep.append(f"| {name} | {len(objs)} | {hits} | {100 * hits / max(1, len(objs)):.0f}% | {lat * 1000:.1f} ms | {np.mean(np.abs(offs)) * 1000 if offs else 0:.1f} ms |")
else:
    for name in ('kick', 'snare', 'hat'):
        events[name] = [round(float(t), 4) for t in det[name]]
    events['clap'] = events['snare']; events['shaker'] = events['hat']      # aliases used by choreo.js

# ---- loudness per bar, breaks, energy rises, novelty
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
low = signal.sosfiltfilt(signal.butter(4, 140 / (sr / 2), output='sos'), mono)
per_bar = []
for i in range(len(bars) - 1):
    a, b = int(max(0, bars[i]) * sr), int(min(dur, bars[i + 1]) * sr)
    if b - a > sr * 0.2: per_bar.append({'bar': i + 1, 't': bars[i], 'full': round(rms_db(mono[a:b]), 1), 'low': round(rms_db(low[a:b]), 1)})
for i, pb in enumerate(per_bar): pb['change'] = round(pb['full'] - (per_bar[i - 1]['full'] if i else pb['full']), 1)
w = int(sr * 0.02); env = np.array([rms_db(mono[i:i + w]) for i in range(0, len(mono) - w, w)]); lenv = np.array([rms_db(low[i:i + w]) for i in range(0, len(low) - w, w)])
def runs(mask, minlen):
    out, i = [], 0
    while i < len(mask):
        if mask[i]:
            j = i
            while j < len(mask) and mask[j]: j += 1
            if (j - i) * 0.02 >= minlen: out.append([round(i * 0.02, 2), round(j * 0.02, 2)])
            i = j
        else: i += 1
    return out
breaks = runs(env < np.median(env) - 18, 0.1); low_breaks = runs(lenv < np.median(lenv) - 18, 0.12)
rises = sorted([pb for pb in per_bar if pb['change'] >= 2.5], key=lambda p: -p['change'])
S = np.abs(librosa.stft(y22, n_fft=2048, hop_length=2205)); nov = np.r_[0, np.sum(np.maximum(0, np.diff(np.log1p(S), axis=1)), 0)]; nov = nov / (nov.max() + 1e-9)
en10 = np.clip((env[::5] - env.max() + 30) / 30, 0, 1)
climax = float(np.argmax(np.convolve(en10, np.ones(20) / 20, 'same')) * 0.1)

out = dict(bpm_detected=round(tempo, 3), meter_notes=meter_notes, detector_latency=LAT, s16=s16, bars=bars, beats=beats, events=events, per_bar=per_bar, breaks=breaks, low_breaks=low_breaks,
           energy_rises=[{'bar': r['bar'], 't': r['t'], 'db': r['change']} for r in rises[:10]], energy=[round(float(e), 3) for e in en10],
           novelty=[round(float(n), 3) for n in nov], climax=climax, duration=dur)
json.dump(out, open(os.path.join(A.out, 'beat_map.json'), 'w'))
open(os.path.join(A.out, 'beat_map.js'), 'w').write('const BM = ' + json.dumps(out) + ';\n')

md = [f"# Beat map: {os.path.basename(A.wav)}", '',
      f"- Duration {dur:.3f} s · tempo (beat tracker) **{tempo:.2f} BPM** · grid beat {beat * 1000:.1f} ms · {len(bars) - 1} bars",
      f"- Detector latency measured on kick attacks: {LAT * 1000:.1f} ms (removed from all onsets)",
      f"- Meter: " + ("; ".join(meter_notes) if meter_notes else "regular, no odd bars detected"),
      f"- Measured transients: kick {len(det['kick'])}, snare/clap {len(det['snare'])}, hats/shakers {len(det['hat'])}",
      f"- Breaks (full band −18 dB ≥ 0.1 s): {breaks}", f"- Low-end breaks: {low_breaks}",
      f"- Biggest energy rises: " + ', '.join(f"bar {r['bar']} at {r['t']:.2f} s (+{r['change']} dB)" for r in rises[:6]),
      f"- Loudness peak (2 s window) near {climax:.1f} s", '']
if rep:
    md += ['| layer | events | matched (±30 ms) | % | detector latency removed | residual |', '|---|---|---|---|---|---|'] + rep + ['',
           'Matched events use the measured audio time; unmatched ones keep the score time (manual refinement).', '']
md += ['| bar | start s | full dB | low dB | change |', '|---|---|---|---|---|'] + [f"| {p['bar']} | {p['t']:.2f} | {p['full']} | {p['low']} | {p['change']:+} |" for p in per_bar]
open(os.path.join(A.out, 'BEAT_MAP.md'), 'w').write('\n'.join(md) + '\n')

try:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig, ax = plt.subplots(2, 1, figsize=(24, 6), sharex=True)
    ax[0].plot(np.arange(len(en10)) * 0.1, en10, 'k'); ax[1].plot(np.arange(len(nov)) * 0.1, nov)
    for b in bars: [a.axvline(b, color='c', lw=0.4) for a in ax]
    for nm, c, yv in (('kick', 'r', 0.95), ('snare', 'b', 0.85), ('clap', 'b', 0.85), ('hat', 'g', 0.75)):
        if nm in events: ts = [e if not isinstance(e, dict) else e['t'] for e in events[nm]]; ax[0].plot(ts, [yv] * len(ts), '|', color=c, ms=8)
    plt.tight_layout(); plt.savefig(os.path.join(A.out, 'beat_map.png'), dpi=60)
except Exception as e:
    print('plot skipped:', e)
print('\n'.join(md[:8]))
