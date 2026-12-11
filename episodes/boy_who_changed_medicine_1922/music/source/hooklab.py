"""HOOK LAB — six original hook candidates for THE BOY WHO CHANGED MEDICINE, measured before choosing.

Each candidate is a 4-bar phrase (2-bar call + 2-bar answer) in A minor with its own chords. The finale needs the
SAME melody in A major (hope), so every candidate is also mapped to major (C->C#, F->F#, G->G#; chords Am->A,
F->F#m, Dm->D, C->C#m... see MAJ_CHORD) and re-scored.

Metrics (all printed to HOOK_LAB.md):
  originality  interval-3-gram Jaccard and onset-rhythm cosine vs the KURU V2, TETANUS and DANCING PLAGUE hooks
               (lower = more original); also vs the other candidates
  singability  range (semitones), share of steps (|i| <= 2), largest leap, leap recovery (a leap > 4 followed by
               motion the other way)
  memorability rhythmic-cell recurrence across bars (same onset pattern), contour repetition
  harmony      share of strong-position / long notes that are chord tones (minor and major)
  groove       syncopation: share of note onsets on off-beat 8ths/16ths carrying >= an 8th of length
Usage:  python3 hooklab.py            # table + previews/HOOK_<name>.wav (8 bars: minor x4, major x4)
"""
import os
import sys
import numpy as np
import soundfile as sf

from dsp import SR, BAR, SIX, t16, pan, place, db, butter, sidechain_env
import instruments as ins
import vcsl

NOTE = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8,
        "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def nm(s):
    s = s.strip()
    p = s[:2] if len(s) > 2 and s[1] in "#b" else s[:1]
    return 12 * (int(s[len(p):]) + 1) + NOTE[p]


def mel(spec):
    """'0:1:E5 1:3:A5 ...' -> [(pos16, dur16, midi)]"""
    out = []
    for tok in spec.split():
        p, d, n = tok.split(":")
        out.append((float(p), float(d), nm(n)))
    return out


CHORD_PC = {"Am": [9, 0, 4], "F": [5, 9, 0], "Dm": [2, 5, 9], "E": [4, 8, 11], "E7": [4, 8, 11, 2], "C": [0, 4, 7],
            "G": [7, 11, 2], "A": [9, 1, 4], "F#m": [6, 9, 1], "D": [2, 6, 9], "C#m": [1, 4, 8], "Bm": [11, 2, 6]}
MAJ_CHORD = {"Am": "A", "F": "F#m", "Dm": "D", "E": "E", "E7": "E", "C": "C#m", "G": "E"}
ROOTS = {"Am": 45, "F": 41, "Dm": 38, "E": 40, "E7": 40, "C": 36, "G": 43, "A": 45, "F#m": 42, "D": 38, "C#m": 37,
         "Bm": 47}


def to_major(m):
    pc = m % 12
    return m + (1 if pc in (0, 5, 7) else 0)       # C->C#, F->F#, G->G#  (A minor -> A major)


