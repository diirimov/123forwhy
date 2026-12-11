"""
THE BLACK DEATH -- V3 FINAL soundtrack: the approved concept B (DARK FOLK DANCE) extended to 90 s.

134 BPM, swing 0.57, D minor (Andalusian Dm | C | Bb | A7). Bars are 0-indexed here (bar b starts at b * 1.7910 s).
Bars 0-5 are built by exactly the same calls, in the same order and with the same seed as the approved preview
(build_B "B4_spell2"), so the opening is the preview note for note. The preview's final hit (bar 6) is replaced by the
continuation of the hook.

Form (bar: section -- film beat):
  0- 7  HOOK            recorder+fiddle hook, groove from beat 1, organum layer from bar 4      (opening, origins)
  8-15  VARIATION       fiddle leads the inverted variation, recorder answers with the hook turn,
                        harp counter in 12-15                                                   (fleas, Y. pestis, symptoms)
 16-19  BUILD           the hook cell climbs Gm | Dm | Bb | A7, darbuka 16ths, STOP at bar 19 beat 3 (buboes)
 20-27  DROP            hook + dulcimer 16ths + organum + riq 16ths; 24-27 variation in the lead (bloodstream, lungs)
 28-29  TENSION         2 bars: no bass, half-time frame drum, recorder fragments, STOP bar 29 beat 4 (medicine)
 30-33  BELLS           the hook with church bells ringing the downbeats in rhythm                (religion)
 34-37  LIFT            Bb | F | Gm | A7: the major-side counter-melody, harp 8ths                 (the family)
 38-41  BUILD 2         the hook over rising darbuka/frame rolls, STOP bar 41 beat 4              (silent cities)
 42-45  CLIMAX          everything: hook, organum, dulcimer, lute chops, bells, riq 16ths         (scale, quarantine)
 46-48  FINAL HOOK      hook bars 1, 2 and the A7 cadence                                          (modern medicine)
 49     FINAL HIT       Dm on the downbeat (87.761 s), ring to 90.000 s
"""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import concepts as CO
import v3_core as C
import v3_inst as I
from v3_core import at, dur, mel, ts, T

H = CO.B_VARIANTS["B4_spell2"]["bars"]
R = CO.B_VARIANTS["B4_spell2"]["resp"]

SPEC = dict(CO.B_SPEC)
SPEC.update({
    "dulcimer": (0.32, 0.1, 0.1, 0.05, 0.05, "counter"),
    "chops": (-0.4, 0.06, 0.04, 0.0, 0, "harmony"),
    "harpbed": (0.45, 0.1, 0.1, 0.08, 0.03, "harmony"),
    "bell": (0.15, 0.08, 0.06, 0.12, 0, "fx"),
})

# the variation (fiddle lead): the hook's cells turned upside down -- a turn ON the top note, a leap UP to a held
# 9th/6th, the three-note fall; each bar leaves steps 14-15 for the recorder's answer (the hook's A-Bb turn)
VAR = [mel("0:2:D6 2:1:C6 3:1:D6 4:2:F6 6:4:E6 10:1:D6 11:1:C6 12:2:D6"),
       mel("0:2:C6 2:1:Bb5 3:1:C6 4:2:E6 6:4:D6 10:1:C6 11:1:Bb5 12:2:C6"),
       mel("0:2:Bb5 2:1:A5 3:1:Bb5 4:2:D6 6:4:C6 10:1:Bb5 11:1:A5 12:2:F5"),
       mel("0:2:A5 2:1:G5 3:1:A5 4:2:C#6 6:2:E6 8:2:G6 10:2:F6 12:2:E6")]
VAR_ANS = [mel("14:1:A5 15:1:Bb5"), mel("14:1:G5 15:1:A5"), mel("14:1:F5 15:1:G5"), mel("14:1:D6 15:1:C#6")]

