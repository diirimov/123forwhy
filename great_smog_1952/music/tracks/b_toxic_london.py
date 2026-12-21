"""VERSION B - TOXIC LONDON  (134 BPM, F minor, lightly swung 16ths)

Driving, hypnotic dance groove. Octave-bouncing synth bass locked to the kick
and doubled by staccato tuba; a 2-bar clarinet + pizzicato hook that grinds on
the C-Db semitone; low-brass offbeat stabs in the second half; industrial
London percussion (struck iron pipes, piston thuds), steam-valve hiss in the
open-hat slot and a quiet gas-mask breath on the off-beats.

Form (8 bars + button): |Fm |Fm |Db |C |Fm |Fm |Db |C | Fm (button)
Hook: bar A ends on G (G4), bar B ends on the leading tone E -> F.
"""
import numpy as np
from engine.song import Song
from engine import instruments as I
from engine import dsp
from engine.instruments import m

BPM = 134
S = Song(BPM, bars=8, tail=0.7, swing=0.545, swing_unit=0.25, seed=134)
spb = S.spb
st = spb / 4  # one 16th


def T(bar, step, swing=True):
    return S.t(bar, step / 4.0, swing=swing)


cl = I.Sampler("clarinet", skip_ms=105, tongue=0.07, gate_db=-30)
harp = I.Sampler("harp")
tuba = I.Sampler("tuba", skip_ms=55, tongue=0.1)
trb = I.Sampler("trombone", skip_ms=42, tongue=0.08)

CHORDS = ["Fm", "Fm", "Db", "C"] * 2
ROOT = {"Fm": m("F1"), "Db": m("Db2"), "C": m("C2")}

# ------------------------------------------------------------------ bass: the engine of the track
# (step, length_steps, interval, velocity)
BASS_CORE = [(0, 2, 0, 1.0), (3, 1, 12, 0.82), (6, 1, 0, 0.92), (7, 1, 12, 0.78), (10, 2, 0, 0.97), (13, 1, 12, 0.85)]
BASS_END = {0: [(14, 2, 7, 0.9)], 1: [(14, 1, 3, 0.85), (15, 1, 12, 0.7)], 2: [(14, 2, 7, 0.9)],
            3: [(14, 1, 4, 0.9), (15, 1, 16, 0.75)]}
for bar, ch in enumerate(CHORDS):
    r = ROOT[ch]
    for step, L, iv, v in BASS_CORE + BASS_END[bar % 4]:
        f = I.hz(r + iv)
        vv = S.vel(v, 0.03)
        y = I.synth_bass(f, L * st * 0.82, vel=vv, cutoff=(2300 + 900 * vv, 240), ftau=0.06, res=0.38,
                         drive=2.6, release=0.025, sub_mix=0.0, square_mix=0.5)
        S.place("bass", y, T(bar, step))
        S.place("sub", I.sub(f if iv < 12 else f / 2, L * st * 0.8, release=0.03, harm=0.2, drive=1.3), T(bar, step))
        if step in (0, 10):  # low brass doubling the downbeat punches
            ty = tuba.note(r + iv + 12, 0.16, S.vel(0.9, 0.05), release=0.06, bend=lambda t: -0.4 * np.exp(-t / 0.015))
            S.place("lowbrass", ty, T(bar, step) + 0.006 + S.jitter(3), pan=-0.1)
# button
S.place("bass", I.synth_bass(I.hz(m("F1")), 0.5, 1.0, cutoff=(3000, 200), drive=2.6, release=0.25, sub_mix=0, square_mix=0.5), T(8, 0))
S.place("sub", I.sub(I.hz(m("F1")), 0.6, release=0.3, harm=0.2, drive=1.3), T(8, 0))

# ------------------------------------------------------------------ hook: clarinet + pizzicato double
HOOK_A = [(0, 1.5, "C5", 1.0), (2, 1, "C5", .72), (3, 1.5, "Db5", .92), (5, 1, "C5", .78), (6, 2, "Ab4", .9),
          (8, 2, "F4", .95), (11, 1, "G4", .8), (12, 1.5, "Ab4", .9), (14, 2, "G4", .85)]
HOOK_B = [(0, 1.5, "C5", 1.0), (2, 1, "C5", .72), (3, 1.5, "Db5", .92), (5, 1, "C5", .78), (6, 2, "Ab4", .9),
          (8, 2, "F4", .95), (11, 1, "E4", .85), (12, 3.5, "F4", .92)]
