"""V2 audio: soundtrack (unchanged content/timing/pitch) + original narration sped to 1.23x (pitch preserved,
rubberband) placed so the word "DEATH" lands on the drop + restrained synthesized foley."""
import numpy as np, soundfile as sf, subprocess, os, json
import pyloudnorm as pyln
from scipy.signal import resample_poly, fftconvolve
import sys
sys.path.insert(0, os.path.dirname(__file__))
from core import bar_t, ROOT
import sfx_synth as S

SR = 48000
R = 1.23
mus, sr = sf.read(os.path.join(ROOT, 'assets/audio/DANSE_MACABRE_FINAL.wav'))
N = len(mus)
fast = os.path.join(ROOT, 'build/narr_fast.wav')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', os.path.join(ROOT, 'assets/audio/narration_opening.mp3'),
                '-af', 'aresample=48000,rubberband=tempo=%.3f:pitch=1:transients=smooth:formant=preserved:'
                       'pitchq=quality:window=standard' % R, '-ac', '1', '-c:a', 'pcm_f32le', fast], check=True)
nf, _ = sf.read(fast)
# phrase cuts (in the sped-up file) are in silences: [0,1.0) [1.0,3.05) [3.05,end)
cuts = [(0.0, 1.0), (1.0, 3.05), (3.05, len(nf) / SR)]
death_in_fast = 4.86 / R          # onset of the word "Death" (original 4.86 s)
drop = bar_t(3)
shift3 = drop - death_in_fast     # p3 offset so that DEATH hits the drop
shift2 = -0.20
offs = [0.0, shift2, shift3]
narr = np.zeros(N)
for (a, b), o in zip(cuts, offs):
    seg = nf[int(a * SR):int(b * SR)].copy()
    fl = int(0.005 * SR)
    seg[:fl] *= np.linspace(0, 1, fl)
    seg[-fl:] *= np.linspace(1, 0, fl)
    i = int(round((a + o) * SR))
    narr[i:i + len(seg)] += seg
# word timings (original-file word onsets / R + phrase offset)
orig = [[('IN', 0.09), ('MEDIEVAL', 0.20), ('EUROPE,', 0.62)],
        [('EVERYONE', 1.37), ('HAD', 1.95), ('ONE', 2.15)], [('FINAL', 2.50), ('DANCE...', 3.00)]]
phr_of = [0, 1, 1]
lines = []
cols = {'MEDIEVAL': '#e8c063', 'EUROPE,': '#e8c063', 'FINAL': '#e8504a', 'DANCE...': '#e8504a'}
for li, line in enumerate(orig):
    lines.append([dict(word=w, t=round(t0 / R + offs[phr_of[li]], 3), col=cols.get(w)) for w, t0 in line])
title = [dict(word=w, t=round(t0 / R + shift3, 3)) for w, t0 in (('The', 3.96), ('Dance', 4.15), ('of', 4.61), ('Death', 4.86))]
json.dump(dict(rate=R, lines=lines, title=title, narration_end=round((len(nf) / SR) + shift3, 3)),
          open(os.path.join(ROOT, 'data/narration_words.json'), 'w'), indent=1)
print('narration words', lines, title)
# ---- ducking: music lowered only under the voice; full power returns on the drop
t = np.arange(N) / SR
pts = [(0.0, -13.0), (drop - 0.02, -13.0), (drop, -4.0), (drop + 0.45, -2.5), (drop + 0.9, 0.0), (60.0, 0.0)]
g = 10 ** (np.interp(t, [p[0] for p in pts], [p[1] for p in pts]) / 20)
out = mus * g[:, None]
out += np.stack([narr, narr], 1) * 10 ** (-1.0 / 20)
# ---- foley (restrained)
fx = np.zeros((N + SR * 3, 2))


def put(sig, at, gain_db, pan=0.0):
    sig = np.asarray(sig, float)
    if sig.ndim == 1:
        a = (pan + 1) * np.pi / 4
        sig = np.stack([sig * np.cos(a), sig * np.sin(a)], 1) * np.sqrt(2)
    i = int(at * SR)
    fx[i:i + len(sig)] += sig * 10 ** (gain_db / 20)


