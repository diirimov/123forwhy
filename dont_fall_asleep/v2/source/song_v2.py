"""
DON'T FALL ASLEEP -- V2 "Dark steppe rave".  Score and arrangement.

A Kazakh kuy played on a tokpe dombra, turned into a 140 BPM dance track.  The dombra drives the groove; a qyl-qobyz
answers it; a dauylpaz kettle drum rides on top of a four-on-the-floor kick.

140 BPM, 4/4, D minor pentatonic (D F G A C) over a D drone, with E and B-flat as passing colours.  The dombra
is tuned D3-G3 (a fourth, the most common Kazakh tuning).  The open D string is the drone under everything.  The
harmony moves only in the bass: D, B-flat, C, F.  It never uses a C-sharp leading tone or augmented seconds.
37 bars = 63.429 s, plus the final ring.

THE HOOK -- "Oyan!" ("Wake up!"), two bars of 16th steps on the dombra's top string over the open D drone.
Every 16th is a stroke, down on even steps and up on odd steps:

  bar A (call):   D4> D4  D4  A4> | A4  x   G4  F4  | G4> G4  D4  x   | F4  G4  A4> A4
  bar B (answer): D4> D4  D4  C5> | C5  x   A4  G4  | A4> G4  F4  G4  | D4> D4  x   C4

  (> = accent, x = palm chop)

  Three repeated strokes on the drone note, then a leap that lands a 16th early (step 3, the off-beat 16th of
  beat 1): up a fifth to A in the call and up a seventh to C in the answer.  Then it falls back through the
  pentatonic.  The rhythm of the accents (steps 0 . . 3 . . . . 8 . . . . . 14 / 0 . . 3 . . . . 8 . . . 12) is
  the signature.  It stays the same every time the hook comes back, while the notes after the leap change.

The other two hook candidates that were developed (see hooks.py and README) are reused as material:
  * "Tort ayaq" (the quartal hook): D-G-A fourth leaps.  It became the 'gallop' counter-riff of the
    rhythm dombras.
  * "Agyn" (the bariolage run): a descending run that alternates with the open D string.  It became the fast
    variations (bars 9-16) and the finale runs.
"""
import numpy as np
from collections import defaultdict
import dsp as D
from dsp import SR
import instruments as I
import yf_inst as Y
import kz_inst as K
import samples as S

BPM = 140.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
NBARS = 37
LENGTH = NBARS * BAR                 # 63.429 s
TAIL = 3.0                           # the last strike rings out
N = int(round((LENGTH + TAIL + 1.0) * SR))
SWING = 0.52                         # percussion: a light gallop lilt

NOTES = {}
for o in range(0, 8):
    for nm, pc in (("C", 0), ("Cs", 1), ("Db", 1), ("D", 2), ("Ds", 3), ("Eb", 3), ("E", 4), ("F", 5), ("Fs", 6),
                   ("Gb", 6), ("G", 7), ("Gs", 8), ("Ab", 8), ("A", 9), ("As", 10), ("Bb", 10), ("B", 11)):
        NOTES[f"{nm}{o}"] = 12 * (o + 1) + pc
globals().update(NOTES)

DOM_TUNING = (D3, G3)       # main dombra (bottom, top)
PRIMA_TUNING = (D4, G4)     # prima dombra: an octave higher


def nm2m(s):
    s = s.replace("#", "s")
    return NOTES[s]


# =================================================================== HOOKS (token bars, see parse_bar)
# token: [prefix][note][suffix]   note = Bb4 / C5 ...   'x' = palm chop   '-' = no stroke (let ring)
#   prefix: '~' slide into the note,  '^' kagys flick (two quick strokes before),  '!' top string only,
#           'o' (alone) = open bottom string only (bariolage)
#   suffix: '>' accent, '.' ghost
HOOK_A1 = "D4> D4 D4 A4> A4 x G4 F4. G4> G4. D4 x F4 G4. A4> A4."
HOOK_A2 = "D4> D4 D4 C5> C5 x A4 G4. A4> G4. F4 G4. D4> D4. x C4"
# development of the same cell (the leap goes higher / the fall changes)
HOOK_A3 = "D4> D4 D4 D5> D5 x C5 A4. C5> A4. G4 x A4 C5. D5> C5."
HOOK_A4 = "A4> G4 F4 G4> G4 x F4 E4. D4> D4. D4 x ^D4> x ^D4> C4"
HOOK_A2_OPEN = "D4> D4 D4 C5> C5 x A4 G4. A4> G4. F4 G4. A4> A4. x A4."   # answer left open (for the call/response)
# finale: the hook with flicks on every accent
HOOK_F1 = "^D4> D4 D4 ^A4> A4 x G4 F4. ^G4> G4. D4 x F4 G4. ^A4> A4."
HOOK_F2 = "^D4> D4 D4 ^C5> C5 x A4 G4. ^A4> G4. F4 G4. ^D4> D4. x C4"
HOOK_F3 = "^D4> D4 D4 ^D5> D5 x C5 A4. ^C5> A4. G4 x A4 C5. ^D5> C5."
HOOK_F4 = "^A4> G4 F4 ^G4> G4 x F4 E4. ^D4> D4. D4 x ^D4> x ^D4> D4."

# Candidate B: "Tort ayaq" (quartal leaps D-G-A: the dombra's own open fourth, pushed up the neck)
HOOK_B1 = "D4> G4 D4 A4> D4 G4 x A4 D4> G4 D4 A4> x C5 A4 G4"
HOOK_B2 = "D4> G4 D4 A4> D4 G4 x C5 A4> G4 F4 G4> x F4 D4. D4"
# Candidate C: "Agyn" (the torrent: a descending run on the top string interleaved with the open D -- bariolage)
HOOK_C1 = "!D5> o !C5 o !A4> o !G4 o !A4> o !G4 o !F4> o !D4 o"
HOOK_C2 = "!G4> o !A4 o !C5> o !D5 o !C5> o !A4 o !G4> o !F4 o"
# runs used in the variations / finale
RUN_DOWN = "!D5> o !C5 o !A4 o !G4 o !F4> o !G4 o !A4 o !C5 o"
RUN_UP = "!D4> o !F4 o !G4 o !A4 o !C5> o !D5 o !F5 o !G5> -"
RUN_UP2 = "!A4> o !C5 o !D5 o !F5 o !G5> o !F5 o !G5> - x -"
# gallop strumming (rhythm dombra / drone): tokens are dyad names resolved per bar
GALLOP = "R> - R R R> - R R R> - R R R> - R R"        # da--di-di per beat (the horse gallop)
CHOP16 = "R> x R x R> x R R. R> x R x R> R. x R"
DRIVE16 = "R> R. R R. R> R. R R. R> R. R R. R> R. R R."
STAB = "R> x - - - - - - - - - - - - - -"

