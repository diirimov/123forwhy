#!/usr/bin/env python3
"""
Opening narration: Kokoro TTS line + subtitle split at the voice's pauses + music ducked under the line only.

usage: narration.py "In 1632, an entire convent of nuns claimed to be possessed by demons." \
         --music SOUNDTRACK.wav --out DIR [--voice bm_george] [--speed 1.2] [--start 0.12] [--duck 5] [--models DIR]

writes DIR/narration.wav (voice alone, 48 kHz), DIR/mix_with_narration.wav (music + voice, true peak <= -1.2 dBTP),
       DIR/narration_captions.json  [{t0, t1, lines:[..,..]}]  (2-line captions split at measured pauses)
Kokoro is fetched from GitHub releases (Hugging Face is blocked in the cloud container). Voices that worked:
bm_george (British, documentary), am_onyx, bm_fable, bm_lewis.
requires: pip install kokoro-onnx soundfile scipy pyloudnorm pedalboard
"""
import argparse, json, os, subprocess, numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d

ap = argparse.ArgumentParser()
ap.add_argument('text'); ap.add_argument('--music', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--voice', default='bm_george'); ap.add_argument('--speed', type=float, default=1.2)
ap.add_argument('--start', type=float, default=0.12); ap.add_argument('--duck', type=float, default=5.0)
ap.add_argument('--models', default=os.path.expanduser('~/.cache/kokoro'))
A = ap.parse_args(); os.makedirs(A.out, exist_ok=True); os.makedirs(A.models, exist_ok=True)
REL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
for fn, size in (('kokoro-v1.0.onnx', 325532387), ('voices-v1.0.bin', 28214398)):
    p = os.path.join(A.models, fn)
    for _ in range(5):
        if os.path.exists(p) and os.path.getsize(p) >= size: break
        subprocess.run(['curl', '-sL', '-C', '-', '-o', p, REL + fn])
from kokoro_onnx import Kokoro
k = Kokoro(os.path.join(A.models, 'kokoro-v1.0.onnx'), os.path.join(A.models, 'voices-v1.0.bin'))
import re
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def n2w(n):
    n = int(n)
    if n < 20: return ONES[n]
    return TENS[n // 10] + ('' if n % 10 == 0 else '-' + ONES[n % 10])
def say(w):   # years as words (the TTS and the caption timing both use the spoken length): 1632 -> "sixteen thirty-two"
    return re.sub(r'\b1(\d)(\d\d)\b', lambda m: {'0': 'ten', '1': 'eleven', '2': 'twelve', '3': 'thirteen', '4': 'fourteen', '5': 'fifteen', '6': 'sixteen', '7': 'seventeen', '8': 'eighteen', '9': 'nineteen'}[m.group(1)] + ' ' + (('oh ' + ONES[int(m.group(2))]) if m.group(2)[0] == '0' and m.group(2) != '00' else 'hundred' if m.group(2) == '00' else n2w(m.group(2))), w)
spoken = ' '.join(say(w) for w in A.text.split())
a, sr = k.create(spoken, voice=A.voice, speed=A.speed, lang='en-gb' if A.voice.startswith('b') else 'en-us')
nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 200): nz[-1] + 2400]
v = signal.resample_poly(a, 2, 1).astype(np.float64)   # 24k -> 48k
from pedalboard import Pedalboard, HighpassFilter, LowShelfFilter, PeakFilter, Compressor, Limiter
v = Pedalboard([HighpassFilter(80), LowShelfFilter(160, 1.5), PeakFilter(3000, 2.5, 1.0), Compressor(-24, 4, 3, 60), Limiter(-4, 80)])(v.astype(np.float32)[None, :], 48000)[0].astype(np.float64)
import pyloudnorm as pyln
M = pyln.Meter(48000); v *= 10 ** ((-12.0 - M.integrated_loudness(v)) / 20)
sf.write(os.path.join(A.out, 'narration.wav'), v, 48000, subtype='PCM_24')
# pauses -> caption split (words distributed by character count between pauses)
w = int(0.02 * 48000); e = np.array([np.sqrt(np.mean(v[i:i + w] ** 2)) for i in range(0, len(v) - w, w)]); q = e < e.max() * 0.05
gaps, i = [], 0
while i < len(q):
    if q[i]:
        j = i
        while j < len(q) and q[j]: j += 1
        if (j - i) * 0.02 >= 0.06 and i > 0 and j < len(q): gaps.append((A.start + i * 0.02, A.start + j * 0.02))
        i = j
    else: i += 1
end = A.start + len(v) / 48000
words = A.text.split(); wlen = [len(say(x)) + 1 for x in words]; total = sum(wlen)
def words_until(tcut):   # word boundary whose spoken-length share is closest to the time share
    frac = (tcut - A.start) / (end - A.start); cum = np.cumsum(wlen) / total
    return int(np.argmin(np.abs(cum - frac))) + 1
# choose the pause closest to the middle as the split between two captions; each caption = up to 2 lines
mid = A.start + (end - A.start) / 2
cut = min(gaps, key=lambda g: abs(g[0] - mid)) if gaps else (mid, mid)
n1 = words_until(cut[0]) if gaps else len(words) // 2
def two_lines(ws):
    s = ' '.join(ws); best = (1e9, [s])
    for i in range(1, len(ws)):
        a1, b1 = ' '.join(ws[:i]), ' '.join(ws[i:]); best = min(best, (abs(len(a1) - len(b1)), [a1, b1]))
    return best[1] if len(s) > 22 else [s]
caps = [{'t0': round(A.start, 2), 't1': round(cut[0], 2), 'lines': two_lines(words[:n1])}, {'t0': round(cut[1] - 0.04, 2), 't1': round(end + 0.15, 2), 'lines': two_lines(words[n1:])}]
json.dump(caps, open(os.path.join(A.out, 'narration_captions.json'), 'w'), indent=1)
# duck the music under the line only, then limit
m, msr = sf.read(A.music, always_2d=True); assert msr == 48000, 'resample the soundtrack to 48 kHz first'
voice = np.zeros(len(m)); st = int(A.start * 48000); voice[st:st + len(v)] = v[:len(m) - st]
act = np.convolve((np.abs(voice) > 0.002).astype(float), np.ones(14400) / 14400, mode='same')
mix = m * (1 - (1 - 10 ** (-A.duck / 20)) * np.clip(act * 2.5, 0, 1))[:, None] + voice[:, None]
for _ in range(3):
    up = signal.resample_poly(mix, 4, 1, axis=0); pk = np.abs(up).max(1).reshape(-1, 4).max(1)[:len(mix)]
    need = np.minimum(1, 0.87 / np.maximum(pk, 1e-9)); g = minimum_filter1d(need, 241); g = uniform_filter1d(g, 241); g = np.minimum(g, minimum_filter1d(need, 121)); mix *= g[:, None]
sf.write(os.path.join(A.out, 'mix_with_narration.wav'), mix, 48000, subtype='PCM_24')
print(f'voice {A.start:.2f}-{end:.2f} s, pauses {[(round(a, 2), round(b, 2)) for a, b in gaps]}')
print('captions:', json.dumps(caps, ensure_ascii=False)); print('mix LUFS %.2f' % M.integrated_loudness(mix))
