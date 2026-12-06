"""
THE VAMPIRE EPIDEMIC -- 1732 : composition + arrangement.

134 BPM, D minor with the Hungarian / Balkan raised 4th (G#), 36 bars + ring-out (~65.3 s).

THE HOOK ("the Bite"), 8 notes in a 3+3+2 Balkan accent pattern:

    A4 . . D5 . . F5 . G#5 A5 . . G#5 F5 E5 .      (call, over Dm)
    D5 . . C#5 . . D5 . E5 . A4 ~~~~~~~~~~~~~      (answer, over A)

The rising D-minor arpeggio that slips onto the cursed G# and wobbles around A is the identity;
every section re-uses it (inverted and lowered in the dark verse, on organ in the build,
answered by shovels and bats in the variation, stacked with everything in the finale).

Rhythm engine: Balkan 'um-PA' (bass on the beat, string chops on the off-beat 8ths) on top of
an electronic kick that IS a heartbeat (lub on the 16th before, DUB on the beat).

Run:  python3 song.py  -> builds the tracks (cached by render.py)
"""
import numpy as np
import dsp as D
from dsp import SR
import samples as S
import instruments as I
import vamp_inst as VI

BPM = 134.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = BEAT * 4
NBARS = 36
SWING = 0.055                      # 16th swing (fraction of a 16th) -- a little lilt, still tight
END_T = NBARS * BAR                # final downbeat (the coffin slam)
TOTAL = END_T + 0.85               # ring-out
N = int((TOTAL + 0.6) * SR)

NOTE = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8,
        "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def nm(s):
    i = 2 if len(s) > 2 and s[1] in "#b" else 1
    return 12 * (int(s[i:]) + 1) + NOTE[s[:i]]


def t_of(bar, s16=0.0):
    k = int(np.floor(s16))
    sw = SWING * S16 if (k % 2 == 1) else 0.0
    return bar * BAR + s16 * S16 + sw


# --------------------------------------------------------------------------- tracks
NAMES = ["kick", "lub", "clap", "snare", "shovel", "hats", "ohat", "tamb", "darb", "frame", "toms",
         "bass", "sub", "lute", "harp", "dulc", "casc", "vln", "vln_lo", "chop", "psal", "organ", "org_lead",
         "bells", "creak", "bats", "wind", "riser", "impact"]


class Track:
    def __init__(self, name):
        self.name = name
        self.buf = np.zeros((N, 2))

    def add(self, t, y, vel=1.0, p=0.0):
        if y.ndim == 1:
            y = D.pan(y, p)
        elif p:
            y = y * np.array([np.sqrt(1 - p) if p > 0 else 1.0, np.sqrt(1 + p) if p < 0 else 1.0])
        i = int(round(t * SR))
        if i < 0:
            y = y[-i:]; i = 0
        m = min(len(y), N - i)
        if m > 0:
            self.buf[i:i + m] += y[:m] * vel


T = {}
EVENTS = []          # sync points for the animation
SECTIONS = []
KICKS = []           # (t, vel) -> sidechain


def tr(name):
    if name not in T:
        T[name] = Track(name)
    return T[name]


def ev(t, kind, desc, strength=0.5):
    EVENTS.append(dict(t=round(float(t), 3), kind=kind, desc=desc, strength=round(strength, 2)))


def hum(sd=0.003):
    return D.rng().normal(0, sd)


# --------------------------------------------------------------------------- harmony
CH = {"Dm": ["D", "F", "A"], "A": ["A", "C#", "E"], "A7": ["A", "C#", "E", "G"], "Bb": ["Bb", "D", "F"],
      "Gm": ["G", "Bb", "D"], "D": ["D", "F#", "A"], "Eb": ["Eb", "G", "Bb"], "C": ["C", "E", "G"]}
ROOT = {"Dm": nm("D2"), "A": nm("A1"), "A7": nm("A1"), "Bb": nm("Bb1"), "Gm": nm("G1"), "D": nm("D2"),
        "Eb": nm("Eb2"), "C": nm("C2")}

#            0     1    2     3    4     5    6     7     8    9     10   11    12   13
PROG = ["Dm", "A", "Dm", "A", "Dm", "A", "Dm", "Bb", "A", "Gm", "A", "Bb", "A", "Gm",
        #  14    15   16    17   18    19    20   21
        "Dm", "A", "Dm", "A", "Bb", "Gm", "A", "A",
        #  22    23   24    25   26    27   28
        "Gm", "D", "Gm", "D", "Eb", "D", "A",
        #  29    30   31    32   33    34   35
        "Dm", "A", "Dm", "A", "Bb", "A", "Dm"]
assert len(PROG) == NBARS
SPLIT = {34: [(0, "A"), (8, "Dm")]}       # mid-bar chord changes


def chord_at(bar, s=0):
    ch = PROG[bar]
    for s0, c in SPLIT.get(bar, []):
        if s >= s0:
            ch = c
    return ch


def chord_tones(ch, lo, hi):
    pcs = [NOTE[x] for x in CH[ch]]
    return [m for m in range(lo, hi + 1) if m % 12 in pcs]


def voicing(ch, center=nm("A4"), k=3):
    """closest k chord tones around a center (close position)"""
    c = chord_tones(ch, center - 9, center + 9)
    c = sorted(c, key=lambda m: abs(m - center))[:k]
    return sorted(c)


# --------------------------------------------------------------------------- melodies (16th pos, len, note)
def mel(lst):
    return [(p, d, nm(n)) for p, d, n in lst]


CALL = mel([(0, 3, "A4"), (3, 3, "D5"), (6, 2, "F5"), (8, 1, "G#5"), (9, 3, "A5"), (12, 1, "G#5"), (13, 1, "F5"),
            (14, 2, "E5")])
