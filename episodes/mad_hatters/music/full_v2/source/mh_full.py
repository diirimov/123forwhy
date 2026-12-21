"""V2 (2026-12-21, the user's "V3 MAJOR QUALITY POLISH" notes): same melody, instruments, tempo, grid and length.
  * MERCURY (bar 9): no more band stop. One short impact (tutti hit + a deep sub drop, ~0.8 s of emphasis) and the
    kick, bass, clap and hats keep running underneath; the tic pickup is kept.
  * Heavier middle groove (bars 9-30): busy bass everywhere, a sine sub under every long bass note, octave pops.
  * A variation every 8 bars: bars 9-16 kick pickups + offbeat tambourine; 17-24 ghost snares + clap doubles; 25-32
    16th hats, open hats, kick pickups; and a fill on the last bar of every 4-bar phrase.
  * A new final melodic variation (bars 23-30, 40-54.5 s): a syncopated hook variant, a clarinet harmony line in
    thirds over the climax, a music-box descant over the payoff (the daughter's theme).
  * The resolution: after the final hit a soft music-box echo of the hook's first notes, inside 60.000 s.
Bars 1-8 are unchanged (the narration window is bit-identical in intent; the master is re-rendered).

THE MAD HATTERS - full soundtrack (60.000 s = 33 bars at 132 BPM), extended from the approved hook preview
MAD HATTERS V1 "MAD VICTORIAN DANCE" (../../hooks/source/mh_v1.py, approved 2026-12-21).

Rule (CLAUDE.md 4): the full track uses ONLY the preview's material - the hook, its answer, the Neapolitan slip, the
G7(b9) run, the pocket-watch freeze and the same instruments (clarinet, upright piano lead and chops, violin and
cello pizzicato, rubber + contrabass bass, kick, clap, snare, swung hats, tambourine, hat block, pocket watch,
scissors). Bars 1-8 are the preview note for note (the same humanisation seeds); bar 8's run now leads into the
MERCURY hit instead of the preview's final hit. The rest develops that material, with the groove kept all the way
to the final hit:

 bar  time    section     story (storyboard)                music
 1-8  0.00    A hook      hook / memory / factory           the approved preview (freeze bar 4 beat 4, drop bar 5)
 9    14.55   MERCURY     "MERCURY."                        tutti hit on C (the preview's final-hit chord) +
                                                            2 beats of only the watch, groove back on beat 3
 10   16.36   mercury     factory                           ANS2 falls over Ab7 -> G7
 11   18.18   body        inside the body                   pizzicato takes the hook in the high octave, the
                                                            clarinet doubles it low (chalumeau); watch louder
 15   25.45   symptoms    first symptoms                    hook back on clarinet + piano with the tic doubled
                                                            (tremor turns); freeze 2 bar 18 beat 4 (the clock)
 19   32.73   drop 2      personality changes               drop: crash + sub, hook in piano octaves, tambourine;
                                                            bar 21 the slip onto Db (the slam), bar 22 ANS2
 23   40.00   street      "the mad hatters" (climax)        ANS1 + its sequence a step up, hook in two octaves,
                                                            scissors + block busier, tambourine 16ths; bar 26 run
 27   47.27   payoff      years later (false relief)        the hook in A-flat major and E-flat major, vibrato
                                                            clarinet, softer chops; back to Fm-G7 / Ab7-G7
 31   54.55   ending      the 1941 ending                   the hook again (the loop link), bar 32 the run
 33   58.18   final hit   "MAD AS A HATTER"                 the preview's final hit on C, the watch ticks on to
                                                            60.000 s and loops into bar 1
"""
import numpy as np
import kz_song
import tet_inst as T
import sa2_inst as A
import cp_inst as C
import mh_inst as M
from mh_parts import phrase, play, hits, kicks, nm, Hum
from dsp import make_ir, SR

NAME = "MAD_HATTERS_V2_FINAL"
TITLE = "MAD AS A HATTER (full soundtrack V2: short MERCURY impact, heavier middle groove, 8-bar variations, final variation)"
BPM = 132.0
SWING8 = 0.59
NBARS = 32                                   # + the final hit on bar 33's downbeat
LENGTH = 33 * 4 * 60.0 / BPM                 # 60.000 s exactly
DELAY = 60.0 / BPM * 0.75
FADE_OUT = 0.12

ROOT = {"Cm": nm("C2"), "Fm": nm("F2"), "G7": nm("G1"), "Ab7": nm("Ab1"), "Db": nm("Db2"), "G7b9": nm("G1"),
        "Ab": nm("Ab1"), "Eb": nm("Eb2")}
