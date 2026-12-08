"""KURU V2 -- sync sheet for the animation (beats, sections, events incl. every laugh), JSON + Markdown."""
import os, json
import common as C


def write(out, name, sections, events, kicks, lu, tp):
    beats = [dict(i=b, t=round(b * C.BEAT, 4), bar=b // 4 + 1, beat=b % 4 + 1, downbeat=(b % 4 == 0),
                  frame60=int(round(b * C.BEAT * 60))) for b in range(C.NBARS * 4 + 1)]
    secs = []
    bounds = [s[0] for s in sections] + [C.NBARS]
    for (bar, nm, desc), nxt in zip(sections, bounds[1:]):
        secs.append(dict(name=nm, bar_start=bar + 1, bar_end=max(bar + 1, nxt), start=round(C.bt(bar), 3),
                         end=round(C.bt(nxt) if nxt < C.NBARS else C.bt(C.NBARS), 3), description=desc))
    best = {}
    for t, k, l, st in sorted(set(events)):        # one entry per (time, kind): keep the most specific label
        key = (round(t, 3), k)
        if key not in best or len(l) > len(best[key][2]) or st > best[key][3]:
            best[key] = (t, k, l, max(st, best.get(key, (0, 0, "", 0))[3]))
    evs = sorted(best.values())
    js = dict(title="KURU - THE LAUGHING DEATH (V2: Dark Jungle Dance)", file=name + ".wav", bpm=C.BPM, key="D minor",
              time_signature="4/4", swing_16th=C.SWING, sample_rate=48000, bit_depth=24, channels=2,
              duration_s=C.TOTAL, bars=C.NBARS, beat_s=round(C.BEAT, 6), bar_s=round(C.BAR, 6),
              loudness_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2),
              notes="Beat i is at i*60/140 s exactly (the shuffle only moves off-16ths). Bar n starts at (n-1)*1.714286 s. "
                    "frame60 = frame number at 60 fps. Laugh events mark the ATTACK of the laugh (where it is heard). "
                    "Strength 3 = biggest sync points.",
              sections=secs,
              events=[dict(t=t, kind=k, label=l, strength=s, frame60=int(round(t * 60))) for t, k, l, s in evs],
              laughs=sorted(set(round(t, 4) for t in C.LAUGH_HITS)),
              kicks=sorted(set(round(k, 4) for k in kicks)), beats=beats)
    with open(os.path.join(out, name + "_SYNC.json"), "w") as f:
        json.dump(js, f, indent=1)
    L = [f"# {js['title']}: sync sheet", "",
         f"{js['bpm']:.0f} BPM, {js['key']}, 4/4; beat = {js['beat_s']:.6f} s, bar = {js['bar_s']:.6f} s; "
         f"{js['bars']} bars + ring-out = {js['duration_s']:.3f} s. Master {js['loudness_lufs']} LUFS, {js['true_peak_dbtp']} dBTP.", "",
         "## Sections", "", "| Section | Bars | Start (s) | End (s) | What happens |", "|---|---|---|---|---|"]
    for s in secs:
        L.append(f"| {s['name']} | {s['bar_start']}-{s['bar_end']} | {s['start']:.3f} | {s['end']:.3f} | {s['description']} |")
    L += ["", "## Sync events (strength 2-3)", "", "| Time (s) | Frame @60 | Kind | Event |", "|---|---|---|---|"]
    for e in js["events"]:
        if e["strength"] >= 2:
            L.append(f"| {e['t']:.3f} | {e['frame60']} | {e['kind']} | {e['label']} |")
    L += ["", "Every beat, kick and laugh onset is in the JSON."]
    open(os.path.join(out, name + "_SYNC.md"), "w").write("\n".join(L) + "\n")
