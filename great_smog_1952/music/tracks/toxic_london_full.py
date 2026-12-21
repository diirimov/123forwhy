"""TOXIC LONDON - full 60-second soundtrack (134 BPM, F minor, lightly swung 16ths)

Extends the approved 8-bar preview (bars 1-8 are the preview arrangement) into:

  bars  1- 8  A1  approved preview: hook (clarinet + pizz), bounce bass, industrial groove
  bars  9-16  A2  hook harmonised in thirds, driving ghost-note bass, pipe answers, open steam
  bars 17-24  B   second section: Bbm | Bbm | Db | C | Bbm | Db | Eb | C
                  new 3-3-2 'foghorn' melody on clarinet + trombone, pizz chugs, march toms
  bars 25-32  A3  hook returns at full power (both clarinets, pizz octaves, brass every bar)
  bar  33     END hook half-phrase -> tutti F minor button -> ring out to 60.0 s

Writes the 60.0 s master, a seamless 32-bar loop and the beat map used by the animation.
"""
import json
import os
import numpy as np
import soundfile as sf
from engine.song import Song
from engine import instruments as I
from engine import dsp
from engine.dsp import SR, secs
from engine.instruments import m

BPM = 134
BARS = 33
LOOP = os.environ.get("TL_LOOP") == "1"   # loop render: 32 bars, no ending, tail folded back to the start
if LOOP:
    S = Song(BPM, bars=32, tail=2.5, swing=0.545, swing_unit=0.25, seed=134)
else:
    S = Song(BPM, bars=BARS, tail=60.0 - BARS * 4 * 60 / BPM, swing=0.545, swing_unit=0.25, seed=134)
    assert abs(S.length - 60.0) < 1e-6
spb = S.spb
st = spb / 4


def T(bar, step, swing=True):
    return S.t(bar, step / 4.0, swing=swing)


cl = I.Sampler("clarinet", skip_ms=105, tongue=0.07, gate_db=-30)
harp = I.Sampler("harp")
tuba = I.Sampler("tuba", skip_ms=55, tongue=0.1)
trb = I.Sampler("trombone", skip_ms=42, tongue=0.08)

A_CH = ["Fm", "Fm", "Db", "C"]
B_CH = ["Bbm", "Bbm", "Db", "C", "Bbm", "Db", "Eb", "C"]
CHORDS = A_CH * 4 + B_CH + A_CH * 2 + ["Fm"]
SECTION = ["A1"] * 8 + ["A2"] * 8 + ["B"] * 8 + ["A3"] * 8 + ["END"]
ROOT = {"Fm": m("F1"), "Db": m("Db2"), "C": m("C2"), "Bbm": m("Bb1"), "Eb": m("Eb2")}
EVENTS = {"hook": [], "melodyB": [], "snare": [], "fill": [], "stab": [], "pipe": []}

# ================================================================== BASS
BASS_CORE = [(0, 2, 0, 1.0), (3, 1, 12, 0.82), (6, 1, 0, 0.92), (7, 1, 12, 0.78), (10, 2, 0, 0.97), (13, 1, 12, 0.85)]
BASS_END = {0: [(14, 2, 7, 0.9)], 1: [(14, 1, 3, 0.85), (15, 1, 12, 0.7)], 2: [(14, 2, 7, 0.9)],
            3: [(14, 1, 4, 0.9), (15, 1, 16, 0.75)]}
GHOSTS = [(1, 1, 0, 0.45), (9, 1, 0, 0.45)]                      # A2/A3 drive
B_BASS = [(0, 2, 0, 1.0), (3, 1, 12, 0.82), (6, 2, 0, 0.95), (8, 1, 12, 0.75), (10, 2, 0, 0.95),
          (13, 1, 12, 0.82), (14, 2, 7, 0.88)]