FIFTH = {k: 7 for k in ROOT}
VOICE = {"Cm": (55, 60, 63, 67), "Fm": (56, 60, 65, 68), "G7": (55, 59, 62, 65), "Ab7": (56, 60, 63, 66),
         "Db": (56, 61, 65, 68), "G7b9": (55, 59, 65, 68), "Ab": (56, 60, 63, 68), "Eb": (55, 58, 63, 67)}
PIZZ = {"Cm": (72, 75, 79, 84), "Fm": (72, 77, 80, 84), "G7": (71, 74, 77, 79), "Ab7": (72, 75, 78, 80),
        "Db": (73, 77, 80, 85), "G7b9": (71, 74, 77, 80), "Ab": (72, 75, 80, 84), "Eb": (70, 75, 79, 82)}

# ------------------------------------------------------------------------------------------------ melody
HOOK1 = phrase("0:1:G4:x.85 2:1:C5:a 3:1:B4:t:x.7 4:2:C5:x.9 6:2:Eb5:a:s 8:2:D5:x.88 10:2:C5:a 12:4:G4:v")
HOOK2 = phrase("0:1:Ab4:x.85 2:1:C5:a 3:1:B4:t:x.7 4:2:C5:x.9 6:2:F5:a:s 8:2:Eb5:x.88 10:2:D5:a 12:4:B4:v")
ANS1 = phrase("0:2:G5:a:s 2:1:Eb5:x.85 3:1:D5:t:x.75 4:2:Eb5:x.9 6:2:G5:a 8:1:F#5:x.8 9:1:G5:g:x.85 "
              "10:2:Ab5:a:s 12:4:G5:v")
ANS2 = phrase("0:1:Gb5:a 1:1:F5:g:x.85 2:2:Eb5:a 4:2:C5:x.9 6:2:Eb5:a 8:2:D5:x.9 10:2:B4:a")
SLIP = phrase("0:1:Ab4:x.85 2:1:Db5:a 3:1:C5:t:x.7 4:2:Db5:x.9 6:2:F5:a:s 8:2:Eb5:x.88 10:2:Db5:a 12:4:Ab4:v")
RUN = phrase("0:1:Ab5:a 1:1:G5:x.8 2:1:F5:x.85 3:1:Eb5:x.8 4:1:D5:x.85 5:1:C5:x.8 6:2:B4:a 8:2:D5:x.9 "
             "10:2:F5:a 12:2:Ab5:a 14:2:B5:a:s")          # (the preview's run, unchanged)
# --- developments of the same material
# the tic doubled: the C-B-C turn now also twitches on beat 3 and on the held note (the tremor spreading)
HOOK1T = phrase("0:1:G4:x.85 2:1:C5:a 3:1:B4:t:x.7 4:2:C5:x.9 6:2:Eb5:a:s 8:1:D5:x.88 9:1:C#5:t:x.65 "
                "10:2:C5:a 12:1:G4:x.9 13:1:F#4:t:x.6 14:2:G4:v")
HOOK2T = phrase("0:1:Ab4:x.85 2:1:C5:a 3:1:B4:t:x.7 4:2:C5:x.9 6:2:F5:a:s 8:1:Eb5:x.88 9:1:D5:t:x.65 "
                "10:2:D5:a 12:1:B4:x.9 13:1:A#4:t:x.6 14:2:B4:v")
# ANS1's sequence a step up over Fm -> G7 (the street: everybody starts to stare)
ANS3 = phrase("0:2:Ab5:a:s 2:1:F5:x.85 3:1:Eb5:t:x.75 4:2:F5:x.9 6:2:Ab5:a 8:1:G5:x.8 9:1:Ab5:g:x.85 "
              "10:2:B5:a:s 12:4:G5:v")
# the hook's exact shape in A-flat major and in E-flat major (the false relief: the daughter's care)
HOOK_AB = phrase("0:1:Eb5:x.8 2:1:Ab5:a 3:1:G5:t:x.65 4:2:Ab5:x.85 6:2:C6:a:s 8:2:Bb5:x.85 10:2:Ab5:a 12:4:Eb5:v")
HOOK_EB = phrase("0:1:Bb4:x.8 2:1:Eb5:a 3:1:D5:t:x.65 4:2:Eb5:x.85 6:2:G5:a:s 8:2:F5:x.85 10:2:Eb5:a 12:4:Bb4:v")
# V2: the syncopated hook variant (bar 25) and the harmony line in thirds (bars 23-26)
HOOK1V = phrase("0:1:G4:x.85 1:1:Ab4:x.6 2:1:C5:a 3:1:B4:t:x.7 4:1:C5:x.9 5:1:D5:x.65 6:2:Eb5:a:s 8:1:F5:x.8 "
                "9:1:Eb5:x.75 10:2:D5:a 12:1:C5:x.85 13:1:B4:t:x.65 14:2:C5:v")
