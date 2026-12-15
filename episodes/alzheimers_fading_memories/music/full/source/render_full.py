"""Render ALZHEIMERS_FINAL.wav (the full 60 s song from HOOK 1), its stems, score events and beat JSON.

usage: python3 render_full.py OUTDIR            (stems as 24-bit FLAC in OUTDIR/stems/)
"""
import os, sys, json
import numpy as np
import soundfile as sf
from dsp import SR, filt, butter, pan, convolve_st, sidechain_env
from instruments import render_bass
from alz_inst import render_music_box, render_ensemble, tape, gentle_crackle
import render_hooks as R
import score_full as F


def main(out):
    os.makedirs(out, exist_ok=True)
    g = R.Grid(F.BPM, 0.5)
    ev = F.score()
    rng = np.random.default_rng(1301)
    hit_t = g.t(F.NBARS, 0)
    n = int(round((hit_t + F.TAIL) * SR))
    stems = {}
    # music box: the lead
    box = render_music_box(R.tup_t(ev["box"], g), n, seed=11)
    box = tape(box, wow=0.0006, flutter=0.0, sat=1.1, top=12000, seed=3)
    boxs = pan(box, 0.24)
    boxs = R.delay_st(boxs, g.s16 * 3, g.s16 * 6, fb=0.28, mix=0.09, lp=5000, hp=900)
    stems["musicbox"] = boxs * 1.25 + convolve_st(boxs, R.HALL) * 0.22
    # upright piano: the melody double + the answers, and the offbeat pah chords
    pmel = R.piano_part(ev["piano"], g, n)
    pch = filt(R.piano_part(ev["pchord"], g, n, layer_thr=0.48, damp=0.06), "hp", 180, 0.7)
    pno = pan(tape(pmel, seed=4), -0.3) * 0.9
    pchs = pan(tape(pch, seed=5), -0.5) * 0.62
    stems["piano"] = pno + convolve_st(pno, R.ROOM) * 0.18 + convolve_st(pno, R.HALL) * 0.1
    stems["piano_chords"] = pchs + convolve_st(pchs, R.ROOM) * 0.15
    # strings: pad (wide, 3 desks) and the counter-theme (4 desks, more vibrato)
    pad = render_ensemble(R.notes_t(ev["strings"], g), n, desks=3, seed=21, bright=0.62, vib=0.8)
    stems["strings_pad"] = pad * 0.5 + convolve_st(pad, R.HALL) * 0.32
    ct = render_ensemble(R.notes_t(ev["ct"], g), n, desks=4, seed=27, bright=0.75, vib=1.1, width=0.6)
    stems["strings_theme"] = ct * 0.5 + convolve_st(ct, R.HALL) * 0.3
    # harp neuron sparkle (real concert harp)
    sp = R.harp_part(ev["spark"], g, n, vel_mul=1.0)
    sps = R.delay_st(pan(sp, 0.45), g.s16 * 3, g.s16 * 3, fb=0.35, mix=0.3, lp=6000, hp=800)
    stems["harp"] = sps + convolve_st(sps, R.HALL) * 0.3
    # drums
    D, kicks = R.drums(ev, g, n, rng, kick_tail=55.0)
    bass = render_bass([dict(d, style="pah") for d in R.tup_t(ev["bass"], g)], n, seed=7)
    bass = filt(bass, "peak", 110, 1.0, 2.0)
    stems["bass"] = R.st(bass * sidechain_env(kicks, n, 7.0, release=0.12)) * 0.62
    stems["kick"] = D["kick"]
    stems["clap"] = D["clap"] + convolve_st(D["clap"], R.ROOM) * 0.15
    stems["hats"] = D["hats"]
    stems["perc"] = D["perc"] + convolve_st(D["perc"], R.ROOM) * 0.12
    duck = sidechain_env(kicks, n, 2.0, release=0.12)[:, None]
    for k in ("piano", "piano_chords", "strings_pad", "strings_theme", "musicbox", "harp"):
        stems[k] = stems[k] * duck
    stems["vintage"] = gentle_crackle(n, rate=6, level=0.0018, seed=9)
    T = dict(kick=-17.5, bass=-19.5, clap=-22.5, hats=-27.0, perc=-26.0, musicbox=-16.0, piano=-21.5,
             piano_chords=-24.0, strings_pad=-24.5, strings_theme=-21.0, harp=-25.5)
    R.balance(stems, T)
    # ------------------------------------------------------------------ narration space: the first two bars sit
    # about 2 LU under the groove (house rule), done on the music-box/piano/hats only so the pulse stays firm
    ramp = np.ones(n)
    a, b_ = int(0.0 * SR), int(g.t(2, 0) * SR)
    ramp[a:b_] = 10 ** (-2.5 / 20)
    k = int(0.05 * SR); ramp[b_ - k:b_] = np.linspace(10 ** (-2.5 / 20), 1, k)
    for kk in ("musicbox", "piano_chords", "hats", "perc"):
        stems[kk] = stems[kk] * ramp[:, None]
    # ------------------------------------------------------------------ master
    t_end = n / SR
    fade = np.ones(n); f0 = int((t_end - 0.45) * SR); fade[f0:] = np.cos(np.linspace(0, np.pi / 2, n - f0)) ** 2
    for kk in stems:
        stems[kk] = stems[kk][:n] * fade[:, None]
    R.TARGET_LUFS = -14.0
    mix, L = R.master(stems, kicks, n)
    raw = sum(stems.values())
    k_gain = np.sqrt(np.mean(mix ** 2) / (np.mean(raw ** 2) + 1e-12))
    sf.write(os.path.join(out, "ALZHEIMERS_FINAL.wav"), mix.astype(np.float32), SR, subtype="PCM_24")
    sd = os.path.join(out, "stems"); os.makedirs(sd, exist_ok=True)
    for i, (kk, v) in enumerate(sorted(stems.items())):
        sf.write(os.path.join(sd, f"ALZ_STEM_{i+1:02d}_{kk.upper()}.flac"), (v * k_gain).astype(np.float32), SR, subtype="PCM_24")
    from scipy import signal
    tp = 20 * np.log10(np.max(np.abs(signal.resample_poly(mix, 4, 1, axis=0))) + 1e-12)
    # ------------------------------------------------------------------ score events (the film's clock)
    T_ = lambda L_: sorted(round(g.t(e[0], e[1]), 5) for e in L_)
    E = dict(lead=T_(ev["box"]), piano=T_(ev["piano"]), pah=sorted(set(T_(ev["pchord"]))), bass=T_(ev["bass"]),
             kick=T_(ev["kick"]), clap=T_(ev["clap"]), hat=T_(ev["hat"] + ev["ohat"]), shaker=T_(ev["shaker"]),
             tamb=T_(ev["tamb"]), snare=T_(ev["snare"]), tom=sorted(round(g.t(e[0], e[1]), 5) for e in ev["tom"]),
             cym=T_(ev["cym"]), spark=T_(ev["spark"]),
             theme=sorted(round(g.t(e["bar"], e["step"]), 5) for e in ev["ct"]))
    lead_notes = [dict(t=round(g.t(b, s), 5), midi=mi, d=round(ln * g.s16, 4), v=round(v, 3)) for (b, s, mi, ln, v) in ev["box"]]
    cues = [[round(g.t(b, s), 5), name] for (b, s, name) in ev["cues"]]
    cues += [[round(g.t(2, 0), 5), "drop"], [round(g.t(24, 0), 5), "climax"]]
    sections = [[s, round(g.t(a, 0), 5), round(g.t(b_, 0), 5)] for s, a, b_ in F.SECTIONS]
    chords = [dict(bar=i + 1, t=round(g.t(i, 0), 5), chords=p[1]) for i, p in enumerate(F.PLAN)]
    meta = dict(title="Alzheimer's - The Memory That Faded (from HOOK 1 'Paper Carousel')", bpm=F.BPM,
                beat=60 / F.BPM, bar=g.bar, s16=g.s16, swing=0.0, bars=F.NBARS, final_hit=round(hit_t, 5),
                duration=round(n / SR, 5), lufs=round(L, 2), true_peak_dbtp=round(tp, 2), key="A minor",
                sections=sections, chords=chords, cues=sorted(cues), events=E, lead_notes=lead_notes, cuts=[])
    json.dump(meta, open(os.path.join(out, "score_events.json"), "w"), indent=0)
    print(f"ALZHEIMERS_FINAL.wav  {n / SR:.3f} s  {L:.2f} LUFS  TP {tp:.2f} dBTP  final hit {hit_t:.3f}")
    print("sections:", sections)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "..")