# the build: the hook's cell sequenced UP through Gm | Dm | Bb | A7, last bar a 16th run to a held E6 cut by the stop
BUILD = [mel("0:1:D5 1:1:Eb5 2:2:D5 4:2:Bb4 6:4:G5 10:1:F5 11:1:Eb5 12:2:D5"),
         mel("0:1:F5 1:1:G5 2:2:F5 4:2:D5 6:4:A5 10:1:G5 11:1:F5 12:2:E5"),
         mel("0:1:A5 1:1:Bb5 2:2:A5 4:2:F5 6:4:D6 10:1:C6 11:1:Bb5 12:2:A5"),
         mel("0:1:A5 1:1:Bb5 2:1:A5 3:1:Bb5 4:1:C#6 5:1:D6 6:1:E6 7:1:F6 8:4:E6")]
BUILD_CH = ["Gm", "Dm", "Bb", "A7"]

# the lift: same rhythm as the hook (identity) on the major side, Bb | F | Gm | A7
LIFT = [mel("0:1:F5 1:1:G5 2:2:F5 4:2:D5 6:4:Bb5 10:1:C6 11:1:D6 12:2:F6"),
        mel("0:1:E6 1:1:F6 2:2:E6 4:2:C6 6:4:A5 10:1:Bb5 11:1:C6 12:2:A5"),
        mel("0:1:D6 1:1:Eb6 2:2:D6 4:2:Bb5 6:4:G5 10:1:A5 11:1:Bb5 12:2:D6"),
        mel("0:1:C#6 1:1:D6 2:2:E6 4:2:A5 6:4:E6 10:1:F6 11:1:E6 12:2:C#6 14:1:D6 15:1:E6")]
LIFT_CH = ["Bb", "F", "Gm", "A7"]

CH = dict(CO.B_CH)
CH["F"] = (29, [5, 9, 0])
CH["Gm"] = (31, [7, 10, 2])

FILL = [(12, "darb_tek", 0.7), (13, "darb_tek", 0.55), (14, "darb_tek", 0.75), (15, "darb_doum", 0.8)]
ROLL16 = [(s, "darb_tek" if s % 4 else "darb_doum", 0.45 + 0.03 * s) for s in range(16)]

FREEZES = []          # (bar, step_from, step_to) -- written to the score for the beat map


def root(bar, beat):
    return CH[C.chord_at(bar, beat, "Dm")][0]


def tones(ch, lo, hi):
    return [m for m in range(lo, hi) if m % 12 in CH[ch][1]]


def dulc16(bar, vel=0.45, lo=62, hi=79):
    """hammered dulcimer 16ths: chord tones in a 3+3+2 up-down cell (the Tetanus dulcimer, darker hammer)"""
    ch = C.chord_at(bar, 0, "Dm")
    tt = tones(ch, lo, hi)
    cell = [0, 1, 2, 1, 2, 3, 2, 1]
    for s in range(16):
        m = tt[min(cell[s % 8] + (1 if s >= 8 else 0), len(tt) - 1)]
        g = at(bar, s)
        v = vel * (1.0 if s in (0, 3, 6, 8, 11, 14) else 0.66)
        T["dulcimer"].add(I.dulcimer(m, v, ring=0.5), ts(g) + I.hum(1.2))
        C.ev("dulcimer", g, m, v, 1)


def chops(bar, vel=0.5):
    """lute offbeat chops (chord tones, damped)"""
    ch = C.chord_at(bar, 0, "Dm")
    tt = tones(ch, 55, 67)[:3]
    for s in (2, 6, 10, 14):
        g = at(bar, s)
        for k, m in enumerate(tt):
            T["chops"].add(I.lute_chop(m, dur(g, 1) * 0.8, vel * (0.9 if s in (6, 14) else 0.75)), ts(g) + k * 0.006)
        C.ev("chops", g, tt[0], vel, 1)


