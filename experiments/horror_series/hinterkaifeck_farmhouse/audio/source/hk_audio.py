"""Sound of the farmhouse: spaces, wood, snow, wind, breath. 48 kHz. Everything is made from numbers and the CC0 recordings in ../samples."""
import os, json, numpy as np, soundfile as sf
from scipy import signal as sg
SR = 48000; HERE = os.path.dirname(os.path.abspath(__file__)); SMP = os.path.join(HERE, '..', 'samples')
db = lambda x: 10 ** (x / 20); R = np.random.default_rng
def noise(n, seed): return R(seed).standard_normal(n)
def bp(x, lo, hi, o=2): return sg.sosfilt(sg.butter(o, [lo, min(hi, SR * .49)], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sg.sosfilt(sg.butter(o, f, 'lowpass', fs=SR, output='sos'), x, axis=-1)
def hp(x, f, o=2): return sg.sosfilt(sg.butter(o, f, 'highpass', fs=SR, output='sos'), x, axis=-1)
def env(n, pts): t = np.arange(n) / SR; return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])
def slow(n, rate, seed): k = int(n / SR * rate) + 5; y = R(seed).uniform(-1, 1, k); x = np.arange(n) / SR * rate; i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f); return y[i] * (1 - f) + y[i + 1] * f
def reson(x, f, d): r = np.exp(-1 / (d * SR)); w = 2 * np.pi * f / SR; return sg.lfilter([(1 - r) * 2], [1, -2 * r * np.cos(w), r * r], x)
class Bank:
    def __init__(s, n): s.x, _ = sf.read(f'{SMP}/{n}.flac'); j = json.load(open(f'{SMP}/{n}.json')); s.k = j['scale']; s.z = [z for z in j.get('zones', []) if z[2] > 0]; s.l = j.get('layers')
    def note(s, m, dur, a=.01, r=.3, start=0., wob=0, seed=1):
        z = min(s.z, key=lambda z: abs(z[0] - m)); y = s.x[z[1]:z[1] + z[2]]; n = int(dur * SR); sp = 2 ** ((m - z[0]) / 12) * (2 ** (wob * slow(n, .7, seed) / 1200)); p = start * SR + np.cumsum(sp); L = len(y); lo, hi = int(L * .25), int(L * .85)
        if p[-1] > L - 2: q = p.copy(); w = q > hi; per = hi - lo; q[w] = lo + np.abs(((q[w] - hi) % (2 * per)) - per); p = q   # hold: runs back and forth inside the steady part
        i = np.clip(p.astype(int), 0, L - 2); f = p - i; o = (y[i] * (1 - f) + y[i + 1] * f) * s.k; t = np.arange(n) / SR; return o * np.minimum(1, t / a) * np.clip((dur - t) / r, 0, 1)
    def hit(s, k=0, semi=0, layer=-1): z = [q for q in s.l[layer] if q[1] > 0]; q = z[k % len(z)]; y = s.x[q[0]:q[0] + q[1]] * s.k; n = int(len(y) / 2 ** (semi / 12)); return np.interp(np.arange(n) * 2 ** (semi / 12), np.arange(len(y)), y)
def space(rt, n_early, bright, seed, pre=.004, size=1.):  # stereo impulse response of a room
    r = R(seed); n = int(rt * 1.3 * SR); t = np.arange(n) / SR; h = np.zeros((2, n));
    for c in range(2): e = r.standard_normal(n) * np.exp(-6.9 * t / rt); hi = lp(e, bright); lo = lp(e, bright * .3); h[c] = hi * .6 + lo * .8; h[c, :int(pre * SR)] = 0
    for i in range(n_early): d = int((pre + size * r.uniform(.002, .03)) * SR); c = r.integers(0, 2); h[c, d] += r.uniform(.3, 1) * 9 * np.exp(-i * .12); h[1 - c, d + r.integers(5, 40)] += r.uniform(.1, .5) * 9 * np.exp(-i * .12)
    h = hp(h, 70); return h / np.sqrt((h ** 2).sum(1).mean())
def wet(x, h, a, dry=1.):  # mono or stereo in, stereo out (with tail)
    x = np.atleast_2d(x); x = np.repeat(x, 2, 0) if len(x) == 1 else x; w = np.stack([sg.fftconvolve(x[c], h[c]) for c in range(2)]); w[:, :x.shape[1]] *= a; w[:, x.shape[1]:] *= a; w[:, :x.shape[1]] += dry * x; return w
