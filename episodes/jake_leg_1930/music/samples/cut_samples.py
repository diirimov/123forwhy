"""Cuts the JAKE LEG footstep and bottle library from the CC0 originals (see README.md in this folder).

Foley recipe for one step: the leather attack of a REAL hard-soled shoe (corridor recording: the two feet of one
walker, so 'L' and 'R' really are the left and the right foot) + the wooden body of a REAL step on old floorboards.
Nothing here is synthesised. Output: footsteps/cut/<kind>_<foot>_<n>.wav, bottles/cut/*.wav (48 kHz mono, onset at
sample 96 = 2 ms).
  heel   heel strike: short, hard, woody                     (L 6, R 6)
  slap   a loose sole falling flat: two contacts 11-19 ms apart   (L 5, R 5)
  scuff  the shoe dragging a few cm across the boards         (4)
  stomp  a whole foot put down hard                            (L 4, R 4)
"""
import os, glob
import numpy as np, librosa, soundfile as sf
from scipy.signal import butter, sosfiltfilt, sosfilt
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000
F = os.path.join(H, "footsteps"); PRE = 96


def bp(x, lo=None, hi=None, order=2):
    if lo: x = sosfilt(butter(order, lo, "high", fs=SR, output="sos"), x)
    if hi: x = sosfilt(butter(order, hi, "low", fs=SR, output="sos"), x)
    return x


def onset(x, t, w=0.05):
    """first sample above 18 % of the local peak near time t"""
    a = int((t - w) * SR); s = np.abs(x[a:a + int(2 * w * SR)])
    return a + int(np.argmax(s > 0.18 * s.max()))


def clip(x, t, dur, fade=0.04, w=0.05, at=None):
    i = at if at is not None else onset(x, t, w)
    n = int(dur * SR); y = x[i - PRE:i - PRE + n].copy()
    y[:48] *= np.linspace(0, 1, 48); k = int(fade * SR); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    return y


def norm(y, rms_win=0.03):
    w = int(rms_win * SR); e = np.sqrt(np.convolve(y ** 2, np.ones(w) / w, "same").max())
    return y / (e + 1e-9)


def layer(*ys):
    n = max(len(y) for y in ys); o = np.zeros(n)
    for y in ys: o[:len(y)] += y
    return o


def gate(y, hold, tau):
    n = len(y); t = (np.arange(n) - PRE) / SR
    return y * np.where(t < hold, 1, np.exp(-(t - hold) / tau))


def save(d, name, y):
    y = y / np.abs(y).max() * 0.89
    os.makedirs(d, exist_ok=True); sf.write(os.path.join(d, name + ".wav"), y, SR, subtype="PCM_24")


def main():
    boards, _ = librosa.load(f"{F}/original/Footsteps-Floorboards.ogg", sr=SR)
    shoe, _ = librosa.load(f"{F}/original/Footsteps-Concrete-Corridor.ogg", sr=SR)
    knock = [librosa.load(p, sr=SR)[0] for p in sorted(glob.glob(f"{F}/original/footstep_wood_*.ogg"))]
    knock = [clip(np.pad(k, (4800, 4800)), 0.1 + np.argmax(np.abs(k)) / SR, 0.16, w=0.03) for k in knock]
    R = [3.149, 5.565, 6.755, 7.939, 9.091, 10.269]             # the heavier foot of the walker
    L = [2.533, 3.763, 4.371, 4.971, 7.350, 8.510]
    bodyR = [1.299, 9.400, 10.592, 14.140, 29.029, 31.900]      # low, woody thumps of the floorboards
    bodyL = [2.493, 8.256, 18.785, 22.355, 24.755, 35.115]
    slapT = [34.350, 6.005, 19.355, 14.810, 24.110]
    out = f"{F}/cut"
    for foot, S, B, sh in (("L", L, bodyL, 1.0), ("R", R, bodyR, 1.0)):
        for i in range(6):
            a = norm(gate(bp(clip(shoe, S[i], 0.22), 250), 0.022, 0.024))
            b = norm(gate(bp(clip(boards, B[i], 0.26), 55, 900), 0.05, 0.045))
            k = norm(gate(bp(knock[(i + (foot == "R") * 2) % len(knock)], 160, 5000), 0.02, 0.03))
            save(out, f"heel_{foot}_{i+1}", layer(a, 0.62 * b, 0.55 * k))
        for i in range(5):
            a0 = int((slapT[i] - 0.03) * SR)                         # anchor on the loud flat contact itself
            pk = a0 + int(np.argmax(np.abs(boards[a0:a0 + int(0.12 * SR)])))
            s = norm(gate(bp(clip(boards, 0, 0.2, at=pk - 70), 220, 7500), 0.03, 0.03))
            t2 = norm(gate(bp(clip(shoe, S[(i + 2) % 6], 0.16), 500, 6500), 0.012, 0.016))
            k = norm(gate(bp(knock[(i + 1 + (foot == "R") * 2) % len(knock)], 200, 3500), 0.02, 0.025))
            d = int((0.011 + 0.002 * i + (0.0015 if foot == "R" else 0)) * SR)   # the loose sole: toe, then flat
            y = layer(0.55 * t2, np.concatenate([np.zeros(d), 0.9 * s]),
                      np.concatenate([np.zeros(d), 0.55 * k]))
            save(out, f"slap_{foot}_{i+1}", y)
        for i in range(4):
            a = norm(gate(bp(clip(shoe, S[(i * 2 + 1) % 6], 0.3), 200), 0.03, 0.035))
            b = norm(gate(bp(clip(boards, B[(i + 1) % 6], 0.32), 45, 1200), 0.07, 0.07))
            k = norm(gate(bp(knock[(i + 3) % len(knock)], 120, 4000), 0.03, 0.04))
            save(out, f"stomp_{foot}_{i+1}", layer(0.75 * a, 1.0 * b, 0.6 * k))
    for i, (t, d) in enumerate([(15.229, 0.20), (20.480, 0.20), (12.335, 0.18), (23.590, 0.16)]):
        y = bp(clip(boards, t, d, fade=0.07), 350, 8000)
        n = len(y); y *= np.minimum(1, np.arange(n) / (0.03 * SR)) ** 0.7
        save(out, f"scuff_{i+1}", norm(y))
    for p in sorted(glob.glob(os.path.join(H, "bottles/original/*.ogg"))):
        x, _ = librosa.load(p, sr=SR); x = np.pad(x, (4800, 4800))
        i = int(np.argmax(np.abs(x) > 0.15 * np.abs(x).max())); y = clip(x, 0, min(0.5, (len(x) - i) / SR), at=i)
        save(os.path.join(H, "bottles/cut"), os.path.basename(p)[:-4], y)


if __name__ == "__main__":
    main()
