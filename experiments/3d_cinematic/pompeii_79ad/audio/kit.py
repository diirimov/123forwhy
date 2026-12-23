"""Sound tools: sample loading with measured pitch, filters, reverb, synthesis of the noises. 48 kHz stereo float arrays (n, 2)."""
import os, glob, functools, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly
SR = 48000; V = os.environ.get('VCSL_DIR', '/home/user/sgossner/vcsl'); rng = np.random.default_rng(79)
def n(t): return int(round(t * SR))
def st(x): return np.stack([x, x], 1) if x.ndim == 1 else x
def db(x): return 10 ** (x / 20)
def filt(x, lo=None, hi=None, order=2):
    if lo and hi: s = butter(order, [lo, hi], 'band', fs=SR, output='sos')
    elif lo: s = butter(order, lo, 'high', fs=SR, output='sos')
    else: s = butter(order, hi, 'low', fs=SR, output='sos')
    return sosfilt(s, x, axis=0)
def env(L, *pts): t = np.arange(L) / SR; return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])
def adsr(L, a, r): e = np.ones(L); A, R = min(n(a), L), min(n(r), L); e[:A] *= np.linspace(0, 1, A) ** 1.5; e[-R:] *= np.linspace(1, 0, R) ** 1.5; return e
def noise(L, color=0.): 
    x = rng.normal(0, 1, L); f = np.fft.rfftfreq(L, 1 / SR); X = np.fft.rfft(x) / np.maximum(f, 15) ** color; y = np.fft.irfft(X, L); return y / (np.abs(y).max() + 1e-9)
def snoise(L, color=0.): return np.stack([noise(L, color), noise(L, color)], 1)
@functools.lru_cache(None)
def load(path):
    x, sr = sf.read(path if path.startswith('/') else f'{V}/{path}', always_2d=True); x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1)
    if sr != SR: g = np.gcd(sr, SR); x = resample_poly(x, SR // g, sr // g, axis=0)
    m = np.abs(x).max(1); i = np.argmax(m > .02 * m.max()); x = x[max(0, i - 100):]; return x / (np.abs(x).max() + 1e-9)
def find(d, *pat): 
    o = [f for f in glob.glob(f'{V}/{d}/**/*.wav', recursive=True) if all(p in os.path.basename(f) for p in pat)]; assert o, (d, pat); return sorted(o)
@functools.lru_cache(None)
def pitch(path, lo=50, hi=1800):
    x = load(path).mean(1); i = n(.12); s = x[i:i + 16384]; s = s - s.mean(); s = s * np.hanning(len(s)); X = np.abs(np.fft.rfft(s, 131072)) ** 2; r = np.fft.irfft(X); a, b = int(SR / hi), int(SR / lo); r = r / r[0]; k = a + np.argmax(r[a:b] * (1 - .12 * np.linspace(0, 1, b - a)))
    y0, y1, y2 = r[k - 1:k + 2]; return SR / (k + .5 * (y0 - y2) / (y0 - 2 * y1 + y2 + 1e-12))
def shift(x, ratio):
    m = int(len(x) / ratio); i = np.arange(m) * ratio; j = np.minimum(i.astype(int), len(x) - 2); u = (i - j)[:, None]; return x[j] * (1 - u) + x[j + 1] * u
def hz(m): return 440 * 2 ** ((m - 69) / 12)
class Inst:
    def __init__(s, d, *pat): s.f = find(d, *pat); s.p = [pitch(f) for f in s.f]
    def note(s, m, dur=None, vel=1., rel=.25):
        f = hz(m); i = int(np.argmin([abs(np.log2(f / p)) for p in s.p])); x = shift(load(s.f[i]), f / s.p[i])
        if dur: x = x[:n(dur + rel)].copy(); x *= adsr(len(x), .004, rel)[:, None]
        return x * vel
def rev(t60=2.2, pre=.02, bright=5500, seed=1, low=120):
    r = np.random.default_rng(seed); L = n(t60 * 1.2); t = np.arange(L) / SR; h = r.normal(0, 1, (L, 2)) * np.exp(-6.9 * t / t60)[:, None]; h = filt(filt(h, hi=bright, order=1), lo=low, order=1); h = np.concatenate([np.zeros((n(pre), 2)), h]); return h / np.sqrt((h ** 2).sum(0))
def wet(x, h, a): y = np.stack([fftconvolve(x[:, c], h[:, c]) for c in (0, 1)], 1); y[:len(x)] = y[:len(x)] * a + x * (1 - a * .5); y[len(x):] *= a; return y
def pan(x, p): x = st(x); a = (p + 1) * np.pi / 4; return x * [np.cos(a) * 1.414, np.sin(a) * 1.414]
class Bus:
    def __init__(s, L=15.): s.x = np.zeros((n(L) + n(6), 2)); s.L = n(L)
    def add(s, x, t, g=1., p=0.):
        x = pan(x, p) * g; i = n(t); 
        if i < 0: x = x[-i:]; i = 0
        m = min(len(x), len(s.x) - i); s.x[i:i + m] += x[:m]
def modal(fs, ds, L=.5, amp=None): t = np.arange(n(L)) / SR; return sum((1 if amp is None else amp[i]) * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / d) for i, (f, d) in enumerate(zip(fs, ds)))
def clink(f0=2400, d=.05, k=1.): r = rng.uniform(.96, 1.04, 6); y = modal(f0 * np.array([1, 1.71, 2.43, 3.28, 4.6, 6.1]) * r, d * np.array([1, .7, .5, .4, .3, .2]), .3, [1, .7, .5, .35, .25, .15]); y[:60] += noise(60) * .5; return y * k
def crash(size=1.):
    """a jar breaking on basalt"""
    L = n(1.1); y = np.zeros(L); y[:n(.09)] += noise(n(.09)) * np.exp(-np.arange(n(.09)) / n(.018)); y += np.pad(modal([180 / size, 310 / size, 520 / size], [.05, .04, .03], .3), (0, L - n(.3))) * .7
    for _ in range(46): t = rng.gamma(1.3, .10); c = clink(rng.uniform(1300, 5200) / size, rng.uniform(.012, .05), rng.uniform(.08, .45) * np.exp(-t * 2)); i = n(t); m = min(len(c), L - i); m > 0 and y.__setitem__(slice(i, i + m), y[i:i + m] + c[:m])
    return y / np.abs(y).max()
