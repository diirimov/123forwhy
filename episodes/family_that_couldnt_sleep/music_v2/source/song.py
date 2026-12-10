"""
THE FAMILY THAT COULDN'T SLEEP -- V2.  Score and arrangement.

Italian tarantella x Eurodance x Balkan house.  140 BPM, 4/4, straight 16ths with a light swing (0.53).
D minor with the harmonic-minor leading tone (C#) on the dominant: the 'wrong' note is built into the hook.

Grid: 16 steps per bar.  16th = 0.10714 s, beat = 0.42857 s, bar = 1.71429 s.
37 bars of music (63.429 s); the final hit lands on the bar-38 downbeat (63.429 s) and rings to 65.000 s.

The hook lab (arrange_lab) plays every candidate hook over the same groove so they can be compared on equal
terms; arrange() is the song, built on the chosen hook.  See ../HOOK_LAB.md.
"""
import numpy as np
from collections import defaultdict
import dsp as D
from dsp import SR
import tar_inst as TI
import yf_inst as Y
import dp_engine as DPE

BPM = 140.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
SWING = 0.53                      # off-16ths at 53 % of the 8th: human, still straight (DP used 0.52)
NBARS = 37
END_HIT = NBARS * BAR             # 63.4286 s
FILE_SECONDS = 65.0
N = int(round(FILE_SECONDS * SR))

# ------------------------------------------------------------------ pitches
NOTES = {}
for o in range(0, 8):
    for nm, pc in (("C", 0), ("Cs", 1), ("D", 2), ("Eb", 3), ("E", 4), ("F", 5), ("Fs", 6), ("G", 7),
                   ("Gs", 8), ("A", 9), ("Bb", 10), ("B", 11)):
        NOTES[f"{nm}{o}"] = 12 * (o + 1) + pc
globals().update(NOTES)
PCN = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"]
SCALE_PC = {2, 4, 5, 7, 9, 10, 0, 1}     # D minor + C# (harmonic) + C (natural): both 7ths are 'in'


def NN(m):
    return f"{PCN[m % 12]}{m // 12 - 1}"


# ------------------------------------------------------------------ grid
def ts(step):
    step = float(step)
    pair = np.floor(step / 2); r = step - 2 * pair
    frac = r * SWING if r <= 1 else SWING + (r - 1) * (1 - SWING)
    return (pair + frac) * 2 * S16


def t_of(bar, step=0.0):
    return bar * BAR + ts(step)


def dur_of(bar, step, length):
    return t_of(bar, step + length) - t_of(bar, step)


def hum(sd=0.0022):
    return float(np.clip(D.rng().normal(0, sd), -2.5 * sd, 2.5 * sd))


# ------------------------------------------------------------------ harmony
CH = {  # name: (bass root, stab voicing (accordion, mid), pad voicing (violins))
    "Dm": (D2, [D4, F4, A4], [A4, D5, F5]),
    "Bb": (Bb1, [D4, F4, Bb4], [Bb4, D5, F5]),
    "C":  (C2, [E4, G4, C5], [G4, C5, E5]),
    "A":  (A1, [Cs4, E4, A4], [A4, Cs5, E5]),
    "A7": (A1, [Cs4, E4, G4], [G4, Cs5, E5]),
    "Gm": (G1, [D4, G4, Bb4], [Bb4, D5, G5]),
    "Eb": (Eb2, [Eb4, G4, Bb4], [Bb4, Eb5, G5]),
    "F":  (F1, [F4, A4, C5], [A4, C5, F5]),
}
HARM = {}


def harm(bar, *segs):
    """harm(3, 'Dm') or harm(3, (0, 'Gm'), (8, 'A'))"""
    HARM[bar] = [(0, segs[0])] if isinstance(segs[0], str) else list(segs)


def chord_at(bar, step=0):
    segs = HARM.get(bar, [(0, "Dm")])
    c = segs[0][1]
    for s, ch in segs:
        if step >= s:
            c = ch
    return c


# ------------------------------------------------------------------ tracks
class Track:
    def __init__(self, name):
        self.name = name
        self.buf = np.zeros((N, 2))

    def add(self, x, t, gain=1.0, pan=0.0):
        if x.ndim == 1:
            x = D.pan(x, pan)
        elif pan:
            x = x * np.array([np.sqrt(1 - max(0, pan)), np.sqrt(1 + min(0, pan))])
        i = int(round(t * SR))
        if i < 0:
            x = x[-i:]; i = 0
        m = min(len(x), N - i)
        if m > 0:
            self.buf[i:i + m] += x[:m] * gain


NAMES = ["mando", "mando2", "acc", "acc_st", "fid", "vln", "bass", "kick", "clap", "snare", "hat", "tamb",
         "shaker", "darb", "cast", "tom", "clock", "bells", "boom", "cym", "fx"]
T = {}
SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS = [], [], [], [], [], []
EVENTS = defaultdict(list)
VLN = defaultdict(list)
_SEED = [0]


def seed():
    _SEED[0] += 1
    return _SEED[0]


def reset():
    T.clear()
    for L in (SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS):
        L.clear()
    EVENTS.clear(); VLN.clear(); HARM.clear()
    _SEED[0] = 0
    D.reseed(1765)
    DPE.reseed(1765)
    for k in NAMES:
        T[k] = Track(k)


def section(bar, name, desc):
    SECTIONS.append(dict(bar=bar, name=name, desc=desc))


def accent(t, kind, desc, strength=1.0):
    ACCENTS.append(dict(time=round(float(t), 4), type=kind, description=desc, strength=strength))


def cue(bar, text, step=0):
    CUES.append(dict(time=round(t_of(bar, step), 4), bar=bar + 1, step=step, text=text))


def ev(kind, t):
    EVENTS[kind].append(round(float(t), 4))


def gap(bar, s0, s1, keep=(), label="drop-out"):
    """a short drop-out of everything except `keep` (one beat at most: a dance 'hit', never a pause)"""
    GAPS.append((t_of(bar, s0), t_of(bar, s1), tuple(keep)))
    accent(t_of(bar, s0), "stop", f"{label}: only {', '.join(keep) or 'the reverb tails'} for {s1 - s0} 16ths", 0.9)
    ev("stop", t_of(bar, s0))