HARM = {22: phrase("0:2:Eb5:x.7 4:2:C5:x.65 6:2:Eb5:x.7 8:2:Eb5:x.6 10:2:F5:x.7 12:4:Eb5:x.65:v"),
        23: phrase("0:2:F5:x.7 4:2:C5:x.65 6:2:F5:x.7 8:2:D5:x.6 10:2:F5:x.7 12:4:D5:x.65:v")}
# the music-box descant over the payoff: the hook's opening cell, high and slow (the daughter's theme)
MBOX = {26: phrase("0:2:Eb6 2:2:Ab6 4:4:G6 8:4:Ab6 12:4:C7"),
        27: phrase("0:2:Bb5 2:2:Eb6 4:4:D6 8:4:Eb6 12:4:G6"),
        28: phrase("0:2:C6 2:2:F6 4:4:Eb6 8:4:D6 12:4:B5"),
        29: phrase("0:2:Gb6 2:2:F6 4:4:Eb6 8:4:D6 12:4:B5")}
TIC = phrase("12:1:G4:x.7 13:1:C5:a:x.85 14:1:B4:t:x.7 15:1:C5:x.8")     # MERCURY bar: the tic alone, a pickup


def P(ch, mel=None, sec="", **k):
    d = dict(ch=ch, mel=mel, sec=sec, full=False, busy=False, stop=False, halt=False, tamb=None, cello=False,
             pizz=0.42, chop=0.5, watch=0.38, clap=1.0, lead="clar", pl_oct=False, crash=False, scis=None,
             block2=False, clv=0.9, plv=0.42, cl_oct=0, impact=False, halt2=False)
    d.update(k)
    return d


# ------------------------------------------------------------------------------------------------ the form
F = dict(full=True, busy=True, tamb=2, cello=True, pizz=0.5, chop=0.58, watch=0.3, pl_oct=True, plv=0.5)
PLAN = [
    # A: the approved preview (bars 1-8)
    P(("Cm", "Cm"), HOOK1, "hook", scis="b"),
    P(("Fm", "G7"), HOOK2, scis="a"),
    P(("Cm", "Cm"), ANS1, "answer"),
    P(("Ab7", "G7"), ANS2, stop=True),
    P(("Cm", "Cm"), HOOK1, "hook_full", crash=True, scis="b", **F),
    P(("Fm", "G7"), HOOK2, scis="a", **F),
    P(("Db", "Db"), SLIP, "slip", **F),
    P(("G7b9", "G7b9"), RUN, "run", **dict(F, tamb=1)),
    # MERCURY (bars 9-10)
    P(("Cm", "Cm"), TIC, "mercury", impact=True, **dict(F, tamb=None, pl_oct=False)),
    P(("Ab7", "G7"), ANS2, scis="a", **F),
    # BODY (bars 11-14): pizzicato takes the hook up high, the clarinet doubles it low; no tambourine, no snare
    P(("Cm", "Cm"), HOOK1, "body", lead="pizz", watch=0.5, chop=0.42, pizz=0.34, clap=0.85, busy=True),
    P(("Fm", "G7"), HOOK2, lead="pizz", watch=0.5, chop=0.42, pizz=0.34, clap=0.85, busy=True),
    P(("Cm", "Cm"), HOOK1, lead="pizz", watch=0.5, chop=0.42, pizz=0.34, clap=0.85, cello=True, busy=True),
    P(("Ab7", "G7"), ANS2, lead="pizz", watch=0.5, chop=0.46, pizz=0.38, clap=0.9, cello=True, scis="a", busy=True),
    # SYMPTOMS (bars 15-18): the hook with the tic doubled; freeze 2 on beat 4 of bar 18 (the clock at night)
    P(("Cm", "Cm"), HOOK1T, "symptoms", busy=True, scis="b", cello=True),
    P(("Fm", "G7"), HOOK2T, busy=True, scis="a", cello=True),
    P(("Cm", "Cm"), ANS1, busy=True, cello=True, pizz=0.46),
    P(("Ab7", "G7"), ANS2, stop=True, cello=True),
    # DROP 2 (bars 19-22): personality changes; bar 21 the slip (the slam), bar 22 ANS2 (regret)
    P(("Cm", "Cm"), HOOK1, "drop2", crash=True, scis="b", **F),
    P(("Fm", "G7"), HOOK2, scis="a", **F),
    P(("Db", "Db"), SLIP, "slam", crash=True, **F),
    P(("Ab7", "G7"), ANS2, **dict(F, tamb=None, chop=0.5)),
    # STREET (bars 23-26): the climax; every layer, extra workshop percussion
    P(("Cm", "Cm"), ANS1, "street", scis="c", block2=True, **dict(F, tamb=1)),
    P(("Fm", "G7"), ANS3, scis="c", block2=True, **dict(F, tamb=1)),
    P(("Cm", "Cm"), HOOK1V, scis="c", block2=True, cl_oct=12, **dict(F, tamb=1)),
    P(("G7b9", "G7b9"), RUN, block2=True, **dict(F, tamb=1)),
    # PAYOFF (bars 27-30): A-flat major / E-flat major false relief, the groove kept
    P(("Ab", "Ab"), HOOK_AB, "payoff", busy=True, cello=True, pizz=0.38, chop=0.44, clap=0.8, watch=0.34,
      pl_oct=True, plv=0.38, clv=0.88),
    P(("Eb", "Eb"), HOOK_EB, busy=True, cello=True, pizz=0.38, chop=0.44, clap=0.8, watch=0.34, pl_oct=True, plv=0.38),
    P(("Fm", "G7"), HOOK2, busy=True, cello=True, pizz=0.44, chop=0.5, clap=0.9, scis="a", pl_oct=True),
    P(("Ab7", "G7"), ANS2, busy=True, cello=True, pizz=0.46, chop=0.52, tamb=2),
    # ENDING (bars 31-32): the hook (the loop link) and the run into the final hit
    P(("Cm", "Cm"), HOOK1, "ending", crash=True, scis="b", **F),
    P(("G7b9", "G7b9"), RUN, "final_run", **dict(F, tamb=1)),
]
assert len(PLAN) == NBARS
CHORDS = [p["ch"] for p in PLAN]


