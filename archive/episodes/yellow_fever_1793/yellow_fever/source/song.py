"""
YELLOW FEVER -- THE YELLOW DEATH (1793).  Score and arrangement.

140 BPM, 4/4, 35 bars = exactly 60.000 s, loops seamlessly.  D minor (Aeolian), with a Phrygian E-flat
for the dark section and one deceptive turn to B-flat MAJOR (the false hope of a city that thinks the fever
is over).

Philadelphia, summer 1793: refugees from Saint-Domingue bring Caribbean rhythm to an 18th-century colonial
city (fiddles, fifes, church bells), and the 'Yellow Jack' arrives with the mosquitoes.  The church bells
toll for the dead until the city forbids the tolling; cannons are fired in the streets to 'purify the air';
carts rattle; doors are knocked on.

THE HOOK -- "Yellow Jack" -- one rhythm, two directions (16th steps):

    CALL   D5 . . A4 D5 . F5 . E5 D5 A5 - - -  knock knock      Dm          rises to the high A
    RESP   F5 . . E5 D5 . C#5 . D5 E5 A4 - - - (mosquito A-Bb-A)  Bb -> A7   falls to the low A

The rhythm (3+1+2+2+1+1+4) is a Caribbean push: the long notes land on the 'e' of 1, the 'and' of 2 and the
'and' of 3, never on the beat, while the four-on-the-floor kick holds the floor.  The call climbs to A5,
the response mirrors it an octave down to A4: same rhythm, opposite direction, so the tune is learned in
two bars.  The gap after the call is answered by a wooden knock-knock (a door); the gap after the response
by the MOSQUITO: a soft, wing-fluttering pitched tone that whines A5-Bb5-A5 (the flat-nine of A7).

Development: CALL_C6 / CALL_HI (the run climbs to C6, then to D6), the dark CALL_G (down a fifth, tenor
recorder) and CALL_EB (Phrygian E-flat), the fever climb, the bass playing the hook, the deceptive
B-flat-major hook, and CALL_MQ where the melody itself catches the mosquito's whine (A-A-Bb-A).
"""
import numpy as np
from collections import defaultdict
import dsp as D
from dsp import SR
import instruments as I
import sweat_inst as W
import yf_inst as Y
import samples as S

BPM = 140.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
NBARS = 35
LENGTH = NBARS * BAR                 # 60.000 s
TAIL = 4.0
N = int(round((LENGTH + TAIL) * SR))
NLOOP = int(round(LENGTH * SR))
SWING = 0.54                         # percussion 16ths (a Caribbean lilt, not a shuffle)

# ------------------------------------------------------------------ pitches
NOTES = {}
for o in range(1, 8):
    for nm, pc in (("C", 0), ("Cs", 1), ("Db", 1), ("D", 2), ("Ds", 3), ("Eb", 3), ("E", 4), ("F", 5), ("Fs", 6),
                   ("Gb", 6), ("G", 7), ("Gs", 8), ("Ab", 8), ("A", 9), ("As", 10), ("Bb", 10), ("B", 11)):
        NOTES[f"{nm}{o}"] = 12 * (o + 1) + pc
globals().update(NOTES)

# ------------------------------------------------------------------ motifs  (step, len, midi, opt)
CALL = [(0, 3, D5, "acc"), (3, 1, A4, ""), (4, 2, D5, ""), (6, 2, F5, "acc"), (8, 1, E5, ""), (9, 1, D5, ""),
        (10, 4, A5, "long")]
RESP = [(0, 3, F5, "acc"), (3, 1, E5, ""), (4, 2, D5, ""), (6, 2, Cs5, "acc"), (8, 1, D5, ""), (9, 1, E5, ""),
        (10, 4, A4, "long")]
RESP_G = [(0, 3, G5, "acc"), (3, 1, F5, ""), (4, 2, D5, ""), (6, 2, E5, "acc"), (8, 1, Cs5, ""), (9, 1, D5, ""),
          (10, 4, Cs5, "hang")]
CALL_C6 = [(0, 3, D5, "acc"), (3, 1, A4, ""), (4, 2, D5, ""), (6, 2, F5, "acc"), (8, 1, G5, ""), (9, 1, A5, ""),
           (10, 4, C6, "long")]
CALL_HI = [(0, 3, D5, "acc"), (3, 1, A4, ""), (4, 2, D5, ""), (6, 2, F5, "acc"), (8, 1, G5, ""), (9, 1, A5, ""),
           (10, 4, D6, "long")]
RESP_HI = [(0, 3, D6, "acc"), (3, 1, C6, ""), (4, 2, Bb5, ""), (6, 2, A5, "acc"), (8, 1, Bb5, ""), (9, 1, Cs6, ""),
           (10, 4, A5, "long")]
CALL_MQ = [(0, 3, D5, "acc"), (3, 1, A4, ""), (4, 2, D5, ""), (6, 2, F5, "acc"), (8, 1, E5, ""), (9, 1, D5, ""),
           (10, 1, A5, ""), (11, 1, A5, ""), (12, 1, Bb5, "acc"), (13, 1, A5, ""), (14, 2, F5, "")]
# the dark section
CALL_G = [(0, 3, G4, "acc"), (3, 1, D4, ""), (4, 2, G4, ""), (6, 2, Bb4, "acc"), (8, 1, A4, ""), (9, 1, G4, ""),
          (10, 4, D5, "long")]
RESP_EB = [(0, 3, G5, "acc"), (3, 1, F5, ""), (4, 2, Eb5, ""), (6, 2, Cs5, "acc"), (8, 1, D5, ""), (9, 1, E5, ""),
           (10, 4, A4, "long")]
RESP_EBlo = [(0, 3, G4, "acc"), (3, 1, F4, ""), (4, 2, Eb4, ""), (6, 2, Cs4, "acc"), (8, 1, D4, ""), (9, 1, E4, ""),
             (10, 4, A4, "long")]
CALL_EB = [(0, 3, D5, "acc"), (3, 1, A4, ""), (4, 2, D5, ""), (6, 2, F5, "acc"), (8, 1, Eb5, ""), (9, 1, D5, ""),
           (10, 4, A5, "long")]
CLIMB = [(0, 2, D5, ""), (2, 2, F5, ""), (4, 2, Bb5, "acc"), (6, 1, A5, ""), (7, 1, G5, ""), (8, 2, F5, ""),
         (10, 2, G5, ""), (12, 4, A5, "long")]
FALL = [(0, 2, Bb5, "acc"), (2, 2, A5, ""), (4, 2, G5, ""), (6, 2, F5, ""), (8, 2, E5, ""), (10, 2, Cs5, "hang")]
# the deceptive resolution: the hook in B-flat major (false hope), then minor creeps back
CALL_MAJ = [(0, 3, D5, "acc"), (3, 1, Bb4, ""), (4, 2, D5, ""), (6, 2, F5, "acc"), (8, 1, G5, ""), (9, 1, F5, ""),
            (10, 4, C6, "long")]
RESP_TURN = [(0, 3, Bb5, "acc"), (3, 1, A5, ""), (4, 2, G5, ""), (6, 2, E5, "acc"), (8, 1, F5, ""), (9, 1, E5, ""),
             (10, 4, Cs5, "hang")]
# the second tune: a quick, playful, sinister carnival figure (bars 10-11)
JIG_A = [(0, 1, F5, ""), (1, 1, G5, ""), (2, 2, A5, "acc"), (4, 1, F5, ""), (5, 1, G5, ""), (6, 2, Bb5, "acc"),
         (8, 1, A5, ""), (9, 1, G5, ""), (10, 2, E5, "acc"), (12, 1, G5, ""), (13, 1, F5, ""), (14, 2, E5, "")]
JIG_B = [(0, 1, Cs5, ""), (1, 1, E5, ""), (2, 2, A5, "acc"), (4, 1, G5, ""), (5, 1, F5, ""), (6, 2, E5, "acc"),
         (8, 4, Cs5, "hang")]
