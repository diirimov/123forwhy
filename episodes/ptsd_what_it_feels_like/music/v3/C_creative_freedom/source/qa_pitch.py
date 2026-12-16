"""Pitch QA: render every note the score uses on each sampled/modelled pitched instrument in isolation and
measure it (kalimba/harp: interpolated spectral peak near the target; flute/vibes: pYIN median). Prints cents."""
import numpy as np, librosa, json
from dsp import SR
import eng as E
from eng import n
import song as SG

def peak_cents(y, midi, t0=0.03, t1=0.5):
    seg = y[int(t0 * SR):int(t1 * SR)]
    NF = 1 << 18
    X = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), n=NF)); fr = np.fft.rfftfreq(NF, 1 / SR)
    fe = 440 * 2 ** ((midi - 69) / 12)
    w = np.where((fr > fe * 2 ** (-0.7 / 12)) & (fr < fe * 2 ** (0.7 / 12)))[0]
    k = w[np.argmax(X[w])]
    a, b, c = np.log(X[k - 1:k + 2] + 1e-12); dk = 0.5 * (a - c) / (a - 2 * b + c)
    return 1200 * np.log2((k + dk) * SR / NF / fe)

def pyin_cents(y, midi, t0=0.12, t1=0.6):
    seg = y[int(t0 * SR):int(t1 * SR)]
    f0, _, _ = librosa.pyin(seg, fmin=60, fmax=2000, sr=SR, frame_length=4096)
    return 1200 * np.log2(np.nanmedian(f0) / (440 * 2 ** ((midi - 69) / 12)))

kal = sorted({n(m) for mel in SG.MELODY for _, _, m in mel} | {n("G4"), n("D5"), n("G5")})
res = {"kalimba": {}, "flute_lo": {}, "flute_hi": {}, "harp": {}, "pad_vibes": {}}
for m in kal:
    res["kalimba"][librosa.midi_to_note(m)] = round(peak_cents(E.kalimba(m, ring=1.0), m), 1)
    res["flute_lo"][librosa.midi_to_note(m - 12)] = round(pyin_cents(E.flute(m - 12, 0.8, vib=0), m - 12), 1)
    res["flute_hi"][librosa.midi_to_note(m)] = round(pyin_cents(E.flute(m, 0.8, vib=0), m), 1)
for m in ("D4", "C4", "Bb3", "A3"):
    res["harp"][m] = round(peak_cents(E.harp(n(m), ring=1.0), n(m)), 1)
for m in {x for v in SG.PAD.values() for x in v}:
    res["pad_vibes"][m] = round(pyin_cents(E.vibes_bowed(n(m), 1.0), n(m), 0.3, 0.9), 1)
for k, v in res.items():
    vals = np.array(list(v.values()))
    print(k, "median", round(float(np.median(vals)), 1), "max|c|", round(float(np.max(np.abs(vals))), 1), v)
json.dump(res, open("../qa_pitch.json", "w"), indent=1)
