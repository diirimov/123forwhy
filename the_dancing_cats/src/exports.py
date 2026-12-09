"""Write the sync/timing deliverables: shot beat map (JSON + CSV), SRT subtitles, timing sheet (MD + CSV)."""
import csv
import json
import os
from render import SUBS, N_FRAMES, TITLE_T0, ROOT  # noqa: E402  (before fx: the soundtrack folder also has a render.py)
import fx as F
from engine import FPS
from common import SHOTS

EXP = os.path.join(ROOT, "export")
SECTIONS = [("HOOK_INTRO", 0.0, 3.5333), ("ENTRANCE", 3.5333, 10.6), ("DEVELOPMENT", 10.6, 24.7333), ("DARK_VARIATION", 24.7333, 35.3333),
            ("INTENSIFY", 35.3333, 49.4667), ("CLIMAX_HOOK", 49.4667, 60.0667), ("RESOLUTION", 60.0667, 64.6)]
SHOT_NOTES = {
    "S01": "Low cat-cam; tabby head-snap on the opening odaiko", "S02": "Woman, child, fisherman notice; blurred cat circling fg",
    "S03": "DROP 3.533: man loses control of his body, neighbours recoil, cat convulsing", "S04": "Bay reveal, crane down from sky, factory smoke",
    "S05": "Dock catch; fish thrash on shamisen hook accents", "S06": "Cats eat the catch; one lifts its head, trembling",
    "S07": "Cat circles, falls on the beat (lt 1.06)", "S08": "Alley: three cats spinning under the lantern",
    "S09": "Cat face close-up, tremor on shime/chu/odaiko", "S10": "Neighbours stare; cat spinning out of focus",
    "S11": "Old woman close-up; mother yanks child back", "S12": "Family meal, warm; father's hand starts to shake",
    "S13": "Chopsticks shaking, rice falling", "S14": "Bowl slips at 23.85 (kick dropout + taiko fill)",
    "S15": "Mode shift 24.733: he tries to stand and falls; warm grade drains to sick", "S16": "Sick street: man carried on a door; cat cries at mew 27.88",
    "S17": "Clinic waiting room fills", "S18": "Doctor holds trembling hand; cat on the sill cries at mew 30.917",
    "S19": "Corridor: patient supported by a nurse", "S20": "Doctor with the chart, overwhelmed",
    "S21": "INTENSIFY 35.333: investigators examine fish", "S22": "Water sample jar", "S23": "Underwater, fish swimming wrong",
    "S24": "Outfall plume under water", "S25": "Factory over the bay, outfall pouring",
    "S26": "Half-bar montage: outfall > small fish > catch > cat eats > man eats > cat eye; darkens in the gap 49.10-49.467",
    "S27": "CLIMAX 49.467: mercury drop lands, nerve networks light and misfire on taiko", "S28": "Mother holds her shaking daughter (gray)",
    "S29": "Empty gray street; cat lying still", "S30": "Silent gray bay", "S31": "Black cat alone on the seawall",
    "S32": "Final impact 60.067: empty seawall, title 水俣病 / Minamata Disease, fade out",
}


def fr(t):
    return int(t * FPS + 0.5)


