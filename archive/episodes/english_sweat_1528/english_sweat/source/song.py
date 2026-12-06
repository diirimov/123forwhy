"""
THE ENGLISH SWEAT -- score and arrangement.

135 BPM, 4/4, 36 bars = 64.000 s, loops seamlessly.  G minor (Aeolian/Dorian) with the Tudor
"English false relation": B-flat and B-natural collide (G minor <-> G major), the sound of a body
that can't decide if it's burning or freezing.

THE HOOK ("the rising fever") -- 16th grid. Every note pair is a Scotch snap (short-LONG, the
lub-DUB of a heartbeat) leaping up from the same D5 pedal, a step higher each time:

  H1   D5 G5 - - | D5 A5 - - | D5 Bb5 - - | D5 C6 - Bb5          Gm
  H2   A5~ - G5 F#5 | G5 Eb5 - - | D5 F#5 - - | (band answers)     Cm | D      (A5~ = shiver trill)
  H4   A5~ - G5 F#5 | G5 Eb5 - - | D5 C5 Bb4 A4 | G4 - - -           Cm | D -> G (closing)

Variations: H1b (the climb, pedal G5 -> C6 D6 Eb6), H2b (false relation: lands on B-natural over G major),
H1s (every long note shivers), STUT (the hook squeezed into 16ths, climbing to a trilled D6),
LAMENT (36-48 s: a chromatic lament bass G-F#-F-E-Eb-D under a hypnotic dotted-8th cell).
"""
import numpy as np
from collections import defaultdict
from scipy.ndimage import uniform_filter1d
import dsp as D
from dsp import SR
import instruments as I
import sweat_inst as W
import samples as S

BPM = 135.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
NBARS = 36
LENGTH = NBARS * BAR                 # 64.000 s
TAIL = 4.0
N = int(round((LENGTH + TAIL) * SR))
NLOOP = int(round(LENGTH * SR))
SWING = 0.53                         # percussion 16ths only

# ------------------------------------------------------------------ pitches
G4, A4, Bb4, B4, C5, D5, Eb5, E5, F5, Fs5, G5, Ab5, A5, Bb5, B5, C6, D6, Eb6, F6 = \
    67, 69, 70, 71, 72, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 86, 87, 89
Fs4, F4, E4, Ab4 = 66, 65, 64, 68
SCALE = [0, 2, 3, 5, 7, 8, 10]       # G natural minor, relative to G (for diatonic trills)

# ------------------------------------------------------------------ motifs (step, len, midi, opt)
H1 = [(0, 1, D5, "snap"), (1, 3, G5, "acc"), (4, 1, D5, "snap"), (5, 3, A5, ""), (8, 1, D5, "snap"),
      (9, 3, Bb5, "acc"), (12, 1, D5, "snap"), (13, 2, C6, ""), (15, 1, Bb5, "")]
H1s = [(0, 1, D5, "snap"), (1, 3, G5, "shiver"), (4, 1, D5, "snap"), (5, 3, A5, "shiver"), (8, 1, D5, "snap"),
       (9, 3, Bb5, "shiver"), (12, 1, D5, "snap"), (13, 2, C6, "shiver"), (15, 1, Bb5, "")]
H2 = [(0, 2, A5, "shiver"), (2, 1, G5, ""), (3, 1, Fs5, ""), (4, 1, G5, "snap"), (5, 3, Eb5, ""),
      (8, 1, D5, "snap"), (9, 3, Fs5, "hang")]
H4 = [(0, 2, A5, "shiver"), (2, 1, G5, ""), (3, 1, Fs5, ""), (4, 1, G5, "snap"), (5, 3, Eb5, ""),
      (8, 1, D5, ""), (9, 1, C5, ""), (10, 1, Bb4, ""), (11, 1, A4, ""), (12, 4, G4, "end")]
H1b = [(0, 1, G5, "snap"), (1, 3, C6, "acc"), (4, 1, G5, "snap"), (5, 3, D6, ""), (8, 1, G5, "snap"),
       (9, 3, Eb6, "acc"), (12, 1, Fs5, "snap"), (13, 3, D6, "hang")]
H2b = [(0, 2, Eb6, "shiver"), (2, 1, D6, ""), (3, 1, C6, ""), (4, 1, Bb5, "snap"), (5, 3, A5, ""),
       (8, 1, G5, "snap"), (9, 3, B5, "hang")]
H1echo = [(0, 1, D5, "snap"), (1, 3, G5, "acc"), (4, 1, D5, "snap"), (5, 3, A5, "hang")]
STUT = [(0, 1, D5, ""), (1, 1, G5, ""), (2, 1, D5, ""), (3, 1, A5, ""), (4, 1, D5, ""), (5, 1, Bb5, ""),
        (6, 1, D5, ""), (7, 1, C6, ""), (8, 1, D5, ""), (9, 1, D6, ""), (10, 1, D5, ""), (11, 1, Eb6, ""),
        (12, 4, D6, "trill")]
LAMENT = [
    [(0, 1, D5, "snap"), (1, 7, Bb5, "long"), (8, 1, A5, ""), (9, 1, Bb5, ""), (10, 1, A5, ""), (11, 1, G5, ""), (12, 4, A5, "hang")],
    [(0, 1, D5, "snap"), (1, 7, A5, "long"), (8, 1, G5, ""), (9, 1, A5, ""), (10, 1, G5, ""), (11, 1, Fs5, ""), (12, 4, G5, "hang")],
    [(0, 1, C5, "snap"), (1, 7, Ab5, "long"), (8, 1, G5, ""), (9, 1, Ab5, ""), (10, 1, G5, ""), (11, 1, F5, ""), (12, 4, G5, "hang")],
    [(0, 1, C5, "snap"), (1, 7, G5, "long"), (8, 1, F5, ""), (9, 1, G5, ""), (10, 1, F5, ""), (11, 1, E5, ""), (12, 4, G5, "hang")],
    [(0, 1, Bb4, "snap"), (1, 7, G5, "long"), (8, 1, F5, ""), (9, 1, G5, ""), (10, 1, F5, ""), (11, 1, Eb5, ""), (12, 4, Eb5, "hang")],
    [(0, 1, A4, "snap"), (1, 3, Fs5, ""), (4, 1, A4, "snap"), (5, 3, A5, ""), (8, 1, A4, "snap"), (9, 3, C6, "acc"), (12, 4, D6, "hang")],
]
LAMENT_TRILL = [(0, 8, D6, "trill")]

