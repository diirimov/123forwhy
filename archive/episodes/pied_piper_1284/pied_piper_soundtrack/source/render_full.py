"""
THE PIED PIPER -- FULL VERSION: mix, master, export (same chain as render.py, no loop wrap, natural ending).

    python3 render_full.py <outdir>

Writes PIED_PIPER_FULL_VERSION.wav (48 kHz / 24-bit, -14 LUFS, <= -1 dBTP) + PIED_PIPER_FULL_VERSION.json.
"""
import os, sys, json, time
import numpy as np, soundfile as sf
import song as SG
import song_full as SF
import importlib.util
_spec = importlib.util.spec_from_file_location('pp_render', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'render.py'))
RD = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(RD)   # (follow_the_piper/source also has a render.py)
import dsp as D
from dsp import SR

RD.SECTION_GAIN = {"intro": -1.0, "verse": -.3, "stranger": -.6, "build": -.4, "drop_1": .5, "verse_2": -.2,
                   "celebration": .2, "betrayal": -1.0, "night": -1.2, "drop_2": .8, "climax": 1.0, "last_chorus": .9, "outro": -.8}


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else ".."
    t0 = time.time()
    T = SF.arrange()
    print(f"arrange {time.time() - t0:.0f}s, {SG.NBARS} bars, {SG.N / SR:.1f}s")
    dry, ret = RD.mix(T)
    full = RD.automate(sum(dry.values()) + sum(ret.values()))
    # natural ending: let the last hit and the reverbs ring, then a short fade to digital silence
    n_end = int((SG.LENGTH + 4.2) * SR); full = full[:n_end]
    f = int(1.2 * SR); full[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None] ** 2
    y, lu, tp, gr = RD.master(full)
    print(f"LUFS {lu:.2f}  TP {tp:.2f}  len {len(y) / SR:.2f}s")
    sf.write(os.path.join(out, "PIED_PIPER_FULL_VERSION.wav"), RD.dither24(y), SR, subtype="PCM_24")
    secs = []
    for i, s in enumerate(SG.SECTIONS):
        e = SG.SECTIONS[i + 1]["bar"] if i + 1 < len(SG.SECTIONS) else SG.NBARS
        secs.append(dict(name=s["name"], start=round(s["bar"] * SG.BAR, 3), end=round(e * SG.BAR, 3), start_bar=s["bar"] + 1, description=s["desc"]))
    json.dump(dict(title="THE PIED PIPER (full version)", file="PIED_PIPER_FULL_VERSION.wav", bpm=SG.BPM, key="B minor",
                   duration_seconds=round(len(y) / SR, 3), bars=SG.NBARS, bar_seconds=round(SG.BAR, 6), beat_seconds=round(SG.BEAT, 6),
                   loudness=dict(integrated_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2)), sections=secs,
                   beats=[round(b * SG.BEAT, 4) for b in range(SG.NBARS * 4)], downbeats=[round(b * SG.BAR, 4) for b in range(SG.NBARS)]),
              open(os.path.join(out, "PIED_PIPER_FULL_VERSION.json"), "w"), indent=1)
    print(f"total {time.time() - t0:.0f}s")


if __name__ == "__main__":
    main()
