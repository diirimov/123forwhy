"""Render COTARD SYNDROME - "Dead Man's Swing" (full, 62.5 s) from song.py with the frozen Hook A engine.

usage:  python3 render_full.py [OUTDIR]        -> OUTDIR/COTARD_SYNDROME_FINAL.wav, stems/, *_SCORE_EVENTS.json

The instrument chains are Hook A's (render_hooks.render_A), unchanged except where the score asks for it:
  * the lead piano is rendered per tuning zone (song.TUNING): echo and detune follow the story;
  * a soft vibraphone doubles the melody in the recovery and the return (VCSL Vibraphone, soft mallets);
  * the TAPE STOP (bar 25, beat 4): everything sounding before it is rendered on its own, with its reverb, then
    slowed to a halt over one beat (a smooth varispeed, like a turntable losing power) and cut; the recovery that
    starts on bar 26 is rendered separately, so no tail from before the stop leaks into it.
Master: -14.0 LUFS integrated (house standard), true peak <= -1.2 dBTP, 48 kHz / 24-bit.
"""
import os, sys, json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal
import render_hooks as RH
from render_hooks import Grid, st, add, delay_st, tup_t, dict_t, drums, sampler_part, HALL, ROOM, duck, balance
from dsp import SR, db, filt, butter, convolve_st, sidechain_env
from instruments import render_bass
from cotard_inst import honky_piano, sax_section, render_gut, degrit_ms
import song as SG

RH.TARGET_LUFS = -14.0
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CFG = SG.CFG
g = Grid(CFG["bpm"], CFG["swing8"], CFG["swing16"])
N = int(round(CFG["duration"] * SR))
T_TS0 = g.t(*SG.TAPE_STOP[:2])
T_TS1 = g.t(*SG.TAPE_STOP[2:])


# (first bar, end bar, dB) applied to every stem after balancing
SECTION_DB = [(14, 18, 0.4), (18, 22, 0.3), (22, 26, 1.1), (26, 28, -2.6), (28, 29, -1.6), (29, 30, -0.6),
              (30, 36, 0.7)]


def tape_stop(x, t0=T_TS0, t1=T_TS1, stop_frac=0.9, curve=1.6):
    """varispeed to zero between t0 and t0 + stop_frac*(t1-t0); silence after"""
    x = st(x).copy()
    i0, i1 = int(t0 * SR), int(t1 * SR)
    L = int((t1 - t0) * stop_frac * SR)
    u = np.arange(L) / L
    rate = (1 - u) ** curve
    pos = i0 + np.cumsum(rate)                                   # read position (samples)
    seg = np.stack([np.interp(pos, np.arange(len(x)), x[:, c]) for c in range(2)], axis=1)
    seg *= np.minimum(1.0, (1 - u) * 6)[:, None]                 # gentle fade as it dies
    lp = np.stack([butter(seg[:, c], "low", 2500) for c in range(2)], axis=1)
    w = np.minimum(1.0, u * 3)[:, None]                          # the top end darkens as the tape slows (no step at t0)
    x[i0:i0 + L] = seg * (1 - w) + lp * w
    x[i0 + L:] = 0.0
    return x


def is_pre(t):
    return t < T_TS0 + 1e-4


def split(events, tkey):
    pre = [e for e in events if is_pre(tkey(e))]
    post = [e for e in events if tkey(e) >= T_TS1 - 1e-4]
    return pre, post


def lead_chain(notes_top, notes_low, cents, kc, echo):
    top = honky_piano(notes_top, N, cents=cents, key_cents=kc, seed=3, damp=0.06)
    low = honky_piano(notes_low, N, cents=cents, key_cents=kc, seed=4, damp=0.06)
    lead = top + low
    lead = filt(filt(lead, "hp", 190, 0.7), "hp", 190, 0.7)
    lead = filt(lead, "peak", 1400, 0.9, 1.5)
    lead = butter(lead, "low", 8500)
    lead = delay_st(lead, g.s16 * 3, g.s16 * 6, fb=0.22 if echo < 0.15 else 0.42, mix=echo, lp=4500, hp=700)
    return lead + convolve_st(lead, ROOM) * 0.16 + convolve_st(lead, HALL) * (0.07 if echo < 0.15 else 0.14)


