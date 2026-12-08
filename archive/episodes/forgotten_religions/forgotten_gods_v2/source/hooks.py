"""
Hook lab: four completely different 6-bar (11.1 s) hook prototypes on the same drum bed,
rendered and scored. Run:  python3 hooks.py <outdir>
"""
import sys, os, json
import numpy as np
import soundfile as sf
import librosa
import dsp as D
from dsp import SR
import synths as Y
import engine as E
from engine import t_of, S16, BAR

F2, Ab2, Bb2, C3, Db3, Eb3, E3, F3 = 41, 44, 46, 48, 49, 51, 52, 53
Db2, C2, Eb2 = 37, 36, 39
F4, G4, Ab4, Bb4, C5, Db5, Eb5, E5, F5, G5, Ab5, Bb5, C6, Db6 = 65, 67, 68, 70, 72, 73, 75, 76, 77, 79, 80, 82, 84, 85
NB = 6
NAMES = ["kick", "clap", "hat", "perc", "bass", "lead", "lead2", "fx"]


def drum_bed(S, bars, var=0):
    k = Y.kick(1.0)
    for b in range(bars):
        for s in (0, 4, 8, 12):
            S.add("kick", k, t_of(b, s)); S.kicks.append(t_of(b, s))
        for s in (4, 12):
            S.add("clap", Y.clap(1.0), t_of(b, s) + 0.002, 1.0, S.rng.uniform(-0.1, 0.1))
        for s in range(16):
            if s % 4 == 2:
                v = 0.9
            elif s % 2 == 1:
                v = 0.32 + 0.12 * (s % 4 == 3)
            else:
                continue
            S.add("hat", Y.hat808(v, tone=1.0 + 0.02 * (s % 3)), t_of(b, s, True) + S.human(0.002), 1.0, 0.3)
        if b % 2 == 1:
            S.add("hat", Y.hat808(0.7, open_=True), t_of(b, 14, True), 1.0, -0.3)
        # hand drums: a 2-bar human pattern with ghost notes
        pat = [(3, 330, 0.55), (7, 260, 0.7), (10, 390, 0.4), (11, 330, 0.35), (15, 260, 0.5)] if b % 2 == 0 else \
              [(3, 330, 0.55), (6, 390, 0.35), (7, 260, 0.7), (13, 330, 0.45), (14, 390, 0.4), (15, 260, 0.6)]
        for s, f, v in pat:
            S.add("perc", Y.tok(v, f), t_of(b, s, True) + S.human(0.004), 1.0, -0.35 if f > 300 else 0.35)


def bass_line(S, bar, pattern, roots, fn="pd", **kw):
    for (s, l, iv, v) in pattern:
        r = roots[0] if s < 8 else roots[1]
        if fn == "pd":
            x = Y.pd_bass(r + iv, l * S16 * 0.9, v, **kw)
        S.add("bass", x, t_of(bar, s), 1.0, 0.0)


def lead_line(S, bar, notes, fn, trk="lead", tr=0, vel=1.0, pan=0.0, **kw):
    out = []
    for i, (s, l, m) in enumerate(notes):
        d = l * S16 * 0.92
        if fn == "ks":
            x = Y.ks_pluck(m + tr, max(d, 0.18) + 0.25, vel, seed=bar * 16 + s, **kw)
        elif fn == "sync":
            x = Y.sync_lead(m + tr, d, vel, **kw)
        elif fn == "bell":
            x = Y.ring_bell(m + tr, max(d * 2, 0.6), vel, **kw)
        S.add(trk, x, t_of(bar, s), 1.0, pan)
        out.append((bar * 16 + s, m + tr))
    return out


