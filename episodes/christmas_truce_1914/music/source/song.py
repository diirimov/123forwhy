"""
THE CHRISTMAS TRUCE -- 1914.  "Christmas Without War".  Score and arrangement.

132 BPM, 4/4, 36 bars (65.45 s) + ring-out.  D MAJOR.  Christmas folk dance on a cinematic dance-music floor:
wooden flute + violins on the hook (the Dancing Plague colour: pipe doubled by fiddle), glockenspiel and celesta
an octave above, Italian accordion off-beat 'pah' chords (polka meets house), sleigh bells, orchestral strings,
a field snare drum, a bouncing octave bass, four-on-the-floor kick.

THE HOOK -- "The Truce Bells" -- the house 3+3+2 accent figure turned into church bells ringing DOWN a chord,
answered by a little rising tail (16th steps):

    A  | A5 . . F#5 . . D5 . E5 . F#5 A5 B5 . A5 .  | D     bells ring down, the tail climbs to the 6th
    B  | F#5 . . E5 . . D5 . B4 . D5 . E5 - - -     | Gmaj7 -> A   same bells, one step lower; the question
    C  | A5 . . F#5 . . D5 . E5 . F#5 A5 D6 . C#6 .  | Bm    the bells again; the tail reaches D6
    D  | B5 . . G#5 . . E5 . F#5 . G#5 . A5 - - -    | E -> A   THE MAGIC: the bells on E MAJOR (II, the
                                                                 Lydian G#), the 'wonder' chord of Christmas
    D' | B5 . . G5 . . E5 . F#5 E5 C#5 . D5 - - -    | G A -> D   the closing answer that comes home

The three bell notes always fall in the same 3+3+2 rhythm on the same shape, so the tune is learned in one bar;
what changes is the chord under them (D -> Bm -> E major -> Gmaj7) and that changes the feeling each time.
The final phrase turns the bells UPSIDE DOWN: D5 F#5 A5 rising to D6 -- the war stops, the bells ring up.

Form (matches the brief):
  0.00 intro (bars 1-2)     celesta plays the hook softly, bells, string shimmer; space for the narrator;
                            a field-drum roll grows under "...war stopped" into
  3.64 GROOVE A (3-6)       the hook on flute, the dance floor drops in (kick, bounce bass, accordion, sleigh)
 10.91 APPROACH (7-13)      violins join the hook, counter-line, celesta arpeggios, a marching field drum,
                            rising pre-chorus (Em F#m G A), one stop-time bar of bell hits + roll
 23.64 CELEBRATION (14-27)  full chorus x2, glockenspiel octave, accordion doubling, then the football reel
                            (violin + whistle), then the hook with the magic E-major bar
 49.09 FAREWELL (28-32)     deceptive turn to B minor; solo violin sings the bells slowly, Gmaj7, Em7, D/A -> A,
                            G -> G MINOR (the bittersweet minor iv) -- the groove keeps walking underneath
 58.18 RESOLUTION (33-36)   the hook comes home; the bells ring upward to D6; final chord and celesta at 63.64,
                            ring-out to the end
"""
import numpy as np
from collections import defaultdict
import dsp as D
from dsp import SR
import instruments as I
import samples as S
import sfont as F

BPM = 132.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
NBARS = 36
LENGTH = NBARS * BAR                 # 65.4545 s
TAIL = 0.75
N = int(round((LENGTH + TAIL) * SR))
NLOOP = N
SWING = 0.545                        # light festive lilt on the off-16ths (all parts)

# ------------------------------------------------------------------ pitches
NOTES = {}
for o in range(0, 8):
    for nm, pc in (("C", 0), ("Cs", 1), ("Db", 1), ("D", 2), ("Ds", 3), ("Eb", 3), ("E", 4), ("F", 5), ("Fs", 6),
                   ("Gb", 6), ("G", 7), ("Gs", 8), ("Ab", 8), ("A", 9), ("As", 10), ("Bb", 10), ("B", 11)):
        NOTES[f"{nm}{o}"] = 12 * (o + 1) + pc
globals().update(NOTES)
PCN = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"]


def D_NAME(m):
    return f"{PCN[m % 12]}{m // 12 - 1}"


# ------------------------------------------------------------------ the hook and its family (step, len, midi, opt)
HK_A = [(0, 3, A5, "acc"), (3, 3, Fs5, "acc"), (6, 2, D5, ""), (8, 2, E5, ""), (10, 1, Fs5, ""), (11, 1, A5, ""),
        (12, 2, B5, "acc"), (14, 2, A5, "")]
HK_B = [(0, 3, Fs5, "acc"), (3, 3, E5, "acc"), (6, 2, D5, ""), (8, 2, B4, ""), (10, 2, D5, ""), (12, 4, E5, "long")]
HK_C = [(0, 3, A5, "acc"), (3, 3, Fs5, "acc"), (6, 2, D5, ""), (8, 2, E5, ""), (10, 1, Fs5, ""), (11, 1, A5, ""),
        (12, 2, D6, "acc"), (14, 2, Cs6, "")]
HK_D = [(0, 3, B5, "acc"), (3, 3, Gs5, "acc"), (6, 2, E5, ""), (8, 2, Fs5, ""), (10, 2, Gs5, ""), (12, 4, A5, "long")]
HK_DE = [(0, 3, B5, "acc"), (3, 3, G5, "acc"), (6, 2, E5, ""), (8, 1, Fs5, ""), (9, 1, E5, ""), (10, 2, Cs5, ""),
         (12, 4, D5, "long")]
# pre-chorus: the bell figure climbs through Em, F#m, G, A (soldiers walking towards each other)
PRE1 = [(0, 3, E5, "acc"), (3, 3, G5, "acc"), (6, 2, B5, ""), (8, 3, Fs5, "acc"), (11, 3, A5, "acc"), (14, 2, Cs6, "")]
PRE2 = [(0, 3, G5, "acc"), (3, 3, B5, "acc"), (6, 2, D6, ""), (8, 2, E6, "acc"), (10, 2, D6, ""), (12, 2, Cs6, ""),
        (14, 2, B5, "")]
STOP = [(0, 3, Cs6, "acc"), (3, 3, A5, "acc"), (6, 2, E5, "acc")]
# the football reel (bars 22-25): bouncing broken chords, 3+3+2 inside
REEL1 = [(0, 1, D6, "acc"), (1, 1, B5, ""), (2, 1, G5, ""), (3, 1, B5, "acc"), (4, 2, D6, ""), (6, 2, B5, "acc"),
         (8, 1, Cs6, "acc"), (9, 1, A5, ""), (10, 1, E5, ""), (11, 1, A5, "acc"), (12, 2, Cs6, ""), (14, 2, A5, "acc")]
REEL2 = [(0, 1, Cs6, "acc"), (1, 1, A5, ""), (2, 1, Fs5, ""), (3, 1, A5, "acc"), (4, 2, Cs6, ""), (6, 2, A5, "acc"),
         (8, 1, D6, "acc"), (9, 1, B5, ""), (10, 1, Fs5, ""), (11, 1, B5, "acc"), (12, 2, D6, ""), (14, 2, Fs6, "acc")]
REEL3 = [(0, 2, G6, "acc"), (2, 1, Fs6, ""), (3, 1, E6, ""), (4, 2, D6, ""), (6, 2, B5, ""),
         (8, 2, Cs6, "acc"), (10, 1, B5, ""), (11, 1, A5, ""), (12, 2, G5, ""), (14, 2, E5, "")]
REEL4 = [(0, 3, Fs5, "acc"), (3, 3, A5, "acc"), (6, 2, D6, "acc"),
         (12, 1, E5, ""), (13, 1, Fs5, ""), (14, 1, G5, ""), (15, 1, Gs5, "")]