ANS = mel([(0, 3, "D5"), (3, 3, "C#5"), (6, 2, "D5"), (8, 2, "E5"), (10, 6, "A4")])
ANS_UP = mel([(0, 3, "D5"), (3, 3, "C#5"), (6, 2, "D5"), (8, 2, "E5"), (10, 3, "A5"), (13, 1, "G#5"), (14, 2, "E5")])
ANS_RES = mel([(0, 2, "F5"), (2, 1, "E5"), (3, 3, "D5"), (6, 2, "C#5"), (8, 8, "D5")])
CALL_BB = mel([(0, 3, "A4"), (3, 3, "D5"), (6, 2, "F5"), (8, 1, "G5"), (9, 3, "A5"), (12, 1, "G5"), (13, 1, "F5"),
               (14, 2, "D5")])
# dark verse: the hook inverted, falling
DARK_BB = mel([(0, 3, "A5"), (3, 3, "F5"), (6, 2, "D5"), (8, 1, "C#5"), (9, 3, "D5"), (12, 1, "C#5"), (13, 1, "Bb4"),
               (14, 2, "A4")])
DARK_A = mel([(0, 3, "Bb4"), (3, 3, "A4"), (6, 2, "G#4"), (8, 2, "A4"), (10, 6, "E4")])
DARK_GM = mel([(0, 3, "G5"), (3, 3, "D5"), (6, 2, "Bb4"), (8, 1, "A4"), (9, 3, "Bb4"), (12, 1, "A4"), (13, 1, "G4"),
               (14, 2, "F#4")])
DARK_A2 = mel([(0, 3, "E5"), (3, 3, "C#5"), (6, 2, "A4"), (8, 2, "G#4"), (10, 2, "A4"), (12, 4, "C#5")])
# build climb
CLIMB_BB = mel([(0, 1, "F5"), (1, 1, "D5"), (2, 1, "Bb4"), (3, 1, "F5"), (4, 1, "D5"), (5, 1, "Bb4"), (6, 2, "F5"),
                (8, 2, "G5"), (10, 2, "A5"), (12, 2, "Bb5"), (14, 2, "A5")])
CLIMB_GM = mel([(0, 1, "G5"), (1, 1, "D5"), (2, 1, "Bb4"), (3, 1, "G5"), (4, 1, "D5"), (5, 1, "Bb4"), (6, 2, "G5"),
                (8, 2, "A5"), (10, 2, "Bb5"), (12, 2, "C6"), (14, 2, "C#6")])
CLIMB_A = mel([(0, 3, "D6"), (3, 3, "C#6"), (6, 2, "A5"), (8, 1, "G5"), (9, 1, "F5"), (10, 1, "E5"), (11, 1, "F5"),
               (12, 2, "E5"), (14, 2, "C#5")])
# the variation: "the Gravediggers' Dance" -- 2 beats of tune, 2 beats answered by shovels + bats
VAR = {
    22: mel([(0, 2, "G5"), (2, 2, "Bb5"), (4, 1, "A5"), (5, 1, "G5"), (6, 2, "F#5")]),
    23: mel([(0, 2, "A5"), (2, 2, "F#5"), (4, 1, "G5"), (5, 1, "A5"), (6, 2, "D5")]),
    24: mel([(0, 2, "G5"), (2, 2, "Bb5"), (4, 1, "A5"), (5, 1, "G5"), (6, 2, "F#5")]),
    25: mel([(0, 2, "A5"), (2, 2, "C6"), (4, 1, "Bb5"), (5, 1, "A5"), (6, 2, "G5")]),
    26: mel([(0, 2, "G5"), (2, 2, "Bb5"), (4, 1, "C6"), (5, 1, "Bb5"), (6, 2, "G5"), (8, 2, "Eb6"), (10, 2, "D6"),
             (12, 4, "Bb5")]),
    27: mel([(0, 2, "A5"), (2, 2, "F#5"), (4, 2, "A5"), (6, 2, "C6"), (8, 4, "D6"), (12, 1, "C6"), (13, 1, "Bb5"),
             (14, 2, "A5")]),
}

LEAD_PLAN = {}       # bar -> phrase (for the hook-carrying sections)


# --------------------------------------------------------------------------- kits
KIT = {}


def kit():
    if KIT:
        return KIT
    P = "Idiophones/Struck Idiophones/"
    M = "Membranophones/Struck Membranophones/"
    KIT["hatc"] = S.kit(P + "Hi-Hat Cymbal/HiHat_HitC_v[23]_*.wav")
    KIT["hatcs"] = S.kit(P + "Hi-Hat Cymbal/HiHat_HitC_v1_*.wav")
    KIT["hato"] = S.kit(P + "Hi-Hat Cymbal/HiHat_HitO_*.wav")
    KIT["clap"] = S.kit(P + "Claps/Clap_rr*.wav")
    KIT["solo"] = S.kit(P + "Claps/SoloClap_*.wav")
    KIT["snare"] = S.kit(M + "Snare Drum, Modern 1/Snare2_HitSN_v[79]_*.wav")
    KIT["snr_lo"] = S.kit(M + "Snare Drum, Modern 1/Snare2_HitSN_v[35]_*.wav")
    KIT["tamb"] = S.kit(P + "Tambourine 1/Tamb1_Hit_*.wav")
    KIT["doum"] = S.kit(M + "Darbuka/Darbuka_1_hit_*.wav")
    KIT["tek"] = S.kit(M + "Darbuka/Darbuka_[23]_hit_*.wav")
    KIT["ka"] = S.kit(M + "Darbuka/Darbuka_[45]_hit_*.wav")
    KIT["frame"] = S.kit(M + "Frame Drum/HDrumL_Hit_v3_*.wav")
    KIT["tom"] = S.kit(M + "Tom 1/Mallet/TomH_HitM_v[34]_*.wav")
    KIT["timp"] = S.kit(M + "Timpani 1/Hit/Timpani1_Hit_v[34]_*.wav")
    for k in KIT:                       # equalise round-robins: velocity comes from the score, not the file
        KIT[k] = [x / (np.abs(x).max() + 1e-9) * 0.9 for x in KIT[k]]
    return KIT