rng = np.random.default_rng(3)
# mirror crack + glass tinkle on the drop
glass = np.zeros(int(1.2 * SR))
for k in range(26):
    h = S.modal_hit(rng.uniform(2500, 9000, 5), rng.uniform(0.3, 1, 5), rng.uniform(0.03, 0.25, 5), 0.6, 0.0006, k,
                    14000)
    i = int(rng.exponential(0.12) * SR)
    glass[i:i + len(h)] += h[:len(glass) - i] * rng.uniform(0.2, 1)
glass = S.hp(glass, 1500)
put(glass / np.abs(glass).max(), drop, -15, 0.1)
# halberds clatter
for k, at in enumerate((bar_t(11, 8), bar_t(11, 9))):
    h = S.chain_hit(1.0, 50 + k, 0.18)
    put(np.stack([h[:, 0], h[:, 1]], 1) if h.ndim > 1 else h / np.abs(h).max(), at, -20, 0.3)
# crown: rings on the stone, bounces
for k, at in enumerate((bar_t(12, 4), bar_t(12, 4) + 0.13, bar_t(12, 4) + 0.24)):
    b = S.bell(100, 1.0, 20 + k, 0.8)
    put(b / np.abs(b).max(), at, -19 - 4 * k, 0.15)
# sword draw (shing) on the drop of bar 13, clang at the disarm, thunk when it lands
n = int(0.5 * SR)
sh = S.svf(rng.standard_normal(n), np.linspace(2500, 9000, n), 6.0, 1) * np.exp(-np.arange(n) / (0.18 * SR))
sh += S.modal_hit([3200, 4700, 6900], [1, .6, .4], [.25, .15, .1], 0.5, 0.001, 7) * 0.5
put(sh / np.abs(sh).max(), bar_t(13), -17, -0.2)
cl = S.modal_hit([1800, 2950, 4400, 6100], [1, .8, .6, .3], [.35, .25, .15, .1], 0.8, 0.0008, 9)
put(cl / np.abs(cl).max(), bar_t(14, 7), -16, 0.2)
th = S.coffin_knock(1.0, 4)
put(th / np.abs(th).max(), bar_t(14, 10), -16, 0.3)
# gold -> dust: whoosh + crumble
n = int(1.4 * SR)
wh = S.svf(rng.standard_normal(n), np.geomspace(5000, 300, n), 2.0, 1) * np.sin(np.linspace(0, np.pi, n)) ** 2
cr = S.bone_rattle(0.6, 1.0, 77, 120)
put(wh / np.abs(wh).max(), bar_t(17) - 0.05, -19, 0.0)
put(cr / np.abs(cr).max(), bar_t(17), -22, 0.1)
# the priest's great bell (low toll)
bl = S.bell(45, 1.0, 31, 5.0, dark=0.7)
put(bl / np.abs(bl).max(), bar_t(19), -17, -0.3)
# transformation puffs
for k in range(7):
    n = int(0.35 * SR)
    pf = S.bp(rng.standard_normal(n), 400, 3000) * np.exp(-np.arange(n) / (0.08 * SR))
    put(pf / np.abs(pf).max(), bar_t(29) + k * 60 / 136 / 2, -24, -0.6 + 0.2 * k)
# light room reverb on foley
ir = S.make_ir(1.2, 1.6, 0.01, 0.8, True, 4, 1.0)
wet = S.convolve_st(fx, ir)
fx = fx + 0.25 * wet
out = out + fx[:N]
pk = 20 * np.log10(np.max(np.abs(resample_poly(out, 4, 1, axis=0))))
print('true peak %.2f dBTP' % pk)
if pk > -1.0:
    # bring only the added layers down so the soundtrack itself is untouched
    extra = out - mus * g[:, None]
    for gg in np.arange(0, -12, -0.5):
        o2 = mus * g[:, None] + extra * 10 ** (gg / 20)
        if 20 * np.log10(np.max(np.abs(resample_poly(o2, 4, 1, axis=0)))) <= -1.0:
            out = o2
            print('added layers reduced by %.1f dB' % -gg)
            break
sf.write(os.path.join(ROOT, 'build/final_audio_v2.wav'), out, SR, subtype='PCM_24')
m = pyln.Meter(SR)
print('integrated LUFS %.2f' % m.integrated_loudness(out))
mask = t > drop + 1.0
print('music bed after drop+1s identical except foley:',
      np.max(np.abs((out - fx[:N])[mask] - mus[mask])) < 1e-9)
