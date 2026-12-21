"""VERSION C - THE LAST BREATH  (130 BPM, A minor, UK-garage shuffled 16ths)

Mysterious vintage-London dance music with a modern 2-step garage engine.
A music-box hook (beautiful, simple, slightly wrong: the G# over F), doubled
by expressive piano in the second half; pizzicato strings tick-tock like a
pendulum; a clock-like tock on every beat keeps the pulse; deep gliding
garage bass; horns climb E-F-G-G# underneath; original Westminster-inspired
bells strike every two bars and chime a 4-note phrase over the E7.

Form (8 bars + button): |Am |F |C |E7 |Am |F |C |E7 | Am (button)
"""
import numpy as np
from engine.song import Song
from engine import instruments as I
from engine import dsp
from engine.instruments import m

BPM = 130
S = Song(BPM, bars=8, tail=0.6, swing=0.6, swing_unit=0.25, seed=130)
spb = S.spb
st = spb / 4


def T(bar, step, swing=True):
    return S.t(bar, step / 4.0, swing=swing)


pno = I.Sampler("piano", tune=False)
harp = I.Sampler("harp")
hrn = I.Sampler("french-horn", skip_ms=45, tongue=0.04)

CHORDS = ["Am", "F", "C", "E7"] * 2

# ------------------------------------------------------------------ music-box hook (beat, beats, note, vel)
MB = {
    "Am": [(0, .5, "E5", .85), (.5, .5, "A5", .8), (1, .5, "C6", .95), (1.5, .5, "B5", .8), (2, 1, "A5", .9), (3, 1, "E5", .8)],
    "F": [(0, .5, "F5", .85), (.5, .5, "A5", .8), (1, .5, "C6", .95), (1.5, .5, "B5", .8), (2, 1, "A5", .9), (3, 1, "Gs5", .85)],
    "C": [(0, .5, "G5", .85), (.5, .5, "C6", .8), (1, .5, "E6", .95), (1.5, .5, "D6", .8), (2, 1, "C6", .9), (3, 1, "B5", .8)],
    "E7": [(0, .5, "B5", .85), (.5, .5, "Gs5", .8), (1, .5, "E5", .9), (1.5, .5, "F5", .85), (2, 2, "E5", .9)],
}
MB_LAST = [(0, .5, "B5", .85), (.5, .5, "Gs5", .8), (1, .5, "E5", .85), (1.5, .5, "F5", .85), (2, .5, "E5", .85),
           (2.5, .5, "D6", .85), (3, .5, "C6", .9), (3.5, .5, "B5", .85)]

for bar, ch in enumerate(CHORDS):
    phrase = MB_LAST if bar == 7 else MB[ch]
    for beat, L, n, v in phrase:
        t0 = S.t(bar, beat, swing=False) + S.jitter(3)
        vv = S.vel(v, 0.06)
        S.place("musicbox", I.music_box(I.hz(m(n)), dur=1.6, seed=bar * 16 + int(beat * 2)) * vv, t0, pan=0.1)
        S.place("musicbox", harp.note(m(n), 0.15, vv * 0.8, release=0.3, decay=0.35), t0, pan=-0.1)
        if bar >= 4:  # expressive piano doubling an octave below, phrased with the hook
            pv = S.vel(0.55 + 0.35 * (beat in (1, 2)), 0.08)
            S.place("piano", pno.note(m(n) - 12, L * spb * 0.95, pv, release=0.25), t0 + 0.006 + S.jitter(5), pan=0.15)
# button
S.place("musicbox", I.music_box(I.hz(m("A5")), dur=2.0, seed=999), S.t(8, 0, swing=False), pan=0.1)
S.place("musicbox", harp.note(m("A5"), 0.3, 0.85, release=0.6, decay=0.6), S.t(8, 0, swing=False), pan=-0.1)
S.place("piano", pno.note(m("A4"), 1.2, 0.8, release=0.5), S.t(8, 0, swing=False) + 0.006, pan=0.15)

