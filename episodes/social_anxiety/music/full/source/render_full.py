"""Render the full SOCIAL ANXIETY soundtrack (approved hook B, extended).

usage:  python3 render_full.py [--no-stems]
Writes ../SOCIAL_ANXIETY_B_FINAL.wav (48 kHz / 24-bit / stereo / 35 bars = 60.870 s, -14 LUFS, loops bar 35 -> 1),
../cues/SOCIAL_ANXIETY_B_FINAL_BEATS.json (every beat, section, cue, chord, interruption and placed note) and the
stems ../stems/*.flac (24-bit FLAC; they sum to premaster.flac).
Deterministic: the same command rebuilds bit-identical files.
"""
import os
import sys
import json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from dsp import SR, filt
from mix import master, dither24
from gw_mix import mix
from song import N, LENGTH
import sa_full_b as score

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, ".."))
TARGET = -14.0                      # the house full-track standard (the previews were -13)


def tone(x):
    # the shared mix-bus EQ of the house hooks: tighten 260 Hz, nothing harsh above 11 kHz
    x = filt(x, "peak", 260, 0.8, -1.2)
    x = filt(x, "highshelf", 11500, 0.7, -1.5)
    return x


def _groups(keys):
    """split the muffle keyframes into spans that start and end fully open (>= 17 kHz)."""
    out, cur = [], []
    for t, f in keys:
        cur.append((t, f))
        if len(cur) > 1 and f >= 17000:
            out.append(cur)
            cur = []
    return out


def muffle(x, keys, n_fft=2048, hop=256):
    """time-varying zero-phase low-pass (Butterworth magnitude, order 2.5) on the spans in `keys`;
    outside the spans the signal is untouched, and each span cross-fades in and out where it is fully open."""
    y = x.copy()
    freqs = np.fft.rfftfreq(n_fft, 1.0 / SR)
    win = np.hanning(n_fft + 1)[:-1]
    for g in _groups(keys):
        ts = np.array([k[0] for k in g])
        lf = np.log(np.array([k[1] for k in g]))
        a = max(0, int((ts[0] - 0.06) * SR))
        b = min(len(x), int((ts[-1] + 0.06) * SR))
        seg = np.pad(x[a:b], ((n_fft, n_fft), (0, 0)))
        acc = np.zeros_like(seg)
        wsum = np.zeros(len(seg))
        for i0 in range(0, len(seg) - n_fft, hop):
            tc = (a + i0 - n_fft + n_fft / 2) / SR
            fc = float(np.exp(np.interp(tc, ts, lf)))
            mask = 1.0 / np.sqrt(1.0 + (freqs / fc) ** 5)
            fr = seg[i0:i0 + n_fft] * win[:, None]
            sp = np.fft.rfft(fr, axis=0) * mask[:, None]
            acc[i0:i0 + n_fft] += np.fft.irfft(sp, n=n_fft, axis=0) * win[:, None]
            wsum[i0:i0 + n_fft] += win ** 2
        proc = acc[n_fft:-n_fft] / np.maximum(wsum[n_fft:-n_fft], 1e-6)[:, None]
        # cross-fade raw -> processed over the first 40 ms and back over the last 40 ms (both fully open there)
        L = b - a
        e = int(0.04 * SR)
        w = np.ones(L)
        w[:e] = np.linspace(0, 1, e)
        w[-e:] = np.linspace(1, 0, e)
        y[a:b] = x[a:b] * (1 - w[:, None]) + proc * w[:, None]
    return y


def render(stems=True):
    song = score.build()
    m, st = mix(song, score.MIX, score.DELAY)
    m = muffle(m, song.muffle_keys)
    st = {k: muffle(v, song.muffle_keys) for k, v in st.items()}
    out, info = master(m, TARGET, tone=tone, fade_out=score.FADE_OUT)
    out = dither24(out, seed=ord("B"))
    assert len(out) == N
    path = os.path.join(OUT, song.name + ".wav")
    sf.write(path, out, SR, subtype="PCM_24")
    meter = pyln.Meter(SR)
    info.update(file=os.path.basename(path), lufs=round(meter.integrated_loudness(out), 2),
                seconds=round(len(out) / SR, 4))
    os.makedirs(os.path.join(OUT, "cues"), exist_ok=True)
    beats, i = [], 0
    while True:
        t = song.t(i // 4, 4 * (i % 4))
        if t >= LENGTH - 1e-6:
            break
        beats.append(dict(i=i, t=round(t, 4), bar=i // 4 + 1, beat=i % 4 + 1, downbeat=i % 4 == 0,
                          frame60=int(round(t * 60))))
        i += 1
    meta = dict(title="WHAT SOCIAL ANXIETY FEELS LIKE : " + song.title, file=os.path.basename(path),
                bpm=song.bpm, key=song.key, swing_16th=song.swing, swing_8th=song.swing8, time_signature="4/4",
                first_downbeat_s=round(song.t0, 4), sample_rate=SR, bit_depth=24, channels=2,
                duration_s=round(LENGTH, 6), samples=N, bars=score.NB,
                beat_s=round(song.beat, 6), bar_s=round(song.bar, 6),
                title_accent_s=round(song.t(2, 0), 4), final_hit_s=round(song.final_t, 4),
                loop="bar 35 beat 4 (the loop's stutter) runs back into bar 1 at sample 0",
                interruptions=[dict(start=round(a, 4), end=round(b, 4), ms=round((b - a) * 1000))
                               for a, b in song.mutes],
                muffle=[dict(t=round(t, 4), cutoff_hz=f) for t, f in song.muffle_keys],
                sections=song.sections, chords=song.chords, cues=sorted(song.cues, key=lambda c: c["t"]),
                kicks=[round(t, 4) for t in sorted(song.kicks)], beats=beats,
                notes={k_: sorted(v, key=lambda z: z["t"]) for k_, v in song.notes.items()}, master=info)
    if stems:
        d = os.path.join(OUT, "stems")
        os.makedirs(d, exist_ok=True)
        for f in os.listdir(d):
            if f.endswith(".flac"):
                os.remove(os.path.join(d, f))
        pk = max([float(np.max(np.abs(m[:N])))] + [float(np.max(np.abs(y[:N]))) for y in st.values()])
        g = min(1.0, 0.89 / pk)
        for nm, y in st.items():
            sf.write(os.path.join(d, f"{nm}.flac"), y[:N] * g, SR, subtype="PCM_24")
        sf.write(os.path.join(d, "premaster.flac"), m[:N] * g, SR, subtype="PCM_24")
        info["stems_gain_db"] = round(20 * np.log10(g), 2)
    json.dump(meta, open(os.path.join(OUT, "cues", song.name + "_BEATS.json"), "w"), indent=1)
    print(json.dumps(info))
    return path, song


if __name__ == "__main__":
    render(stems="--no-stems" not in sys.argv)
