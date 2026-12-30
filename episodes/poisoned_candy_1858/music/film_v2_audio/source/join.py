"""python3 join.py DRAFT_DIR
The V2 audio = the new two-bar opening (render.py v3 --tmp DRAFT_DIR: same tune, same desk, same master, new line, no pick-up beat)
             + the APPROVED recording from its drop on, sample for sample, moved 21176 samples (one beat) earlier.
The join is an 8 ms crossfade that ends 4 ms before the drop, where the opening has already drawn back."""
import json, os, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from render import codec_safe, SR
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); OLD = os.path.normpath(OUT + "/../previews_v2")
NAME = "POISONED_CANDY_V3_FILM_V2"; OLDN = "POISONED_CANDY_V3_SWEET_LITTLE_DEATH_SET2"
beat = 60 / 136; SHIFT = int(round(beat * SR)); D = 8 * beat; Z = 15 * SR
new = sf.read(f"{sys.argv[1]}/continuous/POISONED_CANDY_V3_FILM_V2_INTRO_CONTINUOUS.wav")[0]
old = sf.read(f"{OLD}/continuous/{OLDN}_CONTINUOUS.wav")[0][SHIFT:]
j = int((D - .004) * SR); k = int(.008 * SR)
y = old[:Z].copy(); y[:j - k] = new[:j - k]
u = np.linspace(0, 1, k)[:, None]; y[j - k:j] = new[j - k:j] * np.cos(u * np.pi / 2) + old[j - k:j] * np.sin(u * np.pi / 2)
safe, before = codec_safe(y)
print("aac true peak before the check %.2f dB; samples changed after the drop: %d" % (before, int((np.abs(safe[j:] - y[j:]).max(1) > 1e-7).sum())))
sf.write(f"{OUT}/{NAME}.wav", safe, SR, subtype="PCM_24")
app = sf.read(f"{OLD}/{OLDN}.wav")[0][SHIFT:]; n = min(len(app), Z)
fin = sf.read(f"{OUT}/{NAME}.wav")[0]
print("identical to the approved preview after the drop: max difference %.1f dBFS over %.2f s" % (20 * np.log10(np.abs(fin[j:n] - app[j:n]).max() + 1e-12), (n - j) / SR))
M = pyln.Meter(SR); print("LUFS whole %.1f | opening %.1f | after the drop %.1f" % (M.integrated_loudness(fin), M.integrated_loudness(fin[:j]), M.integrated_loudness(fin[j:])))
# the film's cue file: the approved cues moved one beat, the new words
C = json.load(open(f"{OLD}/cues/{OLDN}_BEATMAP.json")); I = json.load(open(f"{sys.argv[1]}/cues/POISONED_CANDY_V3_FILM_V2_INTRO_BEATMAP.json"))
mv = lambda e: round(e - beat, 4) if isinstance(e, float) else [round(e[0] - beat, 4)] + e[1:]
t = lambda e: e if isinstance(e, float) else e[0]
ev = {q: sorted([e for e in I["events"].get(q, []) if t(e) < D - .01] + [mv(e) for e in v if t(e) > 9 * beat - .01], key=t) for q, v in C["events"].items()}
C.update(name=NAME, drop_s=round(D, 4), words=I["words"], narrator=I["narrator"], events=ev, beats=[round(i * beat, 4) for i in range(66)], downbeats=[round(i * 4 * beat, 4) for i in range(17)],
         fps60_drop_frame=int(round(D * 60)), sections=[dict(t=0., name="opening: narrator over the signature tune")] + [dict(s, t=round(s["t"] - beat, 4)) for s in C["sections"][1:]])
os.makedirs(f"{OUT}/cues", exist_ok=True); json.dump(C, open(f"{OUT}/cues/{NAME}_BEATMAP.json", "w"), separators=(",", ":"))
print("words", I["words"])
