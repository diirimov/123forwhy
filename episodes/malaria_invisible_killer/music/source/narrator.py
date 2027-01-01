"""python3 narrator.py [--new] : the opening line in the channel's ORIGINAL narrator (Kokoro bm_george, en-gb)
with the KURU V3 film chain (HP 90; +1.5 dB @230, +3 @3200, -2 @7500; 3:1 comp at -22 dB; voice limiter).
One take, never time-stretched; pauses longer than 0.12 s are shortened (the recent episodes' rule).
--new needs the Kokoro model in ~/.cache/kokoro; without it the kept raw take is processed."""
import os, sys, json, numpy as np, soundfile as sf
from scipy import signal
import engine as E

H = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(H, "../narration")
TEXT = "In 1880, a doctor discovered something alive inside a soldier's blood."
SPOKEN = "In eighteen eighty, a doctor discovered something alive inside a soldier's blood."
SPEED = 1.34

def tighten(a, sr, keep=0.12):
    w = int(.005 * sr); rms = lambda a: np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)])
    r = rms(a); on = np.where(r > .02 * r.max())[0]; a = a[max(0, on[0] * w - int(.006 * sr)):(on[-1] + 1) * w + int(.02 * sr)]
    r = rms(a); q = r < .025 * r.max(); x = int(.008 * sr); f = np.linspace(0, 1, x); out = []; last = i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j]: j += 1
        if (j - i) * w / sr > keep + .01 and i > 4 and j < len(q) - 2:
            c = (i + j) * w // 2; h = int(((j - i) * w / sr - keep) * sr / 2); s = a[last:c - h + x].copy(); s[-x:] *= 1 - f; out.append(s); last = c + h
        i = j + 1
    out.append(a[last:].copy()); y = out[0]
    for s in out[1:]: s[:x] *= f; y[-x:] += s[:x]; y = np.concatenate([y, s[x:]])
    return y

def build():
    raw = O + "/narration_raw_24k.wav"
    if "--new" in sys.argv:
        from kokoro_onnx import Kokoro
        M = os.path.expanduser("~/.cache/kokoro"); k = Kokoro(M + "/kokoro-v1.0.onnx", M + "/voices-v1.0.bin")
        a, sr = k.create(SPOKEN, voice="bm_george", speed=SPEED, lang="en-gb"); sf.write(raw, np.asarray(a, float), sr, subtype="PCM_24")
    a, sr = sf.read(raw); v = signal.resample_poly(tighten(a, sr), 2, 1)
    v = E.hp(v, 90); v = E.peq(v, 230, 1.5, 1.0); v = E.peq(v, 3200, 3.0, 0.9); v = E.peq(v, 7500, -2.0, 1.0)
    v = E.compress(v, -22, 3.0, 0.004, 0.08)
    v = v / np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) * E.db(-13)
    # voice-only peak limiter, as in the film chain
    c = E.db(-6); from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = np.minimum(1, c / np.maximum(np.abs(v), 1e-9)); n = int(.004 * E.SR); v = v * np.minimum(g, uniform_filter1d(minimum_filter1d(g, 2 * n + 1), n))
    v = E.fade(v, .004, .012)
    sf.write(O + "/narration_dry.wav", v, E.SR, subtype="PCM_24")
    json.dump(dict(text=TEXT, spoken=SPOKEN, voice="Kokoro v1.0 bm_george", lang="en-gb", speed=SPEED, seconds=round(len(v) / E.SR, 3),
                   chain="KURU V3: HP90, EQ 230+1.5/3200+3/7500-2, comp -22 dB 3:1 4/80 ms, voice limiter"), open(O + "/narration.json", "w"), indent=1)
    return v

if __name__ == "__main__": print(len(build()) / E.SR)