def harp8(bar, vel=0.4):
    ch = C.chord_at(bar, 0, "Dm")
    tt = tones(ch, 55, 74)
    for i, s in enumerate(range(0, 16, 2)):
        m = tt[[0, 2, 1, 3, 2, 4, 3, 1][i] % len(tt)]
        g = at(bar, s)
        T["harpbed"].add(I.harp(m, dur(g, 2) * 1.6, vel * (1.0 if s % 8 == 0 else 0.75), damp=0.15), ts(g) + I.hum(1))
        C.ev("harpbed", g, m, vel, 2)


def bells(bar, steps=(0,), vel=0.5, m=62):
    for s in steps:
        g = at(bar, s)
        T["bell"].add(I.church_bell(m, vel, length=2.4, size=0.6), ts(g))
        C.ev("bell", g, m, vel, 8)


def organum(bar, notes, vel=0.6):
    C.recorder(bar, C.shift(notes, -5), vel, trk="organum", inst="flute", gate=0.84, seed=bar * 7 + 3)


def answer(bar, notes, vel=0.85):
    if notes is not None:
        C.plucks(bar, notes, lambda m, d, v: I.harp(m, d, v, damp=0.2), vel, trk="answer")


def groove(bar, **kw):
    CO.b_groove(bar, **kw)


def stop(bar, step_from, keep_lead=False):
    """stop-time: everything after step_from of this bar is removed by the builder (we simply don't place it);
    the freeze is logged for the beat map / film"""
    FREEZES.append((bar, step_from, 16))


def groove_until(bar, step_to, riq=True):
    """the groove for the first step_to 16ths of the bar only (used before a stop)"""
    C.kick(bar, tuple(s for s in (0, 4, 8, 12) if s < step_to), 1.0)
    for s in (0, 8):
        if s < step_to:
            T["frame"].add_st(I.frame(0.55, "frame_open"), ts(at(bar, s)))
    C.clap(bar, tuple(s for s in (4, 12) if s < step_to), 0.8, cajon=False)
    C.seq_hits(bar, "darb", [x for x in CO.B_DARB if x[0] < step_to], 0.62)
    if riq:
        for s in (2, 6, 10, 14):
            if s < step_to:
                T["riq"].add_st(I.riq(0.5 * I.rng().uniform(0.85, 1.05)), ts(at(bar, s)) + I.hum(2))
    C.shaker(bar, 0.45, [s for s in range(step_to)])


def riq16(bar, vel=0.32):
    for s in range(16):
        if s % 4 != 2:
            T["riq"].add_st(I.riq(vel * (0.8 if s % 2 else 1.0) * I.rng().uniform(0.85, 1.05)), ts(at(bar, s)) + I.hum(2))


