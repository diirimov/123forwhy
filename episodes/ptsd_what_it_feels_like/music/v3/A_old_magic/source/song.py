"""PTSD V3, direction A: THE OLD MAGIC / "The Skipped Beat". An 18.0 s prototype.

G minor (harmonic-minor F#, Phrygian Ab), 136 BPM, 4/4, light swing 0.54. Bar = 1.7647 s.

  bars 0-1  0.00- 3.53  HOOK      recorder hook from sample 0 over kick, bounce bass, riq, clap, shaker, drone
  bars 2-3  3.53- 7.06  HOOK+     fiddle joins in unison; conga tumbao, frame drum; cadence variant
  bar  4    7.06- 8.82  CLIMB     the snap cell on D (D5>A5, D5>Bb5, F#5>Eb6), rolling bass, tabor roll;
                                  beat 4 = ONE-BEAT STOP ("the skipped beat"): only a soft lub-dub
  bars 5-8  8.82-15.88  DROP      full band: hook x2 with fiddle unison + low octave, dulcimer, pizz 'pah' chords,
                                  rolling off-beat 16th bass, tambourine, the band answering in the gaps
  bar  9   15.88-18.00  FINAL HIT G minor hit + ring-out; one last soft heartbeat; fade over the last 0.25 s

    python3 song.py            -> ../../PTSD_MUSIC_V3_A_OLD_MAGIC.wav (+ ../PTSD_MUSIC_V3_A_SYNC.json)
    python3 song.py --stems D  -> also writes the gained stems to D (for QA)
"""
import os
import sys
import json
import numpy as np
import band as B
from band import mel, nm

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_WAV = os.path.normpath(os.path.join(HERE, "..", "..", "PTSD_MUSIC_V3_A_OLD_MAGIC.wav"))
OUT_SYNC = os.path.normpath(os.path.join(HERE, "..", "PTSD_MUSIC_V3_A_SYNC.json"))

BPM, SWING, DUR = 136.0, 0.56, 18.0

# ------------------------------------------------------------------ themes  (pos16, len16, note)   -- Revision 2
CALL = [(0, 1, "G4"), (1, 3, "D5"), (4, 1, "G4"), (5, 3, "Eb5"), (8, 1, "Bb4"), (9, 4, "G5"),
        (15, 1, "C5")]                                               # rest, then a one-16th pickup into the answer
# answer: lands on beat 1, HELD note lands on beat 2 (C5 over Cm, held into D7b9 as its 7th), b9 Eb, F# held
ANSWER = [(0, 2, "Eb5"), (2, 2, "D5"), (4, 5, "C5"), (10, 2, "Eb5"), (12, 1, "D5"), (13, 3, "F#5")]
CADENCE = [(0, 2, "Eb5"), (2, 2, "D5"), (4, 4, "C5"), (8, 1, "Bb4"), (9, 1, "A4"), (10, 2, "F#4"), (12, 4, "G4")]
# bar 5: the snap cell as a tutti stab figure (lead + kick + bass + pizz + fiddle), then a D7 pickup run
STABS = [(0, 1, "G4"), (1, 3, "D5"), (4, 1, "G4"), (5, 3, "Eb5"), (8, 1, "Bb4"), (9, 3, "G5"),
         (12, 1, "D5"), (13, 1, "C5"), (14, 1, "A4"), (15, 1, "F#4")]
FINAL = [(0, 2, "Eb5"), (2, 2, "D5"), (4, 4, "C5"), (8, 1, "Eb5"), (9, 1, "D5"), (10, 1, "C5"), (11, 1, "Bb4"),
         (12, 2, "A4"), (14, 2, "F#4")]
CALL_LAST = CALL
PLAN = {0: CALL, 1: ANSWER, 2: CALL, 3: CADENCE, 4: STABS, 5: CALL, 6: ANSWER, 7: CALL_LAST, 8: FINAL}
# harmony: (pos, chord) changes inside each bar.  Gm | Cm (Ab) D7b9 | Gm | Cm D7b9 | Gm-Cm-Gm-D7 stabs ...
H_CALL = [(0, "Gm")]
H_ANS = [(0, "Cm"), (6, "Ab"), (8, "D7")]
H_CAD = [(0, "Cm"), (8, "D7")]
HARM = {0: H_CALL, 1: H_ANS, 2: H_CALL, 3: H_CAD, 4: [(0, "Gm"), (4, "Cm"), (8, "Gm"), (12, "D7")],
        5: H_CALL, 6: H_ANS, 7: H_CALL, 8: H_CAD, 9: [(0, "Gm")]}
