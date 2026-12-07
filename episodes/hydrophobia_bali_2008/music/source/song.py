"""
HYDROPHOBIA -- THE FEAR OF WATER (Bali, 2008-2010).  Score and arrangement.

138 BPM, 4/4.  A 6-beat hook intro (2.609 s: the narration window) then 34 bars = 61.739 s, looping
seamlessly into the intro.  Scale: PELOG SELISIR on E (ding dong deng dung dang ~ E F G B C, tuned in
gamelan cents, see bali_inst.CENTS) -- a five-tone mode whose half step E-F is the channel's Phrygian
'wrong note' fingerprint, native to Balinese music.

THE HOOK -- "Tirta" (holy water) -- a 3+3+2 | 3+3+2 figure (16ths: 0 3 6 | 8 11 14):

    CALL   E5 E5 F5 | B5 G5 F5      E5 C5 B4 C5 B4 ~~~ (drops answer: plink plink plunk)
    RESP   E5 E5 F5 | B5 G5 F5      E5 C5 B4 G4 F4 E4 ~~ (drops answer)

Repeated E, a semitone push to F, then the tritone leap F->B (the unease), falling back through G-F.
The answer bar descends; the call ends open on B, the response closes with the Phrygian F->E.

Orchestration: suling (bamboo flute) doubled by a gangsa pair (the DP 'pipe + fiddle' colour moved to Bali),
kotekan interlocking 16ths (polos left / sangsih right) generated from the melody, reyong stabs on the
3+3+2 accents, kendang interlock, kempli offbeats, ceng-ceng 16ths, gong ageng every 8 bars, kempur
every 4; rindik (bamboo) and jegog (giant bamboo bass) for the bamboo world; a four-on-the-floor kick,
a gallop/rolling bass with a pure sub, claps on 2 and 4.

THE WATER DROP is an instrument, developed through the track:
  intro      the drops ANSWER the hook (call and response)
  groove     answers + a syncopated drip rhythm (ghost-snare role)
  build      the drops get their own interlocking ostinato against the kotekan, and a bubble riser
  dark       deep 'plunks' in a well, a semitone drip (F-E) and the SPASM stops: the band chokes,
             only stuttering drops remain, then the band slams back
  climax     the drops DOUBLE the main melody an octave up (a water glockenspiel) + 16th drip lattice
  ending     the last drops fall down the scale back into the hook at 0.000 s
"""
import numpy as np
from collections import defaultdict
import dsp as D
from dsp import SR
import instruments as I
import bali_inst as B
from bali_inst import pelog
import samples as S

BPM = 138.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
INTRO_STEPS = 24                     # 6 beats
INTRO = INTRO_STEPS * S16            # 2.6087 s
NBARS = 34
LENGTH = INTRO + NBARS * BAR         # 61.739 s
TAIL = 4.0
N = int(round((LENGTH + TAIL) * SR))
NLOOP = int(round(LENGTH * SR))
SWING = 0.53                         # percussion 16ths only; the gamelan is straight


def t_of(bar, step=0.0, swing=False):
    """bar = main-section bar (0..33; the intro is bar -1.5 .. 0).  step in 16ths."""
    st = float(step)
    if swing:
        pair = np.floor(st / 2); r = st - 2 * pair
        frac = r * SWING if r <= 1 else SWING + (r - 1) * (1 - SWING)
        st = (pair + frac) * 2
    return INTRO + bar * BAR + st * S16


def t_in(step, swing=False):
    """intro step 0..23"""
    return t_of(0, step - INTRO_STEPS, swing)


def hum_t(sd=0.002):
    return D.rng().normal(0, sd)


# ------------------------------------------------------------------ pitches (scale steps; 0 = E4)
E4_, F4_, G4_, B4_, C5_, E5_, F5_, G5_, B5_, C6_, E6_, F6_, G6_ = range(13)
DEG_NAME = ["E", "F", "G", "B", "C"]


def NAME(deg):
    o, d = divmod(int(deg), 5)
    return f"{DEG_NAME[d]}{4 + o + (1 if d == 4 else 0)}"      # the scale starts on E: C is above B


# melody motifs: (step, len16, scale_step, opt)
CALL1 = [(0, 3, E5_, "acc"), (3, 3, E5_, ""), (6, 2, F5_, "acc"), (8, 3, B5_, "acc"), (11, 3, G5_, ""),
         (14, 2, F5_, "")]
CALL2 = [(0, 3, E5_, "acc"), (3, 3, C5_, ""), (6, 2, B4_, "acc"), (8, 2, C5_, ""), (10, 6, B4_, "long")]
RESP2 = [(0, 3, E5_, "acc"), (3, 3, C5_, ""), (6, 2, B4_, "acc"), (8, 2, G4_, ""), (10, 2, F4_, "acc"),
         (12, 4, E4_, "long")]
# build: ornamented call (16th turn into the tritone) + the second tune (B-part)
CALL1_ORN = [(0, 3, E5_, "acc"), (3, 3, E5_, ""), (6, 1, F5_, "acc"), (7, 1, G5_, ""), (8, 3, B5_, "acc"),
             (11, 1, C6_, ""), (12, 2, B5_, ""), (14, 2, G5_, "")]
CALL2_UP = [(0, 3, F5_, "acc"), (3, 3, E5_, ""), (6, 2, C5_, "acc"), (8, 2, E5_, ""), (10, 6, G5_, "long")]
TUNE_B1 = [(0, 2, G5_, ""), (2, 2, B5_, ""), (4, 3, C6_, "acc"), (7, 1, B5_, ""), (8, 2, G5_, "acc"),
           (10, 2, F5_, ""), (12, 4, E5_, "long")]
TUNE_B2 = [(0, 2, F5_, ""), (2, 2, G5_, ""), (4, 3, B5_, "acc"), (7, 1, G5_, ""), (8, 2, F5_, "acc"),
           (10, 2, E5_, ""), (12, 4, C5_, "long")]
TUNE_B4 = [(0, 2, F5_, "acc"), (2, 2, E5_, ""), (4, 2, C5_, ""), (6, 2, B4_, "acc"), (8, 4, C5_, ""),
           (12, 4, B4_, "hang")]
# dark: the hook INVERTED and pushed down (tenor suling), the F-E semitone shiver
DARK1 = [(0, 3, B4_, "acc"), (3, 3, B4_, ""), (6, 2, C5_, "acc"), (8, 3, F4_, "acc"), (11, 3, G4_, ""),
         (14, 2, C5_, "")]
