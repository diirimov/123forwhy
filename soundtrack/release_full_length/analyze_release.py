"""Objective checks of the release master against the approved film soundtrack."""
import sys, json, numpy as np, soundfile as sf, pyloudnorm as pyln, librosa
from scipy import signal
sys.path.insert(0, '..'); sys.path.insert(0, '.')
REL, ORIG = 'THE_POSSESSED_NUNS_FULL_LENGTH.wav', '../THE_POSSESSED_NUNS_FINAL.wav'
x, sr = sf.read(REL, always_2d=True); o, _ = sf.read(ORIG, always_2d=True)
M = pyln.Meter(sr)
rep = {}
up = signal.resample_poly(x, 4, 1, axis=0)
rep['duration_s'] = round(len(x) / sr, 2); rep['lufs_integrated'] = round(M.integrated_loudness(x), 2)
rep['true_peak_dbtp'] = round(20 * np.log10(np.abs(up).max()), 2); rep['sample_peak_dbfs'] = round(20 * np.log10(np.abs(x).max()), 2)
rep['clipped_samples'] = int(np.sum(np.abs(x) >= 0.999)); rep['nan'] = bool(np.isnan(x).any()); rep['dc_offset'] = [round(float(v), 6) for v in x.mean(0)]
# loudness range (EBU R128 LRA via short-term loudness)
st = [M.integrated_loudness(x[i:i + 3 * sr]) for i in range(0, len(x) - 3 * sr, sr)]
st = np.array([v for v in st if v > -70]); rep['lra_lu'] = round(float(np.percentile(st, 95) - np.percentile(st, 10)), 1)
rep['crest_db'] = round(20 * np.log10(np.abs(x).max() / np.sqrt(np.mean(x ** 2))), 1)
# stereo / mono
L, R = x[:, 0], x[:, 1]; mid = (L + R) / 2
rep['lr_correlation'] = round(float(np.corrcoef(L, R)[0, 1]), 3)
rep['mono_fold_loss_db'] = round(M.integrated_loudness(np.stack([mid, mid], 1)) - rep['lufs_integrated'], 2)
lo = signal.butter(4, 120 / (sr / 2), output='sos'); rep['low_side_ratio'] = round(float(np.std(signal.sosfilt(lo, L - R)) / np.std(signal.sosfilt(lo, L + R))), 3)
rep['side_to_mid_db'] = round(20 * np.log10(np.std((L - R) / 2) / np.std(mid)), 1)
# tonal balance vs original (octave bands)
def bands(a):
    f, P = signal.welch(a.mean(1), sr, nperseg=8192); out = []
    for lo_, hi_ in [(20, 60), (60, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 16000)]:
        s = (f >= lo_) & (f < hi_); out.append(10 * np.log10(P[s].sum()))
    out = np.array(out); return out - out.max()
br, bo = bands(x), bands(o); rep['tonal_balance_rel_db'] = {b: [round(a, 1), round(c, 1)] for b, a, c in zip(['20-60', '60-120', '120-250', '250-500', '500-1k', '1-2k', '2-4k', '4-8k', '8-16k'], br, bo)}
# harshness: 2-5 kHz share vs original
def band_share(a, lo_, hi_):
    f, P = signal.welch(a.mean(1), sr, nperseg=8192); return 10 * np.log10(P[(f >= lo_) & (f < hi_)].sum() / P.sum())
rep['presence_2_5k_share_db'] = [round(band_share(x, 2000, 5000), 1), round(band_share(o, 2000, 5000), 1)]
# clicks / discontinuities: sample-to-sample jumps far above the local high-frequency level
d = np.abs(np.diff(x, axis=0)).max(1); hf = np.convolve(d, np.ones(480) / 480, 'same')
rep['click_candidates'] = int(np.sum(d > 12 * hf + 0.05))
# per-bar loudness (no holes): bar grid of the arrangement
import importlib; X = importlib.import_module('score_extended'); import score as S
bars = [S.T(b) for b in range(89)]
pb = []
for i in range(88):
    a, b = int(bars[i] * sr), int(bars[i + 1] * sr); pb.append(round(M.integrated_loudness(x[a:b]) if b - a > sr * 0.4 else -99, 1))
rep['per_bar_lufs_min_max'] = [min(pb), max(pb)]; rep['per_bar_lufs'] = pb
rep['bars_quieter_than_track_minus_8LU'] = [i + 1 for i, v in enumerate(pb) if v < rep['lufs_integrated'] - 8]
# recognisability: chroma of the release intro (bars 1-4) vs the film's hook bars (1-2 + 3-4 groove)
def chroma(a, t0, t1): seg = a[int(t0 * sr):int(t1 * sr)].mean(1); c = librosa.feature.chroma_cqt(y=librosa.resample(seg, orig_sr=sr, target_sr=22050), sr=22050); return c / (np.linalg.norm(c, axis=0, keepdims=True) + 1e-9)
import score as S0
bar = 60 / 132 * 4
ca, cb = chroma(x, 0, 4 * bar), chroma(o, 0, 4 * bar)
n = min(ca.shape[1], cb.shape[1]); rep['hook_chroma_similarity_intro_vs_film'] = round(float(np.mean(np.sum(ca[:, :n] * cb[:, :n], 0))), 3)
ra = chroma(x, 8 * bar, 12 * bar); n = min(ra.shape[1], cb.shape[1]); rep['hook_chroma_similarity_theme_vs_film'] = round(float(np.mean(np.sum(ra[:, :n] * cb[:, :n], 0))), 3)
json.dump(rep, open('RELEASE_QC.json', 'w'), indent=1)
for k, v in rep.items():
    if k != 'per_bar_lufs': print(k, ':', v)
print('per-bar LUFS:', ' '.join(f'{v:.0f}' for v in pb))
