"""python3 finalize.py : loudness-match the three previews to the approved film track (-10.8 LUFS), keep the AAC copy under
full scale, write the lead-muted rhythm section, and print the numbers. Reads continuous/ and stems/; writes
../POISONED_CANDY_V3x_....wav and ../rhythm_only/."""
import os, sys
os.environ.setdefault("CANDY_PACK", "/nonexistent")
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
from render import codec_safe, SR

OUT = os.path.normpath(HERE + "/.."); Z = 15 * SR; BEAT = 60 / 136; DROP = 8 * BEAT
TARGET = -10.8
M = pyln.Meter(SR)
NAMES = ["POISONED_CANDY_V3A_BOUNCY_CARNIVAL", "POISONED_CANDY_V3B_VICTORIAN_CLUB", "POISONED_CANDY_V3C_INFECTIOUS_GROOVE"]
OLD_STEMS = OUT + "/../previews_v2/stems/POISONED_CANDY_V3_SWEET_LITTLE_DEATH_SET2"
FILM = OUT + "/../film_v2_audio/POISONED_CANDY_V3_FILM_V2.wav"


def bp(x, a=None, b=None, o=4):
    if a:
        x = sosfilt(butter(o, a, "high", fs=SR, output="sos"), x, axis=0)
    if b:
        x = sosfilt(butter(o, b, "low", fs=SR, output="sos"), x, axis=0)
    return x


def tp(y):
    return 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max() + 1e-12)


def stems_sum(d, names, offset=0):
    s = 0
    for n in names:
        p = f"{d}/{n}.flac"
        if os.path.exists(p):
            s = s + sf.read(p)[0][offset:offset + Z]
    return s


def shared_opening(x):
    """one opening for all three (version A's: the approved tune, clock and line plus the quiet pulse), so that only the
    grooves are compared and the voice sits the same in each; 8 ms crossfade just after the last word, before each version's own pickup into the drop"""
    a = sf.read(f"{OUT}/continuous/{NAMES[0]}_CONTINUOUS.wav")[0][:Z]
    j, k = int(3.20 * SR), int(.008 * SR)          # after the last word (3.14 s), before each pickup
    y = x.copy(); y[:j - k] = a[:j - k]
    u = np.linspace(0, 1, k)[:, None]
    y[j - k:j] = a[j - k:j] * np.cos(u * np.pi / 2) + x[j - k:j] * np.sin(u * np.pi / 2)
    return y


def match():
    for n in NAMES:
        x = sf.read(f"{OUT}/continuous/{n}_CONTINUOUS.wav")[0][:Z]
        x = shared_opening(x)
        y = x * 10 ** ((TARGET - M.integrated_loudness(x)) / 20)
        for _ in range(3):
            y, before = codec_safe(y, ceiling=-1.2, kbps=320)
            gain = TARGET - M.integrated_loudness(y)
            if abs(gain) < .05:
                break
            y = y * 10 ** (gain / 20)
        y = np.clip(y, -1, 1)
        sf.write(f"{OUT}/{n}.wav", y, SR, subtype="PCM_24")


def rhythm():
    os.makedirs(f"{OUT}/rhythm_only", exist_ok=True)
    for n in NAMES:
        r = stems_sum(f"{OUT}/stems/{n}", ["01_kick", "02_bass", "03_drums_percussion"])
        r = r * 10 ** ((-12.5 - M.integrated_loudness(r[int(DROP * SR):])) / 20)
        r = r * min(1., 10 ** (-1.5 / 20) / (np.abs(r).max() + 1e-12))
        sf.write(f"{OUT}/rhythm_only/{n}_RHYTHM.wav", r, SR, subtype="PCM_24")


def onsets(x):
    """onset times of the rhythm section: rises of the short-time energy (2.7 ms hops)"""
    m = x.mean(1)
    h = 128
    e = np.array([np.sqrt(np.mean(m[i:i + 2 * h] ** 2)) for i in range(0, len(m) - 2 * h, h)]) + 1e-6
    d = np.maximum(np.diff(20 * np.log10(e)), 0)
    on, last = [], -99
    for i in range(1, len(d) - 1):
        if d[i] > 3.5 and d[i] >= d[i - 1] and d[i] >= d[i + 1] and e[i + 1] > 0.04 * e.max() and i - last > 14:
            on.append(i * h / SR)
            last = i
    return np.array(on)