DARK2 = [(0, 3, B4_, "acc"), (3, 3, G4_, ""), (6, 2, F4_, "acc"), (8, 8, E4_, "shiver")]
DARK3 = [(0, 3, B4_, "acc"), (3, 3, B4_, ""), (6, 2, C5_, "acc"), (8, 3, F5_, "acc"), (11, 3, E5_, ""),
         (14, 2, C5_, "")]
DARK4 = [(0, 3, B4_, "acc"), (3, 3, C5_, ""), (6, 2, B4_, "acc"), (8, 2, G4_, ""), (10, 2, F4_, "acc"),
         (12, 4, E4_, "long")]
# climax: the call climbs to E6, the response to the top
CALL1_HI = [(0, 3, E5_, "acc"), (3, 3, E5_, ""), (6, 2, F5_, "acc"), (8, 3, B5_, "acc"), (11, 3, C6_, ""),
            (14, 2, E6_, "acc")]
CALL2_HI = [(0, 3, E6_, "acc"), (3, 3, C6_, ""), (6, 2, B5_, "acc"), (8, 2, C6_, ""), (10, 6, B5_, "long")]
RESP2_HI = [(0, 3, E6_, "acc"), (3, 3, C6_, ""), (6, 2, B5_, "acc"), (8, 2, G5_, ""), (10, 2, F5_, "acc"),
            (12, 4, E5_, "long")]
FINAL = [(0, 3, E5_, "acc"), (3, 3, C5_, ""), (6, 2, B4_, "acc"), (8, 2, G4_, ""), (10, 2, F4_, "acc"),
         (12, 4, E4_, "end")]

# ------------------------------------------------------------------ bass roots (scale steps, octave 1)
# bass lives in 62-98 Hz (like the DP / Yellow Fever basses); the kick carries the sub bloom
B1_, C2_, E1_, F1_, G1_ = -12, -11, -10, -9, -8     # names kept short: 'E1_' is the E2 root (82 Hz)
E2_ = -10
ROOTS = {}   # bar -> [(step, root)]


def roots(bar, spec):
    ROOTS[bar] = spec


def root_at(bar, step):
    spec = ROOTS.get(bar, [(0, E1_)])
    r = spec[0][1]
    for s, rr in spec:
        if step >= s:
            r = rr
    return r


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
            i += NLOOP
        m = min(len(x), N - i)
        if m > 0:
            self.buf[i:i + m] += x[:m] * gain


NAMES = ["suling", "suling_lo", "gangsa", "kantil", "polos", "sangsih", "reyong", "rindik", "angklung",
         "drop", "drop_mel", "drip", "plunk", "riser", "jegog", "bass", "sub", "kick", "clap", "kendang",
         "kendang_lo", "kempli", "ceng", "gong", "kempur"]
T = {}
SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS = [], [], [], [], [], []
EVENTS = defaultdict(list)
BASSN = []


def reset():
    T.clear()
    for L in (SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS, BASSN):
        L.clear()
    EVENTS.clear()
    ROOTS.clear()
    D.reseed(2008)
    for k in NAMES:
        T[k] = Track(k)


def section(t, name, desc):
    SECTIONS.append(dict(time=round(float(t), 4), name=name, desc=desc))


def accent(t, kind, desc, strength=1.0):
    ACCENTS.append(dict(time=round(float(t), 4), type=kind, description=desc, strength=strength))


def cue(t, text):
    CUES.append(dict(time=round(float(t), 4), text=text))


def ev(kind, t, **kw):
    e = round(float(t) % LENGTH, 4)
    EVENTS[kind].append(e if not kw else dict(t=e, **kw))


def gap(t0, t1, keep, label):
    GAPS.append((t0, t1, tuple(keep)))
    accent(t0, "spasm_stop", f"SPASM: the band chokes ({label}); only {', '.join(keep)} continue", 1.0)
    accent(t1, "slam_back", "band slams back on the downbeat", 1.0)


# ------------------------------------------------------------------ sample kits (kendang, clap)
KIT = {}


def kits():
    if KIT:
        return KIT
    P = "Membranophones/Struck Membranophones/"
    Q = "Idiophones/Struck Idiophones/"
    K = KIT
    K["clap"] = S.kit(Q + "Claps/SoloClap_*.wav")
    K["clap_grp"] = S.kit(Q + "Claps/Clap_rr*.wav")
    # kendang: wadon (female, low) 'dag' / 'dug', lanang (male, high) 'pak' / 'tut' / 'ka'
    K["dag"] = S.kit(P + "Conga/Tumba_HitN_*.wav")
    K["dug"] = S.kit(P + "Conga/Conga_HitN_*.wav")
    K["doum"] = S.kit(P + "Darbuka/Darbuka_1_hit_*.wav")
    K["pak"] = S.kit(P + "Darbuka/Darbuka_2_hit_*.wav")
    K["tek"] = S.kit(P + "Darbuka/Darbuka_3_hit_*.wav")
    K["ka"] = S.kit(P + "Bongos/BongoH_HitMuted1_*.wav")
    K["tut"] = S.kit(P + "Bongos/BongoL_Hit1_*.wav")
    K["frame"] = S.kit(P + "Frame Drum/HDrumL_Hit_v3*.wav")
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
    v = vel * D.rng().uniform(0.92, 1.04)
    T[trk].add(x, t + hum_t(0.0015), v, pan)


# ------------------------------------------------------------------ melody
_seed = [0]


def nseed():
    _seed[0] += 1
    return _seed[0]


