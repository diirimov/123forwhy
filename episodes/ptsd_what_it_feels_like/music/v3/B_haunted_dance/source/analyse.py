"""Groove / production fingerprint of the benchmark tracks vs the rejected PTSD track.

For each track (known BPM and bar-1 phase) over a representative groove window:
  * per-16th energy profile in 4 bands (sub <70, bass 70-250, mid 250-2.5k, high 5-12k): where in the bar
    each band hits (kick on beats? bass on offbeats? percussion where?)
  * sidechain "pump": depth of the 70-250 Hz envelope between kick and offbeat
  * kick bloom: decay time of the <70 Hz band after a beat
  * mid-band "space": fraction of 16ths in which the melodic band is >6 dB below its bar max (rests)
  * onset density per bar by band
  * octave-band spectrum, LUFS, crest factor, stereo width
  * bass pitch movement: dominant pitch class (CQT 35-160 Hz) per 8th, distinct notes per bar, repeats
"""
import sys, json
import numpy as np, soundfile as sf, librosa, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt

SR = 48000


def load(path, t0, t1):
    x, sr = sf.read(path, always_2d=True, start=int(t0 * 48000), stop=int(t1 * 48000))
    assert sr == SR, sr
    return x


def band(x, lo, hi):
    if lo is None:
        sos = butter(4, hi, "lowpass", fs=SR, output="sos")
    elif hi is None:
        sos = butter(4, lo, "highpass", fs=SR, output="sos")
    else:
        sos = butter(4, [lo, hi], "bandpass", fs=SR, output="sos")
    return sosfiltfilt(sos, x)


def env(x, win=0.010):
    n = int(win * SR)
    k = np.ones(n) / n
    return np.sqrt(np.convolve(x * x, k, "same") + 1e-12)


def grid_times(bpm, t0, nbars, swing=0.5):
    beat = 60 / bpm
    out = []
    for b in range(nbars):
        for s in range(16):
            q, r = divmod(s, 2)
            t = t0 + b * 4 * beat + q * beat / 2 + (r * beat / 2 * swing * 2 if r else 0)
            out.append(t)
    return np.array(out)