def main():
    os.makedirs(EXP, exist_ok=True)
    shots = []
    for s in SHOTS:
        sid = s["name"].split()[0]
        t1 = min(s["t1"], N_FRAMES / FPS)
        shots.append(dict(id=sid, name=s["name"][len(sid) + 1:], start_s=round(s["t0"], 4), end_s=round(t1, 4),
                          start_frame=fr(s["t0"]), end_frame=fr(t1), bars=round((t1 - s["t0"]) / F.BAR, 3),
                          grade=s["grade"] if isinstance(s["grade"], str) else "warm->sick", note=SHOT_NOTES.get(sid, "")))
    # montage sub-cuts
    m0 = next(s for s in SHOTS if s["name"].startswith("S26"))["t0"]
    montage = [dict(cut=i + 1, start_s=round(m0 + i * F.BAR / 2, 4), start_frame=fr(m0 + i * F.BAR / 2),
                    content=["outfall", "small fish in the murk", "dead-eyed catch", "cat eats the fish", "man eats the fish", "cat eye, pupil blowing open"][i])
               for i in range(6)]
    ev = F._events()
    accents = {k: [dict(t=round(x, 4), frame=fr(x)) for x in ev[k]] for k in ("odaiko", "chu", "kick", "hook_acc", "mew")}
    beats = [dict(beat=i, bar=i // 4, t=round(i * F.BEAT, 4), frame=fr(i * F.BEAT)) for i in range(int(64.6 / F.BEAT) + 1)]
    data = dict(fps=FPS, tempo_bpm=round(60 / F.BEAT, 4), frames=N_FRAMES, duration_s=N_FRAMES / FPS,
                bar_s=round(F.BAR, 6), beat_s=round(F.BEAT, 6), sections=[dict(name=n, start_s=a, end_s=b, start_frame=fr(a)) for n, a, b in SECTIONS],
                shots=shots, montage_cuts=montage,
                key_sync=[dict(t=3.5333, what="drop / S03 flash"), dict(t=23.85, what="bowl slips (taiko fill)"), dict(t=24.7333, what="mode shift / S15"),
                          dict(t=27.88, what="mew: street cat"), dict(t=30.917, what="mew: cat at the clinic window"),
                          dict(t=49.10, what="gap darkening begins"), dict(t=49.4667, what="climax hit / mercury"),
                          dict(t=60.0667, what="final impact / title shot"), dict(t=TITLE_T0, what="title in")],
                accents_used=accents, beats=beats)
    json.dump(data, open(os.path.join(EXP, "THE_DANCING_CATS_shot_beatmap.json"), "w"), indent=1, ensure_ascii=False)
    with open(os.path.join(EXP, "THE_DANCING_CATS_shots.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(shots[0].keys())); w.writeheader(); w.writerows(shots)

    def ts(t):
        ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
    with open(os.path.join(EXP, "THE_DANCING_CATS_subtitles.srt"), "w") as f:
        rows = SUBS + [(TITLE_T0, N_FRAMES / FPS, "水俣病 — Minamata Disease\nKumamoto, Japan · 1956")]
        for i, (a, b, s) in enumerate(rows, 1):
            f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{s}\n\n")
    with open(os.path.join(EXP, "THE_DANCING_CATS_timing_sheet.csv"), "w", newline="") as f:
        w = csv.writer(f); w.writerow(["start_s", "end_s", "start_frame", "end_frame", "on_screen_s", "voiced", "text", "shot"])
        for a, b, s in SUBS:
            sh = next(x for x in shots if x["start_s"] <= a + 0.05 < x["end_s"] + 1e-6)["id"]
            w.writerow([a, b, fr(a), fr(b), round(b - a, 2), "yes" if a < 5 else "no", s, sh])
    md = ["# THE DANCING CATS / MINAMATA 1956 — timing sheet", "",
          f"1080x1920, {FPS} fps, {N_FRAMES} frames ({N_FRAMES / FPS:.2f} s). Tempo {60 / F.BEAT:.3f} BPM; bar = {F.BAR:.4f} s "
          f"= {F.BAR * FPS:.0f} frames; beat = {F.BEAT * FPS:.1f} frames. Cuts land on bar lines.", "",
          "## Sections", "", "| section | start s | frame |", "|---|---|---|"]
    md += [f"| {n} | {a:.3f} | {fr(a)} |" for n, a, b in SECTIONS]
    md += ["", "## Shots", "", "| shot | start s | end s | frames | grade | what happens |", "|---|---|---|---|---|---|"]
    md += [f"| {s['id']} | {s['start_s']:.3f} | {s['end_s']:.3f} | {s['start_frame']}–{s['end_frame']} | {s['grade']} | {s['note']} |" for s in shots]
    md += ["", "## Montage cuts (S26, half-bar)", "", "| cut | start s | frame | content |", "|---|---|---|---|"]
    md += [f"| {m['cut']} | {m['start_s']:.3f} | {m['start_frame']} | {m['content']} |" for m in montage]
    md += ["", "## Subtitles", "", "| start s | end s | frames | text |", "|---|---|---|---|"]
    md += [f"| {a:.2f} | {b:.2f} | {fr(a)}–{fr(b)} | {s}{' *(voiced)*' if a < 5 else ''} |" for a, b, s in SUBS]
    md += [f"| {TITLE_T0:.2f} | {N_FRAMES / FPS:.2f} | {fr(TITLE_T0)}–{N_FRAMES} | 水俣病 / MINAMATA DISEASE / Kumamoto, Japan · 1956 |"]
    open(os.path.join(EXP, "THE_DANCING_CATS_timing_sheet.md"), "w").write("\n".join(md) + "\n")
    print(len(shots), "shots;", len(SUBS), "subtitles")


if __name__ == "__main__":
    main()
