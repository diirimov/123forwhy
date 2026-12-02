"""
FORGOTTEN GODS -- score and arrangement.

132 BPM, 4/4, 35 bars (final hit at 63.41 s, ring-out to ~64.8 s). Tonic A throughout; the three
religions are three MODES of one hook, so the song never stops being the same song:

  Cybele        A "Dorian #4"   A B C D# E F# G   (the snake-charmer augmented 2nd C->D#, the raised 4th)
  Mithras       A Phrygian      A Bb C D E F G    (the same hook pushed underground: every bright step flattened)
  Manichaeism   LIGHT = A Lydian A B C# D# E F# G#  vs  DARK = A Phrygian, alternating bar by bar
  Climax        back to Dorian #4, with light (bells, soprano) above and darkness (reese) below

THE HOOK ("the Serpent") -- 16th grid, 4 bars:

  X   E5' A5- G5 A5- E5-            'ta-TAA-ta-TAA-TAA' (E5' = grace from D#5): the call, every bar
  Y   C6- B5 A5 B5---               hangs on B (question)
  Y2  C6- B5 A5 G5 F#5 E5 D#5       the serpent's tail: chromatic slide that resolves into the next bar's E
  Y4  C6 D#6 E6- D#6 C6 A5-         climbs the augmented 2nd C-D#-E and falls home to A

  bar 1 = X+Y, bar 2 = X+Y2, bar 3 = X+Y, bar 4 = X+Y4
"""
import numpy as np
from collections import defaultdict
import dsp as D
from dsp import SR
import instruments as I
import extra_inst as W
import gods_inst as G
import samples as S

BPM = 132.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
NBARS = 35
SWING = 0.535                       # percussion 16ths only (the darbuka lilt)
FINAL_T = 34 * BAR + 14 * S16       # the last hit
END = FINAL_T + 1.55                # file length (ring-out)
N = int(round((END + 1.5) * SR))
NOUT = int(round(END * SR))

# ------------------------------------------------------------------ pitches (A Dorian #4 is the home mode)
A3, B3, C4, D4, E4, F4, G4 = 57, 59, 60, 62, 64, 65, 67
A4, B4, C5, Ds5, E5, Fs5, G5, A5, B5, C6, Ds6, E6 = 69, 71, 72, 75, 76, 78, 79, 81, 83, 84, 87, 88
A1, Bb1, C2, D2, E1, F1, G1 = 33, 34, 36, 38, 28, 29, 31

MODES = {
    "cyb":   {},                                     # A Dorian #4
    "dark":  {11: 10, 3: 2, 6: 5},                   # A Phrygian: B->Bb, D#->D, F#->F
    "light": {0: 1, 7: 8},                           # A Lydian: C->C#, G->G#
}
SCALES = {"cyb": [0, 2, 3, 6, 7, 9, 10], "dark": [0, 1, 3, 5, 7, 8, 10], "light": [0, 2, 4, 6, 7, 9, 11]}


def modal(m, mode):
    pc = (m - 9) % 12          # relative to A
    mp = MODES[mode]
    # map using absolute pitch classes (C=0)
    apc = m % 12
    return m + (mp[apc] - apc) if apc in mp else m


def neighbour(m, mode, up=True):
    sc = SCALES[mode]
    rel = (m - 9) % 12
    if up:
        for s in sc + [12 + sc[0]]:
            if s > rel:
                return s - rel
        return 2
    for s in reversed([-12 + sc[-1]] + sc):
        if s < rel:
            return s - rel
    return -1


# ------------------------------------------------------------------ the hook (step, len, midi, ornament)
X = [(0, 1, E5, "grace"), (1, 2, A5, "acc"), (3, 1, G5, ""), (4, 2, A5, ""), (6, 2, E5, "")]
Y = [(8, 2, C6, "acc"), (10, 1, B5, ""), (11, 1, A5, ""), (12, 4, B5, "hang")]
Y2 = [(8, 2, C6, "acc"), (10, 1, B5, ""), (11, 1, A5, ""), (12, 1, G5, ""), (13, 1, Fs5, ""), (14, 1, E5, ""),
      (15, 1, Ds5, "")]
Y4 = [(8, 1, C6, ""), (9, 1, Ds6, ""), (10, 2, E6, "acc"), (12, 1, Ds6, ""), (13, 1, C6, ""), (14, 2, A5, "end")]
Y4F = [(8, 1, C6, ""), (9, 1, Ds6, ""), (10, 2, E6, "acc"), (12, 1, Ds6, ""), (13, 1, C6, ""), (14, 6, A5, "final")]
HOOK = [X + Y, X + Y2, X + Y, X + Y4]
# the hook squeezed into 16ths (tension builds): E pedal under a climbing line
STUT = [(0, 1, E5, ""), (1, 1, A5, ""), (2, 1, E5, ""), (3, 1, B5, ""), (4, 1, E5, ""), (5, 1, C6, ""),
        (6, 1, E5, ""), (7, 1, Ds6, ""), (8, 1, E5, ""), (9, 1, E6, ""), (10, 1, Ds6, ""), (11, 1, E6, ""),
        (12, 4, E6, "trill")]
# Mithras secret line (aulos, low, slow): (step, len, midi) over bars 16-19, Phrygian
SECRET = [
    [(0, 6, A4), (6, 2, 70), (8, 8, A4)],
    [(0, 4, C5), (4, 4, 70), (8, 4, A4), (12, 4, G4)],
    [(0, 6, F4), (6, 2, G4), (8, 6, A4), (14, 2, 70)],
    [(0, 3, C5), (3, 3, 74), (6, 2, C5), (8, 8, A4)],
]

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


NAMES = ["lead", "lead8", "lead_lo", "aulos", "dantranh", "harp", "chime", "bells", "pad", "didg",
         "bass", "sub", "reese", "kick", "clap", "frame", "darb", "fcym", "tamb", "shaker", "metal", "stone",
         "toms", "gong", "cym", "fx", "impact"]
T = {}
SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS, FILTERS = [], [], [], [], [], [], []
EVENTS = defaultdict(list)
AUL = []           # aulos phrases: (t0, notes_rel, total, drone, vel, gain_track)


def reset():
    T.clear()
    for L in (SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS, FILTERS, AUL):
        L.clear()
    EVENTS.clear()
    D.reseed(204)                 # 204 BC: the Black Stone of Cybele is carried from Pessinus to Rome
    for k in NAMES:
        T[k] = Track(k)


def section(bar, name, desc):
    SECTIONS.append(dict(bar=bar, name=name, desc=desc))


def accent(t, kind, desc, strength=1.0):
    ACCENTS.append(dict(time=round(float(t), 4), type=kind, description=desc, strength=strength))


def cue(bar, text, step=0):
    CUES.append(dict(time=round(t_of(bar, step), 4), bar=bar + 1, text=text))


def gap(bar, s0, s1, keep=()):
    GAPS.append((t_of(bar, s0), t_of(bar, s1), tuple(keep)))
    accent(t_of(bar, s0), "stop", "the band drops out: suspense", 0.8)


# ------------------------------------------------------------------ kits
KIT = {}


