"""Render the full PTSD soundtrack: PTSD_FINAL.wav (48 kHz / 24-bit), stems, PTSD_BEATMAP.json.

usage:  python3 render_full.py OUTDIR
The instrument chain and the stem levels are those of the approved hook B (hooks/source/render_hooks.py render_B):
the stem gains are calibrated on bars 1-8 against the hook's own targets, so the first 14 s reproduce the hook.
"""
import os, sys, json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal
from dsp import SR, db, filt, butter, pan, softclip, make_ir, convolve_st, sidechain_env
from alz_inst import render_ensemble, tape
from cotard_inst import render_gut, degrit
from ptsd_inst import solid_bass, music_box, breath, heart_drum
import mixlib
from mixlib import Grid, st, add, delay_st, tup_t, dict_t, hit, sampler_part, drums, master, duck, HALL, ROOM
import song as S

mixlib.TARGET_LUFS = -14.0          # house standard for full soundtracks (the hook previews were -13.0)
PLATE = make_ir(1.1, predelay=0.012, bright=1.0, seed=9, width=1.0)
T_HOOK = dict(kick=-16.0, bass=-17.0, clap=-22.5, hats=-27.5, perc=-30.0, pluck=-15.5, strings=-22.0, breath=-28.5)


def stabs_to_notes(stabs, g, cello=False):
    out = []
    for s in stabs:
        for mi in ([s["cello"]] if cello else s["notes"]):
            out.append(dict(t=g.t(s["bar"], s["step"]), dur=s["len"] * g.s16, midi=mi, vel=s["vel"],
                            art="spiccato" if s["len"] < 3 else "accent"))
    return out


