"""Render the three PTSD hook prototypes (48 kHz / 24-bit WAV + beat JSON + stems).

usage:  python3 render_hooks.py OUTDIR [A B C]          (PTSD_STEMS=0 skips the stems)
"""
import sys
import numpy as np
from dsp import SR, db, filt, butter, pan, softclip, make_ir, convolve_st, sidechain_env
from instruments import render_pizz, render_bass
from alz_inst import render_music_box, render_ensemble, tape
from cotard_inst import honky_piano, render_gut, degrit, degrit_ms
from ptsd_inst import solid_bass, music_box, sampled_piano, breath, heart_drum, reverse_swell, ghost, gate_curve
from mixlib import Grid, st, add, delay_st, tup_t, dict_t, hit, sampler_part, drums, finish, onsets, duck, HALL, ROOM
import hooks as H

PLATE = make_ir(1.1, predelay=0.012, bright=1.0, seed=9, width=1.0)


def stabs_to_notes(stabs, g, cello=False, art="spiccato"):
    out = []
    for s in stabs:
        for mi in ([s["cello"]] if cello else s["notes"]):
            out.append(dict(t=g.t(s["bar"], s["step"]), dur=s["len"] * g.s16, midi=mi, vel=s["vel"],
                            art=art if s["len"] < 3 else "accent"))
    return out


# ========================================================================================= HOOK A
def render_A(outdir):
    cfg = H.HA; g = Grid(cfg["bpm"], cfg["swing8"], cfg["swing16"]); ev = H.hookA()
    rng = np.random.default_rng(4101)
    n = int((cfg["hit_bar"] * g.bar + cfg["tail"]) * SR)
    stems = {}
    # music box: each tooth rings ~1.5x its written length so the skip stays articulate at 132 BPM
    bn = sorted(dict_t(ev["box"], g), key=lambda d: d["t"])
    for d in bn:
        d["ring"] = float(np.clip(d["dur"] * 1.5, 0.24, 1.3))
    box = music_box(bn, n, seed=31)
    box = tape(box, wow=0.00035, flutter=0.0, sat=1.1, top=12000, seed=3)
    boxs = pan(box, 0.08)
    boxs = delay_st(boxs, g.s16 * 6, g.s16 * 6, fb=0.25, mix=0.1, lp=5000, hp=900)   # a faint dotted-quarter ghost
    stems["musicbox"] = boxs + convolve_st(boxs, HALL) * 0.16
    # delicate detuned upright: frozen offbeat triads, answers in the gaps; it drifts further out of tune
    def upright(events, seed, cents, key_cents, thr=0.7):
        return honky_piano(tup_t(events, g), n, cents=cents, key_cents=key_cents, seed=seed, layer_thr=thr, damp=0.07)
    early = [e for e in ev["comp"] if e[0] < 3]; late = [e for e in ev["comp"] if e[0] >= 3]
    comp = upright(early, 5, 3.0, 5.0) + upright(late, 6, 7.0, 11.0)
    comp = filt(filt(comp, "hp", 180, 0.7), "peak", 320, 1.0, -2.0)
    ans = upright(ev["pno_ans"], 7, 4.0, 7.0, thr=0.66) + upright(ev["pno_mel"], 8, 8.0, 11.0, thr=0.9)
    ans = filt(filt(ans, "hp", 200, 0.7), "peak", 1500, 0.9, 1.5)
    pno = butter(comp + ans, "low", 8000)
    pno = pno + convolve_st(pno, ROOM) * 0.18 + convolve_st(pno, HALL) * 0.08
    stems["piano"] = degrit_ms(pno, 12.0, f0=1300.0)
    # strings: pulsing 8th dyad that swells through each bar + the sinking cello line
    pulse = render_ensemble(dict_t(ev["pulse"], g), n, desks=3, seed=61, body="violin", bright=0.6, vib=0.5)
    line = render_ensemble(dict_t(ev["line"], g), n, desks=2, seed=67, body="cello", bright=0.5, vib=0.7, width=0.4)
    stg = pulse + line * 0.8
    stg = stg + convolve_st(stg, HALL) * 0.3
    stems["strings"] = degrit(stg, 10.0)
    D, kicks = drums(ev, g, n, rng, kick_tail=52.0, kick_len=0.3, clap_layer=0.5)
    bass = solid_bass(tup_t(ev["bass"], g), n, "pah")
    bass = butter(filt(bass, "peak", 85, 1.0, 2.0), "low", 1500)
    stems["bass"] = st(bass * sidechain_env(kicks, n, 8.0, release=0.1))
    stems["kick"] = D["kick"]
    stems["clap"] = D["clap"] + convolve_st(D["clap"], ROOM) * 0.16
    stems["hats"] = D["hats"]
    stems["perc"] = D["perc"]
    for k, d in (("strings", 3.5), ("piano", 1.5)):
        stems[k] = duck(stems[k], kicks, n, d)
    meta = dict(hook="A", chords_per_bar=cfg["chords"],
                identity="SKIP: 8th + 16th + held dotted 8th ('da da-DAA') twice a bar on the music box; the rhyme "
                         "returns three times over a sinking bass and is remembered wrong the third time (Db, E natural)",
                melody=[dict(t=round(g.t(e["bar"], e["step"]), 4), bar=e["bar"] + 1, step=e["step"], midi=e["midi"])
                        for e in ev["box"]],
                wrong_notes_s=[round(g.t(5, 3), 4), round(g.t(5, 12), 4)])
    T = dict(kick=-16.0, bass=-17.5, clap=-22.5, hats=-27.0, perc=-31.0, musicbox=-15.0, piano=-22.0, strings=-21.5)
    return finish(cfg, g, n, stems, kicks, meta, outdir, T)