def play_mel(bar, notes, vel=1.0, sul=1.0, which="alto", trk="suling", tr=0, gang=0.0, gang_tr=0, kant=0.0,
             rind=0.0, rind_tr=0, drops=0.0, drops_tr=5, log=True, upto=None, frm=0, intro=False, pan=0.0,
             grace=True):
    """lead melody: suling (+ gangsa unison doubling, kantilan octave, rindik bamboo, droplet doubling)."""
    tt = t_in if intro else (lambda s: t_of(bar, s))
    nxt = {}
    for i, nt in enumerate(notes):
        nxt[i] = notes[i + 1][0] if i + 1 < len(notes) else 16
    for i, (s, l, deg, opt) in enumerate(notes):
        if upto is not None and s >= upto:
            continue
        if s < frm:
            continue
        deg = deg + tr
        m = pelog(deg)
        t = tt(s) + hum_t(0.002)
        d = l * S16 * 0.92
        v = vel * (1.0 if s % 4 == 0 else 0.95 if s % 2 == 0 else 0.92)
        sc, vib, fall, gr = 0.0, None, 0.0, None
        if opt == "acc":
            v *= 1.08
            if grace and D.rng().random() < 0.7:
                gr = (pelog(deg + 1) - m, 0.045)          # suling 'flick' from the upper neighbour
        elif opt == "long":
            vib = 24; d = l * S16 * 0.96; sc = -20
        elif opt == "hang":
            vib = 32; d = l * S16 * 0.98; sc = -25
        elif opt == "end":
            vib = 22; d = l * S16 * 1.6; fall = 0
        elif opt == "shiver":
            vib = 0; d = l * S16 * 0.98
        if sul and vel > 0:
            if opt == "shiver":
                # the swallowing spasm as a musical figure: E-F-E-F trill that tightens (32nds)
                x = I.recorder(m, d, v * sul, which=which, trill=(pelog(deg + 1) - m, 9.2, 0.12), breath=0.6,
                               release=0.06)
            else:
                x = B.suling(m, d, v * sul, which=which, grace=gr, vib=vib, scoop=sc, fall=fall, seed=nseed())
            off = (gr[1] if gr else 0.0)
            T[trk].add(x, t - off, 1.0, pan)
        if log:
            MELODY.append(dict(time=round(float(tt(s)), 4), dur=round(l * S16, 4), note=NAME(deg),
                               midi=round(float(m), 2), bar=(bar + 1) if not intro else 0, step=s, layer=trk))
            ev("melody_note", tt(s))
        if gang:
            gd = (nxt[i] - s) * S16 * 0.98
            T["gangsa"].add(B.gangsa(pelog(deg + gang_tr), gd, gang * (1.08 if opt == "acc" else 0.95),
                                     seed=nseed()), tt(s) + hum_t(0.0015), 1.0)
        if kant:
            gd = (nxt[i] - s) * S16 * 0.98
            T["kantil"].add(B.gangsa(pelog(deg + 5), gd, kant * (1.05 if opt == "acc" else 0.9), seed=nseed(),
                                     bright=0.9), tt(s) + 0.003 + hum_t(0.0015), 1.0)
        if rind:
            T["rindik"].add(B.rindik(pelog(deg + rind_tr), l * S16, rind, seed=nseed()), tt(s) + hum_t(0.002),
                            1.0, -0.2)
        if drops:
            dm = pelog(deg + drops_tr)
            T["drop_mel"].add(B.droplet(dm, drops * (1.1 if opt == "acc" else 0.9), seed=nseed(), kind="plink"),
                              tt(s) + hum_t(0.002), 1.0, D.rng().uniform(-0.35, 0.35))
            ev("drop_melody", tt(s), note=NAME(deg + drops_tr))


def melody_deg_at(notes, step):
    d = notes[0][2]
    for s, l, deg, o in notes:
        if s <= step:
            d = deg
    return d


# ------------------------------------------------------------------ kotekan (interlocking gangsa 16ths)
KOT_TELU = [[0, 1, 0, -1], [0, -1, 0, 1], [0, 1, 1, 0], [0, -1, -1, 0]]
KOT_EMPAT = [[0, 2, 1, -1], [0, 1, 2, 1]]


def kotekan(bar, notes, vel=1.0, kind="telu", var=0, upto=16, frm=0, oct_=-5, choke=None):
    """polos (left) / sangsih (right) interlock outlining the melody (pokok = melody note on each beat).
    choke: (from_step, to_step) -- the 'spasm' stutter: notes damped to 32nd fragments."""
    for beat in range(4):
        p = melody_deg_at(notes, beat * 4) + oct_
        pat = (KOT_TELU if kind == "telu" else KOT_EMPAT)[(var + beat) % (2 if kind == "empat" else 4)]
        for i, off in enumerate(pat):
            s = beat * 4 + i
            if s < frm or s >= upto:
                continue
            t = t_of(bar, s) + hum_t(0.0012)
            dmp = S16 * 0.95
            if choke and choke[0] <= s < choke[1]:
                dmp = S16 * 0.35
            accv = 1.06 if i == 0 else (0.9 if i == 2 else 0.84)
            v = vel * accv * D.rng().uniform(0.94, 1.03)
            n = p + off
            if kind == "telu":
                if off <= 0:
                    T["polos"].add(B.gangsa(pelog(n), dmp, v, seed=nseed()), t, 1.0, -0.15)
                if off >= 0:
                    T["sangsih"].add(B.gangsa(pelog(n), dmp, v, seed=nseed()), t + 0.002, 1.0, 0.15)
            else:
                if off <= 0 or (i == 0):
                    T["polos"].add(B.gangsa(pelog(p + min(off, 0)), dmp, v, seed=nseed()), t, 1.0, -0.15)
                if off >= 1 or i == 0:
                    T["sangsih"].add(B.gangsa(pelog(p + (off if off >= 1 else 2)), dmp, v, seed=nseed()),
                                     t + 0.002, 1.0, 0.15)
            ev("kotekan", t)


# ------------------------------------------------------------------ reyong, rindik, angklung
def reyong_stab(bar, steps, notes, vel=1.0, chord=(0, 2), muted=False, oct_=0):
    for s in steps:
        p = melody_deg_at(notes, s) + oct_
        t = t_of(bar, s) + hum_t(0.0015)
        for j, c in enumerate(chord):
            T["reyong"].add(B.reyong(pelog(p + c), S16 * (1.6 if not muted else 0.5), vel * (1.0 if j == 0 else 0.8),
                                     seed=nseed(), muted=muted), t + 0.003 * j, 1.0, -0.35 + 0.7 * j)
        ev("reyong", t)


def rindik_ost(bar, notes, vel=1.0, upto=16):
    """bamboo interlock: high 8th offbeats + low 'e'/'a' 16ths (joged bumbung bounce)"""
    for s in range(upto):
        p = melody_deg_at(notes, s)
        if s % 4 == 2:
            T["rindik"].add(B.rindik(pelog(p), 0.2, vel, seed=nseed()), t_of(bar, s, True) + hum_t(0.002), 1.0, 0.35)
            ev("rindik", t_of(bar, s, True))
        elif s % 4 in (1, 3) and s % 8 != 7:
            T["rindik"].add(B.rindik(pelog(p - 3), 0.15, vel * 0.62, seed=nseed()), t_of(bar, s, True) + hum_t(0.002),
                            1.0, -0.35)