def bass_note(bar, step, L, iv, v, r):
    f = I.hz(r + iv)
    vv = S.vel(v, 0.03)
    y = I.synth_bass(f, L * st * 0.82, vel=vv, cutoff=(2300 + 900 * vv, 240), ftau=0.06, res=0.38,
                     drive=2.6, release=0.025, sub_mix=0.0, square_mix=0.5)
    S.place("bass", y, T(bar, step))
    S.place("sub", I.sub(f if iv < 12 else f / 2, L * st * 0.8, release=0.03, harm=0.2, drive=1.3), T(bar, step))
    if step in (0, 10) and v > 0.9:
        ty = tuba.note(r + iv + 12, 0.16, S.vel(0.9, 0.05), release=0.06, bend=lambda t: -0.4 * np.exp(-t / 0.015))
        S.place("lowbrass", ty, T(bar, step) + 0.006 + S.jitter(3), pan=-0.1)


for bar in range(32):
    ch, sec = CHORDS[bar], SECTION[bar]
    r = ROOT[ch]
    if sec == "B":
        pat = B_BASS if bar != 23 else B_BASS[:5] + [(12, 1, 12, 0.8), (13, 1, 10, 0.8), (14, 1, 7, 0.85), (15, 1, 4, 0.85)]
    else:
        pat = BASS_CORE + BASS_END[bar % 4] + (GHOSTS if sec in ("A2", "A3") else [])
    for step, L, iv, v in pat:
        bass_note(bar, step, L, iv, v, r)
# ending: half bar of the core pattern, then the button
for step, L, iv, v in (BASS_CORE[:4] if not LOOP else []):
    bass_note(32, step, L, iv, v, ROOT["Fm"])
if not LOOP:
  S.place("bass", I.synth_bass(I.hz(m("F1")), 0.7, 1.0, cutoff=(3000, 200), drive=2.6, release=0.5, sub_mix=0,
                             square_mix=0.5), T(32, 8))
  S.place("sub", I.sub(I.hz(m("F1")), 0.9, release=0.6, harm=0.2, drive=1.3), T(32, 8))

# ================================================================== HOOK (approved melody, unchanged)
HOOK_A = [(0, 1.5, "C5", 1.0), (2, 1, "C5", .72), (3, 1.5, "Db5", .92), (5, 1, "C5", .78), (6, 2, "Ab4", .9),
          (8, 2, "F4", .95), (11, 1, "G4", .8), (12, 1.5, "Ab4", .9), (14, 2, "G4", .85)]
HOOK_B = [(0, 1.5, "C5", 1.0), (2, 1, "C5", .72), (3, 1.5, "Db5", .92), (5, 1, "C5", .78), (6, 2, "Ab4", .9),
          (8, 2, "F4", .95), (11, 1, "E4", .85), (12, 3.5, "F4", .92)]
# second clarinet: diatonic third below (F harmonic minor colours)
THIRD = {"C5": "Ab4", "Db5": "Bb4", "Ab4": "F4", "F4": "Db4", "G4": "E4", "E4": "C4"}


def clar(bar, step, L, n, v, pan=0.12, track="clarinet"):
    vv = S.vel(v, 0.05)
    bend = (lambda t: -0.45 * np.exp(-t / 0.018)) if v >= 0.9 else None
    y = cl.note(m(n), L * st * 0.78, vv, release=0.045, bend=bend, punch=0.25 + 0.3 * (v >= 0.9))
    S.place(track, y, T(bar, step) + S.jitter(4), pan=pan)


def pizz(bar, step, n, v, pan, dur=0.12, decay=0.16):
    S.place("pizz", harp.note(m(n), dur, S.vel(v, 0.06), release=0.08, decay=decay), T(bar, step) + S.jitter(3), pan=pan)


for bar in range(32):
    sec = SECTION[bar]
    if sec == "B":
        continue
    phrase = HOOK_A if bar % 2 == 0 else HOOK_B
    for step, L, n, v in phrase:
        clar(bar, step, L, n, v)
        EVENTS["hook"].append(round(T(bar, step), 4))
        S.place("pizz", harp.note(m(n) - 12, 0.12, S.vel(v * 0.95, 0.06), release=0.08, decay=0.16),
                T(bar, step) + S.jitter(3), pan=-0.22)
        hi = (sec == "A1" and bar >= 4) or sec == "A3" or (sec == "A2" and bar >= 12)
        if hi:
            S.place("pizz", harp.note(m(n), 0.1, S.vel(v * 0.8, 0.06), release=0.06, decay=0.12),
                    T(bar, step) + S.jitter(3), pan=0.45)
        if (sec == "A2" and bar >= 12) or sec == "A3":  # harmony clarinet
            clar(bar, step, L, THIRD[n], v * 0.8, pan=-0.3, track="clarinet2")