END = [(0, 3, F5, "acc"), (3, 1, E5, ""), (4, 2, D5, ""), (6, 2, Cs5, "acc"), (8, 1, D5, ""), (9, 1, E5, ""),
       (10, 6, D5, "end")]

# ------------------------------------------------------------------ harmony
CHORD = {   # name: (bass root midi, upper voicing ~D4)
    "Dm": (D2, [D4, F4, A4]), "Bb": (Bb1, [D4, F4, Bb4]), "A7": (A1, [Cs4, E4, G4]), "Gm": (G1, [D4, G4, Bb4]),
    "Eb": (Eb2, [Eb4, G4, Bb4]), "A7b9": (A1, [Cs4, G4, Bb4]), "F": (F2, [C4, F4, A4]), "C": (C2, [C4, E4, G4]),
    "C7": (C2, [C4, E4, Bb4]),
}
# per bar: [(from_step, chord)]
HARM = {
    0: [(0, "Dm")], 1: [(0, "Bb"), (6, "A7")],
    2: [(0, "Dm")], 3: [(0, "Bb"), (6, "A7")], 4: [(0, "Dm")], 5: [(0, "Gm"), (6, "A7")],
    6: [(0, "Dm")], 7: [(0, "Bb"), (6, "A7")], 8: [(0, "Dm")], 9: [(0, "Gm"), (6, "A7")],
    10: [(0, "Bb"), (8, "C")], 11: [(0, "A7")],
    12: [(0, "Gm")], 13: [(0, "Eb"), (6, "A7")], 14: [(0, "Dm")], 15: [(0, "Eb"), (6, "A7")],
    16: [(0, "Bb")], 17: [(0, "A7b9")],
    18: [(0, "Dm")], 19: [(0, "Bb"), (6, "A7")],
    20: [(0, "Bb"), (8, "F")], 21: [(0, "C7"), (8, "A7b9")],
    22: [(0, "Dm")], 23: [(0, "Bb"), (6, "A7")],
    24: [(0, "Dm")], 25: [(0, "Bb"), (6, "A7")], 26: [(0, "Dm")], 27: [(0, "Gm"), (6, "A7")],
    28: [(0, "Dm")], 29: [(0, "Eb"), (6, "A7b9")],
    30: [(0, "Dm")], 31: [(0, "Bb"), (6, "A7")], 32: [(0, "Dm")], 33: [(0, "Bb"), (6, "A7"), (10, "Dm")],
    34: [(0, "Dm"), (12, "A7")],
}


def chord_at(bar, step):
    c = HARM[bar % NBARS][0][1]
    for s, ch in HARM[bar % NBARS]:
        if step >= s:
            c = ch
    return c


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
        i = int(round(t * SR))
        if i < 0:                       # pickups before 0.000 s wrap to the end of the loop
            i += NLOOP
        m = min(len(x), N - i)
        if m > 0:
            self.buf[i:i + m] += x[:m] * gain


NAMES = ["flute", "flute8", "tenor", "ocarina", "fiddle", "fiddle2", "harp", "marimba", "mar_ost", "strum", "pad",
         "bass", "sub", "kick", "clap", "snare", "conga", "bongo", "tumba", "cajon", "claves", "wood", "iron",
         "cowbell", "guiro", "shaker", "tamb", "rattle", "knock", "bells", "cannon", "mosquito", "fx", "cym"]
T = {}
SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS = [], [], [], [], [], []
EVENTS = defaultdict(list)
FID, FID2, FID3, BASSN, MOSQ, PADS = [], [], [], [], [], []


def reset():
    T.clear()
    for L in (SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS, FID, FID2, FID3, BASSN, MOSQ, PADS):
        L.clear()
    EVENTS.clear()
    D.reseed(1793)
    for k in NAMES:
        T[k] = Track(k)


def section(bar, name, desc):
    SECTIONS.append(dict(bar=bar, name=name, desc=desc))


def accent(t, kind, desc, strength=1.0):
    ACCENTS.append(dict(time=round(float(t), 4), type=kind, description=desc, strength=strength))


def cue(bar, text, step=0):
    CUES.append(dict(time=round(t_of(bar, step), 4), bar=bar + 1, step=step, text=text))


def ev(kind, t):
    EVENTS[kind].append(round(float(t) % LENGTH, 4))


def gap(bar, s0, s1, keep=("kick", "shaker")):
    GAPS.append((t_of(bar, s0), t_of(bar, s1), tuple(keep)))
    accent(t_of(bar, s0), "stop", "band drops out (kick and shaker keep the floor): tension", 0.8)


# ------------------------------------------------------------------ kits
KIT = {}


def kits():
    if KIT:
        return KIT
    P = "Membranophones/Struck Membranophones/"
    Q = "Idiophones/Struck Idiophones/"
    K = KIT
    K["clap"] = S.kit(Q + "Claps/SoloClap_*.wav")
    K["clap_grp"] = S.kit(Q + "Claps/Clap_rr*.wav")
    K["snare"] = S.kit(P + "Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_*.wav")
    K["conga"] = S.kit(P + "Conga/Conga_HitN_*.wav")
    K["conga_m"] = S.kit(P + "Conga/Conga_HitFM_*.wav")
    K["quinto"] = S.kit(P + "Conga/Quinto_HitN_*.wav")
    K["quinto_m"] = S.kit(P + "Conga/Quinto_HitFM1_*.wav")
    K["tumba"] = S.kit(P + "Conga/Tumba_HitN_*.wav")
    K["tumba_m"] = S.kit(P + "Conga/Tumba_HitFM_*.wav")
    K["bongoH"] = S.kit(P + "Bongos/BongoH_Hit1_*.wav")
    K["bongoHm"] = S.kit(P + "Bongos/BongoH_HitMuted1_*.wav")
    K["bongoL"] = S.kit(P + "Bongos/BongoL_Hit1_*.wav")
    K["cajon_slap"] = S.kit(Q + "Cajon/Cajon_hit1_f_*.wav") + S.kit(Q + "Cajon/Cajon_hit1_fff_*.wav")
    K["cajon_bass"] = S.kit(Q + "Cajon/Cajon_hit2_f_*.wav") + S.kit(Q + "Cajon/Cajon_hit3_f_*.wav")
    K["claves"] = S.kit(Q + "Claves/Claves1_Hit_v2_*.wav") + S.kit(Q + "Claves/Claves1_Hit_v3_*.wav")
    K["wood"] = S.kit(Q + "Woodblock/wood_click_f_*.wav")
    K["slitH"] = S.kit(Q + "Slit Drum/LogDrumHi_MedM_v3_*.wav") + S.kit(Q + "Slit Drum/LogDrumHi_MedM_v2_*.wav")
    K["slitL"] = S.kit(Q + "Slit Drum/LogDrumLo_MedM_v3_*.wav") + S.kit(Q + "Slit Drum/LogDrumLo_MedM_v2_*.wav")
    K["iron"] = S.kit(Q + "Brake Drum/BrakeDrum2_Hammer3_v1_*.wav") + S.kit(Q + "Brake Drum/BrakeDrum2_Hammer3_v2_*.wav")
    K["iron_soft"] = S.kit(Q + "Brake Drum/BrakeDrum1_YarnM_v2_*.wav")
    K["cowbell"] = S.kit(Q + "Cowbells/Cowbell1_Muted_*.wav")
    K["agogoL"] = S.kit(Q + "Agogo Bells/Agogo_Low_*.wav")
    K["agogoH"] = S.kit(Q + "Agogo Bells/Agogo_High_*.wav")
    K["guiro"] = S.kit(Q + "Guiro/Guiro_Hit_*.wav")
    K["guiro_long"] = S.kit(Q + "Guiro/Legacy/guiro_short*.wav")
    K["shaker"] = S.kit(Q + "Shaker, Small/Mid_ShakerLowFaster_*.wav") + S.kit(Q + "Shaker, Small/Mid_ShakerDouble_*.wav")
    K["shakerL"] = S.kit(Q + "Shaker, Large/LShaker_Hit_*.wav")
    K["shake_roll"] = S.kit(Q + "Shaker, Small/Mid_Shaker_Roll_Fast*.wav")
    K["tamb"] = S.kit(Q + "Tambourine 1/Tamb1_Hit_*.wav")
    K["vslap"] = S.kit(Q + "Vibraslap/Legacy/vibraslap_rr*.wav")
    K["bd"] = S.kit(P + "Bass Drum 1/BDrumNew_hit_v7*.wav") + S.kit(P + "Bass Drum 2/bassdrum_hit_f*.wav")
    K["tomH"] = S.kit(P + "Tom 1/Mallet/TomH_HitM_v4_*.wav") + S.kit(P + "Tom 1/Mallet/TomH_HitM_v3_*.wav")
    K["tomL"] = S.kit(P + "Tom 2/Mallet/TomL_HitM_v4_*.wav") + S.kit(P + "Tom 2/Mallet/TomL_HitM_v3_*.wav")
    K["timp"] = S.kit(P + "Timpani 1/Hit/Timpani1_Hit_v4*.wav")
    K["crash"] = S.kit(Q + "Suspended Cymbal 1/susCymb1_hit_f1.wav")
    K["swell"] = S.kit(Q + "Suspended Cymbal 1/susCymb1_cresc_1.5s.wav")
    K["chimes"] = S.kit(Q + "Mark Trees/Legacy/windchimes_desc1.wav")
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
    T[trk].add(x, t + hum_t(0.0018), v, pan)


