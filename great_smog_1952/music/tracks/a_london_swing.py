"""VERSION A - LONDON SWING  (132 BPM, D minor, swung 8ths)

Dark vintage electro-swing. Muted-trumpet hook answered by a syncopated brass
section, jazz piano stabs, walking upright-style bass doubled by a modern sine
sub, punchy four-on-the-floor electronic drums and a 78rpm vinyl surface.

Form (8 bars + button):  |Dm6 |Gm6 |Bb7 |A7b9|Dm6 |Gm6 |Bb7 |A7b9| Dm (button)
The trumpet hook is a 1-bar arpeggio + chromatic flick (bar 1) restated a minor
third higher (bar 3); bars 2 and 4 are brass call / trumpet answer.
"""
import numpy as np
from engine.song import Song
from engine import instruments as I
from engine import dsp
from engine.instruments import m

BPM = 132
S = Song(BPM, bars=8, tail=0.75, swing=0.635, swing_unit=0.5, seed=132)
spb = S.spb

tp = I.Sampler("trumpet", skip_ms=6, tongue=0.06, gain_db=0)
trb = I.Sampler("trombone", skip_ms=42, tongue=0.08)
hrn = I.Sampler("french-horn", skip_ms=45, tongue=0.07)
pno = I.Sampler("piano", tune=False)
bas = I.Sampler("bass-electric")

CHORDS = ["Dm6", "Gm6", "Bb7", "A7b9"] * 2
PIANO = {"Dm6": ["F3", "A3", "B3", "D4"], "Gm6": ["Bb3", "D4", "E4", "G4"],
         "Bb7": ["Ab3", "C4", "D4", "F4"], "A7b9": ["G3", "Bb3", "Cs4", "E4"], "Dm": ["F3", "A3", "D4", "F4"]}
BRASS = {"Gm6": (["D3", "G3"], ["Bb3", "E4"]), "A7b9": (["Cs3", "G3"], ["Bb3", "E4"]),
         "Dm": (["D3", "A3"], ["F4", "A4"]), "Dm6": (["D3", "A3"], ["F4", "B4"]),
         "Bb7": (["D3", "Ab3"], ["C4", "F4"])}

# ------------------------------------------------------------------ trumpet hook
# (beat, length_beats, note, velocity, articulation)
HOOK_1 = [(0.0, .38, "D5", .86, "st"), (0.5, .34, "F5", .78, "st"), (1.0, .85, "A5", 1.0, "acc"),
          (2.0, .30, "Gs5", .72, "st"), (2.5, .32, "A5", .84, "st"), (3.0, .80, "F5", .9, "ten")]
ANSWER_GM = [(2.0, .32, "G5", .85, "st"), (2.5, .30, "F5", .74, "st"), (3.0, .32, "E5", .8, "st"),
             (3.5, .48, "D5", .86, "ten")]
HOOK_3 = [(0.0, .38, "F5", .86, "st"), (0.5, .34, "Ab5", .8, "st"), (1.0, .85, "C6", 1.0, "acc"),
          (2.0, .30, "B5", .72, "st"), (2.5, .32, "C6", .84, "st"), (3.0, .80, "Ab5", .9, "ten")]
ANSWER_A7 = [(2.0, .32, "Bb5", .9, "acc"), (2.5, .30, "A5", .76, "st"), (3.0, .32, "G5", .8, "st"),
             (3.5, .48, "E5", .84, "ten")]
TAG_A7 = [(0.0, .3, "Cs5", .8, "st"), (0.5, .3, "E5", .78, "st"), (1.0, .3, "G5", .84, "st"),
          (1.5, .55, "Bb5", 1.0, "acc"), (2.0, .3, "A5", .8, "st"), (2.5, .3, "G5", .76, "st"),
          (3.0, .3, "E5", .82, "st"), (3.5, .45, "Cs5", .86, "ten")]
TRUMPET = {0: HOOK_1, 1: ANSWER_GM, 2: HOOK_3, 3: ANSWER_A7, 4: HOOK_1, 5: ANSWER_GM, 6: HOOK_3, 7: TAG_A7}