def kits():
    if KIT:
        return KIT
    P = "Membranophones/Struck Membranophones/"
    Q = "Idiophones/Struck Idiophones/"
    K = S.kit
    KIT["clap"] = K(Q + "Claps/Clap_rr*.wav")
    KIT["tamb_hit"] = K(Q + "Tambourine 1/Tamb1_Hit_*.wav") + K(Q + "Tambourine 2/Tamb2_Hit_*.wav")
    KIT["tamb_shake"] = K(Q + "Tambourine 1/Tamb1_Shake_*.wav")
    KIT["shaker"] = K(Q + "Shaker, Small/Mid_Shaker*Faster_*.wav") + K(Q + "Shaker, Small/Mid_ShakerDouble_*.wav")
    KIT["doum"] = K(P + "Darbuka/Darbuka_1_hit_vl2_*.wav")
    KIT["doum_s"] = K(P + "Darbuka/Darbuka_1_hit_vl1_*.wav")
    KIT["tek"] = K(P + "Darbuka/Darbuka_2_hit_vl2_*.wav") + K(P + "Darbuka/Darbuka_3_hit_vl2_*.wav")
    KIT["tek_s"] = K(P + "Darbuka/Darbuka_2_hit_vl1_*.wav") + K(P + "Darbuka/Darbuka_3_hit_vl1_*.wav")
    KIT["ka"] = K(P + "Darbuka/Darbuka_4_hit_vl2_*.wav") + K(P + "Darbuka/Darbuka_5_hit_vl2_*.wav")
    KIT["ka_s"] = K(P + "Darbuka/Darbuka_4_hit_vl1_*.wav") + K(P + "Darbuka/Darbuka_5_hit_vl1_*.wav")
    KIT["frameL"] = K(P + "Frame Drum/HDrumL_Hit_v3_*.wav")
    KIT["frameL_m"] = K(P + "Frame Drum/HDrumL_HitMuted_v3_*.wav")
    KIT["frameS"] = K(P + "Frame Drum/HDrumS_HitMuted_v3_*.wav")
    KIT["frameS_open"] = K(P + "Frame Drum/HDrumS_Hit_v3_*.wav")
    KIT["frame_slap"] = K(P + "Frame Drum/HDrumS_Hand_*.wav") + K(P + "Frame Drum/HDrumL_Hand_*.wav")
    KIT["bd"] = K(P + "Bass Drum 1/BDrumNew_hit_v7*.wav") + K(P + "Bass Drum 2/bassdrum_hit_f*.wav")
    KIT["timp"] = K(P + "Timpani 1/Hit/Timpani1_Hit_v4*.wav") + K(P + "Timpani 1/Hit/Timpani2_Hit_v4*.wav")
    KIT["tomH"] = K(P + "Tom 1/Mallet/TomH_HitM_v4_*.wav")
    KIT["tomL"] = K(P + "Tom 2/Mallet/TomL_HitM_v4_*.wav")
    KIT["bongoH"] = K(P + "Bongos/BongoH_Hit1_v3_*.wav")
    KIT["bongoL"] = K(P + "Bongos/BongoL_Hit1_v3_*.wav")
    KIT["gong"] = K(Q + "Gong 1/gong_f.wav") + K(Q + "Gong 1/gong_fff.wav")
    KIT["gong_soft"] = K(Q + "Gong 1/gong_mf.wav")
    KIT["anvil"] = K(Q + "Anvil/Anvil_Hit2_*.wav") + K(Q + "Anvil/Anvil_Hit3_*.wav")
    KIT["brake"] = K(Q + "Brake Drum/BrakeDrum1_Hammer_v2_*.wav") + K(Q + "Brake Drum/BrakeDrum2_Hammer3_v2_*.wav")
    KIT["brake_soft"] = K(Q + "Brake Drum/BrakeDrum1_YarnM_v2_*.wav")
    KIT["agogoH"] = K(Q + "Agogo Bells/Agogo_High_v2_*.wav") + K(Q + "Agogo Bells/Agogo_High_v3_*.wav")
    KIT["agogoL"] = K(Q + "Agogo Bells/Agogo_Low_v2_*.wav")
    KIT["fcym"] = K(Q + "Finger Cymbals/Fing_Cymb.wav")
    KIT["tri"] = K(Q + "Triangles/Triangle1_Hit_v2_*.wav")
    KIT["belltree"] = K(Q + "Bell Tree/Stroke/BellTree_Stroke_*.wav")
    KIT["handbell"] = K(Q + "Hand Bells, Nepalese/HB_*.wav")
    KIT["sleigh"] = K(Q + "Sleigh Bells/Sleighbells_Hit_*.wav")
    KIT["crash"] = K(Q + "Suspended Cymbal 1/susCymb1_hit_fff1.wav") + K(Q + "Suspended Cymbal 1/susCymb1_hit_f1.wav")
    KIT["crash_soft"] = K(Q + "Suspended Cymbal 1/susCymb1_hit_mp1.wav")
    KIT["swell"] = K(Q + "Suspended Cymbal 1/susCymb1_cresc_2s.wav")
    KIT["slitH"] = K(Q + "Slit Drum/LogDrumHi_MedM_v3_*.wav")
    KIT["slitL"] = K(Q + "Slit Drum/LogDrumLo_MedM_v3_*.wav")
    KIT["vslap"] = K(Q + "Vibraslap/Legacy/vibraslap_rr*.wav")
    KIT["wood"] = K(Q + "Woodblock/wood_click_f_*.wav")
    KIT["didg"] = K("Aerophones/Lip Aerophones/Didgeridoo/Didgeridoo1_Sus2_Main.wav", mono=True) + \
        K("Aerophones/Lip Aerophones/Didgeridoo/Didgeridoo1_Sus8_Main.wav", mono=True)
    for k, v in KIT.items():
        if not v:
            raise RuntimeError(f"empty kit {k}")
        KIT[k] = [x / (np.abs(x).max() + 1e-9) for x in v]
    return KIT