ROOT = {"Gm": ("G1", "D2"), "Cm": ("C2", "G1"), "Ab": ("Ab1", "Eb2"), "D7": ("D2", "A1")}
TRIAD = {"Gm": ["G3", "Bb3", "D4"], "Cm": ["G3", "C4", "Eb4"], "Ab": ["Ab3", "C4", "Eb4"],
         "D7": ["F#3", "C4", "Eb4"]}          # D7(b9) without root: F#-C-Eb
SECTIONS = [(0, "HOOK"), (2, "HOOK+"), (4, "TUTTI SNAP STABS (drive)"), (5, "DROP"), (9, "FINAL HIT")]
LEVELS = {"kick": -12.0, "bass": -13.0, "recorder": -14.3, "fiddle": -17.5, "fiddle_lo": -22.5,
          "dulcimer": -22.0, "pizz": -22.5, "clap": -21.5, "frame": -25.0, "riq": -24.5, "conga": -23.5,
          "shaker": -30.5, "tamb": -27.5, "tabor": -25.0, "cajon": -23.0}
GAINS = {"boom": -9.0}
SENDS = {"recorder": (-12, -20), "fiddle": (-13, -20), "fiddle_lo": (-14, None), "dulcimer": (-12, -20),
         "pizz": (-14, None), "clap": (-15, -12), "frame": (None, -14), "riq": (None, -18),
         "conga": (None, -16), "tabor": (-16, -12), "tamb": (None, -18), "cajon": (None, -18)}


def chord_at(bar, pos):
    c = HARM[bar][0][1]
    for p, ch in HARM[bar]:
        if pos >= p:
            c = ch
    return c