def smp(name, maxlen=None):
    k = kit()[name]
    x = k[D.rng().integers(len(k))]
    if maxlen:
        x = x[:int(maxlen * SR)].copy()
        R = min(len(x), int(0.03 * SR))
        x[-R:] *= np.linspace(1, 0, R)[:, None] if x.ndim == 2 else np.linspace(1, 0, R)
    return x


# --------------------------------------------------------------------------- drum helpers
def heartbeat(bar, s, vel=1.0, lub=True):
    t = t_of(bar, s) + hum(0.0015)
    tr("kick").add(t, VI.e_kick(vel), 1.0)
    KICKS.append((t, vel))
    if lub:
        tl = t - S16 * 0.95
        tr("lub").add(tl, VI.heart(vel * 0.7, "lub"), 1.0)


def kick_pattern(bar, kind, vel=1.0, upto=16):
    if kind == "heart2":          # DUB on 1 and 3 (with lubs), Balkan push on the 'a' of 2
        for s, v, lb in ((0, 1.0, True), (6, 0.72, False), (8, 0.95, True)):
            if s < upto:
                heartbeat(bar, s, vel * v, lb)
    elif kind == "four":          # four-on-the-floor heartbeats; lub only before 1 and 3
        for s in (0, 4, 8, 12):
            if s < upto:
                heartbeat(bar, s, vel * (1.0 if s in (0, 8) else 0.9), lub=s in (0, 8))
    elif kind == "four_push":     # + the Balkan push
        for s in (0, 4, 8, 12):
            if s < upto:
                heartbeat(bar, s, vel * (1.0 if s in (0, 8) else 0.9), lub=s in (0, 8))
        if 14 < upto:
            heartbeat(bar, 14.0, vel * 0.55, lub=False)


def backbeat(bar, vel=1.0, snare=0.0, shovel_on=(), upto=16):
    for s in (4, 12):
        if s >= upto:
            continue
        t = t_of(bar, s) + hum(0.002)
        tr("clap").add(t, smp("clap"), vel * D.rng().uniform(0.9, 1.0), D.rng().uniform(-0.1, 0.1))
        tr("clap").add(t + 0.004, smp("solo"), vel * 0.5, D.rng().uniform(-0.3, 0.3))
        if snare:
            tr("snare").add(t, smp("snare", 0.5), vel * snare)
    for s in shovel_on:
        if s < upto:
            dig(bar, s, vel * 0.9)


def dig(bar, s, vel=1.0, pitch=None, p=None):
    t = t_of(bar, s) + hum(0.002)
    pitch = pitch if pitch is not None else D.rng().choice([-7, -5, -9])
    tr("shovel").add(t, VI.shovel(1.0, pitch), vel, p if p is not None else D.rng().uniform(-0.35, 0.35))
    ev(t, "shovel", "shovel strike", 0.5 * vel)


def hats(bar, mode, vel=1.0, upto=16):
    for s in range(16):
        if s >= upto:
            break
        t = t_of(bar, s) + hum(0.002)
        if mode == "off8":
            if s % 4 == 2:
                tr("hats").add(t, smp("hatc", 0.25), vel * 0.85, 0.25)
        elif mode == "16":
            acc = 1.0 if s % 4 == 2 else (0.55 if s % 2 == 0 else 0.38)
            tr("hats").add(t, smp("hatc" if s % 2 == 0 else "hatcs", 0.2), vel * acc, 0.25)
        elif mode == "16open":
            if s % 4 == 2:
                tr("ohat").add(t, smp("hato", 0.4), vel * 0.8, -0.2)
            else:
                acc = 0.55 if s % 2 == 0 else 0.38
                tr("hats").add(t, smp("hatc" if s % 2 == 0 else "hatcs", 0.2), vel * acc, 0.25)


def tamb(bar, vel=1.0, upto=16):
    for s in range(0, 16, 2):
        if s < upto:
            a = 1.0 if s in (4, 12) else 0.5
            tr("tamb").add(t_of(bar, s) + hum(0.003), smp("tamb", 0.35), vel * a, -0.35)


def darbuka(bar, pattern="saidi", vel=1.0, upto=16):
    # D = doum (low), T = tek, k = ka (light)
    pats = {
        "maqsum": "D..T.TD.D..T.Tkk",
        "saidi": "D..TD..DD..T.Tk.",
        "roll": "TkTkTkTkTkTkTTTT",
        "332": "D..T..D.T.kTk.Tk",
    }
    for s, c in enumerate(pats[pattern]):
        if s >= upto or c == ".":
            continue
        t = t_of(bar, s) + hum(0.003)
        if c == "D":
            tr("darb").add(t, smp("doum", 0.6), vel, -0.15)
        elif c == "T":
            tr("darb").add(t, smp("tek", 0.35), vel * 0.85, 0.2)
        else:
            tr("darb").add(t, smp("ka", 0.3), vel * 0.5, 0.35)


def frame(bar, s, vel=1.0):
    tr("frame").add(t_of(bar, s), smp("frame", 0.9), vel)


