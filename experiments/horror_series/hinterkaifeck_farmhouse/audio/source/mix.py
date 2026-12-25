"""HINTERKAIFECK opening: whole sound, placed by the clock of the film. python3 mix.py  -> ../stems/*.wav, ../HINTERKAIFECK_OPENING_V1_MIX_15S.wav, cues.json
The scene is written on past 15 s and cut there: no fade, no last hit."""
import sys, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from hk_audio import *
OUT = os.path.join(HERE, '..'); LEN = 19.0; N = int(LEN * SR); CUT = 15 * SR; T = np.arange(N) / SR
bus = {k: np.zeros((2, N)) for k in ['voice', 'steps', 'foley', 'air', 'score']}
def put(b, t, x, g=0.):  # every element is brought to peak 1 first, so g is its true level
    x = np.atleast_2d(x); x = x if b == 'voice' else x / (np.abs(x).max() + 1e-12)
    x = np.repeat(x, 2, 0) if len(x) == 1 else x; k = int(round(t * SR)); m = min(x.shape[1], N - k); bus[b][:, k:k + m] += x[:, :m] * db(g)
ROOM = space(.34, 9, 3400, 1); BOARDS = space(.55, 6, 1100, 2, pre=.002); ATTIC = space(.75, 12, 2300, 3, pre=.006, size=1.6); YARD = space(.9, 3, 1500, 4, pre=.045, size=3); HALL = space(3.8, 10, 2300, 5, pre=.03, size=3)
tom, tum, cross = Bank('kit_tom_l'), Bank('kit_tumba'), Bank('kit_cross'); BK = (tom, tum, cross)
# ---------------------------------------------------------------- narrator
def words(x):  # start and end of the spoken parts, for the subtitles
    e = np.sqrt(sg.fftconvolve(x ** 2, np.ones(960) / 960, 'same')); return e
def chain(x, sr):
    x = sg.resample_poly(x, SR, sr); x = hp(x, 62); lo = lp(x, 170); x = x + .30 * lo; x = x - .22 * bp(x, 280, 460, 1) + .16 * bp(x, 2300, 4200, 1); s = bp(x, 5200, 9500); es = np.sqrt(lp(s ** 2, 60).clip(0)); x = x - s * np.clip(es / (es.max() + 1e-9) * 1.5 - .45, 0, .6)
    e = np.sqrt(lp(x ** 2, 18).clip(1e-10)); th = .10; g = np.where(e > th, (e / th) ** (-.42), 1.); g = lp(g, 30); return x * g
V = {}
for k in ['n1', 'n2', 'n3']: x, sr = sf.read(f'{HERE}/{k}.wav'); V[k] = chain(x, sr)
x = V['n1']; cutp = int(1.206 * SR)  # after the last s of "footsteps" (hiss 1.11-1.20 s) and before the voice of "in" (1.23 s); the quiet spot at 1.10 s is the p inside the word
A, B = x[:cutp].copy(), x[cutp:].copy(); f = int(.022 * SR); A[-f:] *= np.linspace(1, 0, f); f = int(.008 * SR); B[:f] *= np.linspace(0, 1, f)
ref = np.sqrt((np.concatenate([V['n2']]) ** 2).mean())
VO = [('n1a', A, .475), ('n1b', B, 2.03), ('n2', V['n2'], 7.78), ('n3', V['n3'], 13.06)]; cues = {'voice': []}
for n, y, t in VO: g = .125 / np.sqrt(((V['n1'] if n[:2] == 'n1' else y) ** 2).mean()); put('voice', t, wet(y * g * (.86 if n == 'n3' else 1.), ROOM, .035)); e = words(y); i = np.where(e > e.max() * .06)[0]; cues['voice'].append([n, round(t + i[0] / SR, 3), round(t + i[-1] / SR, 3)])
print('split n1 at %.3f, lengths %.2f %.2f' % (cutp / SR, len(A) / SR, len(B) / SR), cues['voice'])
# ---------------------------------------------------------------- someone above: heavy, slow, crossing the room from left to right
STEPS = [(.10, 1.0, -.10, 11), (1.70, 1.08, .02, 12), (3.12, 1.0, -.32, 13), (3.78, .92, -.08, 14), (4.46, .95, .20, 15), (5.10, .84, .46, 16)]
for t, w, p, s in STEPS:
    y = step(w, s, BK); y = lp(y, 2600, 1); k = np.tanh(y / np.abs(y).max() * 1.9); put('steps', t, wet(pan(k, p), BOARDS, .22), -2.2 if s == 11 else -3.2); put('steps', t + .05, wet(pan(grit(1.6, s + 40, 55), p), ROOM, .2), -17)