def muted(p, s):
    """steps where the band is silent: beat 4 of a freeze bar, beats 1-2 of the MERCURY bar (after the hit)."""
    return (p["stop"] and s >= 12) or (p["halt"] and 0 < s < 8)


# ------------------------------------------------------------------------------------------------ players
def clarinet(m, d, v, prev, fl, idx):
    if "t" in fl:
        d = min(d, 0.1)
    return M.clarinet(m, d, v, idx=idx, scoop=(0.7 if "s" in fl else 0.0),
                      glide=(prev if ("g" in fl and prev is not None) else None),
                      vib=(22.0 if "v" in fl else 0.0), accent="a" in fl)


def clarinet_low(m, d, v, prev, fl, idx):
    """the chalumeau double of the BODY section: legato, softer, vibrato only on the long notes"""
    return M.clarinet(m, d, v * 0.8, idx=idx + 3, scoop=(0.4 if "s" in fl else 0.0),
                      glide=(prev if ("g" in fl and prev is not None) else None),
                      vib=(16.0 if "v" in fl else 0.0), accent=False)


def piano_note(m, d, v, prev, fl, idx):
    return C.piano(m, min(d, 0.16), v * (1.12 if "a" in fl else 1.0), kind="upright", release=0.045, bright=1.5)


def pizz_lead(m, d, v, prev, fl, idx):
    return A.vsco("vln_pizz", m, 0.3, v * (1.1 if "a" in fl else 0.95), idx=idx)


MID = range(8, 30)                           # V2: bars 9-30 get the heavier groove


def sub_sine(m, d, v):
    """V2: a clean sine sub an octave (or two) under the bass note, 35-70 Hz, short attack, soft release"""
    f = 440.0 * 2 ** ((m - 69) / 12.0)
    while f > 70.0:
        f /= 2.0
    n = int((d + 0.06) * SR)
    t = np.arange(n) / SR
    env = np.minimum(t / 0.004, 1.0) * np.exp(-t / max(d * 0.9, 0.05)) * np.minimum(1.0, (n / SR - t) / 0.05)
    return np.sin(2 * np.pi * f * t) * env * v


def bass_note(song, bar, s, l, m, v, pop, hum, slide=None):
    t = song.t(bar, s) + hum.ms(1.0)
    d = song.dur(bar, s, l) * 0.9
    y = A.rubber(m, d, v, snap=(3.5 if pop else 2.0), snap_t=(0.012 if pop else 0.016), bright=(1.25 if pop else 1.0),
                 glide=slide, tau=0.045, seed=bar * 16 + int(s))
    song.add("bass", y, t)
    if not pop:
        p = A.vsco("cb_pizz", m + 12, d, 0.85 * v, idx=bar + int(s), rel=0.05)
        song.add("bass_wood", p, t)
        if bar in MID:
            song.add("bass_sub", sub_sine(m, d, 0.9 * v), t)
    song.note("bass", t, m, d, v)