# ------------------------------------------------------------------ melody
SCALE_D = [0, 2, 3, 5, 7, 8, 10]


def upper_neighbour(m):
    pc = (m - 62) % 12
    for s in SCALE_D + [12]:
        if s > pc:
            return s - pc
    return 2


def play_mel(bar, notes, vel=1.0, which="alto", trk="flute", tr=0, legato=0.9, oct8=0.0, fid=0.0, fid2=0.0,
             fid_tr=0, pan=0.0, log=True, upto=None, frm=0, mar=0.0, mar_tr=0, harp=0.0, harp_tr=0, oca=0.0,
             oca_tr=0):
    """lead line on a recorder (alto / soprano / tenor), with optional doublings:
    oct8 soprano octave up, fid / fid2 fiddles (continuous bowed lines), mar marimba, harp, oca ocarina."""
    for nt in notes:
        s, l, m, opt = nt
        if upto is not None and s >= upto:
            continue
        if s < frm:
            continue
        m = m + tr
        t = t_of(bar, s) + hum_t(0.002)
        d = l * S16 * legato
        v = vel * (1.0 if s % 4 == 0 else 0.95 if s % 2 == 0 else 0.9)
        sc, vib, trill = 0.0, None, None
        if opt == "acc":
            v *= 1.08; sc = -25
        elif opt == "long":
            vib = 22; d = l * S16 * 0.95; sc = -15
        elif opt == "hang":
            vib = 30; d = l * S16 * 0.97; sc = -20
        elif opt == "end":
            vib = 20; d = l * S16 * 1.0
        elif opt == "trill":
            trill = (upper_neighbour(m), 13.0, 0.05); d = l * S16 * 0.97
        if which and vel > 0:
            x = I.recorder(m, d, v, which=which, scoop=sc, vib=vib, trill=trill)
            T[trk].add(x, t, 1.0, pan)
        if log and trk == "flute":
            MELODY.append(dict(time=round(float(t_of(bar, s)), 4), dur=round(l * S16, 4), midi=int(m),
                               bar=bar + 1, step=s))
            ev("melody_note", t_of(bar, s))
        if oct8 and m + 12 <= 96:
            y = I.recorder(m + 12, d, v * 0.9, which="sop", vib=vib, trill=trill)
            T["flute8"].add(y, t + 0.004, oct8, 0.0)
        dl = max(l * S16 * 0.96, 0.08)
        if fid:
            FID.append((t_of(bar, s), dl, m + fid_tr, fid * (1.06 if opt == "acc" else 1.0)))
        if fid2:
            FID2.append((t_of(bar, s), dl, m - 12, fid2))
        if mar:
            T["marimba"].add(Y.marimba(m + mar_tr, min(l * S16, 0.5), mar * (1.05 if opt == "acc" else 0.92)),
                             t_of(bar, s) + hum_t(0.002), 1.0, -0.25)
        if harp:
            T["harp"].add(Y.harp(m + harp_tr, max(l * S16 * 1.6, 0.25), harp * (1.05 if opt == "acc" else 0.92)),
                          t_of(bar, s) + hum_t(0.002), 1.0, 0.25)
        if oca:
            T["ocarina"].add(Y.ocarina(m + oca_tr, d, oca, vib=opt in ("long", "hang", "end"), scoop=sc),
                             t, 1.0, 0.15)


def descant(bar, notes, vel=1.0):
    """haunting high fiddle: long bowed notes above the hook [(step, len_steps, midi)]"""
    for s, l, m in notes:
        FID3.append((t_of(bar, s), l * S16 * 0.97, m, vel))


def tenor_line(bar, notes, vel=1.0, tr=0):
    play_mel(bar, notes, vel, which="tenor", trk="tenor", tr=tr, log=False, pan=-0.12)


# ------------------------------------------------------------------ the mosquito
def mosquito(bar, s0, figure, vel=1.0, pan=(-0.65, 0.6), swarm=1, label="sting"):
    """figure: [(step_rel, len_steps, midi)] -- placed from (bar, s0)."""
    t0 = t_of(bar, s0)
    notes = [(st * S16, ln * S16 * 0.97, m, 1.0) for (st, ln, m) in figure]
    total = max(st + ln for (st, ln, m) in figure) * S16
    x = Y.mosquito(notes, total, vel=vel, pan_from=pan[0], pan_to=pan[1], swarm=swarm, seed=int(t0 * 100))
    T["mosquito"].add(x, t0, 1.0, 0.0)
    ev("mosquito", t0)
    accent(t0, "mosquito", f"mosquito motif ({label}): pitched wing-flutter " +
           "-".join(D_NAME(m) for _, _, m in figure), 0.6)


def D_NAME(m):
    nm = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"][m % 12]
    return f"{nm}{m // 12 - 1}"


STING = [(0, 1, A5), (1, 1, Bb5), (2, 2, A5)]          # A-Bb-A over A7: the flat-nine whine
STING_LO = [(0, 1, E5), (1, 1, F5), (2, 2, E5)]        # harmonises a C#5 ending (a sixth above)
STING_UP = [(0, 1, A5), (1, 1, Bb5), (2, 1, Cs6), (3, 1, D6)]   # pickup that resolves up to D
STING_MAJ = [(0, 1, F5), (1, 1, G5), (2, 2, F5)]       # sweet, in B-flat/F major


# ------------------------------------------------------------------ bass (monophonic slide bass + sub)
def bass_pat(bar, kind, vel=1.0, upto=16, frm=0):
    pats = {
        # (step, len, interval, vel, slide)
        "A": [(0, 2, 0, 1.0, False), (3, 2, 0, 0.84, False), (6, 2, 0, 0.95, False), (10, 1, 12, 0.8, True),
              (11, 1, 0, 0.74, False), (12, 2, 0, 0.9, False), (14, 2, 7, 0.82, True)],
        "B": [(0, 2, 0, 1.0, False), (2, 1, 12, 0.7, True), (3, 2, 0, 0.86, False), (6, 2, 0, 0.95, False),
              (8, 1, 12, 0.72, True), (9, 1, 0, 0.7, False), (10, 2, 12, 0.85, True), (12, 1, 0, 0.92, False),
              (13, 1, 0, 0.62, False), (14, 1, 7, 0.8, True), (15, 1, 10, 0.72, False)],
        "DARK": [(0, 3, 0, 1.0, False), (3, 3, 0, 0.86, False), (6, 2, 0, 0.95, False), (10, 2, 12, 0.82, True),
                 (12, 2, 0, 0.9, True), (14, 1, 1, 0.8, True), (15, 1, 0, 0.75, True)],
        "LONG": [(0, 6, 0, 0.92, False), (6, 2, 12, 0.7, True), (8, 6, 0, 0.9, True), (14, 2, 12, 0.7, True)],
        "PEAK": [(0, 2, 0, 1.0, False), (2, 1, 12, 0.72, True), (3, 1, 0, 0.88, False), (4, 1, 12, 0.6, False),
                 (6, 2, 0, 0.96, False), (8, 1, 12, 0.72, True), (9, 1, 0, 0.72, False), (10, 2, 12, 0.88, True),
                 (12, 1, 0, 0.92, False), (13, 1, 7, 0.7, True), (14, 1, 12, 0.82, True), (15, 1, 10, 0.75, False)],
    }
    for s, l, iv, v, sl in pats[kind]:
        if s >= upto or s < frm:
            continue
        root = CHORD[chord_at(bar, s)][0]
        BASSN.append((t_of(bar, s), l * S16 * 0.9, root + iv, vel * v, sl))
    ev("bass_bar", t_of(bar))