# ------------------------------------------------------------------ piano offbeat chords (garage stab feel)
PV = {"Am": ["A3", "C4", "E4", "G4"], "F": ["A3", "C4", "E4", "F4"], "C": ["G3", "C4", "E4", "G4"],
      "E7": ["Gs3", "B3", "D4", "F4"]}
for bar, ch in enumerate(CHORDS):
    for step, L, v in ((6, 0.22, 0.55), (11, 0.15, 0.42), (14, 0.22, 0.58)):
        for k, n in enumerate(PV[ch]):
            S.place("pianochords", pno.note(m(n), L * spb, S.vel(v, 0.07), release=0.18),
                    T(bar, step) + k * 0.003 + S.jitter(4), pan=-0.4 + 0.2 * k)
for k, n in enumerate(["A3", "C4", "E4"]):
    S.place("pianochords", pno.note(m(n), 1.2, 0.7, release=0.5), S.t(8, 0, swing=False) + k * 0.004, pan=-0.4 + 0.2 * k)

# ------------------------------------------------------------------ pizzicato pendulum (straight 8ths)
PZ = {"Am": ["A3", "E4", "C4", "E4"], "F": ["F3", "C4", "A3", "C4"], "C": ["G3", "E4", "C4", "E4"],
      "E7": ["Gs3", "E4", "B3", "D4"]}
for bar, ch in enumerate(CHORDS):
    for e in range(8):
        n = PZ[ch][e % 4]
        v = 0.85 if e % 2 == 0 else 0.62
        S.place("pizz", harp.note(m(n), 0.09, S.vel(v, 0.06), release=0.07, decay=0.13),
                S.t(bar, e * 0.5, swing=False) + S.jitter(3), pan=-0.45 if e % 2 == 0 else 0.45)

# ------------------------------------------------------------------ horns: slow chromatic climb (2nd half)
for bar, (hi, lo) in zip(range(4, 8), [("E4", "C4"), ("F4", "C4"), ("G4", "E4"), ("Gs4", "B3")]):
    for n, p in ((hi, 0.25), (lo, -0.25)):
        y = hrn.note(m(n), 3.7 * spb, S.vel(0.6, 0.04), release=0.25, attack=0.12, vib=(4.8, 0.08, 0.5))
        S.place("horns", y, S.t(bar, 0, swing=False) + 0.02, pan=p)
for n, p in (("A4", 0.25), ("E4", -0.25)):
    S.place("horns", hrn.note(m(n), 1.0, 0.7, release=0.5, attack=0.02), S.t(8, 0, swing=False) + 0.01, pan=p)

# ------------------------------------------------------------------ bass: deep garage roll with glides
ROOT = {"Am": m("A1"), "F": m("F1"), "C": m("C2"), "E7": m("E1")}
BASS = [(0, 2.6, 0, 1.0, None), (3, 1, 0, 0.72, None), (6, 1, 12, 0.8, None), (7, 2.5, 0, 0.92, 12),
        (10, 2, 0, 0.95, None), (14, 1.6, 7, 0.85, None)]
for bar, ch in enumerate(CHORDS):
    r = ROOT[ch]
    for step, L, iv, v, gl in BASS:
        f = I.hz(r + iv)
        glide = (I.hz(r + gl), 0.09) if gl else None
        y = I.reese(f, L * st * 0.9, release=0.05, cutoff=420, glide=glide) * S.vel(v, 0.03)
        S.place("bass", y, T(bar, step))
S.place("bass", I.reese(I.hz(m("A1")), 1.0, release=0.4, cutoff=420), S.t(8, 0, swing=False))

# ------------------------------------------------------------------ bells (original, Westminster-inspired)
for bar, f in ((0, m("A3")), (2, m("E3")), (4, m("A3")), (6, m("E3"))):
    S.place("bells", I.bell(I.hz(f), dur=3.4, seed=bar, bright=0.8), S.t(bar, 0, swing=False), pan=-0.05)