def bassline(song, bar):
    p = PLAN[bar]
    hum = Hum(bar * 5 + 2)
    c1, c2 = p["ch"]
    r1, r2 = ROOT[c1], ROOT[c2]
    nxt = ROOT[PLAN[bar + 1]["ch"][0]] if bar + 1 < NBARS else ROOT["Cm"]
    if nxt < 34:
        nxt += 12
    busy = p["busy"]
    pat = [(2, 1.4, r1, 1.0, False), (3, 0.8, r1 + 12, 0.72, True), (6, 1.4, r1 + FIFTH[c1], 0.9, False),
           (10, 1.4, r2, 1.0, False), (11, 0.8, r2 + 12, 0.72, True)]
    if busy:
        pat += [(7, 0.8, r1 + FIFTH[c1] + 12, 0.62, True)]
    if bar in MID and not p["stop"]:
        pat += [(13, 0.8, r2 + 12, 0.55, True)]                                  # V2: an extra octave pop
    if not p["stop"]:
        pat += [(14, 1.4, nxt - 1 if (nxt - 1) % 12 != r2 % 12 else nxt + 1, 0.88, False)]
        if busy:
            pat += [(15, 0.8, nxt + 11, 0.6, True)]
    pat = [q for q in pat if not muted(p, q[0])]
    k = 1.15 if bar in MID else 1.0                     # V2: the middle groove leans on the bass
    for s, l, m, v, pop in sorted(pat):
        bass_note(song, bar, s, l, m, v * k, pop, hum)


def chops(song, bar):
    p = PLAN[bar]
    hum = Hum(bar * 3 + 9)
    for s in (2, 6, 10, 14):
        if muted(p, s):
            continue
        ch = p["ch"][0 if s < 8 else 1]
        t = song.t(bar, s) + hum.ms(3)
        v = p["chop"] * (1.0 if s in (6, 14) else 0.86) * hum.v()
        song.add("piano_chop", C.chord_piano(VOICE[ch], 0.085, v, kind="upright", spread_ms=4, release=0.04,
                                             seed=bar * 16 + s), t, pan=(-0.3 if s in (2, 10) else 0.3))


def pizz(song, bar):
    p = PLAN[bar]
    vel = p["pizz"]
    hum = Hum(bar * 13 + 4)
    order = (0, 2, 1, 3, 2, 1)
    for k, s in enumerate((0, 3, 6, 8, 11, 14)):
        if muted(p, s) or (p["halt"] and s == 0):
            continue
        ch = p["ch"][0 if s < 8 else 1]
        m = PIZZ[ch][order[k]]
        t = song.t(bar, s) + hum.ms(3)
        song.add("pizz", A.vsco("vln_pizz", m, 0.25, vel * (1.0 if s in (0, 8) else 0.82) * hum.v(), idx=k + bar),
                 t, pan=(-0.35 if k % 2 else 0.25))
        song.note("pizz", t, m, 0.2, vel)
    if p["cello"]:
        for s in (0, 8):
            if muted(p, s) or (p["halt"] and s == 0):
                continue
            ch = p["ch"][0 if s < 8 else 1]
            m = ROOT[ch] + 24 if ROOT[ch] + 24 < 52 else ROOT[ch] + 12
            song.add("cello_pizz", A.vsco("cello_pizz", m, 0.35, vel * 1.1, idx=bar + s), song.t(bar, s) + 0.004)


