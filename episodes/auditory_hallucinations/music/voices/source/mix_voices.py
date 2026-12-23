"""V3 INSIDE YOUR HEAD + voices. The approved instrumental WAV is read, never re-rendered or changed:
outside the spoken words the mix is that file, sample for sample (before the 24-bit rounding and the final limiter's rare touch).
usage: python3 mix_voices.py   -> ../../VOICES_V3_WITH_WHISPERS_15S.wav, ../../VOICES_V3_VOCALS_ONLY.wav, ../voices_cues.json"""
import os, sys, json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal
H = os.path.dirname(os.path.abspath(__file__))
M = os.path.normpath(os.path.join(H, "..", ".."))
sys.path.insert(0, os.path.join(M, "hooks", "source"))
from dsp import SR, db, butter, filt, compressor_gain, limiter_gain, env_follow

S16 = 60 / 136 / 4
# file, cut (s), start in song (s), side (-1 L .. +1 R), closeness 0..1, LUFS of the phrase, text
EV = [
    ("dan-nic-0.85", (.035, .80), 0.00, -.95, .9, -13.5, "Daniel...", "F"),
    ("see-onyxN-0.85", (.02, .53), 1.00, .85, .6, -11.0, "See?", "M"),
    ("see-onyxN-0.85", (.525, 1.75), 1.66, .85, .6, -13.0, "He can hear us.", "M"),
    ("look-nic-0.95", (.03, .92), 7.05, -.55, .7, -10.5, "Look at him.", "F"),
    ("giggle_user_kuru", (1.50, 2.31), 8.80, -.45, .4, -12.5, "(giggle)", "F"),
    ("breath_user_medieval", (.05, .75), 10.06, .5, 1., -25.0, "(breath)", "M"),
    ("list-onyxN-0.75", (.03, 1.45), 10.66, .5, 1., -10.5, "He's listening.", "M"),
    ("dan-nic-0.7", (.03, 1.12), 120 * S16 + .06, -.8, .9, -11.0, "Daniel...", "F"),
    ("dan-onyxN-0.7", (.05, .92), 123 * S16 + .04, .75, .9, -11.5, "Daniel...", "M"),
]


def load(n, cut):
    y, sr = sf.read(f"{H}/../takes/{n}.wav", always_2d=True)
    y = y.mean(1)[int(cut[0] * sr):int(cut[1] * sr)]
    if sr != SR:
        y = signal.resample_poly(y, SR, sr)
    a, b = int(.006 * SR), int(.05 * SR)
    y[:a] *= np.linspace(0, 1, a)
    y[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return y


def chain(y, speech, close, mid=0.0):
    """clean close-mic treatment: rumble out, proximity warmth, consonants, gentle levelling. No pitch or voice effects."""
    y = butter(y, "high", 120)
    y = filt(y, "peak", 220, .8, 1.5 * close)
    if speech:
        y = filt(y, "peak", 420, 1.0, -2.0)
        y = filt(y, "peak", 1300, .6, mid)
        y = filt(y, "peak", 3400, .7, 3.5)
        y = filt(y, "highshelf", 7500, .7, 2.5)
        y = y / (np.abs(y).max() + 1e-9)
        y = y * compressor_gain(y, -20, 3.0, .004, .07)
    return y


def behind(y, side, close):
    """beside and slightly behind one ear: 0.45 ms later, quieter and duller in the far ear; the rear shadow takes a
    little 9 kHz off. The far ear keeps enough level that a mono phone loses nothing."""
    a = abs(side)
    y = filt(y, "highshelf", 9000, .7, -2.0)
    d = int(.00045 * a * SR)
    far = np.concatenate([np.zeros(d), butter(y, "low", 9000 - 6000 * a, order=1)]) * db(-(5 + 4 * close) * a)
    o = np.stack([np.concatenate([y, np.zeros(d)]), far], 1)
    return o if side < 0 else o[:, ::-1]


def main():
    inst, sr = sf.read(f"{M}/hooks/VOICES_MUSIC_V3_INSIDE_YOUR_HEAD.wav", always_2d=True)
    n, meter = len(inst), pyln.Meter(SR)
    vox, key, cues = np.zeros((n, 2)), np.zeros(n), []
    for f, cut, t, side, close, lufs, txt, who in EV:
        sp = not txt.startswith("(")
        y = behind(chain(load(f, cut), sp, close, 4.0 if t > 7 else 0.0), side, close)
        pad = np.concatenate([y, np.zeros((max(0, int(.45 * SR) - len(y)), 2))])
        y = y * db(lufs - meter.integrated_loudness(pad))
        y = y * limiter_gain(y, -4.0, lookahead=.002, release=.05)[:, None]
        i = int(round(t * SR))
        y = y[:n - i]
        vox[i:i + len(y)] += y
        if sp:
            k0 = max(0, i - int(.05 * SR))   # the music makes room 50 ms before the word, so soft first consonants survive
            key[k0:i + len(y)] = np.maximum(key[k0:i + len(y)], np.concatenate([np.full(i - k0, .22), np.maximum(np.abs(y).max(1) / np.abs(y).max(), .10)]))
        cues.append(dict(text=txt, speaker=who, start=round(t, 3), end=round(t + len(y) / SR, 3), side=side))
    # ducking: only 500 Hz-6 kHz moves (up to 8 dB); kick, sub, bass body and air stay at full level
    e = env_follow(key, .008, .11)
    amt = np.clip(e / .22, 0, 1)
    amt = signal.sosfiltfilt(signal.butter(1, 14, fs=SR, output="sos"), amt)
    amt[amt < 1e-4] = 0
    band = signal.sosfiltfilt(signal.butter(1, [500, 6000], "band", fs=SR, output="sos"), inst, axis=0)
    music = inst - band * (1 - db(-8.0 * np.clip(amt, 0, 1)))[:, None]
    mix = music + vox
    g = limiter_gain(mix, -1.35)
    mix = mix * g[:, None]
    r = np.random.default_rng(3)
    dz = lambda x: x + (r.random(x.shape) - r.random(x.shape)) / 2 ** 23
    sf.write(f"{M}/VOICES_V3_WITH_WHISPERS_15S.wav", dz(mix), SR, subtype="PCM_24")
    sf.write(f"{M}/VOICES_V3_VOCALS_ONLY.wav", dz(vox), SR, subtype="PCM_24")
    json.dump(dict(bpm=136, voices=cues), open(f"{H}/../voices_cues.json", "w"), indent=1)
    np.savez(os.environ.get("AV_DBG", "/tmp/av_dbg") + ".npz", music=music, vox=vox, inst=inst, g=g)
    print("LUFS", round(meter.integrated_loudness(mix), 2), "| inst", round(meter.integrated_loudness(inst), 2), "| limiter max dB", round(-20 * np.log10(g.min()), 2),
          "| limited % of time", round(100 * np.mean(g < .995), 1))


if __name__ == "__main__":
    main()