def pan(x, p): a = (p + 1) * np.pi / 4; y = np.stack([x * np.cos(a), x * np.sin(a)]) * 1.2; d = int(abs(p) * .00045 * SR); return y if d == 0 else np.stack([np.roll(y[0], d if p > 0 else 0), np.roll(y[1], d if p < 0 else 0)])

def creak(dur, seed, f0=(38, 70, 46), modes=(310, 540, 860, 1330, 2050, 2900), q=1., rough=.35, shape=None):
    """old wood under load: it sticks and slips. Irregular pulses ring the board"""
    r = R(seed); n = int(dur * SR); x = np.zeros(n); t = 0.; T = np.linspace(0, dur, len(f0)); sh = shape or [(0, 0), (.12 * dur, .5), (.55 * dur, 1), (.85 * dur, .5), (dur, 0)]
    while t < dur - .002: f = np.interp(t, T, f0) * (1 + rough * r.normal() * .5); k = int(t * SR); a = np.interp(t, [p[0] for p in sh], [p[1] for p in sh]) * r.uniform(.35, 1.) ** 1.5; w = r.integers(6, 26); x[k:k + w] += a * np.hanning(w + 2)[1:-1][:max(0, min(w, n - k))] * r.choice([1, 1, -1]); t += 1 / max(12, f)
        # now and then the wood lets go twice
    y = np.zeros(n)
    for i, m in enumerate(modes): y += reson(x, m * r.uniform(.94, 1.06), .012 * q * (1.5 - .15 * i)) * r.uniform(.5, 1.) * (1.0 / (1 + .28 * i))
    y += bp(noise(n, seed + 1), 900, 4200) * lp(np.abs(x), 60) * 2.2; y = np.tanh(y / (4.5 * y.std() + 1e-9)); return y / (np.abs(y).max() + 1e-9)
def step(w, seed, banks, toe=.17):
    """a heavy man on old boards. Heel, then the ball of the foot, then the board gives. The body comes from drums, the wood from ringing modes"""
    r = R(seed); n = int(1.15 * SR); y = np.zeros(n); tom, tum, cross = banks
    def hit(t0, a, s2):
        k = int(t0 * SR); e = np.zeros(n - k); m = int(r.uniform(.0035, .006) * SR); e[:m] = np.hanning(m); o = np.zeros(n - k)
        e2 = np.zeros(n - k); q = int(r.uniform(.0009, .0014) * SR); e2[:q] = np.hanning(q)   # boot leather on wood: short, it wakes the upper modes
        for f, d, g in [(58, .16, .8), (83, .15, 1.0), (112, .13, 1.0), (158, .11, .9), (207, .10, .8), (276, .10, .62), (352, .09, .56), (463, .08, .50), (610, .065, .40), (820, .05, .28), (1180, .035, .17), (1650, .026, .09)]: z = reson(e if f < 240 else e2, f * r.uniform(.95, 1.06), d * .42 * r.uniform(.8, 1.2)); o += z / np.abs(z).max() * g * r.uniform(.7, 1.2)
        o /= 2.2
        for b, semi, g, f in [(tom, -7, .85, 420), (tum, -10, .55, 900), (cross, -12, .55, 2200)]: h = lp(b.hit(s2, semi + r.uniform(-.7, .7)), f); L = min(len(h), len(o)); o[:L] += h[:L] * g
        y[k:] += o / (np.abs(o).max() + 1e-9) * a
    hit(0, 1., seed); hit(toe * r.uniform(.9, 1.12), .42, seed + 1); c = creak(r.uniform(.34, .5), seed + 7, f0=(30, r.uniform(48, 80), 34), q=1.2); k = int(r.uniform(.17, .24) * SR); y[k:k + len(c)] += c * .20 * w; return y * w
def grit(dur, seed, rate=60, lo=2600, hi=9000):  # dust and grains of plaster that land on cloth and boards
    r = R(seed); n = int(dur * SR); x = np.zeros(n); t = np.sort(dur * r.beta(1.1, 2.4, int(rate * dur)));
    for q in t: k = int(q * SR); x[k:k + 2] += r.uniform(.1, 1) ** 2.5
    return bp(x, lo, hi)