def hit(trk, kitname, t, vel=1.0, pan=0.0, dur=None, pitch=0.0, idx=None):
    Kt = kits()[kitname]
    x = Kt[D.rng().integers(len(Kt)) if idx is None else idx % len(Kt)]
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
def play_mel(bar, notes, mode="cyb", vel=1.0, tr=0, trk="lead", which="alto", oca=0.55, legato=0.9,
             dt=0.0, dt_vel=0.0, dt_tr=-12, sop=0.0, aul=0.0, aul_tr=-12, chimes=0.0, log=True, upto=None,
             frm=None, pan=0.0, breath=0.5):
    """one bar of melody. dt: dan tranh doubling, sop: soprano recorder 8va, aul: aulos doubling,
    chimes: hand chimes on the accented notes."""
    aul_notes = []
    for (s, l, m0, opt) in notes:
        if upto is not None and s >= upto:
            continue
        if frm is not None and s < frm:
            continue
        m = modal(m0, mode) + tr
        t = t_of(bar, s) + hum_t(0.002)
        d = l * S16 * legato
        v = vel * (1.0 if s % 4 == 0 else 0.95 if s % 2 == 0 else 0.9)
        kw = dict(scoop=0.0, vib=0.0, trill=None, grace=None, mordent=False, fall=0.0)
        if opt == "grace":
            kw["grace"] = neighbour(m, mode, up=False); v *= 0.95
        elif opt == "acc":
            kw["scoop"] = -45; v *= 1.08
        elif opt == "hang":
            kw["vib"] = 32; kw["scoop"] = -25; d = l * S16 * 0.97
        elif opt == "end":
            kw["vib"] = 26; d = l * S16 * 1.0
        elif opt == "final":
            kw["vib"] = 30; kw["scoop"] = -40; d = l * S16
        elif opt == "trill":
            kw["trill"] = (neighbour(m, mode, up=True), 14.0, 0.06); d = l * S16 * 0.98
        elif opt == "mord":
            kw["mordent"] = True
        x = G.lead(m, d, v, which=which, oca=oca, breath=breath, **kw)
        T[trk].add(x, t, 1.0, pan)
        if log:
            MELODY.append(dict(time=round(float(t_of(bar, s)), 4), dur=round(l * S16, 4), midi=int(m),
                               mode=mode, ornament=opt or None))
        if sop and m + 12 <= 100:
            y = G.lead(m + 12, d, v * 0.85, which="sop", oca=0.0, breath=0.2, vib=kw["vib"], trill=kw["trill"])
            T["lead8"].add(y, t + 0.004, sop, 0.0)
        if dt:
            mm = m + dt_tr
            art = "vib" if l >= 4 else "ff"
            T["dantranh"].add(G.dantranh(mm, max(l * S16 * 1.1, 0.25), v * dt, art=art,
                                         bend=(1 if opt == "hang" else 0)), t - 0.004, 1.0, -0.25)
        if chimes and opt in ("acc", "hang", "end", "final"):
            T["chime"].add(G.chime(m + 12 if m < 84 else m, 2.0, chimes), t, 1.0, 0.3)
        if aul:
            aul_notes.append((t_of(bar, s) - t_of(bar), l * S16 * (0.65 if opt == "grace" else 0.95), m + aul_tr,
                              1.0 if opt in ("acc", "end", "final") else 0.85))
    if aul and aul_notes:
        AUL.append((t_of(bar), aul_notes, BAR + 0.3, None, aul))


def hook_bar(bar, k, **kw):
    play_mel(bar, HOOK[k % 4], **kw)


# ------------------------------------------------------------------ bass
def bpat(kind):
    out = []
    if kind == "cyb":       # bouncing offbeat octaves
        for q in range(4):
            b = 4 * q
            out += [(b + 2, 1, 0, 0.95), (b + 3, 1, 12, 0.72)]
    elif kind == "cyb_turn":   # last beat turns: b7 - octave - 5th
        for q in range(3):
            b = 4 * q
            out += [(b + 2, 1, 0, 0.95), (b + 3, 1, 12, 0.72)]
        out += [(13, 1, 10, 0.75), (14, 1, 12, 0.95), (15, 1, 7, 0.75)]
    elif kind == "roll":    # Mithras: rolling 16ths between the kicks (K-B-B-B)
        for q in range(4):
            b = 4 * q
            out += [(b + 1, 1, 0, 0.62), (b + 2, 1, 12 if q % 2 else 0, 0.9), (b + 3, 1, 0, 0.74)]
    elif kind == "light":   # bright, airy bounce with the fifth
        out = [(2, 2, 0, 0.9), (6, 1, 7, 0.75), (7, 1, 12, 0.7), (10, 2, 0, 0.9), (14, 1, 7, 0.75), (15, 1, 12, 0.7)]
    elif kind == "peak":    # climax: roll + octave answers
        for q in range(4):
            b = 4 * q
            out += [(b + 1, 1, 0, 0.6), (b + 2, 1, 12, 0.95), (b + 3, 1, 0, 0.78)]
    return out


def play_bass(bar, kind, roots, vel=1.0, bright=1.0, upto=16, frm=0, sub=0.0):
    """roots: one midi root for the whole bar, or (root_first_half, root_second_half)"""
    if np.isscalar(roots):
        roots = (roots, roots)
    for s, l, iv, v in bpat(kind):
        if s >= upto or s < frm:
            continue
        root = roots[0 if s < 8 else 1]
        x = G.bass(root + iv, l * S16 * 0.88, vel * v, bright=bright)
        T["bass"].add(x, t_of(bar, s) + hum_t(0.001), 1.0, 0.0)
    if sub:
        for h in (0, 1):
            if h * 8 >= upto:
                continue
            r = roots[h]
            T["sub"].add(G.bass(r, 8 * S16 * 0.95, sub, bright=0.0, sub=1.0), t_of(bar, 8 * h), 1.0, 0.0)
    EVENTS["bass_bar"].append(round(t_of(bar), 4))


def play_reese(bar, roots, vel=1.0, steps=((2, 2), (6, 2), (10, 2), (14, 2)), cutoff=420, upto=16):
    if np.isscalar(roots):
        roots = (roots, roots)
    for s, l in steps:
        if s >= upto:
            continue
        r = roots[0 if s < 8 else 1]
        T["reese"].add(G.reese(r, l * S16 * 0.92, vel, cutoff=cutoff, seed=bar * 16 + s), t_of(bar, s), 1.0, 0.0)


# ------------------------------------------------------------------ drums & percussion
_K = {}


def kick_at(bar, steps, vel=1.0):
    if "k" not in _K:
        _K["k"] = G.kick(1.0)
    for s in steps:
        t = t_of(bar, s)
        T["kick"].add(_K["k"] * vel, t, 1.0, 0.0)
        KICKS.append((t, vel)); EVENTS["kick"].append(round(t, 4))


def four(bar, vel=1.0, upto=16, frm=0):
    kick_at(bar, [s for s in (0, 4, 8, 12) if frm <= s < upto], vel)


def clap_at(bar, steps=(4, 12), vel=1.0, tek=0.8):
    for s in steps:
        hit("clap", "clap", t_of(bar, s), vel, D.rng().uniform(-0.15, 0.15))
        if tek:
            hit("frame", "frameS", t_of(bar, s), tek, 0.15)
        EVENTS["clap"].append(round(t_of(bar, s), 4))


MAQSUM = [(0, "doum", 1.0), (2, "tek", 0.8), (3, "ka_s", 0.35), (6, "tek", 0.85), (7, "ka_s", 0.35),
          (8, "doum", 0.9), (10, "ka_s", 0.4), (11, "ka_s", 0.35), (12, "tek", 0.9), (14, "ka", 0.55), (15, "tek_s", 0.5)]
MAQSUM_B = [(0, "doum", 1.0), (1, "tek_s", 0.35), (2, "tek", 0.8), (4, "ka", 0.5), (6, "tek", 0.85), (7, "ka_s", 0.4),
            (8, "doum", 0.95), (9, "doum_s", 0.6), (11, "tek", 0.75), (12, "tek", 0.9), (13, "ka_s", 0.45),
            (14, "tek", 0.7), (15, "ka", 0.6)]


def darbuka(bar, vel=1.0, pat=None, upto=16, frm=0):
    for s, k, v in (pat or MAQSUM):
        if frm <= s < upto:
            hit("darb", k, t_of(bar, s, True), vel * v, 0.32 if k.startswith("tek") else -0.12 if k.startswith("doum") else 0.45)
    EVENTS["darbuka_bar"].append(round(t_of(bar), 4))