def note(n):
    """normalise a score note to (step, len, midi, flags)"""
    return (n[0], n[1], n[2], n[3] if len(n) > 3 else "")


# ------------------------------------------------------------------ melody players
def mando(bar, notes, vel=1.0, tr=0, trk="mando", pan=0.0, legato=0.82, thirds=0.0, octave=0.0, log=True,
          bright=1.0, trem_min=4, label="mandolin", frm=0, upto=99):
    """mandolin line: short notes picked (bouncy, slightly detached), notes of >= trem_min 16ths in tremolo.
    thirds: a 2nd mandolin a diatonic third below (mando2); octave: a 2nd mandolin an octave below."""
    for n in notes:
        s, l, m, fl = note(n)
        if s < frm or s >= upto:
            continue
        m += tr
        t = t_of(bar, s) + hum()
        trem = (l >= trem_min) or "t" in fl
        d = dur_of(bar, s, l) * (0.97 if trem else legato)
        v = vel * (1.07 if (s % 4 == 0 or ">" in fl) else 0.93 if s % 2 else 1.0)
        T[trk].add(TI.mandolin(m, d, v, trem=trem, seed=seed(), bright=bright, ring=0.12), t, 1.0, pan)
        if thirds:
            T["mando2"].add(TI.mandolin(third_below(m), d, v * 0.9, trem=trem, seed=seed(), bright=bright * 0.95),
                            t + 0.005, thirds, -0.38)
        if octave:
            T["mando2"].add(TI.mandolin(m - 12, d, v * 0.9, trem=trem, seed=seed(), bright=bright * 0.9),
                            t + 0.004, octave, 0.38)
        if log:
            MELODY.append(dict(time=round(t_of(bar, s), 4), dur=round(dur_of(bar, s, l), 4), midi=int(m), note=NN(m),
                               bar=bar + 1, step=s, instrument=label, tremolo=bool(trem)))
            ev("melody_note", t_of(bar, s))
        ev("mandolin_note", t_of(bar, s))


def third_below(m):
    for k in (3, 4):
        if (m - k) % 12 in {2, 4, 5, 7, 9, 10, 1}:
            return m - k
    return m - 3


def acc(bar, notes, vel=1.0, tr=0, register="musette", pan=0.14, legato=0.78, log=False, label="accordion",
        frm=0, upto=99, trk="acc"):
    """accordion melody: punchy, bellows-accented, short notes detached (the Balkan 'pa')"""
    for n in notes:
        s, l, m, fl = note(n)
        if s < frm or s >= upto:
            continue
        m += tr
        d = dur_of(bar, s, l) * (0.92 if l >= 4 else legato)
        v = vel * (1.08 if (s % 4 == 0 or ">" in fl) else 0.95)
        x = TI.accordion(m, d, v, register, seed=seed(), attack=0.006 if l <= 2 else 0.014, release=0.035)
        T[trk].add(x, t_of(bar, s) + hum(), 1.0, pan)
        ev("accordion_note", t_of(bar, s))
        if log:
            MELODY.append(dict(time=round(t_of(bar, s), 4), dur=round(dur_of(bar, s, l), 4), midi=int(m), note=NN(m),
                               bar=bar + 1, step=s, instrument=label, tremolo=False))
            ev("melody_note", t_of(bar, s))


def fid(bar, notes, vel=1.0, tr=0, pan=0.32, log=False, label="violins", frm=0, upto=99, pair=True):
    """playful violins: two fiddles (L/R, a few cents apart).  Short notes spiccato, long notes legato.
    Every note is its own bow stroke, so fast figures stay clean."""
    for n in notes:
        s, l, m, fl = note(n)
        if s < frm or s >= upto:
            continue
        m += tr
        d = dur_of(bar, s, l) * (0.95 if l >= 3 else 0.7)
        art = "legato" if l >= 3 else "spic"
        v = vel * (1.08 if (s % 4 == 0 or ">" in fl) else 0.95)
        t = t_of(bar, s)
        T["fid"].add(DPE.fiddle(m, d, v, art, scoop=(l >= 4 and "s" in fl), det=-4), t + hum(0.002), 1.0, pan)
        if pair:
            T["fid"].add(DPE.fiddle(m, d, v * 0.85, art, det=5), t + 0.006 + hum(0.002), 1.0, -pan)
        ev("violin_note", t)
        if log:
            MELODY.append(dict(time=round(t, 4), dur=round(dur_of(bar, s, l), 4), midi=int(m), note=NN(m),
                               bar=bar + 1, step=s, instrument=label, tremolo=False))
            ev("melody_note", t)


def vline(part, bar, notes, vel=1.0, tr=0):
    """sustained section line (rendered phrase-continuous in render_voices)"""
    for n in notes:
        s, l, m, fl = note(n)
        VLN[part].append((t_of(bar, s), dur_of(bar, s, l) * 0.98, m + tr, vel))
        ev("violin_note", t_of(bar, s))


# ------------------------------------------------------------------ accompaniment
STAB = {
    "off":    [2, 6, 10, 14],                     # Balkan offbeat 'chk'
    "offpp":  [2, 3, 6, 7, 10, 11, 14, 15],       # 'pa-pa' offbeat doubles
    "332":    [0, 3, 6, 8, 11, 14],               # the hook's own 3+3+2 accent
    "push":   [2, 6, 10, 13, 14],
    "hits3":  [0, 3, 6],
}


def stabs(bar, kind="off", vel=1.0, register="dry", length=0.62, pan=-0.2, steps=None, frm=0, upto=99):
    for s in (steps if steps is not None else STAB[kind]):
        if s < frm or s >= upto:
            continue
        ch = chord_at(bar, s)
        v = vel * (1.0 if s % 2 == 0 else 0.82)
        d = S16 * (1.9 if s % 2 == 0 and kind in ("332", "hits3") else 1.0) * length * 1.6
        x = TI.accordion(CH[ch][1], d, v, register, seed=seed(), attack=0.004, release=0.03)
        T["acc_st"].add(x, t_of(bar, s) + hum(0.0015), 1.0, pan)
        ev("accordion_stab", t_of(bar, s))


