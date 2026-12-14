#!/usr/bin/env python3
"""THE STROKE - soundtrack V2 (128 BPM, 4/4, F Phrygian, 34 bars = 63.75 s).

Same instruments, hook (A), groove and tempo as the approved V1 track
(`stroke_core.py` is a frozen copy of V1's `stroke_track.py`; only its
instruments, mixer and master chain are used). The arrangement is new:

  bars  1-2   hook            0.000-3.750   mug-drop accent on 0.9375 (bar 1 beat 3)
  bars  3-8   groove          3.750-15.00   answer phrases (bars 6, 8), bell counter-melody from bar 5
  bars  9-16  wrong           15.00-30.00   3-against-4 pulses, bending hook, racing heartbeat
  bars 17-20  climax          30.00-37.50   stabs, distorted bass; bar 20 ends in a filtered
                                            downlifter (no hard cut any more)
  bars 21-24  tender          37.50-45.00   half-time, Fm-Db-Gb-Ebm pads, soft hook, bell answers,
                                            reverse swell + soft roll into 45 (no hard cut)
  bars 25-28  lift            45.00-52.50   "months later": Db-Ab-Eb-F(major) hope variation of the hook,
                                            drums come back bar by bar
  bars 29-33  return          52.50-61.875  full groove + hook in octaves (B.E. FAST), 16th roll in bar 33
  bar  34     final hit       61.875        impact, ring-out, tail to silence (loops to bar 1)

Usage:
  python3 stroke_track_v2.py preview   -> ../previews/*.wav (section previews)
  python3 stroke_track_v2.py full      -> ../THE_STROKE_V2_FINAL.wav + ../score_events_v2.json
"""
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import stroke_core as C  # noqa: E402
from stroke_core import (SR, T16, Mix, bw, tvec, noise, sat, fade_tail, fade_tail_st, mtof,  # noqa: E402
                         kick, bass_note, bass_dist, lead_note, clap, snare, open_hat, closed_hat, rim,
                         tom, pulse, stab, pad, impact, ping_pong, make_ir, sidechain_curve, step_time,
                         hook_notes, HOOKS, PICKUPS, BASS_ROOTS, CHORDS, STAB_CH, master, write_wav,
                         true_peak, lp)

ROOT = os.path.dirname(HERE)
NBARS = 34
BAR = 16 * T16
N_TOTAL = int(round(NBARS * BAR * SR))       # 3 060 000 samples = 63.750 s
rng = C.rng

F4, Gb4, Ab4, Bb4, C4, Eb4 = 65, 66, 68, 70, 60, 63
G4, A4 = 67, 69
C5, Db5, Eb5, F5 = 72, 73, 75, 77

# sections ------------------------------------------------------------------
HOOK = range(1, 3)
GROOVE = range(3, 9)
WRONG = range(9, 17)
CLIMAX = range(17, 21)
TENDER = range(21, 25)
LIFT = range(25, 29)
RETURN = range(29, 34)
FINAL = 34
SECTIONS = [("hook", 1, 2), ("groove", 3, 8), ("wrong", 9, 16), ("climax", 17, 20),
            ("tender", 21, 24), ("lift", 25, 28), ("return", 29, 33), ("final", 34, 34)]