# ------------------------------------------------------------------ harmony
CHORD = {   # name: (bass root midi, upper voicing)
    "Gm": (31, [67, 70, 74]), "Cm": (36, [67, 72, 75]), "D": (38, [66, 69, 74]), "Eb": (39, [67, 70, 75]),
    "G": (31, [67, 71, 74]), "D/F#": (30, [66, 69, 74]), "Fm": (29, [65, 68, 72]), "C/E": (28, [64, 67, 72]),
    "Cm/Eb": (27, [67, 72, 75]), "Dlo": (26, [66, 69, 74]),
}
H = {0: ("Gm", "Gm"), 1: ("Cm", "D"), 2: ("Gm", "Gm"), 3: ("Cm", "D"), 4: ("Gm", "Gm"), 5: ("Cm", "D"),
     6: ("Gm", "D"), 7: ("Cm", "D"), 8: ("Eb", "G"), 9: ("Gm", "Gm"), 10: ("Cm", "D"), 11: ("Gm", "Gm"),
     12: ("Eb", "G"), 13: ("D", "D"), 14: ("Gm", "Gm"), 15: ("Cm", "D"), 16: ("Gm", "Gm"), 17: ("Cm", "D"),
     18: ("Cm", "D"), 19: ("Eb", "D"), 20: ("Gm", "Gm"), 21: ("D/F#", "D/F#"), 22: ("Fm", "Fm"),
     23: ("C/E", "C/E"), 24: ("Cm/Eb", "Cm/Eb"), 25: ("Dlo", "Dlo"), 26: ("Dlo", "Dlo"), 27: ("Gm", "Gm"),
     28: ("Cm", "D"), 29: ("Gm", "Gm"), 30: ("Eb", "G"), 31: ("Cm", "D"), 32: ("Cm", "D"), 33: ("D", "D"),
     34: ("Gm", "Gm"), 35: ("Cm", "D")}
CLOSING = {5, 17, 35}          # H4 bars: G (major, Picardy third) arrives on step 12


def chord_at(bar, step):
    if bar in CLOSING and step >= 12:
        return "G"
    return H[bar % NBARS][0 if step < 8 else 1]


# ------------------------------------------------------------------ grid helpers
def t_of(bar, step=0.0, swing=False):
    st = float(step)
    if swing:
        pair = np.floor(st / 2); r = st - 2 * pair
        frac = r * SWING if r <= 1 else SWING + (r - 1) * (1 - SWING)
        st = (pair + frac) * 2
    return bar * BAR + st * S16


def hum_t(sd=0.003):
    return D.rng().normal(0, sd)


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
        i = max(0, int(round(t * SR)))
        m = min(len(x), N - i)
        if m > 0:
            self.buf[i:i + m] += x[:m] * gain


NAMES = ["flute", "flute8", "flute_lo", "fiddle", "fiddle_lo", "fsec", "shawm", "harpsi", "toccata", "psal",
         "cell", "drone", "bass", "sub", "kick", "heart", "bigdrum", "toms", "clap", "snare", "tamb", "shaker",
         "sleigh", "wood", "slit", "rattle", "bells", "glass", "sizzle", "fx", "cym"]
T = {}
SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS = [], [], [], [], [], []
EVENTS = defaultdict(list)
FID, FID_LO, SHAWM = [], [], []     # continuous instruments: (t_abs, dur, midi, vel), rendered per phrase


def reset():
    T.clear()
    for L in (SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS, FID, FID_LO, SHAWM):
        L.clear()
    EVENTS.clear()
    D.reseed(1485)                    # 1485: the first recorded outbreak of the English sweating sickness
    for k in NAMES:
        T[k] = Track(k)


def section(bar, name, desc):
    SECTIONS.append(dict(bar=bar, name=name, desc=desc))


def accent(t, kind, desc, strength=1.0):
    ACCENTS.append(dict(time=round(float(t), 4), type=kind, description=desc, strength=strength))


def cue(bar, text, step=0):
    CUES.append(dict(time=round(t_of(bar, step), 4), bar=bar + 1, text=text))


def gap(bar, s0, s1):
    GAPS.append((t_of(bar, s0), t_of(bar, s1)))
    accent(t_of(bar, s0), "stop", "band stops: tension (only the heartbeat / riser / lead remain)", 0.8)


# ------------------------------------------------------------------ kits
KIT = {}


def kits():
    if KIT:
        return KIT
    P = "Membranophones/Struck Membranophones/"
    Q = "Idiophones/Struck Idiophones/"
    KIT["clap"] = S.kit(Q + "Claps/Clap_rr*.wav")
    KIT["solo"] = S.kit(Q + "Claps/SoloClap_*.wav")
    KIT["tamb_hit"] = S.kit(Q + "Tambourine 1/Tamb1_Hit_*.wav") + S.kit(Q + "Tambourine 2/Tamb2_Hit_*.wav")
    KIT["tamb_shake"] = S.kit(Q + "Tambourine 1/Tamb1_Shake_*.wav") + S.kit(Q + "Tambourine 2/Tamb2_Shake_*.wav")
    KIT["shaker"] = S.kit(Q + "Shaker, Small/Mid_Shaker*Faster_*.wav") + S.kit(Q + "Shaker, Small/Mid_ShakerDouble_*.wav")
    KIT["frame_lo"] = S.kit(P + "Frame Drum/HDrumL_HitMuted_*.wav")
    KIT["snare"] = S.kit(P + "Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_*.wav")
    KIT["snare_lo"] = S.kit(P + "Snare Drum, Rope Tension/Low/RopeSnare_low_sn_*.wav")
    KIT["bd"] = S.kit(P + "Bass Drum 1/BDrumNew_hit_v7*.wav") + S.kit(P + "Bass Drum 2/bassdrum_hit_f*.wav")
    KIT["bd_mute"] = S.kit(P + "Bass Drum 3 - Legacy/bdrum_muted_ff_*.wav") + S.kit(P + "Bass Drum 3 - Legacy/bdrum_muted_mp_*.wav")
    KIT["timp"] = S.kit(P + "Timpani 1/Hit/Timpani1_Hit_v4*.wav")
    KIT["tomH"] = S.kit(P + "Tom 1/Mallet/TomH_HitM_v4_*.wav") + S.kit(P + "Tom 1/Mallet/TomH_HitM_v3_*.wav")
    KIT["tomL"] = S.kit(P + "Tom 2/Mallet/TomL_HitM_v4_*.wav") + S.kit(P + "Tom 2/Mallet/TomL_HitM_v3_*.wav")
    KIT["tomS"] = S.kit(P + "Tom 1/Stick/TomH_HitS_v4_*.wav")
    KIT["gong"] = S.kit(Q + "Gong 1/gong_f.wav")
    KIT["anvil"] = S.kit(Q + "Anvil/Anvil_Hit2_*.wav")
    KIT["wood"] = S.kit(Q + "Woodblock/wood_click_f_*.wav") + S.kit(Q + "Woodblock/wood_click_ff.wav")
    KIT["claves"] = S.kit(Q + "Claves/Claves1_Hit_v3_*.wav") + S.kit(Q + "Claves/Legacy/claves_mf*.wav")
    KIT["slap"] = S.kit(Q + "Slapstick/slapstick_rr*.wav")
    KIT["slitH"] = S.kit(Q + "Slit Drum/LogDrumHi_MedM_v3_*.wav") + S.kit(Q + "Slit Drum/LogDrumHi_MedM_v2_*.wav")
    KIT["slitL"] = S.kit(Q + "Slit Drum/LogDrumLo_MedM_v3_*.wav") + S.kit(Q + "Slit Drum/LogDrumLo_MedM_v2_*.wav")
    KIT["ratchet"] = S.kit(Q + "Ratchet/Ratchet*_Crank_*.wav")
    KIT["ratchet_fast"] = S.kit(Q + "Ratchet/Ratchet1_Fast_*.wav")
    KIT["vslap"] = S.kit(Q + "Vibraslap/Legacy/vibraslap_rr*.wav")
    KIT["sleigh"] = S.kit(Q + "Sleigh Bells/Sleighbells_Hit_*.wav") + S.kit(Q + "Sleigh Bells/sleighbell2_hit_2.wav")
    KIT["fcym"] = S.kit(Q + "Finger Cymbals/Fing_Cymb.wav")
    KIT["crash"] = S.kit(Q + "Suspended Cymbal 1/susCymb1_hit_fff1.wav") + S.kit(Q + "Suspended Cymbal 1/susCymb1_hit_f1.wav")
    KIT["swell"] = S.kit(Q + "Suspended Cymbal 1/susCymb1_cresc_1.5s.wav")
    KIT["swell2"] = S.kit(Q + "Suspended Cymbal 1/susCymb1_cresc_2s.wav")
    for k, v in KIT.items():
        if not v:
            raise RuntimeError(f"empty kit {k}")
        KIT[k] = [x / (np.abs(x).max() + 1e-9) for x in v]
    return KIT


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
    T[trk].add(x, t + hum_t(0.002), v, pan)


