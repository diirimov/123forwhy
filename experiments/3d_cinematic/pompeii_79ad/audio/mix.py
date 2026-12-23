"""POMPEII 79 AD, 15 s: original score (D, dark Phrygian -> bright Mixolydian -> D/E-flat), sound design, narration, master. python mix.py"""
import os, glob, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from kit import *
H = os.path.dirname(os.path.abspath(__file__)); W = f'{H}/voice'; T = 15.
M, S, A, N_ = Bus(), Bus(), Bus(), Bus()                                        # music, effects, ambience, narration
hall, stone, small = rev(3.4, .03, 4200, 1), rev(1.3, .012, 6000, 2, 200), rev(.6, .006, 7000, 3, 250)
# ------------------------------------------------------------------ instruments
harp = Inst('Chordophones/Composite Chordophones/Folk Harp', '_v3_'); con = Inst('Chordophones/Composite Chordophones/Concert Harp', '_f'); tranh = Inst('Chordophones/Zithers/Dan Tranh', '_mf_'); ten = Inst('Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder', 'SusVib'); bas = Inst('Aerophones/Edge-blown Aerophones/Baroque Bass Recorder', 'SusVib'); psal = Inst('Chordophones/Zithers/Psaltery, Bowed and Plucked', 'LongBow')
D_ = 'Membranophones/Struck Membranophones/'; frameL = [load(f) for f in find(D_ + 'Frame Drum', 'HDrumL_Hit_v')]; frameH = [load(f) for f in find(D_ + 'Frame Drum', 'HDrumL_Hand')]; frameS = [load(f) for f in find(D_ + 'Frame Drum', 'HDrumS_Hit')]; bd = [load(f) for f in find(D_ + 'Bass Drum 1', '_v5')]; tim = {i: [load(f) for f in find(D_ + 'Timpani 1', f'Timpani{i}_Hit_v4')] for i in (1, 2, 3)}; troll = load(find(D_ + 'Timpani 1', 'Timpani2_Roll_v5')[0]); toms = [load(f) for f in find(D_ + 'Tom 1', 'HitS_v4')]; dar = [load(f) for f in find(D_ + 'Darbuka', 'hit_vl2')]
cym = load(find('Idiophones/Struck Idiophones/Suspended Cymbal 1', 'cresc_2s')[0]); roll = load(find('Idiophones/Struck Idiophones/Suspended Cymbal 1', 'roll_ff2')[0]); gong = load(find('Idiophones/Struck Idiophones/Gong 1', '_f')[0]); fing = load(find('Idiophones/Struck Idiophones/Finger Cymbals', 'Fing')[0]); tamb = [load(f) for f in find('Idiophones/Struck Idiophones/Tambourine 1', 'Hit')]; ocean = load(find('Membranophones/Other Membranophones/Ocean Drum', 'Sus_1')[0]); glass = Inst('Idiophones/Friction Idiophones/Wine Glasses', 'Main'); bow = [load(f) for f in find('Idiophones/Struck Idiophones/Suspended Cymbal 1', 'bow')]
pick = lambda L: L[rng.integers(len(L))]
def strings(m, L, a=.5, r=.6, bright=1400, vib=1., trem=0.):
    """an ensemble of detuned bowed voices, softened; the orchestral bed"""
    k = n(L + r); t = np.arange(k) / SR; y = np.zeros((k, 2))
    for i in range(9):
        f = hz(m) * 2 ** (rng.normal(0, 7) / 1200); ph = np.cumsum(f * (1 + .0035 * vib * np.sin(2 * np.pi * rng.uniform(4.6, 5.8) * t + rng.uniform(0, 6)) * np.minimum(1, t * 1.5))) / SR + rng.random(); s = 2 * (ph % 1) - 1; y += np.outer(s, [1 - .5 * rng.random(), 1 - .5 * rng.random()])
    y = filt(filt(y, hi=bright, order=2), lo=hz(m) * .7, order=1); y += snoise(k, .3) * .02 * np.abs(y).max(); y *= adsr(k, a, r)[:, None] * (1 - trem * .5 * (1 + np.sin(2 * np.pi * 13.5 * t)))[:, None]; return y / (np.abs(y).max() + 1e-9)