def build(s):
    E = {"lead": [], "kick": [], "clap": [], "bass": [], "stabs": [], "answer": []}
    lead = []
    for b, ph in PLAN.items():
        lead += mel(b, ph)
    for nt in lead:
        if nt["l"] == 1:
            nt["v"] = 0.82
        if nt["s"] >= 4 * 16:
            nt["v"] = nt.get("v", 1.0) * 1.06
    E["lead"] = [(round(s.ts(nt["s"]), 4), nt["m"], round(s.ts(nt["s"] + nt["l"]) - s.ts(nt["s"]), 4)) for nt in lead]

    # ---------------- lead: recorder throughout, fiddle unison from bar 3, low-octave fiddle on the stabs + drop
    s.recorder(lead, vel=1.0, pan=-0.06)
    s.recorder(mel(9, [(0, 5, "G5", {"fall": 0.35, "fall_t": 0.2})]), vel=0.95, pan=-0.06)
    fid = [nt for nt in lead if nt["s"] >= 2 * 16]
    s.fiddle(fid + mel(9, [(0, 5, "G5", {"fart": "accent"})]), vel=0.82, pan=0.12)
    lo = [nt for nt in lead if nt["s"] >= 4 * 16 and (nt["l"] >= 2 or nt["s"] < 5 * 16)]
    s.fiddle(lo + mel(9, [(0, 6, "G4", {"fart": "accent"}), (0, 6, "D4", {"fart": "accent"})]), vel=0.7,
             pan=-0.3, name="fiddle_lo", octave=-1, seed=4, vib=0.8, bright=0.8)

    # ---------------- dulcimer: the band answers INSIDE the lead's held notes (call & response)
    dul = []
    for b in (0, 2, 5, 7):          # under the held G5 of each CALL
        dul += mel(b, [(11, 1, "D5"), (12, 1, "G4")])
        E["answer"].append(round(s.T(b, 11), 4))
    for b in (1, 6):                # under the held C5 of each ANSWER, on the Ab passing chord
        dul += mel(b, [(6, 1, "Ab4"), (7, 1, "C5")])
        E["answer"].append(round(s.T(b, 6), 4))
    s.dulcimer(dul, vel=0.7, pan=0.3)
    s.dulcimer(mel(9, [(0, 4, "G3"), (0, 4, "D4"), (0, 4, "G4"), (0, 4, "Bb4"), (0, 4, "D5")]), vel=0.75,
               pan=0.3, name="dulcimer", ring=1.6, seed=6)

    # ---------------- pizz: tutti stabs in bar 5, off-beat 'pah' chords in the drop, final hit
    pz = []
    stab_pos = (0, 1, 4, 5, 8, 9)
    for p in stab_pos:
        pz.append((4 * 16 + p, [nm(x) for x in TRIAD[chord_at(4, p)]], 1.0 if p % 4 == 1 else 0.7))
        E["stabs"].append(round(s.T(4, p), 4))
    for b in range(5, 9):
        for p in (2, 6, 10, 14):
            pz.append((b * 16 + p, [nm(x) for x in TRIAD[chord_at(b, p)]], 1.0))
        pz.append((b * 16 + 15, [nm(x) for x in TRIAD[chord_at(b, 15)]], 0.55))
    pz.append((9 * 16, [nm("G2"), nm("D3"), nm("G3"), nm("Bb3")], 1.25))
    s.pizz(pz, vel=0.55)

    # ---------------- bass: pedal on the off-beat 8ths + answer pop on the "a" (hook AND drop)
    groove = [(2, 1.5, "R", 1.0, False), (6, 1.5, "R", 0.9, False), (7, 0.8, "A", 0.55, True),
              (10, 1.5, "R", 1.0, False), (14, 1.5, "R", 0.9, False), (15, 0.8, "A", 0.55, True)]
    for b in range(0, 9):
        if b == 4:   # stab bar: the bass plays the snap cell with the band, then the D7 drive
            s.bass([(4 * 16 + 0, 0.9, nm("G1"), 1.0, False), (4 * 16 + 1, 2.6, nm("D2"), 1.05, True),
                    (4 * 16 + 4, 0.9, nm("G1"), 1.0, False), (4 * 16 + 5, 2.6, nm("Eb2"), 1.05, True),
                    (4 * 16 + 8, 0.9, nm("Bb1"), 1.0, False), (4 * 16 + 9, 2.6, nm("G1"), 1.05, True),
                    (4 * 16 + 14, 1.5, nm("D2"), 1.0, False), (4 * 16 + 15, 0.8, nm("A1"), 0.7, True)])
            continue
        drop = b >= 5
        for pp, l, w, v, pop in groove:
            c = chord_at(b, pp)
            r, a = (nm(x) for x in ROOT[c])
            s.bass([(b * 16 + pp, l, r if w == "R" else a, v * (1.05 if drop else 1.0), pop or (drop and w == "R" and pp in (2, 10)))])
            E["bass"].append(round(s.T(b, pp), 4))
    s.bass([(9 * 16, 7, nm("G1"), 1.05, False)])

    # ---------------- kick (DP club kick) + cajón bass layer: four on the floor all the way, extra kicks on the stabs
    for b in range(0, 9):
        for q in range(4):
            s.kick(b * 16 + q * 4, 1.0 if q in (0, 2) else 0.94)
            E["kick"].append(round(s.T(b, q * 4), 4))
            s.kit(b * 16 + q * 4, "cajon", "bass", 0.75 if q in (0, 2) else 0.65, 0.0, ms=1)
    for p in (1, 5, 9):                  # the "DUB" of each stab
        s.kick(4 * 16 + p, 0.85)
        s.kit(4 * 16 + p, "cajon", "bass", 0.8, 0.0, ms=1)
    s.kick(9 * 16, 1.0)
    s.kit(9 * 16, "cajon", "bass", 0.85, 0.0, ms=1)
    E["kick"].append(round(s.T(9, 0), 4))
    s.boom(5 * 16, 0.9)
    s.boom(9 * 16, 0.85)

    # ---------------- backbeat + percussion
    for b in range(0, 9):
        for p in (4, 12):
            s.clap(b * 16 + p, 0.82 if b < 4 else 0.95)
            E["clap"].append(round(s.T(b, p), 4))
            if b >= 2:
                s.frame(b * 16 + p, 0.6, pitch=110)
        for p in range(16):
            gs = b * 16 + p
            if p % 4 == 2:
                s.riq(gs, 0.8, long=(p == 14 and b % 2 == 1))
            elif p % 4 == 3:
                s.riq(gs, 0.3)
            lay = "down" if p % 2 == 0 else "up"
            v = (1.0 if p % 4 == 2 else (0.55 if p % 2 == 0 else 0.42)) * s.rng.uniform(0.9, 1.08)
            s.kit(gs, "shaker", lay, 0.5 * v, -0.45)
        if b >= 2 and b != 4:   # conga tumbao
            for p, lay, v in ((0, "mute", 0.4), (6, "open", 0.7), (7, "open", 0.5), (10, "mute", 0.35),
                              (14, "open", 0.75), (15, "tumba", 0.6)):
                s.kit(b * 16 + p, "conga", lay, v * (1.1 if b >= 5 else 1.0), 0.4)
        if b >= 5:   # tambourine 16ths in the drop
            for p in range(16):
                v = 0.85 if p % 4 == 2 else (0.45 if p % 2 == 0 else 0.3)
                if p % 4 == 0:
                    v = 0.25
                s.kit(b * 16 + p, "tamb", "hit", v * s.rng.uniform(0.9, 1.1), 0.5)
    # bar 5 beat 4: tabor + conga run driving into the drop
    for k, p in enumerate((12, 13, 14, 15)):
        s.tabor(4 * 16 + p, 0.45 + 0.15 * k)
        s.kit(4 * 16 + p, "conga", ("q_open", "open", "q_open", "tumba")[k], 0.55 + 0.1 * k, 0.35)
    s.clap(9 * 16, 1.0)
    s.riq(9 * 16, 0.9, long=True)
    s.kit(9 * 16, "tamb", "shake", 0.6, 0.5)
    return E


