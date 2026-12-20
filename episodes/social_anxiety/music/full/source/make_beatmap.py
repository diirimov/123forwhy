"""Beat map of the full SOCIAL ANXIETY soundtrack, for the animation.

usage:  python3 make_beatmap.py
Reads   ../cues/SOCIAL_ANXIETY_B_FINAL_BEATS.json (the score's own log: every placed note, kick, cue, section,
        interruption) and ../stems/*.flac.
Writes  ../SOCIAL_ANXIETY_B_BEATMAP.json  bpm, grid, beats (with energy), bars, sections, chords, freezes,
                                          ranked accents, per-layer events (every note with pitch), 60 fps
                                          loudness envelopes of the mix and of each stem, verification
        ../SOCIAL_ANXIETY_B_BEATMAP.csv   one row per event (time, frame, layer, midi, vel)
        ../SOCIAL_ANXIETY_B_MARKERS.txt   Audacity label track (bars, sections, cues)
The score is code, so the event times are exact; this script also checks them against onsets measured in the
rendered stems and reports the match rate and the offsets (target: every event within 30 ms).
"""
import os
import json
import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, ".."))
NAME = "SOCIAL_ANXIETY_B_FINAL"
FPS = 60

# which stem to verify each event layer against, and the band that holds its attack
VERIFY = {"kick": ("kick", 30, 160), "pluck": ("pluck", 300, 6000), "lead": ("lead", 250, 5000),
          "bass": ("bass", 60, 900), "glock_giggle": ("glock", 1500, 9000), "pluck_echo": ("pluck_echo", 300, 6000),
          "clap": ("clap", 800, 6000)}