def toms332(bar, vel=1.0, timp=False, s_list=(0, 3, 6)):
    for i, s in enumerate(s_list):
        t = t_of(bar, s)
        tr("toms").add(t, smp("tom", 0.6), vel * (1.0 - 0.08 * i), [-0.3, 0.0, 0.3][i % 3])
        if timp:
            tr("toms").add(t, smp("timp", 1.2), vel * 0.8)


def tom_fill(bar, s0=8, vel=1.0):
    for k, s in enumerate(range(s0, 16)):
        sh = [1.0, 0.94, 0.89, 0.84, 0.79, 0.75, 0.71, 0.67][k % 8]
        y = smp("tom", 0.5)
        y = np.stack([D.resample_play(y[:, c], sh) for c in range(2)], 1) if y.ndim == 2 else D.resample_play(y, sh)
        tr("toms").add(t_of(bar, s), y, vel * (0.6 + 0.4 * k / 8), -0.5 + k / 8)


# --------------------------------------------------------------------------- bass
def bass_bar(bar, kind="bounce", vel=1.0, upto=16, growl=0.0, sub=True):
    ch = PROG[bar]
    r = ROOT[ch]
    if r < nm("C2") - 2:
        r += 12
    pats = {
        "hit": [(0, 3, 0)],
        "332": [(0, 3, 0), (3, 3, 12), (6, 2, 0)],
        "bounce": [(0, 2, 0), (3, 1, 12), (6, 2, 0), (8, 1, 0), (10, 1, 12), (12, 2, 0), (14, 1, 7)],
        "gallop": [(0, 2, 0), (2, 1, 12), (3, 2, 0), (5, 1, 12), (6, 1, 0), (8, 2, 0), (10, 1, 12), (11, 2, 0),
                   (13, 1, 12), (14, 1, 7), (15, 1, 12)],
        "drive": [(0, 2, 0), (2, 1, 12), (3, 1, 0), (4, 2, 0), (6, 1, 12), (7, 1, 0), (8, 2, 0), (10, 1, 12),
                  (11, 1, 0), (12, 2, 0), (14, 1, 12), (15, 1, 10 if ch in ("A", "A7") else 12)],
    }
    for s, l, iv in pats[kind]:
        if s >= upto:
            continue
        if bar in SPLIT:
            r = ROOT[chord_at(bar, s)]
            r = r + 12 if r < nm("C2") - 2 else r
        m = r + iv
        dur = l * S16 * 0.86
        acc = 1.0 if s in (0, 6, 8) else 0.82
        t = t_of(bar, s) + hum(0.0015)
        tr("bass").add(t, VI.bass(m, dur, vel * acc, bright=0.9 + 0.3 * (iv == 12), growl=growl), 1.0)
        if sub and iv == 0 and s in (0, 6, 8, 3):
            tr("sub").add(t, VI.sub_bass(r - 12 if r - 12 >= nm("D1") - 2 else r, dur, vel * acc), 1.0)


# --------------------------------------------------------------------------- melodic voices
def phrase_notes(bar, ph, transpose=0, legato=0.92, vel=1.0):
    out = []
    for p, d, m in ph:
        out.append((t_of(bar, p), d * S16 * legato, m + transpose, vel * (1.0 if p in (0, 3, 6, 9) else 0.85)))
    return out


def play_pluck(track, notes, inst="lute", vel=1.0, pan=0.0, ring=1.6):
    for t, d, m, v in notes:
        tt = t + hum(0.003)
        if inst == "lute":
            y = VI.lute(m, max(d, 0.12) * ring, v)
        elif inst == "harp":
            y = VI.harp(m, max(d, 0.2) * ring, v)
        elif inst == "dulc":
            y = VI.dulcimer(m, v, bright=1.0, length=min(1.6, 0.5 + d * 3), damp=max(0.35, d * 2.5))
        elif inst == "psal":
            y = I.psaltery(m, max(d, 0.1), v, art="spic")
        tr(track).add(tt, y, vel, pan)


def play_bowed(track, notes, vel=1.0, players=4, seed=0, vib=16, accent=0.45, width=0.7):
    """bowed phrase: rendered as one continuous performance from the first note"""
    if not notes:
        return
    t0 = notes[0][0] - 0.02
    rel = [(t - t0, d, m, v) for (t, d, m, v) in notes]
    total = max(t + d for t, d, m, v in rel) + 0.25
    y = VI.violins(rel, total, players=players, vel=1.0, seed=seed, vib=vib, accent=accent, width=width)
    tr(track).add(t0, y, vel)


def play_organ_lead(notes, vel=1.0, octave_double=True):
    for t, d, m, v in notes:
        ms = [m, m - 12] if octave_double else [m]
        tr("org_lead").add(t, VI.organ(ms, d * 0.95, v, release=0.18, skip=0.07), vel)


def organ_chord(bar, s0, s_len, vel=1.0, center=nm("D4"), pedal=True, attack=0.02, ch=None):
    ch = ch or PROG[bar]
    vo = voicing(ch, center, 4)
    r = ROOT[ch] + 12 if ROOT[ch] < nm("C2") else ROOT[ch]
    tr("organ").add(t_of(bar, s0), VI.organ(vo, s_len * S16, vel, pedal=r if pedal else None, release=0.5,
                                            attack=attack, skip=0.03), 1.0)


