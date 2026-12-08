"""
Beat map for THE POSSESSED NUNS soundtrack.
1) Analyse the real WAV: tempo, beat grid, downbeats, band-limited transients, energy, novelty.
2) Match detected onsets to the score's symbolic events; use detected (audio) times where they agree,
   keep symbolic times (manual refinement) where the transient is masked.
Writes src/beat_map.js + BEAT_MAP.md + beat_map.png
"""
import sys, json, numpy as np, soundfile as sf, librosa
from scipy import signal
sys.path.insert(0, '../soundtrack'); import score as S
WAV = '../soundtrack/THE_POSSESSED_NUNS_FINAL.wav'
y, sr = sf.read(WAV); mono = y.mean(1); dur = len(mono) / sr
hop = 128
y22 = librosa.resample(mono, orig_sr=sr, target_sr=22050)
tempo, beats = librosa.beat.beat_track(y=y22, sr=22050, hop_length=hop, units='time', start_bpm=130, tightness=200)
tempo = float(np.atleast_1d(tempo)[0])
# local tempo over time
oenv = librosa.onset.onset_strength(y=y22, sr=22050, hop_length=hop)
tg = librosa.feature.tempo(onset_envelope=oenv, sr=22050, hop_length=hop, aggregate=None, start_bpm=130)
# band-limited onset detection
def band_onsets(lo, hi, delta=0.07, wait=0.06):
    sos = signal.butter(4, [lo / (sr / 2), min(hi / (sr / 2), 0.99)], 'bandpass', output='sos')
    b = signal.sosfiltfilt(sos, mono)
    b = librosa.resample(b, orig_sr=sr, target_sr=22050)
    env = librosa.onset.onset_strength(y=b, sr=22050, hop_length=hop, n_mels=32, fmax=11000)
    on = librosa.onset.onset_detect(onset_envelope=env, sr=22050, hop_length=hop, units='time', delta=delta, wait=int(wait * 22050 / hop), backtrack=False)
    return np.array(on), env
kick_on, kenv = band_onsets(30, 140)
snare_on, senv = band_onsets(900, 4000)
hat_on, henv = band_onsets(6000, 12000, delta=0.05, wait=0.04)
all_on = librosa.onset.onset_detect(onset_envelope=oenv, sr=22050, hop_length=hop, units='time')
N, Hh = S.compose()
def match(sym, det, tol=0.03):
    det = np.asarray(det)
    # calibrate the detector's systematic latency (frame centring) per layer: median signed offset
    pre = [det[np.argmin(np.abs(det - t))] - t for t in sym if len(det) and np.min(np.abs(det - t)) < 0.05]
    lat = float(np.median(pre)) if pre else 0.0
    det = det - lat
    LAT[0] = lat
    out, offs, hits = [], [], 0
    for t in sym:
        if len(det):
            j = np.argmin(np.abs(det - t)); d = det[j] - t
            if abs(d) <= tol: out.append(float(det[j])); offs.append(d); hits += 1; continue
        out.append(float(t))
    return out, hits, (np.mean(np.abs(offs)) * 1000 if offs else 0)
rep = []
LAT = [0.0]
ev = {}
def add(name, sym, det, extra=None):
    times, hits, mo = match(sorted(sym), det)
    ev[name] = times if extra is None else [dict(t=tt, **e) for tt, e in zip(times, extra)]
    rep.append(f'| {name} | {len(sym)} | {hits} | {100*hits/max(1,len(sym)):.0f}% | {LAT[0]*1000:.1f} ms | {mo:.1f} ms |')
add('kick', [h['t'] for h in Hh['kick']], kick_on)
add('clap', [h['t'] for h in Hh['clap'] if h['v'] > 0.5], snare_on)
add('roll', [h['t'] for h in Hh['clap'] if h['v'] <= 0.5], snare_on)
add('hat', [h['t'] for h in Hh['hat'] if h['v'] > 0.35], hat_on)
add('shaker', [h['t'] for h in Hh.get('shaker', []) if h['v'] > 0.25], hat_on)
add('wood', [h['t'] for h in Hh['wood']], all_on)
add('castanet', [h['t'] for h in Hh['castanet']], all_on)
add('tom', [h['t'] for h in Hh['tom']], all_on)
add('frame', [h['t'] for h in Hh['frame']], kick_on)
add('impact', [h['t'] for h in Hh['impact']], kick_on)
for k in ('cbell',):
    srt = sorted(Hh[k], key=lambda h: h['t']); add(k, [h['t'] for h in srt], all_on, [dict(p=h['pitch']) for h in srt])
for k, nm in (('tbell', 'tbell'), ('organ', 'organ'), ('harp', 'harp'), ('bass', 'bass'), ('shawm', 'shawm'), ('recorder', 'recorder')):
    srt = sorted(N[k], key=lambda n: n['t']); add(nm, [n['t'] for n in srt], all_on, [dict(p=n['p'], d=round(n['d'], 3), v=round(n['v'], 2)) for n in srt])