def approach(r, nr):
    if nr == r:
        return r + 7 if r + 7 <= 45 else r - 5
    for c in (nr - 1, nr + 2, nr - 2, nr + 1):
        if c % 12 in {2, 4, 5, 7, 9, 10, 0, 1}:
            return c
    return nr - 1


# bass patterns: (step, len, offset-from-root | 'ap', vel, pop)
BASS = {   # the beat notes (with the kick) are the strongest: syncopated, but the downbeat is never in doubt
    "bounce": [(0, 2, 0, 1.0, 0), (3, 1, 12, 0.58, 1), (6, 2, 0, 0.78, 0), (8, 2, 0, 0.95, 0),
               (11, 1, 12, 0.58, 1), (14, 2, "ap", 0.8, 0)],
    "pump":   [(0, 1, 0, 0.95, 0), (2, 1, 0, 0.8, 0), (3, 1, 12, 0.55, 1), (6, 1, 0, 0.8, 0), (7, 1, 12, 0.55, 1),
               (8, 1, 0, 0.9, 0), (10, 1, 0, 0.8, 0), (11, 1, 12, 0.55, 1), (14, 1, "ap", 0.82, 0), (15, 1, 12, 0.5, 1)],
    "gallop": [(0, 2, 0, 1.0, 0), (2, 1, 0, 0.74, 0), (3, 1, 12, 0.56, 1), (6, 1, 0, 0.74, 0), (7, 1, 12, 0.56, 1),
               (8, 2, 0, 0.95, 0), (10, 1, 0, 0.74, 0), (11, 1, 12, 0.56, 1), (13, 1, 7, 0.68, 0), (14, 2, "ap", 0.8, 0)],
    "half":   [(0, 6, 0, 0.8, 0), (6, 2, 12, 0.6, 1), (8, 6, 0, 0.75, 0), (14, 2, "ap", 0.7, 0)],
}


def bass(bar, kind="bounce", vel=1.0, frm=0, upto=99, nxt=None):
    for (s, l, off, v, pop) in BASS[kind]:
        if s < frm or s >= upto:
            continue
        r = CH[chord_at(bar, s)][0]
        if off == "ap":
            nr = CH[nxt or chord_at(bar + 1, 0)][0]
            m = approach(r, nr)
        else:
            m = r + off
        _bnote(bar, s, l, m, v * vel, pop)


def bass_notes(bar, notes, vel=1.0):
    """explicit bass notes (step, len, midi[, flags 'p' = pop])"""
    for n in notes:
        s, l, m, fl = note(n)
        _bnote(bar, s, l, m, vel * (0.75 if "p" in fl else 0.95), "p" in fl)


def _bnote(bar, s, l, m, v, pop):
    """DP deep bass.  The octave 'pops' are played round (no pick-noise burst): bouncy, but they never
    out-punch the kick; notes on the beat get a touch more sub."""
    d = dur_of(bar, s, l) * 0.86
    x = DPE.deep_bass(m, d, v * (0.9 if pop else 1.0), pop=False)
    T["bass"].add(x, t_of(bar, s), 1.0, 0.0)
    ev("bass_note", t_of(bar, s))


_KK = {}


def _kick_punch():
    """the beater: a short 3-5 kHz click + a 170 Hz knock on top of the DP club kick.  It makes the downbeat
    unambiguous against the offbeat hats/tambourine/bass (and audible on phone speakers)."""
    n = int(0.5 * SR); t = np.arange(n) / SR
    r = np.random.default_rng(140)
    click = D.bp(r.standard_normal(n), 3800, 0.9) * np.exp(-t / 0.0035)
    knock = np.sin(2 * np.pi * 172 * t * (1 + 0.25 * np.exp(-t / 0.006))) * np.exp(-t / 0.028)
    y = click * 0.22 + knock * 0.26
    y[:24] *= np.linspace(0, 1, 24)
    return y


def kick(bar, steps=(0, 4, 8, 12), vel=1.0):
    if "k" not in _KK:
        DPE.reseed(77)
        _KK["k"] = DPE.club_kick(1.0) + _kick_punch()
        _KK["kl"] = DPE.club_kick(1.0, long=True) + _kick_punch()
    for s in steps:
        t = t_of(bar, s)
        T["kick"].add(_KK["k"] * vel, t, 1.0, 0.0)
        KICKS.append((t, vel)); ev("kick", t)


def clap(bar, steps=(4, 12), vel=1.0, snare=0.5):
    for s in steps:
        t = t_of(bar, s)
        T["clap"].add(TI.sample("clapG", seed=seed()), t + 0.002, vel * 0.85, D.rng().uniform(-0.1, 0.1))
        T["clap"].add(DPE.clap(1.0), t, vel * 0.7, 0.0)
        if snare:
            T["snare"].add(TI.sample("snare", seed=seed()), t, vel * snare, 0.05)
        ev("clap", t)


def hats(bar, vel=1.0, open_=True, sixteenths=True, frm=0, upto=16):
    for s in range(frm, upto):
        t = t_of(bar, s)
        if s % 4 == 2 and open_:
            T["hat"].add(TI.sample("hat_o", seed=seed(), dur=0.17), t + hum(0.0015), vel * 0.75, 0.22)
            ev("hat_open", t)
        elif sixteenths or s % 2 == 0:
            g = 0.24 if s % 2 else 0.42        # the 16ths whisper; the beat hats speak
            T["hat"].add(TI.sample("hat_c", seed=seed(), dur=0.06), t + hum(0.0015), vel * g, 0.3)