def darb_roll(bar, s0, s1, v0=0.3, v1=1.0, rate=1.0):
    st = s0
    i = 0
    while st < s1 - 1e-6:
        fr = (st - s0) / max(1e-6, s1 - s0)
        k = ["tek", "ka", "tek_s", "ka_s"][i % 4] if fr < 0.6 else ["tek", "ka"][i % 2]
        hit("darb", k, t_of(bar, st), v0 + (v1 - v0) * fr ** 1.4, 0.35 if i % 2 else -0.2)
        st += rate if fr < 0.5 else rate / 2
        i += 1
    accent(t_of(bar, s0), "fill", "darbuka roll", 0.6)


def frame_ritual(bar, vel=1.0, steps=(0, 3, 6, 10), upto=16, open_=False):
    """deep frame drum (tympanon) on a 3+3+4 pattern -- Cybele's drum"""
    for s in steps:
        if s < upto:
            hit("frame", "frameL" if (open_ or s == 0) else "frameL_m", t_of(bar, s), vel * (1.0 if s == 0 else 0.85), -0.25,
                dur=1.2)
            EVENTS["frame_drum"].append(round(t_of(bar, s), 4))


def fcym(bar, vel=1.0, steps=(2, 6, 10, 14), upto=16):
    """finger cymbals (krotala): short, damped by the dancer's fingers, a pair slightly out of tune"""
    for i, s in enumerate(steps):
        if s < upto:
            x = kits()["fcym"][0]
            n = int(0.2 * SR)
            y = x[:n] * np.exp(-np.arange(n) / (0.055 * SR))[:, None]
            if i % 2:
                y = np.stack([D.resample_play(y[:, c], 2 ** (0.45 / 12)) for c in range(2)], 1)
            T["fcym"].add(y, t_of(bar, s, True) + hum_t(0.002), vel * (1.0 if s % 4 == 2 else 0.75), 0.5 if i % 2 else 0.3)


def tamb(bar, vel=1.0, steps=(2, 6, 10, 14), upto=16):
    for s in steps:
        if s < upto:
            hit("tamb", "tamb_hit", t_of(bar, s, True), vel, 0.55, dur=0.3)


def shaker16(bar, vel=1.0, upto=16, frm=0):
    for s in range(frm, min(16, upto)):
        v = vel * (0.95 if s % 2 == 1 else 0.6) * (1.15 if s % 4 == 2 else 1.0)
        hit("shaker", "shaker", t_of(bar, s, True), v, -0.55)


AGOGO = [(0, "agogoL", 0.9), (3, "agogoH", 0.8), (6, "agogoH", 0.85), (8, "agogoL", 0.7), (10, "agogoH", 0.8),
         (12, "agogoH", 0.7), (14, "agogoL", 0.75)]


def agogo(bar, vel=1.0, upto=16):
    for s, k, v in AGOGO:
        if s < upto:
            hit("metal", k, t_of(bar, s, True), vel * v, 0.4)


def forge(bar, vel=1.0, steps=(2, 6, 10, 14), upto=16):
    """Mithras: hammer on metal on the offbeats -- the smith-god's forge in the cave"""
    for s in steps:
        if s < upto:
            hit("metal", "brake" if s % 8 == 6 else "brake_soft", t_of(bar, s, True), vel * (1.0 if s % 8 == 6 else 0.7),
                0.35 if s % 8 == 6 else -0.35, dur=0.5)
            EVENTS["metal"].append(round(t_of(bar, s), 4))


def stones(bar, steps=(4, 12), vel=1.0, f0=170.0):
    for i, s in enumerate(steps):
        T["stone"].add(G.stone(vel, f0 * (1.0 if i % 2 == 0 else 1.12), seed=bar * 16 + s), t_of(bar, s), 1.0,
                       -0.2 if i % 2 else 0.2)
        EVENTS["stone"].append(round(t_of(bar, s), 4))


def ticks(bar, vel=1.0, upto=16):
    for s in (1, 3, 5, 7, 9, 11, 13, 15):
        if s < upto:
            hit("stone", "wood", t_of(bar, s, True), vel * (0.55 if s % 4 == 3 else 0.35), 0.6, pitch=-9, dur=0.06)


def toms(bar, seq, vel=1.0):
    """seq: [(step, 'tomH'|'tomL'|'bongoH'|'slitL'...)]"""
    for i, (s, k) in enumerate(seq):
        hit("toms", k, t_of(bar, s), vel * (0.8 + 0.2 * i / max(1, len(seq) - 1)), 0.3 if "H" in k else -0.3)
    accent(t_of(bar, seq[0][0]), "fill", "tom fill", 0.6)


def gong(bar, s=0, vel=1.0, soft=False):
    hit("gong", "gong_soft" if soft else "gong", t_of(bar, s), vel, -0.1, dur=5.0)
    EVENTS["gong"].append(round(t_of(bar, s), 4))


def crash(bar, s=0, vel=1.0, soft=False):
    hit("cym", "crash_soft" if soft else "crash", t_of(bar, s), vel, 0.25, dur=3.0)
    EVENTS["crash"].append(round(t_of(bar, s), 4))


def swell_into(bar, s=0, vel=1.0):
    x = kits()["swell"][0]
    a = np.abs(x).max(axis=1) if x.ndim == 2 else np.abs(x)
    pk = int(np.argmax(a))
    T["cym"].add(x[:pk + int(0.02 * SR)], t_of(bar, s) - pk / SR, vel, -0.2)


def rev_gong(bar, s=0, vel=1.0, length=1.6):
    x = G.reverse(kits()["gong"][0], length)
    T["gong"].add(x, t_of(bar, s) - len(x) / SR, vel, 0.0)
    EVENTS["reverse_gong"].append(round(t_of(bar, s) - len(x) / SR, 4))


def impact(bar, s=0, vel=1.0, root=A1, gong_=True, bell=None, crash_=True):
    """the 'temple door' hit: big drum + sub boom + gong + downlifter"""
    t = t_of(bar, s)
    hit("impact", "bd", t, vel, 0.0, dur=2.5)
    hit("impact", "frameL", t, vel * 0.8, 0.0, dur=2.0)
    T["sub"].add(G.sub808(root, 1.1, vel * 0.9, dive=10), t, 1.0, 0.0)
    T["fx"].add(G.downlifter(1.6, vel * 0.5), t, 1.0, 0.0)
    if gong_:
        gong(bar, s, 0.85 * vel)
    if crash_:
        crash(bar, s, 0.8 * vel)
    if bell:
        T["bells"].add(W.sick_bell(bell[0], bell[1], vel * 0.9, crack=0.25, length=4.0, flat_cents=-14), t, 1.0, -0.3)
        EVENTS["bell"].append(round(t, 4))
    EVENTS["impact"].append(round(t, 4))
    accent(t, "impact", "big hit: drum + sub + gong", 1.0)


def riser(bar0, s0, bar1, s1, vel=1.0, glass=True):
    t0, t1 = t_of(bar0, s0), t_of(bar1, s1)
    dur = t1 - t0
    if glass:
        T["fx"].add(W.riser(dur, vel, glass_from=76, glass_up=12), t0, 1.0, 0.0)
    else:
        T["fx"].add(G.noise_riser(dur, vel), t0, 1.0, 0.0)
    EVENTS["riser"].append(round(t0, 4))