def main():
    ev, sec = SG.score()
    rng = np.random.default_rng(1101)
    stems = {}
    # ------------------------------------------------------------- lead piano, per tuning zone
    lead = np.zeros((N, 2))
    for (b0, b1, cents, kc, echo) in SG.TUNING:
        tp = [e for e in ev["lead"] if b0 <= e[0] <= b1]
        lo = [e for e in ev["lead_lo"] if b0 <= e[0] <= b1]
        if not tp:
            continue
        x = lead_chain(tup_t(tp, g), tup_t(lo, g), cents, kc, echo)
        if b1 == SG.TAPE_STOP[0]:
            x = tape_stop(x)
        lead += x
    stems["piano"] = degrit_ms(lead, 15.0, f0=1300.0)
    # ------------------------------------------------------------- left hand
    def lh_chain(evs):
        if not evs:
            return np.zeros((N, 2))
        lh = honky_piano(tup_t(evs, g), N, seed=5, layer_thr=0.7, damp=0.05)
        lh = filt(filt(lh, "hp", 170, 0.7), "peak", 300, 1.0, -2.0)
        return lh + convolve_st(lh, ROOM) * 0.15
    pre, post = split(ev["lh"], lambda e: g.t(e[0], e[1]))
    stems["piano_lh"] = tape_stop(lh_chain(pre)) + lh_chain(post)
    # ------------------------------------------------------------- sax section
    def sax_chain(evs):
        if not evs:
            return np.zeros((N, 2))
        sx = sax_section(dict_t(evs, g), N, seed=7)
        return sx + convolve_st(sx, ROOM) * 0.18 + convolve_st(sx, HALL) * 0.1
    pre, post = split(ev["sax"], lambda e: g.t(e["bar"], e["step"]))
    stems["sax"] = tape_stop(sax_chain(pre)) + sax_chain(post)
    # ------------------------------------------------------------- vibraphone (recovery + return)
    vib = sampler_part("vibes", ev["vibes"], g, N, lambda v: "med" if v > 0.45 else "soft", gain=0.05, max_len=1.6)
    vib = RH.pan(vib, -0.22) if vib.ndim == 1 else vib
    stems["vibes"] = vib + convolve_st(vib, HALL) * 0.25
    # ------------------------------------------------------------- drums
    def drum_chain(evd, seed):
        D, kicks = drums(evd, g, N, np.random.default_rng(seed), kick_tail=54.0, kick_len=0.3, clap_layer=0.45)
        D["clap"] = D["clap"] + convolve_st(D["clap"], ROOM) * 0.15
        D["perc"] = D["perc"] + convolve_st(D["perc"], ROOM) * 0.1
        return D, kicks
    dk = ("kick", "clap", "snare", "hat", "ohat", "tamb", "tom", "cym")
    ev_pre = {k: [e for e in ev[k] if is_pre(g.t(e[0], e[1]))] for k in dk}
    ev_post = {k: [e for e in ev[k] if g.t(e[0], e[1]) >= T_TS1 - 1e-4] for k in dk}
    Dpre, k_pre = drum_chain(ev_pre, 1101)
    Dpost, k_post = drum_chain(ev_post, 1102)
    kicks = k_pre + k_post
    for k in ("kick", "clap", "hats", "perc"):
        stems[k] = tape_stop(Dpre[k]) + Dpost[k]
    # ------------------------------------------------------------- bass
    def bass_chain(evs, seed):
        if not evs:
            return np.zeros(N)
        bn = tup_t(evs, g)
        bass = render_bass([dict(d, style="pah") for d in bn], N, seed=seed)
        thump = render_gut([dict(d, t60=0.45) for d in bn], N, seed=seed + 4, dark=0.85)
        bass = filt(bass, "peak", 90, 1.0, 1.5) + thump * 0.35 * np.sqrt(np.mean(bass ** 2) / (np.mean(thump ** 2) + 1e-12))
        return butter(bass, "low", 3000)
    pre, post = split(ev["bass"], lambda e: g.t(e[0], e[1]))
    sc = sidechain_env(kicks, N, 6.0, release=0.1)
    stems["bass"] = tape_stop(st(bass_chain(pre, 9) * sc)) + st(bass_chain(post, 19) * sc)
    for k in ("piano_lh", "sax"):
        stems[k] = duck(stems[k], kicks, N, 2.0)
    stems["vibes"] = duck(stems["vibes"], kicks, N, 1.5)
    # ------------------------------------------------------------- balance, fade, master
    T = dict(kick=-17.6, bass=-19.0, clap=-23.4, hats=-28.5, perc=-30.5, piano=-16.3, piano_lh=-26.5, sax=-22.0,
             vibes=-25.5)
    balance(stems, T)
    # section dynamics: the recovery breathes (softer, warmer), the distorted mind is the climax
    gdb = np.zeros(N)
    for b0, b1, d in SECTION_DB:
        gdb[int(g.t(b0, 0) * SR):int(g.t(b1, 0) * SR)] = d
    k = int(0.03 * SR)
    gdb = np.convolve(np.pad(gdb, (k, k), mode="edge"), np.ones(2 * k + 1) / (2 * k + 1), mode="same")[k:-k]
    for kk in stems:
        stems[kk] = stems[kk] * db(gdb)[:, None]
    fade = np.ones(N)
    f0 = int((CFG["duration"] - 0.45) * SR)
    fade[f0:] = np.cos(np.linspace(0, np.pi / 2, N - f0)) ** 2
    for k in stems:
        stems[k] = stems[k][:N] * fade[:, None]
    mix, L = RH.master(stems, N)
    raw = sum(stems.values())
    k_gain = np.sqrt(np.mean(mix ** 2) / (np.mean(raw ** 2) + 1e-12))
    os.makedirs(OUT, exist_ok=True)
    name = CFG["name"]
    sf.write(os.path.join(OUT, f"{name}.wav"), mix.astype(np.float32), SR, subtype="PCM_24")
    sd = os.path.join(OUT, "stems"); os.makedirs(sd, exist_ok=True)
    for k, v in stems.items():
        sf.write(os.path.join(sd, f"{name}_STEM_{k.upper()}.wav"), (v * k_gain).astype(np.float32), SR, subtype="PCM_24")
    up = signal.resample_poly(mix, 4, 1, axis=0)
    tpk = 20 * np.log10(np.max(np.abs(up)) + 1e-12)
    print(f"{name}: {N / SR:.3f} s  {L:.2f} LUFS  TP {tpk:.2f} dBTP")
    # ------------------------------------------------------------- score events (the film's clock)
    def tt(b, s):
        return round(g.t(b, s), 4)
    E = dict(
        lead=[dict(t=tt(b, s), bar=b, step=s, midi=mi, dur=round(ln * g.s16, 4), v=round(v, 3))
              for (b, s, mi, ln, v) in sorted(ev["lead"], key=lambda e: (e[0], e[1]))],
        lh=[tt(b, s) for (b, s, mi, ln, v) in ev["lh"]],
        sax=[dict(t=tt(e["bar"], e["step"]), bar=e["bar"], step=e["step"], chord=e["chord"],
                  dur=round(e["len"] * g.s16, 4), v=e["vel"]) for e in ev["sax"]],
        bass=[dict(t=tt(b, s), midi=mi, v=v) for (b, s, mi, ln, v) in sorted(ev["bass"])],
        vibes=[tt(b, s) for (b, s, mi, ln, v) in ev["vibes"]],
        kick=sorted(round(k, 4) for k in kicks),
        clap=sorted(tt(b, s) for (b, s, v) in ev["clap"]),
        snare=[dict(t=tt(b, s), v=round(v, 3)) for (b, s, v) in sorted(ev["snare"])],
        hat=sorted(tt(b, s) for (b, s, v) in ev["hat"]),
        ohat=sorted(tt(b, s) for (b, s, v) in ev["ohat"]),
        tamb=sorted(tt(b, s) for (b, s, v) in ev["tamb"]),
        tom=[tt(b, s) for (b, s, f, v) in ev["tom"]],
        cym=[dict(t=tt(b, s), v=v) for (b, s, v) in ev["cym"]])
    beats = [dict(i=i, t=tt(i // 4, (i % 4) * 4), bar=i // 4, beat=i % 4) for i in range(CFG["hit_bar"] * 4 + 1)]
    meta = dict(file=f"{name}.wav", title=CFG["title"], style=CFG["style"], key=CFG["key"], bpm=CFG["bpm"],
                swing8=CFG["swing8"], beat=round(g.beat, 6), bar=round(g.bar, 6), s16=round(g.s16, 6),
                duration=CFG["duration"], sample_rate=SR, lufs=round(L, 2), true_peak=round(tpk, 2),
                sections=[dict(name=nm, bar=b, t=tt(b, 0)) for b, nm in SG.SECTIONS],
                stops=[dict(t0=tt(b0, s0), t1=tt(b1, s1)) for (b0, s0, b1, s1) in SG.STOPS],
                tape_stop=dict(t0=round(T_TS0, 4), t1=round(T_TS1, 4)),
                title_hit=tt(*SG.TITLE_HIT), final_hit=tt(CFG["hit_bar"], 0),
                chords={str(b): c for b, c in SG.CHORDS.items()}, beats=beats, events=E)
    with open(os.path.join(OUT, f"{name}_SCORE_EVENTS.json"), "w") as f:
        json.dump(meta, f, indent=1)


if __name__ == "__main__":
    main()