def tamb(bar, vel=1.0, sixteenths=False, frm=0, upto=16):
    """the tamburello, tarantella style: the accent ON the beat (it answers the kick), a lighter stroke on the
    offbeat 8th (it shares that with the open hat), and down/up 16ths at the peak"""
    for s in range(frm, upto):
        t = t_of(bar, s)
        if s % 4 == 0:
            T["tamb"].add(TI.sample("t_acc", seed=seed()), t + hum(0.0015), vel * 0.85, -0.28)
            ev("tamb_accent", t)
        elif s % 4 == 2:
            T["tamb"].add(TI.sample("t_hit", seed=seed()), t + hum(0.002), vel * 0.45, -0.3)
        elif sixteenths:
            k = "t_down" if s % 2 == 0 else "t_up"
            T["tamb"].add(TI.sample(k, seed=seed()), t + hum(0.002), vel * 0.28, -0.3)


def shaker(bar, vel=1.0, frm=0, upto=16):
    for s in range(frm, upto):
        k = "shk_d" if s % 2 == 0 else "shk_u"
        T["shaker"].add(TI.sample(k, seed=seed()), t_of(bar, s) + hum(0.002), vel * (0.42 if s % 2 else 0.8), 0.45)


DARB = {   # Balkan darbuka: D = dum, T = tek, k = ka (soft)
    "maqsum": "D..T.kT.D.T.TkTk",
    "fill":   "TkTkTkTkTkTkTkTk",
    "light":  "D.....T.D.....T.",
}


def darb(bar, kind="maqsum", vel=1.0, frm=0, upto=16):
    pat = DARB[kind]
    for s, c in enumerate(pat):
        if c == "." or s < frm or s >= upto:
            continue
        k = {"D": "dum", "T": "tek", "k": "ka"}[c]
        g = {"D": 0.9, "T": 0.75, "k": 0.42}[c] * (1.0 if kind != "fill" else 0.55 + 0.45 * s / 15)
        T["darb"].add(TI.sample(k, seed=seed()), t_of(bar, s) + hum(0.002), vel * g, -0.15 if c == "D" else 0.18)
        if c == "T":
            ev("darbuka_tek", t_of(bar, s))


def cast(bar, s, vel=1.0, roll_=3, pan=-0.45):
    T["cast"].add(TI.castanets(vel, seed=seed(), roll=roll_), t_of(bar, s) - roll_ * 0.021, 1.0, pan)
    ev("castanets", t_of(bar, s))


def tick(bar, s, kind="tick", vel=1.0, pan=0.35):
    T["clock"].add(TI.clock(kind, vel, seed=seed()), t_of(bar, s), 1.0, pan)
    ev("clock_" + kind, t_of(bar, s))


def bell(bar, s=0, label="D4", vel=1.0, pan=-0.3):
    T["bells"].add(TI.bell_far(label, vel), t_of(bar, s), 1.0, pan)
    ev("bell", t_of(bar, s))
    accent(t_of(bar, s), "bell", f"distant bell ({label})", 0.7)


def boom(bar, s=0, vel=1.0):
    T["boom"].add(TI.boom(vel), t_of(bar, s), 1.0, 0.0)
    ev("boom", t_of(bar, s))


def crash(bar, s=0, vel=1.0):
    T["cym"].add(TI.sample("crash", 0), t_of(bar, s), vel, 0.15)
    ev("crash", t_of(bar, s))


def swell(bar, s=0, vel=1.0):
    x = TI.sample("swell", 0)
    T["cym"].add(x, t_of(bar, s) - len(x) / SR, vel, -0.1)


def toms(bar, steps, vel=1.0):
    seq = ["tomH", "tomH", "tomL", "tomL"]
    for i, s in enumerate(steps):
        k = seq[min(len(seq) - 1, int(i * len(seq) / max(1, len(steps))))]
        T["tom"].add(TI.sample(k, seed=seed()), t_of(bar, s) + hum(0.002),
                     vel * (0.7 + 0.3 * i / max(1, len(steps) - 1)), 0.25 - 0.5 * i / max(1, len(steps)))
        ev("tom", t_of(bar, s))


def snare_build(bar, s0=0, s1=16, vel=1.0, rate=1):
    """16th (or 8th, rate=2) snare build-up, crescendo"""
    ss = list(range(s0, s1, rate))
    for i, s in enumerate(ss):
        g = 0.3 + 0.7 * (i / max(1, len(ss) - 1)) ** 1.4
        T["snare"].add(TI.sample("snare" if g > 0.6 else "snare_soft", seed=seed()), t_of(bar, s), vel * g, 0.0)
    ev("snare_build", t_of(bar, s0))


def riser(bar, s0, s1, vel=1.0):
    d = dur_of(bar, s0, s1 - s0)
    T["fx"].add(Y.riser(d, vel, f0=240, f1=5000, tone_from=57, tone_up=12), t_of(bar, s0), 1.0, 0.0)
    ev("riser", t_of(bar, s0))


def groove(bar, lvl=2, bass_kind="bounce", stab_kind="off", stab_vel=0.8, kick_on=True, clap_on=True,
           hats_on=True, tamb_on=True, shaker_on=None, darb_kind="maqsum", frm=0, upto=16, nxt=None,
           open_hat=True):
    """the dance floor.  lvl 1 = lean, 2 = full, 3 = peak"""
    ks = [s for s in (0, 4, 8, 12) if frm <= s < upto]
    if kick_on:
        kick(bar, ks, 1.0)
    if clap_on:
        clap(bar, [s for s in (4, 12) if frm <= s < upto], 0.9 if lvl < 3 else 1.0, snare=0.35 if lvl < 3 else 0.5)
    if hats_on:
        hats(bar, 0.8 if lvl < 2 else 1.0, open_=open_hat, sixteenths=lvl >= 2, frm=frm, upto=upto)
    if tamb_on:
        tamb(bar, 0.85 if lvl < 3 else 1.0, sixteenths=lvl >= 3, frm=frm, upto=upto)
    if shaker_on if shaker_on is not None else lvl >= 2:
        shaker(bar, 0.7, frm, upto)
    if darb_kind:
        darb(bar, darb_kind, 0.75 if lvl < 3 else 0.9, frm, upto)
    if bass_kind:
        bass(bar, bass_kind, 1.0, frm, upto, nxt)
    if stab_kind:
        stabs(bar, stab_kind, stab_vel, frm=frm, upto=upto)