def choir(m, L, a=.4, r=.8, v='a'):
    k = n(L + r); t = np.arange(k) / SR; y = np.zeros((k, 2)); F = dict(a=((720, 90), (1150, 110), (2600, 160)), o=((430, 80), (820, 90), (2500, 150)))[v]
    for i in range(12): f = hz(m) * 2 ** (rng.normal(0, 9) / 1200); ph = np.cumsum(f * (1 + .005 * np.sin(2 * np.pi * rng.uniform(4.8, 6.2) * t + rng.uniform(0, 6)))) / SR + rng.random(); y += np.outer(2 * (ph % 1) - 1, [rng.uniform(.4, 1), rng.uniform(.4, 1)])
    y = sum(filt(y, lo=f - b, hi=f + b, order=1) * g for (f, b), g in zip(F, (1, .6, .25))); return y * adsr(k, a, r)[:, None] / (np.abs(y).max() + 1e-9)
def brass(m, L, a=.03, r=.35, bright=1.):
    k = n(L + r); t = np.arange(k) / SR; e = adsr(k, a, r); y = np.zeros(k)
    for i in range(5): y += 2 * ((np.cumsum(np.full(k, hz(m) * 2 ** (rng.normal(0, 5) / 1200))) / SR + rng.random()) % 1) - 1
    lo, hi_ = filt(y, hi=420), filt(y, hi=2400 * bright); q = np.clip(e * (1 - .55 * t / (L + r)), 0, 1); return st(np.tanh((lo * (1 - q) + hi_ * q) * .5) * e)
# ------------------------------------------------------------------ 0.0-4.5  the end of the world
M.add(boom(92, 27, 3.2, .9), .24, .95); M.add(pick(bd), .25, 1.0); M.add(pick(tim[1]), .25, .8); M.add(gong[:n(4)] * env(len(gong[:n(4)]), (0, 1), (3.6, 0))[:, None], .25, .30); M.add(brass(26, 1.5), .26, .30); M.add(brass(38, 1.3), .26, .22); M.add(brass(39, 1.2), .28, .13)
M.add(strings(26, 2.3, .02, .3, 700), 0., .16); M.add(strings(38, 2.3, 1.2, .2, 1500, trem=.8), 0., .12); M.add(strings(62, 1.7, 1.4, .1, 3600, 2, .9), .8, .085, -.3); M.add(strings(63, 1.7, 1.4, .1, 3600, 2, .9), .8, .085, .3); M.add(choir(50, 1.9, 1.2, .2, 'o'), .6, .12)
M.add(glass.note(75)[:n(2.6)], .1, .12, .4); M.add(shift(pick(bow), .7)[:n(2.4)], .15, .22, -.4)
for i, t in enumerate(np.concatenate([[.62, .84], [1.12, 1.33], [1.58, 1.78], [2.0, 2.18], [2.34, 2.44]])): M.add(shift(pick(frameH), .72), t, (.55 if i % 2 == 0 else .36) * (1 + .4 * t / 2.5))   # heart
M.add(cym[-n(2.0):] if len(cym) > n(2) else cym, .62, .34)
hit = 2.56; M.add(boom(110, 25, 3., .9), hit, 1.1); M.add(pick(bd), hit, 1.2); M.add(pick(tim[1]), hit, 1.0); M.add(pick(tim[2]), hit + .01, .7); M.add(roll[:n(2.2)] * env(n(2.2), (0, 1), (2.2, .15))[:len(roll[:n(2.2)]), None], hit, .32)
bpm = 138; b = 60 / bpm; t0 = hit
for i in range(18):                                                             # the run: low drums in sixteenths with a limping accent
    t = t0 + i * b / 2; 
    if t > 4.40: break
    ac = (1.0, .35, .55, .8, .35, .9, .4, .6)[i % 8]; M.add(pick(toms) if i % 3 else shift(pick(frameL), .8), t, .62 * ac, .3 * (-1) ** i); ac > .7 and M.add(pick(bd), t, .75 * ac); i % 2 and M.add(pick(dar), t, .28, -.35); M.add(pick(dar), t + b / 4, .18, .35)