def angklung_bar(bar, deg, vel=1.0, steps=(0, 8)):
    for s in steps:
        T["angklung"].add(B.angklung(pelog(deg), 8 * S16 * 0.95, vel, bpm=BPM, seed=nseed()), t_of(bar, s), 1.0, 0.0)


# ------------------------------------------------------------------ water
def drop(t, deg, vel=1.0, pan=None, kind="plink", trk="drop", tag="drop", **kw):
    p = D.rng().uniform(-0.6, 0.6) if pan is None else pan
    T[trk].add(B.droplet(pelog(deg) if kind != "plunk" else pelog(deg), vel, seed=nseed(), kind=kind, **kw), t,
               1.0, p)
    ev(tag, t, note=NAME(deg))


def answer(bar, steps_degs, vel=1.0, intro=False, label="drops answer the hook"):
    tt = t_in if intro else (lambda s: t_of(bar, s))
    pans = [-0.5, 0.45, -0.2, 0.6, -0.6]
    for i, (s, deg) in enumerate(steps_degs):
        drop(tt(s), deg, vel * (1.0 if i == 0 else 0.9), pan=pans[i % len(pans)], tag="drop_answer")
    accent(tt(steps_degs[0][0]), "drop_answer", label + ": " + "-".join(NAME(d) for _, d in steps_degs), 0.7)


def drip_lattice(bar, vel=1.0, pattern="groove", deg_hi=E6_):
    """drip rhythm on the 16th grid"""
    if pattern == "groove":        # syncopated ghost-snare role
        pts = [(3, deg_hi, 0.8), (7, B5_, 0.55), (10, deg_hi, 0.7), (14, G5_, 0.6)]
    elif pattern == "ostinato":    # its own interlocking tune
        pts = [(1, B5_, 0.6), (3, E6_, 0.85), (6, C6_, 0.6), (9, G5_, 0.6), (11, B5_, 0.85), (14, E6_, 0.7)]
    elif pattern == "lattice":     # climax: dense, light
        pts = [(1, G6_, 0.45), (3, E6_, 0.7), (5, F6_, 0.4), (7, B5_, 0.6), (9, G6_, 0.45), (11, E6_, 0.7),
               (13, F6_, 0.4), (15, C6_, 0.6)]
    elif pattern == "dark":        # semitone shiver, slow
        pts = [(2, F5_, 0.7), (6, E5_, 0.6), (10, F5_, 0.7), (13, E5_, 0.5)]
    else:
        pts = []
    for s, d, v in pts:
        kind = "tick" if (pattern == "lattice" and v < 0.5) else "plink"
        T["drip"].add(B.droplet(pelog(d), vel * v, seed=nseed(), kind=kind), t_of(bar, s, True) + hum_t(0.002), 1.0,
                      D.rng().uniform(-0.7, 0.7))
        ev("drip", t_of(bar, s, True))


def plunk(t, deg=E4_, vel=1.0, pan=0.0):
    T["plunk"].add(B.droplet(pelog(deg), vel, seed=nseed(), kind="plunk"), t, 1.0, pan)
    ev("plunk", t)
    accent(t, "plunk", f"deep drop into the well ({NAME(deg)})", 0.7)


def riser(bar, from_step, steps, top=E6_, vel=1.0, intro=False):
    t0 = (t_in(from_step) if intro else t_of(bar, from_step))
    x, evs = B.bubble_riser(steps, S16, pelog(top), vel, seed=nseed(), scale_fn=lambda d: pelog(top + d), span=9)
    T["riser"].add(D.to_st(x), t0, 1.0, 0.0)
    for (tt, m) in evs:
        ev("riser_drop", t0 + tt)
    accent(t0, "bubble_riser", f"bubble riser: accelerating drops climbing to {NAME(top)}", 0.8)


def stutter_drops(t0, dur, deg_a=F5_, deg_b=E5_, vel=0.9):
    """during a spasm stop: drops in 32nds alternating the semitone, rushing"""
    k = 0
    t = 0.0
    while t < dur - 0.03:
        deg = deg_a if k % 2 == 0 else deg_b
        T["drop"].add(B.droplet(pelog(deg), vel * (0.6 + 0.4 * t / dur), seed=nseed(), kind="plink"), t0 + t, 1.0,
                      0.5 if k % 2 else -0.5)
        ev("spasm_drop", t0 + t)
        t += S16 / 2 * (1.0 - 0.35 * t / dur)
        k += 1


def angsel(bar, notes, steps=(10, 13), vel=1.0, label="angsel"):
    """kebyar ANGSEL: the whole ensemble hits syncopated unison accents (cued by the kendang), the gangsa
    choke right after each hit.  The kotekan of that bar stops at the first hit (call kotekan(upto=...))."""
    for j, s in enumerate(steps):
        t = t_of(bar, s)
        p = melody_deg_at(notes, s) - 5
        v = vel * (0.95 if j == 0 else 1.05)
        for c, pn in ((0, -0.35), (2, 0.35), (5, 0.0)):
            T["polos" if c == 0 else "sangsih"].add(B.gangsa(pelog(p + c), S16 * 0.8, v * 0.9, seed=nseed()), t, 1.0, pn)
            T["reyong"].add(B.reyong(pelog(p + c + 5), S16 * 0.7, v * 0.7, seed=nseed(), muted=False), t + 0.002, 1.0,
                            -pn)
        T["ceng"].add(B.cengceng(v * 1.1, seed=nseed(), open_=True), t, 1.0, -0.3)
        T["ceng"].add(B.cengceng(v * 0.9, seed=nseed(), open_=True), t + 0.004, 1.0, 0.3)
        hit("kendang", "pak", t, v * 0.6, 0.15)
        hit("kendang_lo", "dag", t + 0.002, v * 0.55, -0.1)
        ev("angsel", t)
    accent(t_of(bar, steps[0]), "angsel", f"ANGSEL: ensemble unison accents on 16ths {'+'.join(map(str, steps))}", 0.9)


# ------------------------------------------------------------------ bass
BASS_PATS = {
    # (step, len16, octave_add_steps, vel, accent_jegog)
    "GALLOP": [(2, 1, 0, 1.0), (3, 1, 0, 0.72), (6, 1, 0, 0.95), (7, 1, 5, 0.7), (10, 1, 0, 1.0), (11, 1, 0, 0.72),
               (14, 1, 0, 0.95), (15, 1, 5, 0.75)],
    "INTRO": [(0, 4, 0, 1.0), (6, 2, 0, 0.8), (10, 2, 5, 0.75), (12, 4, 0, 0.9)],
    "ROLL": [(1, 1, 0, 0.7), (2, 1, 0, 1.0), (3, 1, 0, 0.78), (5, 1, 0, 0.7), (6, 1, 5, 0.95), (7, 1, 0, 0.78),
             (9, 1, 0, 0.7), (10, 1, 0, 1.0), (11, 1, 0, 0.78), (13, 1, 0, 0.7), (14, 1, 5, 0.95), (15, 1, 0, 0.8)],
    "DARK": [(2, 2, 0, 1.0), (6, 2, 0, 0.9), (8, 1, 5, 0.7), (10, 2, 0, 1.0), (13, 1, 0, 0.75), (14, 2, 1, 0.9)],
}