def bass_notes(bar, notes, vel=1.0):
    """explicit bass line: [(step, len, midi, v, slide)]"""
    for s, l, m, v, sl in notes:
        BASSN.append((t_of(bar, s), l * S16 * 0.9, m, vel * v, sl))


# ------------------------------------------------------------------ drums & percussion
_KICK = {}


def kick_at(bar, steps, vel=1.0):
    for s in steps:
        t = t_of(bar, s)
        if "k" not in _KICK:
            _KICK["k"] = I.kick(1.0, tune=46.0, decay=0.17, click=1.2)
        T["kick"].add(_KICK["k"] * vel, t, 1.0, 0.0)
        KICKS.append((t, vel)); ev("kick", t)


def four(bar, vel=1.0, upto=16, frm=0, extra=()):
    kick_at(bar, [s for s in (0, 4, 8, 12) + tuple(extra) if frm <= s < upto], vel)


def claps(bar, vel=1.0, steps=(4, 12), group=0.0):
    for s in steps:
        hit("clap", "clap", t_of(bar, s), vel, D.rng().uniform(-0.15, 0.15))
        if group:
            hit("clap", "clap_grp", t_of(bar, s) + 0.006, group, 0.0)
        ev("clap", t_of(bar, s))


def tumbao(bar, vel=1.0, upto=16, open_steps=(6, 7, 14, 15), frm=0):
    """conga tumbao: muted heel/toe ghosts, open tones on the 'and' of 2 and of 4 (the pull of the groove)"""
    for s in range(frm, min(16, upto)):
        tt = t_of(bar, s, True)
        if s in open_steps:
            hit("conga", "conga" if s % 2 == 0 else "quinto", tt, vel * (1.0 if s % 2 == 0 else 0.85),
                0.35 if s % 2 else 0.2)
            ev("conga_open", tt)
        elif s in (4, 12):
            hit("conga", "quinto_m", tt, vel * 0.8, 0.3)     # slap-ish muted tone
        elif s % 2 == 0:
            hit("conga", "conga_m", tt, vel * 0.36, 0.2)
        else:
            hit("conga", "conga_m", tt, vel * 0.22, 0.25)


def martillo(bar, vel=1.0, upto=16):
    """bongo martillo: 8ths, open on the 4th 8th, muted ghosts otherwise"""
    for s in range(0, min(16, upto), 2):
        kind = "bongoL" if s in (6, 14) else ("bongoH" if s in (2, 10) else "bongoHm")
        hit("bongo", kind, t_of(bar, s, True), vel * (1.0 if kind != "bongoHm" else 0.55), -0.4)
    for s in (3, 11):
        if s < upto:
            hit("bongo", "bongoHm", t_of(bar, s, True), vel * 0.35, -0.45)


def tumba_low(bar, vel=1.0, steps=(3, 6, 10)):
    for s in steps:
        hit("tumba", "tumba", t_of(bar, s, True), vel, -0.15)
        ev("tumba", t_of(bar, s, True))


CLAVE_32 = ((0, 6, 12), (4, 8))      # son clave 3-2 over two bars


def clave(bar, half, vel=1.0):
    for s in CLAVE_32[half]:
        hit("claves", "claves", t_of(bar, s), vel * (1.08 if s == 0 else 0.95), 0.45)
        ev("clave", t_of(bar, s))


def iron(bar, vel=1.0, upto=16, sixteenths=False):
    """carnival 'iron' (brake drum): offbeat 8ths, ghost 16ths when busy"""
    for s in range(min(16, upto)):
        if s % 4 == 2:
            hit("iron", "iron", t_of(bar, s, True), vel, 0.55)
        elif sixteenths and s % 2 == 1:
            hit("iron", "iron", t_of(bar, s, True), vel * 0.32, 0.6)


def cowbell(bar, vel=1.0, upto=16):
    """campana on the beats with a pickup on the 'a' of 2 and of 4"""
    for s in (0, 4, 7, 8, 12, 15):
        if s < upto:
            hit("cowbell", "cowbell", t_of(bar, s, True), vel * (1.0 if s % 4 == 0 else 0.7), -0.5)


def guiro(bar, vel=1.0, upto=16):
    """cha-cha guiro: a short scrape on the beat, a tap on the 'and'"""
    for s in range(0, min(16, upto), 2):
        if s % 4 == 0:
            hit("guiro", "guiro_long", t_of(bar, s, True) - 0.03, vel * 0.7, 0.5, dur=0.16)
        else:
            hit("guiro", "guiro", t_of(bar, s, True), vel * 0.55, 0.5)


def shaker16(bar, vel=1.0, upto=16, frm=0):
    for s in range(frm, min(16, upto)):
        v = vel * (0.95 if s % 2 == 1 else 0.55) * (1.15 if s % 4 == 2 else 1.0)
        hit("shaker", "shaker", t_of(bar, s, True), v, -0.55)


def shaker8(bar, vel=1.0, upto=16, frm=0):
    for s in range(frm, min(16, upto), 2):
        hit("shaker", "shaker", t_of(bar, s + 1, True), vel, -0.55)
        hit("shaker", "shaker", t_of(bar, s, True), vel * 0.5, -0.5)


def tamb(bar, vel=1.0, steps=(4, 12)):
    for s in steps:
        hit("tamb", "tamb", t_of(bar, s, True), vel, 0.6, dur=0.3)


def knock(bar, steps=(14, 15), vel=1.0, pan=0.25):
    """wooden knock-knock on a door (cajon slap): the call's answer"""
    for i, s in enumerate(steps):
        hit("knock", "cajon_slap", t_of(bar, s), vel * (0.9 if i == 0 else 1.0), pan)
        hit("knock", "slitL", t_of(bar, s) + 0.002, vel * 0.35, pan)
        ev("knock", t_of(bar, s))
    accent(t_of(bar, steps[0]), "knock", "knock-knock on a wooden door answers the hook", 0.6)


def rattle(bar, s, vel=1.0, pan=-0.35):
    """quijada (jawbone rattle / vibraslap): the skeleton laugh of the carnival"""
    hit("rattle", "vslap", t_of(bar, s), vel, pan)
    ev("rattle", t_of(bar, s))
    accent(t_of(bar, s), "rattle", "jawbone rattle (quijada)", 0.6)


def shake_roll(bar, s, vel=1.0):
    hit("rattle", "shake_roll", t_of(bar, s), vel, 0.4, dur=0.6)
    ev("rattle", t_of(bar, s))


def toll(bar, s=0, label="D4", shift=0.0, vel=1.0, pan=-0.35, length=5.0):
    """a distant church bell (Philadelphia tolled for the dead until the city forbade it)"""
    x = I.bell(label, vel, shift=shift, length=length)
    T["bells"].add(x, t_of(bar, s), 1.0, pan)
    ev("bell", t_of(bar, s))
    accent(t_of(bar, s), "bell", "distant church bell tolls", 0.7)