# ------------------------------------------------------------------ melody
def upper_neighbour(m):
    pc = (m - 67) % 12
    for s in SCALE + [12]:
        if s > pc:
            return s - pc
    return 2


def play_mel(bar, notes, vel=1.0, which="alto", trk="flute", tr=0, legato=0.88, double8=0.0, fid=0.0,
             fid_lo=0.0, shawm=0.0, shawm_tr=-12, pan=0.0, log=True, upto=None):
    for nt in notes:
        s, l, m, opt = nt
        if upto is not None and s >= upto:
            continue
        m = m + tr
        t = t_of(bar, s) + hum_t(0.0025)
        d = l * S16 * legato
        v = vel * (1.0 if s % 4 == 0 else 0.94 if s % 2 == 0 else 0.9)
        sc, vib, fall, trill, art = 0.0, None, 0.0, None, None
        if opt == "snap":
            d = S16 * 0.62; v *= 0.92; art = "stac"
        elif opt == "acc":
            v *= 1.08; sc = -30
        elif opt == "shiver":
            trill = (upper_neighbour(m), 15.0, 0.0); d = l * S16 * 0.92
        elif opt == "hang":
            vib = 30; d = l * S16 * 0.96; sc = -20
        elif opt == "long":
            vib = 24; d = l * S16 * 0.97; sc = -25
        elif opt == "end":
            vib = 20; d = l * S16 * 1.0
        elif opt == "trill":
            trill = (upper_neighbour(m), 13.0, 0.05); d = l * S16 * 0.98
        x = I.recorder(m, d, v, which=which, art=art, scoop=sc, vib=vib, fall=fall, trill=trill)
        T[trk].add(x, t, 1.0, pan)
        if log and trk == "flute":
            MELODY.append(dict(time=round(float(t_of(bar, s)), 4), dur=round(l * S16, 4), midi=int(m),
                               ornament=opt or None))
        if double8 and m + 12 <= 98:
            y = I.recorder(m + 12, d, v * 0.9, which="sop", art=art, vib=vib, trill=trill)
            T["flute8"].add(y, t + 0.005, double8, 0.0)
        dur_line = max(l * S16 * (0.62 if opt == "snap" else 0.95), 0.07)
        if fid:
            FID.append((t_of(bar, s), dur_line, m, fid * (0.8 if opt == "snap" else 1.0)))
        if fid_lo:
            FID_LO.append((t_of(bar, s), dur_line, m - 12, fid_lo))
        if shawm:
            SHAWM.append((t_of(bar, s), dur_line, m + shawm_tr, shawm * (0.85 if opt == "snap" else 1.0)))


# ------------------------------------------------------------------ bass
def bpat(kind):
    out = []
    for q in range(4):
        b = 4 * q
        if kind == "bounce":
            out += [(b + 2, 1, 0, 0.95), (b + 3, 1, 12, 0.78)]
        elif kind == "roll":
            out += [(b + 1, 1, 0, 0.62), (b + 2, 1, 12, 0.92), (b + 3, 1, 0, 0.8)]
        elif kind == "peak":
            out += [(b + 1, 1, 0, 0.66), (b + 2, 1, 12, 0.95), (b + 3, 1, 7, 0.78)]
        elif kind == "lament":
            out += [(b + 2, 1, 0, 1.0), (b + 3, 1, 12, 0.72)]
    if kind == "lament":
        out = [(0, 2, 0, 0.9)] + out
    return out


def play_bass(bar, kind, vel=1.0, bright=1.0, upto=16, sub=0.0):
    for s, l, iv, v in bpat(kind):
        if s >= upto:
            continue
        ch = chord_at(bar, s)
        root = CHORD[ch][0]
        x = I.bass2(root + iv, l * S16 * 0.9, vel * v, bright=bright)
        T["bass"].add(x, t_of(bar, s) + hum_t(0.0015), 1.0, 0.0)
        if sub and iv == 0:
            T["sub"].add(I.sub(root - 12 if root >= 34 else root, S16 * 1.6, sub), t_of(bar, s), 1.0, 0.0)
    EVENTS["bass_bar"].append(t_of(bar))


def bass_note(bar, s, midi, dur_steps, vel=1.0):
    T["bass"].add(I.bass2(midi, dur_steps * S16 * 0.92, vel), t_of(bar, s), 1.0, 0.0)


# ------------------------------------------------------------------ drums & percussion
_KICK = {}


def kick_at(bar, steps, vel=1.0):
    for s in steps:
        t = t_of(bar, s)
        if "k" not in _KICK:
            _KICK["k"] = I.kick(1.0, tune=44.0, decay=0.19)
        T["kick"].add(_KICK["k"] * vel, t, 1.0, 0.0)
        KICKS.append((t, vel)); EVENTS["kick"].append(round(t, 4))


def four(bar, vel=1.0, upto=16):
    kick_at(bar, [s for s in (0, 4, 8, 12) if s < upto], vel)


def heart_at(bar, s, kind="dub", vel=1.0, pan=0.0):
    T["heart"].add(W.heart(vel, kind), t_of(bar, s), 1.0, pan)
    EVENTS["heartbeat"].append(round(t_of(bar, s), 4))