TENDER_CH = {21: "Fm", 22: "Db", 23: "Gb", 24: "Ebm"}
# "months later": a major-leaning lift, Db - Ab - Eb - F major (Picardy), then back to Fm.
LIFT_CH = {
    25: ([53, 56, 61, 65], 37),     # Db
    26: ([51, 56, 60, 63], 44),     # Ab/Eb (Ab root in the bass)
    27: ([55, 58, 63, 67], 39),     # Eb major
    28: ([53, 57, 60, 65], 41),     # F major (Picardy) - the coffee is held
}
# hope variation of the hook (same 3+3+2 rhythm), one bar each
LIFT_MEL = {
    25: [(0, F4, 3), (3, F4, 3), (6, Ab4, 2), (8, Db5, 3), (11, C5, 3), (14, Ab4, 2)],
    26: [(0, Eb5, 3), (3, Eb5, 3), (6, C5, 2), (8, Ab4, 3), (11, Eb4, 5)],
    27: [(0, G4, 3), (3, G4, 3), (6, Bb4, 2), (8, Eb5, 3), (11, Db5, 3), (14, Bb4, 2)],
    28: [(0, A4, 3), (3, C5, 3), (6, F5, 6), (12, C5, 2), (14, A4, 2)],
}
# answer phrases replacing the hook's second bar (melodic variation)
ANSWER = {
    "groove": [(0, Ab4, 3), (3, Ab4, 3), (6, C5, 2), (8, Bb4, 3), (11, Ab4, 2), (13, Gb4, 1), (14, F4, 2)],
    "climax": [(0, C5, 3), (3, C5, 3), (6, Db5, 2), (8, C5, 3), (11, Ab4, 3), (14, Gb4, 2)],
    "tender": [(0, Ab4, 3), (3, Gb4, 3), (6, F4, 2), (8, Eb4, 3), (11, Db5 - 12, 5)],
}
# bell counter-melody (2-bar phrases, filling the hook's gaps)
COUNTER = {
    "a": ([(2, 84, 2), (4, 80, 4)], [(12, 85, 2), (14, 84, 2)]),            # C6 Ab5 | Db6 C6
    "b": ([(2, 80, 2), (4, 82, 4)], [(12, 80, 2), (14, 77, 2)]),            # Ab5 Bb5 | Ab5 F5
    "tender": ([(4, 77, 4), (10, 80, 6)], [(4, 78, 4), (12, 75, 4)]),       # F5 Ab5 | Gb5 Eb5
}


# --------------------------------------------------------------------------
# New instruments (all synthesized)
# --------------------------------------------------------------------------
def bell(m, dur=0.9, vel=1.0):
    """Soft FM bell for the counter-melody (glassy, no grit: modulation index decays fast)."""
    t = tvec(dur + 0.6)
    f = mtof(m)
    idx = 1.6 * np.exp(-t / 0.05) + 0.25
    mod = np.sin(2 * np.pi * f * 2.0 * t) * idx
    car = np.sin(2 * np.pi * f * t + mod)
    car += 0.25 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t / 0.25)
    env = (1 - np.exp(-t / 0.002)) * np.exp(-t / 0.55)
    x = car * env * vel * 0.5
    x = bw(x, "lowpass", 5000, 2)
    return fade_tail(x, 60)


def pluck(m, dur, vel=1.0):
    """Warm plucked lead for the 'months later' lift (rounder than the saw lead)."""
    t = tvec(dur + 0.5)
    f = np.full(len(t), mtof(m))
    s = C.saw(f * 2 ** (-5 / 1200)) * 0.6 + C.saw(f * 2 ** (5 / 1200)) * 0.6
    s += np.sin(2 * np.pi * mtof(m) * t) * 0.8
    fc = 700 + 2600 * vel * np.exp(-t / 0.12)
    y = lp(s, fc, 1.0)
    env = (1 - np.exp(-t / 0.003)) * np.exp(-t / 0.45) * C.gate_env(t, dur + 0.1, 0.18)
    L = y * env * vel
    return fade_tail_st(np.stack([L, np.roll(L, 24)]) * 0.75, 20)


def downlifter(dur):
    """Filtered noise sweep falling from bright to dark (replaces the old hard cut)."""
    t = tvec(dur)
    n = noise(len(t))
    fc = 6500 * np.exp(-t / (dur * 0.35)) + 250
    y = lp(n, fc, 1.0)
    env = np.clip(t / 0.03, 0, 1) * (1 - t / dur) ** 1.5
    return fade_tail(y * env * 0.45, 30)


def riser(dur):
    """Noise riser (rising filter + level), into a downbeat."""
    t = tvec(dur)
    n = noise(len(t))
    u = t / dur
    fc = 300 + 7000 * u ** 2
    y = lp(n, fc, 0.9)
    env = u ** 2.2
    return fade_tail(y * env * 0.35, 4)


def swell(notes, dur):
    """Reverse-pad swell (crescendo of a filtered pad, cut exactly on the downbeat)."""
    x = pad(notes, dur + 0.1, 1.3)[:, :int(dur * SR)]
    u = np.linspace(0, 1, x.shape[1])
    return x * u ** 2.5 * 1.6