# farewell (bars 28-32): the bells sung slowly by a solo violin
BS1 = [(0, 3, A5, "acc"), (3, 3, Fs5, ""), (6, 2, D5, ""), (8, 2, E5, ""), (10, 2, Fs5, ""), (12, 4, D5, "long")]
BS2 = [(0, 6, Fs5, "long"), (6, 2, E5, ""), (8, 2, D5, ""), (10, 2, E5, ""), (12, 4, B4, "long")]
BS3 = [(0, 3, A5, "acc"), (3, 3, Fs5, ""), (6, 2, D5, ""), (8, 2, E5, ""), (10, 2, G5, ""), (12, 4, B5, "long")]
BS4 = [(0, 3, D6, "acc"), (3, 3, A5, ""), (6, 2, Fs5, ""), (8, 2, E5, ""), (10, 2, Fs5, ""), (12, 4, Cs6, "long")]
BS5 = [(0, 3, B5, "acc"), (3, 3, G5, ""), (6, 2, D5, ""), (8, 3, Bb5, "acc"), (11, 3, A5, ""), (14, 2, G5, "")]
# the ending
FIN1 = [(0, 3, B5, "acc"), (3, 3, G5, "acc"), (6, 2, E5, ""), (8, 2, Fs5, ""), (10, 1, E5, ""), (11, 1, D5, ""),
        (12, 4, Cs5, "long")]
FIN2 = [(0, 3, D5, "acc"), (3, 3, Fs5, "acc"), (6, 2, A5, "acc"), (8, 8, D6, "end")]

# ------------------------------------------------------------------ harmony
CH = {   # name: (bass root, mid voicing for accordion / pads)
    "D": (D2, [Fs4, A4, D5]), "G": (G2, [G4, B4, D5]), "Gmaj7": (G2, [Fs4, B4, D5]), "A": (A1, [E4, A4, Cs5]),
    "A7": (A1, [E4, G4, Cs5]), "Asus4": (A1, [E4, A4, D5]), "Bm": (B1, [Fs4, B4, D5]), "Bm9": (B1, [Fs4, B4, Cs5]), "DA": (A1, [Fs4, A4, D5]), "E": (E2, [E4, Gs4, B4]),
    "Em": (E2, [E4, G4, B4]), "Em7": (E2, [D4, G4, B4]), "Fsm": (Fs2, [Fs4, A4, Cs5]), "DFs": (Fs2, [Fs4, A4, D5]),
    "Gm": (G2, [G4, Bb4, D5]), "A7sus": (A1, [D4, G4, A4]),
}
HARM = {
    0: [(0, "D")], 1: [(0, "Gmaj7"), (12, "A")],
    2: [(0, "D")], 3: [(0, "Gmaj7"), (12, "A")], 4: [(0, "Bm"), (12, "Bm9")], 5: [(0, "E"), (12, "A")],
    6: [(0, "D")], 7: [(0, "Gmaj7"), (12, "A")], 8: [(0, "Bm"), (12, "Bm9")], 9: [(0, "E"), (12, "A")],
    10: [(0, "Em"), (8, "Fsm")], 11: [(0, "G"), (8, "Asus4"), (12, "A")], 12: [(0, "A7")],
    13: [(0, "D")], 14: [(0, "Gmaj7"), (12, "A")], 15: [(0, "Bm"), (12, "Bm9")], 16: [(0, "E"), (12, "A")],
    17: [(0, "D")], 18: [(0, "Gmaj7"), (12, "A")], 19: [(0, "Bm"), (12, "Bm9")], 20: [(0, "G"), (8, "A"), (12, "D")],
    21: [(0, "G"), (8, "A")], 22: [(0, "Fsm"), (8, "Bm")], 23: [(0, "Em"), (8, "A")], 24: [(0, "D"), (8, "A7")],
    25: [(0, "D")], 26: [(0, "E"), (12, "A")],
    27: [(0, "Bm")], 28: [(0, "Gmaj7")], 29: [(0, "DFs"), (8, "Em7")], 30: [(0, "DA"), (8, "A")],
    31: [(0, "G"), (8, "Gm")],
    32: [(0, "D")], 33: [(0, "Gmaj7"), (12, "A")], 34: [(0, "G"), (8, "A"), (12, "A7")], 35: [(0, "D")],
}
for _b in range(NBARS):
    assert _b in HARM, _b


def chord_at(bar, step):
    c = HARM[bar][0][1]
    for s, ch in HARM[bar]:
        if step >= s:
            c = ch
    return c


def spans(bar):
    """[(step0, step1, chord)] of a bar"""
    h = HARM[bar]
    return [(s, h[i + 1][0] if i + 1 < len(h) else 16, c) for i, (s, c) in enumerate(h)]


# ------------------------------------------------------------------ grid
def t_of(bar, step=0.0):
    st = float(step)
    pair = np.floor(st / 2); r = st - 2 * pair
    frac = r * SWING if r <= 1 else SWING + (r - 1) * (1 - SWING)
    return bar * BAR + (pair + frac) * 2 * S16


def dur_of(bar, step, length):
    return t_of(bar, step + length) - t_of(bar, step)


def hum_t(sd=0.003):
    return float(np.clip(D.rng().normal(0, sd), -2.5 * sd, 2.5 * sd))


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


NAMES = ["flute", "rec", "violin", "solo", "glock", "celesta", "mbox", "acc", "acclead", "strings", "violas",
         "lowstr", "trem", "pizz", "bells", "sleigh", "tamb", "shaker", "wood", "kick", "clap", "snare", "tom",
         "cym", "boom", "timp", "bass", "sub"]
T = {}
SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS = [], [], [], [], [], []
EVENTS = defaultdict(list)
SFQ = defaultdict(list)            # soundfont note queues: track -> [note dicts]
SFCC = defaultdict(list)           # track -> [(t, cc2 value)]
BASSN = []


def reset():
    T.clear()
    for L in (SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS, BASSN):
        L.clear()
    EVENTS.clear(); SFQ.clear(); SFCC.clear()
    D.reseed(1914)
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


# ------------------------------------------------------------------ sampled kits (VCSL, CC0)
KIT = {}


def kits():
    if KIT:
        return KIT
    P = "Membranophones/Struck Membranophones/"
    Q = "Idiophones/Struck Idiophones/"
    K = KIT
    K["clap"] = S.kit(Q + "Claps/SoloClap_*.wav")
    K["snare"] = S.kit(P + "Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_*.wav")
    K["snare_lo"] = S.kit(P + "Snare Drum, Rope Tension/RopeSnare_stick_*.wav")
    K["sleigh"] = S.kit(Q + "Sleigh Bells/Sleighbells_Hit_*.wav") + S.kit(Q + "Sleigh Bells/sleighbell2_hit_2.wav")
    K["sleigh_shake"] = S.kit(Q + "Sleigh Bells/sleighbell*_shake1.wav")
    K["tamb"] = S.kit(Q + "Tambourine 1/Tamb1_Hit_*.wav")
    K["tamb_shake"] = S.kit(Q + "Tambourine 1/Tamb1_Shake_*.wav")
    K["shaker"] = S.kit(Q + "Shaker, Small/Mid_ShakerLowFaster_*.wav") + S.kit(Q + "Shaker, Small/Mid_ShakerDouble_*.wav")
    K["wood"] = S.kit(Q + "Woodblock/wood_click_f_*.wav")
    K["tomH"] = S.kit(P + "Tom 1/Mallet/TomH_HitM_v4_*.wav") + S.kit(P + "Tom 1/Mallet/TomH_HitM_v3_*.wav")
    K["tomL"] = S.kit(P + "Tom 2/Mallet/TomL_HitM_v4_*.wav") + S.kit(P + "Tom 2/Mallet/TomL_HitM_v3_*.wav")
    K["bd"] = S.kit(P + "Bass Drum 1/BDrumNew_hit_v7*.wav") + S.kit(P + "Bass Drum 2/bassdrum_hit_f*.wav")
    K["crash"] = S.kit(Q + "Suspended Cymbal 1/susCymb1_hit_f1.wav")
    K["swell"] = S.kit(Q + "Suspended Cymbal 1/susCymb1_cresc_1.5s.wav")
    K["belltree"] = S.kit(Q + "Bell Tree/Stroke/BellTree_Stroke_*_Mid.wav")
    for k, v in K.items():
        if not v:
            raise RuntimeError(f"empty kit {k}")
        K[k] = [x / (np.abs(x).max() + 1e-9) for x in v]
    return K