for m, t, L in ((38, hit, .84), (39, hit + .87, .42), (38, hit + 1.30, .60)): M.add(brass(m - 12, L), t, .40); M.add(brass(m, L), t, .34); M.add(brass(m + 7, L), t, .20); M.add(strings(m + 24, L, .03, .15, 3200, 1.5, .5), t, .18); M.add(choir(m + 24, L, .05, .2), t, .26); M.add(choir(m + 19, L, .05, .2), t, .20)
for i, m in enumerate((62, 63, 66, 67, 69, 70, 73, 74)): M.add(strings(m, .20, .02, .08, 4200, 1), hit + .43 + i * b / 2, .12, -.2)
M.add(troll[:n(1.0)] * env(n(1.0), (0, .2), (.9, 1.2), (1., 0))[:len(troll[:n(1.0)]), None], 3.5, .55)
# effects
bed = filt(snoise(n(4.5), 1.0), hi=180) * env(n(4.5), (0, .35), (.25, .5), (.32, 1), (1., .55), (2.5, .5), (2.6, 1.2), (3.4, .8), (4.5, 1.5))[:, None]; S.add(bed, 0, 1.5); mid = filt(snoise(n(4.5), .7), lo=160, hi=1500) * env(n(4.5), (0, .12), (.27, .15), (.33, .7), (.9, .22), (2.45, .20), (2.6, .9), (3.4, .5), (3.75, .5), (4.45, 2.0), (4.5, 2.0))[:, None]; S.add(mid, 0, .60)
S.add(noise(n(.5), .3) * np.exp(-np.arange(n(.5)) / n(.05)), .245, .8); S.add(boom(70, 24, 3, 1.0), .26, .8)
for i in range(70): t = rng.uniform(.4, 4.4); S.add(filt(clink(rng.uniform(700, 2400), .015), lo=400), t, rng.uniform(.02, .10) * (1.8 if t > 2.6 else 1), rng.uniform(-1, 1))     # pumice on tiles
cr = np.zeros(n(4.5)); [cr.__setitem__(slice(i, i + 40), rng.normal(0, 1, 40) * np.exp(-np.arange(40) / 9.) * rng.uniform(.1, 1)) for i in rng.integers(0, n(4.45), 700)]; S.add(filt(cr, lo=900, hi=7000), 0, .10)     # fire
ph = lambda t: 1.15 * t + .22 * t * t
tt = np.arange(n(2.6)) / SR; c = np.sin(2 * np.pi * ph(tt)); br = noise(len(tt), .2); inh = filt(br, lo=1400, hi=5200) * np.maximum(c, 0) ** 1.4; exh = filt(br, lo=380, hi=2300) * np.maximum(-c, 0) ** 1.2 * (1 + .5 * np.sin(2 * np.pi * 17 * tt)); S.add((inh * .55 + exh) * env(len(tt), (0, .5), (.3, 1), (2.4, 1.3), (2.6, 0)), 0, .34, .06)     # his breath
S.add(whoosh(1.0, .62), 2.30, .55); S.add(boom(95, 24, 2.6, .7), hit, .7); S.add(noise(n(.8), .4) * np.exp(-np.arange(n(.8)) / n(.09)), hit, .7)
for t, k in ((2.95, .5), (3.32, .42), (3.62, .5), (3.98, .45), (4.2, .5)): S.add(crash(rng.uniform(.8, 1.3)), t, k * .55, rng.uniform(-.8, .8))
for t in (2.72, 3.18, 3.62, 4.02): x = noise(n(.9), .5); L = np.arange(len(x)) / SR; S.add(filt(x * (np.exp(-L / .02) + .35 * np.exp(-L / .3) * (1 + .8 * np.sin(2 * np.pi * 31 * L))), lo=90), t + .05, .32, rng.uniform(-.5, .5))
for i in range(44): t = rng.uniform(2.6, 4.4); S.add(step(), t, rng.uniform(.10, .30), rng.uniform(-.9, .9))
for i in range(14): S.add(cloth(rng.uniform(.25, .5)), rng.uniform(2.5, 4.1), .16, rng.uniform(-.8, .8))
S.add(whoosh(1.05, .93, 60, 2600), 3.52, 1.9); S.add(filt(noise(n(1.0), 1.0), hi=130) * np.linspace(0, 1, n(1.0)) ** 2, 3.5, 2.2)
def vo(f): x, sr = sf.read(f); return resample_poly(x, 2, 1) / (np.abs(x).max() + 1e-9)
P = sorted(glob.glob(f'{W}/crowd/panic_*.wav')); X = Bus()
for i in range(46): t = rng.uniform(2.45, 4.25); v = vo(P[i % len(P)]); v = shift(st(v), rng.uniform(1.02, 1.34))[:, 0]; v = np.tanh(filt(v, lo=350, hi=4200) * 2.2); d = rng.random(); X.add(filt(v, hi=5000 - 3200 * d), t, (.30 - .20 * d), rng.uniform(-1, 1))
xw = wet(X.x[:n(5)], stone, .55); xw = xw[:n(4.5)]; S.add(xw, 0, .62)
# everything stops
for B in (M, S): B.x[n(4.5) - 240:n(4.5)] *= np.linspace(1, 0, 240)[:, None]; B.x[n(4.5):] = 0
# ------------------------------------------------------------------ 4.5-6.0  silence, falling upwards
A.add(filt(boom(60, 28, 1.2, .35), hi=140), 4.5, .55); t = np.arange(n(1.3)) / SR; A.add(np.sin(2 * np.pi * 3150 * t) * np.exp(-t / .45), 4.5, .020); A.add(ocean[n(.5):n(2.2)] * env(n(1.7), (0, 0), (.3, 1), (1.2, .8), (1.7, 0))[:len(ocean[n(.5):n(2.2)]), None], 4.55, .05)
M.add(con.note(38), 4.86, .50); M.add(con.note(50), 4.87, .30); M.add(pick(tim[1]) * .6, 4.85, .28); rc = cym[:n(1.6)][::-1]; hn = con.note(62)[:n(1.1)][::-1] * np.linspace(0, 1, n(1.1))[:len(con.note(62)[:n(1.1)]), None] ** 1.6; M.add(hn, 6.0 - len(hn) / SR, .36); M.add(glass.note(74)[:n(1.4)] * env(n(1.4), (0, 0), (1.2, 1), (1.4, .3))[:len(glass.note(74)[:n(1.4)]), None], 4.85, .10)
w2 = whoosh(.9, .92, 700, 7000); S.add(w2, 5.16, .13)
# ------------------------------------------------------------------ 6.0-10.5  morning: lyre, frame drum, pipe, strings
q = 60 / 104; g0 = 6.0
line = [(0, 74), (.5, 78), (1, 81), (1.5, 79), (2, 78), (2.5, 76), (3, 74), (3.5, 71), (4, 72), (4.5, 76), (5, 79), (5.5, 78), (6, 76), (6.5, 74), (7, 73), (7.5, 74)]
for b_, m in line: t = g0 + b_ * q; t < 10.45 and M.add(harp.note(m - 12, 1.8, 1, .6), t, .40 if b_ % 1 == 0 else .28, -.22); b_ % 2 == 0 and M.add(tranh.note(m, 1.2, 1, .5), t + .012, .13, .30)
for b_, ch in ((0, (38, 50, 57, 62)), (2, (43, 50, 55, 59)), (4, (36, 48, 55, 60)), (6, (45, 52, 57, 61))):
    for i, m in enumerate(ch): M.add(con.note(m, 2.2, 1, .8), g0 + b_ * q + i * .035, .30 - .04 * i, .1 * i - .1)
    [M.add(strings(m, 2 * q - .05, .25, .6, 1700, 1), g0 + b_ * q, .085, (-1) ** i * .4) for i, m in enumerate(ch[1:])]