# ==================================================================== THE HOOK CANDIDATES
# every candidate is 4 bars over the same loop, Dm | Bb | C | A  (i - VI - VII - V, the Eurodance minor loop,
# with the harmonic-minor C# in the A chord as the Italian 'wrong' note)
LOOP = ["Dm", "Bb", "C", "A"]
HOOKS = {
    "A_TRE_VOLTE": dict(
        title="Tre volte (three times): repeated-note 3+3+2 head + a turn, sequenced up by thirds",
        bars=[[(0, 2, D5, ">"), (3, 2, D5, ">"), (6, 2, D5, ">"), (8, 2, F5), (10, 1, E5), (11, 1, D5), (12, 2, Cs5), (14, 2, D5)],
              [(0, 2, F5, ">"), (3, 2, F5, ">"), (6, 2, F5, ">"), (8, 2, A5), (10, 1, G5), (11, 1, F5), (12, 2, E5), (14, 2, F5)],
              [(0, 2, G5, ">"), (3, 2, G5, ">"), (6, 2, G5, ">"), (8, 2, Bb5), (10, 1, A5), (11, 1, G5), (12, 2, F5), (14, 2, E5)],
              [(0, 2, A5, ">"), (3, 2, G5, ">"), (6, 2, F5, ">"), (8, 4, E5), (12, 1, Cs5), (13, 1, D5), (14, 2, E5)]],
        lead="mando", answer=None),
    "B_PENDOLO": dict(
        title="Pendolo (pendulum): a D-A fifth see-saw on 8ths (the clock inside the melody) + a falling answer",
        bars=[[(0, 2, D5), (2, 2, A5), (4, 2, D5), (6, 2, A5), (8, 2, Bb5), (10, 1, A5), (11, 1, G5), (12, 4, A5)],
              [(0, 2, D5), (2, 2, F5), (4, 2, D5), (6, 2, F5), (8, 2, G5), (10, 1, F5), (11, 1, E5), (12, 4, F5)],
              [(0, 2, C5), (2, 2, G5), (4, 2, C5), (6, 2, G5), (8, 2, A5), (10, 1, G5), (11, 1, F5), (12, 4, E5)],
              [(0, 2, Cs5), (2, 2, E5), (4, 2, Cs5), (6, 2, E5), (8, 1, A5), (9, 1, G5), (10, 1, F5), (11, 1, E5),
               (12, 2, D5), (14, 2, Cs5)]],
        lead="mando", answer=None),
    "C_BOTTA_RISPOSTA": dict(
        title="Botta e risposta: a 2-beat mandolin call (A A Bb A G F) answered by 3 accordion 'pa's",
        bars=[[(0, 1, A5, ">"), (1, 1, A5), (2, 1, Bb5), (3, 1, A5), (4, 2, G5, ">"), (6, 2, F5)],
              [(0, 1, F5, ">"), (1, 1, F5), (2, 1, G5), (3, 1, F5), (4, 2, E5, ">"), (6, 2, D5)],
              [(0, 1, G5, ">"), (1, 1, G5), (2, 1, A5), (3, 1, G5), (4, 2, F5, ">"), (6, 2, E5)],
              [(0, 1, A5, ">"), (1, 1, A5), (2, 1, Bb5), (3, 1, A5), (4, 1, G5), (5, 1, F5), (6, 1, E5), (7, 1, D5)]],
        answers=[[(10, 2, E5), (12, 2, D5), (14, 2, Cs5)],
                 [(10, 2, D5), (12, 2, E5), (14, 2, F5)],
                 [(10, 2, E5), (12, 2, F5), (14, 2, G5)],
                 [(8, 2, Cs5, ">"), (10, 2, E5), (12, 4, A4)]],
        lead="mando", answer="acc"),
    "D_CONTRATTEMPO": dict(
        title="Contrattempo: Balkan offbeat doublets ('da-da . da-da . da-da-da . DA') on accordion + mandolin",
        bars=[[(2, 1, D5), (3, 1, D5), (6, 1, F5), (7, 1, F5), (10, 1, A5), (11, 1, G5), (12, 1, F5), (14, 2, E5, ">")],
              [(2, 1, D5), (3, 1, D5), (6, 1, F5), (7, 1, F5), (10, 1, Bb5), (11, 1, A5), (12, 1, G5), (14, 2, F5, ">")],
              [(2, 1, E5), (3, 1, E5), (6, 1, G5), (7, 1, G5), (10, 1, C6), (11, 1, Bb5), (12, 1, A5), (14, 2, G5, ">")],
              [(2, 1, Cs5), (3, 1, Cs5), (6, 1, E5), (7, 1, E5), (10, 1, A5), (11, 1, G5), (12, 1, F5), (13, 1, E5),
               (14, 2, Cs5, ">")]],
        lead="both", answer=None),
}


def play_hook(key, bar0, rep=0, vel=1.0):
    """one 4-bar statement of a candidate; rep 0 = lead alone, rep 1 = doubled + responses"""
    H = HOOKS[key]
    for i in range(4):
        b = bar0 + i
        notes = H["bars"][i]
        if H["lead"] in ("mando", "both"):
            mando(b, notes, vel, octave=0.55 if rep else 0.0)
        if H["lead"] == "both" or rep:
            acc(b, notes, vel * (0.85 if H["lead"] != "both" else 1.0), register="musette", log=False)
        if H.get("answers"):
            acc(b, H["answers"][i], vel, register="musette", log=True, label="accordion answer")
            if rep:
                fid(b, H["answers"][i], 0.7, tr=12)