def cannon(bar, s=0, vel=1.0):
    T["cannon"].add(Y.cannon(vel, seed=bar), t_of(bar, s), 1.0, 0.0)
    hit("cannon", "bd", t_of(bar, s), 0.55 * vel, 0.0)
    ev("cannon", t_of(bar, s))
    accent(t_of(bar, s), "cannon", "distant cannon boom (1793: cannons fired to 'purify the air')", 1.0)


def crash(bar, s=0, vel=1.0):
    hit("cym", "crash", t_of(bar, s), vel, 0.2, dur=3.0)
    ev("crash", t_of(bar, s))


def swell_into(bar, s=0, vel=1.0):
    x = kits()["swell"][0]
    a = np.abs(x).max(axis=1) if x.ndim == 2 else np.abs(x)
    pk = int(np.argmax(a))
    T["cym"].add(x[:pk + int(0.03 * SR)], t_of(bar, s) - pk / SR, vel, -0.2)
    ev("swell", t_of(bar, s) - pk / SR)


def snare_roll(bar, s0, s1, v0=0.2, v1=1.0, nxt=None):
    st = s0
    while st < s1:
        frac = (st - s0) / max(1e-9, (s1 - s0))
        hit("snare", "snare", t_of(bar, st), v0 + (v1 - v0) * frac ** 1.4, 0.1)
        st += 0.5 if frac > 0.45 else 1.0
    ev("snare_roll", t_of(bar, s0))


def conga_run(bar, steps, vel=1.0, seq=("quinto", "quinto", "conga", "conga", "tumba", "tumba")):
    for i, s in enumerate(steps):
        k = seq[i % len(seq)]
        hit("conga", k, t_of(bar, s), vel * (0.78 + 0.22 * i / max(1, len(steps) - 1)),
            0.35 if k == "quinto" else (0.1 if k == "conga" else -0.25))
    ev("fill", t_of(bar, steps[0]))
    accent(t_of(bar, steps[0]), "fill", "conga run (fill)", 0.7)


def tom_fill(bar, steps, vel=1.0):
    seq = ["tomH", "tomH", "tomL", "tomL", "tomH", "tomL"]
    for i, s in enumerate(steps):
        k = seq[i % len(seq)]
        hit("tumba", k, t_of(bar, s), vel * (0.8 + 0.2 * i / max(1, len(steps) - 1)), 0.3 if k == "tomH" else -0.3)
    ev("fill", t_of(bar, steps[0]))
    accent(t_of(bar, steps[0]), "fill", "timbale/tom fill", 0.75)


def timbale_cascara(bar, vel=1.0, upto=16):
    """paila: the cascara pattern on the shell of a drum (here a woodblock + slit drum: hollow wood)"""
    pat = (0, 2, 3, 5, 6, 8, 10, 11, 13, 14)
    for s in pat:
        if s < upto:
            hit("wood", "wood", t_of(bar, s, True), vel * (1.0 if s in (0, 3, 6, 10, 13) else 0.6), -0.35)


def riser(bar, s0, bar1, s1, vel=1.0):
    t0 = t_of(bar, s0); dur = t_of(bar1, s1) - t0
    x = Y.riser(dur, vel)
    T["fx"].add(x, t0, 1.0, 0.0)
    ev("riser", t0)


# ------------------------------------------------------------------ harmony instruments
def strum_chops(bar, vel=1.0, upto=16, steps=(2, 6, 10, 14), ghosts=(7, 15), frm=0):
    """calypso 'cuatro' chops on the offbeats (strumstick: bright plucked folk strings)"""
    for s, v in [(s, 1.0) for s in steps] + [(s, 0.45) for s in ghosts]:
        if s >= upto or s < frm:
            continue
        vo = CHORD[chord_at(bar, s)][1]
        for k, m in enumerate(vo):
            T["strum"].add(I.strum(m + 12 if m < 62 else m, S16 * 0.8, vel * v * (0.85 + 0.1 * k)),
                           t_of(bar, s, True) + k * 0.006, 1.0, (-0.35, 0.1, 0.45)[k])


OST = [0, 2, 1, 2, 0, 2, 1, 2]


