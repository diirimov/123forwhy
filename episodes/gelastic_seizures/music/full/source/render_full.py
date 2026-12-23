"""python3 render_full.py -> ../GELASTIC_SEIZURES_FULL_SOUNDTRACK.wav (48/24, exactly 60.000 s, loops), the instrumental,
the laughter stem (same gain, no music), the beat map JSON and the insertion-point sheet."""
import csv, json, os, sys
import full_score as F
import numpy as np, soundfile as sf, pyloudnorm as pyln
from dsp import SR
import mix as M
from cp_mix import mix
from render_gs import tone
N = 60 * SR
OUT = os.path.normpath(os.path.join(F.HERE, ".."))
TARGET = -12.0


def wrap(x):
    y = x[:N].copy(); t = x[N:]; y[:len(t)] += t          # tails of bar 34 ring over bar 1
    return y


def loop_master(x):
    """Master the loop inside its own repetition, so every envelope at 0 s is what it is at 60 s. Same chain as the previews."""
    from dsp import butter, compressor_gain, limiter_gain, db
    met = pyln.Meter(SR)
    pad = 4 * SR
    z = np.concatenate([x[-pad:], x, x[:pad]])
    z = tone(butter(z, "high", 26, order=2))
    z = z * db(-18.0 - met.integrated_loudness(z[pad:-pad]))
    glue = compressor_gain(np.abs(z).max(1), -12.0, 1.7, .02, .16, knee=8.0)
    pre = 1.0
    for _ in range(6):
        y = z * (glue * pre)[:, None]
        lim = limiter_gain(y, ceiling_db=M.CEILING - .15)
        o = (y * lim[:, None])[pad:-pad]
        pre *= db(TARGET - met.integrated_loudness(o))
    g = (glue * pre * lim)[pad:-pad]
    return o, g, dict(limiter_gr_db=round(float(-20 * np.log10(lim.min())), 2))


if __name__ == "__main__":
    s = F.full()
    laugh = {k: v for k, v in s.tracks.items() if k.startswith("laugh")}
    m, st = mix(s, F.MIX, F.DELAY)
    out, g, info = loop_master(wrap(m))
    sf.write(f"{OUT}/{s.name}.wav", M.dither24(out, 1), SR, subtype="PCM_24")
    ls = sum(wrap(v) for k, v in st.items() if k.startswith("laugh") or k == "fx_voice")
    from dsp import butter
    mids = tone(butter(ls, "high", 26, order=2)) * g[:, None]
    sf.write(f"{OUT}/stems/LAUGHTER_STEM.wav", mids * .999, SR, subtype="PCM_24")
    d = os.environ.get("GS_STEMS")
    if d:
        os.makedirs(d + "/full", exist_ok=True)
        for k, v in st.items(): np.save(f"{d}/full/{k}.npy", wrap(v).astype(np.float32))
    for k in laugh: del s.tracks[k]
    m2, _ = mix(s, F.MIX, F.DELAY)
    o2, _, _ = loop_master(wrap(m2))
    sf.write(f"{OUT}/stems/INSTRUMENTAL_NO_LAUGH.wav", M.dither24(o2, 2), SR, subtype="PCM_24")
    bt = 60 / s.bpm
    beats = [dict(t=round(i * bt, 4), bar=i // 4 + 1, beat=i % 4 + 1) for i in range(136)]
    json.dump(dict(title=s.title, bpm=s.bpm, bars=34, duration=60.0, key=s.key, swing_16th=s.swing, sections=s.sections, chords=s.chords, beats=beats,
                   kicks=[round(float(t), 4) for t in s.kicks], laughs=s.laughs, notes=s.notes, master=info), open(f"{OUT}/BEATMAP.json", "w"), indent=0)
    with open(f"{OUT}/LAUGH_INSERTION_POINTS.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow(["start_s", "end_s", "bar", "beat", "syllables", "attack_times_s", "moment"])
        lab = {round(c["t"], 4): c["label"] for c in s.cues if c["kind"] == "LAUGH"}
        for l in sorted(s.laughs, key=lambda l: l["t_start"]):
            b = l["t_start"] / bt
            w.writerow([l["t_start"], l["t_end"], int(b // 4) + 1, round(b % 4 + 1, 2), len(l["syllables"]), " ".join(map(str, l["syllables"])), lab.get(round(l["t_start"], 4), "")])
    print(info, "LUFS", round(pyln.Meter(SR).integrated_loudness(out), 2))
