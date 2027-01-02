"""python3 balance_check.py DIR : loudness of every stem per chapter, band balance of the master, grit per chapter, self-likeness of bars."""
import sys, glob, os, numpy as np, soundfile as sf, librosa
import pyloudnorm as pl
D = sys.argv[1]; BAR = 240 / 136; SEC = [(2, 8.5), (8.5, 16), (16, 17), (17, 26), (26, 31), (31, 33.7)]; M = pl.Meter(48000)
import warnings; warnings.filterwarnings('ignore')
print('%-9s' % 'LUFS', *['%6.1f-%-5.1f' % (a * BAR, b * BAR) for a, b in SEC])
for f in sorted(glob.glob(D + '/stems/*.flac')):
    x = sf.read(f)[0]; print('%-9s' % os.path.basename(f)[:-5], *['%10.1f  ' % max(M.integrated_loudness(x[int(a * BAR * 48000):int(b * BAR * 48000)]), -70) for a, b in SEC])
m = [f for f in glob.glob(D + '/*INSTRUMENTAL.wav')][0]; x = sf.read(m)[0].mean(1)
print('bands dB re total: ', '30-120 120-300 300-900 900-2.5k 2.5-6k 6-16k')
for a, b in SEC:
    s = x[int(a * BAR * 48000):int(b * BAR * 48000)]; F = np.abs(np.fft.rfft(s)) ** 2; f = np.fft.rfftfreq(len(s), 1 / 48000)
    print('   %5.1f' % (a * BAR), *['%6.1f' % (10 * np.log10(F[(f >= p) & (f < q)].sum() / F.sum())) for p, q in ((30, 120), (120, 300), (300, 900), (900, 2500), (2500, 6000), (6000, 16000))])
y = librosa.resample(x, orig_sr=48000, target_sr=22050); hop = 256
C = librosa.feature.chroma_cqt(y=y, sr=22050, hop_length=hop); T = librosa.feature.mfcc(y=y, sr=22050, hop_length=hop, n_mfcc=20)[1:]
fr = lambda b: int(b * BAR * 22050 / hop); mean = lambda A, b: A[:, fr(b):fr(b) + fr(1)]
def sim(A): 
    V = [mean(A, b) for b in range(33)]; n = min(v.shape[1] for v in V); V = np.array([(v[:, :n] - v[:, :n].mean(1, keepdims=True)).ravel() for v in V]); V /= np.linalg.norm(V, axis=1, keepdims=True); return V @ V.T
S = sim(C); G = sim(T); G0 = [(2, 9), (9, 16), (17, 26), (26, 31), (31, 33)]
print('likeness of chapters, notes / timbre (1 = same):')
for i, (a, b) in enumerate(G0): print('   ', ' '.join('%5.2f/%5.2f' % (np.mean([S[p, q] for p in range(a, b) for q in range(c, d) if p != q]), np.mean([G[p, q] for p in range(a, b) for q in range(c, d) if p != q])) for c, d in G0))
t, be = librosa.beat.beat_track(y=y, sr=22050); print('tempo heard', t)