for bar in range(8):
    phrase = HOOK_A if bar % 2 == 0 else HOOK_B
    for step, L, n, v in phrase:
        vv = S.vel(v, 0.05)
        bend = (lambda t: -0.45 * np.exp(-t / 0.018)) if v >= 0.9 else None
        y = cl.note(m(n), L * st * 0.78, vv, release=0.045, bend=bend, punch=0.25 + 0.3 * (v >= 0.9))
        S.place("clarinet", y, T(bar, step) + S.jitter(4), pan=0.12)
        py = harp.note(m(n) - 12, 0.12, S.vel(v * 0.95, 0.06), release=0.08, decay=0.16)
        S.place("pizz", py, T(bar, step) + S.jitter(3), pan=-0.22)
        if bar >= 4:  # second half: pizz an octave up as well, wide, for lift
            py2 = harp.note(m(n), 0.1, S.vel(v * 0.8, 0.06), release=0.06, decay=0.12)
            S.place("pizz", py2, T(bar, step) + S.jitter(3), pan=0.45)
# button
S.place("clarinet", cl.note(m("F4"), 0.5, 0.95, release=0.25), T(8, 0), pan=0.12)
S.place("pizz", harp.note(m("F3"), 0.3, 0.95, release=0.2, decay=0.3), T(8, 0), pan=-0.22)

# ------------------------------------------------------------------ low-brass offbeat stabs (second half)
STAB = {"Fm": ["C3", "F3", "Ab3"], "Db": ["Db3", "F3", "Ab3"], "C": ["C3", "E3", "G3"]}
for bar in range(4, 8):
    for step in (6, 14):
        for k, n in enumerate(STAB[CHORDS[bar]]):
            y = trb.note(m(n), 0.13, S.vel(0.82, 0.06), release=0.07, bend=lambda t: -0.6 * np.exp(-t / 0.02))
            S.place("lowbrass", y, T(bar, step) + 0.008 + S.jitter(5), pan=-0.35 + 0.35 * k)
for k, n in enumerate(["C3", "F3", "Ab3"]):
    S.place("lowbrass", trb.note(m(n), 0.45, 0.95, release=0.25, bend=lambda t: -0.6 * np.exp(-t / 0.02)), T(8, 0) + 0.01, pan=-0.35 + 0.35 * k)
S.place("lowbrass", tuba.note(m("F2"), 0.45, 0.95, release=0.25), T(8, 0) + 0.006)

# ------------------------------------------------------------------ drums & industrial percussion
K = I.kick(f_start=180, f_end=52, pitch_tau=0.03, decay=0.24, click=0.8, drive=2.8)
K2 = I.drum("Kit8", "kick", hp=45)
CL = [I.clap(seed=s, tone=1400, decay=0.13) for s in range(4)]
SN = I.drum("Kit3", "snare", hp=180)
HC = [I.hat(False, seed=s, tone=10000, decay=0.014) for s in range(8)]
STEAM = [I.steam(0.22, seed=s, tone=5200) for s in range(4)]
P_LO = [I.pipe(f=261.6, decay=0.07, seed=s) for s in range(3)]
P_HI = [I.pipe(f=349.2, decay=0.05, seed=10 + s, knock=0.6) for s in range(3)]
PISTON = I.thump(f=65.4, decay=0.07)
EXH = [I.breath("out", 0.28, seed=s) for s in range(3)]
INH = [I.breath("in", 0.24, seed=20 + s) for s in range(3)]

