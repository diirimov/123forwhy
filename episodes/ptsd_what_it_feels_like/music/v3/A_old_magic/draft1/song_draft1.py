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

BPM, SWING, DUR = 136.0, 0.54, 18.0

# ------------------------------------------------------------------ themes  (pos16, len16, note)
CALL = [(0, 1, "G4"), (1, 3, "D5"), (4, 1, "G4"), (5, 3, "Eb5"), (8, 1, "Bb4"), (9, 5, "G5")]
ANSWER = [(0, 3, "Ab5"), (3, 3, "G5"), (6, 2, "Eb5"), (8, 4, "F#5"), (12, 2, "D5")]
CADENCE = [(0, 3, "Ab5"), (3, 3, "G5"), (6, 2, "Eb5"), (8, 2, "D5"), (10, 2, "F#4"), (12, 4, "G4")]
CLIMB = [(0, 1, "D5"), (1, 3, "A5"), (4, 1, "D5"), (5, 3, "Bb5"), (8, 1, "F#5"), (9, 3, "Eb6")]
FINAL = [(0, 3, "Ab5"), (3, 3, "G5"), (6, 2, "Eb5"), (8, 2, "D5"), (10, 1, "C5"), (11, 1, "Bb4"),
         (12, 2, "A4"), (14, 2, "F#4")]
PLAN = {0: CALL, 1: ANSWER, 2: CALL, 3: CADENCE, 4: CLIMB, 5: CALL, 6: ANSWER, 7: CALL, 8: FINAL}
# harmony per half bar
HARM = {0: ("Gm", "Gm"), 1: ("Eb", "D"), 2: ("Gm", "Gm"), 3: ("Eb", "D"), 4: ("D", "D"),
        5: ("Gm", "Gm"), 6: ("Eb", "D"), 7: ("Gm", "Gm"), 8: ("Eb", "D"), 9: ("Gm", "Gm")}
ROOT = {"Gm": ("G1", "D2"), "Eb": ("Eb2", "Bb1"), "D": ("D2", "A1")}
TRIAD = {"Gm": ["G3", "Bb3", "D4"], "Eb": ["G3", "Bb3", "Eb4"], "D": ["F#3", "A3", "D4"]}
STOP = (4, 12)              # bar 4, beat 4: the skipped beat
SECTIONS = [(0, "HOOK"), (2, "HOOK+"), (4, "CLIMB + one-beat stop"), (5, "DROP"), (9, "FINAL HIT")]
LEVELS = {"kick": -12.0, "bass": -13.0, "recorder": -14.3, "fiddle": -17.5, "fiddle_lo": -21.5,
          "dulcimer": -21.0, "pizz": -22.5, "drone": -27.5, "clap": -21.5, "frame": -25.0, "riq": -24.5,
          "conga": -23.5, "shaker": -30.5, "tamb": -27.5, "tabor": -25.0}
GAINS = {"boom": -9.0, "heart": -9.0}
SENDS = {"recorder": (-12, -20), "fiddle": (-13, -20), "fiddle_lo": (-14, None), "dulcimer": (-12, -20),
         "pizz": (-14, None), "drone": (-10, None), "clap": (-15, -12), "frame": (None, -14),
         "riq": (None, -18), "conga": (None, -16), "tabor": (-16, -12), "tamb": (None, -18), "heart": (-18, None)}


def chord_at(bar, pos):
    h = HARM[bar]
    return h[0] if pos < 8 else h[1]