def boom(f0=78, f1=26, L=2.8, d=.8):
    t = np.arange(n(L)) / SR; f = f1 + (f0 - f1) * np.exp(-t * 7); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / d); y = np.tanh(y * 2.2) * .8; c = noise(n(L), .6) * np.exp(-t / .16) * .8; r = filt(noise(n(L), 1.), hi=420) * np.exp(-t / (d * .9)); return y * .9 + c * .6 + r * 1.2
def whoosh(L, peak=.6, lo=250, hi=3800):
    m = n(L); t = np.linspace(0, 1, m); x = snoise(m, .4); e = np.where(t < peak, (t / peak) ** 2.4, ((1 - t) / (1 - peak)) ** 1.6); a = filt(x, lo=lo, hi=900); b = filt(x, lo=900, hi=hi); return a * e[:, None] + b * (e ** 2)[:, None] * .8
def bird(kind=0):
    """a short chirped phrase"""
    y = []; 
    for _ in range(rng.integers(2, 6)):
        L = n(rng.uniform(.04, .11)); t = np.linspace(0, 1, L); f = rng.uniform(2900, 5200) * (1 + rng.uniform(-.25, .30) * t + .05 * np.sin(t * rng.uniform(10, 50))); y += [np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t) ** 1.2 * rng.uniform(.5, 1), np.zeros(n(rng.uniform(.02, .09)))]
    return np.concatenate(y)
def flap(L=.9, rate=11):
    t = np.arange(n(L)) / SR; r = rate * (1 + .25 * np.exp(-t * 3)); g = np.maximum(0, np.sin(2 * np.pi * np.cumsum(r) / SR)) ** 4; x = filt(noise(len(t), .3), lo=350, hi=4200); return x * g * np.exp(-t * 1.7) * np.minimum(1, t * 40)
def step(run=False): L = n(.16); t = np.arange(L) / SR; x = filt(noise(L, .5), lo=180, hi=2600) * np.exp(-t / .018) + modal([95, 160], [.03, .02], .16)[:L] * .6; return x + np.roll(filt(noise(L), lo=1800, hi=6000) * np.exp(-t / .03), n(.02)) * .18
def cloth(L=.5): t = np.arange(n(L)) / SR; return filt(noise(len(t), .5), lo=120, hi=1700) * (np.sin(np.pi * t / L) ** 2) * (1 + .7 * np.sin(2 * np.pi * rng.uniform(9, 15) * t))