if not LOOP:
    # ending half-phrase + button
    for step, L, n, v in HOOK_A[:5]:
        clar(32, step, L, n, v)
        S.place("pizz", harp.note(m(n) - 12, 0.12, S.vel(v * 0.95, 0.06), release=0.08, decay=0.16), T(32, step), pan=-0.22)
    S.place("clarinet", cl.note(m("F4"), 0.9, 0.95, release=0.5), T(32, 8), pan=0.12)
    S.place("clarinet2", cl.note(m("C4"), 0.9, 0.8, release=0.5), T(32, 8), pan=-0.3)
    S.place("pizz", harp.note(m("F3"), 0.4, 0.95, release=0.4, decay=0.4), T(32, 8), pan=-0.22)
    S.place("pizz", harp.note(m("F4"), 0.4, 0.85, release=0.4, decay=0.4), T(32, 8), pan=0.45)

# ================================================================== B SECTION: the 'foghorn' melody
MEL_B = {
    16: [(0, 3, "Db5", .95), (3, 3, "C5", .85), (6, 2, "Bb4", .85), (8, 4, "F4", .95), (12, 2, "Ab4", .8), (14, 2, "Bb4", .85)],
    17: [(0, 3, "Db5", .95), (3, 3, "C5", .85), (6, 2, "Bb4", .85), (8, 6, "F5", 1.0), (14, 2, "Eb5", .85)],
    18: [(0, 3, "F5", .95), (3, 3, "Eb5", .85), (6, 2, "Db5", .85), (8, 4, "Ab4", .95), (12, 2, "Bb4", .8), (14, 2, "C5", .85)],
    19: [(0, 3, "Db5", .95), (3, 3, "C5", .85), (6, 2, "Bb4", .85), (8, 4, "G4", .95), (12, 4, "E4", .9)],
    20: [(0, 3, "Db5", .95), (3, 3, "C5", .85), (6, 2, "Bb4", .85), (8, 4, "F4", .95), (12, 2, "Ab4", .8), (14, 2, "Bb4", .85)],
    21: [(0, 3, "F5", .95), (3, 3, "Eb5", .85), (6, 2, "Db5", .85), (8, 6, "Ab5", 1.0), (14, 2, "F5", .85)],
    22: [(0, 3, "G5", .95), (3, 3, "F5", .85), (6, 2, "Eb5", .85), (8, 4, "Bb4", .95), (12, 2, "C5", .8), (14, 2, "Db5", .85)],
    23: [(0, 3, "E5", .95), (3, 3, "Db5", .85), (6, 2, "C5", .85), (8, 4, "G4", .95), (12, 1, "Bb4", .8),
         (13, 1, "Ab4", .8), (14, 1, "G4", .85), (15, 1, "E4", .9)],
}
for bar, phrase in MEL_B.items():
    for step, L, n, v in phrase:
        long_ = L >= 4
        vv = S.vel(v, 0.04)
        y = cl.note(m(n), L * st * 0.9, vv, release=0.08, bend=lambda t: -0.5 * np.exp(-t / 0.02),
                    vib=(5.0, 0.1, 0.25) if long_ else None, punch=0.35)
        S.place("clarinet", y, T(bar, step) + S.jitter(4), pan=0.12)
        ty = trb.note(m(n) - 12, L * st * 0.9, S.vel(v * 0.9, 0.04), release=0.09,
                      bend=lambda t: -0.6 * np.exp(-t / 0.02), vib=(4.6, 0.08, 0.3) if long_ else None)
        S.place("trombone", ty, T(bar, step) + 0.008 + S.jitter(5), pan=-0.15)
        EVENTS["melodyB"].append(round(T(bar, step), 4))