def bass_pat(bar, kind, vel=1.0, upto=16, frm=0):
    for s, l, oc, v in BASS_PATS[kind]:
        if s >= upto or s < frm:
            continue
        r = root_at(bar, s)
        BASSN.append((t_of(bar, s), l * S16 * 0.85, pelog(r + oc), vel * v))
    ev("bass_bar", t_of(bar))


def jegog_hit(bar, step, deg=None, vel=1.0, dur=None):
    r = root_at(bar, step) + 5 if deg is None else deg
    T["jegog"].add(B.jegog(pelog(r), dur or 2 * BEAT, vel, seed=nseed()), t_of(bar, step) + hum_t(0.001), 1.0, 0.0)
    ev("jegog", t_of(bar, step), note=NAME(r))


def render_bass():
    """one monophonic pluck bass + a pure sub that follows it"""
    for t, d, m, v in BASSN:
        x = I.bass(m, d, v, bright=0.9, punch=1.1, release=0.025)
        T["bass"].add(x, t, 1.0, 0.0)
    # sub: continuous sine following the root (legato), gated per note
    sub = np.zeros(N)
    for t, d, m, v in BASSN:
        i = int(t * SR); n = int((d + 0.03) * SR)
        f = B.hz(m - 12 if m >= pelog(-7) - 0.01 else m)
        tt = np.arange(n) / SR
        env = np.minimum(1, tt / 0.004) * np.minimum(1, (n / SR - tt) / 0.02)
        x = np.sin(2 * np.pi * f * tt) * env * v
        j = min(n, N - i)
        sub[i:i + j] += x[:j]
    T["sub"].buf += np.stack([sub, sub], 1) * 0.5


# ------------------------------------------------------------------ drums
_KICK = {}


def kick_at(bar, steps, vel=1.0):
    if "k" not in _KICK:
        _KICK["k"] = I.kick(1.0, tune=45.0, decay=0.16, click=1.15)
        _KICK["big"] = I.kick(1.0, tune=42.0, decay=0.3, click=1.3)
    for s in steps:
        t = t_of(bar, s)
        T["kick"].add(_KICK["k"] * vel, t, 1.0, 0.0)
        KICKS.append((t, vel)); ev("kick", t)


def big_kick(t, vel=1.0):
    if "big" not in _KICK:
        kick_at(0, [], 0)
    T["kick"].add(_KICK["big"] * vel, t, 1.0, 0.0)
    KICKS.append((t, vel)); ev("kick", t)


def four(bar, vel=1.0, upto=16, frm=0):
    kick_at(bar, [s for s in (0, 4, 8, 12) if frm <= s < upto], vel)


def claps(bar, vel=1.0, steps=(4, 12), group=0.35):
    for s in steps:
        hit("clap", "clap", t_of(bar, s), vel, D.rng().uniform(-0.12, 0.12))
        if group:
            hit("clap", "clap_grp", t_of(bar, s) + 0.004, group, 0.0)
        hit("kendang", "pak", t_of(bar, s) + 0.001, vel * 0.55, 0.1)     # the kendang 'pak' welded to the clap
        ev("clap", t_of(bar, s))


def kempli_bar(bar, vel=1.0, steps=(2, 6, 10, 14)):
    for s in steps:
        T["kempli"].add(B.kempli(vel * (1.0 if s % 4 == 2 else 0.6), seed=nseed()), t_of(bar, s, True) + hum_t(0.001),
                        1.0, 0.3)
        ev("kempli", t_of(bar, s, True))


def ceng_bar(bar, vel=1.0, upto=16, dense=True):
    for s in range(upto):
        if not dense and s % 2 == 0:
            continue
        v = vel * (1.0 if s % 4 == 2 else 0.55 if s % 2 == 1 else 0.35)
        T["ceng"].add(B.cengceng(v, seed=nseed(), open_=(s % 8 == 6)), t_of(bar, s, True) + hum_t(0.0012), 1.0, -0.4)


KEND = {   # (step, stroke, vel)
    "groove": [(1, "ka", 0.35), (3, "dug", 0.75), (6, "ka", 0.45), (7, "dag", 0.8), (9, "ka", 0.35),
               (10, "dug", 0.7), (11, "tut", 0.5), (14, "ka", 0.5), (15, "dag", 0.85)],
    "drive": [(1, "ka", 0.4), (2, "tek", 0.5), (3, "dug", 0.8), (5, "ka", 0.35), (6, "tek", 0.5), (7, "dag", 0.85),
              (9, "ka", 0.4), (10, "dug", 0.75), (11, "dag", 0.6), (13, "tek", 0.45), (14, "dug", 0.7),
              (15, "dag", 0.9)],
    "dark": [(3, "dag", 0.85), (7, "doum", 0.7), (10, "dag", 0.8), (11, "tek", 0.4), (14, "doum", 0.7),
             (15, "dag", 0.75)],
}
STROKE = {"dag": ("dag", -0.15, 0, "kendang_lo"), "dug": ("dug", 0.1, 0, "kendang"),
          "doum": ("doum", -0.1, -2, "kendang_lo"), "pak": ("pak", 0.2, 0, "kendang"),
          "tek": ("tek", 0.25, 0, "kendang"), "ka": ("ka", 0.3, 0, "kendang"), "tut": ("tut", 0.15, 0, "kendang")}


def kendang(bar, kind="groove", vel=1.0, upto=16, frm=0):
    for s, st, v in KEND[kind]:
        if frm <= s < upto:
            k, p, pitch, trk = STROKE[st]
            hit(trk, k, t_of(bar, s, True), vel * v, p, pitch=pitch)
            ev("kendang_" + st, t_of(bar, s, True))