# ========================================================================================= HOOK B
def render_B(outdir):
    cfg = H.HB; g = Grid(cfg["bpm"], cfg["swing8"], cfg["swing16"]); ev = H.hookB()
    rng = np.random.default_rng(5202)
    n = int((cfg["hit_bar"] * g.bar + cfg["tail"]) * SR)
    stems = {}
    # lead: Dan Tranh in octaves (the low octave is the instrument's own register) + a dark gut pluck for body
    lay = lambda v: "ff" if v > 0.9 else ("f" if v > 0.7 else "mf")
    lo = sampler_part("dantranh", ev["lead"], g, n, lay, gain=0.06, max_len=1.6)
    hi = sampler_part("dantranh", [(b, s, mi + 12, ln, v) for (b, s, mi, ln, v) in ev["lead"]], g, n, lay,
                      gain=0.06, max_len=1.2)
    gut = render_gut([dict(d, dur=max(d["dur"], 0.2)) for d in tup_t(ev["lead"], g)], n, seed=17, t60=0.8, dark=0.5)
    gut *= np.sqrt(np.mean(lo ** 2) / (np.mean(gut ** 2) + 1e-12))
    pl = pan(lo, -0.14) + pan(hi, 0.16) * 0.8 + pan(gut, 0.0) * 0.35
    pl = filt(filt(pl, "hp", 170, 0.7), "peak", 2200, 0.9, 2.0)
    pl = degrit(butter(pl, "low", 9500), 9.0)
    pl = delay_st(pl, g.s16 * 3, g.s16 * 3, fb=0.3, mix=0.14, lp=3600, hp=600)
    stems["pluck"] = pl + convolve_st(pl, PLATE) * 0.14 + convolve_st(pl, HALL) * 0.06
    # sharp strings: spiccato violins + cellos
    vln = render_ensemble(stabs_to_notes(ev["stab"], g), n, desks=4, seed=71, body="violin", bright=0.85, vib=0.2,
                          spread_ms=7.0)
    vc = render_ensemble(stabs_to_notes(ev["stab"], g, cello=True), n, desks=2, seed=73, body="cello", bright=0.7,
                         vib=0.2, spread_ms=7.0, width=0.5)
    stg = vln + vc * 0.9
    stg = stg + convolve_st(stg, ROOM) * 0.22 + convolve_st(stg, HALL) * 0.14
    stems["strings"] = degrit(stg, 10.0)
    br = breath(n, [dict(e, t=g.t(e["bar"], e["step"]), dur=e["len"] * g.s16) for e in ev["breath"]], seed=5)
    stems["breath"] = br + convolve_st(br, HALL) * 0.3
    D, kicks = drums(ev, g, n, rng, kick_tail=50.0, kick_len=0.3, clap_layer=0.5)
    for (b, s, v) in ev["lub"]:
        add(D["kick"], heart_drum(v * 0.8, rng, deep=False), g.t(b, s))
    for (b, s, v) in ev["dub"]:
        add(D["kick"], heart_drum(v * 0.8, rng, deep=True), g.t(b, s))
    for (b, s, v) in ev["rim"]:
        add(D["perc"], butter(hit("rim", rng, v * 0.3, 0.12), "high", 500), g.t(b, s), p=-0.3)
    bass = solid_bass(tup_t(ev["bass"], g), n, "roll")
    bass = butter(softclip(filt(bass, "peak", 80, 1.0, 2.0) * 1.3, 1.2), "low", 1800)
    stems["bass"] = st(bass * sidechain_env(kicks, n, 8.0, release=0.09))
    stems["kick"] = D["kick"]
    stems["clap"] = D["clap"] + convolve_st(D["clap"], ROOM) * 0.15
    stems["hats"] = D["hats"]
    stems["perc"] = D["perc"] + convolve_st(D["perc"], ROOM) * 0.1
    for k, d in (("strings", 2.0), ("breath", 4.0), ("pluck", 1.0)):
        stems[k] = duck(stems[k], kicks, n, d)
    meta = dict(hook="B", chords_per_bar=cfg["chords"],
                identity="SURGE: three rising 16ths into a held, syncopated top note ('ta-ka-ta-DAA'); the launch never "
                         "changes, the top note climbs C#-D#-E; the kick is the heart's DUB, a muted frame drum the "
                         "'lub' before it (every beat from bar 5); a breathy pipe chord inhales into the bar lines",
                melody=onsets([e for e in ev["lead"] if e[0] < 8], g),
                lub_s=[round(g.t(b, s), 4) for (b, s, v) in ev["lub"]],
                string_stabs_s=[round(g.t(s["bar"], s["step"]), 4) for s in ev["stab"]],
                breaths=[dict(t=round(g.t(e["bar"], e["step"]), 4), kind=e["kind"]) for e in ev["breath"]],
                heart_alone_s=round(g.t(7, 10), 4))
    T = dict(kick=-16.0, bass=-17.0, clap=-22.5, hats=-27.5, perc=-30.0, pluck=-15.5, strings=-22.0, breath=-28.5)
    return finish(cfg, g, n, stems, kicks, meta, outdir, T)