def main():
    s = B.Song(BPM, SWING, DUR, seed=1736, kick_hz=47.0)
    s.kick_model = "dp"
    E = build(s)
    # presence for phone speakers: lift the lead pair around 2.6 kHz (the mix is otherwise darker than Tetanus)
    for k in ("recorder", "fiddle"):
        s.tr[k] = B.D.peq(s.tr[k], 2600, 2.5, 0.9)
    stems = None
    if "--stems" in sys.argv:
        stems = sys.argv[sys.argv.index("--stems") + 1]
    mix = B.mixdown(s, GAINS, SENDS, bass_duck=8.5, inst_duck=2.0, stems_out=stems, levels=LEVELS)
    # section fader (energy rises): hook -1.4 dB, hook+ -0.6 dB, climb ramps up, drop and final at unity
    t = np.arange(len(mix)) / B.SR
    pts_t = [0, s.T(2, 0) - 0.05, s.T(2, 0) + 0.05, s.T(4, 0) - 0.05, s.T(4, 0) + 0.05, s.T(5, 0) - 0.03,
             s.T(5, 0) + 0.02, DUR]
    pts_g = [-2.0, -2.0, -1.3, -1.3, -1.6, -1.1, 0.0, 0.0]
    mix = mix * B.D.db(np.interp(t, pts_t, pts_g))[:, None]
    out, info = B.master(mix, -13.0, ceiling=-1.45, fade_out=0.25)
    B.write(OUT_WAV, out)
    print(info)
    print("stems LUFS:", dict(sorted(s.stem_lufs.items(), key=lambda kv: -(kv[1] or -99))))
    sync = dict(title="PTSD V3 A - THE OLD MAGIC - 18 s prototype, revision 2", bpm=BPM, swing=SWING,
                key="G minor: Gm | Cm (Ab) D7b9 (harmonic F#, Ab passing chord)", meter="4/4", duration_s=DUR, bar_s=round(s.bar, 6),
                sections=[dict(bar=b, t=round(s.T(b, 0), 4), name=n) for b, n in SECTIONS],
                final_hit=round(s.T(9, 0), 4), tutti_stabs=E["stabs"], kicks=E["kick"],
                claps=E["clap"], band_answers=E["answer"],
                lead_notes=[dict(t=t, midi=int(m), dur=d) for t, m, d in E["lead"]])
    json.dump(sync, open(OUT_SYNC, "w"), indent=1)
    print("wrote", OUT_WAV)


if __name__ == "__main__":
    main()