for bar in range(8):
    for beat in range(4):
        t0 = T(bar, beat * 4, swing=False)
        S.place("kick", K * S.vel(1.0, 0.015), t0, mark="kick")
        S.place("kick", K2 * 0.3, t0)
    for step in (4, 12):
        S.place("snare", CL[(bar + step) % 4] * S.vel(0.95, 0.03), T(bar, step) + 0.001)
        S.place("snare", SN * 0.6, T(bar, step))
    for step in range(16):
        acc = {2: 0.85, 6: 0.85, 10: 0.85, 14: 0.85}.get(step, 0.42 if step % 2 else 0.3)
        S.place("hats", HC[(bar * 16 + step) % 8] * S.vel(acc, 0.12), T(bar, step) + S.jitter(1.5), pan=0.3 if step % 4 == 2 else -0.15)
    for step in (2, 6, 10, 14):
        S.place("steam", STEAM[(bar + step) % 4] * S.vel(0.6, 0.15), T(bar, step), pan=-0.3 if step % 4 else 0.3)
    # iron pipes: call and answer, a tribal 3-3-2 feel against the four-floor kick
    S.place("perc", P_LO[bar % 3] * S.vel(0.75, 0.08), T(bar, 3), pan=-0.4)
    S.place("perc", P_HI[bar % 3] * S.vel(0.6, 0.08), T(bar, 9), pan=0.45)
    S.place("perc", P_LO[(bar + 1) % 3] * S.vel(0.65, 0.08), T(bar, 11), pan=-0.4)
    if bar % 2 == 1:
        S.place("perc", P_HI[(bar + 2) % 3] * S.vel(0.5, 0.08), T(bar, 15), pan=0.45)
    S.place("perc", PISTON * S.vel(0.7, 0.05), T(bar, 7), pan=0.0)
    # gas-mask breathing on the off-beats
    S.place("breath", EXH[bar % 3] * S.vel(0.8, 0.1), T(bar, 2), pan=-0.15)
    S.place("breath", INH[bar % 3] * S.vel(0.7, 0.1), T(bar, 10) - 0.05, pan=0.15)
    if bar in (3, 7):  # 16th snare + pipe fill into the next phrase
        for k, step in enumerate((12, 13, 14, 15)):
            S.place("snare", SN * (0.35 + 0.15 * k), T(bar, step))
            S.place("perc", P_HI[k % 3] * (0.35 + 0.12 * k), T(bar, step), pan=0.3 - 0.2 * k)
# button
S.place("kick", K, T(8, 0, swing=False), mark="kick")
S.place("snare", CL[0], T(8, 0))
S.place("steam", I.steam(0.9, seed=99, tone=4200) * 0.8, T(8, 0), pan=0.0)
S.place("perc", P_LO[0] * 0.8, T(8, 0), pan=-0.4)

# phone-speaker layer: the bassline's own harmonics, saturated and band-limited to 250-1800 Hz
S.tracks["bassmid"] = S.tracks["bass"].copy()

# ------------------------------------------------------------------ mix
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
    "clarinet": dict(gain=-1.0, eq=[("hp", 250, 0.7, 0), ("peak", 1100, 1.0, -1.5), ("peak", 2800, 1.4, 3.0),
                                    ("hs", 6000, 0.7, 1.5)], sat=1.2, comp=(-20, 3, 4, 70, 3), haas=-6,
                     sends={"room": -14, "dly": -17}),
    "pizz": dict(gain=-2.0, eq=[("hp", 140, 0.7, 0), ("peak", 420, 1.0, 2.0), ("peak", 1800, 1.0, -2.0),
                                ("lp", 6500, 0.7, 0)], comp=(-20, 3, 2, 60, 2), width=1.6, haas=0, sends={"room": -14}),
    "kick": dict(gain=-2.0, eq=[("peak", 58, 1.0, 1.0), ("peak", 160, 1.2, 1.5), ("peak", 3800, 1.0, 3.0)],
                 comp=(-12, 3, 1, 50, 1)),
    "snare": dict(gain=-3.0, eq=[("hp", 180, 0.7, 0), ("peak", 240, 1.0, 1.5), ("peak", 1700, 1.0, -2),
                                 ("hs", 7000, 0.7, 2)], comp=(-16, 3, 2, 60, 2), sends={"room": -18}),
    "hats": dict(gain=-9.5, eq=[("hp", 5000, 0.7, 0), ("lp", 15000, 0.7, 0)], width=1.4,
                 duck=dict(depth=0.25, release=0.07)),
    "steam": dict(gain=-15.0, eq=[("hp", 3000, 0.7, 0), ("lp", 12000, 0.7, 0)], width=1.6),
    "perc": dict(gain=-8.0, eq=[("hp", 120, 0.7, 0), ("peak", 1500, 1.0, -2), ("lp", 9000, 0.7, 0)],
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
              glue=(-14, 2.0, 20, 130), clip_db=-1.2)

if __name__ == "__main__":
    import sys
    out = sys.argv[1] if len(sys.argv) > 1 else "output/02_TOXIC_LONDON_PREVIEW.wav"
    y, stems, info = S.mix(CFG, RETURNS, MASTER, out_path=out, stems_dir=sys.argv[2] if len(sys.argv) > 2 else None)
    print(out, info)