# ========================================================================================= HOOK C
def render_C(outdir):
    cfg = H.HC; g = Grid(cfg["bpm"], cfg["swing8"], cfg["swing16"]); ev = H.hookC()
    rng = np.random.default_rng(6303)
    n = int((cfg["hit_bar"] * g.bar + cfg["tail"]) * SR)
    stems = {}
    sw = [(g.t(b, s), k) for (b, s, k) in H.switch_points()]
    t_hit = g.t(cfg["hit_bar"], 0)
    win = {1: [], 2: []}
    for i, (t0, k) in enumerate(sw):
        win[k].append((t0, sw[i + 1][0] if i + 1 < len(sw) else t_hit))
    for k in (1, 2):
        win[k].append((t_hit, n / SR))                           # the hit: both at once
    g1 = gate_curve(n, win[1], fade_in=0.003, fade_out=0.05, floor=0.10)[:, None]   # a little party stays in the air
    g2 = gate_curve(n, win[2], fade_in=0.003, fade_out=0.02, floor=0.0)[:, None]    # the flashback cuts dead
    # ---- REALITY 1: warm grand piano, glockenspiel + hand chimes, two-step bass, claps
    mel1 = sampled_piano(tup_t(ev["mel1"], g), n, "steinway", seed=3, damp=0.12, gain=0.09)
    lh1 = sampled_piano(tup_t(ev["lh1"], g), n, "steinway", seed=4, damp=0.06, gain=0.06)
    p1 = filt(mel1, "peak", 2500, 0.8, 2.0) + filt(lh1, "hp", 200, 0.7) * 0.5
    p1 = filt(p1, "hp", 150, 0.7)
    stems["piano_r1"] = (p1 + convolve_st(p1, ROOM) * 0.16 + convolve_st(p1, HALL) * 0.1) * g1
    glk = sampler_part("glock", ev["bell1"], g, n, lambda v: "med" if v > 0.5 else "soft", gain=0.035, max_len=1.6)
    chm = sampler_part("chimes", [e for e in ev["bell1"] if e[3] >= 3], g, n, lambda v: "sus", gain=0.03, max_len=1.8)
    bl = pan(butter(glk, "low", 10000), 0.28) + pan(chm, -0.25) * 0.7
    stems["bells_r1"] = (bl + convolve_st(bl, HALL) * 0.24) * g1
    b1 = solid_bass(tup_t(ev["bass1"], g), n, "pah")
    pz = render_pizz(tup_t([(b, s, mi + 12, ln, 0.9) for (b, s, mi, ln, v) in ev["bass1"]], g), n, seed=13, body="cello")
    b1 = butter(b1, "low", 1200) + pz * 0.5 * np.sqrt(np.mean(b1 ** 2) / (np.mean(pz ** 2) + 1e-12))
    # ---- REALITY 2: the same piano an octave deeper, out of tune and driven; strings; rolling bass; ghosts
    mel2 = sampled_piano(tup_t(ev["mel2"], g), n, "steinway", seed=5, damp=0.1, gain=0.09, cents=9.0, key_cents=7.0,
                         layers=(("m", 0.0), ("f", 0.6)))
    mel2 = filt(mel2, "hp", 110, 0.7)
    pk = np.max(np.abs(mel2)) + 1e-9
    mel2 = softclip(mel2 / pk * 2.4, 1.0) * pk / 1.6             # driven, not fuzzy
    mel2 = butter(filt(mel2, "peak", 1800, 0.8, 2.5), "low", 7000)
    mel2 = delay_st(mel2, g.s16 * 3, g.s16 * 6, fb=0.3, mix=0.12, lp=2600, hp=500)
    stems["piano_r2"] = degrit_ms(mel2 + convolve_st(mel2, HALL) * 0.14, 10.0, f0=1400.0) * g2
    gh = sampler_part("glock", ev["ghost2"], g, n, lambda v: "med", gain=0.035, max_len=1.2)
    gh2 = sampler_part("chimes", [(b, s, mi - 12, ln, v) for (b, s, mi, ln, v) in ev["ghost2"]], g, n,
                       lambda v: "sus", gain=0.03, max_len=1.2)
    gho = ghost(pan(gh, -0.35) + pan(gh2, 0.35) * 0.8, sat=2.6, wow=0.0020, lo=800, hi=3400, seed=7)
    stems["ghost_r2"] = (gho + convolve_st(gho, HALL) * 0.4) * g2
    vln = render_ensemble(stabs_to_notes(ev["str2"], g), n, desks=4, seed=81, body="cello", bright=0.8, vib=0.25,
                          spread_ms=7.0, width=0.7)
    stg = vln + convolve_st(vln, ROOM) * 0.2 + convolve_st(vln, HALL) * 0.16
    stems["strings_r2"] = degrit(stg, 10.0) * g2
    b2 = solid_bass(tup_t(ev["bass2"], g), n, "roll")
    b2 = butter(softclip(filt(b2, "peak", 75, 1.0, 2.5) * 1.3, 1.2), "low", 1500)
    # reversed piano swells into every switch (the chord of the reality that is about to arrive)
    rv = np.zeros((n, 2))
    for i, (t0, k) in enumerate(sw[1:] + [(t_hit, 2)]):
        L = g.beat * (2.0 if i < 2 or t0 == t_hit else 1.0) if i < 3 or t0 == t_hit else g.beat * 0.75
        if k == 1:
            notes = [dict(t=0.0, dur=3.0, midi=mi, vel=0.8) for mi in (67, 71, 74, 79)]
            c = sampled_piano(notes, int(3 * SR), "steinway", seed=20 + i, gain=0.08)
        else:
            notes = [dict(t=0.0, dur=3.0, midi=mi, vel=0.9) for mi in (40, 47, 52, 55, 59)]
            c = sampled_piano(notes, int(3 * SR), "steinway", seed=20 + i, gain=0.08, cents=9.0)
        y = reverse_swell(c, L, curve=2.2)
        add(rv, y, t0 - len(y) / SR)
    stems["reverse"] = butter(rv, "high", 160) + convolve_st(rv, HALL) * 0.25
    # ---- drums: the kick never stops; each reality has its own kit on top
    ev1 = dict(kick=ev["kick1"], clap=ev["clap1"], tamb=ev["tamb1"])
    ev2 = dict(kick=ev["kick2"], clap=ev["clap2"], snare=ev["snare2"], hat=ev["hat2"], tom=ev["tom"], cym=ev["cym"])
    D1, k1 = drums(ev1, g, n, rng, kick_tail=56.0, kick_len=0.26, clap_layer=0.5)
    D2, k2 = drums(ev2, g, n, rng, kick_tail=49.0, kick_len=0.34, clap_layer=0.55)
    for (b, s, v) in ev["sleigh1"]:
        add(D1["hats"], hit("sleigh", rng, v * 0.12, 0.2), g.t(b, s), p=0.4)
    for (b, s, v) in ev["tri"]:
        add(D1["perc"], hit("tri", rng, v * 0.15, 1.2), g.t(b, s), p=-0.4)
    kicks = sorted(k1 + k2)
    sc1 = sidechain_env(kicks, n, 6.0, release=0.09); sc2 = sidechain_env(kicks, n, 9.0, release=0.09)
    stems["bass"] = st(b1 * sc1) * 1.4 * g1 ** 4 + st(b2 * sc2) * g2
    stems["kick"] = D1["kick"] + D2["kick"]
    stems["clap"] = D1["clap"] + convolve_st(D1["clap"], ROOM) * 0.2 + D2["clap"] + convolve_st(D2["clap"], ROOM) * 0.14
    stems["hats"] = D1["hats"] + D2["hats"]
    stems["perc"] = D1["perc"] + D2["perc"] + convolve_st(D2["perc"], ROOM) * 0.15
    for k, d in (("strings_r2", 2.5), ("piano_r2", 1.5), ("piano_r1", 1.0), ("reverse", 3.0)):
        stems[k] = duck(stems[k], kicks, n, d)
    meta = dict(hook="C", chords_per_bar=cfg["chords"],
                identity="ONE melody in two realities, pitch for pitch: R1 = G major, grand piano + glockenspiel, two-step "
                         "bass; R2 = E minor, the same piano an octave deeper and out of tune, rolling 16th bass, spiccato "
                         "strings, worn-tape bell ghosts. Switches every 2 bars, then 1 bar, then every beat; both on the hit",
                melody=onsets(sorted(ev["mel1"][:-1] + [e for e in ev["mel2"] if e[0] < 7 and e[2] >= 67],
                                     key=lambda e: (e[0], e[1])), g),
                reality_switches=[dict(t=round(t0, 4), reality=k) for (t0, k) in sw] + [dict(t=round(t_hit, 4), reality="both")])
    T = dict(kick=-16.0, bass=-17.5, clap=-22.5, hats=-27.5, perc=-29.0, piano_r1=-16.8, bells_r1=-21.8,
             piano_r2=-17.0, ghost_r2=-27.0, strings_r2=-22.0, reverse=-27.0)
    return finish(cfg, g, n, stems, kicks, meta, outdir, T)


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "../"
    which = sys.argv[2:] or ["A", "B", "C"]
    for w in which:
        {"A": render_A, "B": render_B, "C": render_C}[w](out)
