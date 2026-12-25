"""python3 beatmap_csv.py: ../beatmaps/*_BEATMAP.json -> a table of every beat (time, bar, beat, section, event) for people and spreadsheets"""
import csv, glob, json
for p in sorted(glob.glob("../beatmaps/*.json")):
    c = json.load(open(p)); six = c["seconds_per_bar"] / 16
    with open(p.replace(".json", ".csv"), "w", newline="") as f:
        w = csv.writer(f); w.writerow(["beat", "time_s", "bar", "beat_in_bar", "section", "event"])
        for b in c["beats"]:
            s = next((s["name"] for s in c["sections"] if s["t0"] - .01 <= b["t"] < s["t1"] - .01), ""); q = "; ".join(("%s%s" % ("(%.2f s) " % k["t"] if abs(k["t"] - b["t"]) > .02 else "", k["what"])) for k in c["cues"] if b["t"] - .01 <= k["t"] < b["t"] + 4 * six - .01); w.writerow([b["n"], "%.3f" % b["t"], b["bar"], b["beat"], s, q])