for t_, m, L in ((2.0, 69, 1.0), (3.0, 71, .5), (3.5, 74, 1.6), (5.2, 72, .7), (5.9, 71, .6), (6.5, 69, 1.4)): M.add(ten.note(m, L * q, 1, .22), g0 + t_ * q, .19, .18)
for i in range(16):
    t = g0 + i * q / 2; a = (.9, .2, .35, .7, .2, .5, .3, .4)[i % 8]
    if t < 10.4: M.add(pick(frameL) if a > .6 else pick(frameS), t, .30 * a, .1); i % 4 == 2 and M.add(pick(tamb), t, .07, .4)
for t in (6.0, 6 + 4 * q, 6 + 7 * q): M.add(fing, t, .09, .35)
mk = snoise(n(5.4), .8); mk = filt(mk, lo=220, hi=1600); A.add(mk * env(n(5.4), (0, 0), (.4, 1), (4.7, 1), (5.3, 0))[:, None], 5.75, .045)
Cc = sorted(glob.glob(f'{W}/crowd/calm_*.wav')); X = Bus()
for i in range(30): t = rng.uniform(5.8, 10.9); v = vo(Cc[(i * 5) % len(Cc)]); v = shift(st(v), rng.uniform(.90, 1.12))[:, 0]; X.add(filt(v, lo=250, hi=rng.uniform(1500, 4200)), t, rng.uniform(.05, .15), rng.uniform(-1, 1))
A.add(wet(X.x[:n(13)], stone, .45)[:n(13)] * env(n(13), (0, 0), (5.7, 0), (6.1, 1), (10.4, 1), (11.3, .25), (12., .1), (13., 0))[:, None], 0, .50)
for i in range(30): t = rng.uniform(5.7, 10.6); A.add(filt(bird(), lo=1800), t, rng.uniform(.02, .07), rng.uniform(-1, 1))
for i, t in enumerate(np.arange(6.05, 8.32, .505)): S.add(step(), t, .20, .12); S.add(step(), t + .20 + .02 * (i % 2), .13, -.15)
Lf = sorted(glob.glob(f'{W}/crowd/laugh_*.wav'))
for i, (t, p) in enumerate(((6.7, .8), (7.15, .5), (9.12, -.2))): v = shift(st(vo(Lf[i])), 1.30 if i < 2 else 1.18)[:, 0]; A.add(wet(st(v), stone, .4), t, .13 if i < 2 else .16, p)
for t in np.arange(6.95, 7.9, .17): S.add(step(), t, .16, .5 + .3 * (t - 7))
for t, k in ((6.4, .06), (7.8, .05), (8.45, .05)): S.add(clink(rng.uniform(900, 1700), .05), t, k * 1.6, rng.uniform(-.6, .6))
S.add(filt(noise(n(.12), .3), lo=300, hi=2500) * np.hanning(n(.12)), 8.66, .22, -.1); S.add(step() * .6, 8.72, .16); S.add(cloth(.45), 8.95, .12, .1); [S.add(filt(noise(n(.10), .1), lo=1200, hi=6000) * np.hanning(n(.10)), 9.16 + i * .112, .07, -.2) for i in range(11)]
# ------------------------------------------------------------------ 10.5-15  something is wrong
M.add(con.note(74), 10.42, .22); M.add(strings(74, 3.6, .8, .8, 3000, .5), 10.4, .060, .3); M.add(glass.note(74)[:n(4)], 10.6, .09, -.3); M.add(glass.note(75)[:n(4)], 11.6, .10, .3); M.add(strings(26, 4.0, 1.6, .3, 420, .3), 10.9, .17); M.add(strings(27, 3.0, 1.6, .3, 500, .3), 11.9, .13); M.add(strings(38, 2.6, 1.3, .2, 900, .3, .5), 12.3, .085); M.add(strings(39, 2.2, 1.2, .2, 900, .3, .6), 12.7, .085); M.add(bas.note(50, 1.5, 1, .8), 13.42, .13); M.add(choir(50, 1.35, 1.0, .15, 'o'), 13.55, .16); M.add(choir(51, 1.15, .9, .15, 'o'), 13.75, .12); M.add(shift(pick(bow), .5)[:n(3)], 12.3, .15, .4)
for i, t in enumerate((13.30, 13.62, 14.06, 14.38)): M.add(shift(pick(frameH), .66), t, .42 if i % 2 == 0 else .28)
def rum(t): return np.interp(t, [10.7, 10.85, 11.0, 11.9, 12.6, 13.4, 14.35, 14.9, 15], [0, .22, .12, .55, .42, .60, 1.0, 1.0, .0])
tt = np.arange(n(4.4)) / SR; e = rum(tt + 10.6); r1 = filt(snoise(len(tt), 1.1), hi=75); r2 = filt(snoise(len(tt), .9), lo=70, hi=260) * (1 + .5 * np.sin(2 * np.pi * 7.3 * tt) * np.sin(2 * np.pi * 1.1 * tt))[:, None]; sub = np.sin(2 * np.pi * np.cumsum(31 + 5 * np.sin(2 * np.pi * .7 * tt)) / SR); S.add(r1 / np.abs(r1).max() * e[:, None], 10.6, .85); S.add(r2 / np.abs(r2).max() * e[:, None], 10.6, .50); S.add(np.tanh(sub * 2) * e, 10.6, .26)
amp = lambda t: np.interp(t, [10.72, 10.82, 10.95, 11.25, 11.8, 11.95, 12.1], [0, .35, .12, .3, 1, 1, 0]); t = 10.74
while t < 12.02: a = amp(t); S.add(clink(rng.uniform(1750, 1900), .035) * .9 + clink(rng.uniform(3300, 3500), .02) * .5, t, .30 * a * rng.uniform(.6, 1.1), .05); S.add(filt(step(), lo=300), t, .06 * a); t += rng.uniform(.026, .044) / (.5 + .7 * a)
for i in range(16): t = rng.uniform(11.1, 11.95); S.add(clink(rng.uniform(700, 1300), .04), t, .05 * amp(t), rng.uniform(-.7, .7))
for i in range(9): t = 11.94 + i * .052 * (1 + .05 * i); i < 5 and S.add(filt(clink(2600, .008), lo=900), t, .10, .25)                                            # claws on stone
tt = np.arange(n(.5)) / SR; wh = np.sin(2 * np.pi * np.cumsum(620 + 260 * np.sin(np.pi * tt / .5) - 90 * tt) / SR) * np.sin(np.pi * tt / .5) ** .7 * (1 + .3 * np.sin(2 * np.pi * 27 * tt)); S.add(wet(st(wh + .4 * np.sin(2 * np.pi * np.cumsum(1240 + 520 * np.sin(np.pi * tt / .5)) / SR) * np.sin(np.pi * tt / .5)), small, .3), 12.42, .085, .2)     # the dog whimpers
for i in range(30): t = 12.36 + rng.gamma(2., .085); S.add(flap(rng.uniform(.6, 1.0), rng.uniform(9, 13)), t, rng.uniform(.10, .26), rng.uniform(-.8, .8))
for i in range(12): S.add(filt(clink(rng.uniform(500, 1500), .02), lo=300), rng.uniform(13.5, 14.8), rng.uniform(.03, .08), rng.uniform(-.9, .9))         # grit from the roofs
S.add(cloth(.5), 13.62, .10); S.add(boom(52, 24, 1.0, .5), 14.30, .55); A.add(filt(snoise(n(2.5), .6), lo=200, hi=900) * env(n(2.5), (0, 0), (.8, 1), (2.2, .8), (2.5, 0))[:, None], 12.5, .035)
# ------------------------------------------------------------------ narration
def line_(f, t, g=1.):
    x, sr = sf.read(f'{W}/{f}.wav'); x = resample_poly(x, 2, 1); x = filt(x, lo=75); x = x + filt(x, lo=2600, hi=7000, order=1) * .35 + filt(x, lo=110, hi=240, order=1) * .22; e = np.sqrt(np.maximum(1e-9, sosfiltfilt(butter(2, 12, 'low', fs=SR, output='sos'), x ** 2))); x = x * np.minimum(1, (.09 / np.maximum(e, 1e-4)) ** .45); x = x / np.abs(x).max(); N_.add(x, t, g); return t, t + len(x) / SR