# pizz chugs on the off-beat 8ths in B (strings pushing the groove)
B_PZ = {"Bbm": ["F3", "Bb3", "Db4"], "Db": ["F3", "Ab3", "Db4"], "C": ["E3", "G3", "C4"], "Eb": ["G3", "Bb3", "Eb4"]}
for bar in range(16, 24):
    for step in (2, 6, 10, 14):
        for k, n in enumerate(B_PZ[CHORDS[bar]]):
            pizz(bar, step, n, 0.8 if step in (6, 14) else 0.65, -0.4 + 0.4 * k, dur=0.09, decay=0.1)

# ================================================================== LOW-BRASS STABS
STAB = {"Fm": ["C3", "F3", "Ab3"], "Db": ["Db3", "F3", "Ab3"], "C": ["C3", "E3", "G3"],
        "Bbm": ["Db3", "F3", "Bb3"], "Eb": ["Eb3", "G3", "Bb3"]}


def stab(bar, step, chord, L=0.13, v=0.82):
    for k, n in enumerate(STAB[chord]):
        y = trb.note(m(n), L, S.vel(v, 0.06), release=0.07, bend=lambda t: -0.6 * np.exp(-t / 0.02))
        S.place("lowbrass", y, T(bar, step) + 0.008 + S.jitter(5), pan=-0.35 + 0.35 * k)
    EVENTS["stab"].append(round(T(bar, step), 4))


for bar in range(32):
    sec = SECTION[bar]
    if (sec == "A1" and bar >= 4) or sec in ("A2", "A3"):
        for step in (6, 14):
            stab(bar, step, CHORDS[bar])
    if sec == "A3" and bar % 2 == 1:      # extra push in the climax
        stab(bar, 3, CHORDS[bar], 0.1, 0.7)
    if sec == "B" and bar % 2 == 1:       # answer the foghorn's long notes
        stab(bar, 10, CHORDS[bar], 0.12, 0.75)
if not LOOP:
    for k, n in enumerate(["C3", "F3", "Ab3"]):
        S.place("lowbrass", trb.note(m(n), 0.9, 0.95, release=0.5, bend=lambda t: -0.6 * np.exp(-t / 0.02)),
                T(32, 8) + 0.01, pan=-0.35 + 0.35 * k)
    S.place("lowbrass", tuba.note(m("F2"), 0.9, 0.95, release=0.5), T(32, 8) + 0.006)
    EVENTS["stab"].append(round(T(32, 8), 4))

# ================================================================== DRUMS & INDUSTRIAL PERCUSSION
K = I.kick(f_start=180, f_end=52, pitch_tau=0.03, decay=0.24, click=0.8, drive=2.8)
K2 = I.drum("Kit8", "kick", hp=45)
CL = [I.clap(seed=s, tone=1400, decay=0.13) for s in range(4)]
SN = I.drum("Kit3", "snare", hp=180)
HC = [I.hat(False, seed=s, tone=10000, decay=0.014) for s in range(8)]
STEAM = [I.steam(0.22, seed=s, tone=5200) for s in range(4)]
STEAM_L = [I.steam(0.45, seed=40 + s, tone=4800) for s in range(2)]
P_LO = [I.pipe(f=261.6, decay=0.07, seed=s) for s in range(3)]
P_HI = [I.pipe(f=349.2, decay=0.05, seed=10 + s, knock=0.6) for s in range(3)]
P_AB = [I.pipe(f=415.3, decay=0.05, seed=20 + s, knock=0.6) for s in range(2)]   # Ab4 pipe for answers
PISTON = I.thump(f=65.4, decay=0.07)
TOM = [I.thump(f=98.0, decay=0.11, seed=5) * 0.6, I.thump(f=87.3, decay=0.12, seed=6) * 0.6]
EXH = [I.breath("out", 0.28, seed=s) for s in range(3)]
INH = [I.breath("in", 0.24, seed=20 + s) for s in range(3)]