def analyse(name, path, bpm, start, nbars, swing=0.5):
    beat = 60 / bpm
    x = load(path, start, start + nbars * 4 * beat + 0.5)
    mono = x.mean(1)
    res = {"name": name, "bpm": bpm, "window": [round(start, 2), round(start + nbars * 4 * beat, 2)]}
    # loudness
    meter = pyln.Meter(SR)
    res["lufs"] = round(meter.integrated_loudness(x), 2)
    res["crest_db"] = round(20 * np.log10(np.max(np.abs(mono)) / np.sqrt(np.mean(mono ** 2))), 2)
    side = (x[:, 0] - x[:, 1]) / 2 if x.shape[1] > 1 else mono * 0
    res["side_to_mid_db"] = round(10 * np.log10(np.mean(side ** 2) / np.mean(mono ** 2) + 1e-12), 1)
    # octave spectrum (relative to total)
    S = np.abs(np.fft.rfft(mono * np.hanning(len(mono)))) ** 2
    f = np.fft.rfftfreq(len(mono), 1 / SR)
    tot = S.sum()
    res["octaves_db"] = {}
    for c in (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000):
        m = (f >= c / np.sqrt(2)) & (f < c * np.sqrt(2))
        res["octaves_db"][c] = round(10 * np.log10(S[m].sum() / tot + 1e-15), 1)
    # band envelopes, sampled on the 16th grid (max over a 40 ms window after each step)
    grid = grid_times(bpm, 0, nbars, swing)
    bands = {"sub": band(mono, None, 70), "bass": band(mono, 70, 250), "mid": band(mono, 250, 2500),
             "high": band(mono, 5000, 12000)}
    prof = {}
    onsets = {}
    for k, y in bands.items():
        e = env(y, 0.006)
        vals = np.array([e[int(t * SR): int((t + 0.045) * SR)].max() for t in grid])
        v = vals.reshape(nbars, 16)
        v = 20 * np.log10(v / v.max(axis=1, keepdims=True) + 1e-9)    # dB below the bar's loudest step
        prof[k] = [round(z, 1) for z in v.mean(0)]
        # onsets: rise of > 4 dB from the previous 16th's minimum
        on = librosa.onset.onset_detect(y=y.astype(np.float32), sr=SR, units="time", hop_length=256,
                                        backtrack=False, delta=0.07)
        onsets[k] = round(len(on) / nbars, 2)
    res["profile16_db"] = prof
    res["onsets_per_bar"] = onsets
    # pump: bass-band level 1/16 after the kick vs on the offbeat 8th
    eb = env(bands["bass"], 0.010)
    es = env(bands["sub"], 0.010)
    pumps, blooms = [], []
    for b in range(nbars):
        for q in range(4):
            tk = grid[b * 16 + q * 4]
            a = eb[int((tk + 0.02) * SR)]
            o = eb[int((grid[b * 16 + q * 4 + 2] + 0.03) * SR)]
            pumps.append(20 * np.log10((o + 1e-9) / (a + 1e-9)))
            seg = es[int(tk * SR): int((tk + beat) * SR)]
            pk = seg.argmax()
            below = np.where(seg[pk:] < seg[pk] * 10 ** (-12 / 20))[0]
            blooms.append((below[0] if len(below) else len(seg) - pk) / SR * 1000)
    res["bass_offbeat_vs_kick_db"] = round(float(np.median(pumps)), 1)
    res["kick_bloom_ms_to_-12dB"] = round(float(np.median(blooms)), 0)
    # melodic-band space: fraction of 16ths more than 9 dB below the bar's loudest 16th (mid band)
    pm = np.array(prof["mid"])
    em = env(bands["mid"], 0.006)
    vals = np.array([em[int(t * SR): int((t + 0.045) * SR)].mean() for t in grid]).reshape(nbars, 16)
    rel = 20 * np.log10(vals / vals.max(axis=1, keepdims=True))
    res["mid_space_frac(<-9dB)"] = round(float((rel < -9).mean()), 2)
    # mid-band modulation across the bar (how much the melodic layer "breathes")
    res["mid_step_std_db"] = round(float(rel.std(axis=1).mean()), 1)
    # bass pitch per 8th (CQT from C1)
    lowx = band(mono, 30, 180)
    C = np.abs(librosa.cqt(lowx.astype(np.float32), sr=SR, hop_length=512, fmin=librosa.note_to_hz("C1"),
                           n_bins=36, bins_per_octave=12))
    times = librosa.frames_to_time(np.arange(C.shape[1]), sr=SR, hop_length=512)
    notes = []
    for b in range(nbars):
        row = []
        for s in range(0, 16, 2):
            t = grid[b * 16 + s] + (0.5 * (grid[b * 16 + s + 1] - grid[b * 16 + s]))
            i = np.searchsorted(times, t)
            col = C[:, max(0, i - 1): i + 2].mean(1)
            row.append(int(col.argmax()))
        notes.append(row)
    nb = np.array(notes)
    res["bass_distinct_per_bar"] = round(float(np.mean([len(set(r)) for r in nb])), 2)
    res["bass_changes_per_bar"] = round(float(np.mean([np.sum(np.diff(r) != 0) for r in nb])), 2)
    res["bass_octave_jumps_per_bar"] = round(float(np.mean([np.sum(np.abs(np.diff(r)) == 12) for r in nb])), 2)
    names = librosa.midi_to_note(np.arange(24, 60))
    res["bass_8ths_first_bars"] = [" ".join(names[i] for i in r) for r in nb[:4]]
    return res


if __name__ == "__main__":
    REF = "/tmp/claude-0/s/281592273194/scratchpad/ref"
    P = "/home/user/123forwhy/episodes/ptsd_what_it_feels_like/music/full/PTSD_FINAL.wav"
    jobs = [
        ("DP (EP01 reconstruction) drop", f"{REF}/dp/DANCING_PLAGUE_1518_EXTENDED.wav", 128.5, None, 8, 0.52),
        ("TETANUS drop", f"{REF}/tet/TETANUS_MUSIC_ONLY.wav", 136.0, 22 * 4 * 60 / 136, 8, 0.5),
        ("TETANUS groove", f"{REF}/tet/TETANUS_MUSIC_ONLY.wav", 136.0, 2 * 4 * 60 / 136, 6, 0.5),
        ("KURU V2 groove", f"{REF}/kuru/KURU_JUNGLE_DANCE_V2.wav", 140.0, 4 * 4 * 60 / 140, 8, 0.535),
        ("KURU V3 finale", f"{REF}/kuru/KURU_JUNGLE_DANCE_V3.wav", 140.0, 28 * 4 * 60 / 140, 8, 0.535),
        ("PTSD rejected: dance", P, 138.0, 13 * 4 * 60 / 138, 8, 0.5),
        ("PTSD rejected: hook", P, 138.0, 0.0, 8, 0.5),
    ]
    out = []
    for name, path, bpm, start, nb, sw in jobs:
        if start is None:   # DP: find the drop from the cue sheet (bar 26 of the EP01 form = extended form?)
            start = float(sys.argv[1]) if len(sys.argv) > 1 else 0.0
        r = analyse(name, path, bpm, start, nb, sw)
        out.append(r)
        print(json.dumps(r))
    json.dump(out, open("/tmp/claude-0/s/281592273194/scratchpad/study/analysis.json", "w"), indent=1)