cues['steps'] = [s[0] for s in STEPS]
put('steps', 2.62, wet(pan(creak(.42, 71, (26, 44, 30), q=1.4), -.45), BOARDS, .4), -21); put('steps', 4.12, wet(pan(creak(.30, 72, (40, 66, 50)), .05), BOARDS, .4), -23)
# the attic: near silence, one board
put('steps', 6.10, wet(pan(creak(.78, 81, (15, 24, 38, 62, 41), modes=(210, 365, 590, 905, 1420, 2250), q=1.9, rough=.5, shape=[(0, 0), (.1, .25), (.45, 1), (.62, .7), (.78, 0)]), .06), ATTIC, .30), -9.5); put('steps', 6.99, wet(pan(creak(.16, 82, (22, 17), q=2.0), .08), ATTIC, .3), -18); put('steps', 6.2, wet(pan(grit(1.2, 83, 34), .1), ATTIC, .3), -22)
put('air', 6.93, wet(pan(lp(puff(.62, 84, 'out', True), 1500), .30), ATTIC, .5), -33)  # was that a breath?
# ---------------------------------------------------------------- in the bed
put('foley', .0, pan(puff(.30, 90, 'out', True), 0), -31); put('foley', .37, pan(puff(.34, 91, 'in', True), 0), -23.5); put('foley', .27, pan(cloth(.4, 92), .1), -33); put('foley', 2.22, pan(puff(.30, 93, 'in', True), -.1), -31)
for t, g in [(3.16, -26), (3.88, -25), (4.55, -23.5)]: put('foley', t, wet(pan(cloth(.42, int(t * 100)), -.22), ROOM, .15), g)
for i, t in enumerate([2.7, 3.35, 4.25, 4.95]): put('foley', t, wet(pan(puff(.26, 100 + i, 'in' if i % 2 else 'out', True) * (1 + .5 * np.sin(np.arange(int(.26 * SR)) / SR * 2 * np.pi * 17)), -.24), ROOM, .1), -32)
for i, t in enumerate([2.55, 4.35]): put('foley', t, wet(pan(puff(1.5, 110 + i, 'out' if i else 'in', True), .42), ROOM, .1), -37)  # she sleeps on
# ---------------------------------------------------------------- morning
k = np.zeros(int(.12 * SR)); k[:40] = np.hanning(40); k[2600:2630] = .7 * np.hanning(30); latch = sum(reson(k, f, d) * a for f, d, a in [(640, .02, 1), (1480, .015, .9), (2700, .012, .8), (4300, .01, .5)]); latch /= np.abs(latch).max(); put('foley', 7.505, wet(pan(latch, .16), YARD, .2), -17)
put('foley', 7.55, wet(pan(creak(.44, 121, (58, 96, 130, 88), modes=(480, 790, 1250, 1900, 2800, 4100), q=2.2, rough=.22), .16), YARD, .22), -15.5); h = step(.6, 122, BK, toe=.3); put('foley', 7.96, wet(pan(lp(h, 900), .2), YARD, .2), -17)
h = step(.55, 123, BK); put('foley', 8.22, wet(pan(lp(h, 1300) + np.pad(crunch(124, .2, 1, .4), (0, len(h)))[:len(h)] * .5, .14), YARD, .14), -14); put('foley', 8.58, wet(pan(crunch(125, .32, .9, .9), .13), YARD, .14), -12.5); put('foley', 8.93, wet(pan(crunch(126, .30, .9, 1.), .12), YARD, .14), -11)
put('foley', 9.225, pan(crunch(127, .42, 1.15, 1.25), -.12), -7.6); put('foley', 9.36, pan(crunch(128, .20, 1.2, .45), .16), -15); put('foley', 9.30, pan(cloth(.4, 129), .05), -30); put('foley', 9.93, pan(crunch(130, .26, 1., .45), .14), -14)
put('foley', 11.62, pan(crunch(131, .34, .9, .45), -.35), -17); put('foley', 10.55, pan(cloth(.8, 132, 700, 4200), -.3), -31)
for t, d, kd, g, p in [(8.27, .5, 'out', -31, .12), (8.79, .5, 'out', -29, .12), (10.28, .8, 'out', -25, -.3), (12.02, .5, 'in', -29, -.35), (12.47, .75, 'out', -25, -.3), (13.03, .6, 'out', -28, -.1), (13.98, .8, 'out', -25.5, -.2)]: put('foley', t, pan(puff(d, int(t * 50), kd, kd == 'in'), p), g)
n = int(.16 * SR); gl = np.zeros(n); gl[:90] = np.hanning(90); gl[3300:3360] = .6 * np.hanning(60); put('foley', 13.24, pan(lp(sum(reson(gl, f, .012) * a for f, a in [(260, 1), (620, .6), (1400, .25)]), 1800), -.1), -20)
put('foley', 13.66, pan(cloth(1.0, 141, 600, 4200), -.12), -24); put('foley', 14.02, pan(crunch(142, .36, .85, .5), -.1), -18.5)
put('steps', 14.30, wet(pan(lp(creak(.55, 143, (18, 30, 22), modes=(240, 410, 660, 1010), q=1.6), 1400), .22), YARD, .6), -31)  # far away, up in the house
# ---------------------------------------------------------------- air
g_in = env(N, [(0, 1), (5.46, 1), (5.52, .5), (7.44, .5), (7.52, 0), (LEN, 0)]); g_out = env(N, [(0, 0), (7.47, 0), (7.54, 1), (LEN, 1.15)])
for c in range(2): w = wind(N, 200 + c * 7, 80, 520, ((520, .6), (760, .35))); w = lp(w, 900); bus['air'][c] += w / w.std() * g_in * db(-39.5); w = wind(N, 230 + c * 7, 110, 1500, ((610, .7), (930, .55), (1370, .25)), .6); bus['air'][c] += w / w.std() * g_out * db(-30); bus['air'][c] += pink(N, 260 + c) * db(-62) + lp(pink(N, 270 + c), 160) * db(-46) * env(N, [(0, .8), (5.5, .8), (5.6, 1.3), (7.45, 1.3), (7.55, .7), (LEN, .7)])
# ---------------------------------------------------------------- score: low bowed ground, a cluster that comes nearer, a piano in another room
vc, vn, va, pn = Bank('bank_vc_su'), Bank('bank_vn_su'), Bank('bank_va_su'), Bank('bank_kpno')
def pad(b, m, t0, d, g, p, a, r, seed, f=3000, wob=9): y = lp(b.note(m, d, a, r, .15, wob, seed), f); put('score', t0, wet(pan(y, p), HALL, .30, .55), g)
for m, p, s in [(26.0, -.2, 1), (38.0, .2, 2), (38.12, -.5, 3), (45.0, .4, 4)]: pad(vc, m + 0, .15, 5.7, -20 if m < 30 else -23.5, p, 2.6, .5, 300 + s, 700 if m < 30 else 900, 14)
for m, p, s in [(26.0, -.2, 5), (38.0, .25, 6), (39.0, -.45, 7), (45.0, .5, 8)]: pad(vc, m, 7.3, LEN - 7.4, -20 if m < 30 else -22.5, p, 2.2, .1, 300 + s, 800 if m < 30 else 1100, 14)
sub = (np.sin(2 * np.pi * np.cumsum(36.7 + .25 * slow(N, .3, 9)) / SR) + .5 * np.sin(2 * np.pi * np.cumsum(73.6 + .3 * slow(N, .2, 10)) / SR)) * env(N, [(0, 0), (2.2, .35), (5.0, 1), (5.5, .55), (7.3, .75), (10, .8), (15, 1.25), (LEN, 1.5)]); put('score', 0, sub, -30.5)
for m, t0, d, g, p, a, s in [(77.0, 2.9, 2.7, -31, -.5, 2.0, 1), (78.1, 3.3, 2.3, -31.5, .5, 1.8, 2), (83.0, 3.9, 1.7, -34, .1, 1.4, 3), (74.0, 9.6, LEN - 9.7, -30.5, -.55, 3.8, 4), (75.0, 10.4, LEN - 10.5, -30.5, .55, 3.6, 5), (80.9, 11.6, LEN - 11.7, -31.5, -.2, 3.2, 6), (68.05, 12.4, LEN - 12.5, -28.5, .3, 3.0, 7), (86.0, 13.0, LEN - 13.1, -33, .1, 2.6, 8)]: pad(vn, m, t0, d, g, p, a, .35, 330 + s, 4200, 16)
pad(va, 57.0, 10.9, LEN - 11, -28.5, -.35, 3.4, .1, 350, 1800, 16); pad(va, 58.05, 12.0, LEN - 12.1, -28.5, .35, 3.0, .1, 351, 1800, 16)
for m, t0, g in [(62, 3.42, -21), (50, 7.52, -19.5), (57, 7.55, -23), (65, 10.86, -20.5), (64, 11.98, -21), (49, 12.98, -21.5)]: y = lp(pn.note(m, 2.39, .004, 1.5), 2300, 1); put('score', t0, wet(pan(y, -.25 if m > 55 else .2), HALL, .62, .28), g)
# ---------------------------------------------------------------- balance
vv = np.sqrt(lp((bus['voice'] ** 2).mean(0), 6).clip(0)); d = np.clip(vv / .045, 0, 1); duck = lambda a: db(-a * lp(np.maximum.reduce([d, np.roll(d, -int(.10 * SR))]), 5).clip(0, 1))
bus['score'] *= duck(3.5); bus['air'] *= duck(4); bus['foley'] *= duck(3.5); G = {'voice': 0, 'steps': 0, 'foley': 0, 'air': 0, 'score': -1.2}
mix = sum(bus[k] * db(G[k]) for k in bus); mix = hp(mix, 28); M = pyln.Meter(SR); L0 = M.integrated_loudness(mix[:, :CUT].T); gain = db(-16.5 - L0); mix *= gain
def limit(x, c=db(-1.7)):
    from scipy.ndimage import maximum_filter1d
    p = np.abs(sg.resample_poly(x, 4, 1, axis=1)).max(0).reshape(-1, 4).max(1); w = int(.004 * SR); pk = maximum_filter1d(p, 2 * w + 3); g = np.minimum(1, c / np.maximum(pk, 1e-9)); k = np.hanning(2 * w + 1); k /= k.sum(); return x * np.minimum(sg.fftconvolve(g, k, 'same'), 1)