HOOKS = {"A": (HOOK_A1, HOOK_A2), "B": (HOOK_B1, HOOK_B2), "C": (HOOK_C1, HOOK_C2)}

# =================================================================== harmony (bass roots per bar)
# 'D' = D minor drone, 'Bb' = B-flat (VI), 'C' = C (VII), 'F' = F (III), 'G' = G (IV, dorian colour)
ROOT = {"D": D2, "Bb": Bb1, "C": C2, "F": F2, "G": G1, "A": A1}
DYAD_TOP = {"D": A3, "Bb": Bb3, "C": C4, "F": A3, "G": G3, "A": A3}    # rhythm dombra top-string note over drone D3
HARM = {}


def harm(bar0, seq):
    for i, h in enumerate(seq):
        HARM[bar0 + i] = h


harm(0, ["D", "D"])
harm(2, ["D", "D", "Bb", "C", "D", "D"])                         # groove
harm(8, ["D", "D", "Bb", "C", "D", "F", "Bb", "C"])               # variations
harm(16, ["Bb", "C", "D", "D", "Bb", "C", "F", "C"])              # call & response
harm(24, ["D", "D", "Bb", "C", "D", "D", "Bb", "C"])              # return
harm(32, ["D", "D", "Bb", "C", "D"])                              # finale


# =================================================================== grid / tracks / logging
def t_of(bar, step=0.0, swing=False):
    st = float(step)
    if swing:
        pair = np.floor(st / 2); r = st - 2 * pair
        frac = r * SWING if r <= 1 else SWING + (r - 1) * (1 - SWING)
        st = (pair + frac) * 2
    return bar * BAR + st * S16


def hum_t(sd=0.003):
    return D.rng().normal(0, sd)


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


NAMES = ["dombra", "prima", "dombra_rh", "kobyz", "shankobyz", "bass", "kick", "clap", "snare", "hats",
         "dauylpaz", "dangyra", "asatayak", "shaker", "toms", "cym", "fx", "wind"]
T = {}
SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS = [], [], [], [], [], []
EVENTS = defaultdict(list)
DOM, PRIMA, RH, KOB, BASSN, JAW = [], [], [], [], [], []
NOTE_LOG = defaultdict(list)


def reset():
    T.clear()
    for L in (SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS, DOM, PRIMA, RH, KOB, BASSN, JAW):
        L.clear()
    EVENTS.clear()
    NOTE_LOG.clear()
    D.reseed(2013)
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


def gap(bar, s0, s1, keep=("kick", "hats", "fx", "wind", "dauylpaz", "cym"), label="stop"):
    GAPS.append((t_of(bar, s0), t_of(bar, s1), tuple(keep)))


def nlog(part, t, dur, m, v):
    NOTE_LOG[part].append((round(float(t), 5), round(float(dur), 5), int(m), float(min(1.0, max(0.0, v)))))


def D_NAME(m):
    nm = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"][m % 12]
    return f"{nm}{m // 12 - 1}"


# =================================================================== dombra writing
VEL = {">": 1.0, "": 0.66, ".": 0.4}


def parse_bar(tokens):
    """-> list of per-step dicts (or None for '-')"""
    out = []
    for tk in tokens.split():
        if tk == "-":
            out.append(None); continue
        d = dict(acc="", pre="", note=None, kind="note")
        while tk and tk[0] in "~^!":
            d["pre"] += tk[0]; tk = tk[1:]
        if tk and tk[-1] in ">.":
            d["acc"] = tk[-1]; tk = tk[:-1]
        if tk == "x":
            d["kind"] = "chop"
        elif tk == "o":
            d["kind"] = "open"
        elif tk.startswith("R"):
            d["kind"] = "dyad"
        else:
            d["note"] = nm2m(tk)
        out.append(d)
    assert len(out) == 16, (tokens, len(out))
    return out


def dombra_bar(bar, tokens, lst=None, vel=1.0, tr=0, melody_log=True, part="dombra", hum=0.003, rh_root=None,
               steps=None):
    """write one bar of tokens into a dombra event list.  tr: transpose (semitones) for the top string;
    rh_root: harmony name for 'R' dyad tokens.  steps: only these steps."""
    lst = DOM if lst is None else lst
    cells = parse_bar(tokens)
    top_prev = None
    for s, c in enumerate(cells):
        if c is None or (steps is not None and s not in steps):
            continue
        t = max(0.0006, t_of(bar, s) + hum_t(hum))
        v = VEL[c["acc"]] * vel
        dr = "d" if (s % 2 == 0 or c["acc"] == ">") else "u"
        if c["kind"] == "chop":
            lst.append(dict(t=t, top=None, bot=None, v=0.62 * vel, dir=dr, mute=1.0))
            ev(part + "_chop", t)
            continue
        if c["kind"] == "open":
            lst.append(dict(t=t, top=None, bot=None, v=v * 0.85, dir="b"))
            continue
        if c["kind"] == "dyad":
            h = rh_root or HARM.get(bar, "D")
            top = DYAD_TOP[h] + tr
            lst.append(dict(t=t, top=top, bot=None, v=v, dir=dr))
            continue
        top = c["note"] + tr
        e = dict(t=t, top=top, bot=None, v=v, dir="t" if "!" in c["pre"] else dr)
        if "~" in c["pre"]:
            e["slide_ms"] = 60.0
        if "^" in c["pre"]:
            # kagys flick: two very quick strokes (up, down) leading into the accent
            for k, (dt, dd) in enumerate(((-0.044, "d"), (-0.022, "u"))):
                if t + dt > 0:
                    lst.append(dict(t=t + dt, top=top, bot=None, v=0.36 * vel, dir=dd))
        lst.append(e)
        if melody_log and c["acc"] == ">" and part in ("dombra", "prima"):
            MELODY.append(dict(time=round(t_of(bar, s), 4), midi=int(top), note=D_NAME(int(top)), part=part))
            ev(part + "_accent", t_of(bar, s))
        top_prev = top