def arrange_lab():
    """the four candidates back to back, each 8 bars over the SAME groove (13.7 s each)"""
    reset()
    for i, key in enumerate(HOOKS):
        b0 = i * 8
        section(b0, "lab_" + key, HOOKS[key]["title"])
        cue(b0, f"CANDIDATE {key}: {HOOKS[key]['title']}")
        crash(b0, 0, 0.5); boom(b0, 0, 0.6)
        for k in range(8):
            harm(b0 + k, LOOP[k % 4])
        for k in range(8):
            groove(b0 + k, 2 if k < 4 else 3, "bounce" if k < 4 else "gallop", "off", 0.7,
                   nxt=LOOP[(k + 1) % 4])
        play_hook(key, b0, 0)
        play_hook(key, b0 + 4, 1)
        cast(b0 + 3, 14, 0.8)
    render_voices()
    return T


def render_voices():
    for part, notes in VLN.items():
        notes = sorted(notes)
        t0 = notes[0][0]
        rel = [(t - t0, d, m, v) for t, d, m, v in notes]
        total = rel[-1][0] + rel[-1][1] + 0.3
        x = TI.violins(rel, total, players=4, vel=1.0, seed=hash(part) % 997, vib=20, accent=0.2)
        T["vln"].add(x, t0, 1.0)


# ==================================================================== THE SONG
# chosen in the lab (../HOOK_LAB.md): A 'Tre volte' is the main hook ("La Veglia"); C's call-and-response is the
# B-section; B's pendulum see-saw is the instrumental drop riff (the signature section); D's offbeat doublets live
# in the accordion stabs.
HK = HOOKS["A_TRE_VOLTE"]["bars"]
# variations of the hook
H4_END = [(0, 2, A5, ">"), (3, 2, G5, ">"), (6, 2, F5, ">"), (8, 2, E5), (10, 2, Cs5), (12, 4, D5, "t")]   # closes on D
H1_OCT = [(0, 2, D5, ">"), (3, 2, D5, ">"), (6, 2, D6, ">"), (8, 2, F5), (10, 1, E5), (11, 1, D5), (12, 2, Cs5), (14, 2, D5)]
H3_HI = [(0, 2, G5, ">"), (3, 2, G5, ">"), (6, 2, G5, ">"), (8, 2, C6), (10, 1, Bb5), (11, 1, A5), (12, 2, G5), (14, 2, E5)]
CALL = HOOKS["C_BOTTA_RISPOSTA"]["bars"]
ANS = HOOKS["C_BOTTA_RISPOSTA"]["answers"]
PEND = HOOKS["B_PENDOLO"]["bars"]
PEND_B = [[(0, 2, D5), (2, 2, A5), (4, 2, D5), (6, 2, A5), (8, 2, Bb5), (10, 1, A5), (11, 1, G5), (12, 2, A5), (14, 2, D6, ">")],
          PEND[1], PEND[2],
          [(0, 2, Cs5), (2, 2, E5), (4, 2, Cs5), (6, 2, E5), (8, 2, G5), (10, 2, Bb5), (12, 2, A5, ">"), (14, 2, Cs6, ">")]]
# the spin: 16th tarantella cells (the patient's racing mind), Neapolitan E-flat in bar 2
SPIN = [[(i, 1, m) for i, m in enumerate([D5, Cs5, D5, E5, F5, E5, D5, Cs5, D5, A4, D5, F5, A5, F5, D5, A4])],
        [(i, 1, m) for i, m in enumerate([Eb5, D5, Eb5, F5, G5, F5, Eb5, D5, Eb5, Bb4, Eb5, G5, Bb5, G5, Eb5, Bb4])],
        [(i, 1, m) for i, m in enumerate([D5, Cs5, D5, E5, F5, E5, D5, Cs5, D5, A4, D5, F5, A5, Bb5, A5, F5])],
        [(i, 1, m) for i, m in enumerate([Cs5, D5, E5, F5, G5, F5, E5, Cs5])] + [(8, 8, A5, "t")]]


def hook_bar(b, i, vel=1.0, var=None, octave=0.0, thirds=0.0, accomp=0.0, fids=0.0, label="mandolin (hook)"):
    notes = var or HK[i]
    mando(b, notes, vel, octave=octave, thirds=thirds, label=label)
    if accomp:
        acc(b, notes, accomp, register="musette")
    if fids:
        fid(b, notes, fids, tr=12 if max(n[2] for n in notes) < C6 else 0)