def mug_hit():
    """Musical accent for the mug drop (0.9375 s): low tom + short sub thump + stab."""
    t = tvec(0.9)
    f = mtof(29) * (1 + 0.9 * np.exp(-t / 0.04))
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22) * (1 - np.exp(-t / 0.001))
    return fade_tail(sat(sub * 1.1, 1.4), 120)


# --------------------------------------------------------------------------
# Arrangement
# --------------------------------------------------------------------------
def section(bar):
    for name, a, b in SECTIONS:
        if a <= bar <= b:
            return name
    return "final"


def T(bar, step, swing=True):
    return (bar - 1) * BAR + step_time(step, swing)


def render():
    n = N_TOTAL
    mix = Mix(n)
    kick_times = []
    cues = []

    def cue(t, name):
        cues.append([round(float(t), 5), name])

    for bar in range(1, NBARS + 1):
        sec = section(bar)
        pair = (bar - 1) // 2
        hb = (bar - 1) % 2
        wrong = bar in WRONG
        climax = bar in CLIMAX
        tender = bar in TENDER
        lift = bar in LIFT
        ret = bar in RETURN
        if bar in (1, 3, 9, 17, 21, 25, 29, 34):
            cue(T(bar, 0, False), sec)

        # ---------------- final hit
        if bar == FINAL:
            t0 = T(bar, 0, False)
            mix.add("kick", kick(1.0, True), t0)
            kick_times.append(t0)
            mix.add("sub", impact(), t0, 0.95)
            mix.add("lead", lead_note(F4, 1.2, 1.0, 1.1), t0, 0.9)
            mix.add("lead", lead_note(F5, 1.2, 0.8, 1.1), t0, 0.35)
            mix.add("stab", stab([53, 56, 60, 65], 1.0), t0, 0.7)
            mix.add("pad", pad([53, 56, 60, 65], 1.6, 1.1), t0, 0.8)
            mix.add("tom", tom(48, 0.9, 0.3), t0, 0.5)
            mix.add("clap", clap(1.0), t0, 0.5)
            mix.add("bell", bell(89, 1.6, 0.8), t0, 0.6)
            cue(t0, "final_hit")
            continue

        # ---------------- kick
        for b in range(4):
            tk = T(bar, b * 4, False)
            if tender:
                if b in (0, 2):
                    mix.add("kick", kick(0.62), tk, 0.85)
                    kick_times.append(tk)
                continue
            if lift:
                if bar == 25:
                    continue                      # held breath: pads + pluck only
                if bar == 26 and b not in (0, 2):
                    continue
                v = 0.7 if bar == 26 else (0.85 if bar == 27 else 0.95)
                mix.add("kick", kick(v), tk, 0.9)
                kick_times.append(tk)
                continue
            heavy = (bar in (17, 29) and b == 0)
            vel = 1.0 if b == 0 else 0.95
            if bar == 20 and b == 3:
                vel = 0.55                        # the downlifter takes over
            mix.add("kick", kick(vel, heavy), tk)
            kick_times.append(tk)

        if bar == 1:
            # mug-drop accent on beat 3 (0.9375 s)
            th = T(1, 8, False)
            mix.add("sub", mug_hit(), th, 0.8)
            mix.add("stab", stab([53, 56, 60, 65], 1.0), th, 0.8)
            mix.add("tom", tom(41, 1.0, 0.25), th, 0.7)
            mix.add("hat", open_hat(0.9), th, 0.8, 0.1)
            cue(th, "mug_hit")
        if bar == 17:
            mix.add("sub", impact(), T(bar, 0, False), 0.7)
            cue(T(bar, 0, False), "impact")
        if bar == 29:
            mix.add("sub", impact(), T(bar, 0, False), 0.6)
            cue(T(bar, 0, False), "impact")
        if bar == 9:
            mix.add("sub", mug_hit(), T(bar, 0, False), 0.6)
            cue(T(bar, 0, False), "clot")

        # ---------------- bass
        for b in range(4):
            if tender:
                root = CHORDS[TENDER_CH[bar]][1]
                # long gliding notes, half-time feel
                if b in (0, 2):
                    mix.add("bass", bass_note(root, 2 * 4 * T16 * 0.9, 0.55), T(bar, b * 4 + 2), 0.9)
                continue
            if lift:
                root = LIFT_CH[bar][1]
                if bar == 25:
                    if b == 0:
                        mix.add("bass", bass_note(root, 16 * T16 * 0.95, 0.45), T(bar, 0, False), 0.9)
                    continue
                if bar == 26:
                    if b in (0, 2):
                        mix.add("bass", bass_note(root, 7 * T16, 0.55), T(bar, b * 4 + 1), 0.95)
                    continue
                steps = ((1, 0.9), (2, 0.7), (3, 0.85))
            else:
                root = BASS_ROOTS[b]
                steps = ((1, 1.0), (2, 0.78), (3, 0.9))
            for k, v in steps:
                m = root
                if bar % 2 == 0 and b == 3 and k == 3 and bar not in (20, 24):
                    m = root + 12
                st = b * 4 + k
                if bar == 20 and b == 3:
                    v *= 0.5
                mix.add("bass", bass_note(m, T16 * 0.92, v), T(bar, st))
                if climax or (ret and bar >= 31):
                    mix.add("bassdist", bass_dist(m, T16 * 0.9, v), T(bar, st), 1.0 if climax else 0.6, 0.0)

        # ---------------- lead
        if lift:
            for s, m, ln in LIFT_MEL[bar]:
                dur = ln * T16 * 0.95
                v = 1.0 if s % 4 == 0 else 0.88
                mix.add("pluck", pluck(m + 12, dur, v), T(bar, s))
                if bar >= 27:
                    mix.add("pluck", pluck(m, dur, v * 0.7), T(bar, s), 0.5)
                if bar == 28:
                    mix.add("lead", lead_note(m + 12, dur, v * 0.7, 0.8), T(bar, s), 0.35)
        else:
            pk = PICKUPS[pair % len(PICKUPS)]
            if bar >= 31:
                pk = PICKUPS[0]
            notes = hook_notes("A", pk)
            notes = [(s - 16 * hb, m, l) for s, m, l in notes if (s >= 16) == (hb == 1)]
            # melodic variation: answer phrases on some second bars
            if hb == 1 and bar in (6, 8):
                notes = ANSWER["groove"]
            if hb == 1 and bar in (18, 20):
                notes = ANSWER["climax"]
            if hb == 1 and bar in (22, 24):
                notes = ANSWER["tender"]
            if hb == 1 and bar == 32:
                notes = ANSWER["climax"]
            transpose = 12 if tender else 0
            bright = {1: 0.8, 2: 0.8, 3: 0.9, 4: 0.9, 5: 1.2, 6: 1.2, 7: 1.0, 8: 1.0,
                      13: 0.72, 14: 0.72}.get(bar, 1.2 if (climax or ret) else 0.92)
            if tender:
                bright = 0.7
            top = max(m for s, m, l in notes)
            bend_amt = {10: -35, 12: -55, 14: -80, 16: -110}.get(bar, 0)
            for s, m, ln in notes:
                if bar == 20 and s >= 12:
                    continue                       # last beat belongs to the downlifter
                if bar == 33 and s >= 8:
                    continue                       # roll into the final hit
                dur = ln * T16 * 0.9
                bend = None
                if bend_amt and m == top and hb == 1:
                    a = bend_amt
                    bend = (lambda a: (lambda t: a * np.clip((t - 0.04) / 0.22, 0, 1)))(a)
                vel = (1.0 if s % 4 == 0 else 0.9) * (0.75 if tender else 1.0)
                mix.add("lead", lead_note(m + transpose, dur, vel, bright, bend), T(bar, s))
                if (climax and bar >= 19) or bar >= 31:
                    mix.add("lead", lead_note(m + 12, dur, vel * 0.8, bright, bend), T(bar, s), 0.33)
                if ret and bar < 31:
                    mix.add("lead", lead_note(m + 12, dur, vel * 0.7, bright, bend), T(bar, s), 0.22)

        # ---------------- bell counter-melody
        if bar in GROOVE and bar >= 5 or bar in RETURN and bar <= 32:
            ph = COUNTER["a" if pair % 2 == 0 else "b"][hb]
            for s, m, ln in ph:
                mix.add("bell", bell(m, ln * T16 * 2, 0.8), T(bar, s), 1.0, (-0.35, 0.35)[hb])
        if tender:
            for s, m, ln in COUNTER["tender"][hb]:
                mix.add("bell", bell(m, ln * T16 * 3, 0.9), T(bar, s), 1.0, (-0.3, 0.3)[hb])
        if lift and bar >= 26:
            for s, m in ((4, 84), (12, 81)) if bar != 28 else ((4, 81), (12, 84)):
                mm = m if bar != 27 else m - 2
                mix.add("bell", bell(mm, 0.6, 0.6), T(bar, s), 0.7, 0.3)

        if bar <= 2:
            if bar == 2:
                mix.add("hat", open_hat(0.6), T(bar, 14), 1.0, 0.2)
            continue

        # ---------------- clap / snare
        if tender:
            mix.add("clap", clap(0.6), T(bar, 12, False), 0.45)      # beat 4 only: half-time backbeat
        elif lift:
            if bar >= 27:
                for b in (1, 3):
                    mix.add("clap", clap(0.8 if bar == 27 else 1.0), T(bar, b * 4, False), 0.7 if bar == 27 else 0.9)
        else:
            for b in (1, 3):
                if bar == 20 and b == 3:
                    continue
                mix.add("clap", clap(1.0), T(bar, b * 4, False))
        if bar == 4:
            mix.add("clap", clap(0.6), T(bar, 15), 0.6)
        if bar == 8:
            for i, st in enumerate((12, 13, 14, 15)):
                mix.add("snare", snare(0.4 + 0.15 * i), T(bar, st), 1.0, (-0.3, 0.3)[i % 2])
        if bar == 16:
            for i, st in enumerate(range(8, 16)):
                mix.add("snare", snare(0.25 + 0.1 * i), T(bar, st), 1.0, (-0.2, 0.2)[i % 2])
        if bar == 19:
            for i, st in enumerate(range(0, 16, 2)):
                mix.add("snare", snare(0.25 + 0.04 * i), T(bar, st), 1.0)
        if bar == 20:
            # 16ths that thin out and fall in pitch instead of a hard stop
            for i, st in enumerate(range(0, 12)):
                mix.add("snare", snare(0.55 + 0.03 * i), T(bar, st), 1.0, (-0.25, 0.25)[i % 2])
            for i, (st, m) in enumerate(((12, 55), (13, 52), (14, 48), (15, 45))):
                mix.add("tom", tom(m, 0.75 - 0.08 * i, 0.22), T(bar, st), 0.8, (-0.3, 0.3)[i % 2])
            mix.add("fx", downlifter(BAR * 0.5 + 0.35), T(bar, 8, False), 0.9)
            cue(T(bar, 12, False), "downlifter")
        if bar == 24:
            for i, st in enumerate(range(8, 16)):
                mix.add("snare", snare(0.15 + 0.06 * i), T(bar, st), 0.8, (-0.2, 0.2)[i % 2])
            mix.add("fx", riser(BAR * 0.5), T(bar, 8, False), 0.8)
            mix.add("pad", swell(LIFT_CH[25][0], BAR * 0.5), T(bar, 8, False), 0.9)
            cue(T(bar, 8, False), "riser")
        if bar == 28:
            for i, st in enumerate((8, 10, 12, 13, 14, 15)):
                mix.add("snare", snare(0.3 + 0.1 * i), T(bar, st), 1.0, (-0.25, 0.25)[i % 2])
            mix.add("fx", riser(BAR * 0.5), T(bar, 8, False), 0.6)
        if bar == 33:
            for i, st in enumerate(range(0, 16)):
                mix.add("snare", snare(0.3 + 0.045 * i), T(bar, st), 1.0, (-0.25, 0.25)[i % 2])
            mix.add("fx", riser(BAR), T(bar, 0, False), 0.7)

        # ---------------- open hats
        if not (lift and bar < 27):
            for b in range(4):
                if bar == 20 and b == 3:
                    continue
                acc = 1.0
                if 11 <= bar <= 16:
                    acc = 1.0 if ((bar - 1) * 16 + b * 4 + 2) % 3 == 0 else 0.6
                if tender:
                    acc = 0.35
                if lift:
                    acc = 0.7
                mix.add("hat", open_hat(0.75 * acc), T(bar, b * 4 + 2), 1.0, 0.18)

        # ---------------- ghost 16ths
        if not (lift and bar < 26):
            for st in range(16):
                if st % 2 == 0:
                    continue
                if bar == 20 and st >= 12:
                    continue
                gs = (bar - 1) * 16 + st
                v = rng.uniform(0.18, 0.42) * (0.55 if (tender or lift) else 1.0)
                if wrong and gs % 3 == 0:
                    v = 0.85
                mix.add("ghost", closed_hat(v), T(bar, st), 1.0, rng.uniform(-0.45, 0.45))
                if bar >= 5 and not tender and (st in (7, 15) or (wrong and gs % 3 == 0)):
                    mix.add("ghost", rim(v * 0.8), T(bar, st), 0.8, -0.35)

        # ---------------- heartbeat toms
        if wrong or climax:
            beats = [b * 4 + 2 for b in range(4)]
            hg = 0.75 if climax else 0.9
        else:
            beats = [6, 14]
            hg = 1.0 if tender else 0.85
            if lift:
                hg = 0.7
        for st in beats:
            if bar == 20 and st >= 12:
                continue
            mix.add("tom", tom(48, 1.0), T(bar, st), hg, -0.05)
            mix.add("tom", tom(53, 0.6, 0.13), T(bar, st + 1), hg, 0.05)

        # ---------------- nervous pulses
        if wrong:
            for st in range(16):
                gs = (bar - 1) * 16 + st
                if gs % 3 == 0:
                    m = (84, 89)[(gs // 3) % 2] + (12 if bar >= 13 else 0)
                    mix.add("pulse", pulse(m, 0.6), T(bar, st), 1.0, (-0.6, 0.6)[(gs // 3) % 2])

        # ---------------- stabs
        if climax or (ret and bar >= 31):
            sts = (2, 10) if bar <= 18 or bar in (31,) else (2, 7, 10, 14)
            for st in sts:
                if bar == 20 and st >= 12:
                    continue
                mix.add("stab", stab(STAB_CH[st // 4], 1.0), T(bar, st))

        # ---------------- pads
        if tender:
            notes_c, _ = CHORDS[TENDER_CH[bar]]
            mix.add("pad", pad(notes_c, BAR - 0.02, 1.0), T(bar, 0, False))
        if lift:
            notes_c, _ = LIFT_CH[bar]
            mix.add("pad", pad(notes_c, BAR - 0.02, 1.1 if bar < 28 else 1.35), T(bar, 0, False), 1.1)
        if ret and bar in (29, 30):
            mix.add("pad", pad([53, 56, 60, 65], BAR - 0.02, 0.9), T(bar, 0, False), 0.5)

    # ------------------------------------------------------------------
    # Bus processing (same chain and gains as V1, + bell / pluck / fx)
    # ------------------------------------------------------------------
    L = n + C.PAD_SAMPLES
    B = mix.buses
    get = lambda k: B.get(k, np.zeros((2, L)))
    sc_full = sidechain_curve(L, kick_times, 0.92, 0.17)
    sc_pad = sidechain_curve(L, kick_times, 0.60, 0.22)
    sc_lead = sidechain_curve(L, kick_times, 0.32, 0.16)
    sc_stab = sidechain_curve(L, kick_times, 0.50, 0.18)

    lead = bw(get("lead"), "highpass", 110, 2)
    lead_wet = bw(ping_pong(lead, 3 * T16, 0.38), "highpass", 300, 2)
    pl = bw(get("pluck"), "highpass", 140, 2)
    pl_wet = bw(ping_pong(pl, 3 * T16, 0.42), "highpass", 300, 2)
    bel = bw(get("bell"), "highpass", 400, 2)

    ir = make_ir(1.8, 0.42)
    send = (bw(get("clap"), "highpass", 300, 2) * 0.22 + get("pad") * 0.35 + get("stab") * 0.30
            + lead * 0.10 + bw(get("tom"), "highpass", 200, 2) * 0.10 + get("snare") * 0.15
            + bel * 0.45 + pl * 0.25 + get("fx") * 0.2)
    verb = np.stack([C.fftconvolve(send[0], ir[0])[:L], C.fftconvolve(send[1], ir[1])[:L]])
    verb = bw(verb, "highpass", 250, 2)

    gains = dict(kick=0.95, bass=0.45, bassdist=0.18, sub=0.85, lead=0.62, delay=0.20,
                 clap=0.40, snare=0.26, hat=0.20, ghost=0.20, tom=0.36, pulse=0.06,
                 stab=0.20, pad=0.30, verb=0.16, bell=0.16, pluck=0.55, fx=0.22)

    stems = {}
    stems["drums"] = (get("kick") * gains["kick"] + bw(get("clap"), "highpass", 160, 2) * gains["clap"]
                      + bw(get("snare"), "highpass", 160, 2) * gains["snare"]
                      + bw(get("hat"), "highpass", 6000, 2) * gains["hat"]
                      + bw(get("ghost"), "highpass", 1200, 2) * gains["ghost"]
                      + bw(get("tom"), "highpass", 95, 2) * gains["tom"])
    stems["bass"] = (get("sub") * gains["sub"] + bw(get("bass"), "highpass", 38, 2) * sc_full * gains["bass"]
                     + bw(get("bassdist"), "highpass", 250, 2) * sc_full * gains["bassdist"])
    stems["lead"] = (lead * sc_lead * gains["lead"] + lead_wet * sc_pad * gains["delay"]
                     + pl * sc_lead * gains["pluck"] + pl_wet * sc_pad * gains["delay"])
    stems["keys"] = (bw(get("stab"), "highpass", 160, 2) * sc_stab * gains["stab"]
                     + bw(get("pad"), "highpass", 150, 2) * sc_pad * gains["pad"]
                     + bel * sc_pad * gains["bell"] + bw(get("pulse"), "highpass", 600, 2) * gains["pulse"])
    stems["fx"] = bw(get("fx"), "highpass", 120, 2) * gains["fx"] + verb * sc_pad * gains["verb"]

    # smooth transition at bar 20 -> 21: a low-pass sweep over the last beat, opening on bar 21
    t = np.arange(L) / SR
    t20 = T(20, 8, False)
    t21 = T(21, 0, False)
    w = np.clip((t - t20) / (t21 - t20), 0, 1) ** 1.5 * 0.85
    w[t >= t21] = 0.85 * np.clip(1 - (t[t >= t21] - t21) / (4 * T16), 0, 1)
    for k in stems:
        dark = bw(stems[k], "lowpass", 700, 2, zero_phase=True)
        stems[k] = stems[k] * (1 - w) + dark * w
    out = sum(stems.values())

    out = out[:, :n]
    stems = {k: v[:, :n] for k, v in stems.items()}
    x, lufs, tp = master(out, True)
    return x, lufs, tp, mix.events, cues, stems


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "full"
    x, lufs, tp, events, cues, stems = render()
    assert x.shape[1] == N_TOTAL, x.shape
    if mode == "full":
        write_wav(os.path.join(ROOT, "THE_STROKE_V2_FINAL.wav"), x)
        g = np.abs(x).max() / max(np.abs(sum(stems.values())).max(), 1e-9)
        ev = {}
        for name, tt in events:
            ev.setdefault(name, []).append(tt)
        json.dump(dict(bpm=C.BPM, bar=BAR, beat=4 * T16, s16=T16, swing=C.SWING, bars=NBARS,
                       duration=N_TOTAL / SR, cuts=[], cues=cues,
                       sections=[[nm, (a - 1) * BAR, b * BAR] for nm, a, b in SECTIONS],
                       events={k: sorted(set(v)) for k, v in ev.items()}),
                  open(os.path.join(ROOT, "score_events_v2.json"), "w"), indent=0)
        print(f"full V2: {x.shape[1] / SR:.3f}s  {lufs:.2f} LUFS  TP {tp:.2f} dBTP")
    if mode in ("full", "stems"):
        # stems at pre-master scale (sum = pre-limiter mix)
        for k, v in stems.items():
            pk = np.abs(v).max()
            write_wav(os.path.join(ROOT, "stems", f"stem_{k}.wav"), v / max(pk, 1.0) * 0.98)