# ------------------------------------------------------------------------------------------------ candidates
# chords: one per half bar (8 entries for 4 bars)
CANDS = {
    "C1_heartbeat_snap": dict(
        idea="Every bar opens with a 16th+dotted-8th 'lub-dub' snap (the heartbeat) leaping up a 4th, then falls "
             "in 8ths; the 2nd bar is the 1st a third lower; the call ends hanging on B over E.",
        bars=["0:1:E5 1:3:A5 4:2:G5 6:2:E5 8:1:D5 9:3:E5 12:4:C5",
              "0:1:C5 1:3:F5 4:2:E5 6:2:C5 8:1:B4 9:3:C5 12:4:A4",
              "0:1:A4 1:3:D5 4:2:F5 6:2:A5 8:1:G5 9:3:F5 12:2:E5 14:2:D5",
              "0:1:D5 1:3:C5 4:2:B4 6:2:G#4 8:8:B4"],
        chords=["Am", "Am", "F", "F", "Dm", "Dm", "E", "E"]),
    "C2_charleston_climb": dict(
        idea="Charleston accents (beat 1 and the 'and' of 2) climbing A-C-E then a dotted fall; the 1920s rhythm "
             "as the hook.",
        bars=["0:3:A4 3:3:C5 6:4:E5 10:2:D5 12:4:C5",
              "0:3:B4 3:3:C5 6:4:A5 10:2:G#5 12:4:E5",
              "0:3:F5 3:3:E5 6:4:D5 10:2:C5 12:4:A4",
              "0:3:B4 3:3:C5 6:2:B4 8:8:G#4"],
        chords=["Am", "Am", "Am", "E", "Dm", "Dm", "E", "E"]),
    "C3_tresillo_cascade": dict(
        idea="Falling three-note cells in 3+3+2 (tresillo) that climb by thirds: falling down, reaching up.",
        bars=["0:3:C5 3:3:B4 6:2:A4 8:3:E5 11:3:D5 14:2:C5",
              "0:3:F5 3:3:E5 6:2:D5 8:6:E5 14:2:B4",
              "0:3:C5 3:3:B4 6:2:A4 8:3:A5 11:3:G5 14:2:F5",
              "0:3:E5 3:3:D5 6:2:C5 8:3:B4 11:3:G#4 14:2:B4"],
        chords=["Am", "Am", "F", "E", "Am", "F", "Dm", "E"]),
    "C4_rising_sigh": dict(
        idea="Lyrical: an arpeggio rising to a long A5 with a G#-A sigh; long notes, waltz-like breadth.",
        bars=["0:2:A4 2:2:C5 4:2:E5 6:6:A5 12:2:G#5 14:2:A5",
              "0:2:G5 2:2:E5 4:4:C5 8:2:D5 10:2:E5 12:4:G5",
              "0:2:F5 2:2:E5 4:2:D5 6:6:F5 12:2:E5 14:2:D5",
              "0:4:E5 4:2:D5 6:2:C5 8:8:B4"],
        chords=["Am", "Am", "C", "C", "Dm", "Dm", "E", "E"]),
    "C5_ragtime_turn": dict(
        idea="A ragtime upper-neighbour turn (E-F-E) answered by an arpeggio drop; sequenced on Dm and E.",
        bars=["0:1:E5 1:1:F5 2:2:E5 4:2:C5 6:2:A4 8:1:E5 9:1:F5 10:2:E5 12:4:A5",
              "0:1:F5 1:1:G5 2:2:F5 4:2:D5 6:2:A4 8:1:F5 9:1:G5 10:2:F5 12:4:D5",
              "0:1:G#5 1:1:A5 2:2:G#5 4:2:E5 6:2:B4 8:2:D5 10:2:C5 12:4:B4",
              "0:2:C5 2:2:B4 4:2:A4 6:2:E5 8:8:A4"],
        chords=["Am", "Am", "Dm", "Dm", "E", "E", "Am", "Am"]),
    "C6_offbeat_riff": dict(
        idea="A violin riff that starts off the beat (dance-pop push), repeated-note pulse then a drop of a 6th.",
        bars=["2:2:E5 4:1:E5 5:3:A5 8:2:E5 10:2:G5 12:4:F5",
              "2:2:D5 4:1:D5 5:3:G5 8:2:D5 10:2:F5 12:4:E5",
              "2:2:C5 4:1:C5 5:3:F5 8:2:C5 10:2:E5 12:4:D5",
              "0:4:B4 4:2:C5 6:2:D5 8:8:E5"],
        chords=["Am", "Am", "G", "G", "F", "F", "E", "E"]),
    "C7_heartbeat_riff": dict(
        idea="Refinement of C6 after the first measurements: the off-beat riff keeps its push, but its core is a "
             "16th + dotted-8th 'lub-dub' (the heartbeat) leaping up a 4th on beat 2; each bar is the previous one "
             "a step lower (falling ill) while the last bar climbs E5 (a question). Half-bar harmony "
             "Am F | G C | F Dm | E instead of the Andalusian walk KURU used; in A major it becomes "
             "A F#m | E C#m | F#m D | E.",
        bars=["2:2:E5 4:1:E5 5:3:A5 8:2:E5 10:2:G5 12:4:F5",
              "2:2:D5 4:1:D5 5:3:G5 8:2:D5 10:2:F5 12:4:E5",
              "2:2:C5 4:1:C5 5:3:F5 8:2:C5 10:2:E5 12:4:D5",
              "0:3:B4 3:3:C5 6:2:D5 8:8:E5"],
        chords=["Am", "F", "G", "C", "F", "Dm", "E", "E"]),
}

# reference hooks (from the repository: KURU V2 score_v2.py, TETANUS score.py, DP TRANSCRIPTION.md)
REFS = {
    "KURU_V2": ["0:2:D5 2:1:D5 3:3:Bb5 6:2:A5 8:1:G5 9:1:A5 10:4:F5", "0:2:G5 2:1:F5 3:3:E5 6:2:D5 8:1:C5 9:1:D5 10:4:E5"],
    "TETANUS": ["0:3:E5 3:3:E5 6:2:E5 8:4:B5 12:2:A5 14:2:G5", "0:2:F#5 2:2:G5 4:2:F#5 6:2:D#5 8:4:E5"],
    "DANCING_PLAGUE": ["0:3:D5 3:1:C5 4:2:A4 6:2:G4 8:4:A4 12:2:D4 14:2:F4", "0:3:G4 3:1:F4 4:2:E4 6:2:C4 8:8:D4"],
}


def flat(bars):
    out = []
    for b, s in enumerate(bars):
        for p, d, m in mel(s):
            out.append((b * 16 + p, d, m))
    return out