def filt(t0, t1, kind, f0, f1, tracks="music"):
    """filter sweep automation on the music bus (applied in render)"""
    FILTERS.append(dict(t0=t0, t1=t1, kind=kind, f0=f0, f1=f1, tracks=tracks))


# ------------------------------------------------------------------ harmony instruments
def harp_arp(bar, chord, vel=1.0, steps=range(16), pattern=(0, 1, 2, 3, 2, 1), upto=16, frm=0, oct_=0):
    for i, s in enumerate(steps):
        if s >= upto or s < frm:
            continue
        m = chord[pattern[i % len(pattern)]] + oct_
        v = vel * (1.0 if s % 4 == 0 else 0.75)
        T["harp"].add(G.harp(m, S16 * 3, v), t_of(bar, s) + hum_t(0.002), 1.0, 0.35 if i % 2 else -0.1)


def harp_gliss(bar, s, notes, vel=1.0, span=0.22, pan=0.0):
    for i, m in enumerate(notes):
        T["harp"].add(G.harp(m, 1.5, vel * (0.7 + 0.3 * i / len(notes))), t_of(bar, s) - span + span * i / len(notes),
                      1.0, pan)
    EVENTS["harp_gliss"].append(round(t_of(bar, s), 4))


def dt_ostinato(bar, notes, vel=1.0, steps=(0, 3, 6, 8, 11, 14), upto=16, art="f"):
    """dan tranh hypnotic plucked ostinato (3+3+2 cross-rhythm)"""
    for i, s in enumerate(steps):
        if s >= upto:
            continue
        m = notes[i % len(notes)]
        T["dantranh"].add(G.dantranh(m, S16 * 2.5, vel * (1.0 if i % 3 == 0 else 0.8), art=art), t_of(bar, s, True),
                          1.0, 0.4)
    EVENTS["zither_bar"].append(round(t_of(bar), 4))


def pad(bar, nbars, midis, vel=1.0, cutoff=800, attack=0.6):
    T["pad"].add(G.dark_pad(midis, nbars * BAR, vel, cutoff=cutoff, attack=attack, seed=bar), t_of(bar), 1.0, 0.0)


def didg(bar, nbars, vel=1.0, shift=-4.0):
    x = kits()["didg"][bar % 2]
    n = int(nbars * BAR * SR)
    r = 2 ** (shift / 12)
    y = D.resample_play(x, r)
    if len(y) < n:
        y = np.concatenate([y, y[::-1]])
    y = D.fade(y[:n], 0.4, 0.6)
    T["didg"].add(y, t_of(bar), vel, 0.0)


def aulos_phrase(bar, notes, vel=1.0, drone=None, tr=0):
    """notes: [(step, len, midi)] within (possibly) several bars from `bar`"""
    rel = [(s * S16, l * S16 * 0.97, m + tr, 1.0) for (s, l, m) in notes]
    tot = max(s * S16 + l * S16 for (s, l, m) in notes) + 0.3
    AUL.append((t_of(bar), rel, tot, drone, vel))


def render_aulos():
    for i, item in enumerate(AUL):
        t0, notes, tot, dr, vel = item
        y = G.aulos(notes, tot, vel, seed=i, drone=dr, drone_gain=0.45)
        T["aulos"].add(y, t0, 1.0, -0.15)