def crunch(seed, dur=.34, bright=1., w=1.):
    """dry cold snow under a boot: hundreds of small breaks that crowd together as the weight comes on, a squeak, a soft floor"""
    r = R(seed); n = int((dur + .25) * SR); y = np.zeros(n); N = int(520 * w); u = np.concatenate([r.beta(1.6, 3.2, int(N * .75)) * dur, dur * .55 + r.beta(1.5, 3, int(N * .25)) * dur * .6])
    for q in u: k = int(q * SR); L = int(r.uniform(.0006, .005) * SR); a = r.uniform(.05, 1) ** 2.2 * np.exp(-q / dur * 1.1); f = np.exp(r.uniform(np.log(700), np.log(6500 * bright))); g = np.sin(2 * np.pi * f * np.arange(L) / SR + r.uniform(0, 6)) * np.hanning(L) * a; y[k:k + L] += g[:max(0, n - k)]
    e = env(n, [(0, 0), (.02, .8), (.09, 1), (dur * .6, .45), (dur, .1), (dur + .2, 0)]); y = y * .55 + bp(noise(n, seed + 3), 500, 5200 * bright) * e * .10 * (1 + .8 * slow(n, 90, seed + 4)); sq = np.sin(2 * np.pi * np.cumsum(env(n, [(0, 620), (.12, 980), (.3, 700)]) * (1 + .03 * slow(n, 60, seed + 5))) / SR) * env(n, [(0, 0), (.05, 0), (.10, 1), (.17, .5), (.24, 0)]) * (slow(n, 130, seed + 6) * .5 + .5); y += sq * .035
    e2 = np.zeros(n); e2[:260] = np.hanning(260); y = np.tanh(y / (2.6 * y[:int(dur * SR)].std())); fl = reson(e2, 96, .018) + .8 * reson(e2, 165, .014); y = y / np.abs(y).max() + .42 * fl / np.abs(fl).max(); return y * w
def wind(n, seed, lo=90, hi=900, whistle=((430, .5), (640, .35)), gust=.35):
    x = noise(n, seed); y = np.zeros(n); g = .55 + .45 * slow(n, .23, seed + 1) * .8 + gust * .4 * slow(n, .9, seed + 2); y += bp(x, lo, hi, 1) * g
    for i, (f, a) in enumerate(whistle):  # moving narrow bands, block by block
        blk = 2400; z = np.zeros((2, 2)); o = np.zeros(n); fr = f * 2 ** (slow(n, .35, seed + 9 + i) * .35); src = noise(n, seed + 20 + i); zi = np.zeros(2)
        for k in range(0, n, blk): fc = fr[min(n - 1, k)]; bw = fc / 9; r_ = np.exp(-np.pi * bw / SR); w0 = 2 * np.pi * fc / SR; o[k:k + blk], zi = sg.lfilter([1 - r_], [1, -2 * r_ * np.cos(w0), r_ * r_], src[k:k + blk], zi=zi)
        y += o * a * np.clip(g - .25, 0, 1) ** 1.6 * 1.6
    return y
def pink(n, seed): X = np.fft.rfft(noise(n, seed)); f = np.fft.rfftfreq(n, 1 / SR); X[1:] /= np.sqrt(f[1:]); X[0] = 0; y = np.fft.irfft(X, n); return y / y.std()
def puff(dur, seed, kind='out', nose=False):  # one breath
    n = int(dur * SR); x = noise(n, seed); F = [(480, 1.), (1150, .7), (2500, .5), (3900, .22)] if kind == 'out' else [(700, .7), (1700, .9), (3100, .7), (5200, .3)]; y = sum(bp(x, f * .78, f * 1.28, 1) * a for f, a in F)
    if nose: y = lp(y, 2600) + bp(x, 200, 420, 1) * .5
    e = env(n, [(0, 0), (dur * .18, .8), (dur * .38, 1), (dur * .7, .5), (dur, 0)]) if kind == 'out' else env(n, [(0, 0), (dur * .5, .7), (dur * .82, 1), (dur, 0)]); return y * e * (1 + .18 * slow(n, 14, seed + 1))
def cloth(dur, seed, lo=900, hi=6000): n = int(dur * SR); x = bp(noise(n, seed), lo, hi, 1); g = np.clip(slow(n, 26, seed + 1) * .6 + .45, 0, 1) ** 1.8 * np.clip(slow(n, 7, seed + 2) * .5 + .6, 0, 1); return x * g * np.sin(np.pi * np.linspace(0, 1, n)) ** .8