# ======================================================================== candidates
def cand_serpent(S):
    """C1: Karplus-Strong dark pluck lead (F-E-F flick) + phase-distortion bass, i-VI-V"""
    CALL = [(0, 1, C5), (1, 1, F5), (3, 2, F5), (5, 1, E5), (6, 2, F5), (8, 1, Ab5), (10, 1, G5), (11, 1, F5), (12, 3, E5)]
    ANS = [(0, 1, C5), (1, 1, F5), (3, 2, F5), (5, 1, E5), (6, 2, F5), (8, 1, Db5), (10, 1, C5), (11, 1, Bb4), (12, 4, C5)]
    BASS = [(2, 1, 0, 1.0), (3, 1, 0, 0.65), (6, 1, 12, 0.9), (7, 1, 0, 0.6), (10, 1, 0, 1.0), (11, 1, 10, 0.75),
            (13, 1, 7, 0.8), (14, 2, 12, 0.95)]
    notes, bnotes = [], []
    for b in range(NB):
        ph = CALL if b % 2 == 0 else ANS
        notes += lead_line(S, b, ph, "ks", tr=(12 if b == 4 else 0))
        roots = (F2, F2) if b % 2 == 0 else (Db2 + 12, C3)
        bass_line(S, b, BASS, roots)
        bnotes += [(b * 16 + s) for s, *_ in BASS]
    return notes, bnotes


def cand_acid(S):
    """C2: acid ladder line carries bass AND riff; a sync stab answers every 2nd bar"""
    A = [(0, 1, F2, 1, 0), (2, 1, F2, 0, 0), (3, 1, F3, 1, 1), (5, 1, F2, 0, 0), (6, 1, Ab2, 0, 0), (7, 1, F2, 1, 0),
         (9, 1, Eb3, 0, 1), (10, 1, F2, 1, 0), (12, 1, C3, 0, 0), (13, 1, F2, 0, 0), (14, 1, Db3, 1, 1), (15, 1, C3, 0, 0)]
    notes = []
    an = []
    for b in range(NB):
        for (s, l, m, a, sl) in A:
            an.append((t_of(b, s), l * S16 * 0.85, m + (0 if b % 4 < 2 else (-4 if b % 2 == 0 else -5)), bool(a), bool(sl)))
    y = Y.acid(an, NB * BAR, 1.0, cutoff=380, env_amt=2400 + 0, res=3.5)
    S.add("bass", y, 0.0, 1.0, 0.0)
    for b in range(1, NB, 2):
        notes += lead_line(S, b, [(12, 1, F5), (13, 1, Ab5), (14, 2, C6)], "sync", vel=1.0)
    return notes, [b * 16 + s for b in range(NB) for (s, *_) in A]


def cand_prophet(S):
    """C3: hard-sync lead calls on beats 1-2, the PD bass answers with a melodic run on beats 3-4"""
    CALL = [(0, 2, F5), (2, 1, Eb5), (3, 3, F5), (6, 2, C5)]
    CALL2 = [(0, 2, Ab5), (2, 1, G5), (3, 3, F5), (6, 2, E5)]
    RESP = [(8, 1, 12, 1.0), (9, 1, 15, 0.8), (10, 1, 12, 0.85), (11, 1, 19, 0.9), (12, 2, 17, 1.0), (14, 2, 15, 0.9)]
    RESP2 = [(8, 1, 12, 1.0), (9, 1, 15, 0.8), (10, 1, 12, 0.85), (11, 1, 10, 0.9), (12, 2, 11, 1.0), (14, 2, 12, 0.9)]
    UNDER = [(2, 1, 0, 0.9), (3, 1, 0, 0.6), (6, 1, 0, 0.9), (7, 1, 12, 0.6)]
    notes, bn = [], []
    for b in range(NB):
        notes += lead_line(S, b, CALL if b % 2 == 0 else CALL2, "sync")
        bass_line(S, b, UNDER + (RESP if b % 2 == 0 else RESP2), (F2, F2))
        bn += [b * 16 + s for s, *_ in UNDER + RESP]
    return notes, bn


def cand_bell(S):
    """C4: ring-mod bell motif (4 notes) over a 'Cola'-style syncopated PD bass"""
    MOT = [(0, 3, Ab5), (3, 3, G5), (6, 2, F5), (10, 6, C5)]
    MOT2 = [(0, 3, Ab5), (3, 3, G5), (6, 2, F5), (10, 3, Db6), (13, 3, C6)]
    BASS = [(0, 1, 0, 0.7), (3, 1, 0, 1.0), (6, 1, 0, 0.85), (9, 1, 12, 0.8), (10, 2, 0, 1.0), (14, 1, 3, 0.8), (15, 1, 5, 0.8)]
    notes, bn = [], []
    for b in range(NB):
        notes += lead_line(S, b, MOT if b % 2 == 0 else MOT2, "bell")
        bass_line(S, b, BASS, (F2, F2) if b % 4 < 2 else (Db2 + 12, Eb2 + 12))
        bn += [b * 16 + s for s, *_ in BASS]
    return notes, bn


