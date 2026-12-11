"""
Animation deliverables for THE BLACK DEATH, from work/score.json (written by render.py) and the rendered audio.

    python3 exports.py [MUSIC_DIR]

Writes into MUSIC_DIR:
  THE_BLACK_DEATH_BEATMAP.json        the film's clock: grid, beats (with energy), bars, sections, chords per beat,
                                      ranked accents/cues, freezes, every event per layer (melody notes with pitch)
  THE_BLACK_DEATH_BEATS.csv           every beat: time, bar, beat, downbeat, section, chord, energy, frame@30, frame@60
  THE_BLACK_DEATH_EVENTS.csv          every placed note / hit: time, layer, pitch, velocity, length, bar.step, frames
  THE_BLACK_DEATH_MARKERS_audacity.txt  sections + accents as an Audacity label track
  THE_BLACK_DEATH_ARRANGEMENT.mid     the arrangement as multitrack MIDI (136 BPM, swing baked into the timing)
  work/onset_check.txt                logged kick/bell times vs onsets detected in the rendered stems
"""
import csv
import json
import os
import sys

import mido
import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, ".."))
sys.path.insert(0, HERE)
import song_v2 as S  # noqa: E402

P = "THE_BLACK_DEATH_V2"
SR = 48000
NOTE = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"]


def nm(m):
    return None if m is None else f"{NOTE[m % 12]}{m // 12 - 1}"


def fr(t, fps):
    return int(round(t * fps))