def chops(bar, inst, vel=1.0, upto=16, center=nm("A4"), pos=(2, 6, 10, 14)):
    """Balkan off-beat 'PA' chords"""
    for s in pos:
        if s >= upto:
            continue
        vo = voicing(chord_at(bar, s), center, 3)
        t = t_of(bar, s)
        a = 1.0 if s in (6, 14) else 0.85
        for k, m in enumerate(vo):
            tt = t + hum(0.004) + k * 0.004
            if inst == "lute":
                tr("lute").add(tt, VI.lute(m, 0.14, vel * a * 0.75), 1.0, -0.3 + 0.3 * k)
            elif inst == "harp":
                tr("harp").add(tt, VI.harp(m, 0.18, vel * a * 0.7), 1.0, 0.25)
            elif inst == "psal":
                tr("psal").add(tt, I.psaltery(m + 12 if m < nm("A#3") else m, 0.12, vel * a * 0.8, art="spic"), 1.0,
                               -0.4 + 0.4 * k)


def violin_chops(bars, vel=1.0, center=nm("A4"), seed=0, pos=(2, 6, 10, 14)):
    """string section chops on the off-beats, two voices (3rd + 5th of the chord), bowed model"""
    for voice in range(2):
        notes = []
        for bar in bars:
            for s in pos:
                vo = voicing(chord_at(bar, s), center, 3)
                m = vo[1 + voice] if len(vo) > 2 else vo[-1]
                notes.append((t_of(bar, s), S16 * 0.9, m, 1.0 if s in (6, 14) else 0.85))
        play_bowed("chop", notes, vel, players=3, seed=seed * 5 + voice, vib=0, accent=1.0,
                   width=0.8 if voice else 0.5)


def cascade(bar, vel=1.0, octave=0, upto=16, density="332"):
    """dulcimer 16th cascade on the chord, grouped 3+3+3+3+2+2 (aksak inside 4/4)"""
    groups = [0, 3, 6, 9, 12, 14]
    for gi, g in enumerate(groups):
        tones = chord_tones(chord_at(bar, g), nm("D5") + octave, nm("D6") + octave + 2)
        tones = sorted(tones)[-3:][::-1]           # top, mid, low
        L = 3 if g < 12 else 2
        for k in range(L):
            s = g + k
            if s >= upto:
                continue
            m = tones[k] if L == 3 else tones[[0, 1][k]] if gi == 4 else tones[[1, 0][k]]
            v = vel * (1.0 if k == 0 else 0.6) * D.rng().uniform(0.9, 1.0)
            tr("casc").add(t_of(bar, s) + hum(0.003), VI.dulcimer(m, v, 0.9, length=0.9, damp=0.5),
                           1.0, 0.35 if k % 2 else -0.2)


# --------------------------------------------------------------------------- sound design voices
def bell(bar, s=0, vel=1.0, label="D4", shift=-12, hum_midi=nm("D2")):
    t = t_of(bar, s)
    tr("bells").add(t, VI.church_bell(label, shift, vel, length=5.0, hum_midi=hum_midi), 1.0)
    ev(t, "bell", "distant church bell (D)", 0.6 * vel)


def creak_to(bar, s_end, dur_16, m_from, m_to, vel=1.0, p=0.0):
    t1 = t_of(bar, s_end)
    t0 = t1 - dur_16 * S16
    tr("creak").add(t0, VI.creak(t1 - t0, m_from, m_to, vel), 1.0, p)
    ev(t0, "creak", f"coffin lid creaks open (glides to the downbeat)", 0.6 * vel)


def bats(bar, s0, n16, vel=1.0, p0=-0.8, p1=0.8):
    rate = 1.0 / (S16 / 3 * 2) * 1.0     # 32nd-note triplets
    t = t_of(bar, s0)
    tr("bats").add(t, VI.bat_flutter(n16 * S16, rate, vel, p0, p1), 1.0)
    ev(t, "bats", f"bat wings flutter {'L->R' if p1 > p0 else 'R->L'} ({n16} 16ths)", 0.5 * vel)


def wind_swell(bar, s0, n16, midis, vel=1.0, swell="arch"):
    t = t_of(bar, s0)
    tr("wind").add(t, VI.wind(n16 * S16, midis, vel, swell), 1.0)
    ev(t, "wind", "night wind swell", 0.3 * vel)


def rise(bar_end, n16, vel=1.0, m_end=nm("D5")):
    t1 = t_of(bar_end, 0)
    d = n16 * S16
    tr("riser").add(t1 - d, VI.riser(d, vel, m_end), 1.0)
    ev(t1 - d, "riser", f"supernatural riser ({d:.2f} s) into the next downbeat", 0.6 * vel)


def hit(bar, s=0, vel=1.0, gong=True, slam=True):
    t = t_of(bar, s)
    tr("impact").add(t, VI.impact(vel, gong), 1.0)
    if slam:
        tr("impact").add(t, VI.lid_slam(vel * 0.8), 1.0)
    ev(t, "impact", "dramatic impact" + (" + coffin-lid slam" if slam else ""), 1.0 * vel)


def section(bar, name, desc):
    SECTIONS.append(dict(bar=bar, t=round(t_of(bar), 3), name=name, desc=desc))