CHIME = ["B4", "Gs4", "A4", "E4"]
for bar in (3, 7):
    for k, n in enumerate(CHIME):
        S.place("bells", I.bell(I.hz(m(n)), dur=1.8, seed=50 + bar * 4 + k, bright=0.9, tierce=0.12) * (0.55 if k < 3 else 0.62),
                S.t(bar, k, swing=False) + 0.004, pan=0.25 - 0.12 * k)
S.place("bells", I.bell(I.hz(m("A3")), dur=3.0, seed=77, bright=0.9), S.t(8, 0, swing=False))

# ------------------------------------------------------------------ drums + clock
K = I.kick(f_start=150, f_end=50, pitch_tau=0.04, decay=0.33, click=0.55, drive=1.7)
K2 = I.drum("Kit3", "kick", hp=45)
CL = [I.clap(seed=s, tone=1150, decay=0.18) for s in range(4)]
SN = I.drum("Kit8", "snare", hp=180)
RIM = I.rim(1650)
TOCK = I.woodblock(659.3, decay=0.035, seed=1)  # E5
TICK = I.woodblock(1760.0, decay=0.014, seed=2)  # A6
HC = [I.hat(False, seed=s, tone=10500, decay=0.012) for s in range(6)]
HO = I.hat(True, seed=8, tone=9000, decay=0.06)
SH = [I.shaker(seed=s) for s in range(4)]

KICKS = {0: (0, 10), 1: (0, 7, 10)}
for bar in range(8):
    for step in KICKS[bar % 2]:
        S.place("kick", K * S.vel(1.0 if step == 0 else 0.92, 0.02), T(bar, step), mark="kick")
        S.place("kick", K2 * 0.3, T(bar, step))
    for step in (4, 12):
        S.place("snare", CL[(bar + step) % 4] * S.vel(0.95, 0.03), T(bar, step) + 0.001)
        S.place("snare", SN * 0.55, T(bar, step))
    for step in (7, 15) if bar % 2 == 0 else (3, 7, 15):  # garage ghost rims
        S.place("snare", RIM * S.vel(0.38, 0.12), T(bar, step), pan=0.25)
    for beat in range(4):  # the clock: tock on the beat, tick on the and
        S.place("clock", TOCK * S.vel(0.8, 0.04), S.t(bar, beat, swing=False), pan=-0.2)
        S.place("clock", TICK * S.vel(0.62, 0.05), S.t(bar, beat + 0.5, swing=False), pan=0.25)
        S.place("hats", HO * S.vel(0.5, 0.1), S.t(bar, beat + 0.5, swing=False) + 0.004, pan=0.3)
    for step in range(16):
        if step % 2 == 1:
            S.place("hats", HC[(bar + step) % 6] * S.vel(0.5, 0.12), T(bar, step), pan=-0.3)
        S.place("shaker", SH[step % 4] * S.vel(0.55 if step % 2 else 0.35, 0.1), T(bar, step), pan=0.35)
    if bar == 7:
        for k, step in enumerate((12, 13, 14, 15)):
            S.place("snare", SN * (0.3 + 0.15 * k), T(bar, step), pan=-0.1)
# button
S.place("kick", K, S.t(8, 0, swing=False), mark="kick")
S.place("snare", CL[1] * 0.9, S.t(8, 0, swing=False))
S.place("clock", TOCK * 0.8, S.t(8, 0, swing=False))

S.tracks["bassmid"] = S.tracks["bass"].copy()
S.tracks["vinyl"] = I.vinyl(S.n, seed=7, crackle=0.5, hiss_db=-64)

