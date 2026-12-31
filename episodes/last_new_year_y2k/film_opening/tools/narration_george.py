"""python3 narration_george.py : the opening line in the channel's ORIGINAL narrator, mixed over the approved V2 instrumental.

Recovered configuration (see ../audio/NARRATOR_CONFIG.md): Kokoro v1.0 ONNX, voice bm_george, en-gb, the KURU V3 film chain
(kuru/film_v3/tools/mix_film.py): HP 90; EQ 230 +1.5 q1, 3200 +3 q.9, 7500 -2 q1; comp -22 dB 3:1 4/80 ms; voice limiter.
One take, never time-stretched. Writes ../audio/: narration_raw_24k.wav, narration.wav, narration.json, FILM_MIX.wav"""
import json, os, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(H, '../audio')
MUSIC = os.path.join(H, '../../music/music_only/Y2K_V2_DANCE_BEFORE_THE_END_MUSIC_ONLY.wav')
TEXT = "In 1999, some people thought this would be their last New Year."
SPOKEN = "In nineteen ninety-nine, some people thought this would be their last New Year."
SR = 48000; T0 = .06; DROP = 3.5556; RMS = float(os.environ.get('RMS', -13)); DUCK = float(os.environ.get('DUCK', 0))
db = lambda x: 10 ** (x / 20)
def peq(x, f, g, q):
    a = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
    b = np.array([1 + al * a, -2 * np.cos(w), 1 - al * a]); d = np.array([1 + al / a, -2 * np.cos(w), 1 - al / a])
    return signal.lfilter(b / d[0], d / d[0], x)
def comp(x, thr, ratio, att, rel):
    ka, kr = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); e = 0.; out = np.empty(len(x))
    for i, s in enumerate(np.abs(x)):
        k = ka if s > e else kr; e = k * e + (1 - k) * s; out[i] = e
    return x * db(np.minimum(0, (thr - 20 * np.log10(np.maximum(out, 1e-9))) * (1 - 1 / ratio)))
def ends(a, sr):
    w = int(.005 * sr); r = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)])
    on = np.where(r > .02 * r.max())[0]; return a[max(0, on[0] * w - int(.006 * sr)):(on[-1] + 1) * w + int(.02 * sr)]
def limiter(x, ceil):
    c = db(ceil); g = np.minimum(1, c / np.maximum(np.abs(x), 1e-9)); n = int(.004 * SR)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    return x * uniform_filter1d(minimum_filter1d(g, 2 * n + 1), n)
def tighten(a, sr, keep=.12):
    """the recent episodes' pause rule: a silence longer than keep is cut to keep; words are never touched"""
    w = int(.005 * sr); r = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)]); q = r < .025 * r.max()
    x = int(.008 * sr); f = np.linspace(0, 1, x); out = []; last = i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j]: j += 1
        if (j - i) * w / sr > keep + .01 and i > 4 and j < len(q) - 2:
            c = (i + j) * w // 2; h = int(((j - i) * w / sr - keep) * sr / 2); s = a[last:c - h + x].copy(); s[-x:] *= 1 - f; out.append(s); last = c + h
        i = j + 1
    out.append(a[last:].copy()); y = out[0]
    for s in out[1:]: s[:x] *= f; y[-x:] += s[:x]; y = np.concatenate([y, s[x:]])
    return y
raw = O + '/narration_raw_24k.wav'
if '--tts' in sys.argv:
    from kokoro_onnx import Kokoro
    M = os.path.expanduser('~/.cache/kokoro'); k = Kokoro(M + '/kokoro-v1.0.onnx', M + '/voices-v1.0.bin')
    best = None
    for sp in np.arange(1.28, 1.36, .01):
        a, sr = k.create(SPOKEN, voice='bm_george', speed=float(sp), lang='en-gb'); a = ends(np.asarray(a, float), sr); L0 = len(a) / sr; L = len(tighten(a, sr)) / sr
        print('%.2f raw %.3f tight %.3f' % (sp, L0, L))
        if T0 + L <= DROP - .01 and best is None: best = (round(float(sp), 2), a, sr); break
    sf.write(raw, best[1], best[2], subtype='PCM_24'); json.dump(dict(speed=best[0]), open(O + '/narration.json', 'w'))
sp = json.load(open(O + '/narration.json'))['speed']
v, sr = sf.read(raw); v = tighten(v, sr); v = signal.resample_poly(v, 2, 1)
v = signal.sosfilt(signal.butter(2, 90, 'hp', fs=SR, output='sos'), v)
v = peq(v, 230, 1.5, 1.); v = peq(v, 3200, 3., .9); v = peq(v, 7500, -2., 1.); v = comp(v, -22, 3., .004, .08)
v = v / np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) * db(RMS); v = limiter(v, -9.)
n = int(.004 * SR); v[:n] *= np.linspace(0, 1, n); v[-3 * n:] *= np.linspace(1, 0, 3 * n)
sf.write(O + '/narration.wav', v, SR, subtype='PCM_24')
m, _ = sf.read(MUSIC, always_2d=True); out = m.copy(); i = int(T0 * SR); end = T0 + len(v) / SR
if DUCK:
    t = np.arange(len(m)) / SR; g = np.interp(t, [0, .12, end - .12, end], [0, 1, 1, 0]); out *= db(-DUCK * g)[:, None]
out[i:i + len(v)] += v[:, None]
k = i + len(v); assert np.array_equal(out[k:], m[k:]) and end < DROP
tp = 20 * np.log10(np.abs(signal.resample_poly(out, 4, 1, axis=0)).max()); assert tp < -1
sf.write(O + '/FILM_MIX.wav', out, SR, subtype='PCM_24')
b = pyln.Meter(SR); seg = slice(0, int(DROP * SR))
r = dict(text=TEXT, spoken=SPOKEN, provider='Kokoro TTS v1.0 (thewh1teagle/kokoro-onnx model-files-v1.0)', voice='bm_george', lang='en-gb', speed=sp,
  start=T0, end=round(end, 3), drop=DROP, extra_music_duck_db=DUCK, voice_rms_db=RMS, true_peak_dbtp=round(tp, 2), music_identical_from_s=round(k / SR, 3),
  lufs=dict(voice=round(b.integrated_loudness(v), 1), music_under_voice=round(b.integrated_loudness(m[seg]), 1), opening=round(b.integrated_loudness(out[seg]), 1), drop=round(b.integrated_loudness(out[seg.stop:]), 1)))
json.dump(r, open(O + '/narration.json', 'w'), indent=1); print(json.dumps(r, indent=1))