for bar in range(32):
    sec = SECTION[bar]
    for beat in range(4):
        t0 = T(bar, beat * 4, swing=False)
        S.place("kick", K * S.vel(1.0, 0.015), t0, mark="kick")
        S.place("kick", K2 * 0.3, t0)
    for step in (4, 12):
        S.place("snare", CL[(bar + step) % 4] * S.vel(0.95, 0.03), T(bar, step) + 0.001)
        S.place("snare", SN * 0.6, T(bar, step))
        EVENTS["snare"].append(round(T(bar, step), 4))
    for step in range(16):
        acc = {2: 0.85, 6: 0.85, 10: 0.85, 14: 0.85}.get(step, 0.42 if step % 2 else 0.3)
        if sec == "A3":
            acc = min(1.0, acc * 1.1)
        S.place("hats", HC[(bar * 16 + step) % 8] * S.vel(acc, 0.12), T(bar, step) + S.jitter(1.5),
                pan=0.3 if step % 4 == 2 else -0.15)
    for step in (2, 6, 10, 14):
        sm = STEAM_L[(bar + step) % 2] if (sec in ("A2", "A3") and step == 14 and bar % 2 == 1) else STEAM[(bar + step) % 4]
        S.place("steam", sm * S.vel(0.6, 0.15), T(bar, step), pan=-0.3 if step % 4 else 0.3)
    if sec != "B":
        S.place("perc", P_LO[bar % 3] * S.vel(0.75, 0.08), T(bar, 3), pan=-0.4)
        S.place("perc", P_HI[bar % 3] * S.vel(0.6, 0.08), T(bar, 9), pan=0.45)
        S.place("perc", P_LO[(bar + 1) % 3] * S.vel(0.65, 0.08), T(bar, 11), pan=-0.4)
        if bar % 2 == 1:
            S.place("perc", P_HI[(bar + 2) % 3] * S.vel(0.5, 0.08), T(bar, 15), pan=0.45)
        if sec in ("A2", "A3"):   # pipe answer phrase F-Ab-C in the hook's gaps
            S.place("perc", P_AB[bar % 2] * S.vel(0.5, 0.08), T(bar, 10), pan=0.2)
        EVENTS["pipe"] += [round(T(bar, s), 4) for s in (3, 9, 11)]
        S.place("perc", PISTON * S.vel(0.7, 0.05), T(bar, 7), pan=0.0)
    else:  # B: marching toms - a city walking blind
        for step, k, v in ((6, 0, 0.7), (7, 1, 0.55), (14, 0, 0.75), (15, 1, 0.6)):
            S.place("perc", TOM[k] * S.vel(v, 0.06), T(bar, step), pan=-0.25 if k else 0.25)
        S.place("perc", P_LO[bar % 3] * S.vel(0.55, 0.08), T(bar, 3), pan=-0.4)
        S.place("perc", P_HI[bar % 3] * S.vel(0.45, 0.08), T(bar, 11), pan=0.45)
    bvol = 1.25 if sec == "B" and bar >= 20 else 1.0   # breathing grows as the homes fill with smog
    S.place("breath", EXH[bar % 3] * S.vel(0.8 * bvol, 0.1), T(bar, 2), pan=-0.15)
    S.place("breath", INH[bar % 3] * S.vel(0.7 * bvol, 0.1), T(bar, 10) - 0.05, pan=0.15)
    if bar % 4 == 3 and bar not in (15, 23, 31):   # small 16th fills
        for k, step in enumerate((12, 13, 14, 15)):
            S.place("snare", SN * (0.35 + 0.15 * k), T(bar, step))
            S.place("perc", P_HI[k % 3] * (0.35 + 0.12 * k), T(bar, step), pan=0.3 - 0.2 * k)
        EVENTS["fill"].append(round(T(bar, 12), 4))
    if bar in (15, 23, 31):   # section fills: two beats of 16ths + steam swell
        for k, step in enumerate(range(8, 16)):
            S.place("snare", SN * (0.25 + 0.08 * k) * S.vel(1, 0.05), T(bar, step), pan=0.2 * ((k % 2) * 2 - 1))
            if step >= 12:
                S.place("perc", TOM[k % 2] * (0.4 + 0.1 * (k - 4)), T(bar, step), pan=0.2 - 0.1 * (k - 4))
        S.place("steam", I.steam(0.9, seed=70 + bar, tone=3800) * 0.5, T(bar, 8), pan=0.0)
        EVENTS["fill"].append(round(T(bar, 8), 4))