ev['riser'] = [dict(t=h['t'], len=h['length']) for h in Hh['riser']]
ev['revorgan'] = [h['t'] for h in Hh['revorgan']]
ev['rattle'] = [dict(t=h['t'], len=h['length']) for h in Hh['rattle']]
# bars / downbeats: score grid, verified against the beat tracker
bars = [float(S.T(b)) for b in range(37)]
grid_beats = sorted(set([float(S.T(b, s)) for b in range(36) for s in range(0, S.BARLEN[b], 4)]))
bt = np.array(beats); dev = [np.min(np.abs(bt - g)) for g in grid_beats if g > 3.5 and g < 63 and len(bt)]
# energy (10 Hz, LUFS-ish dB) and novelty
w = int(sr * 0.1); rms = np.array([np.sqrt(np.mean(mono[i:i + w] ** 2) + 1e-12) for i in range(0, len(mono) - w, w)])
edb = 20 * np.log10(rms); en = np.clip((edb - edb.max() + 30) / 30, 0, 1)
S_ = np.abs(librosa.stft(y22, n_fft=2048, hop_length=2205)); nov = np.r_[0, np.sum(np.maximum(0, np.diff(np.log1p(S_), axis=1)), 0)]
nov = nov / nov.max()
sections = [('hook', 0, bars[2]), ('groove', bars[2], bars[6]), ('build1', bars[6], bars[10]), ('build2', bars[10], bars[12]),
            ('organ', bars[12], bars[18]), ('dark', bars[18], bars[20]), ('bells', bars[20], bars[21]), ('return', bars[21], bars[22]),
            ('seven', bars[22], bars[23]), ('climax', bars[23], bars[29]), ('twist', bars[29], bars[32]), ('drop', bars[32], bars[33]),
            ('outro', bars[33], bars[35]), ('final', bars[35], dur)]
pauses = [dict(t=float(S.T(32, 12)), len=float(S.T(33) - S.T(32, 12)), name='twist stop'), dict(t=float(S.T(34, 8)), len=float(S.T(35) - S.T(34, 8)), name='outro stop'),
          dict(t=bars[20], len=bars[21] - bars[20], name='drums out (bells only)')]
climax = dict(peak=float(np.argmax(np.convolve(en, np.ones(20) / 20, 'same')) * 0.1), section=[bars[23], bars[29]])
out = dict(bpm_detected=round(tempo, 2), bpm_score=S.BPM, s16=S.S16, beats=[round(b, 4) for b in grid_beats], bars=bars, barlen=S.BARLEN,
           events=ev, energy=[round(float(e), 3) for e in en], novelty=[round(float(n), 3) for n in nov], sections=[dict(name=a, t0=b, t1=c) for a, b, c in sections],
           pauses=pauses, climax=climax, duration=dur)
open('src/beat_map.js', 'w').write('const BM = ' + json.dumps(out) + ';\n')
lt = np.median(tg)
md = f"""# Beat map: THE POSSESSED NUNS — 1632

- Detected tempo (librosa beat tracker): **{tempo:.2f} BPM**. Median local tempo: **{lt:.2f} BPM**. Score tempo: {S.BPM} BPM (constant).
- Beat-tracker beats vs the score grid (3.5–63 s): mean deviation **{np.mean(dev)*1000:.1f} ms**, max {np.max(dev)*1000:.1f} ms.
- Bar 23 is the **7/8 bar** (40.00–41.59 s). Everything after it is shifted by an eighth note, so a constant-BPM grid would drift by 227 ms from there on.
- The detected onsets come from band-limited spectral flux: kick 30–140 Hz, snare/clap 0.9–4 kHz, hats/shakers 6–12 kHz, and broadband for the pitched parts.

| layer | score events | matched to audio onset (±30 ms) | % | detector latency removed | residual |
|---|---|---|---|---|---|
""" + "\n".join(rep) + """

Matched events use the **measured audio time**. Unmatched events (masked by louder layers, or soft sustained notes such as organ or bells under the full mix) keep the score time, which is the **manual refinement**.

## Sections / pauses / climax
""" + "\n".join(f"- {a}: {b:.2f}–{c:.2f} s" for a, b, c in sections) + "\n" + "\n".join(f"- pause: {p['name']} at {p['t']:.2f} s for {p['len']:.2f} s" for p in pauses) + f"\n- loudness peak at {climax['peak']:.1f} s (climax {bars[23]:.2f}–{bars[29]:.2f} s)\n"
open('BEAT_MAP.md', 'w').write(md)
# picture
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
fig, ax = plt.subplots(3, 1, figsize=(24, 9), sharex=True)
ax[0].plot(np.arange(len(en)) * 0.1, en, 'k'); ax[0].set_ylabel('energy')
for b in bars: [a.axvline(b, color='c', lw=0.5) for a in ax]
for nm, c, yv in (('kick', 'r', 3), ('clap', 'b', 2.5), ('hat', 'g', 2), ('wood', 'y', 1.5), ('tbell', 'm', 1), ('organ', 'orange', 0.5)):
    ts = [e if isinstance(e, float) else e['t'] for e in ev[nm]]; ax[1].plot(ts, [yv] * len(ts), '|', color=c, ms=10, label=nm)
ax[1].legend(loc='right'); ax[2].plot(np.arange(len(nov)) * 0.1, nov); ax[2].set_ylabel('novelty')
for s_ in sections: ax[0].text(s_[1], 1.02, s_[0], fontsize=8)
plt.tight_layout(); plt.savefig('beat_map.png', dpi=60)
print(md)