def ngrams(notes, n=3):
    iv = [notes[i + 1][2] - notes[i][2] for i in range(len(notes) - 1)]
    return set(tuple(iv[i:i + n]) for i in range(len(iv) - n + 1))


def onset_vec(notes, nbars):
    v = np.zeros(16 * nbars)
    for p, d, m in notes:
        if p < len(v):
            v[int(p)] = 1 + 0.25 * min(d, 4)
    return v


def rhythm_sim(a, b):
    va, vb = onset_vec(a, 2), onset_vec(b, 2)
    return float(va @ vb / (np.linalg.norm(va) * np.linalg.norm(vb) + 1e-9))


def metrics(c, major=False):
    notes = flat(c["bars"])
    chords = c["chords"]
    if major:
        notes = [(p, d, to_major(m)) for p, d, m in notes]
        chords = [MAJ_CHORD.get(x, x) for x in chords]
    pitches = [m for _, _, m in notes]
    iv = np.diff(pitches)
    rng_ = max(pitches) - min(pitches)
    steps = float(np.mean(np.abs(iv) <= 2))
    leap = int(np.max(np.abs(iv)))
    rec, nleap = 0, 0
    for i in range(len(iv) - 1):
        if abs(iv[i]) > 4:
            nleap += 1
            rec += int(np.sign(iv[i + 1]) == -np.sign(iv[i]) or iv[i + 1] == 0)
    recovery = rec / nleap if nleap else 1.0
    # chord-tone share on strong positions (0,4,8,12) or notes >= 3 16ths
    fit, tot = 0, 0
    for p, d, m in notes:
        if p % 4 == 0 or d >= 3:
            ch = chords[int(p // 8)]
            tot += 1
            fit += int(m % 12 in CHORD_PC[ch])
    harm = fit / tot
    # memorability: onset-pattern recurrence across the 4 bars + contour repetition
    pats = []
    for b in range(4):
        pats.append(tuple(sorted(int(p - b * 16) for p, d, m in notes if b * 16 <= p < (b + 1) * 16)))
    rec_rhythm = max(pats.count(x) for x in set(pats)) / 4
    cont = []
    for b in range(4):
        bn = [m for p, d, m in notes if b * 16 <= p < (b + 1) * 16]
        cont.append(tuple(np.sign(np.diff(bn)).astype(int)))
    rec_contour = max(cont.count(x) for x in set(cont)) / 4
    sync = float(np.mean([(p % 2 == 1 or p % 4 == 2) and d >= 2 for p, d, m in notes]))
    # originality vs references
    g = ngrams(notes)
    orig = {}
    for k, r in REFS.items():
        rn = flat(r)
        gr = ngrams(rn)
        orig[k] = (len(g & gr) / max(1, len(g | gr)), rhythm_sim(notes, rn))
    return dict(range=rng_, steps=steps, leap=leap, recovery=recovery, harm=harm, rec_rhythm=rec_rhythm,
                rec_contour=rec_contour, sync=sync, orig=orig, n=len(notes))


def score(mn, mj):
    """single figure of merit (documented weights; higher is better)."""
    s = 0.0
    s += 1.0 - abs(mn["range"] - 12) / 12                     # about an octave is ideal for a hook
    s += 1.0 - abs(mn["steps"] - 0.62) * 2                    # mostly steps, some leaps
    s += 0.5 * mn["recovery"]
    s += 1.0 * (mn["harm"] + mj["harm"]) / 2                  # must work in minor AND major
    s += 1.2 * mn["rec_rhythm"] + 0.6 * mn["rec_contour"]     # repetition = memorability
    s += 0.6 * min(mn["sync"], 0.4) / 0.4                     # some push for dancing
    worst_int = max(v[0] for v in mn["orig"].values())
    worst_rhy = max(v[1] for v in mn["orig"].values())
    s -= 2.0 * worst_int + 1.0 * max(0, worst_rhy - 0.5)      # penalise closeness to our earlier hooks
    return s


# ------------------------------------------------------------------------------------------------ previews
def preview(name, c, out_dir):
    """8 bars: the phrase in A minor (bars 1-4), then in A major (bars 5-8); violin + piano + pizz + groove."""
    rng = np.random.default_rng(7)
    nb = 8
    N = int((nb * BAR + 1.5) * SR)
    T = lambda bar, pos: t16(bar * 16 + pos)
    fid, pno, pz, bs, kk, cl, hh = [], [], [], [], [], [], []
    for half in (0, 1):
        major = half == 1
        for b, spec in enumerate(c["bars"]):
            bar = half * 4 + b
            for p, d, m in mel(spec):
                mm = to_major(m) if major else m
                art = "marcato" if d <= 1 else ("accent" if d >= 4 else "detache")
                fid.append(dict(t=T(bar, p), dur=d * SIX * 0.92, midi=mm, vel=0.85, art=art))
                pno.append(dict(t=T(bar, p), dur=d * SIX * 0.8, midi=mm - 12, vel=0.55))
            for hb in (0, 1):
                ch = c["chords"][b * 2 + hb]
                if major:
                    ch = MAJ_CHORD.get(ch, ch)
                r = ROOTS[ch]
                tri = sorted(60 + ((pc - 0) % 12) for pc in CHORD_PC[ch][:3])
                for q in (0, 4):                                       # stride: bass on the beat, chord off
                    pos = hb * 8 + q
                    pno.append(dict(t=T(bar, pos), dur=SIX * 1.6, midi=r - 12 + (7 if q == 4 and False else 0), vel=0.6))
                    for m in tri:
                        pno.append(dict(t=T(bar, pos + 2), dur=SIX * 1.2, midi=m - 12 + 12, vel=0.42))
                    pz.append(dict(t=T(bar, pos + 2), midi=tri[0], vel=0.5))
                    bs.append(dict(t=T(bar, pos + 2), dur=SIX * 1.4, midi=r - 12, vel=1.0))
                for q in range(0, 8, 4):
                    kk.append(T(bar, hb * 8 + q))
                cl.append(T(bar, hb * 8 + 4))
                for q in (2, 6):
                    hh.append(T(bar, hb * 8 + q))
    out = np.zeros((N, 2))
    out += pan(ins.render_fiddle(fid, N, seed=3), -0.05) * db(-6)
    pbus = np.zeros(N)
    for e in pno:
        y = vcsl.piano_note(e["midi"], e["dur"], e["vel"], rng=rng)
        i0 = int(e["t"] * SR)
        j = min(len(y), N - i0)
        pbus[i0:i0 + j] += y[:j]
    out += pan(pbus, 0.15) * db(-9)
    out += pan(ins.render_pizz(pz, N), -0.4) * db(-8)
    duck = sidechain_env(kk, N, 9.0, release=0.13)
    out += pan(ins.render_bass(bs, N), 0) * duck[:, None] * db(-4)
    for t in kk:
        place(out, ins.kick(1.0, rng), t, db(-3))
    for t in cl:
        place(out, vcsl.sample_hit("Idiophones/Struck Idiophones/Claps/Clap_rr*.wav", 1.0, rng), t, db(-12))
    for t in hh:
        place(out, ins.hat(0.8, rng), t, db(-10))
    out = butter(out, "high", 28)
    out *= db(-1.0) / (np.abs(out).max() + 1e-9)
    sf.write(os.path.join(out_dir, f"HOOK_{name}.wav"), out, SR, subtype="PCM_16")


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    out_dir = os.path.join(here, "..", "hook_lab")
    os.makedirs(out_dir, exist_ok=True)
    rows = []
    for k, c in CANDS.items():
        mn, mj = metrics(c), metrics(c, major=True)
        rows.append((score(mn, mj), k, mn, mj))
    rows.sort(reverse=True)
    L = ["# Hook lab: candidates and measurements", "",
         "Generated by `source/hooklab.py`. Previews (8 bars at 134 BPM: the phrase in A minor, then the same phrase "
         "in A major) are in `hook_lab/HOOK_<name>.wav`.", "",
         "| Rank | Candidate | Score | Range | Steps | Max leap | Leap recovery | Chord fit min/maj | Rhythm repeat | "
         "Contour repeat | Syncopation | Closest earlier hook (interval Jaccard / rhythm cos) |",
         "|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for i, (s, k, mn, mj) in enumerate(rows):
        worst = max(mn["orig"].items(), key=lambda kv: kv[1][0] + kv[1][1] / 2)
        L.append(f"| {i + 1} | `{k}` | {s:.2f} | {mn['range']} st | {mn['steps']:.0%} | {mn['leap']} st | "
                 f"{mn['recovery']:.0%} | {mn['harm']:.0%} / {mj['harm']:.0%} | {mn['rec_rhythm']:.0%} | "
                 f"{mn['rec_contour']:.0%} | {mn['sync']:.0%} | {worst[0]} {worst[1][0]:.2f} / {worst[1][1]:.2f} |")
    L += ["", "## Ideas", ""]
    for s, k, mn, mj in rows:
        L.append(f"- **{k}**: {CANDS[k]['idea']}  \n  `" + " | ".join(CANDS[k]["bars"]) + "`  chords "
                 + " ".join(CANDS[k]["chords"]))
    open(os.path.join(out_dir, "HOOK_LAB_TABLE.md"), "w").write("\n".join(L) + "\n")
    print("\n".join(L))
    if "--no-audio" not in sys.argv:
        for s, k, mn, mj in rows:
            preview(k, CANDS[k], out_dir)
            print("preview", k)


if __name__ == "__main__":
    main()
