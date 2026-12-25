# effects for 15-60 s, run by mix.py after mix_town.py. Quiet, natural, no voices, nothing that sounds like a note of its own (times from the painters' reports)
def drops(d, rate=9, seed=1, lo=900, hi=2600):                                     # meltwater
    n = int(d * SR); q = np.random.default_rng(seed); y = np.zeros(n)
    for i, f, a in zip((q.random(int(rate * d)) * (n - 1500)).astype(int), q.uniform(lo, hi, int(rate * d)), q.random(int(rate * d)) ** 2): k = np.arange(1400); y[i:i + 1400] += a * np.sin(2 * np.pi * np.cumsum(f * (1 + k / 3200)) / SR) * np.exp(-k / (.0042 * SR))
    return y
def slush(seed=0, d=.3): n = int(d * SR); q = np.random.default_rng(seed); return bp(q.standard_normal(n), 300, 3400) * np.sin(np.pi * (np.arange(n) / n) ** .5) ** 2 + .5 * snowstep(seed + 7, max(d, .3))[:n]
def surf(d, seed=1, pk=.35):                                                       # one wave: rises, breaks, runs out
    n = int(d * SR); u = np.arange(n) / n; q = np.random.default_rng(seed); e_ = np.where(u < pk, (u / pk) ** 1.8, ((1 - u) / (1 - pk)) ** 1.5); return (bp(q.standard_normal(n), 70, 520) + .55 * bp(q.standard_normal(n), 520, 3600) * np.clip((u - pk * .6) / .2, 0, 1)) * e_
def timber(d=.7, seed=0): return creak(d, 74, 96, seed) + .6 * creak(d, 118, 104, seed + 3)
def glassy(f=2100, d=.35): return modal([(f, 1, .09), (f * 2.31, .4, .05), (f * 3.9, .2, .03)], d, .2, 700, 12000)
def page(d=.5, seed=0): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; return bp(q.standard_normal(n), 900, 7000) * (.3 + .7 * np.interp(u, np.linspace(0, 1, 14), q.random(14))) * np.sin(np.pi * u) ** 1.2
def nib(d=.2, seed=0): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; return bp(q.standard_normal(n), 2200, 7800) * (.5 + .5 * np.sin(2 * np.pi * 21 * u + q.random() * 6)) * np.sin(np.pi * u) ** .6
def thump(s=1.): return add(.5, (0, 1, modal([(95 * s, 1, .06), (180 * s, .6, .04), (420 * s, .25, .02)], .4, .3, 50, 2600)), (0, .5, boom(58 * s, .4, .3)))
def shimmer(d=.3, seed=0): q = np.random.default_rng(seed); return add(d, *[(d * .5 * a, .5 + .5 * a, modal([(f, 1, .05), (f * 1.5, .4, .03)], d * .6, .05, 1500, 13000)) for a, f in zip(q.random(4), q.uniform(2600, 5200, 4))])
# 15-21 the winter
_i = int(round(11.75 * SR)); _y15 = n_[:15 * SR - _i]; _w = (mus * g)[_i:_i + max(len(_y15), int(.42 * SR))]; _g = min(db(max(lufs(_w), -21) - 18 - lufs(np.stack([_y15, _y15], 1))), .18 / (np.abs(_y15).max() + 1e-9)); _t = n_[15 * SR - _i:] * np.linspace(1, 0, len(n_) - (15 * SR - _i)); _a = .5 * np.pi / 4      # the crackle that was under the cut runs out
fx[15 * SR:15 * SR + len(_t), 0] += _t * _g * np.cos(_a) * 1.414; fx[15 * SR:15 * SR + len(_t), 1] += _t * _g * np.sin(_a) * 1.414
put(15.05, fire(1.0, 13, 51), -19, -.5, "the hearth")
_put = put; put = lambda t_, y_, l_, *a_: _put(t_, y_, l_ - 2, *a_)      # everything after the opening 2 dB lower: the song leads
exec(open(F + "/tools/mix_scenes.py").read()) if os.path.exists(F + "/tools/mix_scenes.py") else None