# =========================================================================== ARRANGEMENT
def arrange():
    D.reseed(1732)
    kit()

    # ---------------------------------------------------------------- 0: HOOK (0.00 - 1.79)
    section(0, "hook", "Immediate hook: coffin-lid slam + heartbeat kick + the Bite motif on lute and dulcimer")
    hit(0, 0, 0.85, gong=False)
    heartbeat(0, 0, 1.0)
    for s in (4, 8, 12):
        heartbeat(0, s, 0.85, lub=(s == 8))
    toms332(0, 0.9, timp=True)
    bass_bar(0, "332", 1.0)
    play_pluck("lute", phrase_notes(0, CALL, 0), "lute", 1.0, -0.15)
    play_pluck("dulc", phrase_notes(0, CALL, 0), "dulc", 0.8, 0.15)
    wind_swell(0, 0, 16, [nm("D5"), nm("A5")], 0.5, "down")
    ev(t_of(0, 0), "motif", "THE BITE (hook call) A-D-F-G#-A", 1.0)

    # ---------------------------------------------------------------- 1-6: GROOVE A (1.79 - 12.54), narration space
    section(1, "groove", "Infectious groove: heartbeat kick, claps, bouncing bass, off-beat lute chops; "
                         "melody sparse to leave room for the narration")
    for b in range(1, 7):
        kick_pattern(b, "heart2", 1.0)
        backbeat(b, 0.85, shovel_on=((14,) if b in (4, 6) else ()))
        bass_bar(b, "bounce", 0.95)
        chops(b, "lute", 0.8)
        if b >= 2:
            hats(b, "off8", 0.8)
        if b >= 5:
            chops(b, "harp", 0.6, center=nm("D4"))
        if b >= 3:
            tamb(b, 0.45)
    # melody: answer (b1) ... dulcimer call (b4) answer (b5)
    play_pluck("lute", phrase_notes(1, ANS, 0, vel=0.85), "lute", 0.85, -0.15)
    play_pluck("dulc", phrase_notes(1, ANS, 0, vel=0.7), "dulc", 0.55, 0.15)
    ev(t_of(1), "motif", "hook answer D-C#-D-E-A", 0.6)
    # bar 2-3: only a low harp echo of the hook's tail (keeps it alive under the voice)
    play_pluck("harp", phrase_notes(2, [(9, 3, nm("A3")), (12, 1, nm("G#3")), (13, 1, nm("F3")), (14, 2, nm("E3"))]),
               "harp", 0.7, 0.3)
    bats(3, 12, 4, 0.7, -0.8, 0.8)
    creak_to(4, 0, 6, nm("A2"), nm("D3"), 0.55, -0.4)
    play_pluck("dulc", phrase_notes(4, CALL, 0, vel=0.8), "dulc", 0.75, 0.1)
    ev(t_of(4), "motif", "hook call returns on the dulcimer", 0.7)
    play_pluck("dulc", phrase_notes(5, ANS_UP, 0, vel=0.8), "dulc", 0.7, 0.1)
    bell(6, 0, 0.55)
    creak_to(7, 0, 10, nm("E2"), nm("A2"), 0.6, 0.4)
    bats(6, 8, 8, 0.6, 0.8, -0.8)
    rise(7, 12, 0.55, nm("A4"))

    # ---------------------------------------------------------------- 7-13: DARK VERSE (12.54 - 25.07)
    section(7, "dark_verse", "Darker variation: the hook inverted and lowered on rhythmic violins; "
                             "darbuka + frame drum + shovel strikes join the percussion")
    hit(7, 0, 0.55, gong=False, slam=False)
    for b in range(7, 14):
        up = 8 if b == 13 else 16
        kick_pattern(b, "heart2", 1.0, upto=up)
        backbeat(b, 0.9, snare=0.25, shovel_on=((12,) if b % 2 == 0 else (14,)), upto=up)
        bass_bar(b, "bounce", 1.0, upto=up)
        hats(b, "16", 0.75, upto=12 if b == 13 else 16)
        darbuka(b, "saidi" if b % 2 else "maqsum", 0.8, upto=up)
        if b in (7, 9, 11):
            frame(b, 0, 0.8)
        chops(b, "psal", 0.7, upto=up)
    violin_chops(range(7, 13), 0.8, center=nm("A4"), seed=1)
    violin_chops([13], 0.8, center=nm("A4"), seed=2, pos=(2, 6))
    dark = {7: DARK_BB, 8: DARK_A, 9: DARK_GM, 10: DARK_A2, 11: DARK_BB, 12: DARK_A}
    lo = []
    for b, ph in dark.items():
        lo += phrase_notes(b, ph, -12, legato=0.95)
    play_bowed("vln_lo", lo, 1.0, players=4, seed=3, vib=14, accent=0.6)
    for b, ph in dark.items():
        play_pluck("lute", phrase_notes(b, ph, -12, vel=0.75), "lute", 0.65, -0.2)
    ev(t_of(7), "motif", "dark verse: hook inverted on low violins", 0.8)
    # top shimmer: dulcimer tremolo on the chord's 5th, bars 11-12
    tr("dulc").add(t_of(11), VI.dulcimer_roll(nm("F5"), BAR * 0.95, 0.45, s16=S16), 1.0)
    tr("dulc").add(t_of(12), VI.dulcimer_roll(nm("E5"), BAR * 0.95, 0.5, s16=S16), 1.0)
    bats(10, 12, 4, 0.75, 0.8, -0.8)
    tom_fill(12, 12, 0.7)
    # bar 13: stop-time on beat 3 -> creak + riser + bats into the build
    toms332(13, 1.0, timp=True, s_list=(8, 11, 14))
    for s in range(8, 16):                      # the heart races into the build
        heartbeat(13, s, 0.45 + 0.07 * (s - 8), lub=False)
    rise(14, 8, 0.8, nm("D5"))
    creak_to(14, 0, 8, nm("A2"), nm("D3"), 0.75, 0.0)
    bats(13, 8, 8, 0.6, -0.8, 0.8)
    play_pluck("lute", phrase_notes(13, [(0, 3, nm("G4")), (3, 3, nm("Bb4")), (6, 2, nm("D5"))]), "lute", 0.8)

    # ---------------------------------------------------------------- 14-21: BUILD (25.07 - 39.40)
    section(14, "build", "Gothic organ enters with the hook; dramatic strings; galloping bass; "
                         "four-on-the-floor heartbeat")
    hit(14, 0, 1.0)
    bell(14, 0, 0.7)
    for b in range(14, 21):
        kick_pattern(b, "four" if b < 18 else "four_push", 1.0)
        backbeat(b, 1.0, snare=0.4, shovel_on=((14,) if b % 2 else ()))
        bass_bar(b, "gallop", 1.0, growl=0.6 if b < 18 else 1.0)
        hats(b, "16open", 0.85)
        darbuka(b, "332", 0.7)
        tamb(b, 0.7)
        organ_chord(b, 0, 16, 0.55, center=nm("D4"))
        chops(b, "psal", 0.6)
    violin_chops(range(14, 21), 0.75, center=nm("D5"), seed=4)
    plan = {14: CALL, 15: ANS, 16: CALL, 17: ANS_UP, 18: CLIMB_BB, 19: CLIMB_GM, 20: CLIMB_A}
    hi = []
    for b, ph in plan.items():
        hi += phrase_notes(b, ph, 0, legato=0.96)
        play_organ_lead(phrase_notes(b, ph, 0, legato=0.9), 0.7)
        play_pluck("dulc", phrase_notes(b, ph, 0, vel=0.8), "dulc", 0.55, 0.2)
    play_bowed("vln", hi, 1.0, players=5, seed=5, vib=18, accent=0.55)
    # long dramatic low strings: half-note line under the hook
    longl = []
    line = {14: ["D4", "F4"], 15: ["E4", "C#4"], 16: ["D4", "A3"], 17: ["C#4", "E4"], 18: ["D4", "F4"],
            19: ["D4", "Bb3"], 20: ["C#4", "E4"]}
    for b, ns in line.items():
        longl.append((t_of(b, 0), BEAT * 1.95, nm(ns[0]), 0.9))
        longl.append((t_of(b, 8), BEAT * 1.95, nm(ns[1]), 0.85))
    play_bowed("vln_lo", longl, 0.9, players=4, seed=6, vib=20, accent=0.35)
    ev(t_of(14), "motif", "BUILD: hook on gothic organ + strings", 0.9)
    ev(t_of(18), "accent", "strings and organ climb (3+3+2 arpeggios)", 0.7)
    cascade(16, 0.5, 0); cascade(17, 0.5, 0)
    bats(15, 12, 4, 0.7, -0.8, 0.8)
    bell(18, 0, 0.6)
    tom_fill(19, 12, 0.8)
    hit(20, 0, 0.7, gong=False, slam=False)
    # 21: transition bar: stop-time hits on the 3+3+2, organ holds A, bats + creak + riser
    section(21, "turn", "Stop-time turn: organ holds the dominant, bats circle, a coffin creaks open")
    for s in (0, 3, 6):
        heartbeat(21, s, 1.0, lub=(s == 0))
        tr("toms").add(t_of(21, s), smp("timp", 1.2), 0.9)
    backbeat(21, 0.9, upto=8)
    bass_bar(21, "332", 1.0, growl=1.0)
    organ_chord(21, 0, 14, 0.7, center=nm("E4"), ch="A7")
    play_bowed("vln", phrase_notes(21, [(0, 3, nm("E6")), (3, 3, nm("C#6")), (6, 10, nm("A5"))], 0), 0.9,
               players=5, seed=7, vib=22)
    bats(21, 6, 10, 0.85, 0.8, -0.8)
    creak_to(22, 0, 10, nm("D2"), nm("G2"), 0.8, -0.3)
    rise(22, 10, 0.9, nm("G5"))
    for s in (12, 13, 14, 15):
        heartbeat(21, s, 0.5 + 0.12 * (s - 12), lub=False)

    # ---------------------------------------------------------------- 22-28: VARIATION (39.40 - 51.97)
    section(22, "variation", "The Gravediggers' Dance: a new 2-beat tune answered by shovel strikes and bat wings, "
                             "dulcimer cascades in 3+3+3+3+2+2, harmony slips to G minor / D major / E-flat")
    hit(22, 0, 0.9, gong=True, slam=True)
    for b in range(22, 28):
        kick_pattern(b, "four_push", 1.0)
        backbeat(b, 1.0, snare=0.3)
        bass_bar(b, "bounce" if b % 2 == 0 else "gallop", 1.0, growl=0.4)
        hats(b, "16", 0.8)
        cascade(b, 0.55, 0)
        tamb(b, 0.6)
        chops(b, "lute", 0.7, pos=(2, 6))
    vt = []
    for b, ph in VAR.items():
        vt += phrase_notes(b, ph, 0, legato=0.9)
        play_pluck("dulc", phrase_notes(b, ph, 12, vel=0.75), "dulc", 0.45, 0.25)
        play_pluck("lute", phrase_notes(b, ph, 0, vel=0.9), "lute", 0.8, -0.25)
    play_bowed("vln", vt, 1.0, players=5, seed=8, vib=14, accent=0.8)
    # the answers: shovels on the 3+3+2 of the back half, bats on the last beat, organ stabs
    for b in (22, 23, 24, 25):
        for s in (8, 11, 14):
            dig(b, s, 1.0, pitch=[-5, -7, -9][(s - 8) // 3], p=[-0.4, 0.0, 0.4][(s - 8) // 3])
        bats(b, 12, 4, 0.55, 0.8 if b % 2 else -0.8, -0.8 if b % 2 else 0.8)
        for s in (8, 11, 14):
            organ_chord(b, s, 1.6, 0.55, center=nm("D4"), pedal=(s == 8), attack=0.0)
    ev(t_of(22), "motif", "VARIATION: tune / shovel answer / bat answer (call & response)", 1.0)
    # bars 26-27: the tune takes the whole bar; organ holds; strings lift
    for b in (26, 27):
        organ_chord(b, 0, 16, 0.6, center=nm("D4"))
        frame(b, 0, 0.9)
    bell(26, 0, 0.6, label="D#4" if False else "D4", shift=-11, hum_midi=nm("Eb2"))
    bats(27, 14, 2, 0.6)
    # 28: dominant stop-time, then the creak opens the finale
    section(28, "turn", "Dominant turn: 3+3+2 hits, heartbeat speeds up, coffin creak + riser into the finale")
    for s in (0, 3, 6):
        heartbeat(28, s, 1.0, lub=(s == 0))
        tr("toms").add(t_of(28, s), smp("timp", 1.2), 1.0)
        dig(28, s, 0.9)
    bass_bar(28, "332", 1.0, growl=1.0)
    organ_chord(28, 0, 16, 0.7, center=nm("E4"), ch="A7")
    play_bowed("vln", phrase_notes(28, [(0, 3, nm("A5")), (3, 3, nm("C#6")), (6, 2, nm("E6")), (8, 1, nm("G6")),
                                        (9, 7, nm("F6"))], 0), 0.85, players=5, seed=9, vib=24)
    for s in range(8, 16):
        heartbeat(28, s, 0.45 + 0.07 * (s - 8), lub=False)
    tom_fill(28, 8, 0.9)
    creak_to(29, 0, 8, nm("A2"), nm("D3"), 0.85, 0.3)
    rise(29, 16, 1.0, nm("D5"))
    wind_swell(28, 0, 16, [nm("A5"), nm("E6")], 0.6, "up")

    # ---------------------------------------------------------------- 29-35: FINALE (51.97 - 64.48)
    section(29, "finale", "Most powerful version of the hook: organ + violins in octaves + dulcimer + lute, "
                          "cascades on top, church bells toll, full drums")
    hit(29, 0, 1.0)
    for b in range(29, 35):
        kick_pattern(b, "four_push", 1.05)
        backbeat(b, 1.05, snare=0.5, shovel_on=((14,) if b % 2 else (12,)))
        bass_bar(b, "drive", 1.0, growl=1.0)
        hats(b, "16open", 0.9)
        darbuka(b, "332", 0.75)
        tamb(b, 0.8)
        if b in SPLIT:
            for (s0, c), nxt in zip(SPLIT[b], SPLIT[b][1:] + [(16, None)]):
                organ_chord(b, s0, nxt[0] - s0, 0.6, center=nm("D4"), ch=c)
        else:
            organ_chord(b, 0, 16, 0.6, center=nm("D4"))
        cascade(b, 0.5, 12)
        chops(b, "psal", 0.65)
        if b % 2 == 1:
            frame(b, 0, 0.8)
    violin_chops(range(29, 35), 0.8, center=nm("D5"), seed=10)
    fin = {29: CALL, 30: ANS_UP, 31: CALL, 32: ANS, 33: CALL_BB, 34: ANS_RES}
    hi = []; lo2 = []
    for b, ph in fin.items():
        hi += phrase_notes(b, ph, 12, legato=0.95)
        lo2 += phrase_notes(b, ph, 0, legato=0.95)
        play_organ_lead(phrase_notes(b, ph, 0, legato=0.9), 0.75)
        play_pluck("dulc", phrase_notes(b, ph, 0, vel=0.95), "dulc", 0.7, 0.2)
        play_pluck("lute", phrase_notes(b, ph, 0, vel=0.95), "lute", 0.8, -0.2)
    play_bowed("vln", hi, 0.85, players=5, seed=11, vib=18, accent=0.6)
    play_bowed("vln_lo", lo2, 0.9, players=4, seed=12, vib=16, accent=0.6)
    for b in (29, 31, 33):
        bell(b, 0, 0.75)
    bats(30, 12, 4, 0.7, 0.8, -0.8)
    bats(32, 12, 4, 0.7, -0.8, 0.8)
    tom_fill(34, 10, 0.9)
    ev(t_of(29), "motif", "FINALE: hook in full", 1.0)
    ev(t_of(34, 8), "accent", "hook resolves to D", 0.8)

    # 35: the last bar strips back to the opening: heartbeat + the call alone (replay bait)
    section(35, "last_call", "Everything drops away: heartbeat + the hook call alone, exactly like the opening")
    for s in (0, 4, 8, 12):
        heartbeat(35, s, 0.95, lub=True)
    bass_bar(35, "332", 0.9)
    play_pluck("lute", phrase_notes(35, CALL, 0), "lute", 1.0, -0.15)
    play_pluck("dulc", phrase_notes(35, CALL, 0), "dulc", 0.8, 0.15)
    wind_swell(35, 0, 16, [nm("D5"), nm("A5")], 0.45, "up")
    ev(t_of(35), "motif", "last call (mirror of the opening)", 0.9)
    bats(35, 12, 4, 0.6, -0.8, 0.8)

    # 36: the lid slams shut
    section(36, "end", "Final coffin-lid slam on D: organ, bell, impact; rings out")
    hit(36, 0, 1.0)
    heartbeat(36, 0, 1.0, lub=True)
    organ_chord(36, 0, 6, 0.8, center=nm("D4"), ch="Dm")
    tr("bass").add(t_of(36), VI.bass(nm("D2"), 0.5, 1.0, growl=1.0), 1.0)
    tr("sub").add(t_of(36), VI.sub_bass(nm("D1"), 0.6, 1.0), 1.0)
    bell(36, 0, 0.8)
    tr("dulc").add(t_of(36), VI.dulcimer(nm("D5"), 1.0, length=1.6), 0.8)
    tr("lute").add(t_of(36), VI.lute(nm("D4"), 0.8, 1.0), 0.8)
    return T


if __name__ == "__main__":
    import time
    t0 = time.time()
    arrange()
    print(f"arranged {len(T)} tracks in {time.time() - t0:.1f}s; {len(EVENTS)} events")
