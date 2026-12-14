"""Film audio = the approved soundtrack, untouched, + the opening narration laid on top.

    python3 tools/mix_audio.py

The soundtrack samples are not re-timed, re-pitched, ducked or replaced: the narration is simply added.
Only if the sum would exceed -1 dBTP inside the narration window is a short, transparent gain dip applied there.
Writes audio/FILM_MIX.wav (48 kHz / 24-bit) and data/narration.json (word timings for subtitles).
"""
import json, os
import numpy as np, soundfile as sf
from scipy import signal
import pyloudnorm as pyln

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
music, sr = sf.read(os.path.join(HERE, "audio/THE_ENGLISH_SWEAT_FINAL.wav"))
assert sr == SR
vo, vsr = sf.read(os.path.join(HERE, "audio/narration_raw.wav"))
if vo.ndim == 2:
    vo = vo.mean(1)
vo = signal.resample_poly(vo, SR, vsr)
i0 = int(np.argmax(np.abs(vo) > 0.01))
vo = vo[max(0, i0 - int(0.01 * SR)):]
OFFSET = 0.15          # 'death' (2.96 s into the take) lands on the 3.11 s rattle / skull flash
sos = signal.butter(2, 90, "high", fs=SR, output="sos")
vo = signal.sosfilt(sos, vo)
# gentle presence lift + leveling
b, a = signal.iirpeak(3200 / (SR / 2), 1.2)
vo = vo + 0.25 * signal.lfilter(b, a, vo)
meter = pyln.Meter(SR)
v_l = meter.integrated_loudness(np.stack([vo, vo], 1))
vo *= 10 ** ((-13.0 - v_l) / 20)            # voice ~3 LU above the hook section of the music
import pedalboard as pb                      # level the voice itself (the music is never touched)
vo = pb.Pedalboard([pb.Compressor(threshold_db=-20, ratio=3.5, attack_ms=3, release_ms=80),
                    pb.Limiter(threshold_db=-5.5, release_ms=60)])(vo.astype(np.float32)[None, :], SR)[0].astype(np.float64)
vo *= 10 ** ((-13.0 - meter.integrated_loudness(np.stack([vo, vo], 1))) / 20)
n = len(music)
track = np.zeros(n)
k = int(OFFSET * SR)
track[k:k + len(vo)] = vo[:n - k]
mix = music + track[:, None] * np.array([1.0, 1.0])
# true-peak safety (only matters inside the narration window)
up = signal.resample_poly(mix, 4, 1, axis=0)
tp = 20 * np.log10(np.abs(up).max())
print(f"narration {len(vo) / SR:.2f} s at {OFFSET:.2f} s; mix true peak {tp:.2f} dBTP")
if tp > -1.05:
    pk = np.abs(up).max(1).reshape(-1, 4).max(1)[:n]
    g = np.minimum(1, 10 ** (-1.1 / 20) / np.maximum(pk, 1e-9))
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = uniform_filter1d(minimum_filter1d(g, 960), 960)
    mix *= np.minimum(1, g)[:, None]
sf.write(os.path.join(HERE, "audio/FILM_MIX.wav"), mix, SR, subtype="PCM_24")
lu = meter.integrated_loudness(mix)
print(f"film mix {lu:.2f} LUFS integrated")
# word timings (measured from the take's energy segmentation; see README)
words = [("In", 0.03), ("1528,", 0.22), ("sweating", 1.28), ("could", 1.70), ("mean", 1.86), ("you", 2.03),
         ("were", 2.13), ("hours", 2.25), ("away", 2.48), ("from", 2.70), ("death.", 2.96)]
json.dump(dict(offset=OFFSET, end=OFFSET + len(vo) / SR,
               words=[dict(w=w, t=round(OFFSET + t, 3)) for w, t in words]), open(os.path.join(HERE, "data/narration.json"), "w"), indent=1)