def hit(trk, kitname, t, vel=1.0, pan=0.0, dur=None, pitch=0.0, idx=None):
    K = kits()[kitname]
    x = K[D.rng().integers(len(K)) if idx is None else idx % len(K)]
    if dur is not None:
        n = min(len(x), int(dur * SR))
        x = x[:n].copy()
        r = min(n, int(0.03 * SR))
        x[-r:] *= (np.linspace(1, 0, r)[:, None] if x.ndim == 2 else np.linspace(1, 0, r))
    if pitch:
        rr = 2 ** (pitch / 12)
        x = np.stack([D.resample_play(x[:, c], rr) for c in range(2)], 1) if x.ndim == 2 else D.resample_play(x, rr)
    v = vel * D.rng().uniform(0.93, 1.04)
    T[trk].add(x, t + hum_t(0.0015), v, pan)


# ------------------------------------------------------------------ soundfont voices
# track: list of (bank, prog, gain, advance_s, transpose)   advance = measured sample onset latency
SF_VOICES = {
    "flute":   [(0, 73, 1.0, 0.016, 0)],
    "violin":  [(20, 48, 1.0, 0.014, 0), (0, 40, 0.55, 0.010, 0)],
    "solo":    [(17, 40, 1.0, 0.010, 0)],
    "glock":   [(0, 9, 1.0, 0.005, 0)],
    "celesta": [(0, 8, 1.0, 0.003, 0)],
    "mbox":    [(0, 10, 1.0, 0.003, 0)],
    "acc":     [(8, 21, 1.0, 0.008, 0)],
    "acclead": [(8, 21, 1.0, 0.008, 0)],
    "strings": [(21, 49, 1.0, 0.045, 0)],
    "violas":  [(31, 49, 1.0, 0.050, 0)],
    "lowstr":  [(17, 42, 1.0, 0.022, 0), (51, 49, 0.7, 0.060, -12)],
    "trem":    [(21, 44, 1.0, 0.020, 0)],
    "pizz":    [(20, 45, 1.0, 0.006, 0), (40, 45, 0.8, 0.008, -12)],
    "timp":    [(0, 47, 1.0, 0.004, 0)],
}
EXPR = {"solo", "strings", "violas", "lowstr", "trem"}      # CC2-driven patches


def sfn(trk, t, d, m, v):
    SFQ[trk].append(dict(t=float(t), d=float(d), m=float(m), v=float(np.clip(v, 0.02, 1.0))))


def cc2(trk, t, val):
    SFCC[trk].append((float(t), float(val)))


def cc2_ramp(trk, t0, t1, v0, v1, steps=24, shape=1.0):
    for k in range(steps + 1):
        u = k / steps
        cc2(trk, t0 + (t1 - t0) * u, v0 + (v1 - v0) * u ** shape)


# ------------------------------------------------------------------ melody player
def mel(bar, notes, vel=1.0, flute=1.0, rec=0.0, violin=0.0, glock=0.0, celesta=0.0, acclead=0.0, solo=0.0,
        mbox=0.0, tr=0, log=True, cel_tr=12, glk_tr=12, rec_which="alto", rec_tr=0, legato=0.92, upto=None):
    """the lead line on any combination of voices (all in unison / octaves)"""
    for (s, l, m, opt) in notes:
        if upto is not None and s >= upto:
            continue
        m = m + tr
        t = t_of(bar, s) + hum_t(0.002)
        d = dur_of(bar, s, l) * legato
        v = vel * (1.0 if s % 4 == 0 else 0.95 if s % 2 == 0 else 0.92)
        if opt == "acc":
            v *= 1.08
        if opt in ("long", "end"):
            d = dur_of(bar, s, l) * 0.98
        if opt == "end":
            d = max(d, 1.2)
        if flute:
            sfn("flute", t, d, m, min(1.0, 0.78 * v * flute))
        if rec:
            x = I.recorder(m + rec_tr, d, v * rec, which=rec_which, scoop=(-20 if opt == "acc" else 0),
                           vib=(18 if opt in ("long", "end") else None))
            T["rec"].add(x, t, 1.0, -0.12)
        if violin:
            sfn("violin", t, d * 1.02, m, min(1.0, 0.8 * v * violin))
        if solo:
            sfn("solo", t, dur_of(bar, s, l) * 1.0, m, min(1.0, 0.85 * v * solo))
        if glock:
            sfn("glock", t, min(d, 0.4), m + glk_tr, min(1.0, 0.75 * v * glock))
        if celesta:
            sfn("celesta", t, max(d, 0.25), m + cel_tr, min(1.0, 0.8 * v * celesta))
        if mbox:
            sfn("mbox", t, max(d, 0.3), m + 12, min(1.0, 0.8 * v * mbox))
        if acclead:
            sfn("acclead", t, d * 0.95, m, min(1.0, 0.75 * v * acclead))
        if log:
            MELODY.append(dict(time=round(float(t_of(bar, s)), 4), dur=round(dur_of(bar, s, l), 4), midi=int(m),
                               note=D_NAME(int(m)), bar=bar + 1, step=s))
            ev("melody_note", t_of(bar, s))
            if opt == "acc" and s in (0, 3, 6):
                ev("bell_note", t_of(bar, s))


# ------------------------------------------------------------------ drums & percussion
_KICK = {}


def kick_at(bar, steps, vel=1.0):
    for s in steps:
        key = round(vel, 2)
        if key not in _KICK:
            _KICK[key] = I.kick(vel, tune=55.0, decay=0.2, click=1.0)     # A1: the fifth of D
        t = t_of(bar, s)
        T["kick"].add(_KICK[key], t, 1.0, 0.0)
        KICKS.append((t, vel))
        ev("kick", t)


def four(bar, vel=1.0, upto=16, frm=0):
    kick_at(bar, [s for s in (0, 4, 8, 12) if frm <= s < upto], vel)


def claps(bar, vel=1.0, steps=(4, 12), tamb=0.0):
    for s in steps:
        t = t_of(bar, s)
        hit("clap", "clap", t, vel, 0.06)
        hit("clap", "clap", t + 0.004, vel * 0.55, -0.1)
        if tamb:
            hit("tamb", "tamb", t + 0.003, tamb, 0.3)
        ev("clap", t)


def sleigh(bar, vel=1.0, mode="8", upto=16, frm=0):
    """sleigh bells: '8' = offbeat 8ths, '16' = festive 16ths with offbeat accents, 'q' = quarters (soft)"""
    for s in range(frm, upto):
        if mode == "8" and s % 4 != 2:
            continue
        if mode == "q" and s % 4 != 0:
            continue
        acc = 1.0 if s % 4 == 2 else (0.5 if s % 2 == 0 else 0.38)
        if mode == "q":
            acc = 0.8
        hit("sleigh", "sleigh", t_of(bar, s), vel * acc, 0.32 if s % 2 else -0.22, dur=0.35)
        if s % 4 == 2:
            ev("sleigh", t_of(bar, s))