mix = limit(mix); os.makedirs(f'{OUT}/stems', exist_ok=True); sf.write(f'{OUT}/HINTERKAIFECK_OPENING_V1_MIX_15S.wav', mix[:, :CUT].T, SR, subtype='PCM_24')
for k in bus: sf.write(f'{OUT}/stems/{k}.wav', (bus[k] * db(G[k]) * gain)[:, :CUT].T, SR, subtype='PCM_24')
json.dump(cues, open(f'{HERE}/cues.json', 'w'), indent=1); m = mix[:, :CUT]
print('LUFS %.1f  peak %.2f dBFS  gain %.1f' % (M.integrated_loudness(m.T), 20 * np.log10(np.abs(sg.resample_poly(m, 4, 1, axis=1)).max()), 20 * np.log10(gain)))
rm = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('t     mix   voice steps foley air   score (dB rms per 0.5 s)')
for i in range(30): a, b = int(i * .5 * SR), int((i + 1) * .5 * SR); print('%4.1f ' % (i * .5), ' '.join('%5.0f' % rm(z[:, a:b]) for z in [m] + [bus[k] * db(G[k]) * gain for k in bus]))

if '--look' in sys.argv:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig, ax = plt.subplots(3, 1, figsize=(16, 10)); ax[0].plot(np.arange(CUT)[::20] / SR, m[0][::20], lw=.4); ax[0].set_xlim(0, 15); ax[0].grid()
    for a, z, tt in [(ax[1], m.mean(0), 'mix'), (ax[2], (bus['steps'] + bus['foley'])[:, :CUT].mean(0) * gain, 'steps + foley')]: f, t2, Sx = sg.spectrogram(z, SR, nperseg=2048, noverlap=1536); a.pcolormesh(t2, f, 10 * np.log10(Sx + 1e-12), vmin=-110, vmax=-40, cmap='magma'); a.set_yscale('log'); a.set_ylim(35, 12000); a.set_title(tt); a.set_xticks(range(16))
    plt.tight_layout(); plt.savefig(sys.argv[-1], dpi=70)