def kendang_fill(bar, frm=8, vel=1.0, intro=False, strokes=None):
    """cedugan-style 16th fill, crescendo: alternating pak / dug, ends on a dag"""
    tt = t_in if intro else (lambda s: t_of(bar, s))
    seq = strokes or ["pak", "dug", "pak", "tek", "pak", "dug", "tek", "dag"]
    n = 16 - frm if not intro else 24 - frm
    for i in range(n):
        s = frm + i
        st = seq[i % len(seq)] if i < n - 1 else "dag"
        k, p, pitch, trk = STROKE[st]
        v = vel * (0.45 + 0.55 * (i + 1) / n)
        hit(trk, k, tt(s), v, p, pitch=pitch)
        ev("kendang_fill", tt(s))
    accent(tt(frm), "fill", "kendang fill (16ths, crescendo)", 0.7)


def gong_hit(t, kind="gong", vel=1.0):
    if kind == "gong":
        T["gong"].add(B.gong(pelog(-15) + 12, vel, length=6.0, throb=2.4, seed=nseed()), t, 1.0, 0.0)   # E2
        accent(t, "gong", "GONG AGENG (phrase start)", 1.0)
    elif kind == "kempur":
        T["kempur"].add(B.gong(pelog(-12) + 12, vel, length=3.5, throb=3.4, seed=nseed()), t, 1.0, -0.1)  # B2
        accent(t, "kempur", "kempur (half-phrase gong)", 0.8)
    else:   # klentong
        T["kempur"].add(B.gong(pelog(-2) + 12 - 12, vel * 0.6, length=1.6, throb=5, which="p", seed=nseed()), t, 1.0, 0.2)
    ev(kind, t)


# ------------------------------------------------------------------ arrangement
def hook_bars(b0, mels, **kw):
    for i, m in enumerate(mels):
        play_mel(b0 + i, m, **kw)


def standard_roots(b0, cycle="main"):
    if cycle == "main":       # E | C . B | E | C . F E
        roots(b0, [(0, E1_)]); roots(b0 + 1, [(0, C2_), (8, B1_)]); roots(b0 + 2, [(0, E1_)])
        roots(b0 + 3, [(0, C2_), (8, F1_), (12, E1_)])
    elif cycle == "tuneB":    # C | F . G | C | B
        roots(b0, [(0, C2_)]); roots(b0 + 1, [(0, F1_), (8, G1_)]); roots(b0 + 2, [(0, C2_)])
        roots(b0 + 3, [(0, B1_)])
    elif cycle == "dark":     # F | E | F | C . F E
        roots(b0, [(0, F1_)]); roots(b0 + 1, [(0, E1_)]); roots(b0 + 2, [(0, F1_)])
        roots(b0 + 3, [(0, C2_), (8, F1_), (12, E1_)])


HOOK4 = [CALL1, CALL2, CALL1, RESP2]