def lead(bar, tokens, vel=1.0, prima=0.0, prima_tok=None):
    """the hook on the main dombra; prima > 0 doubles it an octave up on the prima dombra"""
    dombra_bar(bar, tokens, DOM, vel)
    if prima:
        dombra_bar(bar, prima_tok or tokens, PRIMA, vel * prima, tr=12, part="prima", melody_log=False)
    cue_hook = tokens


def rhythm(bar, pattern=GALLOP, vel=1.0, steps=None):
    """the two rhythm dombras (left/right takes are rendered from this one list)"""
    dombra_bar(bar, pattern, RH, vel, part="dombra_rh", melody_log=False, steps=steps)


# =================================================================== kobyz writing
def kob(bar, step, dur, note, v=0.85, **opts):
    m = nm2m(note) if isinstance(note, str) else note
    t = t_of(bar, step) - 0.012          # the bow speaks a hair before the beat
    KOB.append((t, dur * S16, m, v, opts))
    MELODY.append(dict(time=round(t_of(bar, step), 4), midi=int(m), note=D_NAME(int(m)), part="kobyz"))
    ev("kobyz_note", t_of(bar, step))


def kob_line(bar, spec, v=0.85):
    """spec: 'step:dur:note[:opt...]' items separated by spaces; opts: g=glide s, f=flip, a=accent, sc=scoop"""
    for item in spec.split():
        parts = item.split(":")
        st, du, note = float(parts[0]), float(parts[1]), parts[2]
        o = {}
        for p in parts[3:]:
            k, val = p.split("=")
            o[{"g": "glide", "f": "flip", "a": "accent", "sc": "scoop"}[k]] = float(val)
        b = bar + int(st // 16)
        kob(b, st % 16, du, note, v, **o)


# =================================================================== kits
KIT = {}


def kits():
    if KIT:
        return KIT
    P = "Membranophones/Struck Membranophones/"
    Q = "Idiophones/Struck Idiophones/"
    Kt = KIT
    Kt["clap"] = S.kit(Q + "Claps/SoloClap_*.wav")
    Kt["snare"] = S.kit(P + "Snare Drum, Modern 1/Snare2_HitSN_v5_*.wav") + S.kit(P + "Snare Drum, Modern 1/Snare2_HitSN_v7_*.wav")
    Kt["frameL"] = S.kit(P + "Frame Drum/HDrumL_Hit_v3_*.wav") + S.kit(P + "Frame Drum/HDrumL_Hit_v2_*.wav")
    Kt["frameS"] = S.kit(P + "Frame Drum/HDrumS_Hit_v3_*.wav") + S.kit(P + "Frame Drum/HDrumS_Hit_v2_*.wav")
    Kt["frameSm"] = S.kit(P + "Frame Drum/HDrumS_HitMuted_v2_*.wav") + S.kit(P + "Frame Drum/HDrumS_HitMuted_v3_*.wav")
    Kt["shaker"] = S.kit(Q + "Shaker, Small/Mid_ShakerLowFaster_*.wav") + S.kit(Q + "Shaker, Small/Mid_ShakerDouble_*.wav")
    Kt["tamb"] = S.kit(Q + "Tambourine 1/Tamb1_Hit_*.wav")
    Kt["sleigh"] = S.kit(Q + "Sleigh Bells/Sleighbells_Hit_*.wav")
    Kt["tomH"] = S.kit(P + "Tom 1/Mallet/TomH_HitM_v4_*.wav") + S.kit(P + "Tom 1/Mallet/TomH_HitM_v3_*.wav")
    Kt["tomL"] = S.kit(P + "Tom 2/Mallet/TomL_HitM_v4_*.wav") + S.kit(P + "Tom 2/Mallet/TomL_HitM_v3_*.wav")
    Kt["timp"] = S.kit(P + "Timpani 1/Hit/Timpani1_Hit_v4*.wav")
    Kt["crash"] = S.kit(Q + "Suspended Cymbal 1/susCymb1_hit_f1.wav")
    Kt["swell"] = S.kit(Q + "Suspended Cymbal 1/susCymb1_cresc_1.5s.wav")
    Kt["hatC"] = S.kit(Q + "Hi-Hat Cymbal/HiHat_HitC_v3_*.wav") + S.kit(Q + "Hi-Hat Cymbal/HiHat_HitC_v4_*.wav")
    Kt["hatCs"] = S.kit(Q + "Hi-Hat Cymbal/HiHat_HitC_v1_*.wav") + S.kit(Q + "Hi-Hat Cymbal/HiHat_HitC_v2_*.wav")
    Kt["hatO"] = S.kit(Q + "Hi-Hat Cymbal/HiHat_HitO_*.wav") + S.kit(Q + "Hi-Hat Cymbal/HiHat_HitLoose_*.wav")
    for k, v in Kt.items():
        if not v:
            raise RuntimeError(f"empty kit {k}")
        Kt[k] = [x / (np.abs(x).max() + 1e-9) for x in v]
    return Kt


def hit(trk, kitname, t, vel=1.0, pan=0.0, dur=None, pitch=0.0, idx=None, lpf=None, hpf=None):
    Kk = kits()[kitname]
    x = Kk[D.rng().integers(len(Kk)) if idx is None else idx % len(Kk)]
    if dur is not None:
        n = min(len(x), int(dur * SR))
        x = x[:n].copy()
        r = min(n, int(0.03 * SR))
        x[-r:] *= (np.linspace(1, 0, r)[:, None] if x.ndim == 2 else np.linspace(1, 0, r))
    if pitch:
        rr = 2 ** (pitch / 12)
        x = np.stack([D.resample_play(x[:, c], rr) for c in range(2)], 1) if x.ndim == 2 else D.resample_play(x, rr)
    if lpf:
        x = D.lp(x, lpf)
    if hpf:
        x = D.hp(x, hpf)
    v = vel * D.rng().uniform(0.93, 1.04)
    nlog("perc:" + kitname, t, 0.1, 0, v)
    T[trk].add(x, t + hum_t(0.0012), v, pan)


# =================================================================== drums
_KICK = {}


def kick_at(bar, steps, vel=1.0):
    if "k" not in _KICK:
        k = I.kick(1.0, tune=50.0, decay=0.2, click=1.2)
        r = int(0.0004 * SR)
        k[:r] *= np.linspace(0, 1, r)                     # 0.4 ms onset ramp: a punch, not a digital click
        _KICK["k"] = k
    for s in steps:
        t = t_of(bar, s)
        T["kick"].add(_KICK["k"] * vel, t, 1.0, 0.0)
        nlog("perc:kick", t, 0.1, 0, vel)
        KICKS.append((t, vel)); ev("kick", t)


def four(bar, vel=1.0, frm=0, upto=16, extra=()):
    kick_at(bar, [s for s in (0, 4, 8, 12) + tuple(extra) if frm <= s < upto], vel)


def claps(bar, vel=1.0, steps=(4, 12), snare=0.0):
    for s in steps:
        t = t_of(bar, s)
        hit("clap", "clap", t, vel, D.rng().uniform(-0.12, 0.12))
        hit("clap", "clap", t + 0.012, vel * 0.55, D.rng().uniform(-0.45, 0.45))
        if snare:
            hit("snare", "snare", t, snare, 0.0)
        ev("clap", t)


def hats(bar, vel=1.0, mode="off", frm=0, upto=16):
    """off: open hat on the off-beat 8ths (the rave lift); 16: closed 16ths + open off-beats"""
    for s in range(frm, min(16, upto)):
        t = t_of(bar, s, True)
        if s % 4 == 2:
            hit("hats", "hatO", t, vel * 0.8, 0.25, dur=0.16, lpf=11000)
            ev("hat_open", t)
        elif mode == "16":
            hit("hats", "hatC" if s % 2 == 0 else "hatCs", t, vel * (0.55 if s % 2 == 0 else 0.4), -0.2, dur=0.08,
                lpf=11000)
        elif mode == "8" and s % 2 == 0:
            hit("hats", "hatC", t, vel * 0.45, -0.2, dur=0.08, lpf=11000)


def shaker16(bar, vel=1.0, frm=0, upto=16):
    for s in range(frm, min(16, upto)):
        v = vel * (0.95 if s % 2 == 1 else 0.55) * (1.15 if s % 4 == 2 else 1.0)
        hit("shaker", "shaker", t_of(bar, s, True), v, -0.5)


def asatayak(bar, vel=1.0, steps=(2, 6, 10, 14)):
    """asatayak: the shaman's staff with metal rings, shaken on the off-beats"""
    for s in steps:
        hit("asatayak", "sleigh", t_of(bar, s, True), vel, -0.5, dur=0.25, lpf=8500)
        hit("asatayak", "tamb", t_of(bar, s, True) + 0.006, vel * 0.5, 0.5, dur=0.25, lpf=8500)


DAU_LOW, DAU_HI = 98.0, 165.0


def dau(t, vel=1.0, low=True, pan=-0.15):
    x = K.dauylpaz(vel=1.0, f0=DAU_LOW if low else DAU_HI, stick=1.0 if low else 1.2, edge=0.0 if low else 0.6,
                   seed=D.rng().integers(4))
    T["dauylpaz"].add(x, t + hum_t(0.0012), vel * D.rng().uniform(0.93, 1.03), pan if low else -pan)
    nlog("perc:dauylpaz_" + ("low" if low else "high"), t, 0.1, 0, vel)
    ev("dauylpaz_low" if low else "dauylpaz_high", t)


DAU_PATTERNS = {
    # (step, low?, vel)
    "signal": [(0, 1, 1.0), (3, 1, 0.8), (8, 1, 0.9), (14, 0, 0.7)],                      # follows the hook accents
    "gallop": [(0, 1, 1.0), (2, 0, 0.55), (3, 0, 0.7), (4, 1, 0.8), (6, 0, 0.55), (7, 0, 0.7), (8, 1, 0.95),
               (10, 0, 0.55), (11, 0, 0.7), (12, 1, 0.8), (14, 0, 0.6), (15, 0, 0.75)],
    "drive": [(0, 1, 1.0), (3, 1, 0.75), (6, 0, 0.7), (8, 1, 0.9), (10, 0, 0.6), (11, 1, 0.7), (14, 0, 0.75),
              (15, 0, 0.6)],
    "war": [(0, 1, 1.0), (2, 1, 0.6), (3, 1, 0.8), (6, 1, 0.8), (8, 1, 1.0), (10, 1, 0.6), (11, 1, 0.8),
            (12, 0, 0.8), (13, 0, 0.6), (14, 0, 0.9), (15, 0, 0.7)],
}


def dau_bar(bar, pattern="gallop", vel=1.0, frm=0, upto=16):
    for s, lo, v in DAU_PATTERNS[pattern]:
        if frm <= s < upto:
            dau(t_of(bar, s, True), vel * v, bool(lo))


def dau_roll(bar, s0, s1, v0=0.3, v1=1.0, rate=1.0):
    """a dauylpaz roll (alternating sticks) from step s0 to s1 (rate 1 = 16ths, 0.5 = 32nds)"""
    st = s0; i = 0
    while st < s1 - 1e-6:
        frac = (st - s0) / max(1e-9, s1 - s0)
        dau(t_of(bar, st), v0 + (v1 - v0) * frac ** 1.3, low=(i % 2 == 0))
        st += rate; i += 1
    ev("dauylpaz_roll", t_of(bar, s0))
    accent(t_of(bar, s0), "fill", "dauylpaz roll", 0.7)


def dangyra(bar, vel=1.0, upto=16):
    """dangyra (shaman's frame drum): low open strokes on the beats' off-16ths, muted slaps between"""
    for s in range(min(16, upto)):
        t = t_of(bar, s, True)
        if s in (2, 10):
            hit("dangyra", "frameL", t, vel * 0.8, -0.3)
        elif s in (6, 14):
            hit("dangyra", "frameS", t, vel * 0.75, 0.3)
        elif s % 2 == 1:
            hit("dangyra", "frameSm", t, vel * 0.32, 0.35)


def snare_roll(bar, s0, s1, v0=0.2, v1=1.0):
    st = s0
    while st < s1:
        frac = (st - s0) / max(1e-9, (s1 - s0))
        hit("snare", "snare", t_of(bar, st), v0 + (v1 - v0) * frac ** 1.4, 0.1)
        st += 0.5 if frac > 0.5 else 1.0
    ev("snare_roll", t_of(bar, s0))


def tom_fill(bar, steps, vel=1.0):
    seq = ["tomH", "tomH", "tomL", "tomL", "tomH", "tomL"]
    for i, s in enumerate(steps):
        k = seq[i % len(seq)]
        hit("toms", k, t_of(bar, s), vel * (0.8 + 0.2 * i / max(1, len(steps) - 1)), 0.3 if k == "tomH" else -0.3)
    ev("tom_fill", t_of(bar, steps[0]))
    accent(t_of(bar, steps[0]), "fill", "tom fill", 0.7)


def crash(bar, s=0, vel=1.0):
    hit("cym", "crash", t_of(bar, s), vel, 0.2, dur=2.5, lpf=9000)
    ev("crash", t_of(bar, s))


def swell_into(bar, s=0, vel=1.0):
    x = kits()["swell"][0]
    a = np.abs(x).max(axis=1) if x.ndim == 2 else np.abs(x)
    pk = int(np.argmax(a))
    T["cym"].add(D.lp(x[:pk + int(0.03 * SR)], 8000), t_of(bar, s) - pk / SR, vel, -0.2)
    ev("swell", t_of(bar, s) - pk / SR)


def impact(bar, s=0, vel=1.0, label="impact"):
    T["fx"].add(K.boom(vel, seed=bar), t_of(bar, s), 1.0, 0.0)
    hit("toms", "timp", t_of(bar, s), 0.5 * vel, 0.0)
    ev("impact", t_of(bar, s))
    accent(t_of(bar, s), label, "sub impact + kettle drum", 1.0)


def riser(bar, s0, bar1, s1, vel=1.0):
    t0 = t_of(bar, s0); dur = t_of(bar1, s1) - t0
    T["fx"].add(Y.riser(dur, vel, f1=4500.0, tone_from=50), t0, 1.0, 0.0)
    ev("riser", t0)


# =================================================================== bass
BPAT = {   # (step, len, interval, vel, slide)
    "bounce": [(2, 2, 0, 1.0, 0), (6, 2, 0, 1.0, 0), (10, 2, 0, 1.0, 0), (14, 1, 12, 0.85, 0), (15, 1, 0, 0.7, 1)],
    "push": [(2, 2, 0, 1.0, 0), (5, 1, 0, 0.6, 0), (6, 2, 0, 1.0, 0), (10, 2, 0, 1.0, 0), (13, 1, 7, 0.7, 0),
             (14, 2, 12, 0.9, 1)],
    "gallop": [(2, 1, 0, 1.0, 0), (3, 1, 0, 0.75, 0), (6, 1, 0, 1.0, 0), (7, 1, 0, 0.75, 0), (10, 1, 0, 1.0, 0),
               (11, 1, 0, 0.75, 0), (14, 1, 12, 0.85, 0), (15, 1, 0, 0.75, 1)],
    "drive": [(1, 1, 0, 0.55, 0), (2, 1, 0, 1.0, 0), (3, 1, 0, 0.7, 0), (5, 1, 0, 0.55, 0), (6, 1, 0, 1.0, 0),
              (7, 1, 12, 0.7, 0), (9, 1, 0, 0.55, 0), (10, 1, 0, 1.0, 0), (11, 1, 0, 0.7, 0), (13, 1, 0, 0.55, 0),
              (14, 1, 12, 0.9, 0), (15, 1, 10, 0.7, 1)],
    "stab": [(0, 2, 0, 1.0, 0)],
}


def bass(bar, kind="bounce", vel=1.0, frm=0, upto=16, root=None):
    r = ROOT[root or HARM.get(bar, "D")]
    for s, l, iv, v, sl in BPAT[kind]:
        if frm <= s < upto:
            BASSN.append((t_of(bar, s), l * S16 * 0.86, r + iv, vel * v, sl))
    ev("bass_bar", t_of(bar))


# =================================================================== shankobyz (jaw harp)
JAW_PAT = [(0, 4), (3, 4), (6, 6), (8, 4), (11, 3, 4), (14, 8, 6)]


def jaw(bar, vel=1.0, pat=JAW_PAT):
    for p in pat:
        s, h = p[0], p[1]
        JAW.append((t_of(bar, s, True), h, vel * (1.0 if s in (0, 8) else 0.75)) + ((p[2],) if len(p) > 2 else ()))
    ev("shankobyz_bar", t_of(bar))


# =================================================================== ARRANGEMENT
def groove(b, kick=1.0, clap=0.9, hat=1.0, hatmode="off", dau=None, dauv=1.0, asa=0.0, shk=0.0, dang=0.0,
           bass_kind="bounce", bassv=1.0, snare=0.0):
    four(b, kick)
    if clap:
        claps(b, clap, snare=snare)
    if hat:
        hats(b, hat, hatmode)
    if dau:
        dau_bar(b, dau, dauv)
    if asa:
        asatayak(b, asa)
    if shk:
        shaker16(b, shk)
    if dang:
        dangyra(b, dang)
    if bass_kind:
        bass(b, bass_kind, bassv)


def arrange():
    reset()
    kits()
    # ---------------------------------------------------------------- 0-3.4 s: the hook, alone, instantly
    section(0, "intro_hook", "The dombra plays the 'Oyan!' hook from the very first stroke, with the dauylpaz "
                             "kettle drum on its accents and wind behind it.  A dauylpaz roll and a riser lead into the drop at 3.43 s.")
    cue(0, "0.000 s: first dombra stroke (D-D-D, then the leap to A at 0.32 s); dauylpaz on the accents")
    lead(0, HOOK_A1, 0.95)
    lead(1, HOOK_A2, 0.95)
    dau_bar(0, "signal", 0.9)
    dau_bar(1, "signal", 0.9, upto=8)
    dau_roll(1, 8, 16, 0.25, 0.95, rate=0.5)
    asatayak(0, 0.45); asatayak(1, 0.55)
    four(1, 0.5, frm=8)                                       # a muffled pulse sneaks in before the drop
    riser(1, 0, 2, 0, 0.6)
    swell_into(2, 0, 0.6)
    T["wind"].add(K.wind(LENGTH + 2, 1.0, seed=5), 0.0, 1.0)

    # ---------------------------------------------------------------- 3.4-13.7 s: the groove
    section(2, "groove", "The drop: four-on-the-floor kick, claps, off-beat open hats and a bouncing off-beat bass. "
                         "The dauylpaz plays a gallop, the rhythm dombras strum left and right, and the hook runs a "
                         "4-bar period (call, answer, higher call, falling answer).")
    crash(2, 0, 0.9); impact(2, 0, 0.9, "drop")
    cue(2, "3.429 s: DROP - kick, bass, claps, hats, dauylpaz gallop all in")
    period = [HOOK_A1, HOOK_A2, HOOK_A3, HOOK_A4]
    for i, b in enumerate(range(2, 8)):
        groove(b, hat=0.9, dau="gallop", dauv=0.75, asa=0.35 if b >= 4 else 0.0, shk=0.0 if b < 4 else 0.4,
               bass_kind="bounce" if b < 6 else "push")
        lead(b, period[i % 4], 1.0, prima=0.0 if b < 6 else 0.55)
        rhythm(b, GALLOP, 0.55 if b < 4 else 0.7)
        if b >= 4:
            jaw(b, 0.7)
    cue(4, "6.857 s: higher call (the leap goes to D5); shaker, asatayak jingles and the jaw harp come in")
    cue(6, "10.286 s: the prima dombra doubles the hook an octave up; the bass switches to the 'push' pattern")
    accent(t_of(4, 3), "hook_peak", "the hook's leap to D5", 0.8)
    # bar 4 (5.1 s): the answer bar gets a pickup -- rhythm dombras flick, dauylpaz double strokes
    cue(3, "5.143 s: answer bar - dauylpaz pickup (steps 12-15), rhythm dombras flick into the higher call")
    dau_roll(3, 12, 16, 0.35, 0.85, rate=1.0)
    dombra_bar(3, "- - - - - - - - - - - - ^D4> x ^D4> x", RH, 0.6, melody_log=False)
    tom_fill(7, [12, 13, 14, 15], 0.75)
    dau_roll(7, 12, 16, 0.4, 1.0, rate=0.5)

    # ---------------------------------------------------------------- 13.7-27.4 s: faster variations, accents
    section(8, "variations", "Faster melodic variations: the hook with kagys flicks on its accents, then 'Agyn' "
                             "bariolage runs that alternate with the open D string, then stop-hits (the band "
                             "stabs and leaves gaps while the kick and dauylpaz keep going), then runs up the neck.")
    crash(8, 0, 0.8); impact(8, 0, 0.7, "section")
    cue(8, "13.714 s: VARIATIONS - the hook with kagys flicks; closed 16th hats")
    for b in range(8, 16):
        groove(b, hat=1.0, hatmode="16", dau="drive" if b < 12 else "war", dauv=0.8, asa=0.35,
               shk=0.4 if b >= 11 else 0.0, dang=0.55 if b >= 9 else 0.0, bass_kind="gallop" if b < 12 else "drive")
        rhythm(b, CHOP16 if b < 12 else DRIVE16, 0.62)
    lead(8, HOOK_F1, 1.0, prima=0.5)
    lead(9, HOOK_F2, 1.0, prima=0.5)
    cue(9, "15.429 s: the dangyra frame drum enters; a first distant kobyz cry (D5 sliding to C5)")
    kob_line(9, "0:6:D5:a=0.7:f=0.4 6:8:C5:g=0.18", 0.55)
    accent(t_of(9, 0), "kobyz_teaser", "first kobyz cry", 0.5)
    cue(10, "17.143 s: 'Agyn' - bariolage runs (top-string notes alternating with the open D)")
    cue(11, "18.857 s: the run turns upward; shaker 16ths join")
    lead(10, HOOK_C1, 1.0, prima=0.45)
    lead(11, HOOK_C2, 1.0, prima=0.45)
    # stop-hits: bar 12 -- the band stabs on 0, 3, 6 then a gap; the dombra answers alone
    cue(12, "20.571 s: STOP-HITS - band stabs on steps 0/3/6 (D), gap, the dombra alone; kick never stops")
    for s in (0, 3, 6):
        accent(t_of(12, s), "stop_hit", "band stab", 1.0)
        dau(t_of(12, s), 1.0, True)
        hit("toms", "timp", t_of(12, s), 0.5, 0.0)
        ev("stop_hit", t_of(12, s))
    gap(12, 7, 16, keep=("kick", "hats", "dauylpaz", "fx", "wind", "dombra", "prima", "cym"))
    lead(12, "D4> x x D4> x x D4> x A4 G4 F4 G4 A4> C5 A4 G4", 1.0, prima=0.5)
    lead(13, HOOK_A2, 1.0, prima=0.5)
    impact(12, 0, 0.8, "stop_hit")
    crash(13, 0, 0.6)
    cue(14, "24.000 s: runs up the neck (D4 -> G5) into the call-and-response")
    lead(14, RUN_UP, 1.0, prima=0.45)
    lead(15, RUN_UP2, 1.0, prima=0.4)
    accent(t_of(15, 8), "hook_peak", "the run peaks on G5 (G6 on the prima)", 0.9)
    snare_roll(15, 4, 16, 0.15, 0.85)
    riser(14, 8, 16, 0, 0.7)

    # ---------------------------------------------------------------- 27.4-41.1 s: dombra / kobyz call & response
    section(16, "call_response", "Dombra and kobyz in call and response over uninterrupted drums.  Each instrument "
                                 "takes a whole bar for the first four bars, then half bars; in the last two bars "
                                 "they overlap and meet in unison.  The kobyz scoops and slides, and its "
                                 "overtones 'whistle' on the high answers.")
    crash(16, 0, 0.8); impact(16, 0, 0.8, "section")
    cue(16, "27.429 s: CALL - dombra (bar 17) / ANSWER - kobyz (bar 18) ...")
    for b in range(16, 24):
        groove(b, hat=0.9, hatmode="off", dau="gallop", dauv=0.7, asa=0.4, dang=0.6,
               bass_kind="bounce" if b < 20 else "push", bassv=0.95)
        jaw(b, 0.8 if b < 20 else 0.6)
    # whole-bar exchanges
    lead(16, HOOK_A1, 1.0)
    rhythm(16, GALLOP, 0.5)
    rhythm(17, CHOP16, 0.6); lead(17, "D4> x D4. x D4> x D4. x D4> x D4. x D4> x D4. x", 0.55)
    kob_line(17, "0:6:A4:a=0.8 6:4:C5:g=0.09 10:3:A4:g=0.06 13:3:G4:g=0.05", 0.9)
    cue(17, "29.143 s: kobyz answers - A4, slides up to C5, falls to G4")
    lead(18, HOOK_A3, 1.0)
    rhythm(18, GALLOP, 0.5)
    rhythm(19, CHOP16, 0.6); lead(19, "D4> x D4. x D4> x D4. x D4> x D4. x D4> x D4. x", 0.55)
    kob_line(19, "0:5:D5:a=0.9:f=0.7 5:3:C5:g=0.07 8:4:A4:g=0.08 12:2:G4:g=0.05 14:2:F4:g=0.05", 0.95)
    cue(19, "32.571 s: kobyz answers higher - D5 with the overtone 'whistle'")
    accent(t_of(19, 0), "kobyz_peak", "kobyz D5 with the overtone whistle", 0.8)
    # half-bar exchanges
    cue(20, "34.286 s: the exchange speeds up - half-bar calls and answers")
    for b in (20, 21):
        lead(b, "D4> D4 D4 A4> A4 x G4 F4. x - - - - - - -" if b == 20 else
             "D4> D4 D4 C5> C5 x A4 G4. x - - - - - - -", 1.0, prima=0.4)
        rhythm(b, GALLOP, 0.55)
        dombra_bar(b, "- - - - - - - - D4> x D4. x D4> x D4. x", DOM, 0.5, melody_log=False)
    kob_line(20, "8:4:A4:a=0.8 12:4:G4:g=0.06", 0.9)
    kob_line(21, "8:3:C5:a=0.8 11:3:A4:g=0.06 14:2:D5:g=0.08:f=0.5", 0.9)
    # overlap and unison
    cue(22, "37.714 s: kobyz holds a high D5 while the dombra runs underneath; they meet in unison")
    lead(22, RUN_DOWN, 1.0, prima=0.4)
    rhythm(22, DRIVE16, 0.55)
    kob_line(22, "0:12:D5:a=0.9:f=0.6 12:4:C5:g=0.1", 0.95)
    lead(23, HOOK_A4, 1.0, prima=0.5)
    rhythm(23, DRIVE16, 0.6)
    kob_line(23, "0:3:A4:a=0.8 3:3:G4 6:2:F4 8:4:D4:a=0.7 12:4:D4", 0.85)
    snare_roll(23, 8, 16, 0.15, 0.9)
    dau_roll(23, 12, 16, 0.4, 1.0, rate=0.5)
    swell_into(24, 0, 0.7)

    # ---------------------------------------------------------------- 41.1-54.9 s: the hook returns, richer
    section(24, "return", "The hook returns with more instruments: main and prima dombras in octaves, the "
                          "rhythm dombras, and the kobyz playing a long sliding counter-line beneath.  The "
                          "dauylpaz plays its war pattern, the hats play 16ths, and claps are doubled by snare.")
    crash(24, 0, 1.0); impact(24, 0, 1.0, "drop")
    cue(24, "41.143 s: RETURN - the hook in octaves (dombra + prima), kobyz counter-line, full drums")
    for i, b in enumerate(range(24, 32)):
        groove(b, hat=1.0, hatmode="16", dau="war" if b % 2 == 0 else "gallop", dauv=0.85, asa=0.45, shk=0.35,
               dang=0.5, bass_kind=("bounce", "push", "bounce", "drive")[i % 4], snare=0.35)
        lead(b, period[i % 4] if b < 28 else (HOOK_F1, HOOK_F2, HOOK_F3, HOOK_F4)[i % 4], 1.0, prima=0.6)
        rhythm(b, GALLOP if b < 28 else DRIVE16, 0.65)
        if b >= 28:
            jaw(b, 0.6)
    kob_line(24, "0:16:A4:a=0.6 16:12:C5:g=0.12 28:4:A4:g=0.08", 0.7)
    kob_line(26, "0:14:F4:a=0.6:g=0.1 14:2:G4:g=0.06 16:12:G4:a=0.5 28:4:E4:g=0.08", 0.7)
    cue(25, "44.357 s: a two-step breath - the band stops, the dombra flicks alone", 14)
    gap(25, 14, 16, keep=("kick", "dombra", "prima", "dauylpaz", "fx", "wind", "cym", "kobyz"))
    dau(t_of(25, 14), 0.9, True); dau(t_of(25, 15), 0.8, False)
    accent(t_of(25, 14), "stop", "two-step band stop (dombra alone)", 0.7)
    cue(26, "44.571 s: the kobyz counter-line drops to F4; the dauylpaz alternates war/gallop patterns")
    cue(28, "48.000 s: the hook with kagys flicks on every accent; the kobyz rises")
    kob_line(28, "0:8:D5:a=0.8:f=0.5 8:8:C5:g=0.1 16:16:A4:g=0.12", 0.8)
    kob_line(30, "0:12:F4:a=0.6 12:4:G4:g=0.08 16:8:A4:g=0.08 24:8:D5:g=0.25:f=0.6", 0.85)
    tom_fill(31, [8, 10, 12, 13, 14, 15], 0.8)
    dau_roll(31, 8, 16, 0.3, 1.0, rate=0.5)
    riser(30, 0, 32, 0, 0.8)
    snare_roll(31, 0, 16, 0.12, 0.9)

    # ---------------------------------------------------------------- 54.9-63.4 s: explosive finale
    section(32, "finale", "The explosive final dombra performance: the hook with flicks in octaves, then the "
                          "fastest bariolage runs with kagys flicks on the accents, then the hook's last "
                          "call and a tutti ending on D.  The dauylpaz plays its war pattern and rolls throughout.")
    crash(32, 0, 1.0); impact(32, 0, 1.0, "drop")
    cue(32, "54.857 s: FINALE - full power: flicked hook in octaves, dauylpaz war pattern")
    for b in range(32, 36):
        groove(b, kick=1.0, clap=1.0, hat=1.0, hatmode="16", dau="war", dauv=0.95, asa=0.55, shk=0.4, dang=0.6,
               bass_kind="drive", snare=0.45)
        rhythm(b, DRIVE16, 0.7)
        jaw(b, 0.55)
    lead(32, HOOK_F1, 1.05, prima=0.65)
    lead(33, HOOK_F2, 1.05, prima=0.65)
    cue(34, "58.286 s: the torrent - bariolage runs up and down the neck, kobyz cry above")
    lead(34, "!D5> o !C5 o !A4> o !G4 o !A4> o !C5 o !D5> o !F5 o", 1.05, prima=0.55)
    lead(35, "^G5> F5 D5 ^C5> C5 x A4 G4. ^A4> G4. F4 G4. ^D4> D4 ^D4> D4", 1.05, prima=0.6)
    kob_line(34, "0:8:D5:a=1.0:f=0.7 8:8:F5:g=0.12:f=0.8", 0.9)
    kob_line(35, "0:8:D5:g=0.1 8:8:A4:g=0.12", 0.85)
    accent(t_of(34, 0), "hook_peak", "the torrent: runs up the neck", 0.9)
    dau_roll(35, 12, 16, 0.5, 1.0, rate=0.5)
    snare_roll(35, 8, 16, 0.2, 1.0)
    # the last bar: tutti hit, the hook's tag, final D
    cue(36, "61.714 s: ENDING - tutti hit on D, the dombra's last 'Oyan!' tag, final strike at 62.786 s")
    four(36, 1.0, upto=12)
    claps(36, 1.0, steps=(4,))
    crash(36, 0, 1.0); impact(36, 0, 1.0, "ending")
    dau_bar(36, "signal", 1.0, upto=12)
    bass(36, "stab", 1.0)
    lead(36, "D4> D4 D4 A4> A4 x G4 F4. ^D4> - - - - - - -", 1.1, prima=0.7)
    dombra_bar(36, "R> - - - - - - - R> - - - - - - -", RH, 0.8, melody_log=False, rh_root="D")
    kob_line(36, "0:8:A4:a=0.9 8:24:D4:g=0.15", 0.9)
    kick_at(36, [8], 1.0)
    dau(t_of(36, 8), 1.0, True)
    hit("cym", "crash", t_of(36, 8), 0.9, -0.2, dur=3.0, lpf=9000)
    T["fx"].add(K.boom(0.7, length=2.5, seed=99), t_of(36, 8), 1.0, 0.0)
    BASSN.append((t_of(36, 8), 1.6, D2, 1.0, 0))
    accent(t_of(36, 8), "final_hit", "the final D (dombra, kobyz, bass, boom, crash)", 1.0)
    ev("final_hit", t_of(36, 8))

    render_lines()
    return T


# =================================================================== continuous instruments
def _phrases(items, gap_s, key=lambda q: q[0], end=lambda q: q[0] + q[1]):
    items = sorted(items, key=key)
    out, cur = [], []
    for it in items:
        if cur and key(it) - max(end(c) for c in cur) > gap_s:
            out.append(cur); cur = []
        cur.append(it)
    if cur:
        out.append(cur)
    return out


def _log_dombra(part, lst, tuning):
    cur = {"top": tuning[1], "bot": tuning[0]}
    for e in sorted(lst, key=lambda e: e["t"]):
        for k in ("bot", "top"):
            if e.get(k) is not None:
                cur[k] = e[k]
        ln = 0.05 if e.get("mute") else S16 * 1.6
        if e["dir"] in ("d", "u", "t"):
            nlog(part, e["t"], ln, cur["top"], e["v"])
        if e["dir"] in ("d", "u", "b"):
            nlog(part, e["t"], ln, cur["bot"], e["v"] * 0.9)


def render_lines():
    total = LENGTH + TAIL
    _log_dombra("dombra", DOM, DOM_TUNING)
    _log_dombra("prima_dombra", PRIMA, PRIMA_TUNING)
    _log_dombra("dombra_rhythm", RH, DOM_TUNING)
    for (t, d, m, v, o) in KOB:
        nlog("kobyz", t, d, m, v)
    for (t, d, m, v, sl) in BASSN:
        nlog("bass", t, d, m, v)
    if DOM:
        y = K.dombra(DOM, total, tuning=DOM_TUNING, seed=11, spread_ms=5.5, bright=1.05, stroke=0.24)
        T["dombra"].add(y, 0.0, 1.0)
    if PRIMA:
        y = K.dombra(PRIMA, total, tuning=PRIMA_TUNING, seed=19, spread_ms=4.5, bright=0.95, body="prima",
                     t60=(1.6, 1.1), stroke=0.15)
        T["prima"].add(y, 0.0, 1.0)
    if RH:
        evs = sorted(RH, key=lambda e: e["t"])
        y1 = K.dombra(evs, total, tuning=DOM_TUNING, seed=23, spread_ms=8.0, bright=0.85, stroke=0.3)
        y2 = K.dombra([dict(e, t=e["t"] + 0.008) for e in evs], total, tuning=DOM_TUNING, seed=37, spread_ms=9.0,
                      bright=0.8, stroke=0.3)
        st = np.stack([y1[:, 0] * 0.95 + y1[:, 1] * 0.25, y2[:, 0] * 0.25 + y2[:, 1] * 0.95], 1)
        T["dombra_rh"].add(st, 0.0, 1.0)
    # kobyz: one bow line per phrase
    for ph in _phrases(KOB, 0.6):
        t0 = ph[0][0]
        notes = [(t - t0, d, m, v, o) for (t, d, m, v, o) in ph]
        tot = max(t + d for (t, d, m, v, o) in notes) + 0.3
        # kobyz() normalises each bow line; scale it by the line's loudest written dynamic (0.9 = full)
        y = K.kobyz(notes, tot, vel=max(n[3] for n in notes) / 0.9, seed=int(t0 * 10), drone=D3)
        T["kobyz"].add(y, t0, 1.0, 0.1)
    # jaw harp: phrases
    for ph in _phrases(JAW, 1.0, key=lambda q: q[0], end=lambda q: q[0] + 0.3):
        t0 = ph[0][0]
        pl = [(p[0] - t0,) + tuple(p[1:]) for p in ph]
        tot = pl[-1][0] + 0.6
        T["shankobyz"].add(K.shankobyz(pl, tot, f0_midi=D2, seed=int(t0)), t0, 1.0, -0.25)
        for p in ph:
            nlog("shankobyz", p[0], 0.2, D2 + {3: 19, 4: 24, 6: 31, 8: 36}.get(int(p[1]), 24), p[2])
    # bass: monophonic phrases (slides connect)
    for ph in _phrases(BASSN, 0.5):
        t0 = ph[0][0]
        notes = [(t - t0, d, m, v, sl) for (t, d, m, v, sl) in ph]
        tot = notes[-1][0] + notes[-1][1]
        y = Y.slide_bass(notes, tot, vel=1.0, glide_ms=30, bright=0.8)
        T["bass"].add(y, t0, 1.0, 0.0)