if not LOOP:
    # ending bar: groove for two beats, then the button
    for beat in range(3):
        S.place("kick", K, T(32, beat * 4, swing=False), mark="kick")
    S.place("snare", CL[0], T(32, 4))
    for step in range(8):
        S.place("hats", HC[step % 8] * (0.85 if step % 4 == 2 else 0.4), T(32, step), pan=-0.15)
    S.place("snare", CL[1] * 1.0, T(32, 8))
    S.place("steam", I.steam(1.4, seed=99, tone=4200) * 0.8, T(32, 8), pan=0.0)
    S.place("perc", P_LO[0] * 0.8, T(32, 8), pan=-0.4)

S.tracks["bassmid"] = S.tracks["bass"].copy()

# ================================================================== MIX (preview settings + new parts)
CFG = {
    "bassmid": dict(gain=-10.5, sat=4.0, eq=[("hp", 250, 0.7, 0, 2), ("lp", 1800, 0.7, 0, 2), ("peak", 600, 1.0, 2)],
                    duck=dict(depth=0.5, release=0.075)),
    "bass": dict(gain=-2.0, eq=[("hp", 38, 0.7, 0), ("peak", 110, 1.0, 1.5), ("peak", 900, 1.2, 1.5),
                                ("peak", 2200, 1.0, -2.0), ("lp", 5500, 0.7, 0)],
                 comp=(-16, 4, 3, 50, 2), duck=dict(depth=0.55, release=0.075)),
    "sub": dict(gain=-11.0, eq=[("lp", 200, 0.7, 0)], duck=dict(depth=0.8, release=0.085)),
    "lowbrass": dict(gain=-3.0, eq=[("hp", 70, 0.7, 0), ("peak", 250, 1.0, -1.5), ("peak", 1600, 1.0, -1.5),
                                    ("hs", 4000, 0.7, 2.0)], sat=1.4, comp=(-18, 3, 5, 70, 2), width=1.4, haas=-3,
                     duck=dict(depth=0.3, release=0.08), sends={"room": -16}),
    "trombone": dict(gain=-5.0, eq=[("hp", 90, 0.7, 0), ("peak", 300, 1.0, -1.5), ("peak", 1600, 1.0, -2.0),
                                    ("hs", 4000, 0.7, 1.5)], sat=1.3, comp=(-18, 3, 8, 90, 2), haas=-4,
                     duck=dict(depth=0.25, release=0.08), sends={"room": -13}),
    "clarinet": dict(gain=-1.0, eq=[("hp", 250, 0.7, 0), ("peak", 1100, 1.0, -1.5), ("peak", 2800, 1.4, 3.0),
                                    ("hs", 6000, 0.7, 1.5)], sat=1.2, comp=(-20, 3, 4, 70, 3), haas=-6,
                     sends={"room": -14, "dly": -17}),
    "clarinet2": dict(gain=-6.5, eq=[("hp", 250, 0.7, 0), ("peak", 1100, 1.0, -2.5), ("peak", 2800, 1.4, 2.0)],
                      sat=1.2, comp=(-20, 3, 4, 70, 2), haas=-3, sends={"room": -14}),
    "pizz": dict(gain=-2.0, eq=[("hp", 140, 0.7, 0), ("peak", 420, 1.0, 2.0), ("peak", 1800, 1.0, -2.0),
                                ("lp", 6500, 0.7, 0)], comp=(-20, 3, 2, 60, 2), width=1.6, haas=0, sends={"room": -14}),
    "kick": dict(gain=-2.0, eq=[("peak", 58, 1.0, 1.0), ("peak", 160, 1.2, 1.5), ("peak", 3800, 1.0, 3.0)],
                 comp=(-12, 3, 1, 50, 1)),
    "snare": dict(gain=-3.0, eq=[("hp", 180, 0.7, 0), ("peak", 240, 1.0, 1.5), ("peak", 1700, 1.0, -2),
                                 ("hs", 7000, 0.7, 2)], comp=(-16, 3, 2, 60, 2), sends={"room": -18}),
    "hats": dict(gain=-9.5, eq=[("hp", 5000, 0.7, 0), ("lp", 15000, 0.7, 0)], width=1.4,
                 duck=dict(depth=0.25, release=0.07)),
    "steam": dict(gain=-15.0, eq=[("hp", 3000, 0.7, 0), ("lp", 12000, 0.7, 0)], width=1.6),
    "perc": dict(gain=-8.0, eq=[("hp", 70, 0.7, 0), ("peak", 1500, 1.0, -2), ("lp", 9000, 0.7, 0)],
                 width=1.5, haas=-3, sends={"room": -12}),
    "breath": dict(gain=-18.5, eq=[("hp", 600, 0.7, 0), ("peak", 1500, 1.0, -3), ("lp", 9000, 0.7, 0)],
                   width=1.3, sends={"room": -10}),
}
RETURNS = {
    "room": lambda x: dsp.reverb(x, room=0.38, damp=0.6, wid=1.0, pre_ms=8, hp=400, lp=6500),
    "dly": lambda x: dsp.delay(x, st * 3, fb=0.3, lp=3500, hp=600) * 0.8,
}
MASTER = dict(target_lufs=-10.0, ceiling=-1.0, bus_eq=[("ls", 90, 0.7, 0.5), ("peak", 2400, 0.8, -1.0),
                                                       ("hs", 9000, 0.7, 0.8)],
              glue=(-14, 2.0, 20, 130), clip_db=-1.2, fade_out=0.6)