def main():
    sc = json.load(open(os.path.join(D, "work", "score.json")))
    x, sr = sf.read(os.path.join(D, P + "_FINAL.wav"))
    mono = x.mean(1)
    env = np.sqrt(signal.lfilter([1], [1, -0.999], mono ** 2) * 0.001)
    sections = sc["sections"]

    def section_at(t):
        cur = sections[0]["name"]
        for s in sections:
            if t + 1e-6 >= s["time"]:
                cur = s["name"]
        return cur

    # ---------------------------------------------------------------- beats with energy
    beats = []
    rms = []
    for b in range(S.NBARS * 4):
        t = S.ts(b * 4)
        a = int(t * SR); e = int(min(len(mono), (t + S.BEAT) * SR))
        rms.append(np.sqrt(np.mean(mono[a:e] ** 2)))
    rms = np.array(rms); en = rms / rms.max()
    for b in range(S.NBARS * 4):
        t = S.ts(b * 4)
        bar = b // 4
        chs = sc["chords"].get(str(bar + 1), ["Gm"] * 4)
        beats.append(dict(t=round(t, 4), bar=bar + 1, beat=b % 4 + 1, downbeat=b % 4 == 0, section=section_at(t),
                          chord=chs[b % 4], energy=round(float(en[b]), 3), f30=fr(t, 30), f60=fr(t, 60)))

    # ---------------------------------------------------------------- events per layer
    by_layer = {}
    for e in sc["events"]:
        by_layer.setdefault(e["layer"], []).append(
            {k: v for k, v in dict(t=e["t"], p=e["midi"], note=nm(e["midi"]), v=e["vel"], d=e["dur"],
                                   bar=e["bar"], step=e["step"], label=e.get("label")).items() if v is not None})

    # ---------------------------------------------------------------- accents ranked for picture cuts
    rank = {"impact": 1, "final": 1, "section": 2, "freeze": 1, "stop": 2, "peak": 1, "hook": 2, "toll": 2, "theme": 2, "layer": 3,
            "bell": 3, "swell": 3, "fill": 3}
    acc = []
    seen = set()
    for a in sc["accents"]:
        key = (round(a["time"], 3), a["kind"], a["text"])
        if key in seen:
            continue
        seen.add(key)
        acc.append(dict(t=a["time"], kind=a["kind"], text=a["text"], rank=rank.get(a["kind"], 3),
                        bar=int(np.floor(a["time"] / S.BAR + 1e-3)) + 1, f60=fr(a["time"], 60)))
    acc.sort(key=lambda a: a["t"])
    # fill any stretch longer than 2.8 s with the bar downbeats inside it (the house sync-density rule)
    while True:
        ts_ = [a["t"] for a in acc if a["rank"] <= 3]
        d = np.diff(ts_)
        if d.max() <= 2.8:
            break
        i = int(np.argmax(d)); t0 = ts_[i]
        nb = int(np.floor(t0 / S.BAR + 1e-3)) + 1
        t = round(S.ts(S.at(nb)), 4)
        acc.append(dict(t=t, kind="phrase", text=f"phrase downbeat bar {nb + 1} ({section_at(t)})", rank=3,
                        bar=nb + 1, f60=fr(t, 60)))
        acc.sort(key=lambda a: a["t"])
    gaps = np.diff([a["t"] for a in acc if a["rank"] <= 3])
    freezes = [dict(start=round(S.ts(S.at(25, 8)), 4), end=round(S.ts(S.at(26)), 4), bar=26,
                    what="stop-time on beats 3-4 of bar 26: the band stops, a little bell rings alone, snare pickup"),
               dict(start=round(S.ts(S.at(35, 12)), 4), end=round(S.ts(S.at(36)), 4), bar=36,
                    what="kick drop on beat 4 of bar 36 (end of the hand-drum break) before the finale")]
    hooks = [dict(t=a["t"], bar=a["bar"], what=a["text"]) for a in acc if a["kind"] == "hook"]

    bm = dict(title="The Black Death (1347-1351) V2: the plague dance", file=P + "_FINAL.wav", bpm=S.BPM, time_signature="4/4",
              key="G Dorian (Phrygian Ab in the sinister turn)", swing_16th=S.SWING, beat_s=round(S.BEAT, 6),
              bar_s=round(S.BAR, 6), s16=round(S.S16, 6), bars=S.NBARS, duration_s=S.DURATION,
              frames_60fps=int(round(S.DURATION * 60)), frames_30fps=int(round(S.DURATION * 30)),
              loudness=dict(lufs=sc["lufs"], true_peak_dbtp=sc["true_peak_dbtp"]),
              grid_note="t(bar, step) = swung 16th grid: odd 16ths land at 53 % of the 8th. Bar n starts at (n-1)*bar_s.",
              sections=sections, chords_per_beat={b["t"]: b["chord"] for b in beats},
              beats=beats, downbeats=[b["t"] for b in beats if b["downbeat"]],
              hook_occurrences=hooks, freezes=freezes, accents=acc,
              accent_spacing=dict(max_gap_s=round(float(gaps.max()), 3), mean_gap_s=round(float(gaps.mean()), 3)),
              events=by_layer,
              layers_note="recorder = the hook (lead); gurdy = hurdy-gurdy accents an octave below; lute_lead = "
                          "plucked doubling; recorder2 = giggles / counter-hook / descant harmony; dulcimer = answers in "
                          "the hook's gaps and 16th arpeggios; bell = small bell accents; kick/clap/hands = drums")
    json.dump(bm, open(os.path.join(D, P + "_BEATMAP.json"), "w"), indent=1)

    with open(os.path.join(D, P + "_BEATS.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["time_s", "bar", "beat", "downbeat", "section", "chord", "energy", "frame_30fps", "frame_60fps"])
        for b in beats:
            w.writerow([f"{b['t']:.4f}", b["bar"], b["beat"], int(b["downbeat"]), b["section"], b["chord"],
                        b["energy"], b["f30"], b["f60"]])
    with open(os.path.join(D, P + "_EVENTS.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["time_s", "layer", "midi", "note", "velocity", "length_s", "bar", "step16", "label",
                    "frame_30fps", "frame_60fps"])
        for e in sc["events"]:
            w.writerow([f"{e['t']:.4f}", e["layer"], e["midi"] if e["midi"] is not None else "", nm(e["midi"]) or "",
                        e["vel"], e["dur"] if e["dur"] is not None else "", e["bar"], e["step"], e.get("label", ""),
                        fr(e["t"], 30), fr(e["t"], 60)])
    with open(os.path.join(D, P + "_MARKERS_audacity.txt"), "w") as f:
        for s in sections:
            f.write(f"{s['time']:.4f}\t{s['time']:.4f}\t[{s['name']}] {s['text']}\n")
        for a in acc:
            if a["kind"] != "section":
                f.write(f"{a['t']:.4f}\t{a['t']:.4f}\t{a['kind']}: {a['text']}\n")

    # ---------------------------------------------------------------- MIDI (swing baked in, 960 tpq at 136 BPM)
    tpq = 960
    sec2tick = lambda t: int(round(t / S.BEAT * tpq))
    mid = mido.MidiFile(ticks_per_beat=tpq)
    meta = mido.MidiTrack(); mid.tracks.append(meta)
    meta.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(S.BPM), time=0))
    meta.append(mido.MetaMessage("time_signature", numerator=4, denominator=4, time=0))
    meta.append(mido.MetaMessage("key_signature", key="Gm", time=0))
    last = 0
    for s in sections:
        tk = sec2tick(s["time"]); meta.append(mido.MetaMessage("marker", text=s["name"], time=tk - last)); last = tk
    programs = {"recorder": 74, "recorder2": 74, "gurdy": 110, "lute_lead": 24, "lute": 24, "fiddle": 40,
                "dulcimer": 15, "bell": 14, "carillon": 14, "bass": 33}
    layers = {}
    for layer, t, d, m, v in sc["midi"]:
        layers.setdefault(layer, []).append((t, d, int(m), v))
    drum_map = {"kick": 36, "clap": 39}
    ch = 0
    for layer, notes in layers.items():
        tr = mido.MidiTrack(); mid.tracks.append(tr)
        tr.append(mido.MetaMessage("track_name", name=layer, time=0))
        c = ch % 15; c = c + 1 if c >= 9 else c; ch += 1
        tr.append(mido.Message("program_change", program=programs.get(layer, 0), channel=c, time=0))
        evs = []
        for t, d, m, v in notes:
            vel = int(np.clip(round(30 + 90 * min(v, 1.2) / 1.2), 1, 127))
            evs.append((sec2tick(t), 1, m, vel)); evs.append((sec2tick(t + d), 0, m, 0))
        evs.sort(key=lambda e: (e[0], e[1]))
        last = 0
        for tk, on, m, vel in evs:
            tr.append(mido.Message("note_on" if on else "note_off", note=m, velocity=vel, channel=c, time=tk - last))
            last = tk
    dr = mido.MidiTrack(); mid.tracks.append(dr)
    dr.append(mido.MetaMessage("track_name", name="drums (GM channel 10)", time=0))
    evs = []
    for e in sc["events"]:
        if e["layer"] in ("kick", "clap"):
            k = drum_map[e["layer"]]
            evs.append((sec2tick(e["t"]), 1, k, int(np.clip(40 + 80 * e["vel"], 1, 127))))
            evs.append((sec2tick(e["t"]) + 60, 0, k, 0))
    evs.sort(key=lambda e: (e[0], e[1])); last = 0
    for tk, on, k, vel in evs:
        dr.append(mido.Message("note_on" if on else "note_off", note=k, velocity=vel, channel=9, time=tk - last))
        last = tk
    mid.save(os.path.join(D, P + "_ARRANGEMENT.mid"))

    # ---------------------------------------------------------------- onset check (logged vs rendered)
    import librosa
    lines = []

    def check(stem, layers, label, fmin, fmax):
        y, _ = sf.read(os.path.join(D, "stems", stem))
        y = signal.sosfiltfilt(signal.butter(4, [fmin, fmax], "band", fs=SR, output="sos"), y.mean(1))
        hop = 96                                                    # 2 ms
        on = librosa.onset.onset_detect(y=y.astype(np.float32), sr=SR, hop_length=hop, backtrack=True,
                                        units="time", delta=0.03, wait=20)
        logged = [ev["t"] for ev in sc["events"] if ev["layer"] in layers]
        d = np.array([(on[np.argmin(np.abs(on - t))] - t) * 1000 for t in logged])
        hit = np.abs(d) <= 30
        lines.append(f"{label}: {len(logged)} logged, {hit.mean() * 100:.0f} % matched by an audio onset within 30 ms "
                     f"(spectral-flux onsets, {fmin}-{fmax} Hz, backtracked); matched offset median "
                     f"{np.median(d[hit]):+.1f} ms, 95 % within {np.percentile(np.abs(d[hit]), 95):.1f} ms")

    check("BD2_STEM_01_DRUMS.wav", ("kick",), "kick", 30, 200)
    check("BD2_STEM_07_BELLS.wav", ("bell",), "bells", 150, 3000)
    check("BD2_STEM_04_LEAD.wav", ("recorder",), "recorder (hook) notes", 400, 4000)
    lines.append(f"accents (rank<=3): {len([a for a in acc if a['rank'] <= 3])}, max gap {gaps.max():.2f} s, "
                 f"mean gap {gaps.mean():.2f} s")
    open(os.path.join(D, "work", "onset_check.txt"), "w").write("\n".join(lines) + "\n")
    print("\n".join(lines))
    print("exports written to", D)


if __name__ == "__main__":
    main()