def lubs(bar, vel=0.6, steps=(3, 7, 11, 15), upto=16):
    """the 'lub' before every kick: kick + lub = a racing heartbeat on every beat"""
    for s in steps:
        if s < upto:
            heart_at(bar, s, "lub", vel)


def clap_at(bar, steps, vel=1.0, snare=0.0):
    for s in steps:
        hit("clap", "clap", t_of(bar, s), vel, D.rng().uniform(-0.12, 0.12))
        EVENTS["clap"].append(round(t_of(bar, s), 4))
        if snare:
            hit("snare", "snare", t_of(bar, s) + 0.003, snare, 0.1)


def tamb8(bar, vel=1.0, upto=16):
    for s in (2, 6, 10, 14):
        if s < upto:
            hit("tamb", "tamb_hit", t_of(bar, s, True), vel, 0.55, dur=0.3)


def shaker16(bar, vel=1.0, upto=16):
    for s in range(min(16, upto)):
        v = vel * (0.95 if s % 2 == 1 else 0.6) * (1.15 if s % 4 == 2 else 1.0)
        hit("shaker", "shaker", t_of(bar, s, True), v, -0.6)


def sleigh8(bar, vel=1.0, upto=16, steps=(2, 6, 10, 14)):
    for s in steps:
        if s < upto:
            hit("sleigh", "sleigh", t_of(bar, s, True), vel, 0.35, dur=0.45)


CLAVE = (0, 3, 6, 9, 12, 14)        # 3+3+3+3+2+2: the cross-rhythm that pulls against the four-on-the-floor


def claves(bar, vel=1.0, upto=16, kit="claves"):
    for s in CLAVE:
        if s < upto:
            hit("wood", kit, t_of(bar, s), vel * (1.1 if s in (0, 12) else 0.9), 0.45)
            EVENTS["clave"].append(round(t_of(bar, s), 4))


def woodtick(bar, vel=1.0, upto=16):
    """clockwork woodblock on the 'e' and 'a' -- a nervous tick"""
    for s in (1, 5, 7, 9, 13, 15):
        if s < upto:
            hit("wood", "wood", t_of(bar, s, True), vel * (0.8 if s % 4 == 1 else 0.6), -0.5)


def slit_answer(bar, steps=(12, 13, 14), vel=1.0):
    pats = {12: "slitL", 13: "slitH", 14: "slitL", 15: "slitH", 10: "slitH", 11: "slitL"}
    for s in steps:
        hit("slit", pats.get(s, "slitH"), t_of(bar, s), vel, 0.3 if s % 2 else -0.3)


def band_answer(bar, vel=1.0, big=False):
    """the gap after H2's hanging F#: the band shouts back, wordlessly"""
    t12, t14 = t_of(bar, 12), t_of(bar, 14)
    hit("rattle", "vslap", t12, 0.75 * vel, -0.35)
    hit("toms", "tomL", t12, 0.9 * vel, -0.2)
    hit("toms", "tomH", t_of(bar, 13), 0.75 * vel, 0.25)
    hit("toms", "tomL", t14, 0.95 * vel, -0.2)
    hit("slit", "slitH", t_of(bar, 15), 0.6 * vel, 0.4)
    for s, ch in ((12, chord_at(bar, 12)), (14, chord_at(bar, 14))):
        for m in CHORD[ch][1]:
            T["harpsi"].add(W.harpsi(m, 0.09, 0.95 * vel, "norm"), t_of(bar, s), 1.0, 0.25)
    if big:
        hit("bigdrum", "bd", t14, 0.8 * vel, 0.0)
    EVENTS["band_answer"].append(round(t12, 4))
    accent(t12, "answer", "band answers the hook's hanging note: vibraslap rattle + toms + harpsichord stabs", 0.7)


def bigdrum(bar, s=0, vel=1.0):
    hit("bigdrum", "bd", t_of(bar, s), vel, 0.0)
    EVENTS["big_drum"].append(round(t_of(bar, s), 4))


def crash(bar, s=0, vel=1.0):
    hit("cym", "crash", t_of(bar, s), vel, 0.2, dur=3.5)
    EVENTS["crash"].append(round(t_of(bar, s), 4))


def swell_into(bar, s=0, vel=1.0, kit="swell"):
    """reversed-feeling cymbal crescendo that peaks exactly on (bar, s)"""
    x = kits()[kit][0]
    a = np.abs(x).max(axis=1) if x.ndim == 2 else np.abs(x)
    pk = int(np.argmax(a))
    T["cym"].add(x[:pk + int(0.03 * SR)], t_of(bar, s) - pk / SR, vel, -0.2)


def toll(bar, s=0, label="D4", shift=0.0, vel=1.0, pan=-0.35, crack=0.55, length=5.0):
    T["bells"].add(W.sick_bell(label, shift, vel, crack=crack, length=length), t_of(bar, s), 1.0, pan)
    EVENTS["bell"].append(round(t_of(bar, s), 4))


def ratchet_swell(bar, s0, s1, vel=1.0):
    t0, t1 = t_of(bar, s0), t_of(bar, s1)
    x = kits()["ratchet_fast"][0]
    n = int((t1 - t0) * SR)
    x = x[int(0.3 * SR):int(0.3 * SR) + n].copy()
    env = np.linspace(0, 1, len(x)) ** 2
    T["rattle"].add(x * env[:, None], t0, vel, 0.3)
    EVENTS["rattle"].append(round(t0, 4))


def snare_roll(bar, s0, s1, v0=0.2, v1=1.0, rate_steps=1):
    k = 0
    st = s0
    while st < s1:
        frac = (st - s0) / max(1e-9, (s1 - s0))
        hit("snare", "snare", t_of(bar, st), v0 + (v1 - v0) * frac ** 1.5, 0.1)
        st += 0.5 if frac > 0.5 else 1.0
        k += 1


def tom_fill(bar, steps, vel=1.0):
    seq = ["tomH", "tomH", "tomL", "tomL", "tomH", "tomL"]
    for i, s in enumerate(steps):
        hit("toms", seq[i % len(seq)], t_of(bar, s), vel * (0.8 + 0.2 * i / max(1, len(steps) - 1)),
            0.3 if seq[i % len(seq)] == "tomH" else -0.3)


def fx_riser(bar, s0, s1, vel=1.0, glass_from=74, up=12):
    t0 = t_of(bar, s0)
    dur = t_of(bar, s1) - t0
    T["fx"].add(W.riser(dur, vel, glass_from=glass_from, glass_up=up), t0, 1.0, 0.0)
    EVENTS["riser"].append(round(t0, 4))