def groove_numbers(kick, bass, drums):
    s = slice(int(DROP * SR), Z)
    r = (kick + bass + drums)
    lo = bp((kick + bass)[s].mean(1), 35, 180)
    step = BEAT / 4
    e = np.zeros(16)
    cnt = np.zeros(16)
    for k in range(int((15 - DROP) / step)):
        i = int(k * step * SR)
        e[k % 16] += np.mean(lo[i:i + int(.8 * step * SR)] ** 2)
        cnt[k % 16] += 1
    e = 10 * np.log10(e / cnt + 1e-12)
    bl = M.integrated_loudness(bass[s])
    phone = M.integrated_loudness(bp(bass[s], 150))
    on = onsets(r[s])
    # share of rhythm onsets that fall off the beat (not on a quarter note)
    off = np.mean([min(abs(t % BEAT), BEAT - abs(t % BEAT)) > .03 for t in on]) if len(on) else 0
    return dict(density=len(on) / (15 - DROP), off_share=off, low_steps=" ".join("%.0f" % v for v in e - e.max()), bass_phone_minus_full=phone - bl)


def report():
    cur = dict(kick=stems_sum(OLD_STEMS, ["01_kick"], int(round(BEAT * SR))), bass=stems_sum(OLD_STEMS, ["02_bass"], int(round(BEAT * SR))),
               drums=stems_sum(OLD_STEMS, ["03_drums_percussion"], int(round(BEAT * SR))))
    print("== current approved track (rhythm section) ==")
    print({k: (round(float(v), 2) if not isinstance(v, str) else v) for k, v in groove_numbers(**cur).items()})
    for n in NAMES + ["CURRENT"]:
        p = FILM if n == "CURRENT" else f"{OUT}/{n}.wav"
        y = sf.read(p)[0]
        print(f"== {n}: {len(y) / SR:.3f} s | {M.integrated_loudness(y):.2f} LUFS | after drop {M.integrated_loudness(y[int(DROP * SR):]):.2f} | "
              f"true peak {tp(y):.2f} dBTP | last 100 ms {20 * np.log10(np.sqrt(np.mean(y[-4800:] ** 2)) + 1e-12):.1f} dBFS")
        if n == "CURRENT":
            continue
        d = f"{OUT}/stems/{n}"
        st = {k: stems_sum(d, [v]) for k, v in (("kick", "01_kick"), ("bass", "02_bass"), ("drums", "03_drums_percussion"))}
        print("   ", {k: (round(float(v), 2) if not isinstance(v, str) else v) for k, v in groove_numbers(**st).items()})
        # kick onsets against the grid
        kk = st["kick"][int((DROP - .05) * SR):]
        onset = onsets(kk) - .05 + DROP
        grid = np.array([DROP + i * BEAT for i in range(0, 26)])
        err = [min(abs(t - g) for t in onset) * 1000 for g in grid if g < 14.9]
        print(f"    kick onsets on the beat grid: drop at {DROP:.4f} s, worst error {max(err):.1f} ms, median {np.median(err):.1f} ms")
        nar = stems_sum(d, ["00_narrator"])
        others = sum(stems_sum(d, [q]) for q in ("01_kick", "02_bass", "03_drums_percussion", "04_lead_melody", "05_harmony_and_answers",
                                                  "06_choir", "07_bells", "08_opening_bed", "09_reverb_returns"))
        a, b = int(.2 * SR), int((DROP - .45) * SR)
        v = bp(nar[a:b].mean(1), 300, 4000); o = bp(others[a:b].mean(1), 300, 4000)
        w = int(.05 * SR)
        V = np.array([10 * np.log10(np.mean(v[i:i + w] ** 2) + 1e-12) for i in range(0, len(v) - w, w)])
        O = np.array([10 * np.log10(np.mean(o[i:i + w] ** 2) + 1e-12) for i in range(0, len(o) - w, w)])
        diff = (V - O)[V > V.max() - 22]
        print(f"    narrator over music 300-4000 Hz: median {np.median(diff):+.1f} dB, weakest tenth {np.percentile(diff, 10):+.1f} dB")


if __name__ == "__main__":
    match()
    rhythm()
    report()