def drums(song, bar):
    p = PLAN[bar]
    ks = [s for s in (0, 4, 8, 12) if not muted(p, s) and not (p["impact"] and s == 0)]
    kicks(song, bar, steps=tuple(ks), tail_hz=49.0)
    g = bar // 8                                         # V2: a variation every 8 bars
    last = (bar + 1) % 4 == 0 and bar >= 8 and not p["stop"] and p["mel"] is not RUN
    if (g == 1 and bar % 2 == 1 and not p["stop"]) or (g == 3 and p["sec"] != "final_run" and not last):
        kicks(song, bar, steps=(14,), vel=0.5, tail_hz=52.0, length=0.3)
    if g == 1 and not p["tamb"]:
        hits(song, "tamb", lambda v, i: M.kit("tamb", v, idx=i), bar,
             [(s, 0.8) for s in (2, 6, 10, 14) if not muted(p, s)], vel=0.3, pan=-0.25, seed=7)
    if g == 2:
        hits(song, "snare", lambda v, i: M.kit("snare_ns", v, idx=i), bar,
             [(s, 1.0) for s in (7, 15) if not muted(p, s)], vel=0.22, pan=0.1, seed=3)
    if g == 3:
        hits(song, "hat", lambda v, i: M.kit("hat_o", v, idx=i, length=0.18), bar,
             [(s, 1.0) for s in (6, 14) if not muted(p, s)], vel=0.28, pan=0.3, seed=9)
    if last:                                             # a fill on the last bar of every 4-bar phrase
        hits(song, "snare", lambda v, i: M.kit("snare_ns", v, idx=i), bar,
             [(12, 0.45), (13, 0.55), (14, 0.7), (15, 0.9)], vel=0.4, pan=-0.05, seed=5)
        hits(song, "block", lambda v, i: M.hatblock(v, idx=i, pitch=1), bar, [(13, 0.8), (15, 1.0)], vel=0.5,
             pan=-0.4, seed=6)
    for s in (4, 12):
        if muted(p, s):
            continue
        rng = np.random.default_rng(bar * 41 + s)
        t = song.t(bar, s)
        song.add("clap", T.clap(0.9 * p["clap"], rng), t + 0.001)
        song.add("clap", M.kit("clap_solo", 0.55 * p["clap"], idx=bar + s), t - 0.002, pan=0.12)
        if p["sec"] not in ("body",) and not (p["lead"] == "pizz"):
            song.add("snare", M.kit("snare", 0.5, idx=bar * 2 + s // 4), t, pan=-0.05)
    hs = (2, 6, 10, 14, 15) if p["full"] else (2, 6, 10, 14)
    if bar // 8 == 3:
        hs = tuple(range(1, 16))                         # V2: 16th hats in the last 8 bars
    hits(song, "hat", lambda v, i: M.kit("hat_c", v, idx=i), bar,
         [(s, 1.0 if s % 4 == 2 else 0.45) for s in hs if not muted(p, s)], vel=0.5, pan=0.3)
    bs = [7, 15] + ([3, 11] if p["block2"] else [])
    hits(song, "block", lambda v, i: M.hatblock(v, idx=i, pitch=-2), bar,
         [(s, 1.0 if s in (7, 15) else 0.7) for s in sorted(bs) if not muted(p, s)], vel=0.55, pan=-0.4)
    if p["tamb"]:
        hits(song, "tamb", lambda v, i: M.kit("tamb", v, idx=i), bar,
             [(s, 1.0 if s % 4 == 2 else 0.5) for s in range(1, 16, p["tamb"]) if not muted(p, s)], vel=0.35,
             pan=-0.25)


def watch_ticks(song, bar, vel):
    p = PLAN[bar] if bar < NBARS else None
    hum = Hum(bar * 19 + 1)
    for k, s in enumerate(range(0, 16, 2)):
        if p is not None and p["stop"] and s >= 12:
            continue
        song.add("watch", M.watch(vel * hum.v(0.9, 1.05), tock=bool(k % 2), seed=bar * 8 + k),
                 song.t(bar, s) + hum.ms(0.6), pan=0.45)


def freeze(song, bar):
    """the preview's freeze: the band stops on beat 4, the watch speaks alone, the clarinet rips into the next bar"""
    t0, t1 = song.t(bar, 12), song.t(bar + 1, 0)
    song.stop_marks.append((t0, t1))
    song.add("watch", M.watch(0.75, tock=False, seed=901 + bar), song.t(bar, 12), pan=0.3)
    song.add("watch", M.watch(0.7, tock=True, seed=902 + bar), song.t(bar, 14), pan=0.3)
    rip_t = song.t(bar, 12.2)
    rip_d = t1 - rip_t + 0.06
    song.add("clarinet", A.vsco("clar_sus", nm("C5"), rip_d, 0.85, idx=3, glide=nm("G4"), glide_t=rip_d * 0.8,
                                rel=0.03), rip_t, pan=-0.08)
    song.note("lead", rip_t, nm("C5"), rip_d, 0.85)
    return t0


def tutti_hit(song, t, seed, big=1.0):
    """the preview's final-hit chord on C"""
    rng = np.random.default_rng(seed)
    song.add("kick", T.kick(1.0, rng), t)
    song.kicks.append(t)
    song.add("crash", M.kit("crash", 0.6 * big, idx=2), t, pan=-0.15)
    song.add("boom", A.sub_boom(1.0 * big, f0=80, f1=36, decay=0.5), t)
    song.add("bass", A.rubber(nm("C2"), 0.45, 1.0, snap=2.0, seed=7), t + 0.002)
    song.add("bass_wood", A.vsco("cb_pizz", nm("C3"), 0.45, 0.9, idx=5), t + 0.002)
    song.add("piano_chop", C.chord_piano((48, 55, 60, 63, 67, 72), 0.5, 0.8, kind="upright", spread_ms=8,
                                         release=0.25, seed=5), t)
    song.add("clarinet", A.vsco("clar_sus", nm("C5"), 0.42, 0.95, idx=9, scoop=0.5, rel=0.08), t, pan=-0.08)
    song.add("piano_lead", C.piano(nm("C6"), 0.4, 0.55, kind="upright", release=0.2), t, pan=0.15)
    song.add("pizz", A.vsco("vln_pizz", nm("C5"), 0.4, 0.6, idx=2), t + 0.003, pan=-0.3)
    song.add("pizz", A.vsco("vln_pizz", nm("G5"), 0.4, 0.55, idx=3), t + 0.006, pan=0.3)
    song.add("clap", T.clap(0.8, rng), t)
    song.note("lead", t, nm("C5"), 0.42, 0.95)


def build():
    song = kz_song.Song(NAME, TITLE, BPM, LENGTH, swing=0.5, key="C minor (harmonic; blue F#, Neapolitan Db; "
                        "A-flat / E-flat major false relief)", swing8=SWING8)
    song.stop_marks = []
    desc = {"hook": "Clarinet + staccato piano hook from sample 0 (the approved preview)",
            "answer": "The answer climbs (blue F#5, Ab5); freeze on beat 4 of bar 4",
            "hook_full": "Drop: hook with piano octaves, cellos, tambourine",
            "slip": "The hook slips a semitone onto the Neapolitan Db",
            "run": "G7(b9) run up into the MERCURY hit",
            "mercury": "MERCURY: tutti hit on C, 2 beats of the watch alone, the tic as a pickup; ANS2 over Ab7-G7",
            "body": "Pizzicato takes the hook in the high octave, the clarinet doubles it low; watch forward",
            "symptoms": "The hook with the tic doubled (tremor turns); freeze 2 on beat 4 of bar 18",
            "drop2": "Drop 2: crash + sub, hook in piano octaves, tambourine",
            "slam": "The slip onto Db with a crash (the slam), then ANS2",
            "street": "Climax: ANS1 + its sequence, hook in two octaves, tambourine 16ths, scissors + block",
            "payoff": "False relief: the hook in A-flat major and E-flat major, then Fm-G7 / Ab7-G7",
            "ending": "The hook returns (loop link)",
            "final_run": "G7(b9) run up into the final hit"}
    for b, p in enumerate(PLAN):
        for half, ch in enumerate(p["ch"]):
            song.chord(b, 8 * half, ch)
        if p["sec"]:
            song.section(b, p["sec"], desc[p["sec"]])
    song.section(NBARS, "final_hit", "Final hit on C; the pocket watch ticks on into the loop")
    for b, p in enumerate(PLAN):
        drums(song, b)
        watch_ticks(song, b, p["watch"])
        bassline(song, b)
        chops(song, b)
        pizz(song, b)
        mel = p["mel"]
        if p["lead"] == "pizz":
            play(song, "pizz_lead", b, mel, pizz_lead, vel=0.62, pan=0.18, transpose=12, seed=4, layer="lead",
                 hum_ms=3)
            play(song, "clarinet", b, mel, clarinet_low, vel=0.8, pan=-0.08, seed=1, layer="clar_low",
                 transpose=-12, shift=-0.010, gate=0.96)
        else:
            play(song, "clarinet", b, mel, clarinet, vel=p["clv"], pan=-0.08, seed=1, layer="lead", shift=-0.010,
                 transpose=0)
            if p["cl_oct"]:
                play(song, "piano_lead", b, mel, piano_note, vel=0.3, pan=0.2, transpose=24, seed=5, log=False,
                     hum_ms=3)
            if not p["halt"]:
                play(song, "piano_lead", b, mel, piano_note, vel=p["plv"], pan=0.1, seed=2, log=False, hum_ms=3)
                if p["pl_oct"]:
                    play(song, "piano_lead", b, mel, piano_note, vel=0.36 if p["plv"] >= 0.42 else 0.3, pan=0.15,
                         transpose=12, seed=3, log=False, hum_ms=3)
        # scissors: (a) snip-snip at the end of the call, (b) one ringing snip on step 13, (c) the street pattern
        sc = p["scis"]
        if sc == "a":
            hits(song, "scissors", lambda v, i: M.scissors(v, seed=i), b, [(14, 0.9), (15, 1.0)], vel=0.6, pan=0.35)
        elif sc == "b":
            hits(song, "scissors", lambda v, i: M.scissors(v, seed=i, ring_midi=96), b, [(13, 0.8)], vel=0.45,
                 pan=-0.3)
        elif sc == "c":
            hits(song, "scissors", lambda v, i: M.scissors(v, seed=i), b, [(5, 0.7), (13, 0.85), (14, 0.7),
                                                                           (15, 0.95)], vel=0.55, pan=0.35)
        if p["stop"]:
            t0 = freeze(song, b)
            song.cue(t0, "FREEZE", f"bar {b + 1} beat 4: band stops, only the pocket watch: tick - tock", 3)
        if p["crash"] and b > 0:
            t = song.t(b, 0)
            song.add("crash", M.kit("crash", 0.5, idx=(1 if b == 4 else 1 + b % 3)), t, pan=0.2)
            song.add("boom", A.sub_boom(0.8, f0=85, f1=40), t)
            song.cue(t, "DROP", f"bar {b + 1}: {p['sec']} (crash + sub)", 3)
        if p["impact"]:                                  # V2: the MERCURY impact, the groove runs on
            t = song.t(b, 0)
            tutti_hit(song, t, seed=55, big=1.15)
            song.add("boom", A.sub_boom(1.0, f0=72, f1=31, sweep=0.22, decay=0.55), t)
            song.cue(t, "MERCURY_HIT", "bar 9: short impact (tutti hit + sub drop); kick, bass and clap run on", 3)
        if b in HARM:
            play(song, "clar2", b, HARM[b], clarinet, vel=0.55, pan=0.22, seed=11, layer="harm", shift=-0.006)
        if b in MBOX:
            play(song, "mbox", b, MBOX[b], lambda m, d, v, pr, fl, i: M.musicbox(m, v, seed=i, ring=1.1, glock=0.4),
                 vel=0.5, pan=0.2, seed=13, layer="mbox", hum_ms=2)
        if p["halt"]:
            t = song.t(b, 0)
            tutti_hit(song, t, seed=55, big=1.0)
            song.add("watch", M.watch(0.7, tock=False, seed=950), song.t(b, 2), pan=0.3)
            song.add("watch", M.watch(0.66, tock=True, seed=951), song.t(b, 6), pan=0.3)
            song.stop_marks.append((song.t(b, 0) + 0.45, song.t(b, 8)))
            song.cue(t, "MERCURY_HIT", "bar 9: tutti hit on C, then only the watch for 2 beats; groove back on beat 3",
                     3)
    # ---- final hit (bar 33 downbeat) and the watch ticking on into the loop
    tf = song.t(NBARS, 0)
    song.final_t = tf
    tutti_hit(song, tf, seed=99)
    hum = Hum(4242)
    for k, s in enumerate(range(4, 16, 2)):
        song.add("watch", M.watch(0.34 * (1 - 0.06 * k) * hum.v(0.95, 1.03), tock=bool(k % 2), seed=990 + k),
                 song.t(NBARS, s), pan=0.45)
    echo = phrase("4:2:G5:x.9 6:1:C6 7:1:B5:x.8 8:2:C6 10:4:G5:x.7")      # V2: the resolution, the hook's cell
    play(song, "mbox", NBARS, echo, lambda m, d, v, pr, fl, i: M.musicbox(m, v, seed=i, ring=0.55, glock=0.35),
         vel=0.32, pan=0.15, seed=17, layer="mbox", hum_ms=2)
    song.cue(tf, "FINAL_HIT", "final hit on C (bar 33 downbeat); the watch ticks on and loops into bar 1", 3)
    return song


def IRS():
    return dict(plate=make_ir(1.0, predelay=0.012, bright=1.0, seed=41, er_density=24, er_time=0.03, width=1.0),
                hall=make_ir(1.6, predelay=0.02, bright=0.8, seed=31, width=1.0),
                room=make_ir(0.5, predelay=0.005, bright=0.9, seed=32, er_density=20, er_time=0.03, width=0.8))


_I = dict(sc=2.5, rel=0.16)
MIX = {     # the approved preview's mix (+ the two new layers of the BODY section)
    "kick": dict(g=-1.5),
    "boom": dict(g=-7.0),
    "bass": dict(g=-3.0, sc=9.0, rel=0.13),
    "bass_wood": dict(g=-9.0, sc=6.0, rel=0.13, hp=70, room=-18),
    "clarinet": dict(g=0.5, hall=-14, room=-19, eq=((2800, 1.0, 1.0),), **_I),
    "piano_lead": dict(g=-4.0, room=-16, hall=-20, **_I),
    "piano_chop": dict(g=-6.0, hp=140, room=-15, **_I),
    "pizz": dict(g=-6.0, hall=-14, room=-18, **_I),
    "pizz_lead": dict(g=-3.0, hall=-13, room=-18, **_I),
    "cello_pizz": dict(g=-8.0, hp=60, hall=-18, **_I),
    "clap": dict(g=-3.0, hall=-17, room=-12),
    "snare": dict(g=-9.0, room=-14),
    "hat": dict(g=-5.0, lp=13000, **_I),
    "tamb": dict(g=-8.0, lp=12000, room=-18, **_I),
    "block": dict(g=-9.0, room=-16),
    "watch": dict(g=-6.0, room=-20),
    "scissors": dict(g=-7.0, room=-18),
    "crash": dict(g=-12.0, lp=10000, hall=-16),
    "bass_sub": dict(g=-4.5, sc=9.0, rel=0.13),                                  # V2
    "clar2": dict(g=-3.0, hall=-13, room=-19, eq=((2800, 1.0, 1.0),), **_I),    # V2 harmony line
    "mbox": dict(g=-9.0, hall=-11, room=-18, lp=9000, **_I),                    # V2 music-box descant
}