# ------------------------------------------------------------------ harmony instruments
def harpsi_chops(bar, vel=1.0, upto=16, ghosts=True, stop="lute"):
    steps = [(2, 1.0), (6, 0.9), (10, 1.0), (14, 0.9)]
    if ghosts:
        steps += [(7, 0.45), (15, 0.5)]
    for s, v in steps:
        if s >= upto:
            continue
        ch = chord_at(bar, s)
        for k, m in enumerate(CHORD[ch][1]):
            T["harpsi"].add(W.harpsi(m, S16 * 0.75, vel * v * (1.0 if k == 2 else 0.85), stop),
                            t_of(bar, s, True) + k * 0.004, 1.0, (-0.4, 0.05, 0.45)[k])


def toccata(bar, vel=1.0, upto=16, octave=0):
    """feverish 16th broken chords (harpsichord, normal stop)"""
    idx = [0, 2, 1, 2]
    for s in range(min(16, upto)):
        ch = chord_at(bar, s)
        vo = CHORD[ch][1]
        m = vo[idx[s % 4]] + octave + (12 if (s % 8) in (5, 7) else 0)
        v = vel * (1.0 if s % 4 == 0 else 0.62 if s % 2 == 1 else 0.78)
        T["toccata"].add(W.harpsi(m, S16 * 0.85, v, "norm"), t_of(bar, s) + hum_t(0.002), 1.0, 0.35 if s % 2 else -0.15)


def psal_chops(bar, vel=1.0, upto=16, steps=(2, 6, 10, 14)):
    for s in steps:
        if s >= upto:
            continue
        vo = CHORD[chord_at(bar, s)][1]
        for k, m in enumerate((vo[1] + 12, vo[2] + 12)):
            T["psal"].add(I.psaltery(m, S16 * 1.3, vel * (1.0 if k else 0.85), art="spic"),
                          t_of(bar, s, True) + hum_t(0.003), 1.0, 0.6 if k else -0.6)


def hypnotic_cell(bar0, nbars, vel=1.0, start_step=0, end_step=None):
    """dotted-8th arpeggio (3 against 4) over the changing chords; realigns with the bar every 3 bars"""
    idx = [2, 0, 1, 0]
    tot = nbars * 16 if end_step is None else end_step
    k = 0
    st = start_step
    while st < tot:
        bar = bar0 + st // 16; s = st % 16
        vo = CHORD[chord_at(bar, s)][1]
        m = vo[idx[k % 4]] + 12
        v = vel * (1.0 if k % 4 == 0 else 0.8)
        T["cell"].add(I.psaltery(m, S16 * 2.6, v, art="pluck"), t_of(bar, s), 1.0, 0.45)
        T["cell"].add(W.harpsi(m - 12, S16 * 2.2, v * 0.6, "lute"), t_of(bar, s) + 0.004, 1.0, -0.45)
        EVENTS["hypnotic_cell"].append(round(t_of(bar, s), 4))
        k += 1; st += 3


def pad(bar, s0, s1, vel=1.0, voices=None):
    """fiddle-section chord pad on the bar's chord(s) -- collected as fiddle_section lines"""
    ch = chord_at(bar, s0)
    vo = voices or CHORD[ch][1]
    for j, m in enumerate(vo):
        PADS.append((t_of(bar, s0), (s1 - s0) * S16, m - 12 if j == 0 else m, vel, j))


PADS = []