# ------------------------------------------------------------------ mix
CFG = {
    "musicbox": dict(gain=-2.0, eq=[("hp", 400, 0.7, 0), ("peak", 1500, 1.0, -2.0), ("hs", 5000, 0.7, 1.5)],
                     comp=(-18, 2.5, 3, 80, 1), haas=-6, sends={"hall": -19, "dly": -19}),
    "piano": dict(gain=-5.0, eq=[("hp", 160, 0.7, 0), ("peak", 1800, 1.0, -2.5), ("hs", 5000, 0.7, 1.5)],
                  comp=(-20, 2.5, 5, 90, 1), sends={"hall": -21}),
    "pianochords": dict(gain=-9.0, eq=[("hp", 200, 0.7, 0), ("peak", 1500, 0.8, -3.0), ("hs", 5000, 0.7, 2)],
                        width=1.6, duck=dict(depth=0.35, release=0.12), sends={"hall": -22}),
    "pizz": dict(gain=-3.0, eq=[("hp", 150, 0.7, 0), ("peak", 420, 1.0, 1.5), ("peak", 1800, 1.0, -2.5),
                                ("lp", 6500, 0.7, 0)], width=1.4, haas=-3, sends={"hall": -22}),
    "horns": dict(gain=-9.0, eq=[("hp", 150, 0.7, 0), ("peak", 1500, 0.8, -3.0)], width=1.5,
                  duck=dict(depth=0.3, release=0.15), sends={"hall": -18}),
    "bass": dict(gain=2.5, eq=[("hp", 32, 0.7, 0), ("peak", 70, 1.0, 1.5), ("lp", 1500, 0.7, 0)],
                 comp=(-16, 3, 5, 80, 2), duck=dict(depth=0.6, release=0.11)),
    "bassmid": dict(gain=-9.0, sat=4.0, eq=[("hp", 220, 0.7, 0, 2), ("lp", 1500, 0.7, 0, 2), ("peak", 500, 1.0, 2)],
                    duck=dict(depth=0.5, release=0.1)),
    "bells": dict(gain=-8.0, eq=[("hp", 110, 0.7, 0), ("peak", 1800, 0.9, -3.0), ("hs", 6000, 0.7, 1.0)],
                  width=1.3, duck=dict(depth=0.25, release=0.2), sends={"hall": -14}),
    "kick": dict(gain=0.0, eq=[("peak", 55, 1.0, 1.5), ("peak", 300, 1.4, -2.5), ("peak", 3500, 1.0, 2.5)],
                 comp=(-12, 3, 1, 60, 1)),
    "snare": dict(gain=-1.5, eq=[("hp", 170, 0.7, 0), ("peak", 220, 1.0, 1.5), ("peak", 1700, 1.0, -2),
                                 ("hs", 7000, 0.7, 2)], comp=(-16, 3, 2, 60, 2), sends={"hall": -24}),
    "clock": dict(gain=-1.0, eq=[("hp", 500, 0.7, 0), ("peak", 1600, 1.0, -2)], sat=2.0, width=1.3, sends={"hall": -26}),
    "hats": dict(gain=-8.0, eq=[("hp", 5500, 0.7, 0), ("lp", 15000, 0.7, 0)], width=1.4),
    "shaker": dict(gain=-14.0, eq=[("hp", 4000, 0.7, 0)], width=1.5),
    "vinyl": dict(gain=10.0),
}
RETURNS = {
    "hall": lambda x: dsp.reverb(x, room=0.72, damp=0.45, wid=1.0, pre_ms=25, hp=300, lp=7500),
    "dly": lambda x: dsp.delay(x, spb * 0.75, fb=0.35, lp=4500, hp=700) * 0.8,
}
MASTER = dict(target_lufs=-10.0, ceiling=-1.0, bus_eq=[("ls", 90, 0.7, 0.5), ("peak", 2400, 0.8, -1.0),
                                                       ("hs", 9000, 0.7, 0.8)],
              glue=(-14, 2.0, 25, 150), clip_db=-1.2)

if __name__ == "__main__":
    import sys
    out = sys.argv[1] if len(sys.argv) > 1 else "output/03_THE_LAST_BREATH_PREVIEW.wav"
    y, stems, info = S.mix(CFG, RETURNS, MASTER, out_path=out, stems_dir=sys.argv[2] if len(sys.argv) > 2 else None)
    print(out, info)