def main(outdir):
    g = Grid(S.BPM); ev = S.build()
    rng = np.random.default_rng(5202)
    n = int(round(S.N_BARS * g.bar * SR))
    meter = pyln.Meter(SR)
    stems = {}
    # ---- lead: Dan Tranh in octaves + gut body (as in the hook)
    lay = lambda v: "ff" if v > 0.9 else ("f" if v > 0.7 else "mf")
    lo = sampler_part("dantranh", ev["lead"], g, n, lay, gain=0.06, max_len=1.6)
    hi = sampler_part("dantranh", ev["lead_hi"], g, n, lay, gain=0.06, max_len=1.2)
    gut = render_gut([dict(d, dur=max(d["dur"], 0.2)) for d in tup_t(ev["lead"], g)], n, seed=17, t60=0.8, dark=0.5)
    gut *= np.sqrt(np.mean(lo ** 2) / (np.mean(gut ** 2) + 1e-12))
    pl = pan(lo, -0.14) + pan(hi, 0.16) * 0.8 + pan(gut, 0.0) * 0.35
    pl = filt(filt(pl, "hp", 170, 0.7), "peak", 2200, 0.9, 2.0)
    pl = degrit(butter(pl, "low", 9500), 9.0)
    pl = delay_st(pl, g.s16 * 3, g.s16 * 3, fb=0.3, mix=0.14, lp=3600, hp=600)
    stems["pluck"] = pl + convolve_st(pl, PLATE) * 0.14 + convolve_st(pl, HALL) * 0.06
    # ---- sharp strings (spiccato) / warm strings (pad + violin counter-line)
    vln = render_ensemble(stabs_to_notes(ev["stab"], g), n, desks=4, seed=71, body="violin", bright=0.85, vib=0.2,
                          spread_ms=7.0)
    vc = render_ensemble(stabs_to_notes(ev["stab"], g, cello=True), n, desks=2, seed=73, body="cello", bright=0.7,
                         vib=0.2, spread_ms=7.0, width=0.5)
    stg = vln + vc * 0.9
    stg = stg + convolve_st(stg, ROOM) * 0.22 + convolve_st(stg, HALL) * 0.14
    stems["strings"] = degrit(stg, 10.0)
    pad = render_ensemble(dict_t(ev["pad"], g), n, desks=3, seed=75, body="cello", bright=0.5, vib=0.6, width=0.7)
    cnt = render_ensemble(dict_t(ev["counter"], g), n, desks=3, seed=77, body="violin", bright=0.55, vib=0.8, width=0.6)
    pad = degrit(pad + convolve_st(pad, HALL) * 0.4, 10.0)
    cnt = degrit(cnt + convolve_st(cnt, HALL) * 0.4, 12.0)
    # ---- music box (the birthday)
    bn = sorted(dict_t(ev["box"], g), key=lambda d: d["t"])
    for d in bn:
        d["ring"] = float(np.clip(d["dur"] * 1.5, 0.3, 1.6))
    box = tape(music_box(bn, n, seed=31), wow=0.00035, flutter=0.0, sat=1.1, top=12000, seed=3)
    boxs = delay_st(pan(box, 0.1), g.s16 * 6, g.s16 * 6, fb=0.25, mix=0.12, lp=5000, hp=900)
    boxs = boxs + convolve_st(boxs, HALL) * 0.2
    # ---- breath
    br = breath(n, [dict(e, t=g.t(e["bar"], e["step"]), dur=e["len"] * g.s16) for e in ev["breath"]], seed=5)
    stems["breath"] = br + convolve_st(br, HALL) * 0.3
    # ---- drums
    dev = dict(ev, snare=ev["snare"] + ev["snare_fill"])
    D, kicks = drums(dev, g, n, rng, kick_tail=50.0, kick_len=0.3, clap_layer=0.5)
    for (b, s, v) in ev["kick_soft"]:
        from instruments import kick as synth_kick
        t = g.t(b, s); kicks.append(t)
        add(D["kick"], butter(synth_kick(v, rng, tail_hz=50.0, length=0.3), "low", 900) * 0.8, t)
    for (b, s, v) in ev["lub"]:
        add(D["kick"], heart_drum(v * 0.8, rng, deep=False), g.t(b, s))
    for (b, s, v) in ev["dub"]:
        add(D["kick"], heart_drum(v * 0.8, rng, deep=True), g.t(b, s))
    for (b, s, v) in ev["rim"]:
        add(D["perc"], butter(hit("rim", rng, v * 0.3, 0.12), "high", 500), g.t(b, s), p=-0.3)
    kicks = sorted(kicks)
    bass = solid_bass(tup_t(ev["bass"], g), n, "roll")
    bass = butter(softclip(filt(bass, "peak", 80, 1.0, 2.0) * 1.3, 1.2), "low", 1800)
    stems["bass"] = st(bass * sidechain_env(kicks, n, 8.0, release=0.09))
    stems["kick"] = D["kick"]
    stems["clap"] = D["clap"] + convolve_st(D["clap"], ROOM) * 0.15
    stems["hats"] = D["hats"]
    stems["perc"] = D["perc"] + convolve_st(D["perc"], ROOM) * 0.1
    for k, d in (("strings", 2.0), ("breath", 4.0), ("pluck", 1.0)):
        stems[k] = duck(stems[k], kicks, n, d)
    # ---- balance: hook stems calibrated on bars 1-8 (+ 1 s) against the hook's targets
    n8 = int((8 * g.bar + 1.0) * SR)
    gains = {}
    for k, tgt in T_HOOK.items():
        gains[k] = db(tgt - meter.integrated_loudness(stems[k][:n8]))
        stems[k] = stems[k] * gains[k]
    a, b = int(22 * g.bar * SR), int(26 * g.bar * SR)             # new stems: levelled in section IV / the dance
    stems["musicbox"] = duck(boxs * db(-18.5 - meter.integrated_loudness(boxs[a:b])), kicks, n, 1.5)
    pad = pad * db(-23.5 - meter.integrated_loudness(pad[a:b]))
    c0, c1 = int(17 * g.bar * SR), int(21 * g.bar * SR)
    cnt = cnt * db(-25.0 - meter.integrated_loudness(cnt[c0:c1]))
    stems["warm_strings"] = duck(pad + cnt, kicks, n, 3.0)
    fade = np.ones(n); f0 = n - int(0.4 * SR)
    fade[f0:] = np.cos(np.linspace(0, np.pi / 2, n - f0)) ** 2
    for k in stems:
        stems[k] = stems[k][:n] * fade[:, None]
    mix, L = master(stems, n)
    raw = sum(stems.values())
    k_gain = np.sqrt(np.mean(mix ** 2) / (np.mean(raw ** 2) + 1e-12))
    os.makedirs(os.path.join(outdir, "stems"), exist_ok=True)
    sf.write(os.path.join(outdir, "PTSD_FINAL.wav"), mix, SR, subtype="PCM_24")
    for k, v in stems.items():
        sf.write(os.path.join(outdir, "stems", f"PTSD_STEM_{k.upper()}.wav"), v * k_gain, SR, subtype="PCM_24")
    tp = 20 * np.log10(np.max(np.abs(signal.resample_poly(mix, 4, 1, axis=0))) + 1e-12)
    # ---- beat map
    T = lambda b, s: round(g.t(b, s), 4)
    env = {}
    hop = SR // 60
    nf = n // hop

    def env60(x):
        m_ = x.mean(axis=1)[:nf * hop].reshape(nf, hop)
        e = np.sqrt(np.mean(m_ ** 2, axis=1))
        return [round(float(v), 4) for v in e / (e.max() + 1e-12)]
    env["mix"] = env60(mix)
    for k, v in stems.items():
        env[k] = env60(v)
    leads = sorted(ev["lead"], key=lambda e: (e[0], e[1]))
    bm = dict(
        title="PTSD: WHAT IT FEELS LIKE", file="PTSD_FINAL.wav", bpm=S.BPM, beat_s=round(g.beat, 6), bar_s=round(g.bar, 6),
        s16_s=round(g.s16, 6), bars=S.N_BARS, duration_s=round(n / SR, 4), frames60=int(round(n / SR * 60)),
        sample_rate=SR, lufs_integrated=round(L, 2), true_peak_dbtp=round(tp, 2), key="C# minor -> E major",
        sections=[dict(name=nm, bar0=a_ + 1, bar1=b_, t0=T(a_, 0), t1=T(b_, 0)) for nm, a_, b_ in S.SECTIONS],
        chords=[dict(bar=i + 1, t=T(i, 0), chord=c) for i, c in enumerate(S.CHORDS)],
        cues=[dict(t=T(b_, s_), frame60=int(round(g.t(b_, s_) * 60)), bar=b_ + 1, step=s_, name=nm) for b_, s_, nm in S.CUES],
        beats=[dict(i=i, t=T(i // 4, (i % 4) * 4), frame60=int(round(g.t(i // 4, (i % 4) * 4) * 60)), bar=i // 4 + 1,
                    beat=i % 4 + 1) for i in range(S.N_BARS * 4)],
        events=dict(
            kick=[T(b_, s_) for (b_, s_, v) in ev["kick"]], kick_soft=[T(b_, s_) for (b_, s_, v) in ev["kick_soft"]],
            lub=[T(b_, s_) for (b_, s_, v) in ev["lub"]], dub=[T(b_, s_) for (b_, s_, v) in ev["dub"]],
            clap=[T(b_, s_) for (b_, s_, v) in ev["clap"]], rim=[T(b_, s_) for (b_, s_, v) in ev["rim"]],
            snare_fill=[T(b_, s_) for (b_, s_, v) in ev["snare_fill"]], cym=[T(b_, s_) for (b_, s_, v) in ev["cym"]],
            ohat=[T(b_, s_) for (b_, s_, v) in ev["ohat"]],
            lead=[dict(t=T(b_, s_), p=mi, d=round(ln * g.s16, 4), v=round(v, 2)) for (b_, s_, mi, ln, v) in leads],
            lead_top=[dict(t=T(b_, s_), p=mi, d=round(ln * g.s16, 4)) for (b_, s_, mi, ln, v) in leads if ln >= 3],
            surge=[T(b_, s_) for (b_, s_, mi, ln, v) in leads if ln == 1 and s_ % 8 == 0],
            bass=[dict(t=T(b_, s_), p=mi, d=round(ln * g.s16, 4)) for (b_, s_, mi, ln, v) in ev["bass"]],
            stab=[dict(t=T(s["bar"], s["step"]), v=round(s["vel"], 2), d=round(s["len"] * g.s16, 4)) for s in ev["stab"]],
            box=[dict(t=T(e["bar"], e["step"]), p=e["midi"], d=round(e["len"] * g.s16, 4)) for e in bn],
            breath=[dict(t=T(e["bar"], e["step"]), d=round(e["len"] * g.s16, 4), kind=e["kind"]) for e in ev["breath"]],
            counter=[dict(t=T(e["bar"], e["step"]), p=e["midi"]) for e in ev["counter"]]),
        env60=env)
    with open(os.path.join(outdir, "PTSD_BEATMAP.json"), "w") as f:
        json.dump(bm, f, separators=(",", ":"))
    print(f"PTSD_FINAL: {n / SR:.4f} s ({n} samples)  {L:.2f} LUFS  TP {tp:.2f} dBTP  gains {({k: round(20*np.log10(v),1) for k, v in gains.items()})}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "../")