def build(s):
    E = {"lead": [], "kick": [], "clap": [], "bass": [], "stop": [], "heart": [], "answer": []}
    lead = []
    for b, ph in PLAN.items():
        lead += mel(b, ph)
    for nt in lead:
        if nt["l"] == 1:
            nt["v"] = 0.82
        if nt["s"] >= 5 * 16:
            nt["v"] = nt.get("v", 1.0) * 1.06
    E["lead"] = [(round(s.ts(nt["s"]), 4), nt["m"], round(s.ts(nt["s"] + nt["l"]) - s.ts(nt["s"]), 4)) for nt in lead]

    # ---------------- lead: recorder throughout, fiddle unison from bar 2, low-octave fiddle in the drop
    s.recorder(lead, vel=1.0, pan=-0.06)
    s.recorder(mel(9, [(0, 5, "G5", {"fall": 0.35, "fall_t": 0.2})]), vel=0.95, pan=-0.06)
    fid = [nt for nt in lead if nt["s"] >= 2 * 16]
    s.fiddle(fid + mel(9, [(0, 5, "G5", {"fart": "accent"})]), vel=0.82, pan=0.12)
    lo = [nt for nt in lead if nt["s"] >= 5 * 16 and nt["l"] >= 2]
    s.fiddle(lo + mel(9, [(0, 6, "G4", {"fart": "accent"}), (0, 6, "D4", {"fart": "accent"})]), vel=0.7,
             pan=-0.3, name="fiddle_lo", octave=-1, seed=4, vib=0.8, bright=0.8)

    # ---------------- dulcimer: answers in the gaps (call & response), octave-below doubling in the drop
    dul = []
    for b in (0, 2, 5, 7):          # after each CALL the band answers on pos 14-15
        dul += mel(b, [(14, 1, "D5"), (15, 1, "G4")])
        E["answer"].append(round(s.T(b, 14), 4))
    for b in (1, 6):                # after each ANSWER
        dul += mel(b, [(14, 1, "A4"), (15, 1, "D5")])
        E["answer"].append(round(s.T(b, 14), 4))
    dul += [dict(nt, v=0.75) for nt in lead if nt["s"] >= 5 * 16 and nt["l"] >= 2 and nt["s"] < 9 * 16]
    s.dulcimer([dict(nt, m=nt["m"] - 12) if nt["s"] >= 5 * 16 and nt["l"] >= 2 else nt for nt in dul],
               vel=0.7, pan=0.3)
    s.dulcimer(mel(9, [(0, 4, "G3"), (0, 4, "D4"), (0, 4, "G4"), (0, 4, "Bb4"), (0, 4, "D5")]), vel=0.75,
               pan=0.3, name="dulcimer", ring=1.6, seed=6)

    # ---------------- drone (hurdy-gurdy G/D), opens wider in the drop
    s.drone(0, 4 * 16 + 12, [nm("G2"), nm("D3")], [1.0, 0.7])
    s.drone(5 * 16, 9 * 16 + 14, [nm("G2"), nm("D3"), nm("G3")], [1.0, 0.75, 0.4])

    # ---------------- pizz 'pah' chords on the off-beats in the drop + final hit
    pz = []
    for b in range(5, 9):
        for p in (2, 6, 10, 14):
            pz.append((b * 16 + p, [nm(x) for x in TRIAD[chord_at(b, p)]], 1.0))
        pz.append((b * 16 + 15, [nm(x) for x in TRIAD[chord_at(b, 15)]], 0.55))
    pz.append((9 * 16, [nm("G2"), nm("D3"), nm("G3"), nm("Bb3")], 1.25))
    s.pizz(pz, vel=0.55)

    # ---------------- bass: pedal on the off-beat 8ths + 5th pop on the "a"; rolling 16ths from the climb
    groove = [(2, 1.5, "R", 1.0, False), (6, 1.5, "R", 0.9, False), (7, 0.8, "A", 0.55, True),
              (10, 1.5, "R", 1.0, False), (14, 1.5, "R", 0.9, False), (15, 0.8, "A", 0.55, True)]
    for b in range(0, 9):
        rolling = b >= 4
        for p in range(16):
            if (b, p) >= STOP and b == 4:
                continue
            c = chord_at(b, p)
            r, a = (nm(x) for x in ROOT[c])
            if rolling:
                if p % 4 == 0:
                    continue
                if p % 4 == 3 and p in (7, 15):
                    s.bass([(b * 16 + p, 0.8, a, 0.6, True)])
                else:
                    v = (1.0 if p % 4 == 2 else 0.7) * (0.8 + 0.2 * p / 15 if b == 4 else 1.0)
                    s.bass([(b * 16 + p, 0.85 if p % 4 != 2 else 1.1, r, v, False)])
            else:
                for pp, l, w, v, pop in groove:
                    if pp == p:
                        s.bass([(b * 16 + p, l, r if w == "R" else a, v, pop)])
            E["bass"].append(round(s.T(b, p), 4))
    s.bass([(9 * 16, 7, nm("G1"), 1.05, False)])

    # ---------------- kick: four on the floor, the skipped beat, final hit
    for b in range(0, 9):
        for q in range(4):
            if (b, q * 4) == STOP:
                continue
            s.kick(b * 16 + q * 4, 1.0 if q in (0, 2) else 0.94)
            E["kick"].append(round(s.T(b, q * 4), 4))
    s.kick(9 * 16, 1.0)
    E["kick"].append(round(s.T(9, 0), 4))
    s.boom(5 * 16, 0.9)
    s.boom(9 * 16, 0.85)
    E["stop"] = [round(s.T(*STOP), 4), round(s.T(5, 0), 4)]

    # the skipped beat: a soft lub-dub inside the stop, and one ghost after the final hit
    def lubdub(gs, v):
        for k, d in enumerate((0, 1)):
            t = s.ts(gs + d)
            s.add("heart", B.TI.kick(v * (1.0 if k == 0 else 0.72), s.rng, tail_hz=46.0, length=0.3), t)
            s.add("heart", B.DP.frame(v * 0.8 * (1.0 if k == 0 else 0.7), 72, False), t)
            E["heart"].append(round(t, 4))
    lubdub(4 * 16 + 13, 0.55)
    lubdub(9 * 16 + 8, 0.3)

    # ---------------- backbeat + percussion
    for b in range(0, 9):
        for p in (4, 12):
            if (b, p) == STOP:
                continue
            s.clap(b * 16 + p, 0.82 if b < 5 else 0.95)
            E["clap"].append(round(s.T(b, p), 4))
            if b >= 2:
                s.frame(b * 16 + p, 0.6, pitch=110)
        for p in range(16):
            gs = b * 16 + p
            if b == 4 and p >= 12:
                continue
            # riq: every "&" (pos 2, 6, 10, 14), ghosts on the "a"
            if p % 4 == 2:
                s.riq(gs, 0.8, long=(p == 14 and b % 2 == 1))
            elif p % 4 == 3:
                s.riq(gs, 0.3)
            # shaker 16ths, accent on the "&"
            lay = "down" if p % 2 == 0 else "up"
            v = (1.0 if p % 4 == 2 else (0.55 if p % 2 == 0 else 0.42)) * s.rng.uniform(0.9, 1.08)
            s.kit(gs, "shaker", lay, 0.5 * v, -0.45)
        if b >= 2:   # conga tumbao
            for p, lay, v in ((0, "mute", 0.4), (6, "open", 0.7), (7, "open", 0.5), (10, "mute", 0.35),
                              (14, "open", 0.75), (15, "tumba", 0.6)):
                if b == 4 and p >= 12:
                    continue
                s.kit(b * 16 + p, "conga", lay, v * (1.1 if b >= 5 else 1.0), 0.4)
        if b >= 5:   # tambourine 16ths in the drop
            for p in range(16):
                v = 0.85 if p % 4 == 2 else (0.45 if p % 2 == 0 else 0.3)
                if p % 4 == 0:
                    v = 0.25
                s.kit(b * 16 + p, "tamb", "hit", v * s.rng.uniform(0.9, 1.1), 0.5)
    # tabor roll into the stop (bar 4, pos 4-11, crescendo)
    for k, p in enumerate(range(4, 12)):
        s.tabor(4 * 16 + p, 0.25 + 0.08 * k)
    # conga/riq pickup into the drop downbeat after the heart (pos 15)
    s.kit(4 * 16 + 15, "conga", "q_open", 0.7, 0.35)
    # final hit percussion
    s.clap(9 * 16, 1.0)
    s.riq(9 * 16, 0.9, long=True)
    s.kit(9 * 16, "tamb", "shake", 0.6, 0.5)
    return E


