#!/usr/bin/env python3
"""THE CHRISTMAS TRUCE -- approved soundtrack -> data/beatmap.json (the film's clock, English Sweat engine format).

Events come from the score itself (the soundtrack's own sync export: every placed note), envelopes are measured
from the delivered stems and the master at 60 fps. Clap events are aliased to the snare/clap layer the engine uses.
"""
import json, os, numpy as np, soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MUS = os.path.join(ROOT, "..", "music")
J = json.load(open(os.path.join(MUS, "CHRISTMAS_WITHOUT_WAR_BEATMAP.json")))
WAV = os.path.join(MUS, "CHRISTMAS_WITHOUT_WAR_FINAL.wav")
info = sf.info(WAV); SR = info.samplerate
DUR = info.frames / SR
FPS = 60; NF = int(round(DUR * FPS)); HOP = SR // FPS

ev = {k: sorted(round(float(x), 4) for x in v) for k, v in J["events"].items()}
ev["beat"] = [b["time"] for b in J["beats"]]
ev["downbeat"] = [round(i * J["bar_seconds"], 4) for i in range(J["bars"] + 1)]
# 2 and 4 of every groove bar = the backbeat claps (the score's clap layer)
mel = [{"t": m["time"], "d": m["dur"], "m": m["midi"], "n": m["note"], "bar": m["bar"], "step": m["step"]} for m in J["melody"]]

def env(x):
    x = x[:NF * HOP] if len(x) >= NF * HOP else np.pad(x, (0, NF * HOP - len(x)))
    d = 20 * np.log10(np.sqrt(np.mean(x.reshape(NF, HOP) ** 2, axis=1) + 1e-12))
    pk = np.percentile(d, 99.5)
    return [round(float(v), 3) for v in np.clip((d - (pk - 36)) / 36, 0, 1) ** 1.5]
STEMS = {"drums": "01_DRUMS", "perc": "02_PERCUSSION_SLEIGH", "bass": "03_BASS", "lead": "04_LEAD_FLUTE_VIOLIN",
         "bells": "05_BELLS_CELESTA_GLOCK", "acc": "06_ACCORDION_PIZZ", "str": "07_ORCHESTRAL_STRINGS"}
E = {"full": env(sf.read(WAV)[0].mean(1))}
for k, n in STEMS.items():
    E[k] = env(sf.read(os.path.join(MUS, "stems", f"CTW_STEM_{n}.wav"))[0].mean(1))
E["low"], E["mid"], E["high"] = E["bass"], E["lead"], E["bells"]

out = dict(source="CHRISTMAS_WITHOUT_WAR_FINAL.wav (approved, unchanged)", bpm=J["bpm"], measured_bpm=J["bpm"],
           beat=J["beat_seconds"], bar=J["bar_seconds"], s16=J["sixteenth_seconds"], swing=J["swing_16th"], fps=FPS,
           duration=round(DUR, 4), frames=NF, bars=J["bars"], musicEnd=J["music_end_seconds"], finalHit=J["final_hit_seconds"],
           sections=J["sections"], cues=J["cues"], stops=J["stops"], accents=J["accents"], events=ev, melody=mel, env=E)
json.dump(out, open(os.path.join(ROOT, "data", "beatmap.json"), "w"), separators=(",", ":"))
print("frames", NF, "duration", round(DUR, 4), "events", {k: len(v) for k, v in ev.items()})