def marimba_ost(bar, vel=1.0, upto=16, frm=0, oct=12):
    """marimba ostinato in 3+3+2 accents: broken chord 8ths (with 16th pickups at 3 and 11)"""
    for s in range(frm, min(16, upto)):
        if s % 2 == 1 and s not in (3, 11):
            continue
        vo = CHORD[chord_at(bar, s)][1]
        m = vo[OST[(s // 2) % 8]] + oct - (12 if s in (3, 11) else 0)
        acc = 1.0 if s in (0, 6, 12) else (0.55 if s in (3, 11) else 0.72)
        T["mar_ost"].add(Y.marimba(m, S16 * 1.6, vel * acc), t_of(bar, s, True) + hum_t(0.002), 1.0,
                         0.4 if s % 4 else -0.3)


def harp_arp(bar, vel=1.0, upto=16, frm=0, up=True):
    """rippling 16th harp arpeggios across two octaves"""
    for s in range(frm, min(16, upto)):
        vo = CHORD[chord_at(bar, s)][1]
        seq = [vo[0], vo[1], vo[2], vo[0] + 12, vo[1] + 12, vo[2] + 12, vo[0] + 24, vo[2] + 12]
        m = seq[s % 8] if up else seq[7 - (s % 8)]
        T["harp"].add(Y.harp(m, S16 * 3, vel * (1.0 if s % 4 == 0 else 0.75)), t_of(bar, s) + hum_t(0.002), 1.0,
                      -0.4 + 0.8 * (s % 8) / 7)


def pad(bar, s0, s1, vel=1.0, voices=None):
    vo = voices or CHORD[chord_at(bar, s0)][1]
    for j, m in enumerate(vo):
        PADS.append((t_of(bar, s0), (s1 - s0) * S16, m + 12, vel, j))


def marimba_line(bar, notes, vel=1.0, tr=0, pan=-0.3):
    for s, l, m, *_ in notes:
        T["marimba"].add(Y.marimba(m + tr, min(l * S16, 0.6), vel), t_of(bar, s) + hum_t(0.002), 1.0, pan)


# =================================================================== ARRANGEMENT
def arrange():
    reset()
    kits()

    # ------------------------------------------------------------- 0.00 INTRO: the hook, at once (bars 1-2)
    section(0, "intro_hook", "the hook at 0.000 s on harp + marimba + ocarina, light percussion; space for the "
                             "spoken line; the beat lands at 2.571 s")
    play_mel(0, CALL, 0.0, which=None, harp=1.0, mar=0.9, oca=0.7, log=True)
    play_mel(1, RESP, 0.0, which=None, harp=1.0, mar=0.9, oca=0.7, log=True)
    toll(0, 0, "D4", 0.0, 0.55, pan=-0.4)
    hit("tumba", "tumba", t_of(0, 0), 0.85, -0.1)
    accent(0.0, "hook", "first note of the hook (harp + marimba + ocarina) with a distant bell", 1.0)
    cue(0, "HOOK at 0.000 s: D5-A4-D5-F5-E5-D5-A5 (harp, marimba, ocarina); distant bell; low conga")
    for b in (0, 1):
        shaker8(b, 0.45, upto=16 if b == 0 else 8)
        clave(b, b, 0.6)
    tumbao(0, 0.55, open_steps=(14, 15))
    tumbao(1, 0.55, upto=8, open_steps=(6, 7))
    knock(0, (14, 15), 0.9)
    cue(0, "knock-knock on a door answers the call (1.500 s, 1.607 s)", 14)
    cue(1, "the response falls to the low A (Bb -> A7)")
    # beat entrance at bar 1 step 8 = 2.571 s
    four(1, 1.0, frm=8)
    claps(1, 0.85, (12,))
    bass_notes(1, [(6, 2, A1, 0.9, False), (8, 2, A1, 1.0, False), (10, 1, A2, 0.8, True), (11, 1, A1, 0.8, True),
                   (12, 2, A1, 0.95, False), (14, 1, E2, 0.8, True), (15, 1, Cs2, 0.85, True)])
    conga_run(1, [12, 13, 14, 15], 0.9)
    shaker16(1, 0.65, frm=8)
    swell_into(2, 0, 0.5)
    mosquito(1, 12, STING, 0.9, label="first appearance")
    accent(t_of(1, 8), "beat_in", "THE BEAT LANDS: kick + bass + clap (2.571 s)", 1.0)
    cue(1, "BEAT ENTRANCE at 2.571 s: kick, slide bass, clap; conga run into the drop", 8)
    cue(1, "the MOSQUITO (A5-Bb5-A5 wing flutter) answers the response", 12)

    # ------------------------------------------------------------- 3.43 GROOVE A (bars 3-6)
    section(2, "groove", "full Caribbean groove: four-on-the-floor, tumbao congas, son clave, iron, cuatro chops, "
                         "slide bass; the hook on recorder")
    cannon(2, 0, 0.8); crash(2, 0, 0.5); toll(2, 0, "D4", -12.0, 0.4, pan=0.4)
    cue(2, "DROP: cannon boom + crash; groove + recorder hook")
    for b in range(2, 6):
        four(b, 1.0)
        claps(b, 0.85)
        tumbao(b, 0.85)
        clave(b, b % 2, 0.75)
        shaker16(b, 0.6)
        iron(b, 0.45)
        strum_chops(b, 0.8)
        bass_pat(b, "A")
    play_mel(2, CALL, 1.0)
    knock(2, (14, 15), 0.85)
    play_mel(3, RESP, 1.0)
    mosquito(3, 12, STING, 0.85)
    cue(3, "response + mosquito sting", 0)
    play_mel(4, CALL, 1.0, fid=0.75)
    cue(4, "the fiddle doubles the hook", 0)
    knock(4, (14, 15), 0.85)
    play_mel(5, RESP_G, 1.0, fid=0.75)
    mosquito(5, 12, STING_LO, 0.8, label="harmonising the hanging C#")
    rattle(5, 14, 0.8)
    tom_fill(5, [12, 13], 0.7)
    cue(5, "response lands on C#5 (G minor -> A7); jawbone rattle; tom fill", 8)

    # ------------------------------------------------------------- 10.29 LAYERS (bars 7-12)
    section(6, "layers", "bongos, guiro and marimba answers join; the bass starts to bounce; a second, playful "
                         "tune (the jig) on fiddle and recorder")
    cue(6, "LAYERS: bongos + guiro; marimba answers the call; bouncing bass")
    crash(6, 0, 0.35)
    for b in range(6, 12):
        up = 12 if b == 11 else 16
        four(b, 1.0, up)
        claps(b, 0.85, [s for s in (4, 12) if s < up])
        tumbao(b, 0.85, up)
        martillo(b, 0.7, up)
        guiro(b, 0.55, up)
        clave(b, b % 2, 0.7)
        shaker16(b, 0.6, up)
        iron(b, 0.5, up)
        strum_chops(b, 0.75, up)
        bass_pat(b, "B", upto=up)
    play_mel(6, CALL, 1.0, fid=0.7)
    marimba_line(6, [(10, 1, D6), (11, 1, C6), (12, 1, A5), (13, 1, F5), (14, 2, E5)], 0.8)
    cue(6, "marimba answers the call: D6-C6-A5-F5-E5", 10)
    play_mel(7, RESP, 1.0, fid=0.7)
    mosquito(7, 12, STING, 0.85)
    play_mel(8, CALL_C6, 1.0, fid=0.7)
    cue(8, "the call climbs higher: G5-A5-C6", 8)
    marimba_line(8, [(14, 1, E6), (15, 1, D6)], 0.8)
    knock(8, (12, 13), 0.7)
    play_mel(9, RESP_G, 1.0, fid=0.7)
    mosquito(9, 12, STING_LO, 0.8)
    conga_run(9, [12, 13, 14, 15], 0.85)
    # the jig (second tune)
    play_mel(10, JIG_A, 0.95, fid=0.8, mar=0.45, mar_tr=12)
    cue(10, "THE JIG: a quick, playful second tune on recorder + fiddle + marimba (Bb -> C)")
    rattle(10, 8, 0.7, pan=0.4)
    play_mel(11, JIG_B, 0.95, fid=0.8, mar=0.45, mar_tr=12)
    mosquito(11, 8, [(0, 1, E5), (1, 1, F5), (2, 1, E5), (3, 1, Cs5)], 0.85, swarm=2, label="two mosquitoes")
    tom_fill(11, [12, 13, 14, 15], 0.9)
    snare_roll(11, 12, 16, 0.3, 0.9)
    riser(10, 8, 12, 0, 0.7)
    swell_into(12, 0, 0.55)
    cue(11, "jig ends on C#5; mosquito pair; tom fill + snare roll into the dark section", 8)

    # ------------------------------------------------------------- 20.57 DARK (bars 13-18)
    section(12, "dark", "darker harmony (G minor, Phrygian E-flat, A7 flat-nine); the hook drops a fifth to the "
                        "tenor recorder; bells toll; low tumba drums and cajon; more percussion")
    cannon(12, 0, 0.9); crash(12, 0, 0.45)
    toll(12, 0, "G#3", -1.0, 0.7, pan=-0.45)
    cue(12, "DARK: cannon; bell tolls on G; the hook drops to the tenor recorder in G minor")
    for b in range(12, 18):
        up = 16
        four(b, 1.0, up, extra=(14,) if b in (13, 15) else ())
        claps(b, 0.9, group=0.35)
        tumbao(b, 0.9, up)
        tumba_low(b, 0.75)
        clave(b, b % 2, 0.6)
        shaker16(b, 0.65, up)
        iron(b, 0.5, up, sixteenths=b >= 16)
        strum_chops(b, 0.6, up)
        if b >= 14:
            martillo(b, 0.6, up)
        bass_pat(b, "DARK" if b in (12, 14) else "A", upto=up)
        pad(b, 0, 8, 0.6); pad(b, 8, 16, 0.6)
    tenor_line(12, CALL_G, 1.05)
    play_mel(12, CALL_G, 0.0, which=None, log=False, fid=0.65, fid_tr=12, mar=0.5)
    knock(12, (14, 15), 0.9)
    play_mel(13, RESP_EB, 1.0, fid=0.6)
    tenor_line(13, RESP_EBlo, 0.8)
    mosquito(13, 12, STING, 0.8)
    toll(14, 0, "D4", 0.0, 0.6, pan=0.45)
    play_mel(14, CALL_EB, 1.0, fid=0.7)
    cue(14, "the hook in D Phrygian (E-flat); bell on D", 0)
    knock(14, (14, 15), 0.9)
    play_mel(15, RESP_EB, 1.0, fid=0.7, oct8=0.35)
    rattle(15, 12, 0.85)
    mosquito(15, 12, STING, 0.75, pan=(0.6, -0.6))
    conga_run(15, [13, 14, 15], 0.8, seq=("tumba", "conga", "quinto"))
    descant(14, [(2, 6, A5), (8, 8, D6)], 0.9)
    descant(15, [(0, 6, Bb5), (6, 10, A5)], 0.9)
    descant(16, [(0, 12, D6), (12, 4, F6)], 0.95)
    descant(17, [(0, 8, E6), (8, 8, Cs6)], 1.0)
    cue(14, "a haunting high fiddle descant floats above the hook (A5 -> D6 -> Bb5 -> A5)", 2)
    toll(16, 0, "A#3", 0.0, 0.6, pan=-0.45)
    play_mel(16, CLIMB, 1.0, fid=0.75, oct8=0.3)
    cue(16, "THE FEVER CLIMB: D5-F5-Bb5 and back, bell on B-flat", 0)
    play_mel(17, FALL, 1.0, fid=0.75, oct8=0.3)
    mosquito(17, 10, [(0, 2, A5), (2, 1, Bb5), (3, 1, Cs6), (4, 2, D6)], 0.95, swarm=3, label="the swarm rises")
    snare_roll(17, 8, 16, 0.25, 1.0)
    riser(16, 8, 18, 0, 0.75)
    swell_into(18, 0, 0.6)
    cue(17, "the line falls to C#5 over A7 flat-nine; the mosquito SWARM rises A-Bb-C#-D; snare roll", 10)

    # ------------------------------------------------------------- 30.86 DECEPTION (bars 19-24)
    section(18, "bass_hook", "the bass plays the hook; recorder answers only with the long notes; the groove "
                             "keeps pushing towards A7")
    crash(18, 0, 0.45); hit("tumba", "timp", t_of(18, 0), 0.6, 0.0)
    cue(18, "THE BASS PLAYS THE HOOK (D2-A1-D2-F2-E2-D2-A2) with marimba doubling; recorder echoes the long notes")
    for b in (18, 19):
        up = 12 if b == 19 else 16
        four(b, 1.0)
        claps(b, 0.9, [s for s in (4, 12) if s < up])
        tumbao(b, 0.8, up)
        clave(b, b % 2, 0.7)
        shaker16(b, 0.6)
        iron(b, 0.45, up)
        guiro(b, 0.5, up)
    bass_notes(18, [(0, 3, D2, 1.0, False), (3, 1, A1, 0.85, True), (4, 2, D2, 0.9, True), (6, 2, F2, 0.95, True),
                    (8, 1, E2, 0.8, True), (9, 1, D2, 0.8, True), (10, 4, A2, 0.95, True), (14, 2, A1, 0.8, True)])
    bass_notes(19, [(0, 3, F2, 1.0, True), (3, 1, E2, 0.85, True), (4, 2, D2, 0.9, True), (6, 2, Cs2, 0.95, True),
                    (8, 1, D2, 0.8, True), (9, 1, E2, 0.85, True), (10, 2, A1, 1.0, True)])
    marimba_line(18, CALL, 0.8, tr=-12)
    marimba_line(19, RESP[:6], 0.8, tr=-12)
    play_mel(18, [(10, 4, A5, "long")], 1.0, fid=0.7)
    knock(18, (14, 15), 0.95)
    play_mel(19, [(0, 3, F5, "acc"), (6, 2, Cs5, "acc"), (10, 2, A4, "hang")], 1.0, fid=0.7)
    gap(19, 12, 16, keep=("kick", "shaker", "mosquito", "flute", "fiddle", "fx", "cym", "bells", "harp"))
    mosquito(19, 12, STING_UP, 0.9, label="pickup: the bug expects D minor...")
    accent(t_of(19, 12), "stop", "everything but the kick stops on A7: the cadence is expected", 0.9)
    cue(19, "STOP on A7 (kick keeps going): mosquito climbs A-Bb-C#-D, we expect D minor...", 12)

    section(20, "deception", "DECEPTIVE RESOLUTION: B-flat MAJOR instead of D minor (false hope). The bells stop "
                             "tolling. The kick never stops; bass goes long; harp arpeggios; then minor creeps back")
    cue(20, "DECEPTIVE CADENCE: B-flat MAJOR (false hope). Harp ripples, ocarina + recorder sing the hook in major")
    for b in (20, 21):
        four(b, 0.9)
        shaker8(b, 0.5)
        clave(b, b % 2, 0.5)
        hit("conga", "conga", t_of(b, 6, True), 0.5, 0.2); hit("conga", "quinto", t_of(b, 14, True), 0.45, 0.35)
        harp_arp(b, 0.55, upto=16 if b == 20 else 12)
        bass_pat(b, "LONG", vel=0.85, upto=16 if b == 20 else 12)
        pad(b, 0, 8, 0.75); pad(b, 8, 16, 0.75)
    claps(20, 0.5, (12,))
    play_mel(20, CALL_MAJ, 0.9, oca=0.75, fid=0.55)
    mosquito(20, 13, [(0, 1, F5), (1, 1, G5), (2, 1, F5)], 0.6, label="sweetly, in major")
    play_mel(21, RESP_TURN, 0.95, oca=0.6, fid=0.7)
    cue(21, "minor creeps back: C7 -> A7 flat-nine; the line hangs on C#5", 0)
    cue(21, "BUILD: conga roll, snare roll, riser, mosquito swarm -> the groove returns stronger", 8)
    for b in (21,):
        four(b, 1.0, frm=12)
    snare_roll(21, 8, 16, 0.2, 1.0)
    conga_run(21, [12, 13, 14, 15], 1.0, seq=("quinto", "conga", "quinto", "tumba"))
    shaker16(21, 0.7, frm=8)
    riser(20, 8, 22, 0, 0.9)
    mosquito(21, 10, [(0, 2, E5), (2, 2, F5), (4, 1, A5), (5, 1, Bb5)], 0.85, swarm=3, label="the swarm returns")
    swell_into(22, 0, 0.7)
    bass_notes(21, [(12, 2, A1, 1.0, False), (14, 1, A2, 0.8, True), (15, 1, Cs2, 0.85, True)])

    # ------------------------------------------------------------- 37.71 RETURN (bars 23-24)
    section(22, "return", "the groove returns stronger: cannon, cowbell, all percussion, fiddle + recorder unison")
    cannon(22, 0, 1.0); crash(22, 0, 0.6); toll(22, 0, "D4", 0.0, 0.65, pan=-0.4)
    cue(22, "RETURN: cannon + crash + bell; groove back with cowbell and the full hook")
    for b in (22, 23):
        four(b, 1.05)
        claps(b, 0.95, group=0.4)
        tumbao(b, 0.9)
        martillo(b, 0.65)
        cowbell(b, 0.5)
        clave(b, b % 2, 0.7)
        shaker16(b, 0.65)
        iron(b, 0.5, sixteenths=True)
        strum_chops(b, 0.75)
        marimba_ost(b, 0.45)
        bass_pat(b, "B")
    play_mel(22, CALL, 1.05, fid=0.85, fid2=0.4)
    knock(22, (14, 15), 0.95)
    play_mel(23, RESP, 1.05, fid=0.85, fid2=0.4)
    mosquito(23, 12, STING, 0.85)
    tom_fill(23, [12, 14, 15], 0.8)

    # ------------------------------------------------------------- 41.14 FULL ENERGY (bars 25-30)
    section(24, "full_dance", "full-energy dance: the hook climbs to D6, the mosquito-hook variation, marimba "
                              "ostinato, cowbell, bongos, 16th iron; soprano recorder joins")
    cannon(24, 0, 0.85); crash(24, 0, 0.55)
    cue(24, "FULL DANCE: the hook now climbs to D6 (CALL_HI); cowbell, bongos, marimba ostinato")
    for b in range(24, 30):
        up = 16
        four(b, 1.05, extra=(14,) if b in (25, 27) else ())
        claps(b, 0.95, group=0.45)
        tumbao(b, 0.9)
        martillo(b, 0.7)
        cowbell(b, 0.55)
        clave(b, b % 2, 0.7)
        shaker16(b, 0.65)
        iron(b, 0.5, sixteenths=True)
        strum_chops(b, 0.75)
        marimba_ost(b, 0.5)
        guiro(b, 0.45)
        bass_pat(b, "PEAK" if b in (26, 28) else "B")
        if b % 2 == 0:
            tamb(b, 0.5)
    play_mel(24, CALL_HI, 1.05, fid=0.85, fid2=0.45)
    knock(24, (14, 15), 1.0)
    play_mel(25, RESP_HI, 1.05, fid=0.85, fid2=0.45)
    mosquito(25, 12, STING_LO, 0.75, label="harmonising a third below the A5")
    conga_run(25, [13, 14, 15], 0.85)
    play_mel(26, CALL_MQ, 1.05, fid=0.85, oct8=0.4)
    cue(26, "THE HOOK CATCHES THE MOSQUITO: the long A5 becomes A-A-Bb-A (recorder + soprano + fiddle)", 10)
    accent(t_of(26, 10), "hook_mosquito", "the melody imitates the mosquito: A5-A5-Bb5-A5-F5", 0.9)
    mosquito(26, 10, [(0, 1, F5), (1, 1, F5), (2, 1, G5), (3, 1, F5)], 0.6, label="in thirds under the melody")
    play_mel(27, RESP_G, 1.05, fid=0.85, oct8=0.4)
    rattle(27, 12, 0.9)
    mosquito(27, 12, STING_LO, 0.75)
    play_mel(28, CALL_HI, 1.08, fid=0.9, fid2=0.5, oct8=0.45)
    knock(28, (14, 15), 1.0)
    cue(28, "CALL_HI with the soprano an octave up", 0)
    play_mel(29, RESP_EB, 1.08, fid=0.9, fid2=0.5, oct8=0.45)
    cue(29, "Phrygian E-flat -> A7 flat-nine: the push into the finale; mosquito swarm + snare roll", 0)
    mosquito(29, 10, [(0, 1, A5), (1, 1, Bb5), (2, 1, A5), (3, 1, Bb5), (4, 1, Cs6), (5, 1, D6)], 0.95, swarm=3,
             label="the swarm, into the finale")
    snare_roll(29, 8, 16, 0.3, 1.0)
    tom_fill(29, [12, 13, 14, 15], 0.95)
    riser(28, 8, 30, 0, 0.8)
    swell_into(30, 0, 0.7)

    # ------------------------------------------------------------- 51.43 FINALE (bars 31-35)
    section(30, "finale", "climax: every layer, the hook in two octaves, bells, cannon; resolves to D at 57.643 s "
                          "and turns back into the opening hook")
    cannon(30, 0, 1.0); crash(30, 0, 0.65); toll(30, 0, "D4", 0.0, 0.7, pan=-0.4); toll(30, 0, "A#3", -1.0, 0.5, pan=0.4)
    cue(30, "FINALE: cannon + bells; the hook in two octaves (recorder, soprano, fiddles, marimba)")
    for b in range(30, 34):
        up = 16
        four(b, 1.08)
        claps(b, 1.0, group=0.5)
        tumbao(b, 0.95)
        martillo(b, 0.72)
        cowbell(b, 0.6)
        clave(b, b % 2, 0.72)
        shaker16(b, 0.7)
        iron(b, 0.55, sixteenths=True)
        strum_chops(b, 0.8)
        marimba_ost(b, 0.55)
        guiro(b, 0.45)
        tamb(b, 0.55, (4, 12))
        tumba_low(b, 0.6, (3, 10))
        if b < 33:
            bass_pat(b, "PEAK")
    play_mel(30, CALL, 1.1, fid=0.9, fid2=0.55, oct8=0.55, mar=0.55, mar_tr=12)
    knock(30, (14, 15), 1.0)
    play_mel(31, RESP, 1.1, fid=0.9, fid2=0.55, oct8=0.55, mar=0.55, mar_tr=12)
    mosquito(31, 12, STING, 0.85)
    play_mel(32, CALL_MQ, 1.1, fid=0.9, fid2=0.55, oct8=0.5)
    cue(32, "last call: the mosquito-hook again, cowbell + bells", 0)
    mosquito(32, 10, [(0, 1, F5), (1, 1, F5), (2, 1, G5), (3, 1, F5)], 0.6)
    play_mel(33, END, 1.1, fid=0.9, fid2=0.55, oct8=0.5)
    conga_run(32, [13, 14, 15], 0.9)
    bass_pat(33, "PEAK", upto=10)
    bass_notes(33, [(10, 4, D2, 1.05, True), (14, 2, D2, 0.8, False)])
    cannon(33, 10, 1.0); crash(33, 10, 0.6); toll(33, 10, "D4", 0.0, 0.75, pan=-0.35)
    hit("tumba", "timp", t_of(33, 10), 0.7, 0.0)
    accent(t_of(33, 10), "resolve", "THE ENDING: everything resolves to D at 57.643 s (cannon + bell + crash)", 1.0)
    cue(33, "THE RESOLUTION: Bb -> A7 -> D minor at 57.643 s (cannon, bell, crash, timpani)", 10)
    # bar 35: turnaround that thins out into the opening
    four(34, 0.95, upto=12)
    claps(34, 0.8, (4,))
    shaker8(34, 0.5)
    clave(34, 0, 0.6)
    tumbao(34, 0.6, upto=12, open_steps=(6, 7))
    play_mel(34, CALL[:4], 0.0, which=None, harp=0.7, mar=0.55, log=False)
    knock(34, (8, 9), 0.75)
    bass_notes(34, [(0, 2, D2, 0.85, False), (3, 2, D2, 0.7, False), (6, 2, D2, 0.75, False),
                    (12, 2, A1, 0.85, False), (14, 1, E2, 0.7, True), (15, 1, Cs2, 0.75, True)])
    mosquito(34, 12, STING, 0.85, label="the loop: the sting leads back into the hook at 0.000 s")
    hit("tumba", "tumba", t_of(34, 12), 0.6, -0.1)
    cue(34, "TURNAROUND: drums thin out, harp + marimba echo the call, the mosquito sting leads back to 0.000 s")

    render_lines()
    return T


# ------------------------------------------------------------------ continuous instruments
def _phrases(items, gap_s=0.45):
    items = sorted(items, key=lambda q: q[0])
    out, cur = [], []
    for it in items:
        if cur and it[0] - (cur[-1][0] + cur[-1][1]) > gap_s:
            out.append(cur); cur = []
        cur.append(it)
    if cur:
        out.append(cur)
    return out


def render_lines():
    for i, ph in enumerate(_phrases(FID)):
        t0 = ph[0][0]
        notes = [(t - t0, d, m, v) for (t, d, m, v) in ph]
        tot = notes[-1][0] + notes[-1][1]
        T["fiddle"].add(Y.violin(notes, tot, vel=1.0, seed=100 + i), t0 - 0.01, 1.0, 0.18)
    for i, ph in enumerate(_phrases(FID2)):
        t0 = ph[0][0]
        notes = [(t - t0, d, m, v) for (t, d, m, v) in ph]
        tot = notes[-1][0] + notes[-1][1]
        T["fiddle2"].add(Y.violin(notes, tot, vel=1.0, seed=300 + i, vib=12), t0 - 0.008, 1.0, -0.3)
    for i, ph in enumerate(_phrases(FID3, gap_s=0.2)):
        t0 = ph[0][0]
        notes = [(t - t0, d, m, v) for (t, d, m, v) in ph]
        tot = notes[-1][0] + notes[-1][1]
        T["fiddle2"].add(Y.violin(notes, tot, vel=0.8, seed=500 + i, vib=24, vib_rate=5.2, accent=0.1), t0, 1.0, 0.45)
    # bass: one continuous monophonic line per phrase (so slides connect)
    items = [(t, d, m, v, sl) for (t, d, m, v, sl) in BASSN]
    items.sort(key=lambda q: q[0])
    phs, cur = [], []
    for it in items:
        if cur and it[0] - (cur[-1][0] + cur[-1][1]) > 0.5:
            phs.append(cur); cur = []
        cur.append(it)
    if cur:
        phs.append(cur)
    for ph in phs:
        t0 = ph[0][0]
        notes = [(t - t0, d, m, v, sl) for (t, d, m, v, sl) in ph]
        tot = notes[-1][0] + notes[-1][1]
        y = Y.slide_bass(notes, tot, vel=1.0)
        T["bass"].add(y, t0, 1.0, 0.0)
    # pads: bowed psaltery chords (soft, haunting), one note per voice per span
    for (t0, dur, m, v, j) in PADS:
        x = I.psaltery(m, dur * 0.98, v * 0.55, art="bow", release=0.12)
        k = min(len(x), int(0.06 * SR)); x[:k] *= np.linspace(0, 1, k)
        T["pad"].add(x, t0, 1.0, (-0.5, 0.0, 0.5)[j % 3])