def scoop(depth=1.0, tau=0.03):
    return lambda t: -depth * np.exp(-t / tau)


def fall(start, semis=7, length=0.35):
    return lambda t: -semis * np.clip((t - start) / length, 0, 1) ** 2


def trumpet_note(bar, beat, L, note, v, art, extra_bend=None):
    dur = L * spb
    kw = dict(release=0.07)
    if art == "acc":
        kw.update(bend=scoop(0.9, 0.028), vib=(5.6, 0.16, 0.18), release=0.1)
    elif art == "ten":
        kw.update(bend=scoop(0.35, 0.02), vib=(5.4, 0.12, 0.2), release=0.09)
    else:
        kw.update(release=0.05)
    if extra_bend:
        kw["bend"] = extra_bend
    y = tp.note(m(note), dur, S.vel(v, 0.05), **kw)
    S.place("trumpet", y, S.t(bar, beat) + 0.004 + S.jitter(5), pan=0.06)


for bar, phrase in TRUMPET.items():
    for beat, L, note, v, art in phrase:
        trumpet_note(bar, beat, L, note, v, art)
# button: long D5 with a classic jazz fall-off
trumpet_note(8, 0.0, 1.1, "D5", 0.95, "acc", extra_bend=lambda t: -0.8 * np.exp(-t / 0.03) + fall(0.3, 6, 0.32)(t))

# ------------------------------------------------------------------ brass section answers
def brass_hit(bar, beat, chord, L=0.28, v=0.85, falloff=False):
    lows, highs = BRASS[chord]
    t0 = S.t(bar, beat)
    for i, n in enumerate(lows):
        b = (lambda t: -0.5 * np.exp(-t / 0.02) + (fall(0.22, 5, 0.3)(t) if falloff else 0))
        y = trb.note(m(n), L * spb, S.vel(v, 0.05), release=0.08, bend=b)
        S.place("brass", y, t0 + 0.008 + S.jitter(6), pan=-0.4 + 0.12 * i)
    for i, n in enumerate(highs):
        b = (lambda t: -0.4 * np.exp(-t / 0.02) + (fall(0.22, 5, 0.3)(t) if falloff else 0))
        y = hrn.note(m(n), L * spb, S.vel(v * 0.95, 0.05), release=0.08, bend=b)
        S.place("brass", y, t0 + 0.01 + S.jitter(6), pan=0.28 + 0.12 * i)


for bar in (1, 5):
    brass_hit(bar, 0.5, "Gm6", 0.3, 0.8)
    brass_hit(bar, 1.5, "Gm6", 0.42, 0.95)
for bar in (3,):
    brass_hit(bar, 0.5, "A7b9", 0.3, 0.82)
    brass_hit(bar, 1.5, "A7b9", 0.42, 0.98, falloff=True)
brass_hit(7, 1.5, "A7b9", 0.5, 1.0)                    # tutti with the trumpet's Bb
brass_hit(8, 0.0, "Dm", 1.0, 1.0, falloff=True)         # button
# extra lift in the second half: answer the hook's long note in bars 4 & 6
for bar in (4, 6):
    brass_hit(bar, 1.5, "Dm6" if bar == 4 else "Bb7", 0.22, 0.6)

# ------------------------------------------------------------------ piano stabs
def piano_chord(bar, beat, chord, L=0.16, v=0.7):
    t0 = S.t(bar, beat)
    for k, n in enumerate(PIANO[chord]):
        y = pno.note(m(n), L * spb, S.vel(v, 0.07), release=0.14)
        S.place("piano", y, t0 + k * 0.0025 + S.jitter(4), pan=-0.35 + 0.18 * k)


for bar, ch in enumerate(CHORDS):
    piano_chord(bar, 1.0, ch, 0.17, 0.72)
    piano_chord(bar, 3.0, ch, 0.17, 0.75)
    if bar % 2 == 1:
        piano_chord(bar, 2.5, ch, 0.14, 0.6)
    else:
        piano_chord(bar, 0.5, ch, 0.12, 0.5)
piano_chord(8, 0.0, "Dm", 1.2, 0.85)