# ------------------------------------------------------------------ arrangement
def arrange():
    reset()
    PADS.clear()
    kits()
    G = {}   # glass pads (start bar, n bars, midi, trem)

    # =============================================================== 0.00  HOOK (bars 1-2)
    section(0, "hook", "the fever arrives: the hook at 0.000 s over a heartbeat, drone and harpsichord")
    toll(0, 0, "D4", 5.0, 1.0)                      # cracked bell on G
    bigdrum(0, 0, 1.0); crash(0, 0, 0.55)
    accent(0.0, "hit", "big drum + cracked bell + cymbal on the first note of the hook", 1.0)
    cue(0, "HOOK: first Scotch snap D5->G5 at 0.000 s with big drum + cracked bell")
    cue(0, "snap 2 / 3 / 4: the melody climbs A5 -> Bb5 -> C6 over the same D (the fever rising)", 4)
    play_mel(0, H1, 1.0, fid=0.55)
    play_mel(1, H2, 1.0, fid=0.55)
    cue(1, "the shiver: trilled A5 falls to the hanging F#5 (Cm -> D)")
    for b in (0, 1):
        heart_at(b, 0, "dub", 1.0); heart_at(b, 8, "dub", 0.95)
        heart_at(b, 7, "lub", 0.7); heart_at(b, 15, "lub", 0.75)
        harpsi_chops(b, 0.75, ghosts=False)
        for s in (0, 8):
            hit("slit", "slitL", t_of(b, s), 0.55, -0.3)
        for s in (1, 5, 9, 13):
            hit("slit", "slitH", t_of(b, s), 0.45, 0.3)       # the snap rhythm on the log drum
        shaker16(b, 0.35)
        for s in (4, 12):
            hit("slit", "frame_lo", t_of(b, s), 0.8, -0.1)       # frame-drum backbeat: it dances from 0.000 s
            hit("clap", "solo", t_of(b, s) + 0.004, 0.35, 0.5)
        hit("tamb", "tamb_hit", t_of(b, 6, True), 0.45, 0.55, dur=0.3)
        hit("tamb", "tamb_hit", t_of(b, 14, True), 0.5, 0.55, dur=0.3)
    band_answer(1, 0.85)
    ratchet_swell(1, 8, 16, 0.55)
    swell_into(2, 0, 0.6)
    cue(1, "band answers (vibraslap rattle + toms + harpsichord) and the ratchet winds up", 12)

    # =============================================================== 3.56  GROOVE (bars 3-7)
    section(2, "groove", "the dance takes hold: four-on-the-floor + heartbeat, bouncing bass, claps, tambourine")
    bigdrum(2, 0, 0.9); toll(2, 0, "D4", 5.0, 0.6, pan=0.35)
    accent(t_of(2), "drop", "groove drops: kick, bass and claps enter", 1.0)
    cue(2, "DROP: kick + heartbeat 'lub' before every beat, bouncing octave bass, claps, tambourine")
    for b in range(2, 7):
        up = 12 if b == 6 else 16
        four(b, 1.0, up)
        lubs(b, 0.55, upto=up)
        play_bass(b, "bounce", 1.0, upto=up, sub=0.4)
        clap_at(b, [s for s in (4, 12) if s < up], 0.85)
        tamb8(b, 0.8, up)
        harpsi_chops(b, 0.85, upto=up)
    play_mel(2, H1, 1.0)
    play_mel(3, H2, 1.0)
    band_answer(3, 1.0)
    cue(4, "the fiddle doubles the hook; claves start the 3+3+3+3+2+2 cross-rhythm; shaker 16ths")
    play_mel(4, H1, 1.0, fid=0.8)
    play_mel(5, H4, 1.0, fid=0.8)
    cue(5, "closing phrase: the hook resolves to G MAJOR (Picardy third) on beat 4", 0)
    for b in (4, 5, 6):
        up = 12 if b == 6 else 16
        claves(b, 0.75, up)
        shaker16(b, 0.55, up)
    toll(5, 12, "D4", 5.0, 0.55, pan=0.4, crack=0.35)       # bell rings the major resolution
    accent(t_of(5, 12), "resolve", "hook lands on G major (B natural): bell", 0.6)
    # tension bar 7: echo of the hook's first half, snare build, stop
    play_mel(6, H1echo, 0.95, fid=0.7)
    cue(6, "TENSION: hook echo + rope-snare build; the band cuts out at 12.00 s, only the heartbeat races", 0)
    snare_roll(6, 8, 12, 0.25, 0.85)
    gap(6, 12, 16)
    for s, k in ((12, "lub"), (13, "dub"), (14, "lub"), (15, "dub")):
        heart_at(6, s, k, 0.95)
    swell_into(7, 0, 0.7)
    fx_riser(6, 6, 16, 0.5)

    # =============================================================== 12.44  FEVER (bars 8-14)
    section(7, "fever", "feverish variations: the hook climbs, harpsichord toccata, wine-glass fever, false relations")
    bigdrum(7, 0, 1.0); crash(7, 0, 0.8); toll(7, 0, "D4", 10.0, 0.8)      # bell on C
    accent(t_of(7), "drop", "FEVER payoff: crash + big drum + cracked bell; harpsichord toccata starts", 1.0)
    cue(7, "PAYOFF: the hook climbs higher (G5 -> C6, D6, Eb6); harpsichord 16th toccata; wine-glass fever whine")
    G[7] = (7, 7, 79, 0.35)
    play_mel(7, H1b, 1.0, fid=0.8)
    play_mel(8, H2b, 1.0, fid=0.8)
    cue(8, "FALSE RELATION: the line lands on B NATURAL over G major, then the hook snaps back to B flat", 8)
    play_mel(9, H1, 1.0, fid=0.8, double8=0.55)
    cue(9, "the soprano recorder doubles the hook an octave up")
    play_mel(10, H2, 1.0, fid=0.8, double8=0.55)
    band_answer(10, 1.05, big=True)
    play_mel(11, H1s, 1.0, fid=0.8, double8=0.5)
    cue(11, "SHAKING: every long note of the hook trills; sleigh bells and nervous woodblock join")
    play_mel(12, H2b, 1.0, fid=0.8, double8=0.5)
    toll(12, 8, "D4", 9.0, 0.6, pan=0.45, crack=0.7)          # bell on B natural (shift from D: +9 = B)
    accent(t_of(12, 8), "bell", "cracked bell on B natural (the false relation)", 0.6)
    for b in range(7, 14):
        up = 12 if b == 13 else 16
        four(b, 1.0, up)
        lubs(b, 0.6, upto=up)
        play_bass(b, "roll" if b >= 9 else "bounce", 1.0, upto=up, sub=0.45)
        clap_at(b, [s for s in (4, 12) if s < up], 0.9, snare=0.45 if b >= 9 else 0.0)
        tamb8(b, 0.8, up)
        shaker16(b, 0.55, up)
        toccata(b, 0.75 if b < 13 else 0.85, upto=up)
        if b >= 8:
            psal_chops(b, 0.75, upto=up)
        if b in (9, 10, 11, 12):
            claves(b, 0.8, up)
        if b >= 11:
            sleigh8(b, 0.6, up)
            woodtick(b, 0.7, up)
    T["sizzle"].add(W.sizzle(16 * 6, S16, 0.8), t_of(7), 1.0)
    # tension bar 14: the hook squeezed into climbing 16ths
    play_mel(13, STUT, 1.0, fid=0.8, double8=0.45)
    cue(13, "TENSION: the hook squeezed into 16ths, climbing to a trilled D6; snare roll + riser; stop at 24.44 s")
    snare_roll(13, 0, 12, 0.2, 1.0)
    tom_fill(13, [8, 9, 10, 11], 0.85)
    fx_riser(13, 0, 16, 0.75, glass_from=74, up=12)
    ratchet_swell(13, 4, 12, 0.6)
    gap(13, 12, 16)
    for s, k in ((12, "lub"), (13, "dub"), (14, "lub"), (15, "dub")):
        heart_at(13, s, k, 1.0)
    swell_into(14, 0, 0.8, "swell2")

    # =============================================================== 24.89  DEVELOPMENT (bars 15-20)
    section(14, "development", "the shawm band arrives: double-reed shawm under the hook, fiddle section, rolling bass, toms")
    bigdrum(14, 0, 1.0); crash(14, 0, 0.9); toll(14, 0, "D4", 5.0, 0.9)
    accent(t_of(14), "drop", "DEVELOPMENT payoff: shawm + fiddle section enter under the hook", 1.0)
    cue(14, "PAYOFF: a buzzing Tudor shawm doubles the hook an octave down; fiddle-section chords; rolling bass")
    play_mel(14, H1, 1.0, fid=0.8, shawm=0.9)
    play_mel(15, H2, 1.0, fid=0.8, shawm=0.9)
    band_answer(15, 1.1, big=True)
    play_mel(16, H1, 1.0, fid=0.8, shawm=0.9, double8=0.45)
    cue(16, "tenor recorder counter-line; tom cross-rhythm 3+3+3+3+2+2")
    play_mel(16, [(0, 6, Bb4, "long"), (6, 2, A4, ""), (8, 8, G4, "long")], 0.8, which="tenor",
             trk="flute_lo", log=False)
    play_mel(17, H4, 1.0, fid=0.8, shawm=0.9, double8=0.45)
    play_mel(17, [(0, 8, G4, "long"), (8, 4, Fs4, "long"), (12, 4, G4, "end")], 0.8, which="tenor",
             trk="flute_lo", log=False)
    cue(17, "closing phrase lands on G major again: bell", 12)
    toll(17, 12, "D4", 5.0, 0.6, pan=0.4, crack=0.4)
    play_mel(18, H1b, 1.0, fid=0.85, shawm=1.0, double8=0.4)
    cue(18, "THE CLIMB in full band: shawm + recorders + fiddle climb C6 -> D6 -> Eb6")
    play_mel(19, H2b, 1.0, fid=0.85, shawm=1.0, upto=8)
    cue(19, "TENSION: half-bar stop at 34.67 s, the heartbeat accelerates, glass riser", 8)
    for b in range(14, 20):
        up = 8 if b == 19 else 16
        four(b, 1.0, up)
        lubs(b, 0.6, upto=up)
        play_bass(b, "roll", 1.05, upto=up, sub=0.5)
        clap_at(b, [s for s in (4, 12) if s < up], 1.0, snare=0.55)
        if up == 16 and b % 2 == 1:
            clap_at(b, [15], 0.45)
        tamb8(b, 0.85, up)
        shaker16(b, 0.6, up)
        harpsi_chops(b, 0.8, upto=up)
        pad(b, 0, min(8, up), 0.8)
        if up == 16:
            pad(b, 8, 16, 0.8)
        for i, s in enumerate(CLAVE):
            if s < up and b >= 16:
                hit("toms", "tomL" if i % 2 == 0 else "tomH", t_of(b, s), 0.55, -0.3 if i % 2 == 0 else 0.3)
        if b >= 16:
            claves(b, 0.6, up)
    gap(19, 8, 16)
    for s, k in ((8, "lub"), (10, "dub"), (12, "lub"), (13, "dub"), (14, "lub"), (15, "dub")):
        heart_at(19, s, k, 1.0)
    fx_riser(19, 4, 16, 0.85, glass_from=79, up=7)
    ratchet_swell(19, 10, 16, 0.65)
    swell_into(20, 0, 0.8, "swell2")

    # =============================================================== 35.56  HYPNOTIC (bars 21-27)
    section(20, "hypnotic", "the delirium: chromatic lament bass G-F#-F-E-Eb-D under a 3-against-4 cell and a new melody")
    bigdrum(20, 0, 1.0); crash(20, 0, 0.7); toll(20, 0, "D4", 0.0, 0.9)       # the bell tolls D, the pedal
    accent(t_of(20), "drop", "HYPNOTIC payoff: lament bass + dotted-8th cell + new melody", 1.0)
    cue(20, "PAYOFF: new melody (long note + shiver turn) over a chromatic lament bass; psaltery/harpsichord 3-against-4 cell")
    for k, mel in enumerate(LAMENT):
        b = 20 + k
        play_mel(b, mel, 1.0, fid=0.85, double8=(0.45 if k >= 2 else 0.0), shawm=(0.8 if k >= 4 else 0.0))
    play_mel(26, LAMENT_TRILL, 1.0, fid=0.85, double8=0.45, shawm=0.8)
    cue(21, "bass steps down to F#: the cell slides with it")
    cue(22, "bass steps to F (F minor - the sickly turn); soprano octave joins")
    cue(23, "bass to E: sleigh bells and 'sweat' hiss on the 16ths")
    cue(24, "bass to Eb: the shawm joins the melody")
    cue(25, "bass lands on D: the melody climbs in snaps A4 -> F#5, A5, C6, D6; tom crescendo")
    cue(26, "TENSION: trilled D6; band stops at 47.11 s; the heartbeat races alone into the riser", 0)
    hypnotic_cell(20, 7, 0.9, end_step=6 * 16 + 8)
    G[20] = (20, 7, 86, 0.6)
    for b in range(20, 27):
        up = 8 if b == 26 else 16
        four(b, 1.0, up)
        lubs(b, 0.65, upto=up)
        play_bass(b, "lament", 1.05, upto=up, sub=0.45)
        clap_at(b, [s for s in (4, 12) if s < up], 0.95, snare=0.5)
        tamb8(b, 0.8, up)
        woodtick(b, 0.65, up)
        if b > 20:
            toll(b, 0, "D4", 0.0, 0.35, pan=(-0.5 if b % 2 else 0.5), crack=0.7, length=3.0)   # the D pedal tolls
        if b >= 22:
            shaker16(b, 0.55, up)
        if b >= 23:
            sleigh8(b, 0.55, up)
        pad(b, 0, up, 0.7)
    T["sizzle"].add(W.sizzle(16 * 3 + 8, S16, 0.9), t_of(23), 1.0)
    tom_fill(25, [8, 10, 11, 12, 13, 14, 15], 0.9)
    snare_roll(26, 0, 8, 0.3, 1.0)
    gap(26, 8, 16)
    for s, k in ((8, "lub"), (9, "dub"), (10, "lub"), (11, "dub"), (12, "lub"), (13, "dub"), (14, "lub"), (15, "dub")):
        heart_at(26, s, k, 1.0)
    fx_riser(26, 0, 16, 1.0, glass_from=74, up=12)
    ratchet_swell(26, 8, 16, 0.75)
    swell_into(27, 0, 1.0, "swell2")

    # =============================================================== 48.00  PEAK (bars 28-34)
    section(27, "peak", "the strongest section: the hook with every layer, the hypnotic cell still turning underneath")
    bigdrum(27, 0, 1.0); crash(27, 0, 1.0); toll(27, 0, "D4", 5.0, 1.0); toll(27, 0, "D4", -7.0, 0.6, pan=0.5)
    accent(t_of(27), "drop", "PEAK payoff at 48.000 s: everything at once", 1.0)
    cue(27, "PEAK: hook on recorders (2 octaves) + fiddles + shawm, cell underneath, sleigh bells, 16th hiss")
    peak_mel = [(27, H1), (28, H2), (29, H1s), (30, H2b), (31, H1b), (32, H2)]
    for b, mel in peak_mel:
        play_mel(b, mel, 1.05, fid=0.9, fid_lo=0.6, shawm=1.0, double8=0.6)
    cue(29, "SHAKING hook: every long note trills, harpsichord toccata returns")
    cue(30, "FALSE RELATION at full power: B natural over G major, cracked bell", 8)
    cue(31, "THE CLIMB: highest notes of the song (Eb6), crash")
    cue(32, "the shiver + band answer with big drum")
    band_answer(28, 1.15, big=True)
    band_answer(32, 1.2, big=True)
    toll(30, 8, "D4", 9.0, 0.7, pan=0.45, crack=0.75)
    crash(31, 0, 0.7)
    hypnotic_cell(27, 7, 0.75, end_step=6 * 16 + 12)
    G[27] = (27, 7, 79, 0.5)
    for b in range(27, 34):
        up = 12 if b == 33 else 16
        four(b, 1.05, up)
        lubs(b, 0.7, upto=up)
        play_bass(b, "peak", 1.1, upto=up, sub=0.55)
        clap_at(b, [s for s in (4, 12) if s < up], 1.05, snare=0.6)
        if up == 16:
            clap_at(b, [15], 0.4)
        tamb8(b, 0.9, up)
        shaker16(b, 0.6, up)
        sleigh8(b, 0.65, up, steps=(2, 6, 10, 14, 3, 11))
        harpsi_chops(b, 0.85, upto=up)
        claves(b, 0.7, up)
        if b >= 29:
            toccata(b, 0.7, upto=up)
            psal_chops(b, 0.7, upto=up)
        pad(b, 0, 8, 0.9)
        if up == 16:
            pad(b, 8, 16, 0.9)
        if b % 2 == 1:
            bigdrum(b, 8, 0.7)
    T["sizzle"].add(W.sizzle(16 * 6 + 12, S16, 1.0), t_of(27), 1.0)
    # bar 34: the squeezed hook again, full band, then the last stop
    play_mel(33, STUT, 1.05, fid=0.9, fid_lo=0.6, shawm=1.0, double8=0.6)
    cue(33, "TENSION: the squeezed climbing hook with the whole band; snare roll; stop at 60.00 s")
    snare_roll(33, 0, 12, 0.3, 1.0)
    tom_fill(33, [8, 9, 10, 11], 1.0)
    fx_riser(33, 0, 12, 0.7, glass_from=74, up=12)
    gap(33, 12, 16)
    for s, k in ((12, "lub"), (13, "dub"), (14, "lub"), (15, "dub")):
        heart_at(33, s, k, 1.05)
    swell_into(34, 0, 0.9)

    # =============================================================== 60.44  CONCLUSION (bars 35-36)
    section(34, "conclusion", "the hook one last time, resolving to G major; the heartbeat leads straight back to bar 1")
    bigdrum(34, 0, 1.0); crash(34, 0, 0.9); toll(34, 0, "D4", 5.0, 1.0)
    accent(t_of(34), "drop", "CONCLUSION payoff: the hook, full band", 1.0)
    cue(34, "FINAL HOOK: full band")
    play_mel(34, H1, 1.05, fid=0.9, fid_lo=0.6, shawm=1.0, double8=0.6)
    play_mel(35, H4, 1.0, fid=0.85, shawm=0.8, double8=0.45)
    cue(35, "the closing phrase lands on G MAJOR at 63.56 s (bell); the heartbeat 'lub' at 63.89 s leads into the 'dub' of bar 1")
    for b in (34, 35):
        four(b, 1.0, 16 if b == 34 else 13)
        lubs(b, 0.65, upto=16 if b == 34 else 12)
        play_bass(b, "peak" if b == 34 else "bounce", 1.0, upto=16 if b == 34 else 12, sub=0.45)
        clap_at(b, [4, 12] if b == 34 else [4], 0.95, snare=0.5)
        tamb8(b, 0.85, 16 if b == 34 else 12)
        shaker16(b, 0.5, 16 if b == 34 else 12)
        harpsi_chops(b, 0.8, upto=16 if b == 34 else 12)
        pad(b, 0, 8, 0.8)
    pad(34, 8, 16, 0.8)
    bass_note(35, 12, 31, 4, 1.0)                                   # G
    toll(35, 12, "D4", 5.0, 0.8, crack=0.3)
    for m in (67, 71, 74, 79):
        T["harpsi"].add(W.harpsi(m, 0.45, 0.9, "norm"), t_of(35, 12) + (m - 67) * 0.002, 1.0, 0.0)
    pad(35, 12, 16, 0.8, voices=[67, 71, 74])
    accent(t_of(35, 12), "resolve", "final resolution on G major (Picardy third)", 0.8)
    heart_at(35, 15, "lub", 0.75)                                    # -> bar 1 'dub' at 0.000 (loop)
    hit("slit", "slitH", t_of(35, 14), 0.5, 0.3)

    # =============================================================== continuous instruments
    render_drone()
    render_lines()
    render_glass(G)
    return T