def build_full(seconds=90.0):
    C.setup(134, 0.57, seconds)
    C.reset(SPEC, CO.STEMS, seed=1502)
    FREEZES.clear()
    for b in range(50):
        C.chords(b, CO.B_PROG[b % 4])
    for k, b in enumerate(range(16, 20)):
        C.chords(b, BUILD_CH[k])
    for k, b in enumerate(range(34, 38)):
        C.chords(b, LIFT_CH[k])
    C.chords(49, "Dm")

    # ------------------------------------------------------------------ bars 0-5: the approved preview, verbatim
    C.section(0, "hook")
    C.boom(0, 0, 0.55)
    for k, m in enumerate(CO.b_tones("Dm", 50, 70)):
        T["ost"].add(I.strum(m, 1.0, 0.85, damp=0.25), k * 0.01)
    CO.b_groove(0, shaker_from=4, riq_from=6, darb_from=4, clap_steps=(12,))
    C.bass_riff(0, [x for x in CO.B_RIFF if x[0] >= 8], CO.b_root, 0.95)
    for b in range(6):
        k = b % 4
        CO.b_lead(b, H[k], 1.0, fid=0.7 if b < 2 else 0.85)
        if R[k] is not None:
            C.plucks(b, R[k], lambda m, d, v: I.harp(m, d, v, damp=0.2), 0.85, trk="answer")
        if b >= 1:
            CO.b_groove(b)
            C.bass_riff(b, CO.B_RIFF, CO.b_root, 1.0)
        if b >= 2:
            CO.b_ost(b, 0.42)
        if b >= 4:
            C.recorder(b, C.shift(H[k], -5), 0.6, trk="organum", inst="flute", gate=0.84, seed=b * 7 + 3)
            for s in (6, 14):
                T["fcym"].add_st(I.VS_hit("Idiophones/Struck Idiophones/Finger Cymbals/*", 0.35, 0.8), ts(at(b, s)))
    C.section(4, "hook + organum")
    C.seq_hits(5, "darb", FILL, 0.8)

    def full_bar(b, ost=0.42, riff=True, gr=True):
        if gr:
            groove(b)
        if riff:
            C.bass_riff(b, CO.B_RIFF, root, 1.0)
        if ost:
            CO.b_ost(b, ost)

    def fcym(b):
        for s in (6, 14):
            T["fcym"].add_st(I.VS_hit("Idiophones/Struck Idiophones/Finger Cymbals/*", 0.35, 0.8), ts(at(b, s)))

    # ------------------------------------------------------------------ bars 6-7: the hook phrase completes
    for b in (6, 7):
        k = b % 4
        CO.b_lead(b, H[k], 1.0, fid=0.85)
        answer(b, R[k])
        full_bar(b)
        organum(b, H[k])
        fcym(b)
    C.seq_hits(7, "darb", FILL, 0.85)

    # ------------------------------------------------------------------ bars 8-15: the variation
    C.section(8, "variation")
    C.boom(8, 0, 0.45)
    for b in range(8, 16):
        k = b % 4
        notes = VAR[k]
        C.recorder(b, VAR_ANS[k], 0.9, trk="recorder", inst="sop", gate=0.8)
        for s, l, m in notes:
            g = at(b, s)
            T["fiddle"].add(I.fiddle(m, dur(g, l) * 0.92, 1.0 * (1.0 if s % 4 == 0 else 0.88), spic=l <= 1),
                            ts(g) + I.hum(2))
            C.ev("fiddle", g, m, 1.0, l)
        if b >= 12:
            # the variation answered an octave down on the strumstick-harp pluck stack (counter-melody)
            C.plucks(b, C.shift(notes, -12), lambda m, d, v: I.harp(m, d, v, damp=0.15), 0.5, trk="answer")
            chops(b, 0.45)
        full_bar(b, ost=0.36)
    C.seq_hits(11, "darb", FILL, 0.8)
    C.seq_hits(15, "darb", ROLL16, 0.75)

    # ------------------------------------------------------------------ bars 16-19: build, stop at 19:8
    C.section(16, "build")
    for k, b in enumerate(range(16, 20)):
        notes = BUILD[k]
        if b == 19:
            CO.b_lead(b, notes, 1.0, fid=0.95)
            groove_until(b, 8)
            C.bass_riff(b, [x for x in CO.B_RIFF if x[0] < 8], root, 1.0)
            C.seq_hits(b, "darb", [(s, "darb_tek", 0.5 + 0.05 * s) for s in range(8)], 0.8)
            stop(b, 8)
        else:
            CO.b_lead(b, notes, 1.0, fid=0.9)
            full_bar(b, ost=0.45)
            if b >= 18:
                C.seq_hits(b, "darb", ROLL16, 0.6 + 0.1 * (b - 18))
                riq16(b, 0.28)

    # ------------------------------------------------------------------ bars 20-27: drop
    C.section(20, "drop")
    for b in range(20, 28):
        k = b % 4
        if b == 20:
            C.boom(b, 0, 0.8)
            for kk, m in enumerate(tones("Dm", 50, 74)):
                T["ost"].add(I.strum(m, 1.2, 0.9, damp=0.3), ts(at(b)) + kk * 0.01)
        if b < 24:
            CO.b_lead(b, H[k], 1.0, fid=0.9)
            organum(b, H[k], 0.55)
            answer(b, R[k])
        else:
            for s, l, m in VAR[k]:
                g = at(b, s)
                T["fiddle"].add(I.fiddle(m, dur(g, l) * 0.92, 1.0 * (1.0 if s % 4 == 0 else 0.88), spic=l <= 1),
                                ts(g) + I.hum(2))
                C.ev("fiddle", g, m, 1.0, l)
            C.recorder(b, VAR[k], 0.7, trk="recorder", inst="sop", gate=0.82)
            C.recorder(b, VAR_ANS[k], 0.85, trk="organum", inst="flute", gate=0.8, seed=b * 5 + 1)
        dulc16(b, 0.42)
        riq16(b, 0.26)
        full_bar(b, ost=0.4)
        fcym(b)
    C.seq_hits(23, "darb", FILL, 0.85)
    C.seq_hits(27, "darb", FILL, 0.9)

    # ------------------------------------------------------------------ bars 28-29: tension (no bass), stop 29:12
    C.section(28, "tension")
    for b in (28, 29):
        k = b % 4
        C.recorder(b, [(s, l, m) for s, l, m in H[k] if s < 8], 0.85, trk="recorder", inst="sop", gate=0.6, stac=True)
        C.plucks(b, [(s, l, m - 12) for s, l, m in H[k] if s >= 6], lambda m, d, v: I.harp(m, d, v, damp=0.2), 0.7,
                 trk="answer")
        CO.b_ost(b, 0.38)
        if b == 28:
            C.kick(b, (0, 8), 1.0)
            T["frame"].add_st(I.frame(0.6, "frame_open"), ts(at(b, 0)))
            C.clap(b, (12,), 0.8, cajon=False)
            C.shaker(b, 0.4, list(range(16)))
        else:
            C.kick(b, (0, 8), 1.0)
            C.clap(b, (4,), 0.8, cajon=False)
            C.shaker(b, 0.4, list(range(12)))
            C.seq_hits(b, "darb", [(8, "darb_tek", 0.6), (9, "darb_tek", 0.65), (10, "darb_tek", 0.7),
                                   (11, "darb_doum", 0.85)], 0.85)
            stop(b, 12)

    # ------------------------------------------------------------------ bars 30-33: hook + bells
    C.section(30, "bells")
    for b in range(30, 34):
        k = b % 4
        if b == 30:
            C.boom(b, 0, 0.7)
        CO.b_lead(b, H[k], 1.0, fid=0.9)
        answer(b, R[k])
        full_bar(b, ost=0.4)
        bells(b, (0,), 0.55, 62 if k != 3 else 57)
        bells(b, (8,), 0.32, 69 if k in (0, 3) else 67)
    C.seq_hits(33, "darb", FILL, 0.85)

    # ------------------------------------------------------------------ bars 34-37: lift (major side)
    C.section(34, "lift")
    for k, b in enumerate(range(34, 38)):
        C.recorder(b, LIFT[k], 0.95, trk="recorder", inst="sop", gate=0.84)
        for s, l, m in LIFT[k]:
            g = at(b, s)
            T["fiddle"].add(I.fiddle(m - 12, dur(g, l) * 0.9, 0.75, spic=l <= 1), ts(g) + I.hum(2))
            C.ev("fiddle", g, m - 12, 0.75, l)
        harp8(b, 0.45)
        full_bar(b, ost=0.0)
        chops(b, 0.4)
    C.seq_hits(37, "darb", ROLL16, 0.7)

    # ------------------------------------------------------------------ bars 38-41: build 2, stop 41:12
    C.section(38, "build 2")
    for b in range(38, 42):
        k = b % 4
        notes = H[k] if b < 41 else [x for x in H[k] if x[0] < 12]
        CO.b_lead(b, notes, 1.0, fid=0.95)
        organum(b, notes, 0.5)
        if b < 41:
            full_bar(b, ost=0.45)
            if b >= 39:
                C.seq_hits(b, "darb", ROLL16, 0.55 + 0.12 * (b - 39))
                riq16(b, 0.3)
        else:
            groove_until(b, 12)
            C.bass_riff(b, [x for x in CO.B_RIFF if x[0] < 12], root, 1.0)
            CO.b_ost(b, 0.45)
            stop(b, 12)

    # ------------------------------------------------------------------ bars 42-45: climax
    C.section(42, "climax")
    for b in range(42, 46):
        k = b % 4
        if b == 42:
            C.boom(b, 0, 0.9)
            for kk, m in enumerate(tones("Dm", 50, 74)):
                T["ost"].add(I.strum(m, 1.2, 0.95, damp=0.3), ts(at(b)) + kk * 0.01)
        CO.b_lead(b, H[k], 1.05, fid=1.0)
        organum(b, H[k], 0.6)
        answer(b, R[k], 0.9)
        dulc16(b, 0.45)
        chops(b, 0.42)
        riq16(b, 0.3)
        full_bar(b, ost=0.42)
        fcym(b)
        bells(b, (0,), 0.5, 62 if k != 3 else 57)
    C.seq_hits(45, "darb", FILL, 0.9)

    # ------------------------------------------------------------------ bars 46-48: final hook + cadence
    C.section(46, "final hook")
    for i, b in enumerate(range(46, 49)):
        k = [0, 1, 3][i]
        C.chords(b, CO.B_PROG[k])
        CO.b_lead(b, H[k], 1.0, fid=0.95)
        organum(b, H[k], 0.55)
        answer(b, R[k])
        dulc16(b, 0.38)
        full_bar(b, ost=0.4)
        fcym(b)
    C.seq_hits(48, "darb", FILL, 0.95)

    # ------------------------------------------------------------------ bar 49: final hit
    C.section(49, "final hit")
    C.kick(49, (0,), 1.0)
    C.boom(49, 0, 0.75)
    T["frame"].add_st(I.frame(0.8, "frame_open"), ts(at(49)))
    C.clap(49, (0,), 0.9, cajon=False)
    for kk, m in enumerate(tones("Dm", 50, 74)):
        T["ost"].add(I.strum(m, 2.0, 0.9, damp=0.35), ts(at(49)) + kk * 0.011)
    CO.b_lead(49, mel("0:6:D6"), 0.9, fid=0.8)
    C.recorder(49, mel("0:6:A5"), 0.55, trk="organum", inst="flute")
    C.bass_riff(49, [(0, 4, 0, 0.9, False)], root, 1.0)
    bells(49, (0,), 0.5, 62)
    return T


if __name__ == "__main__":
    import render_v3 as RV
    CO.BUILDERS["BF"] = lambda v, s: build_full(90.0)
    RV.CONCEPT_TARGET["BF"] = dict(RV.CONCEPT_TARGET["B"], bell=-17.0)
    RV.TARGET.setdefault("bell", -17.0)
    RV.CONCEPT_EQ["BF"] = RV.CONCEPT_EQ["B"]
    RV.FINAL_NAMES["BF"] = "THE_BLACK_DEATH_V3_FINAL"
    final = "--final" in sys.argv
    path, rep, mst, out = RV.render("BF", "full", final=final, seconds=90.0)
    if final:
        import json
        p = os.path.join(HERE, "..", "work", "score_BF.json")
        d = json.load(open(p))
        d["freezes"] = [dict(bar=b + 1, step_from=s0, t0=round(C.ts(at(b, s0)), 4), t1=round(C.ts(at(b + 1)), 4))
                        for b, s0, s1 in FREEZES]
        json.dump(d, open(p, "w"), indent=0, default=float)