def main():
    s = B.Song(BPM, SWING, DUR, seed=1736, kick_hz=49.0)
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
    pts_t = [0, s.T(2, 0) - 0.05, s.T(2, 0) + 0.05, s.T(4, 0), s.T(4, 12), DUR]
    pts_g = [-1.4, -1.4, -0.6, -0.6, 0.0, 0.0]
    mix = mix * B.D.db(np.interp(t, pts_t, pts_g))[:, None]
    out, info = B.master(mix, -13.0, ceiling=-1.45, fade_out=0.25)
    B.write(OUT_WAV, out)
    print(info)
    print("stems LUFS:", dict(sorted(s.stem_lufs.items(), key=lambda kv: -(kv[1] or -99))))
    sync = dict(title="PTSD V3 A - THE OLD MAGIC (The Skipped Beat) - 18 s prototype", bpm=BPM, swing=SWING,
                key="G minor (harmonic F#, Phrygian Ab)", meter="4/4", duration_s=DUR, bar_s=round(s.bar, 6),
                sections=[dict(bar=b, t=round(s.T(b, 0), 4), name=n) for b, n in SECTIONS],
                final_hit=round(s.T(9, 0), 4), stop=E["stop"], heartbeat=E["heart"], kicks=E["kick"],
                claps=E["clap"], band_answers=E["answer"],
                lead_notes=[dict(t=t, midi=int(m), dur=d) for t, m, d in E["lead"]])
    json.dump(sync, open(OUT_SYNC, "w"), indent=1)
    print("wrote", OUT_WAV)


if __name__ == "__main__":
    main()
