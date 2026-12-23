"""python3 render_full.py [--stems DIR] -> ../47_RONIN_MUSIC_FINAL.wav + ../47_RONIN_MUSIC_FINAL_BEATMAP.json. Needs VCSL_DIR."""
import os, sys, json
import soundfile as sf, pyloudnorm as pyln
from dsp import SR, filt
from kz_master import master, dither24
from gw_mix import mix
import march_full as M
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
def tone(x): return filt(filt(x, "peak", 260, .8, -1.2), "highshelf", 11500, .7, -1.0)
s = M.build(); m, st = mix(s, M.MIX, M.DELAY); out, info = master(m, s.N, float(os.environ.get("LUFS", -12.5)), tone=tone, fade_out=.25)
sf.write(f"{OUT}/{s.name}.wav", dither24(out, seed=ord("2")), SR, subtype="PCM_24"); info["lufs"] = round(pyln.Meter(SR).integrated_loudness(out), 2)
json.dump(dict(title=s.title, file=s.name + ".wav", bpm=s.bpm, key=s.key, swing_16th=s.swing, beat_s=s.beat, bar_s=s.bar, duration_s=s.length, final_hit_s=round(s.final_t, 4), sections=s.sections,
     beats=[round(i * s.beat, 4) for i in range(int(s.length / s.beat) + 1)], downbeats=[round(i * s.bar, 4) for i in range(35)], kicks=[round(t, 4) for t in sorted(s.kicks)], cues=sorted(s.cues, key=lambda c: c["t"]), notes=s.notes, master=info), open(f"{OUT}/{s.name}_BEATMAP.json", "w"), indent=1)
if "--stems" in sys.argv:
    d = sys.argv[sys.argv.index("--stems") + 1]; os.makedirs(d, exist_ok=True)
    for n, y in dict(st, premaster=m).items(): sf.write(f"{d}/{n}.wav", y[:s.N], SR, subtype="FLOAT")
print(json.dumps(info))