def arrange():
    reset()
    # ================================================================ INTRO (0 - 2.609 s): the hook, the water
    section(0.0, "intro_hook", "the hook alone on suling + gangsa, drops answer; space for the narration")
    cue(0.0, "HOOK: suling + gangsa play the call (E E F | B G F) from sample 0")
    play_mel(0, CALL1, vel=0.9, sul=0.95, gang=0.95, intro=True)
    gong_hit(t_in(0), "klentong", 0.55)
    # drops answer (steps 16-19), then a bubble riser + kendang pickup into the beat
    answer(0, [(16, B5_), (17, G5_), (18, E5_)], 0.95, intro=True, label="first drops answer the hook")
    riser(0, 19, 5, top=E6_, vel=0.7, intro=True)
    kendang_fill(0, frm=20, vel=0.85, intro=True, strokes=["pak", "pak", "dug", "dag"])
    T["reyong"].add(B.reyong(pelog(B4_), S16 * 2, 0.8, seed=nseed()), t_in(22), 1.0, -0.3)
    T["reyong"].add(B.reyong(pelog(E5_), S16 * 2, 0.8, seed=nseed()), t_in(22) + 0.003, 1.0, 0.3)
    ev("reyong", t_in(22))
    roots(-1, [(0, E1_)])
    jegog_hit(-1, 8, deg=E1_ + 5, vel=0.65, dur=BEAT * 2)       # bamboo bass under the hook (bar -1 step 8 = 0.87 s)

    # ================================================================ GROOVE (bars 1-8): beat entrance, hook x2
    section(t_of(0), "groove", "beat entrance on the gong: kick, gallop bass, claps, kendang; hook twice")
    cue(t_of(0), "BEAT IN: gong ageng + kick + bass on the downbeat")
    accent(t_of(0), "beat_in", "BEAT ENTRANCE: gong ageng, kick, bass, claps", 1.0)
    standard_roots(0, "main")
    standard_roots(4, "main")
    hook_bars(0, HOOK4, vel=1.0, gang=0.85)
    hook_bars(4, HOOK4, vel=1.0, gang=0.9, rind=0.45, rind_tr=0)
    for b in range(8):
        four(b)
        claps(b, 0.9)
        kempli_bar(b, 0.8)
        kendang(b, "groove", 0.9, upto=(12 if b in (3, 7) else 16))
        bass_pat(b, "GALLOP", 0.95 if b < 4 else 1.0)
        if b >= 4:
            ceng_bar(b, 0.75, dense=(b >= 6))
            kotekan(b, HOOK4[b % 4], 0.62, "telu", var=b, upto=(10 if b == 5 else 16))
            drip_lattice(b, 0.55, "groove")
        if b >= 2:
            reyong_stab(b, (6, 14), HOOK4[b % 4], 0.55, chord=(0, 2))
    gong_hit(t_of(0), "gong", 1.0)
    gong_hit(t_of(4), "kempur", 0.9)
    for b in (0, 4):
        jegog_hit(b, 0, vel=0.9)
    jegog_hit(2, 0, vel=0.7); jegog_hit(6, 0, vel=0.75)
    # answers: after the call (open B) and after the response
    answer(1, [(12, B5_), (13, G5_), (14, E5_)], 0.9)
    answer(3, [(14, F5_), (15, E5_)], 0.85, label="drops echo the Phrygian F-E")
    answer(5, [(11, B5_), (14, G5_), (15, E5_)], 0.9, label="drops interlock with the angsel")
    kendang_fill(3, 12, 0.8)
    kendang_fill(7, 12, 0.9)
    riser(7, 12, 4, top=E6_, vel=0.7)
    answer(7, [(14, F5_)], 0.6, label="last drop of the groove")
    cue(t_of(4), "KOTEKAN IN: gangsa interlock (polos L / sangsih R), ceng-ceng, rindik doubling, drip rhythm")
    accent(t_of(4), "layer_in", "kotekan + ceng-ceng + drips enter", 0.8)
    cue(t_of(2), "REYONG stabs on the 'and' of 2 and 4")
    accent(t_of(2), "layer_in", "reyong kettle-gong stabs enter (offbeats of 2 and 4)", 0.6)
    accent(t_of(6), "layer_in", "ceng-ceng go to full 16ths; rindik bamboo doubles the hook", 0.6)
    angsel(5, CALL2, (10, 13), 0.9)
    answer(2, [(15, E6_)], 0.6, label="a single drop on the last 16th")
    answer(0, [(15, B5_)], 0.6, label="a drop picks up into the downbeat")
    answer(6, [(14, E6_), (15, B5_)], 0.65, label="two drops pick up into the downbeat")

    # ================================================================ BUILD (bars 9-16): variations, the bamboo
    section(t_of(8), "build", "ornamented hook, bamboo interlock, drops get their own ostinato, second tune")
    cue(t_of(8), "GONG + ornamented hook (16th turn into the tritone); drop ostinato; rolling kendang")
    gong_hit(t_of(8), "gong", 0.95)
    gong_hit(t_of(12), "kempur", 0.9)
    BUILD = [CALL1_ORN, CALL2_UP, CALL1_ORN, RESP2, TUNE_B1, TUNE_B2, TUNE_B1, TUNE_B4]
    standard_roots(8, "main")
    standard_roots(12, "tuneB")
    for i, m in enumerate(BUILD):
        b = 8 + i
        play_mel(b, m, vel=1.0, gang=0.9, rind=0.35 if b < 12 else 0.0, kant=(0.4 if b >= 12 else 0.0))
        ANG = {9: (10, 13), 13: (10, 13)}
        four(b)
        claps(b, 0.95)
        kempli_bar(b, 0.85)
        ceng_bar(b, 0.85)
        kendang(b, "drive" if b >= 10 else "groove", 0.95, upto=(12 if b in (11, 15) else 16))
        bass_pat(b, "GALLOP", 1.0)
        kotekan(b, m, 0.7, "telu", var=b, upto=(ANG[b][0] if b in ANG else 16))
        if b in ANG:
            angsel(b, m, ANG[b], 0.95)
        if b < 12:
            drip_lattice(b, 0.6, "ostinato")
            reyong_stab(b, (6, 14), m, 0.6)
        else:
            rindik_ost(b, m, 0.55)
            reyong_stab(b, (3, 6, 11, 14), m, 0.5, chord=(0, 2))
            drip_lattice(b, 0.55, "groove", deg_hi=G6_)
        if b in (12, 14):
            angklung_bar(b, m[0][2] - 5, 0.7)
        if b % 2 == 0:
            jegog_hit(b, 0, vel=0.85)
    accent(t_of(10), "groove_change", "kendang switches to the driving pattern", 0.6)
    accent(t_of(14), "layer_in", "angklung shimmer returns under the second tune", 0.5)
    cue(t_of(12), "SECOND TUNE (G B C B G F E): kantilan octave, rindik bamboo bounce, angklung shimmer")
    accent(t_of(12), "tune_b", "the second tune enters with kantilan + bamboo", 0.8)
    answer(9, [(11, G6_), (14, E6_), (15, C6_)], 0.85, label="drops interlock with the angsel")
    answer(13, [(11, E6_), (14, C6_), (15, G5_)], 0.85, label="drops interlock with the angsel")
    kendang_fill(11, 12, 0.85)
    answer(10, [(14, G6_), (15, E6_)], 0.7, label="two drops pick up into the downbeat")
    kendang_fill(15, 8, 1.0)
    riser(15, 4, 12, top=G6_, vel=0.85)
    reyong_stab(15, (12, 13, 14, 15), TUNE_B4, 0.6, muted=True)

    # ================================================================ DARK (bars 17-24): the fear
    section(t_of(16), "dark", "the hook inverted on low suling over an F bass (the tritone), deep plunks, "
                              "SPASM stops where the band chokes and only the drops stutter")
    cue(t_of(16), "DARK: GONG + deep plunk; hook inverted (tenor suling), F bass under B; shiver trill")
    gong_hit(t_of(16), "gong", 1.0)
    gong_hit(t_of(20), "kempur", 0.95)
    DARK = [DARK1, DARK2, DARK3, DARK4, DARK1, DARK2, DARK3, DARK4]
    standard_roots(16, "dark")
    standard_roots(20, "dark")
    for i, m in enumerate(DARK):
        b = 16 + i
        play_mel(b, m, vel=1.0, which="tenor", trk="suling_lo", gang=0.85, gang_tr=0, sul=1.05,
                 kant=(0.3 if b >= 20 else 0.0))
        if b >= 20:     # the high suling joins an octave up: the fear spreads
            play_mel(b, m, vel=0.55, tr=5, log=False, grace=False)
        four(b, 1.0)
        claps(b, 0.95, group=0.45)
        kempli_bar(b, 0.75)
        ceng_bar(b, 0.7, dense=(b >= 20))
        kendang(b, "dark", 1.0)
        bass_pat(b, "DARK", 1.0)
        kotekan(b, m, 0.6, "telu", var=b + 1, choke=((8, 16) if b == 21 else None),
                upto=(10 if b in (18, 22) else 16))
        if b in (18, 22):
            angsel(b, m, (10, 13), 1.0)
        if m is DARK2:
            accent(t_of(b, 8), "shiver", "suling shiver: E-F trill (the swallowing spasm as a melody)", 0.7)
        drip_lattice(b, 0.65, "dark")
        reyong_stab(b, (3, 11), m, 0.55, chord=(0, 1), muted=(b % 2 == 1))
        if b % 2 == 0:
            plunk(t_of(b, 0), E4_ if b % 4 == 0 else F4_, 0.9, pan=0.0)
            jegog_hit(b, 0, vel=0.95)
    answer(17, [(13, F4_), (14, E4_)], 0.8, label="low drops shiver F-E")
    answer(21, [(13, F4_), (14, E4_)], 0.85, label="low drops shiver F-E")
    accent(t_of(21, 8), "choke", "gangsa kotekan chokes (damped to 32nd fragments): the swallowing spasm", 0.8)
    # SPASM 1 (bar 20, steps 12-16): the band chokes
    gap(t_of(19, 12), t_of(20, 0), ("drop", "riser", "gong", "kempur", "suling_lo", "plunk"), "0.43 s")
    stutter_drops(t_of(19, 12), 4 * S16, F5_, E5_, 0.9)
    # SPASM 2 (bar 24, steps 8-16): longer, then the climax slams in
    gap(t_of(23, 8), t_of(24, 0), ("drop", "riser", "gong", "kempur", "plunk"), "0.87 s")
    stutter_drops(t_of(23, 8), 8 * S16, F5_, E5_, 1.0)
    cue(t_of(19, 12), "SPASM STOP 1 (0.43 s): band chokes, drops stutter F-E")
    cue(t_of(23, 8), "SPASM STOP 2 (0.87 s): drops rush, then the climax slams in")

    # ================================================================ CLIMAX (bars 25-32): the strongest theme
    section(t_of(24), "climax", "the hook at full strength: suling + gangsa + kantilan + drops doubling the "
                                "melody, rolling bass, kotekan empat, reyong on every accent")
    cue(t_of(24), "CLIMAX: GONG + big kick; drops double the melody an octave up (water glockenspiel)")
    accent(t_of(24), "drop", "CLIMAX DROP: everything in, drops play the hook", 1.0)
    gong_hit(t_of(24), "gong", 1.0)
    gong_hit(t_of(28), "gong", 0.9)
    gong_hit(t_of(26), "kempur", 0.85)
    gong_hit(t_of(30), "kempur", 0.85)
    T["kick"].add(I.kick(1.0, tune=42.0, decay=0.3, click=1.3) * 0.9, t_of(24), 1.0, 0.0)
    CLIMAX = [CALL1, CALL2, CALL1, RESP2, CALL1, CALL2_HI, CALL1_HI, RESP2_HI]
    standard_roots(24, "main")
    standard_roots(28, "main")
    for i, m in enumerate(CLIMAX):
        b = 24 + i
        play_mel(b, m, vel=1.05, gang=0.95, kant=0.55, rind=0.3, drops=0.55, drops_tr=5)
        four(b, 1.0)
        claps(b, 1.0, group=0.5)
        kempli_bar(b, 0.85)
        ceng_bar(b, 0.9)
        kendang(b, "drive", 1.0, upto=(12 if b in (27, 31) else 16))
        bass_pat(b, "ROLL", 1.0)
        kotekan(b, m, 0.72, "empat" if b >= 28 else "telu", var=b, upto=(10 if b in (25, 29) else 16))
        if b in (25, 29):
            angsel(b, m, (10, 13), 1.05)
        drip_lattice(b, 0.5, "lattice")
        reyong_stab(b, (3, 6, 11, 14), m, 0.62, chord=(0, 2))
        rindik_ost(b, m, 0.45)
        jegog_hit(b, 0, vel=0.9 if b % 2 == 0 else 0.7)
        if b >= 28 and b % 2 == 0:
            angklung_bar(b, m[0][2] - 5, 0.6)
    answer(25, [(11, B5_), (14, G5_), (15, E5_)], 0.85, label="drops interlock with the angsel")
    answer(29, [(11, E6_), (14, B5_), (15, G5_)], 0.9, label="drops interlock with the angsel")
    kendang_fill(27, 12, 0.95)
    riser(27, 8, 8, top=E6_, vel=0.8)
    kendang_fill(31, 8, 1.0)
    riser(31, 4, 12, top=G6_, vel=0.9)
    reyong_stab(31, (12, 13, 14, 15), RESP2_HI, 0.65, muted=True)
    cue(t_of(28), "HOOK TO THE TOP: the call climbs to E6, kotekan empat, angklung")
    accent(t_of(28), "peak", "the call climbs to E6 (the highest note of the track)", 0.9)

    # ================================================================ ENDING (bars 33-34): resolution + loop
    section(t_of(32), "ending", "final cadence on E, gong ageng, the last drops fall back into the hook")
    cue(t_of(32), "FINAL PHRASE: unison cadence F -> E, everyone")
    roots(32, [(0, C2_), (8, F1_), (12, E1_)])
    roots(33, [(0, E1_)])
    play_mel(32, FINAL, vel=1.05, gang=1.0, kant=0.5, drops=0.5)
    four(32, 1.0)
    claps(32, 1.0, group=0.5)
    kempli_bar(32, 0.85)
    ceng_bar(32, 0.8)
    kendang(32, "drive", 1.0, upto=8)
    kendang_fill(32, 8, 1.0, strokes=["pak", "dug", "pak", "dug", "tek", "pak", "dug", "dag"])
    bass_pat(32, "ROLL", 1.0, upto=12)
    kotekan(32, FINAL, 0.7, "telu", var=0, upto=12)
    reyong_stab(32, (3, 6), FINAL, 0.6)
    jegog_hit(32, 0, vel=0.85)
    # the final hit: E on everything at bar 34 downbeat (t = 59.87 s)
    tf = t_of(33, 0)
    gong_hit(tf, "gong", 1.05)
    T["kick"].add(I.kick(1.0, tune=42.0, decay=0.32, click=1.2), tf, 1.0, 0.0); KICKS.append((tf, 1.0)); ev("kick", tf)
    BASSN.append((tf, 6 * S16, pelog(E1_), 1.0))
    jegog_hit(33, 0, deg=E1_ + 5, vel=1.0, dur=BEAT * 2.5)
    for deg, p in ((E5_, 0.0), (B4_, -0.3), (E4_, 0.3)):
        T["gangsa"].add(B.gangsa(pelog(deg), BEAT * 2.5, 1.0, seed=nseed(), damp=True), tf, 1.0, p)
        T["reyong"].add(B.reyong(pelog(deg), BEAT * 2, 0.7, seed=nseed(), damp=True), tf + 0.003, 1.0, -p)
    T["suling"].add(B.suling(pelog(E5_), BEAT * 1.6, 0.9, vib=20, seed=nseed()), tf, 1.0, 0.0)
    hit("clap", "clap", tf, 0.9); hit("clap", "clap_grp", tf + 0.004, 0.5)
    ev("final_hit", tf)
    accent(tf, "final_hit", "FINAL HIT on E: gong ageng, kick, bass, gangsa + reyong unison, suling", 1.0)
    cue(tf, "FINAL HIT on E (gong ageng); the drops fall back into the hook")
    # the last drops: falling down the scale, the last one leads into the hook at 0.000 s
    answer(33, [(8, E6_), (10, B5_), (12, G5_), (14, F5_)], 0.85, label="last drops fall back into the hook")
    T["kempli"].add(B.kempli(0.6, seed=nseed()), t_of(33, 12), 1.0, 0.3)

    # ------------------------------------------------------------ render the bass voice
    render_bass()
    return T