CANDS = {"C1_serpent_pluck": cand_serpent, "C2_acid_oracle": cand_acid, "C3_sync_prophet": cand_prophet,
         "C4_bell_bounce": cand_bell}


def rough_mix(S):
    k = S.kicks
    ir = D.make_ir(1.2, predelay=0.01, damp_hi=7000, size=0.6, seed=5)
    parts = {
        "kick": E.chain(S.T["kick"], hp=25, eq=[(50, 1.5, 1.0), (300, -3, 1.0)]) * D.db(0),
        "clap": E.chain(S.T["clap"], hp=300) * D.db(-6),
        "hat": E.chain(S.T["hat"], hp=5000) * D.db(-8),
        "perc": E.chain(S.T["perc"], hp=120) * D.db(-8),
        "bass": E.pump(E.chain(S.T["bass"], hp=28, comp=(-18, 3.0, 0.003, 0.08)), k, -7) * D.db(-3),
        "lead": E.pump(E.chain(S.T["lead"], hp=200, comp=(-20, 2.5, 0.003, 0.1)), k, -3) * D.db(-2),
        "lead2": E.chain(S.T["lead2"], hp=200) * D.db(-6),
    }
    wet = D.convolve_st(D.hp(parts["lead"] * 0.25 + parts["clap"] * 0.2, 300), ir) * 0.4
    mix = sum(parts.values()) + wet
    y, gr = E.master(mix, -10.0)
    return y, gr, parts


def score(name, y, parts, notes, bnotes):
    m = y.mean(1)
    r = librosa.resample(m, orig_sr=SR, target_sr=22050)
    oenv = librosa.onset.onset_strength(y=r, sr=22050)
    pulse = librosa.beat.plp(onset_envelope=oenv, sr=22050)
    tempo = float(np.atleast_1d(librosa.feature.tempo(onset_envelope=oenv, sr=22050))[0])
    pulse_clarity = float(np.mean(pulse))
    # bass groove: syncopation = share of bass onsets NOT on a quarter (kick) position
    bpos = [p % 16 for p in bnotes]
    sync = float(np.mean([p % 4 != 0 for p in bpos])) if bpos else 0
    bdens = len(bnotes) / NB
    # melody: distinct pitches, repetition (same 16th-pattern recurring), interplay with bass
    pitches = [m_ for _, m_ in notes]
    distinct = len(set(p % 12 for p in pitches))
    lslots = set(p % 32 for p, _ in notes)
    bslots = set(p % 32 for p in bnotes)
    inter = len(lslots ^ bslots) / max(1, len(lslots | bslots))
    bars = {}
    for p, mm in notes:
        bars.setdefault(p // 16, []).append((p % 16, mm))
    sims = []
    ks = sorted(bars)
    for i in range(len(ks) - 2):
        a, b_ = set(bars[ks[i]]), set(bars[ks[i + 2]])
        sims.append(len(a & b_) / max(1, len(a | b_)))
    rep = float(np.mean(sims)) if sims else 0
    lo = D.lp(m, 120)
    punch = 20 * np.log10(np.abs(lo).max() / (np.sqrt(np.mean(lo ** 2)) + 1e-9))
    return dict(name=name, tempo=round(tempo, 1), pulse_clarity=round(pulse_clarity, 3), bass_syncopation=round(sync, 2),
                bass_notes_per_bar=round(bdens, 1), lead_notes_per_bar=round(len(notes) / NB, 1),
                lead_pitch_classes=distinct, lead_repetition=round(rep, 2), lead_bass_interplay=round(inter, 2),
                low_punch_db=round(float(punch), 1))


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    res = []
    for name, fn in CANDS.items():
        D.reseed(7)
        S = E.Song(NB * BAR + 1.0, NAMES)
        drum_bed(S, NB)
        notes, bn = fn(S)
        y, gr, parts = rough_mix(S)
        sf.write(os.path.join(out, name + ".wav"), y, SR, subtype="PCM_24")
        sc = score(name, y, parts, notes, bn)
        sc["limiter_gr"] = round(gr, 2)
        res.append(sc)
        print(json.dumps(sc))
    json.dump(res, open(os.path.join(out, "scores.json"), "w"), indent=1)