spans = [line_('l1a', .16), line_('l1b', 1.50, 1.05), line_('l2', 6.95, .95)]; N_.x = N_.x + .055 * wet(N_.x[:n(15)], small, 1.)[:len(N_.x)] if len(wet(N_.x[:n(15)], small, 1.)) >= len(N_.x) else N_.x
# ------------------------------------------------------------------ mix
L = n(T); hallM = wet(M.x[:L], hall, .30); cut = np.ones(L); hallM = hallM[:L]; k0, k1 = n(4.5), n(4.84); hallM[k0:k1] *= np.linspace(.35, .12, k1 - k0)[:, None]                # the tail of the blast is choked too
Sx = S.x[:L].copy(); tail = wet(S.x[n(10.5):L], stone, .22); Sx[n(10.5):] = tail[:L - n(10.5)]; t = np.arange(L) / SR; duck = np.ones(L)
for a, b_ in spans: duck *= 1 - np.interp(t, [a - .12, a + .02, b_ - .05, b_ + .30], [0, 1, 1, 0]) * (.66 if a < 5 else .62)
mus, fx, amb, voc = hallM * duck[:, None] * .62, Sx * (duck ** 1.15)[:, None] * .50, A.x[:L] * (duck ** .8)[:, None] * 1.1, N_.x[:L]
met = pyln.Meter(SR); act = np.concatenate([voc[n(a):n(b_)] for a, b_ in spans]); voc = voc * db(-12.6 - met.integrated_loudness(act)); X = mus + fx + amb + voc
X = filt(X, lo=24); 
def limit(x, c=.84):
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    p = np.abs(resample_poly(x, 4, 1, axis=0)).reshape(-1, 4, 2).max((1, 2)); g = np.minimum(1, c / np.maximum(p, 1e-6)); w = n(.004); g = -maximum_filter1d(-g, 2 * w + 1); g = uniform_filter1d(g, w); return x * g[:, None]
def comp(x, th=.34, r=1.8):
    e = np.sqrt(sosfiltfilt(butter(1, 9, 'low', fs=SR, output='sos'), (x ** 2).mean(1)).clip(1e-9)); return x * np.where(e > th, (th / e) ** (1 - 1 / r), 1.)[:, None]