# ------------------------------------------------------------------ walking bass + sub
WALK = [["D2", "F2", "A2", "Ab2"], ["G2", "Bb2", "D3", "B2"], ["Bb2", "Ab2", "F2", "Bb1"], ["A1", "Cs2", "E2", "Cs2"]] * 2
for bar, notes in enumerate(WALK):
    for beat, n in enumerate(notes):
        accent = 1.0 if beat in (0, 2) else 0.86
        y = bas.note(m(n), 0.82 * spb, S.vel(0.9 * accent, 0.05), release=0.05, decay=0.42, bright=1600)
        thumb = I.ks_pluck(I.hz(m(n)), 0.25, bright=0.25, seed=bar * 4 + beat, decay=0.99)
        y[: len(thumb)] += dsp.filt(thumb, "lp", 900)[: len(y)] * 0.35
        t0 = S.t(bar, beat) + S.jitter(3)
        S.place("bass", y, t0)
        S.place("sub", I.sub(I.hz(m(n)), 0.78 * spb, release=0.04, harm=0.25, drive=1.4), t0)
    if bar % 2 == 1:  # swing 'skip' ghost note before the next downbeat
        n = notes[3]
        y = bas.note(m(n), 0.1 * spb, 0.42, release=0.03, decay=0.08, bright=900)
        S.place("bass", y, S.t(bar, 3.5) + S.jitter(3))
y = bas.note(m("D2"), 1.3 * spb, 0.95, release=0.25, decay=0.6, bright=1600)
S.place("bass", y, S.t(8, 0))
S.place("sub", I.sub(I.hz(m("D2")), 1.3 * spb, release=0.3, harm=0.25, drive=1.4), S.t(8, 0))

# ------------------------------------------------------------------ drums
K = I.kick(f_start=165, f_end=57, pitch_tau=0.032, decay=0.26, click=0.65, drive=1.8)
K_ac = I.drum("acoustic-kit", "kick", hp=60)
SN = I.drum("acoustic-kit", "snare", hp=150)
SN2 = I.drum("Kit8", "snare", hp=180)
CL = [I.clap(seed=s, tone=1250) for s in range(4)]
HC = [I.hat(False, seed=s, tone=9500) for s in range(6)]
HO = I.hat(True, seed=7, tone=8500, decay=0.07)
HAC = I.drum("acoustic-kit", "hihat", hp=5000)
BR = [I.snare_body(f=210, tone_mix=0.15, noise_decay=0.07, seed=s) for s in range(4)]  # brush-ish ghost

for bar in range(8):
    for beat in range(4):
        t0 = S.t(bar, beat, swing=False)
        S.place("kick", K * S.vel(1.0, 0.02), t0, mark="kick")
        S.place("kick", K_ac * 0.35, t0)
        if beat in (1, 3):
            S.place("snare", CL[(bar + beat) % 4] * S.vel(0.9, 0.04), t0 + 0.002)
            S.place("snare", SN * 0.75 * S.vel(0.9, 0.05), t0)
            S.place("snare", SN2 * 0.35, t0)
        # hats: soft on the beat, swung "tsss" on the and
        S.place("hats", HC[(bar * 4 + beat) % 6] * S.vel(0.42, 0.1), t0, pan=0.25)
        S.place("hats", HO * S.vel(0.75, 0.08), S.t(bar, beat + 0.5) + S.jitter(2), pan=0.3)
        S.place("hats", HAC * S.vel(0.22, 0.1), S.t(bar, beat + 0.5), pan=-0.2)
    # brush ghosts on the swung triplet "let"
    for gb in (0.5, 2.5):
        S.place("snare", BR[bar % 4] * S.vel(0.22, 0.15), S.t(bar, gb) + S.jitter(4), pan=-0.1)
    if bar in (3, 7):  # triplet pickup fill into the next phrase
        for k, b in enumerate([3 + 1 / 3, 3 + 2 / 3]):
            S.place("snare", SN * (0.45 + 0.2 * k), S.t(bar, b, swing=False), pan=-0.05)
            S.place("snare", CL[k] * (0.3 + 0.2 * k), S.t(bar, b, swing=False))