# ------------------------------------------------------------------ continuous renderers
def phrases(notes, gap_s):
    notes = sorted(notes)
    out = [[notes[0]]]
    for nt in notes[1:]:
        pe = out[-1][-1][0] + out[-1][-1][1]
        if nt[0] - pe > gap_s:
            out.append([nt])
        else:
            out[-1].append(nt)
    return out


def render_lines():
    for name, notes, kw in (("fiddle", FID, dict(vib=16)), ("fiddle_lo", FID_LO, dict(vib=12))):
        if not notes:
            continue
        for k, ph in enumerate(phrases(notes, BEAT * 0.9)):
            t0 = ph[0][0]
            rel = [(t - t0, d, m, v) for (t, d, m, v) in ph]
            total = rel[-1][0] + rel[-1][1] + 0.1
            y = I.fiddle(rel, total, vel=1.0, seed=k * 13 + (7 if name == "fiddle_lo" else 0), accent=0.45, **kw)
            T[name].add(y, t0, 1.0, -0.25 if name == "fiddle" else 0.2)
    if SHAWM:
        for k, ph in enumerate(phrases(SHAWM, BEAT * 0.9)):
            t0 = ph[0][0]
            rel = [(t - t0, d, m, v) for (t, d, m, v) in ph]
            total = rel[-1][0] + rel[-1][1] + 0.1
            for j, (det, pn) in enumerate(((-6, -0.35), (7, 0.35))):        # a pair of shawms, slightly apart
                y = W.shawm(rel, total, vel=1.0, seed=k * 31 + j, detune=det)
                T["shawm"].add(y, t0 + 0.004 * j, 0.75, pn)
    if PADS:
        # one fiddle-section line per voice index across the song, re-bowed at every chord change
        for j in range(3):
            notes = [(t, d, m, v) for (t, d, m, v, jj) in PADS if jj == j]
            for k, ph in enumerate(phrases(notes, BEAT * 0.5)):
                t0 = ph[0][0]
                rel = [(t - t0, d * 0.98, m, v) for (t, d, m, v) in ph]
                total = rel[-1][0] + rel[-1][1] + 0.1
                y = I.fiddle_section(rel, total, players=3, vel=1.0, seed=k * 5 + j * 101, vib=14, accent=0.15)
                T["fsec"].add(y, t0, 1.0, 0.0)