def sleigh_shake(bar, s=0, vel=1.0, pan=0.0):
    hit("sleigh", "sleigh_shake", t_of(bar, s), vel, pan, dur=1.2)
    ev("sleigh_shake", t_of(bar, s))


def shaker16(bar, vel=1.0, upto=16, frm=0):
    for s in range(frm, upto):
        v = vel * (0.95 if s % 4 == 2 else 0.6 if s % 2 == 0 else 0.42)
        hit("shaker", "shaker", t_of(bar, s), v, -0.45, dur=0.12)


def wood(bar, steps, vel=1.0):
    for s in steps:
        hit("wood", "wood", t_of(bar, s), vel, 0.4)
        ev("woodblock", t_of(bar, s))


def snare(bar, s, vel=1.0, pan=-0.12):
    hit("snare", "snare", t_of(bar, s), vel, pan, dur=0.5)


MARCH = [(0, 1.0), (2, 0.35), (3, 0.5), (4, 0.75), (6, 0.35), (7, 0.5), (8, 0.95), (10, 0.35), (11, 0.5),
         (12, 0.75), (13, 0.35), (14, 0.55), (15, 0.6)]


def march(bar, vel=1.0, upto=16):
    for s, v in MARCH:
        if s < upto:
            snare(bar, s, vel * v)
    ev("march", t_of(bar, 0))


def snare_roll(bar, s0, bar1, s1, v0=0.15, v1=1.0, rate=2, shape=1.6):
    """field-drum roll: 16ths (rate 1) or 32nds (rate 2) crescendo, ends before (bar1, s1)"""
    t0, t1 = t_of(bar, s0), t_of(bar1, s1)
    n = int(round((t1 - t0) / (S16 / rate)))
    for k in range(n):
        u = k / max(1, n - 1)
        t = t0 + k * S16 / rate
        hit("snare", "snare", t, (v0 + (v1 - v0) * u ** shape) * (1.0 if k % 2 == 0 else 0.86), -0.12, dur=0.3)
    accent(t0, "roll", "field-drum roll", 0.7)
    ev("roll_start", t0)


def tom_fill(bar, steps, vel=1.0):
    seq = ["tomH", "tomH", "tomL", "tomL", "tomL", "tomL"]
    for i, s in enumerate(steps):
        k = seq[min(i, len(seq) - 1)]
        hit("tom", k, t_of(bar, s), vel * (0.8 + 0.2 * i / max(1, len(steps) - 1)), 0.25 if k == "tomH" else -0.2)
    ev("fill", t_of(bar, steps[0]))


def crash(bar, s=0, vel=1.0):
    hit("cym", "crash", t_of(bar, s), vel, 0.15)
    ev("crash", t_of(bar, s))


def swell_into(bar, s=0, vel=1.0):
    x = kits()["swell"][0]
    t = t_of(bar, s) - len(x) / SR + 0.03
    T["cym"].add(x, t, vel, -0.2)


def boom(bar, s=0, vel=1.0):
    n = int(1.6 * SR); t = np.arange(n) / SR
    f = 36.7 + 55 * np.exp(-t / 0.05)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.5)
    y += D.lp(D.noise(n), 300) * np.exp(-t / 0.06) * 0.25
    y = np.tanh(y * 1.3) * 0.6
    T["boom"].add(y, t_of(bar, s), vel, 0.0)
    ev("impact", t_of(bar, s))


BELL_ZONES = {"C3": 48, "D3": 50, "E3": 52, "F#3": 54, "G#3": 56, "A#3": 58, "C4": 60, "D4": 62, "E4": 64}


def toll(bar, s=0, label="D4", shift=0.0, vel=1.0, pan=-0.3, length=5.0):
    """tubular bell (VCSL chimes; only whole-tone zones exist, the rest are resampled from the nearest)"""
    pc = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
    want = 12 * (int(label[-1]) + 1) + pc[label[:-1]]
    zl, zm = min(BELL_ZONES.items(), key=lambda kv: (abs(kv[1] - want), kv[1] < want))
    x = I.bell(zl, vel=1.0, shift=shift + (want - zm), which="chimes", length=length)
    T["bells"].add(x, t_of(bar, s), vel, pan)
    ev("bell", t_of(bar, s))


def belltree(bar, s=0, vel=1.0):
    hit("bells", "belltree", t_of(bar, s), vel, 0.35, dur=2.5)
    ev("belltree", t_of(bar, s))


def timp_roll(bar, s0, bar1, s1, m=A2, v0=0.2, v1=0.9):
    t0, t1 = t_of(bar, s0), t_of(bar1, s1)
    k, t = 0, t0
    while t < t1 - 0.02:
        u = (t - t0) / (t1 - t0)
        sfn("timp", t, 0.12, m, v0 + (v1 - v0) * u ** 1.5)
        t += S16 / 2; k += 1


def timp(bar, s, m=D3, v=1.0):
    sfn("timp", t_of(bar, s), 0.6, m, v)
    ev("timpani", t_of(bar, s))


# ------------------------------------------------------------------ bass
BOUNCE = [(0, 2, 0, 1.0), (2, 1, 12, 0.8), (3, 1, 0, 0.7), (4, 2, 0, 0.95), (6, 2, 12, 0.82), (8, 2, 0, 1.0),
          (10, 1, 12, 0.8), (11, 1, 0, 0.7), (12, 2, 0, 0.95), (14, 2, 12, 0.82)]
BOUNCE_LITE = [(0, 3, 0, 1.0), (3, 1, 12, 0.7), (4, 2, 0, 0.9), (6, 2, 12, 0.75), (8, 3, 0, 0.95), (11, 1, 12, 0.7),
               (12, 2, 0, 0.9), (14, 2, 12, 0.75)]
DRIVE = [(s, 2, 0 if s % 4 == 0 else 12 if s % 4 == 2 else 0, 1.0 if s % 4 == 0 else 0.85) for s in range(0, 16, 2)]
SOFT = [(0, 6, 0, 0.95), (6, 2, 12, 0.6), (8, 6, 0, 0.9), (14, 2, 7, 0.6)]
WALK = [(0, 2, 0, 1.0), (2, 1, 12, 0.8), (3, 1, 7, 0.7), (4, 2, 0, 0.95), (6, 1, 12, 0.8), (7, 1, 7, 0.7), (8, 2, 0, 1.0),
        (10, 1, 12, 0.8), (11, 1, 7, 0.7), (12, 2, 0, 0.95), (14, 1, 12, 0.8), (15, 1, 7, 0.75)]


def bass_bar(bar, pat=BOUNCE, vel=1.0, upto=16, frm=0, pizz=0.0):
    for (s, l, iv, v) in pat:
        if not (frm <= s < upto):
            continue
        root = CH[chord_at(bar, s)][0]
        m = root + iv
        t = t_of(bar, s)
        d = dur_of(bar, s, l) * 0.88
        BASSN.append((t, d, m, v * vel, iv == 12))
        if pizz and iv in (0, 12) and s % 4 == 0:
            sfn("pizz", t, 0.2, root + 12, pizz * v)
    ev("bass_bar", t_of(bar, 0))


def bass_note(bar, s, l, m, v=1.0, slide=False):
    BASSN.append((t_of(bar, s), dur_of(bar, s, l) * 0.95, m, v, slide))


# ------------------------------------------------------------------ chords: accordion, strings, celesta
def acc_pah(bar, vel=1.0, steps=(2, 6, 10, 14), upto=16, frm=0):
    """the polka 'pah': short accordion chords on the off-beats"""
    for s in steps:
        if not (frm <= s < upto):
            continue
        ch = CH[chord_at(bar, s)][1]
        t = t_of(bar, s)
        for k, m in enumerate(ch):
            sfn("acc", t + k * 0.002, S16 * 1.15, m + 12 if m < Fs4 else m, vel * (0.62 if s % 4 == 2 else 0.5))
    ev("accordion", t_of(bar, steps[0]))