# button
S.place("kick", K, S.t(8, 0, swing=False), mark="kick")
S.place("kick", K_ac * 0.4, S.t(8, 0, swing=False))
S.place("snare", CL[0] * 0.8, S.t(8, 0))
S.place("hats", I.hat(True, seed=9, tone=7000, decay=0.45) * 0.6, S.t(8, 0), pan=0.15)

# ------------------------------------------------------------------ vinyl surface
S.tracks["vinyl"] = I.vinyl(S.n, seed=52, crackle=1.0, hiss_db=-60)

# ------------------------------------------------------------------ mix
BEAT = spb
CFG = {
    "trumpet": dict(gain=-1.0, eq=[("hp", 420, 0.7, 0, 2), ("peak", 1650, 1.3, 6.0), ("peak", 3300, 2.0, 3.5),
                                   ("peak", 800, 1.0, -2.5), ("lp", 8000, 0.7, 0)],
                    sat=1.3, comp=(-20, 3.0, 6, 90, 3), haas=-8, sends={"plate": -16, "dly": -19}),
    "brass": dict(gain=-2.5, eq=[("hp", 140, 0.7, 0), ("peak", 350, 1.0, -2), ("peak", 1800, 1.0, -2.0),
                                 ("hs", 6000, 0.7, 1.5)], comp=(-18, 2.5, 8, 100, 2), width=1.6, haas=-2, sends={"plate": -16}),
    "piano": dict(gain=-1.5, eq=[("hp", 190, 0.7, 0), ("peak", 1600, 0.9, -2.5), ("hs", 5000, 0.7, 2.0),
                                 ("lp", 11000, 0.7, 0)],
                  comp=(-20, 3, 4, 80, 2), width=1.7, haas=-2, duck=dict(depth=0.25, release=0.12), sends={"plate": -18}),
    "bass": dict(gain=0.0, eq=[("hp", 40, 0.7, 0), ("peak", 120, 1.0, 2.0), ("peak", 650, 1.2, 2.0),
                                ("lp", 3500, 0.7, 0)],
                 sat=1.6, comp=(-18, 4, 5, 60, 3), duck=dict(depth=0.35, release=0.09)),
    "sub": dict(gain=-12.5, eq=[("lp", 220, 0.7, 0)], duck=dict(depth=0.65, release=0.11)),
    "kick": dict(gain=-2.5, eq=[("peak", 60, 1.0, 1.5), ("peak", 280, 1.4, -2), ("peak", 3500, 1.0, 2.5)],
                 comp=(-12, 3, 1, 60, 1)),
    "snare": dict(gain=-2.0, eq=[("hp", 160, 0.7, 0), ("peak", 230, 1.0, 1.5), ("peak", 1800, 1.0, -2),
                                 ("hs", 7000, 0.7, 2)], comp=(-16, 3, 2, 70, 2), sends={"plate": -20}),
    "hats": dict(gain=-10.5, eq=[("hp", 4000, 0.7, 0), ("lp", 15000, 0.7, 0)], width=1.5, duck=dict(depth=0.3, release=0.08)),
    "vinyl": dict(gain=9.0),
}
RETURNS = {
    "plate": lambda x: dsp.reverb(x, room=0.42, damp=0.55, wid=1.0, pre_ms=18, hp=350, lp=7000),
    "dly": lambda x: dsp.delay(x, BEAT * 0.75, fb=0.28, lp=3500, hp=500) * 0.8,
}
MASTER = dict(target_lufs=-10.0, ceiling=-1.0, bus_eq=[("ls", 90, 0.7, 0.5), ("peak", 2400, 0.8, -1.0),
                                                       ("hs", 9000, 0.7, 0.8)],
              glue=(-14, 2.0, 25, 150), clip_db=-1.2)

if __name__ == "__main__":
    import sys
    out = sys.argv[1] if len(sys.argv) > 1 else "output/01_LONDON_SWING_PREVIEW.wav"
    y, stems, info = S.mix(CFG, RETURNS, MASTER, out_path=out, stems_dir=sys.argv[2] if len(sys.argv) > 2 else None)
    print(out, info)