def render_drone():
    plan = [(0.0, t_of(14), [43, 50], 1.0), (t_of(14), t_of(20), [43, 50], 0.8),
            (t_of(20), t_of(27), [50, 62], 0.9), (t_of(27), LENGTH + TAIL - 0.2, [43, 50], 0.9)]
    for (t0, t1, mids, lev) in plan:
        n = int((t1 - t0) * SR)
        for j, m in enumerate(mids):
            v = I.wheel(n, level=0.2, crank_hz=BPM / 60 / 2, attack=0.03 if t0 == 0 else 0.15, release=0.2)
            y = I.gurdy_string(np.full(n, float(m)), v, force=0.3, beta=0.11 + 0.01 * j, seed=11 + j + int(t0))
            y = y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.05 * lev
            T["drone"].add(y, t0, 1.0, (-0.35, 0.35)[j])


def render_glass(G):
    trem_hz = 1.0 / (2 * S16)      # 8th-note tremolo, locked to the tempo
    for b0, (b, nb, m, trem) in sorted(G.items()):
        t0 = t_of(b)
        dur = nb * BAR - (BAR * 0.5 if b == 20 else 0)
        y = W.glass(m, dur, 1.0, wobble=26, wobble_hz=0.7, trem=trem, trem_hz=trem_hz, attack=0.6, release=0.4,
                    seed=b)
        y2 = W.glass(m - 5, dur, 0.6, wobble=30, wobble_hz=0.55, trem=trem, trem_hz=trem_hz, attack=1.0,
                     release=0.4, seed=b + 1)
        T["glass"].add(y, t0, 1.0, -0.5)
        T["glass"].add(y2, t0, 1.0, 0.5)