def env_db(y, sr, lo, hi, hop):
    sos = signal.butter(4, [lo, hi], "band", fs=sr, output="sos")
    b = signal.sosfiltfilt(sos, y)
    e = np.sqrt(np.convolve(b ** 2, np.ones(hop) / hop, "same")) + 1e-7
    return 20 * np.log10(e[::hop // 2])


def onset_near(edb, t, hop, sr, win=0.03):
    """time of the steepest rise of the band envelope within +-win of t (None if no real rise)."""
    step = (hop // 2) / sr
    d = np.diff(edb)
    a, b = int((t - win) / step), int((t + win) / step)
    a, b = max(a, 1), min(b, len(d) - 1)
    if b <= a:
        return None
    k = a + int(np.argmax(d[a:b]))
    if d[k] < 1.0:                 # less than 1 dB per 1 ms step: no attack here
        return None
    return (k + 0.5) * step


def main():
    meta = json.load(open(os.path.join(OUT, "cues", NAME + "_BEATS.json")))
    mix, sr = sf.read(os.path.join(OUT, NAME + ".wav"), always_2d=True)
    n = len(mix)
    dur = n / sr
    nfr = int(round(dur * FPS))
    stems = {f[:-5]: sf.read(os.path.join(OUT, "stems", f), always_2d=True)[0].mean(axis=1)
             for f in os.listdir(os.path.join(OUT, "stems")) if f.endswith(".flac")}

    # ---------------------------------------------------------------- 60 fps loudness envelopes (0..1)
    def env60(y):
        w = int(sr / FPS)
        v = np.array([np.sqrt(np.mean(y[i * w:(i + 1) * w] ** 2)) for i in range(nfr)])
        db = 20 * np.log10(v + 1e-7)
        top = np.percentile(db, 99)
        return np.round(np.clip((db - (top - 36)) / 36, 0, 1), 3).tolist()
    env = {"mix": env60(mix.mean(axis=1))}
    for k, y in stems.items():
        if k in ("premaster", "fx_voice"):
            continue
        if np.max(np.abs(y)) > 1e-4:
            env[k] = env60(y)

    # ---------------------------------------------------------------- beats with energy
    m = mix.mean(axis=1)
    beats = []
    for b in meta["beats"]:
        a = int(b["t"] * sr)
        e = int(min(n, a + meta["beat_s"] * sr))
        rms = 20 * np.log10(np.sqrt(np.mean(m[a:e] ** 2)) + 1e-9)
        beats.append(dict(b, energy_db=round(float(rms), 2)))
    bars = [dict(bar=i + 1, t=round(i * meta["bar_s"], 4), frame=int(round(i * meta["bar_s"] * FPS)))
            for i in range(meta["bars"])]

    # ---------------------------------------------------------------- events per layer
    events = {}
    for layer, notes in meta["notes"].items():
        events[layer] = [dict(t=x["t"], f=int(round(x["t"] * FPS)), p=x["midi"], d=x["dur"], v=x["vel"]) for x in notes]
    events["kick"] = [dict(t=t, f=int(round(t * FPS))) for t in meta["kicks"]]
    # claps / snares / hats are not in the note log: take them from the kit grid (beats 2 and 4, every 16th)
    stops = [(i["start"], i["end"]) for i in meta["interruptions"]]

    def audible(t, stem, lo, hi):
        y = stems.get(stem)
        if y is None:
            return False
        a = int(t * sr)
        seg = y[a:a + int(0.03 * sr)]
        return len(seg) and 20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-9) > -50
    clap = []
    for b in meta["beats"]:
        if b["beat"] in (2, 4) and audible(b["t"], "clap", 0, 0) and not any(a <= b["t"] < e for a, e in stops):
            clap.append(dict(t=b["t"], f=b["frame60"]))
    events["clap"] = clap

    # ---------------------------------------------------------------- freezes and accents
    freezes = []
    for c in meta["cues"]:
        if c["kind"] in ("STOP", "FREEZE") or (c["kind"] == "INTERRUPT" and "drops out" in c["label"]):
            end = {"STOP": c["t"] + meta["beat_s"], "FREEZE": c["t"] + 2 * meta["beat_s"]}.get(
                c["kind"], c["t"] + meta["beat_s"])
            freezes.append(dict(t=c["t"], end=round(end, 4), kind=c["kind"], label=c["label"]))
    accents = sorted([dict(t=c["t"], f=int(round(c["t"] * FPS)), kind=c["kind"], strength=c["strength"],
                           label=c["label"]) for c in meta["cues"] if c["strength"] >= 2],
                     key=lambda a: (-a["strength"], a["t"]))

    # ---------------------------------------------------------------- verification against the rendered stems
    verify = {}
    for layer, (stem, lo, hi) in VERIFY.items():
        if layer not in events or stem not in stems:
            continue
        hop = int(0.002 * sr)
        edb = env_db(stems[stem], sr, lo, hi, hop)
        offs, miss = [], 0
        for ev in events[layer]:
            t = ev["t"]
            if any(a - 0.004 <= t < e for a, e in stops) or t > dur - 0.02:
                continue
            o = onset_near(edb, t, hop, sr)
            if o is None:
                miss += 1
                continue
            offs.append((o - t) * 1000)
        if offs:
            o = np.array(offs)
            verify[layer] = dict(events=len(o) + miss, matched=len(o), match_rate=round(len(o) / (len(o) + miss), 3),
                                 median_ms=round(float(np.median(o)), 1), p95_abs_ms=round(float(np.percentile(np.abs(o), 95)), 1),
                                 within_30ms=round(float(np.mean(np.abs(o) <= 30)), 3))

    bm = dict(file=NAME + ".wav", bpm=meta["bpm"], beat=meta["beat_s"], bar=meta["bar_s"], s16=meta["beat_s"] / 4,
              swing=meta["swing_16th"], duration=round(dur, 6), frames60=nfr, bars_n=meta["bars"],
              title_accent=meta["title_accent_s"], final_hit=meta["final_hit_s"], loop=meta["loop"],
              bars=bars, beats=beats, sections=meta["sections"], chords=meta["chords"], freezes=freezes,
              interruptions=meta["interruptions"], muffle=meta["muffle"], accents=accents, cues=meta["cues"],
              events=events, env=env, verification=verify)
    json.dump(bm, open(os.path.join(OUT, "SOCIAL_ANXIETY_B_BEATMAP.json"), "w"))
    with open(os.path.join(OUT, "SOCIAL_ANXIETY_B_BEATMAP.csv"), "w") as f:
        f.write("time_s,frame60,layer,midi,dur_s,vel\n")
        rows = []
        for layer, evs in events.items():
            for e in evs:
                rows.append((e["t"], e["f"], layer, e.get("p", ""), e.get("d", ""), e.get("v", "")))
        for r in sorted(rows, key=lambda r: (r[0], r[2])):
            f.write(",".join(str(x) for x in r) + "\n")
    with open(os.path.join(OUT, "SOCIAL_ANXIETY_B_MARKERS.txt"), "w") as f:
        for b in bars:
            f.write(f"{b['t']:.6f}\t{b['t']:.6f}\tbar {b['bar']}\n")
        for c in meta["cues"]:
            if c["kind"] != "bar" and c["strength"] >= 2:
                f.write(f"{c['t']:.6f}\t{c['t']:.6f}\t{c['kind']}: {c['label']}\n")
    print(json.dumps(verify, indent=1))
    print("frames", nfr, "env layers", sorted(env))


if __name__ == "__main__":
    main()