# ================================================================== the arrangement
def arrange():
    reset()
    kits()

    # ------------------------------------------------------------ INTRO (bars 1-2): the hook, instantly
    section(0, "invocation", "the hook enters at 0.000 s over ritual frame drums: no intro")
    impact(0, 0, 0.9, A1, gong_=True, crash_=False)
    hit("fcym", "fcym", 0.0, 1.0, 0.3, dur=2.0)
    cue(0, "HOOK at 0.000 s: E5 grace -> A5, frame drum + gong + sub boom: the temple door opens")
    for b in (0, 1):
        hook_bar(b, b, vel=1.0, dt=0.55)
        frame_ritual(b, 0.95, steps=(0, 3, 6, 10, 13) if b == 1 else (0, 3, 6, 10))
        kick_at(b, (0, 8) if b == 0 else (0, 8, 12, 14), 0.85)
        clap_at(b, (4, 12), 0.55, tek=0.9)
        darbuka(b, 0.7, upto=8 if b == 1 else 16)
        fcym(b, 0.75)
    pad(0, 2, [A1 + 12, A1 + 19], 0.5, cutoff=500)
    cue(0, "the call 'ta-TAA-ta-TAA-TAA' and the question hanging on B", 8)
    cue(1, "second call; the serpent's tail slides G-F#-E-D# into the drop", 8)
    darb_roll(1, 8, 16, 0.35, 1.0)
    riser(1, 4, 2, 0, 0.55, glass=False)
    swell_into(2, 0, 0.6)
    filt(t_of(0), t_of(2), "hp", 160, 30, "bass_and_pad")

    # ------------------------------------------------------------ CYBELE (bars 3-12)
    section(2, "cybele", "Cybele: wild ceremonial percussion, finger cymbals, frame drums, aulos -- the ecstatic dance")
    impact(2, 0, 1.0, A1, gong_=True)
    cue(2, "DROP / CYBELE: kick, bouncing bass, claps + frame drum, darbuka maqsum, finger cymbals")
    for b in range(2, 12):
        k = b - 2
        last = (b == 11)
        upto = 12 if last else 16
        four(b, upto=upto)
        if b in (7,):
            four(b, upto=12)
    for b in range(2, 6):
        hook_bar(b, b - 2, dt=0.55)
        play_bass(b, "cyb_turn" if b % 2 else "cyb", A1)
        clap_at(b, (4, 12), 0.9)
        darbuka(b, 0.85, pat=MAQSUM if b % 2 == 0 else MAQSUM_B)
        fcym(b, 0.85)
        shaker16(b, 0.55)
    pad(2, 4, [A1 + 12, A1 + 19], 0.45, cutoff=650)
    # surprises
    for s, k in ((12, "tek"), (13, "ka"), (14, "tek"), (15, "doum")):
        hit("darb", k, t_of(3, s), 0.9, 0.3)
    cue(3, "darbuka break tek-ka-tek-DOUM answers the serpent's tail", 12)
    agogo(4, 0.75); agogo(5, 0.8)
    hit("bells", "handbell", t_of(4), 0.6, -0.4, dur=3.0)
    cue(4, "agogo bells join on a 3+3+2 cross-rhythm; Nepalese hand bell")
    T["chime"].add(G.chime(E6, 2.5, 0.55), t_of(5, 10), 1.0, 0.35)
    toms(5, [(13, "bongoH"), (14, "tomH"), (15, "tomL")], 0.85)
    swell_into(6, 0, 0.5)
    cue(5, "the hook climbs C-D#-E6 (chime) and falls home to A; tom fill", 8)

    # bars 7-10: the hook returns with the AULOS (Cybele's own instrument) an octave below
    crash(6, 0, 0.7)
    T["fx"].add(G.downlifter(1.2, 0.3), t_of(6), 1.0, 0.0)
    cue(6, "the AULOS (double pipe of Cybele's priests) doubles the hook an octave below; tambourines")
    for b in range(6, 10):
        hook_bar(b, b - 6, dt=0.5, aul=0.75, sop=(0.45 if b >= 8 else 0.0), chimes=(0.35 if b >= 8 else 0.0))
        play_bass(b, "cyb_turn" if b % 2 else "cyb", A1, upto=12 if b == 7 else 16)
        clap_at(b, (4, 12) if b != 7 else (4,), 0.95)
        darbuka(b, 0.85, pat=MAQSUM_B if b % 2 else MAQSUM, upto=12 if b == 7 else 16)
        frame_ritual(b, 0.6, steps=(3, 6, 10) if b % 2 == 0 else (3, 6, 10, 13), upto=12 if b == 7 else 16)
        fcym(b, 0.8, upto=12 if b == 7 else 16)
        tamb(b, 0.7, upto=12 if b == 7 else 16)
        shaker16(b, 0.55, upto=12 if b == 7 else 16)
        agogo(b, 0.6, upto=12 if b == 7 else 16)
    pad(6, 4, [A1 + 12, A1 + 19, A1 + 24], 0.45, cutoff=750)
    # bar 8 (index 7) beat 4: a stop -- only the darbuka answers
    gap(7, 12, 16, keep=("darb", "lead", "lead8", "aulos", "dantranh", "fx", "cym"))
    for s, k in ((12, "doum"), (13, "tek_s"), (14, "tek"), (15, "ka")):
        hit("darb", k, t_of(7, s), 1.0, 0.25)
    cue(7, "STOP on beat 4: the darbuka alone (doum-tek-tek-ka)", 12)
    impact(8, 0, 0.75, A1, gong_=False)
    cue(8, "soprano recorder an octave above + hand chimes on every accent: the frenzy grows")
    T["chime"].add(G.chime(E6, 2.5, 0.5), t_of(9, 10), 1.0, 0.35)
    toms(9, [(12, "tomH"), (13, "tomH"), (14, "tomL"), (15, "tomL")], 0.9)
    cue(9, "the climb to E6 again; four-stroke tom fill", 8)

    # bars 11-12: wild turnaround -- call and response, then the cave opens
    cue(10, "CALL & RESPONSE: flute calls, the zither answers; frame drums go double-time")
    play_mel(10, X, upto=8, dt=0.4)
    for (s, l, m, o) in X:
        T["dantranh"].add(G.dantranh(modal(m, "cyb") - 12 + 12, l * S16 * 1.2, 0.95, art="ff"), t_of(10, s + 8), 1.0, 0.35)
    play_mel(11, X, upto=8, dt=0.4, sop=0.4)
    for s in range(8, 12):
        T["dantranh"].add(G.dantranh(modal([E5, A5, E5, C6][s - 8], "cyb"), S16 * 1.2, 1.0, art="ff"), t_of(11, s), 1.0, 0.35)
    for b in (10, 11):
        play_bass(b, "cyb", A1, upto=12 if b == 11 else 16)
        clap_at(b, (4, 12) if b == 10 else (4,), 1.0)
        darbuka(b, 0.9, pat=MAQSUM_B, upto=8 if b == 11 else 16)
        frame_ritual(b, 0.8, steps=(0, 2, 3, 6, 8, 10, 11, 14), upto=12 if b == 11 else 16)
        fcym(b, 0.9, steps=(2, 6, 10, 14) if b == 10 else (2, 6))
        tamb(b, 0.8, upto=12 if b == 11 else 16)
        shaker16(b, 0.6, upto=12 if b == 11 else 16)
    darb_roll(11, 8, 12, 0.5, 1.0, rate=0.5)
    hit("metal", "vslap", t_of(10, 15), 0.6, -0.3)
    hit("metal", "anvil", t_of(11, 6), 0.6, 0.3)
    gap(11, 12, 16, keep=("fx", "gong", "lead", "dantranh"))
    rev_gong(12, 0, 0.9, 1.4)
    riser(11, 0, 12, 0, 0.5)
    filt(t_of(11, 0), t_of(11, 12), "hp", 30, 420, "music")
    cue(11, "the floor drops away: high-pass sweep, then a half-bar of silence with a REVERSED gong", 12)

    # ------------------------------------------------------------ MITHRAS (bars 13-22)
    section(12, "mithras", "Mithras: the cave. The hook drops an octave into A Phrygian; rolling bass, forge metal, "
                           "stone percussion, didgeridoo breath")
    impact(12, 0, 1.0, A1, gong_=False, bell=("D3", -5.0))
    T["impact"].add(G.sub808(A1, 1.6, 0.6, dive=7), t_of(12), 1.0, 0.0)
    hit("frame", "timp", t_of(12), 0.9, 0.0, pitch=0)
    cue(12, "MITHRAS: down into the cave -- low bell toll, the hook in A PHRYGIAN an octave lower, rolling bass")
    ROOTS_M = {12: A1, 13: Bb1, 14: A1, 15: (F1, G1), 16: A1, 17: Bb1, 18: (F1, G1), 19: A1, 20: A1, 21: Bb1}
    for b in range(12, 22):
        last = b == 21
        four(b, upto=8 if last else 16)
        play_bass(b, "roll", ROOTS_M[b], vel=0.95, bright=0.65, upto=8 if last else 16, sub=0.55)
        forge(b, 0.7 if b < 16 else 0.8, upto=8 if last else 16)
        T["shaker"].add(W.sizzle(8 if last else 16, S16, 0.55 if b < 16 else 0.75, accent_every=4), t_of(b), 1.0, 0.0)
        ticks(b, 0.45 if b < 16 else 0.6, upto=8 if last else 16)
    didg(12, 4, 0.55, -4.0)
    didg(16, 4, 0.55, -4.0)
    pad(12, 10, [A1 + 12, A1 + 19], 0.55, cutoff=420, attack=1.0)
    for b in range(12, 16):
        hook_bar(b, b - 12, mode="dark", tr=-12, which="tenor", oca=0.75, dt=0.45, dt_tr=0, breath=0.8)
        stones(b, (4, 12), 0.9)
        hit("clap", "clap", t_of(b, 12), 0.45, 0.0)
        darbuka(b, 0.55, pat=[(0, "doum", 1.0), (3, "doum_s", 0.6), (6, "tek_s", 0.6), (8, "doum", 0.8), (11, "tek_s", 0.6),
                               (14, "ka_s", 0.6)])
    hit("metal", "anvil", t_of(13, 12), 0.8, 0.3)
    hit("frame", "timp", t_of(13, 12), 0.7, -0.2)
    cue(13, "the bass sinks to B-flat (the dark half-step); anvil + timpani", 12)
    T["bells"].add(W.sick_bell("A#3", -1.0, 0.5, crack=0.3, length=3.0, flat_cents=-20), t_of(14), 1.0, 0.4)
    cue(14, "a second, cracked bell deeper in the cave")
    stones(15, (12, 13, 14, 15), 0.8, f0=150)
    swell_into(16, 0, 0.45)
    cue(15, "stone-slab fill (resonant temple stone)", 12)

    # bars 17-20: the secret line (aulos low + drone pipe), the flute answers from the dark
    section(16, "mithras_mysteries", "the initiates' secret: a slow aulos line with its drone pipe; flute answers in echoes")
    cue(16, "THE SECRET LINE: low aulos with drone pipe; claps return; the flute answers from the dark")
    for i, b in enumerate(range(16, 20)):
        aulos_phrase(b, SECRET[i], 0.85, drone=A3)
        play_mel(b, X, mode="dark", frm=0, upto=8, which="alto", oca=0.7, vel=0.75, log=True, tr=0)
        clap_at(b, (4, 12), 0.75, tek=0.5)
        stones(b, (4, 12), 0.6)
        darbuka(b, 0.65, pat=MAQSUM_B)
        if b % 2 == 1:
            dt_ostinato(b, [modal(m, "dark") for m in (A4, C5, E5, A4 + 12, E5, C5)], 0.6, art="trem" if b == 19 else "f")
    T["dantranh"].add(G.dantranh(A4, 1.2, 0.8, art="trem"), t_of(16, 8), 1.0, 0.4)
    hit("metal", "anvil", t_of(17, 14), 0.7, -0.3)
    cue(17, "zither tremolo ostinato; anvil", 8)
    hit("frame", "timp", t_of(18), 0.8, 0.0)
    T["bells"].add(W.sick_bell("D3", -5.0, 0.4, crack=0.2, length=3.0, flat_cents=-12), t_of(18), 1.0, -0.4)
    cue(18, "timpani + bell: the bull is struck")
    toms(19, [(12, "slitL"), (13, "slitH"), (14, "slitL"), (15, "tomL")], 0.9)
    cue(19, "slit-drum fill", 12)

    # bars 21-22: the build out of the cave
    cue(20, "BUILD: the hook's call climbs step by step; darbuka roll; filter opens")
    for b, base in ((20, 0), (21, 2)):
        for half in (0, 1):
            sh = [0, 1, 3, 5][base + half]          # climb: X on A, Bb, C, D (Phrygian steps)
            if b == 21 and half == 1:
                continue
            notes = [(s + 8 * half, l, m + sh, o) for (s, l, m, o) in X if s < 6] + [(6 + 8 * half, 2, E5 + sh, "")]
            play_mel(b, notes, mode="dark", sop=0.4, dt=0.4, vel=0.95)
    for b in (20, 21):
        clap_at(b, (4, 12) if b == 20 else (4,), 0.9)
        shaker16(b, 0.5, upto=8 if b == 21 else 16)
    darb_roll(20, 0, 16, 0.25, 0.75, rate=1.0)
    darb_roll(21, 0, 8, 0.7, 1.0, rate=0.5)
    riser(20, 0, 21, 14, 0.75)
    filt(t_of(20), t_of(21, 8), "lp", 900, 16000, "music")
    gap(21, 8, 16, keep=("fx", "darb", "lead", "lead8", "gong", "cym"))
    for s, k in ((8, "doum"), (10, "doum"), (12, "tek"), (13, "tek"), (14, "ka"), (15, "ka")):
        hit("darb", k, t_of(21, s), 1.0, 0.0)
    play_mel(21, [(8, 4, E5, "trill"), (12, 2, Ds5, ""), (14, 2, E5, "acc")], mode="cyb", sop=0.5)
    rev_gong(22, 0, 0.9, 1.0)
    cue(21, "STOP: the band drops for 2 beats; darbuka + trilled E pull us back up into the light", 8)

    # ------------------------------------------------------------ MANICHAEISM (bars 23-32)
    section(22, "manichaeism", "Manichaeism: the eternal war of LIGHT (A Lydian: chimes, harp, soprano) and "
                               "DARKNESS (A Phrygian: aulos, reese bass, timpani), bar against bar")
    LIGHT_CH = [A4, 73, Ds5, E5]
    for b in range(22, 32):
        light = (b % 2 == 0)
        last = b == 31
        up = 12 if last else 16
        four(b, upto=up)
        darbuka(b, 0.8 if light else 0.7, pat=MAQSUM if light else MAQSUM_B, upto=up)
        if b < 26:
            if light:
                play_bass(b, "light", A1, bright=1.2, upto=up)
                fcym(b, 0.9); tamb(b, 0.75); shaker16(b, 0.55)
                clap_at(b, (4, 12), 0.85)
                harp_arp(b, [A4, 73, E5, Ds5 + 0], 0.7, oct_=0)
            else:
                play_reese(b, (Bb1, F1), 0.95, cutoff=380)
                stones(b, (4, 12), 0.9)
                forge(b, 0.7)
                T["shaker"].add(W.sizzle(16, S16, 0.7), t_of(b), 1.0, 0.0)
                hit("frame", "timp", t_of(b), 0.85, 0.0)
                hit("clap", "clap", t_of(b, 12), 0.5, 0.0)
    # light / dark statements
    impact(22, 0, 1.0, A1, gong_=True, bell=None)
    harp_gliss(22, 0, [A4, 71, 73, 75, 76, 78, 80, 81, 83, 85, 87, 88], 0.8)
    T["chime"].add(G.chime(A5 + 12, 3.0, 0.6), t_of(22), 1.0, 0.3)
    cue(22, "LIGHT: the hook in A LYDIAN (C#, G#) on flute + soprano + hand chimes, harp glissando and arpeggios")
    hook_bar(22, 0, mode="light", sop=0.6, chimes=0.55, dt=0.4)
    cue(23, "DARKNESS answers: the hook in A PHRYGIAN, an octave down on aulos + tenor; reese bass on B-flat/F; timpani")
    hook_bar(23, 1, mode="dark", tr=-12, which="tenor", oca=0.6, aul=0.9, aul_tr=0, breath=0.8)
    hook_bar(24, 2, mode="light", sop=0.6, chimes=0.55, dt=0.4)
    harp_gliss(24, 0, [76, 78, 80, 81, 83, 85, 87, 88, 90, 92, 93], 0.6, pan=0.3)
    cue(24, "LIGHT again (harp glissando), brighter")
    hook_bar(25, 3, mode="dark", tr=-12, which="tenor", oca=0.6, aul=0.9, aul_tr=0, breath=0.8)
    hit("metal", "anvil", t_of(25, 10), 0.8, 0.3)
    cue(25, "DARKNESS climbs C-D-E and falls to A; anvil", 8)

    # bars 27-30: the conflict inside one bar -- the human hook between light (above) and dark (below)
    section(26, "conflict", "light and darkness inside every bar: chimes/harp on beats 1-2, reese/timpani on 3-4, "
                            "the original hook (Dorian #4) caught in between")
    impact(26, 0, 0.85, A1, gong_=False)
    cue(26, "CONFLICT: the original hook returns; light (harp/chimes) and dark (reese) trade every half-bar")
    for b in range(26, 30):
        hook_bar(b, b - 26, dt=0.5, chimes=0.4, sop=(0.5 if b >= 28 else 0.0), aul=(0.7 if b >= 28 else 0.0))
        play_bass(b, "cyb", (A1, A1), upto=8, bright=1.1)
        play_reese(b, (F1, F1 if b % 2 == 0 else Bb1), 0.9, steps=((8, 2), (10, 2), (12, 2), (14, 2)), cutoff=500)
        harp_arp(b, [A4, 73, E5, Ds5], 0.6, upto=8)
        hit("frame", "timp", t_of(b, 8), 0.7, 0.0)
        clap_at(b, (4, 12), 0.95)
        fcym(b, 0.85, steps=(2, 6)); forge(b, 0.6, steps=(10, 14))
        tamb(b, 0.7, steps=(2, 6)); shaker16(b, 0.55)
        stones(b, (12,), 0.7)
        agogo(b, 0.5, upto=8)
    pad(26, 4, [A1 + 12, A1 + 19], 0.4, cutoff=700)
    T["chime"].add(G.chime(E6, 2.5, 0.5), t_of(27, 10), 1.0, 0.35)
    toms(27, [(14, "tomH"), (15, "tomL")], 0.8)
    cue(28, "the aulos and the soprano join: all three voices at once")
    T["chime"].add(G.chime(E6 + 12, 2.5, 0.45), t_of(29, 10), 1.0, 0.35)
    toms(29, [(12, "bongoH"), (13, "bongoL"), (14, "tomH"), (15, "tomL")], 0.9)
    cue(29, "climb to E6; bongo/tom fill", 12)

    # bars 31-32: the battle -- light and dark every 2 beats, then the hook squeezed into 16ths
    cue(30, "BATTLE: light (high chimes + soprano, Lydian) and dark (low aulos, Phrygian) answer every 2 beats")
    for i, s in enumerate((0, 4, 8, 12)):
        light = i % 2 == 0
        cell = [(s + 0, 1, E5, "grace"), (s + 1, 2, A5, "acc"), (s + 3, 1, G5, "")]
        if light:
            play_mel(30, cell, mode="light", sop=0.7, chimes=0.6, tr=12 if i == 2 else 0, oca=0.4)
            harp_arp(30, [A4 + 12, 85, 88, 87], 0.6, steps=range(s, s + 4))
        else:
            play_mel(30, cell, mode="dark", tr=-12, which="tenor", oca=0.6, aul=1.0, aul_tr=0)
            play_reese(30, Bb1 if i == 1 else F1, 0.9, steps=((s, 2), (s + 2, 2)), cutoff=600)
    play_bass(30, "cyb", A1, upto=4)
    play_bass(30, "cyb", A1, frm=8, upto=12)
    clap_at(30, (4, 12), 1.0)
    shaker16(30, 0.6)
    cue(31, "the hook squeezed into 16ths, climbing to a trilled E6; snare-darbuka roll; riser")
    play_mel(31, STUT, sop=0.6, dt=0.4, upto=12)
    play_mel(31, [(12, 4, E6, "trill")], sop=0.6)
    play_bass(31, "roll", A1, upto=12, bright=1.2)
    clap_at(31, (4,), 1.0)
    darb_roll(31, 0, 12, 0.4, 1.0, rate=0.5)
    riser(30, 0, 32, 0, 0.8)
    swell_into(32, 0, 0.8)
    filt(t_of(30, 8), t_of(31, 12), "hp", 30, 260, "bass_and_pad")
    gap(31, 12, 16, keep=("fx", "lead", "lead8", "cym", "gong", "dantranh", "chime"))
    rev_gong(32, 0, 1.0, 1.2)

    # ------------------------------------------------------------ CLIMAX (bars 33-35)
    section(32, "climax", "every god at once: hook on flute + soprano + aulos + zither + chimes, light above, "
                          "darkness below, all percussion; ends on A with the gong")
    impact(32, 0, 1.0, A1, gong_=True, bell=("D3", -5.0))
    harp_gliss(32, 0, [A4, 71, 72, 75, 76, 78, 79, 81, 83, 84, 87, 88], 0.8)
    cue(32, "CLIMAX: the full hook with everything -- light above, darkness below")
    for b in range(32, 35):
        k = [0, 1, 3][b - 32]
        notes = HOOK[k] if b < 34 else X + Y4F
        play_mel(b, notes, dt=0.55, sop=0.6, aul=0.8, chimes=0.5)
        up = 15 if b == 34 else 16
        four(b, upto=13 if b == 34 else 16)
        play_bass(b, "peak" if b < 34 else "cyb", A1, bright=1.2, upto=12 if b == 34 else 16, sub=0.4)
        play_reese(b, A1, 0.45, steps=((0, 4), (4, 4), (8, 4), (12, 4)), cutoff=320, upto=12 if b == 34 else 16)
        clap_at(b, (4, 12), 1.0)
        darbuka(b, 0.9, pat=MAQSUM_B, upto=12 if b == 34 else 16)
        frame_ritual(b, 0.7, steps=(3, 6, 10, 13), upto=12 if b == 34 else 16)
        fcym(b, 0.9, upto=up); tamb(b, 0.8, upto=up); shaker16(b, 0.6, upto=12 if b == 34 else 16)
        agogo(b, 0.6, upto=12 if b == 34 else 16)
        harp_arp(b, [A4, 72, 76, 75], 0.45, upto=12 if b == 34 else 16)
    pad(32, 3, [A1 + 12, A1 + 19, A1 + 24], 0.45, cutoff=900)
    hit("bells", "handbell", t_of(33), 0.6, 0.4, dur=3.0)
    toms(33, [(12, "tomH"), (13, "tomH"), (14, "tomL"), (15, "tomL")], 1.0)
    cue(33, "the serpent's tail one last time; four-stroke tom fill", 12)
    cue(34, "final call; climb C-D#-E6")
    # the final hit on A
    ft = FINAL_T
    toms(34, [(12, "tomH"), (13, "tomL")], 1.0)
    hit("impact", "bd", ft, 1.0, 0.0, dur=2.5)
    hit("impact", "frameL", ft, 0.9, 0.0, dur=2.0)
    T["sub"].add(G.sub808(A1, 1.2, 1.0, dive=12), ft, 1.0, 0.0)
    T["kick"].add(G.kick(1.0), ft, 1.0, 0.0); KICKS.append((ft, 1.0))
    hit("gong", "gong", ft, 1.0, 0.0, dur=4.0)
    hit("cym", "crash", ft, 0.9, 0.25, dur=3.0)
    T["bells"].add(W.sick_bell("D3", -5.0, 0.8, crack=0.2, length=3.0, flat_cents=-10), ft, 1.0, -0.3)
    for m in (A4, E5, A5, 85 - 1):
        T["chime"].add(G.chime(m + 12, 2.0, 0.45), ft, 1.0, 0.25)
    T["dantranh"].add(G.dantranh(A4, 1.4, 1.0, art="vib"), ft, 1.0, -0.3)
    T["dantranh"].add(G.dantranh(A4 - 12, 1.4, 0.9, art="vib"), ft, 1.0, 0.3)
    hit("fcym", "fcym", ft, 1.0, 0.4, dur=2.0)
    T["fx"].add(G.downlifter(1.3, 0.45), ft, 1.0, 0.0)
    EVENTS["final_hit"].append(round(ft, 4))
    accent(ft, "final", "final hit on A: gong, drum, sub, bell, chimes", 1.0)
    CUES.append(dict(time=round(ft, 4), bar=35, text="FINAL HIT on A (gong + drum + bell + chimes); ring-out"))

    render_aulos()
    return T
