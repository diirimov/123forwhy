"""Extract the six laughter samples from the user's ElevenLabs recording (CATAPLEXY, 2026-12-19).

usage:  python3 extract_laughs.py            # -> LAUGH_0N_*.wav + LAUGH_ANALYSIS.json (deterministic)

Source: original/Cataplexy_Laughs_48k.wav (48 kHz / 16-bit / stereo / 12.000 s), byte-identical to the upload.
The user's sample map: six 2-second blocks, each holding one laugh followed by digital silence.

What this script does to each block, and nothing else:
  * finds the first and last sample above -66 dBFS inside the block (the laugh), keeps 4 ms before the first
    one (inside the block only) and 25 ms after the last one, and drops the rest of the trailing silence;
  * a 2 ms raised-cosine fade-in (the two laughs that start right on the block edge would otherwise click) and a
    15 ms fade-out over the already-silent tail;
  * writes 48 kHz / 24-bit / stereo. Every other sample is the original 16-bit value, unscaled: no
    normalisation, no EQ, no pitch or time change, no denoising. The laughs keep their own level, pitch, timing
    and breaths.
It also measures each laugh (syllable attacks and peaks, voiced pitch) for the composition: the instruments
answer the laughs in their measured rhythm, so the laughs never have to be moved off their natural timing.
"""
import os
import json
import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "original", "Cataplexy_Laughs_48k.wav")
SR = 48000

MAP = [  # (block start s, file name, the user's description)
    (0.0, "LAUGH_01_JOYFUL", "Natural joyful laughter (MAIN SAMPLE)"),
    (2.0, "LAUGH_02_GIGGLE", "Light playful giggle"),
    (4.0, "LAUGH_03_SUPPRESSED", "Suppressed laughter and breathing"),
    (6.0, "LAUGH_04_INTERRUPTED", "Strong interrupted laughter"),
    (8.0, "LAUGH_05_ENERGETIC", "Energetic contagious laughter"),
    (10.0, "LAUGH_06_WARM", "Warm emotional laughter"),
]


def syllables(m):
    """Syllable attacks/peaks from a 40 Hz energy envelope: peaks >= 5 dB prominent and within 32 dB of the
    loudest; the attack is where the envelope first comes within 10 dB of its peak after the preceding valley."""
    b, a = signal.butter(2, 40 / (SR / 2))
    env = np.sqrt(np.clip(signal.filtfilt(b, a, m ** 2), 1e-20, None))
    hop = 48
    e = 20 * np.log10(env[::hop] + 1e-12)
    top = e.max()
    pk, _ = signal.find_peaks(e, distance=int(0.09 * SR / hop), prominence=5, height=top - 32)
    out, prev = [], 0
    for p in pk:
        v = prev + int(np.argmin(e[prev:p])) if p > prev else p
        at = v + int(np.argmax(e[v:p + 1] > e[p] - 10))
        out.append(dict(attack_s=round(at * hop / SR, 4), peak_s=round(p * hop / SR, 4),
                        level_db=round(float(e[p] - top), 1)))
        prev = p
    return out


def voiced_pitch(m, syl):
    """Median pYIN pitch in each syllable's first 120 ms (most syllables are breathy: unvoiced -> None)."""
    try:
        import librosa
    except ImportError:
        return
    f0, vf, vp = librosa.pyin(m, fmin=120, fmax=1400, sr=SR, frame_length=2048, hop_length=240)
    t = np.arange(len(f0)) * 240 / SR
    for s in syl:
        sel = (t >= s["attack_s"]) & (t < s["attack_s"] + 0.12) & vf & (vp > 0.25)
        if sel.sum() >= 3:
            hz = float(np.nanmedian(f0[sel]))
            s["pitch_hz"] = round(hz, 1)
            s["pitch_note"] = librosa.hz_to_note(hz, cents=True, unicode=False)
        else:
            s["pitch_hz"] = None


def main():
    x, sr = sf.read(SRC, dtype="int16", always_2d=True)
    assert sr == SR and x.shape[1] == 2
    report = dict(source=os.path.relpath(SRC, HERE), source_format="48 kHz / 16-bit PCM / stereo / 12.000 s",
                  processing="trim + 2 ms fade-in + 15 ms fade-out only; original sample values otherwise", samples=[])
    thr = int(32768 * 10 ** (-66 / 20))
    for t0, name, desc in MAP:
        blk = x[int(t0 * SR): int((t0 + 2.0) * SR)].astype(np.float64)
        loud = np.where(np.abs(blk).max(axis=1) > thr)[0]
        i0 = max(int(loud[0] - 0.004 * SR), 0)
        i1 = min(int(loud[-1] + 0.025 * SR), len(blk))
        y = blk[i0:i1] / 32768.0
        fi = int(0.002 * SR)
        y[:fi] *= (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, fi)))[:, None]
        fo = int(0.015 * SR)
        y[-fo:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, fo)))[:, None]
        path = os.path.join(HERE, name + ".wav")
        sf.write(path, y, SR, subtype="PCM_24")
        m = y.mean(axis=1)
        syl = syllables(m)
        voiced_pitch(m, syl)
        peak = 20 * np.log10(np.max(np.abs(y)))
        rms = 20 * np.log10(np.sqrt(np.mean(m ** 2)))
        report["samples"].append(dict(
            file=name + ".wav", description=desc, source_start_s=round(t0 + i0 / SR, 4),
            source_end_s=round(t0 + i1 / SR, 4), duration_s=round(len(y) / SR, 4),
            peak_dbfs=round(peak, 2), rms_dbfs=round(rms, 2), syllables=syl,
            ioi_s=[round(b["attack_s"] - a["attack_s"], 3) for a, b in zip(syl, syl[1:])]))
        print(f"{name:22s} {t0 + i0 / SR:6.3f}-{t0 + i1 / SR:6.3f} s  {len(y) / SR:5.3f} s  peak {peak:6.2f} dBFS  "
              f"{len(syl)} syllables")
    json.dump(report, open(os.path.join(HERE, "LAUGH_ANALYSIS.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