def beat_map():
    beats = []
    for bar in range(BARS):
        for b in range(4):
            t = T(bar, b * 4, swing=False)
            if t >= 60.0:
                break
            beats.append({"t": round(t, 4), "bar": bar + 1, "beat": b + 1, "downbeat": b == 0,
                          "section": SECTION[bar], "chord": CHORDS[bar]})
    sections = []
    for name, a, b in (("A1", 0, 8), ("A2", 8, 16), ("B", 16, 24), ("A3", 24, 32), ("END", 32, 33)):
        sections.append({"name": name, "start": round(T(a, 0, False), 4), "end": round(min(60.0, T(b, 0, False)), 4),
                         "bars": [a + 1, b]})
    return {"bpm": BPM, "seconds_per_beat": spb, "seconds_per_bar": spb * 4, "duration": 60.0,
            "swing_16th": S.swing, "button_hit": round(T(32, 8), 4), "loop_length_32_bars": round(32 * 4 * spb, 4),
            "sections": sections, "beats": beats,
            "events": {k: sorted(v) for k, v in EVENTS.items()},
            "kicks": sorted(round(t, 4) for t in S.marks.get("kick", []))}


if __name__ == "__main__":
    import sys
    outdir = sys.argv[1] if len(sys.argv) > 1 else "output"
    stems = sys.argv[2] if len(sys.argv) > 2 else None
    if LOOP:
        MASTER["fade_out"] = 0.002
        _, stems_d, _ = S.mix(CFG, RETURNS, MASTER, out_path=None, stems_dir=None)
        pre = sum(stems_d.values())
        L = secs(32 * 4 * spb)
        folded = pre[:L].copy()
        folded[: pre.shape[0] - L] += pre[L:]   # ring-outs of bar 32 continue over bar 1 when the loop repeats
        # master a 3x repetition and keep the middle copy so compressor/limiter state is continuous at the seam
        loop3, _ = S.master(np.concatenate([folded] * 3), **MASTER)
        loop = loop3[L: 2 * L]
        sf.write(os.path.join(outdir, "TOXIC_LONDON_LOOP_32BARS.wav"), loop, SR, subtype="PCM_24")
        print("loop", round(L / SR, 4), "s", dsp.lufs(loop), dsp.true_peak_db(loop))
    else:
        y, _, info = S.mix(CFG, RETURNS, MASTER, out_path=None, stems_dir=stems)
        y = y[: secs(60.0)]
        sf.write(os.path.join(outdir, "TOXIC_LONDON_FINAL.wav"), y, SR, subtype="PCM_24")
        json.dump(beat_map(), open(os.path.join(outdir, "TOXIC_LONDON_BEATMAP.json"), "w"), indent=1)
        print("final", info)