Y = comp(X)
for _ in range(4): Y = limit(Y * db(np.clip(-14.0 - met.integrated_loudness(Y), -6, 9)))
Y[:n(.004)] *= np.linspace(0, 1, n(.004))[:, None]; Y[-n(.05):] *= np.linspace(1, 0, n(.05))[:, None] ** 1.5
sf.write(f'{H}/POMPEII_MIX.wav', Y, SR, subtype='PCM_24')
for nm, a in (('music', mus), ('sfx', fx), ('ambience', amb), ('narration', voc)): sf.write(f'{H}/stem_{nm}.wav', np.clip(a, -1, 1), SR, subtype='PCM_16')
pk = 20 * np.log10(np.abs(resample_poly(Y, 4, 1, axis=0)).max()); print('LUFS %.1f  true peak %.1f dBTP' % (met.integrated_loudness(Y), pk), [tuple(round(float(q), 2) for q in s) for s in spans])
for a in range(0, 15): seg = lambda x: 20 * np.log10(np.sqrt((x[n(a):n(a + 1)] ** 2).mean()) + 1e-6); print(a, *['%s %.0f' % (nm, seg(x)) for nm, x in (('mix', Y), ('mus', mus), ('sfx', fx), ('amb', amb), ('voc', voc))])

bp = lambda x: filt(x.mean(1), lo=350, hi=4000); bed = bp(mus + fx + amb); vv = bp(voc)
for a, b_ in spans: print('voice over bed, 350-4000 Hz: %.1f dB' % (20 * np.log10(np.sqrt((vv[n(a):n(b_)] ** 2).mean()) / np.sqrt((bed[n(a):n(b_)] ** 2).mean()))))