def acc_hold(bar, vel=0.5):
    for s0, s1, c in spans(bar):
        for k, m in enumerate(CH[c][1]):
            sfn("acc", t_of(bar, s0) + k * 0.003, dur_of(bar, s0, s1 - s0) * 0.96, m, vel)


def pad(bar, trk="strings", vel=0.6, voicing=None, tr=0, frm=0):
    for s0, s1, c in spans(bar):
        if s1 <= frm:
            continue
        s0 = max(s0, frm)
        vs = voicing(c) if voicing else CH[c][1]
        for m in vs:
            sfn(trk, t_of(bar, s0), dur_of(bar, s0, s1 - s0) + 0.03, m + tr, vel)


ARP = [0, 1, 2, 3, 2, 1, 2, 3]       # index into [chord tones + octave]


def celesta_arp(bar, vel=0.5, rate=2, upto=16, frm=0, oct=12):
    for s in range(frm, upto, rate):
        c = CH[chord_at(bar, s)][1]
        tones = sorted(c) + [sorted(c)[0] + 12]
        m = tones[ARP[(s // rate) % len(ARP)]] + oct
        sfn("celesta", t_of(bar, s) + hum_t(0.002), S16 * rate * 1.6, m,
            vel * (1.0 if s % 4 == 0 else 0.8))


def glock_run(bar, s0, notes, vel=0.6, rate=1):
    for i, m in enumerate(notes):
        sfn("glock", t_of(bar, s0 + i * rate), 0.25, m, vel * (0.75 + 0.25 * i / max(1, len(notes) - 1)))
    ev("glock_run", t_of(bar, s0))


def cel_run(bar, s0, notes, vel=0.6, rate=1):
    for i, m in enumerate(notes):
        sfn("celesta", t_of(bar, s0 + i * rate), 0.4, m, vel)
    ev("celesta_run", t_of(bar, s0))


def pizz_run(bar, s0, notes, vel=0.6):
    for i, m in enumerate(notes):
        sfn("pizz", t_of(bar, s0 + i), 0.18, m, vel * (0.8 + 0.2 * i / max(1, len(notes) - 1)))
    ev("pizz_run", t_of(bar, s0))


def acc_answer(bar, s0, chords, vel=0.7):
    """two quick accordion chord 'answers' (the village band replying)"""
    for i, c in enumerate(chords):
        for m in CH[c][1]:
            sfn("acc", t_of(bar, s0 + i), S16 * 0.8, m + 12 if m < Fs4 else m, vel)
    ev("acc_answer", t_of(bar, s0))


def pizz_off(bar, vel=0.6, steps=(2, 6, 10, 14)):
    for s in steps:
        ch = CH[chord_at(bar, s)][1]
        sfn("pizz", t_of(bar, s), 0.15, ch[-1], vel)


# ------------------------------------------------------------------ counter-lines
CTR = {   # bar-of-hook -> [(step, len, midi)] (the inner rising line A-B-C#-D)
    "A": [(0, 16, A4)], "B": [(0, 12, B4), (12, 4, Cs5)], "C": [(0, 14, D5), (14, 2, Cs5)], "D": [(0, 12, B4), (12, 4, Cs5)],
    "DE": [(0, 8, D5), (8, 4, Cs5), (12, 4, D5)],
}
CTR_LO = {"A": [(0, 16, Fs4)], "B": [(0, 12, G4), (12, 4, A4)], "C": [(0, 16, B4)], "D": [(0, 12, Gs4), (12, 4, A4)],
          "DE": [(0, 8, G4), (8, 4, E4), (12, 4, Fs4)]}


def counter(bar, key, vel=0.6, tr=0, trk="strings", lo=True):
    for s, l, m in CTR[key]:
        sfn(trk, t_of(bar, s), dur_of(bar, s, l) + 0.02, m + tr, vel)
    if lo:
        for s, l, m in CTR_LO[key]:
            sfn("violas", t_of(bar, s), dur_of(bar, s, l) + 0.02, m + tr, vel * 0.9)


def lowstr_bar(bar, vel=0.6):
    for s0, s1, c in spans(bar):
        r = CH[c][0]
        while r < D3 - 2:
            r += 12
        sfn("lowstr", t_of(bar, s0), dur_of(bar, s0, s1 - s0) + 0.02, r, vel)


# ------------------------------------------------------------------ arrangement
HOOK4 = [(HK_A, "A"), (HK_B, "B"), (HK_C, "C"), (HK_D, "D")]
HOOK4E = [(HK_A, "A"), (HK_B, "B"), (HK_C, "C"), (HK_DE, "DE")]


def arrange():
    reset()
    kits()

    # ============================================================ 0.00 INTRO: bells in the snow (bars 1-2)
    section(0, "intro", "Christmas night: celesta plays the hook softly over a string shimmer; space for the "
                        "narrator; a field-drum roll grows under the last words")
    cue(0, "INTRO: celesta plays the Truce Bells hook (A5-F#5-D5 an octave up), low bell D, sleigh-bell shimmer")
    mel(0, HK_A, 0.62, flute=0, celesta=1.0, mbox=0.35, log=True)
    mel(1, HK_B, 0.58, flute=0, celesta=1.0, mbox=0.3, upto=12)
    sfn("celesta", t_of(1, 12), 1.0, E6, 0.28)
    toll(0, 0, "D4", vel=0.55, pan=-0.35, length=6.0)
    toll(0, 0, "D3", vel=0.3, pan=0.25, length=6.0)
    accent(0.0, "bell", "first bell + celesta hook note at 0.000 s", 0.8)
    sleigh_shake(0, 0, 0.35, 0.3)
    sleigh_shake(1, 0, 0.3, -0.3)
    for b in (0, 1):
        pad(b, "strings", 0.5, voicing=lambda c: [m + 12 for m in CH[c][1]])
    # the shimmer stays low under the narrator and swells only after "...war stopped" (~3.3 s)
    cc2_ramp("strings", 0.0, 1.2, 12, 44, shape=0.7)
    cc2_ramp("strings", 1.2, 3.28, 44, 48)
    cc2_ramp("strings", 3.28, t_of(2, 0), 48, 92, steps=8)
    belltree(1, 0, 0.35)
    # the build into the drop: field-drum roll, timpani roll, rising glockenspiel, cymbal swell
    # the build stays under the narrator's last words ("...war stopped", ends ~3.3 s) and surges after them
    snare_roll(1, 8, 2, 0, 0.04, 0.5, rate=2, shape=3.2)
    timp_roll(1, 8, 2, 0, A2, 0.12, 0.55)
    belltree(1, 12, 0.3)
    swell_into(2, 0, 0.45)
    cue(1, "the field drum and timpani roll in (soldiers' drum): '...war stopped'", 8)

    # ============================================================ 3.64 GROOVE A: the hook dances (bars 3-6)
    section(2, "groove_a", "the hook on wooden flute and recorder, the dance floor drops in: kick, clap, bounce "
                           "bass, accordion off-beats, sleigh bells")
    cue(2, "DROP: the hook on wooden flute; kick, bouncing bass, accordion 'pah', sleigh bells; bell + crash")
    accent(t_of(2, 0), "drop", "groove starts: crash, bell, boom, kick", 1.0)
    crash(2, 0, 0.75); boom(2, 0, 0.8); toll(2, 0, "D4", vel=0.5, pan=-0.3)
    timp(2, 0, D3, 0.8)
    for i, (hk, key) in enumerate(HOOK4):
        b = 2 + i
        mel(b, hk, 0.95, flute=1.0, rec=0.55, violin=(0.85 if b >= 4 else 0.0))
        four(b, 1.0)
        claps(b, 0.85)
        sleigh(b, 0.75, "8")
        if b >= 4:
            shaker16(b, 0.45)
            lowstr_bar(b, 0.45)
        bass_bar(b, BOUNCE_LITE, 0.95)
        acc_pah(b, 0.85 if b >= 4 else 0.7)
    cc2_ramp("lowstr", t_of(2, 0), t_of(6, 0), 70, 70, steps=2)
    cue(2, "tambourine shake answers the first hook bar", 12)
    hit("tamb", "tamb_shake", t_of(2, 12), 0.45, 0.3, dur=0.5); ev("tamb_shake", t_of(2, 12))
    cue(3, "answer: glockenspiel sparkle in the gap (E5 held)", 12)
    glock_run(3, 12, [B5, D6, E6, Fs6], 0.5)
    cue(4, "the violins double the flute: the Dancing Plague colour, made warm")
    pizz_off(4, 0.55); pizz_off(5, 0.55)
    cue(4, "pizzicato strings arpeggiate under the tail", 12)
    pizz_run(4, 12, [B3, Fs4, B4, Fs4], 0.6)
    cue(5, "the MAGIC bar: the bells ring on E major (G#), the wonder chord", 0)
    accent(t_of(5, 0), "magic", "E major (II): the Lydian G# lights up", 0.8)
    belltree(5, 0, 0.4)
    tom_fill(5, [12, 13, 14, 15], 0.55)
    sleigh_shake(5, 12, 0.5, 0.25)

    # ============================================================ 10.91 APPROACH: soldiers walk towards each other (bars 7-13)
    section(6, "approach", "the violins join the hook, a rising counter-line, celesta arpeggios, a marching field "
                           "drum; the pre-chorus climbs; one stop-time bar")
    cue(6, "APPROACH: violins + flute on the hook, strings counter-line rising (A-B-C#-D), celesta arpeggios")
    crash(6, 0, 0.5); toll(6, 0, "A3", vel=0.35, pan=0.3)
    for i, (hk, key) in enumerate(HOOK4):
        b = 6 + i
        mel(b, hk, 1.0, flute=1.0, rec=0.45, violin=1.0, glock=(0.55 if b >= 8 else 0.0))
        four(b, 1.0)
        claps(b, 0.9, tamb=0.5)
        sleigh(b, 0.75, "16" if b >= 8 else "8")
        shaker16(b, 0.5)
        bass_bar(b, BOUNCE, 1.0)
        acc_pah(b, 0.9)
        celesta_arp(b, 0.42, 2)
        counter(b, key, 0.62)
        lowstr_bar(b, 0.5)
        if b >= 8:
            march(b, 0.32)
    cc2_ramp("strings", t_of(6, 0), t_of(10, 0), 70, 95)
    cc2_ramp("violas", t_of(6, 0), t_of(10, 0), 65, 90)
    cc2_ramp("lowstr", t_of(6, 0), t_of(10, 0), 70, 85)
    cue(6, "accordion answers the bells", 12)
    acc_answer(6, 12, ["D", "D"], 0.6)
    sleigh_shake(6, 12, 0.45, -0.25)
    cue(7, "glockenspiel answer in the gap", 12)
    glock_run(7, 12, [E6, Fs6, A6, B6], 0.5)
    cue(8, "a marching field drum joins (the soldiers walking); glockenspiel doubles the hook")
    accent(t_of(8, 0), "march", "field drum marching 16ths begin", 0.6)
    cue(9, "magic bar again; tom fill", 0)
    tom_fill(9, [10, 12, 13, 14, 15], 0.65)
    # pre-chorus (bars 11-12): Em F#m | G A, the bells climb
    cue(10, "PRE-CHORUS: the bell figure climbs Em - F#m - G - A; tremolo strings and timpani grow")
    accent(t_of(10, 0), "build", "pre-chorus climb starts", 0.8)
    for j, (ph, b) in enumerate(((PRE1, 10), (PRE2, 11))):
        mel(b, ph, 1.0, flute=1.0, rec=0.45, violin=1.05, glock=0.5)
        four(b, 1.0)
        claps(b, 0.9, tamb=0.55)
        sleigh(b, 0.8, "16")
        shaker16(b, 0.55)
        bass_bar(b, DRIVE, 1.0)
        acc_pah(b, 0.95, steps=(2, 6, 10, 14))
        march(b, 0.42 + 0.12 * j)
        pad(b, "trem", 0.7)
        lowstr_bar(b, 0.55)
    cc2_ramp("trem", t_of(10, 0), t_of(12, 0), 30, 105, shape=1.3)
    cc2_ramp("lowstr", t_of(10, 0), t_of(12, 0), 80, 100)
    timp_roll(11, 0, 12, 0, A2, 0.2, 0.7)
    tom_fill(11, [12, 13, 14, 15], 0.7)
    # stop-time bar 13: band hits on the bell rhythm, then the roll
    cue(12, "STOP-TIME: three tutti hits on the bell rhythm (C#6-A5-E5, steps 0-3-6), then a field-drum roll")
    accent(t_of(12, 0), "stop", "stop-time: tutti hits on 1, 1e+ (step 3) and 2+ (step 6)", 1.0)
    mel(12, STOP, 1.05, flute=1.0, rec=0.5, violin=1.1, glock=0.7, celesta=0.5)
    for s in (0, 3, 6):
        kick_at(12, [s], 0.95)
        hit("clap", "clap", t_of(12, s), 0.6, 0.0)
        for m in CH["A7"][1]:
            sfn("acc", t_of(12, s), S16 * 1.6, m + 12 if m < Fs4 else m, 0.85)
            sfn("pizz", t_of(12, s), 0.2, m, 0.7)
        bass_note(12, s, 2 if s == 6 else 2, A1, 1.0)
        ev("stop_hit", t_of(12, s))
    pad(12, "trem", 0.8)
    cc2_ramp("trem", t_of(12, 0), t_of(12, 8), 105, 40)
    cc2_ramp("trem", t_of(12, 8), t_of(13, 0), 40, 110)
    snare_roll(12, 8, 13, 0, 0.18, 0.85, rate=2)
    timp_roll(12, 8, 13, 0, A2, 0.25, 0.95)
    glock_run(12, 8, [A5, Cs6, E6, A6, Cs6 + 12, E6 + 12], 0.55, rate=1)
    swell_into(13, 0, 0.7)
    GAPS.append((t_of(12, 7), t_of(12, 8), ("snare", "cym", "glock", "timp", "bells", "trem")))

    # ============================================================ 23.64 CELEBRATION (bars 14-27)
    section(13, "celebration", "full chorus: the hook on flute + violins + glockenspiel octave + accordion, "
                               "16th sleigh bells, bounce bass; soldiers exchange gifts and laugh")
    cue(13, "CHORUS: everything: hook on flute, violins, glockenspiel 8va; bells; crash; the loudest groove")
    accent(t_of(13, 0), "drop", "chorus payoff: crash, bell D, boom, timpani", 1.0)
    crash(13, 0, 0.85); boom(13, 0, 0.9); toll(13, 0, "D4", vel=0.55); toll(13, 0, "A4", vel=0.3, pan=0.35)
    timp(13, 0, D3, 0.95)
    for i, (hk, key) in enumerate(HOOK4 + HOOK4E):
        b = 13 + i
        mel(b, hk, 1.0, flute=1.0, rec=0.5, violin=1.1, glock=0.7, acclead=(0.5 if b >= 17 else 0.0))
        four(b, 1.0)
        claps(b, 1.0, tamb=0.6)
        sleigh(b, 0.85, "16")
        shaker16(b, 0.5)
        bass_bar(b, BOUNCE, 1.0, pizz=0.0)
        acc_pah(b, 0.95)
        celesta_arp(b, 0.38, 1 if b >= 17 else 2)
        counter(b, key, 0.62, tr=12, lo=False)
        for s, l, m in CTR[key]:
            sfn("violas", t_of(b, s), dur_of(b, s, l) + 0.02, m, 0.55)
        pizz_off(b, 0.45)
        lowstr_bar(b, 0.5)
    cc2_ramp("strings", t_of(13, 0), t_of(21, 0), 88, 100, steps=4)
    cc2_ramp("violas", t_of(13, 0), t_of(21, 0), 80, 90, steps=4)
    cue(14, "glockenspiel + celesta sparkle in the gap", 12)
    cel_run(14, 12, [B6, A6, Fs6, E6], 0.55)
    cue(15, "pizzicato run + tambourine shake under the tail", 12)
    pizz_run(15, 12, [B3, Fs4, B4, Fs4], 0.6)
    hit("tamb", "tamb_shake", t_of(15, 12), 0.45, 0.3, dur=0.5)
    cue(16, "magic bar; toms", 0)
    belltree(16, 0, 0.5)
    tom_fill(16, [12, 13, 14, 15], 0.7)
    cue(17, "second chorus: the accordion doubles the hook (the village band), celesta 16ths")
    crash(17, 0, 0.6); toll(17, 0, "D4", vel=0.4)
    cue(18, "answer: glockenspiel run", 12)
    glock_run(18, 12, [E6, Fs6, A6, B6], 0.55)
    cue(19, "celesta answers, falling from the top", 12)
    cel_run(19, 12, [D6 + 12, B6, A6, Fs6], 0.5)
    cue(20, "the hook comes home to D; field-drum fill into the reel", 8)
    snare_roll(20, 12, 21, 0, 0.3, 0.8, rate=1)
    sleigh_shake(20, 12, 0.6, -0.2)

    # the football reel (bars 22-25)
    section(21, "football_reel", "a quick folk reel on violin and whistle (recorder) with accordion answers: "
                                 "the football match in no man's land")
    cue(21, "REEL: violin + whistle play a bouncing reel (G A | F#m Bm | Em A | D A7); woodblock 3+3+2")
    accent(t_of(21, 0), "section", "the football reel", 0.9)
    crash(21, 0, 0.6)
    for j, ph in enumerate((REEL1, REEL2, REEL3, REEL4)):
        b = 21 + j
        mel(b, ph, 0.95, flute=0.55, rec=0.6, rec_which="sop", violin=1.1, glock=(0.4 if j == 3 else 0.0),
            tr=0, legato=0.85)
        four(b, 1.0)
        claps(b, 1.0, tamb=0.6)
        sleigh(b, 0.8, "16")
        shaker16(b, 0.5)
        bass_bar(b, WALK, 1.0)
        acc_pah(b, 0.9, steps=(2, 6, 10, 14))
        wood(b, (0, 3, 6), 0.55)
        pad(b, "strings", 0.55)
        lowstr_bar(b, 0.5)
    cc2_ramp("strings", t_of(21, 0), t_of(25, 0), 72, 80, steps=4)
    cue(22, "accordion answers the reel", 14)
    acc_answer(22, 14, ["Bm", "Bm"], 0.65)
    cue(23, "toms kick the ball", 14)
    tom_fill(23, [14, 15], 0.55)
    # accordion answers in the reel's gaps
    cue(24, "the accordion answers the reel's bells (D6 hits), then the chromatic pickup E-F#-G-G#", 8)
    for k, m in enumerate([A5, Fs5, D5, A4]):
        sfn("acclead", t_of(24, 8 + k), S16 * 0.9, m, 0.75)
    tom_fill(24, [12, 13, 14, 15], 0.6)
    # bars 26-27: the hook with the magic bar, everything
    cue(25, "the hook returns over everything, glockenspiel and celesta; the MAGIC bar again (E major)")
    accent(t_of(25, 0), "drop", "hook returns", 0.9)
    crash(25, 0, 0.75); toll(25, 0, "D4", vel=0.5); boom(25, 0, 0.6)
    for j, (hk, key) in enumerate(((HK_A, "A"), (HK_D, "D"))):
        b = 25 + j
        mel(b, hk, 1.05, flute=1.0, rec=0.5, violin=1.15, glock=0.75, acclead=0.5, celesta=0.4, cel_tr=24)
        four(b, 1.0)
        claps(b, 1.0, tamb=0.65)
        sleigh(b, 0.9, "16")
        shaker16(b, 0.5)
        bass_bar(b, BOUNCE, 1.0)
        acc_pah(b, 0.95)
        counter(b, key, 0.65, tr=12, lo=False)
        lowstr_bar(b, 0.55)
    cc2_ramp("strings", t_of(25, 0), t_of(27, 0), 95, 105)
    belltree(26, 0, 0.5)
    # into the farewell: no cymbal swell (it is not a drop) -- a soft bell-tree shimmer and two gentle toms
    belltree(26, 12, 0.35)
    tom_fill(26, [12, 14], 0.4)

    # ============================================================ 49.09 FAREWELL (bars 28-32)
    section(27, "farewell", "deceptive turn to B minor: a solo violin sings the bells slowly; Gmaj7, Em7, D/A -> A, "
                            "then G to G MINOR; the groove keeps walking, softer")
    cue(27, "FAREWELL: deceptive cadence to B minor; solo violin sings the bells; strings swell; the groove walks on")
    accent(t_of(27, 0), "mood", "bittersweet: B minor (deceptive), solo violin", 1.0)
    toll(27, 0, "B3", vel=0.45, pan=-0.3, length=6.0)
    for j, ph in enumerate((BS1, BS2, BS3, BS4, BS5)):
        b = 27 + j
        mel(b, ph, 0.95, flute=0.0, solo=1.0, violin=0.0)
        four(b, 0.82)
        claps(b, 0.45)
        sleigh(b, 0.5, "8")
        shaker16(b, 0.32)
        bass_bar(b, SOFT, 0.85)
        acc_hold(b, 0.42)
        celesta_arp(b, 0.36, 2)
        pad(b, "strings", 0.7, voicing=lambda c: [m + 12 for m in CH[c][1][1:]])
        pad(b, "violas", 0.6)
        lowstr_bar(b, 0.6)
    # solo violin expression: bowed swells per phrase
    for b in range(27, 32):
        cc2_ramp("solo", t_of(b, 0), t_of(b, 6), 78, 108, steps=10)
        cc2_ramp("solo", t_of(b, 6), t_of(b, 12), 108, 92, steps=8)
        cc2_ramp("solo", t_of(b, 12), t_of(b + 1, 0) - 0.01, 92, 104, steps=8)
    cc2_ramp("strings", t_of(27, 0), t_of(30, 0), 60, 95, steps=12)
    cc2_ramp("strings", t_of(30, 0), t_of(32, 0), 95, 108, steps=8)
    cc2_ramp("violas", t_of(27, 0), t_of(32, 0), 55, 95, steps=12)
    cc2_ramp("lowstr", t_of(27, 0), t_of(32, 0), 70, 100, steps=12)
    # the flute answers in the gaps (echoes of the bells)
    ECHO = {27: [(12, 1, D6), (13, 1, B5), (14, 2, Fs5)], 28: [(12, 1, A5), (13, 1, Fs5), (14, 2, D5)],
            29: [(12, 1, D6), (13, 1, B5), (14, 2, G5)], 30: [(12, 1, E6), (13, 1, Cs6), (14, 2, A5)]}
    for b, fig in ECHO.items():
        for s, l, m in fig:
            sfn("flute", t_of(b, s), dur_of(b, s, l) * 0.95, m, 0.5)
            sfn("celesta", t_of(b, s), 0.4, m + 12, 0.45)
        ev("flute_answer", t_of(b, 12))
    cue(28, "Gmaj7: flute echoes the bells in every gap", 12)
    cue(29, "Em7: the bells rise to B5")
    cue(30, "D/A -> A (cadential 6/4): the violin rings from D6 down and lifts to C#6, the emotional peak of the farewell")
    cue(31, "G -> G MINOR: the bittersweet minor iv (B-flat) -- the last goodbye; the drum rolls back in", 8)
    accent(t_of(31, 8), "mood", "G minor (minor iv): B-flat sigh", 0.9)
    snare_roll(31, 8, 32, 0, 0.08, 0.55, rate=2)
    glock_run(31, 12, [D6, E6, Fs6, A6], 0.45)
    swell_into(32, 0, 0.5)

    # ============================================================ 58.18 RESOLUTION (bars 33-36)
    section(32, "resolution", "the hook comes home on flute, violins, celesta; the bells turn upside down and "
                              "ring up to D6; final chord, celesta and bell")
    cue(32, "RESOLUTION: the hook comes home (flute + violins + celesta 8va), groove back, bell D")
    accent(t_of(32, 0), "drop", "home: the hook returns", 0.9)
    crash(32, 0, 0.55); toll(32, 0, "D4", vel=0.5); boom(32, 0, 0.5)
    for j, ph in enumerate((HK_A, HK_B, FIN1)):
        b = 32 + j
        mel(b, ph, 1.0, flute=1.0, rec=0.5, violin=1.05, celesta=0.6, glock=(0.5 if b < 34 else 0.4))
        four(b, 0.95)
        claps(b, 0.9, tamb=0.5)
        sleigh(b, 0.75, "16" if b < 34 else "8")
        shaker16(b, 0.45)
        bass_bar(b, BOUNCE_LITE, 0.95)
        acc_pah(b, 0.85)
        counter(b, "A" if j == 0 else "B", 0.6, tr=12, lo=True) if j < 2 else pad(b, "strings", 0.7)
        lowstr_bar(b, 0.55)
    cc2_ramp("strings", t_of(32, 0), t_of(35, 0), 90, 100, steps=6)
    cc2_ramp("violas", t_of(32, 0), t_of(35, 0), 80, 92, steps=6)
    cue(33, "glockenspiel answer", 12)
    glock_run(33, 12, [Fs6, A6, B6, D6 + 12], 0.45)
    cue(32, "accordion and sleigh bells answer", 12)
    acc_answer(32, 12, ["D", "D"], 0.55)
    sleigh_shake(32, 12, 0.4, 0.25)
    cue(34, "the last call: B-G-E, the tail falls to C#5 (leading tone) and waits", 0)
    tom_fill(34, [12, 13, 14, 15], 0.5)
    sleigh_shake(34, 12, 0.55, 0.2)
    snare_roll(34, 12, 35, 0, 0.15, 0.55, rate=2)
    # final bar: the bells ring UP: D5 F#5 A5 -> D6, final chord
    cue(35, "FINAL: the bells ring upward D5-F#5-A5 -> D6 on flute, violins, celesta, glockenspiel; final chord")
    accent(t_of(35, 0), "final", "final hit: D major, kick + boom + bell + crash", 1.0)
    mel(35, FIN2, 1.0, flute=1.0, rec=0.45, violin=1.05, celesta=1.0, glock=0.6, mbox=0.4)
    kick_at(35, [0], 1.0)
    boom(35, 0, 0.8); crash(35, 0, 0.55); timp(35, 0, D3, 0.8)
    toll(35, 0, "D4", vel=0.6, pan=-0.3, length=4.0); toll(35, 8, "A4", vel=0.35, pan=0.3, length=3.0)
    belltree(35, 8, 0.45)
    accent(t_of(35, 8), "final", "the top D6 + bell tree: the last sparkle", 0.8)
    bass_note(35, 0, 6, D2, 1.0)
    for m in (D4, Fs4, A4):
        sfn("acc", t_of(35, 0) + 0.002, dur_of(35, 0, 12), m, 0.5)
    for m in (Fs5, A5, D6):
        sfn("strings", t_of(35, 0), dur_of(35, 0, 16) + TAIL - 0.2, m, 0.75)
    for m in (D4, A4):
        sfn("violas", t_of(35, 0), dur_of(35, 0, 16) + TAIL - 0.2, m, 0.65)
    sfn("lowstr", t_of(35, 0), dur_of(35, 0, 16) + TAIL - 0.2, D3, 0.65)
    cc2_ramp("strings", t_of(35, 0), LENGTH + TAIL, 100, 20, steps=20, shape=1.5)
    cc2_ramp("violas", t_of(35, 0), LENGTH + TAIL, 92, 15, steps=20, shape=1.5)
    cc2_ramp("lowstr", t_of(35, 0), LENGTH + TAIL, 90, 10, steps=20, shape=1.5)
    cel_run(35, 12, [D6 + 12, A6, Fs6, D6], 0.38)

    render_voices()
    return T


def _phrases(items, gap_s=0.5):
    items = sorted(items, key=lambda q: q[0])
    out, cur = [], []
    for it in items:
        if cur and it[0] - (cur[-1][0] + cur[-1][1]) > gap_s:
            out.append(cur); cur = []
        cur.append(it)
    if cur:
        out.append(cur)
    return out


PANS = {"flute": 0.0, "violin": 0.18, "solo": 0.08, "glock": 0.3, "celesta": -0.32, "mbox": 0.4, "acc": -0.38,
        "acclead": -0.25, "strings": 0.0, "violas": 0.0, "lowstr": 0.0, "trem": 0.0, "pizz": 0.35, "timp": 0.0}
WIDE = {"strings": 0.2, "violas": 0.15, "trem": 0.2, "lowstr": 0.0}


def render_voices():
    # soundfont voices: one render per voice per track (cached on disk)
    for trk, voices in SF_VOICES.items():
        notes = SFQ.get(trk, [])
        if not notes:
            continue
        cc = None
        if trk in EXPR:
            pts = sorted(SFCC.get(trk, [])) or [(0.0, 100)]
            cc = {2: [(0.0, pts[0][1])] + pts}
        for (bank, prog, g, adv, tr) in voices:
            nn = [dict(n, m=n["m"] + tr, t=max(0.0, n["t"] - adv)) for n in notes]
            x = F.render(nn, bank, prog, cc=cc, gain=0.5, tail=2.0, tag=trk)
            x = x[:N] * g
            if trk in WIDE:            # section strings: spread across the stage
                m = x.mean(1, keepdims=True); s = (x[:, :1] - x[:, 1:]) / 2
                x = np.hstack([m + s * (1 + WIDE[trk]), m - s * (1 + WIDE[trk])])
            p = PANS.get(trk, 0.0)
            if p:
                x = x * np.array([np.sqrt(1 - max(0, p)), np.sqrt(1 + min(0, p))])
            T[trk].buf[:len(x)] += x
    # bass: one continuous monophonic line per phrase (slides on the octave bounces)
    for ph in _phrases(BASSN, 0.25):
        t0 = ph[0][0]
        notes = [(t - t0, d, m, v, sl) for (t, d, m, v, sl) in ph]
        tot = notes[-1][0] + notes[-1][1]
        y = I_slide_bass(notes, tot)
        T["bass"].add(y, t0, 1.0, 0.0)
        for (t, d, m, v, sl) in ph:
            if not sl:
                T["sub"].add(I.sub(m, min(d, 0.5), v), t, 1.0, 0.0)


def I_slide_bass(notes, tot):
    import yf_inst as Y
    return Y.slide_bass(notes, tot, vel=1.0, glide_ms=18, bright=0.85, sub_level=0.6, drive=1.5)