def arrange():
    reset()
    plan = {}
    # phrases start on bars 3, 7, 11, ... (index 2, 6, 10, ...): the loop follows the phrase, the intro is Dm -> Bb
    harm(0, "Dm"); harm(1, "Bb")
    for b in range(2, NBARS):
        harm(b, LOOP[(b - 2) % 4])
    for b in (22, 23, 24, 25):
        harm(b, ["Dm", "Eb", "Dm", "A7"][b - 22])
    harm(36, (0, "Dm"), (8, "A")); harm(37, "Dm")

    # ============================== INTRO (bars 1-2, 0.000-3.429): dancing from the first sample, room for the voice
    section(0, "intro_hook", "the hook 'La Veglia' on mandolin from 0.000 s over kick, claps and offbeat hats; "
                             "lean bass, so the narration sits on top")
    cue(0, "HOOK at 0.000: mandolin 'D-D-D, F-E-D-C#-D' + kick + one clock tick + distant bell")
    tick(0, 0, "tick", 0.6, 0.0); bell(0, 0, "D4", 0.5)
    accent(0.0, "hook", "the hook starts on sample 0", 1.0)
    for b in (0, 1):
        groove(b, 1, "bounce", "off", 0.5, darb_kind="light", tamb_on=True, shaker_on=False)
        hook_bar(b, b, 0.92)
    cue(1, "hook bar 2 climbs to F (B-flat chord); offbeat accordion 'chk'")
    snare_build(1, 8, 16, 0.55)
    riser(1, 4, 16, 0.6)
    accent(t_of(1, 8), "build", "snare build into the drop", 0.6)

    # ============================== HOOK x2 (bars 3-10, 3.429-17.143)
    section(2, "hook", "the full groove: four-on-the-floor, bouncing 3+3+2 bass, tambourine and open hats on the "
                       "offbeats, accordion offbeat stabs; the hook twice (second time doubled, violins answer)")
    cue(2, "DROP: full groove + hook (mandolin); bass bounces in the hook's own 3+3+2")
    accent(t_of(2, 0), "drop", "the full groove lands", 1.0)
    crash(2, 0, 0.55); boom(2, 0, 0.7)
    for k in range(8):
        b = 2 + k
        i = k % 4
        groove(b, 2 if k < 4 else 3, "bounce", "off" if k < 4 else "offpp", 0.62 if k < 4 else 0.55,
               nxt=LOOP[(k + 1) % 4] if k != 7 else "Dm")
        if k < 4:
            hook_bar(b, i, 1.0)
        else:
            var = H4_END if k == 7 else (H1_OCT if k == 4 else None)
            hook_bar(b, i, 1.0, var=var, octave=0.5, accomp=0.72)
    cue(3, "hook bar 2 (F-F-F); castanet 'ria' into bar 3"); cast(3, 14, 0.7)
    cue(4, "hook bar 3 climbs to B-flat over C")
    cue(5, "the answer: A-G-F falling, E held, C#-D-E turn"); toms(5, [12, 13, 14, 15], 0.6)
    cue(6, "HOOK AGAIN, doubled: accordion + low mandolin; the third D jumps an octave (D6)"); crash(6, 0, 0.4)
    accent(t_of(6, 6), "hit", "the octave leap D6", 0.8)
    cue(7, "violins answer the hook's turn"); fid(7, [(12, 2, A5), (14, 2, Bb5)], 0.7)
    cue(8, "tambourine 16ths, accordion 'pa-pa' doubles"); fid(8, [(12, 2, A5), (14, 2, G5)], 0.7)
    cue(9, "the hook closes on D (tremolo) + tom fill"); toms(9, [8, 10, 12, 13, 14, 15], 0.75); cast(9, 6, 0.7, 2)

    # ============================== BOTTA E RISPOSTA (bars 11-14, 17.143-24.000)
    section(10, "call_response", "mandolin calls (A-A-Bb-A-G-F), the accordion answers 'pa-pa-pa'; pumping offbeat "
                                 "bass, darbuka; violins join the answers in bar 4")
    cue(10, "CALL & RESPONSE: mandolin call / accordion answer; pumping Eurodance bass"); crash(10, 0, 0.45)
    accent(t_of(10, 0), "section", "call & response", 0.9)
    for k in range(4):
        b = 10 + k
        groove(b, 2, "pump", "push" if k % 2 else "off", 0.55)
        mando(b, CALL[k], 1.0, label="mandolin (call)")
        acc(b, ANS[k], 1.05, register="musette", log=True, label="accordion (answer)")
        accent(t_of(b, 8 if k == 3 else 10), "answer", "accordion answer", 0.6)
        if k >= 2:
            fid(b, ANS[k], 0.75, tr=12)
    cue(11, "the call drops to F (B-flat); answer rises D-E-F"); cast(11, 14, 0.7)
    cue(12, "violins double the answer an octave up")
    cue(13, "the call runs down to D; snare build + riser; the answer lands on C#")
    snare_build(13, 8, 16, 0.75); riser(13, 0, 16, 0.8); swell(14, 0, 0.4)

    # ============================== SIGNATURE: IL PENDOLO (bars 15-22, 24.000-37.714)
    section(14, "signature", "THE DROP RIFF 'Il Pendolo': the D-A see-saw (the clock, played as a melody) on mandolin + "
                             "accordion in unison, galloping bass, all percussion; second half with violins an octave up")
    cue(14, "SIGNATURE DROP: 'Il Pendolo' see-saw riff, mandolin + accordion unison, galloping bass")
    accent(t_of(14, 0), "drop", "the signature drop", 1.0)
    crash(14, 0, 0.6); boom(14, 0, 0.9)
    for k in range(8):
        b = 14 + k
        groove(b, 3, "gallop", "332" if k % 2 == 0 else "offpp", 0.5, darb_kind="maqsum" if k % 4 != 3 else "fill")
        notes = (PEND if k < 4 else PEND_B)[k % 4]
        mando(b, notes, 1.0, octave=0.5, label="mandolin (pendolo)")
        acc(b, notes, 0.8, register="master" if k >= 4 else "musette")
        if k >= 4:
            fid(b, notes, 0.6, tr=12 if k % 4 != 0 else 0)
    cue(15, "the see-saw drops to D-F (B-flat)"); cast(15, 14, 0.75)
    cue(16, "C-G see-saw; darbuka"); cue(17, "C#-E: the leading tone; darbuka roll")
    cue(18, "SIGNATURE x2: violins join an octave up, full accordion register; the riff now leaps to D6"); crash(18, 0, 0.5)
    accent(t_of(18, 14), "hit", "leap to D6", 0.8)
    cue(19, "B-flat see-saw, accordion 'pa-pa' stabs"); cue(20, "C see-saw, castanets"); cast(20, 14, 0.8)
    cue(21, "the riff climbs to C#6; tom fill"); toms(21, [8, 10, 12, 13, 14, 15], 0.8)
    accent(t_of(21, 14), "hit", "C#6", 0.8)

    # ============================== SPIN (bars 23-26, 37.714-44.571): the racing mind, full energy
    section(22, "spin", "the tarantella spins: 16th-note mandolin cells, the Neapolitan E-flat chord, accordion "
                        "punching the hook's 3+3+2; the floor never stops")
    cue(22, "SPIN: 16th tarantella mandolin, accordion stabs in 3+3+2, pumping bass"); crash(22, 0, 0.45)
    accent(t_of(22, 0), "section", "spin", 0.9)
    for k in range(4):
        b = 22 + k
        groove(b, 3, "pump", "332", 0.7, darb_kind="maqsum" if k < 3 else "fill")
        mando(b, SPIN[k], 0.95, legato=0.9, label="mandolin (spin)")
    vline("spin", 22, [(0, 16, D5), (16, 16, Eb5), (32, 16, D5), (48, 8, Cs5), (56, 8, E5)], 0.8)
    cue(23, "the Neapolitan E-flat: the floor tilts"); accent(t_of(23, 0), "hit", "E-flat chord", 0.8)
    cue(24, "back to D minor, the spin climbs to B-flat")
    cue(25, "A7: mandolin tremolo crescendo + snare build into the final hook")
    snare_build(25, 0, 16, 0.85); riser(25, 0, 16, 0.9)
    gap(25, 14, 16, keep=("snare", "fx", "cym", "mando", "vln", "acc", "acc_st", "fid"), label="kick drop")
    swell(26, 0, 0.5)

    # ============================== FINAL HOOK x2 (bars 27-34, 44.571-58.286): maximum
    section(26, "final_hook", "the hook at full power: mandolins in octaves and thirds, accordion, violins an octave up, "
                              "galloping bass, every percussion layer")
    cue(26, "FINAL HOOK: everything; violins an octave up"); crash(26, 0, 0.65); boom(26, 0, 1.0); bell(26, 0, "D4", 0.6)
    accent(t_of(26, 0), "drop", "final hook", 1.0)
    for k in range(8):
        b = 26 + k
        i = k % 4
        groove(b, 3, "gallop", "offpp" if k % 2 == 0 else "332", 0.5)
        var = H4_END if k == 7 else (H1_OCT if k == 4 else (H3_HI if k == 6 else None))
        hook_bar(b, i, 1.05, var=var, octave=0.5, thirds=0.45 if k >= 4 else 0.0, accomp=0.8, fids=0.55)
    cue(27, "hook bar 2, castanets"); cast(27, 14, 0.8)
    cue(28, "hook bar 3"); cue(29, "the answer, tom fill"); toms(29, [12, 13, 14, 15], 0.7)
    cue(30, "HOOK x2: mandolins in thirds, the octave leap"); crash(30, 0, 0.5)
    accent(t_of(30, 6), "hit", "octave leap D6", 0.8)
    cue(31, "accordion 'pa-pa' doubles"); cue(32, "CLIMAX: the hook reaches C6"); accent(t_of(32, 8), "hit", "C6 climax", 0.9)
    cue(33, "the hook closes on D; tom fill"); toms(33, [8, 10, 12, 13, 14, 15], 0.8)

    # ============================== TAG (bars 35-37, 58.286-63.429) + final hit
    section(34, "tag", "the signature riff once more (the replay hook), then the hook's head as three tutti hits "
                       "and the turn")
    cue(34, "TAG: 'Il Pendolo' once more"); crash(34, 0, 0.5)
    for k in range(2):
        b = 34 + k
        groove(b, 3, "gallop", "332", 0.55)
        mando(b, PEND_B[k], 1.0, octave=0.5, label="mandolin (pendolo)")
        acc(b, PEND_B[k], 0.85, register="master")
        fid(b, PEND_B[k], 0.55, tr=12)
    cue(35, "the see-saw on B-flat")
    # bar 37: D-D-D as three tutti hits, then the turn
    b = 36
    cue(36, "THREE TUTTI HITS on the hook's head (D-D-D), then the turn F-E-D-C#")
    groove(b, 3, None, None, kick_on=True, darb_kind="fill")
    for s in (0, 3, 6):
        accent(t_of(b, s), "hit", "tutti hit (hook head)", 1.0)
        stabs(b, steps=[s], vel=1.0, register="master", length=1.2)
        _bnote(b, s, 2, D2, 1.0, False)
    mando(b, [(0, 2, D5, ">"), (3, 2, D5, ">"), (6, 2, D6, ">"), (8, 2, F5), (10, 1, E5), (11, 1, D5), (12, 4, Cs5, "t")],
          1.05, octave=0.6, label="mandolin (last hook)")
    acc(b, [(0, 2, D5), (3, 2, D5), (6, 2, D5), (8, 2, F5), (10, 1, E5), (11, 1, D5), (12, 4, Cs5)], 0.9, register="master")
    fid(b, [(8, 2, F5), (10, 1, E5), (11, 1, D5), (12, 4, Cs5)], 0.7, tr=12)
    bass_notes(b, [(8, 4, A1), (12, 4, A1)], 1.0)
    snare_build(b, 8, 16, 0.8)
    # the final hit (bar 38 downbeat) rings out
    section(37, "end", "final D-minor hit and ring-out")
    cue(37, "FINAL HIT: D minor tutti, boom, bell; one last clock tick in the ring-out")
    accent(END_HIT, "final", "final D-minor hit", 1.0)
    T["kick"].add(_KK["kl"] * 1.1, END_HIT, 1.0, 0.0); KICKS.append((END_HIT, 1.1)); ev("kick", END_HIT)
    boom(37, 0, 1.1); crash(37, 0, 0.6); bell(37, 0, "D4", 0.9)
    T["mando"].add(TI.mandolin(D5, 1.1, 1.05, trem=True, seed=seed(), chord=[D4, A4, D5], ring=0.5), END_HIT, 1.0, 0.0)
    T["acc_st"].add(TI.accordion([D3, A3, D4, F4, A4, D5], 0.9, 1.0, "master", seed=seed(), release=0.3), END_HIT, 1.0, -0.1)
    T["mando2"].add(TI.mandolin(D4, 1.1, 0.9, trem=True, seed=seed(), ring=0.5), END_HIT + 0.004, 0.5, 0.35)
    _bnote(37, 0, 6, D2, 1.1, False)
    clap(37, [0], 1.0, 0.6)
    T["tamb"].add(TI.sample("t_big", seed=seed()), END_HIT, 0.8, 0.2)
    cast(37, 0, 0.8, roll_=3)
    MELODY.append(dict(time=round(END_HIT, 4), dur=1.1, midi=D5, note="D5", bar=38, step=0,
                       instrument="mandolin (final hit)", tremolo=True))
    ev("melody_note", END_HIT); ev("final_hit", END_HIT)
    tick(37, 8, "tick", 0.5, 0.0)
    accent(t_of(37, 8), "final_tick", "one quiet clock tick in the ring-out (the family is still awake)", 0.6)
    render_voices()
    return T
