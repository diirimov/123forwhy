"""THE DEAD QUEEN'S DANCE -- BPM / beat / event map (JSON + CSV + Markdown)."""
import os, json, csv
import common as C


def write(out, name, sections, events, kicks, snares, hooks, lu, tp, stem_info):
    nb = C.NBARS * 4 + 1
    beats = []
    for b in range(nb):
        t = b * C.BEAT
        beats.append(dict(i=b, t=round(t, 4), bar=b // 4 + 1, beat=b % 4 + 1, downbeat=(b % 4 == 0),
                          frame30=int(round(t * 30)), frame60=int(round(t * 60))))
    bounds = [s[0] for s in sections] + [C.NBARS]
    secs = []
    for (bar, nm, desc), nxt in zip(sections, bounds[1:]):
        secs.append(dict(name=nm, bars=f"{bar + 1}-{nxt}", start=round(C.bt(bar), 3),
                         end=round(C.bt(nxt) if nxt < C.NBARS else C.LOOP_POINT, 3), description=desc))
    evs = sorted(set(events))
    js = dict(
        title="THE DEAD QUEEN'S DANCE (1863)", file=name + ".wav", bpm=C.BPM, key="C# minor (harmonic)",
        time_signature="4/4", sample_rate=48000, bit_depth=24, channels=2,
        duration_s=C.TOTAL, bars=C.NBARS, beat_s=round(C.BEAT, 6), bar_s=round(C.BAR, 6),
        first_downbeat_s=0.0, loop_point_s=round(C.LOOP_POINT, 4),
        swing="off-16ths pushed late (53 %); beats and 8ths are exactly on the grid",
        loudness_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2),
        notes=("Beat i is at i * 60/142 s exactly. Bar n starts at (n-1) * 1.690141 s. frame30/frame60 = frame index "
               "at 30/60 fps. Events strength 3 = biggest sync points (drops, stops, loop). Loop: cut at loop_point_s "
               "and jump to 0.0; the ring-out after it is only for a non-looping ending."),
        sections=secs,
        hook_phrases=[dict(t=round(t, 4), label=l, frame60=int(round(t * 60))) for t, l in hooks],
        events=[dict(t=t, kind=k, label=l, strength=s, frame60=int(round(t * 60))) for t, k, l, s in evs],
        kicks=sorted(set(round(k, 4) for k in kicks)),
        claps=sorted(set(round(k, 4) for k in snares)),
        beats=beats,
        stems=stem_info,
    )
    base = os.path.join(out, "THE_DEAD_QUEENS_DANCE_BEATMAP")
    json.dump(js, open(base + ".json", "w"), indent=1)
    with open(base + "_beats.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["beat_index", "time_s", "bar", "beat", "downbeat", "frame30", "frame60", "section"])
        for b in beats:
            sec = [s["name"] for s in secs if s["start"] <= b["t"] + 1e-6][-1] if b["t"] < C.LOOP_POINT else "loop"
            w.writerow([b["i"], f"{b['t']:.4f}", b["bar"], b["beat"], int(b["downbeat"]), b["frame30"], b["frame60"], sec])
    L = [f"# {js['title']}: BPM & beat map", "",
         f"**{js['bpm']:.0f} BPM**, {js['key']}, 4/4. Beat = {js['beat_s']:.6f} s, bar = {js['bar_s']:.6f} s. "
         f"{js['bars']} bars to the loop point at **{js['loop_point_s']:.3f} s**, file {js['duration_s']:.2f} s "
         f"(ring-out). Master {js['loudness_lufs']} LUFS integrated, {js['true_peak_dbtp']} dBTP.", "",
         "Beat *i* is at *i* × 60/142 s exactly (first downbeat 0.000 s). All beats are in `_beats.csv` and the JSON.",
         "", "## Sections", "", "| Section | Bars | Start (s) | End (s) | What happens |", "|---|---|---|---|---|"]
    for s in secs:
        L.append(f"| {s['name']} | {s['bars']} | {s['start']:.3f} | {s['end']:.3f} | {s['description']} |")
    L += ["", "## Key sync points (strength 2-3)", "", "| Time (s) | Frame @60 | Kind | Event |", "|---|---|---|---|"]
    for e in js["events"]:
        if e["strength"] >= 2:
            L.append(f"| {e['t']:.3f} | {e['frame60']} | {e['kind']} | {e['label']} |")
    L += ["", "## Stems", "", "Post-fader, pre-limiter, at the master's gain with one common trim "
          f"({stem_info.get('_common_trim_db', 0)} dB): summed, they rebuild the mix (minus the final limiter).", ""]
    for k, v in stem_info.items():
        if not k.startswith("_"):
            L.append(f"- `DQD_{k}.wav`: {', '.join(v['members'])} (peak {v['peak_dbfs']} dBFS)")
    open(base + ".md", "w").write("\n".join(L) + "\n")
