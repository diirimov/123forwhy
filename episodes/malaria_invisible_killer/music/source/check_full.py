"""Checks of the 60 s song: length, clipping, clicks, seam at 15 s, gaps, loudness per section, mono, repeats, beat map against the audio, loop end."""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
R = __file__.rsplit('/source/', 1)[0]; F = R + '/full/'
E = json.load(open(F + 'cues/MALARIA_V2_FULL_60S_BEATMAP.json')); ev = E['events']
JB = 60 / 136; BAR = 4 * JB
for n in ('MALARIA_V2_FULL_60S', 'MALARIA_V2_FULL_INSTRUMENTAL'):
    x, sr = sf.read(F + n + '.wav'); m = x.mean(1); print('\n' + n, sr, x.shape, sf.info(F + n + '.wav').subtype, 'peak %.2f dB' % (20 * np.log10(abs(x).max())), 'DC', np.round(x.mean(0), 5), 'samples at full scale', int((abs(x) > .999).sum()))
    d = np.abs(np.diff(x, axis=0)).max(1); i = int(14.985 * sr); w = int(.05 * sr); loc = d[i - w:i + w].max(); print('seam step %.4f, usual (99.9 %%) %.4f, largest in song %.4f at %.3f s' % (loc, np.quantile(d, .999), d.max(), d.argmax() / sr))
    e = np.array([np.sqrt((m[k:k + sr // 10] ** 2).mean()) for k in range(0, len(m) - sr // 10, sr // 20)]); print('quietest 100 ms %.1f dB at %.2f s' % (20 * np.log10(e.min() + 1e-9), e.argmin() * .05))
    l, r = x[:, 0], x[:, 1]; print('mono loss %.2f dB' % (10 * np.log10((m ** 2).mean() / ((l ** 2).mean() / 2 + (r ** 2).mean() / 2))))
    print('last 20 ms %.4f  first 20 ms %.4f' % (abs(x[-sr // 50:]).max(), abs(x[:sr // 50]).max()))
# kicks of the map against the kick stem
import glob
k = [p for p in glob.glob(F + 'stems/*.flac') if 'kick' in p]; print('\nkick stem', k)
if k:
    y, sr = sf.read(k[0]); y = abs(y.mean(1)); T = np.array([q['t'] for q in ev['kick']]); err = []
    for t in T:
        a = int((t - .03) * sr); s = y[max(a, 0):a + int(.09 * sr)]; 
        if len(s) and s.max() > .01: err.append((max(a, 0) + np.argmax(s > .1 * s.max())) / sr - t)
    err = np.array(err) * 1000; print('kicks %d of %d heard, onset minus map: median %.1f ms, spread %.1f..%.1f ms' % (len(err), len(T), np.median(err), err.min(), err.max()))
# is any bar a copy of another? correlation of the waveforms of whole bars
x, sr = sf.read(F + 'MALARIA_V2_FULL_INSTRUMENTAL.wav'); m = x.mean(1); N = int(BAR * sr); B = np.array([m[int(b * BAR * sr):int(b * BAR * sr) + N] for b in range(34) if int(b * BAR * sr) + N <= len(m)]); B = B - B.mean(1, keepdims=True); B /= np.linalg.norm(B, axis=1, keepdims=True); C = B @ B.T; np.fill_diagonal(C, 0); q = np.dstack(np.unravel_index(np.argsort(-C.ravel())[:8:2], C.shape))[0]; print('most alike bars (1.00 would be a copy):', [(int(a), int(b), round(float(C[a, b]), 2)) for a, b in q])
LE = [tuple(round(n['t'] - b * BAR, 2) * 1000 + n.get('midi', 0) for n in ev['lead'] if b * BAR - .01 <= n['t'] < (b + 1) * BAR - .01) for b in range(34)]; print('different melody bars', len(set(LE)), 'of 34')
on = np.array([sum(1 for q in ev['kick'] + ev['soft_kick'] if b * BAR - .01 <= q['t'] < (b + 1) * BAR - .01) for b in range(34)]); print('kicks per bar', on.tolist())
