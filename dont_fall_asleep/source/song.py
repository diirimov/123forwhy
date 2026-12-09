"""
DON'T FALL ASLEEP -- score and arrangement.

Kalachi, Kazakhstan, 2013-2015: in an isolated steppe village people suddenly fell asleep for days and woke
remembering nothing.  A music-box lullaby that wants you to sleep, a dombra that keeps you dancing, and the
clocks that keep ticking.

136 BPM, 4/4, D minor (melodic-minor 'waking' runs with B natural + C#; a dream in B-flat major-7 and a
Neapolitan E-flat).  36 bars = 63.529 s, loops seamlessly.

THE HOOK -- "the lullaby chant" (16th steps, every bar is 3+3+2 | 3+3+2):

    H1  Dm   A5 . . F5 . . Bb5 . | A5 . . F5 . . D5 .        sol-mi-la-sol-mi: the universal sing-song
    H2  A7   G5 . . E5 . . A5  . | G5 . . E5 . . C#5 .       ...the same chant one step lower
    H3  Bb   F5 . . D5 . . G5  . | F5 . . D5 . . Bb4 .       ...and lower again: sinking into sleep
    H4  A7   E5 . . F5 . . G5  . | A5 . B5 C#6 D6 - - -      THE JOLT: a melodic-minor run up to D6 that
                                                             lands a beat early (wake up!)

Joyful (a playground sing-song, a bright major-sounding run) and disturbing (it sinks one step per bar, in
minor, on an out-of-tune music box) at the same time.  The second tune -- "the gallop" (bars 13-16) -- is a
dombra horse-gallop figure (da-di-di) that later becomes the counter-melody of the return.
"""
import numpy as np
from collections import defaultdict
import dsp as D
from dsp import SR
import instruments as I
import yf_inst as Y
import dfa_inst as F
import samples as S

BPM = 136.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
NBARS = 36
LENGTH = NBARS * BAR                 # 63.529 s
TAIL = 4.0
N = int(round((LENGTH + TAIL) * SR))
NLOOP = int(round(LENGTH * SR))
SWING = 0.53                         # percussion 16ths: a light gallop lilt

NOTES = {}
for o in range(0, 8):
    for nm, pc in (("C", 0), ("Cs", 1), ("Db", 1), ("D", 2), ("Ds", 3), ("Eb", 3), ("E", 4), ("F", 5), ("Fs", 6),
                   ("Gb", 6), ("G", 7), ("Gs", 8), ("Ab", 8), ("A", 9), ("As", 10), ("Bb", 10), ("B", 11)):
        NOTES[f"{nm}{o}"] = 12 * (o + 1) + pc
globals().update(NOTES)

# ------------------------------------------------------------------ motifs  (step, len, midi, opt)
R332 = (0, 3, 6, 8, 11, 14)
L332 = (3, 3, 2, 3, 3, 2)


def _chant(pitches, opts=("acc", "", "", "acc", "", "")):
    return [(s, l, m, o) for s, l, m, o in zip(R332, L332, pitches, opts)]


H1 = _chant((A5, F5, Bb5, A5, F5, D5))
H2 = _chant((G5, E5, A5, G5, E5, Cs5))
H3 = _chant((F5, D5, G5, F5, D5, Bb4))
H4 = [(0, 3, E5, "acc"), (3, 3, F5, ""), (6, 2, G5, ""), (8, 2, A5, "acc"), (10, 1, B5, ""), (11, 1, Cs6, ""),
      (12, 4, D6, "long")]
HOOK = [H1, H2, H3, H4]
# variants
H2_MAJ = _chant((G5, E5, A5, G5, E5, C5))                     # dream: C major instead of A7
H4_SLEEP = _chant((A5, G5, F5, E5, D5, Cs5))                  # dream: the jolt falls asleep instead
H4_SLEEP[-1] = (14, 2, Cs5, "hang")
H1_DIM = [(i * 1, 1, m, "acc" if i in (0, 8) else "") for i, m in
          enumerate((A5, F5, Bb5, A5, F5, D5, F5, A5, A5, F5, Bb5, A5, F5, D5, E5, F5))]   # finale: 16ths
H3_DIM = [(i * 1, 1, m, "acc" if i in (0, 8) else "") for i, m in
          enumerate((F5, D5, G5, F5, D5, Bb4, D5, F5, G5, F5, Bb5, A5, G5, F5, E5, F5))]
H4_FINAL = [(0, 2, E5, "acc"), (2, 2, F5, ""), (4, 2, G5, ""), (6, 2, A5, "acc"), (8, 2, B5, ""), (10, 2, Cs6, ""),
            (12, 4, D6, "long")]
END = [(0, 6, D6, "end")]

# the gallop (da-di-di): 3 notes per beat on steps 0,2,3 -- beat 4 holds a long note
def _gallop(beats, last, last_len=4):
    out = []
    for b, trip in enumerate(beats):
        for (s, l), m in zip(((0, 2), (2, 1), (3, 1)), trip):
            out.append((b * 4 + s, l, m, "acc" if s == 0 else ""))
    out.append((12, last_len, last, "acc"))
    return out


GA1 = _gallop(((D5, Bb4, D5), (G5, D5, G5), (F5, D5, Bb4)), A4)
GA2 = _gallop(((D5, A4, D5), (F5, D5, F5), (E5, D5, C5)), D5)
GA3 = _gallop(((D5, Bb4, D5), (F5, D5, F5), (Bb5, A5, G5)), F5)
GA4 = _gallop(((E5, Cs5, E5), (G5, E5, G5), (A5, G5, F5)), E5)
GALLOP = [GA1, GA2, GA3, GA4]
# counter-gallop for the return: chord tones over Dm | A7 | Bb | A7 (dombra, an octave below the music box)
CG1 = _gallop(((D4, A3, D4), (F4, D4, F4), (A4, F4, D4)), E4)
CG2 = _gallop(((Cs4, A3, Cs4), (E4, Cs4, E4), (G4, E4, Cs4)), A3)
CG3 = _gallop(((D4, Bb3, D4), (F4, D4, F4), (Bb4, A4, G4)), F4)
CG4 = _gallop(((E4, Cs4, E4), (G4, E4, G4), (A4, B4, Cs5)), D5)
COUNTER = [CG1, CG2, CG3, CG4]

# ------------------------------------------------------------------ harmony
CHORD = {   # name: (bass root midi, dombra dyad (bottom, top-open), upper voicing)
    "Dm": (D2, (D3, A3), [D4, F4, A4]), "A7": (A1, (E3, A3), [Cs4, E4, G4]), "Bb": (Bb1, (F3, Bb3), [D4, F4, Bb4]),
    "Gm": (G1, (D3, G3), [D4, G4, Bb4]), "C": (C2, (E3, G3), [C4, E4, G4]), "Eb": (Eb2, (Eb3, Bb3), [Eb4, G4, Bb4]),
    "Bbmaj7": (Bb1, (F3, A3), [D4, F4, A4]), "Gm7": (G1, (F3, Bb3), [F4, G4, Bb4]),
    "A7b9": (A1, (E3, Bb3), [Cs4, G4, Bb4]), "Asus": (A1, (E3, A3), [D4, E4, A4]), "F": (F2, (F3, A3), [C4, F4, A4]),
}
HARM = {
    0: [(0, "Dm")], 1: [(0, "A7")],
    2: [(0, "Dm")], 3: [(0, "A7")], 4: [(0, "Bb")], 5: [(0, "A7")],
    6: [(0, "Gm")], 7: [(0, "Bb"), (8, "A7")],
    8: [(0, "Dm")], 9: [(0, "A7")], 10: [(0, "Bb")], 11: [(0, "A7")],
    12: [(0, "Gm")], 13: [(0, "Dm")], 14: [(0, "Bb")], 15: [(0, "A7")],
    16: [(0, "Bbmaj7")], 17: [(0, "C")], 18: [(0, "Gm7")], 19: [(0, "Asus"), (8, "A7")],
    20: [(0, "Bbmaj7")], 21: [(0, "Gm7")], 22: [(0, "Eb")], 23: [(0, "A7b9")],
    24: [(0, "Dm")], 25: [(0, "A7")], 26: [(0, "Bb")], 27: [(0, "A7")],
    28: [(0, "Dm")], 29: [(0, "A7")], 30: [(0, "Bb")], 31: [(0, "A7")],
    32: [(0, "Dm")], 33: [(0, "Bb")], 34: [(0, "A7")], 35: [(0, "Dm")],
}


def chord_at(bar, step):
    c = HARM[bar % NBARS][0][1]
    for s, ch in HARM[bar % NBARS]:
        if step >= s:
            c = ch
    return c


# ------------------------------------------------------------------ grid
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
            i += NLOOP
        m = min(len(x), N - i)
        if m > 0:
            self.buf[i:i + m] += x[:m] * gain


NAMES = ["mbox", "mbox_dream", "dombra", "dombra2", "harp", "glock", "vibes", "chimes", "ocarina",
         "bass", "kick", "clap", "snare", "clock", "shaker", "frame", "darbuka", "tamb", "toms", "cym",
         "bells", "fx", "wind"]
T = {}
SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS = [], [], [], [], [], []
EVENTS = defaultdict(list)
DOM, DOM2, BASSN = [], [], []
NOTE_LOG = defaultdict(list)      # part -> [(time, dur, midi, vel)] for the MIDI export


def reset():
    T.clear()
    for L in (SECTIONS, ACCENTS, KICKS, MELODY, CUES, GAPS, DOM, DOM2, BASSN):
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
    EVENTS[kind].append(round(float(t) % LENGTH, 4))


def gap(bar, s0, s1, keep=("kick", "clock", "fx", "bells", "wind")):
    GAPS.append((t_of(bar, s0), t_of(bar, s1), tuple(keep)))
    accent(t_of(bar, s0), "stop", "the band drops out (kick and the clocks keep going)", 0.8)


def D_NAME(m):
    nm = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"][m % 12]
    return f"{nm}{m // 12 - 1}"


# ------------------------------------------------------------------ kits
KIT = {}


def kits():
    if KIT:
        return KIT
    P = "Membranophones/Struck Membranophones/"
    Q = "Idiophones/Struck Idiophones/"
    K = KIT
    K["clap"] = S.kit(Q + "Claps/SoloClap_*.wav")
    K["snare"] = S.kit(P + "Snare Drum, Modern 1/Snare2_HitSN_v5_*.wav") + S.kit(P + "Snare Drum, Modern 1/Snare2_HitSN_v7_*.wav")
    K["snare_g"] = S.kit(P + "Snare Drum, Modern 1/Snare2_HitSN_v2_*.wav") if S.kit(P + "Snare Drum, Modern 1/Snare2_HitSN_v2_*.wav") \
        else S.kit(P + "Snare Drum, Modern 1/Snare2_HitNS_v2_*.wav")
    K["rope"] = S.kit(P + "Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_*.wav")
    K["frameL"] = S.kit(P + "Frame Drum/HDrumL_Hit_v3_*.wav") + S.kit(P + "Frame Drum/HDrumL_Hit_v2_*.wav")
    K["frameLm"] = S.kit(P + "Frame Drum/HDrumL_HitMuted_v3_*.wav")
    K["frameS"] = S.kit(P + "Frame Drum/HDrumS_Hit_v3_*.wav") + S.kit(P + "Frame Drum/HDrumS_Hit_v2_*.wav")
    K["frameSm"] = S.kit(P + "Frame Drum/HDrumS_HitMuted_v2_*.wav") + S.kit(P + "Frame Drum/HDrumS_HitMuted_v3_*.wav")
    K["dum"] = S.kit(P + "Darbuka/Darbuka_1_hit_vl2_*.wav")
    K["tek"] = S.kit(P + "Darbuka/Darbuka_3_hit_vl2_*.wav") + S.kit(P + "Darbuka/Darbuka_4_hit_vl2_*.wav")
    K["ka"] = S.kit(P + "Darbuka/Darbuka_5_hit_vl1_*.wav") + S.kit(P + "Darbuka/Darbuka_2_hit_vl1_*.wav")
    K["shaker"] = S.kit(Q + "Shaker, Small/Mid_ShakerLowFaster_*.wav") + S.kit(Q + "Shaker, Small/Mid_ShakerDouble_*.wav")
    K["tamb"] = S.kit(Q + "Tambourine 1/Tamb1_Hit_*.wav")
    K["sleigh"] = S.kit(Q + "Sleigh Bells/Sleighbells_Hit_*.wav")
    K["tomH"] = S.kit(P + "Tom 1/Mallet/TomH_HitM_v4_*.wav") + S.kit(P + "Tom 1/Mallet/TomH_HitM_v3_*.wav")
    K["tomL"] = S.kit(P + "Tom 2/Mallet/TomL_HitM_v4_*.wav") + S.kit(P + "Tom 2/Mallet/TomL_HitM_v3_*.wav")
    K["timp"] = S.kit(P + "Timpani 1/Hit/Timpani1_Hit_v4*.wav")
    K["bd"] = S.kit(P + "Bass Drum 1/BDrumNew_hit_v7*.wav") + S.kit(P + "Bass Drum 2/bassdrum_hit_f*.wav")
    K["crash"] = S.kit(Q + "Suspended Cymbal 1/susCymb1_hit_f1.wav")
    K["swell"] = S.kit(Q + "Suspended Cymbal 1/susCymb1_cresc_1.5s.wav")
    K["wood"] = S.kit(Q + "Woodblock/wood_click_f_*.wav")
    for k, v in K.items():
        if not v:
            raise RuntimeError(f"empty kit {k}")
        K[k] = [x / (np.abs(x).max() + 1e-9) for x in v]
    return K


def hit(trk, kitname, t, vel=1.0, pan=0.0, dur=None, pitch=0.0, idx=None, lpf=None):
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
    if lpf:
        x = D.lp(x, lpf)
    v = vel * D.rng().uniform(0.92, 1.04)
    nlog("perc:" + kitname, t, 0.1, 0, v)
    T[trk].add(x, t + hum_t(0.0015), v, pan)


# ------------------------------------------------------------------ music box (the lullaby)
_MB = {}


def nlog(part, t, dur, m, v):
    NOTE_LOG[part].append((round(float(t), 5), round(float(dur), 5), int(m), float(min(1.0, max(0.0, v)))))


def mb_note(trk, m, t, vel, dur, wobble=0.0, pan=0.0, bright=1.0):
    nlog("music_box" if trk == "mbox" else "music_box_dream", t, dur, m, vel)
    key = (m, round(vel, 2), round(dur, 2), wobble, bright, D.rng().integers(3))
    if key not in _MB:
        ln = max(0.5, min(2.6, dur * 2.2 + 0.35))
        x = F.music_box(m, vel, length=ln, wobble=wobble, seed=hash(key) % 10000, bright=bright)
        r = int(0.15 * SR)
        x[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
        _MB[key] = x
    T[trk].add(_MB[key], t, 1.0, pan)


def play_hook(bar, notes, mb=1.0, dom=0.0, dom_tr=-12, harp=0.0, harp_tr=-12, glock=0.0, glock_tr=0, vib=0.0,
              vib_tr=-12, oca=0.0, oca_tr=-12, wobble=0.0, trk="mbox", log=True, tr=0, upto=None, frm=0,
              mb_pan=0.12, chime=0.0):
    for nt in notes:
        s, l, m, opt = nt
        if (upto is not None and s >= upto) or s < frm:
            continue
        m = m + tr
        t = t_of(bar, s) + hum_t(0.0025)
        v = (1.0 if opt in ("acc", "long", "end") else 0.86) * (1.0 if s % 4 == 0 else 0.95)
        d = l * S16
        if mb:
            mb_note(trk, m, t, mb * v, d, wobble=wobble, pan=mb_pan)
            if opt in ("long", "end", "hang"):          # a music box repeats a held note (the pin comb)
                k = 2
                while k < l:
                    mb_note(trk, m, t_of(bar, s + k) + hum_t(0.002), mb * v * 0.55, 2 * S16, wobble=wobble,
                            pan=mb_pan)
                    k += 2
        if log:
            MELODY.append(dict(time=round(float(t_of(bar, s)), 4), dur=round(l * S16, 4), midi=int(m), bar=bar + 1,
                               step=s))
            ev("hook_note", t_of(bar, s))
        if harp:
            nlog("harp", t, d, m + harp_tr, harp * v)
            T["harp"].add(Y.harp(m + harp_tr, max(d * 1.5, 0.3), harp * v), t + 0.002, 1.0, -0.3)
        if glock:
            nlog("glock", t, d, m + glock_tr, glock * v)
            T["glock"].add(F.glock(m + glock_tr, min(d, 0.4), glock * v), t + 0.003, 1.0, 0.35)
        if vib:
            nlog("vibes", t, d, m + vib_tr, vib * v)
            T["vibes"].add(F.vibes(m + vib_tr, d * 1.2, vib * v, trem_hz=BPM / 60 * 2, trem=0.35), t, 1.0, -0.2)
        if chime:
            nlog("chimes", t, d, m + vib_tr, chime * v)
            T["chimes"].add(F.chime(m + vib_tr, d * 1.5, chime * v), t, 1.0, 0.3)
        if oca:
            nlog("ocarina", t, d, m + oca_tr, oca * v)
            T["ocarina"].add(Y.ocarina(m + oca_tr, d * 0.95, oca, vib=opt in ("long", "hang", "end")), t, 1.0, -0.1)
    if dom:
        sel = [n for n in notes if (upto is None or n[0] < upto) and n[0] >= frm]
        dombra_line(bar, sel, dom, tr=tr + dom_tr)


# ------------------------------------------------------------------ dombra
def dombra_line(bar, notes, vel=1.0, tr=-12, fill=True, mute_ghosts=0.0, lst=None, bottom=None):
    """the lead dombra: each melody note is a down-stroke (both strings: bottom = chord dyad / drone, top =
    melody); between notes the right hand keeps going (kagys: up / down ghost strokes on the ringing note)."""
    lst = DOM if lst is None else lst
    starts = {s: (l, m, o) for s, l, m, o in notes}
    cur = None
    for s in range(16):
        if s in starts:
            l, m, o = starts[s]
            cur = m + tr
            bot = bottom if bottom is not None else CHORD[chord_at(bar, s)][1][0]
            lst.append(dict(t=t_of(bar, s), top=cur, bot=bot, v=vel * (1.0 if o == "acc" else 0.88),
                            dir="d" if s % 2 == 0 else "u"))      # the right hand alternates (kagys)
        elif fill and cur is not None:
            d = "u" if s % 2 == 1 else "d"
            lst.append(dict(t=t_of(bar, s, True), top=None, bot=None, v=vel * (0.42 if d == "u" else 0.5), dir=d,
                            mute=mute_ghosts))


def dombra_gallop_chords(bar, vel=1.0, lst=None, upto=16, frm=0, pattern="gallop"):
    """rhythm dombra: open dyads strummed (kagys).  'gallop' = da-di-di on every beat (D, u, d);
    '332' = accents on 0,3,6 | 8,11,14 with ghost strokes between; 'chop' = muted offbeat chops."""
    lst = DOM2 if lst is None else lst
    for s in range(frm, min(16, upto)):
        dy = CHORD[chord_at(bar, s)][1]
        if pattern == "gallop":
            if s % 4 == 0:
                lst.append(dict(t=t_of(bar, s, True), top=dy[1], bot=dy[0], v=vel, dir="d"))
            elif s % 4 == 2:
                lst.append(dict(t=t_of(bar, s, True), top=dy[1], bot=dy[0], v=vel * 0.55, dir="u"))
            elif s % 4 == 3:
                lst.append(dict(t=t_of(bar, s, True), top=dy[1], bot=dy[0], v=vel * 0.72, dir="d"))
        elif pattern == "332":
            if s in R332:
                lst.append(dict(t=t_of(bar, s, True), top=dy[1], bot=dy[0], v=vel, dir="d"))
            else:
                lst.append(dict(t=t_of(bar, s, True), top=dy[1], bot=dy[0], v=vel * 0.4, dir="u" if s % 2 else "d",
                                mute=0.5))
        elif pattern == "chop":
            if s % 4 == 2:
                lst.append(dict(t=t_of(bar, s, True), top=dy[1], bot=dy[0], v=vel, dir="d", mute=0.85))
        elif pattern == "trem":
            lst.append(dict(t=t_of(bar, s), top=dy[1], bot=dy[0], v=vel * (0.8 if s % 4 == 0 else 0.5),
                            dir="t" if s % 2 == 0 else "u"))


def dombra_riff(bar, notes, vel=1.0, lst=None):
    """explicit dombra notes [(step, top, bot, v, dir, mute)]"""
    lst = DOM if lst is None else lst
    for s, top, bot, v, d, mu in notes:
        lst.append(dict(t=t_of(bar, s), top=top, bot=bot, v=vel * v, dir=d, mute=mu))


# ------------------------------------------------------------------ bass
BPAT = {
    # (step, len, interval, vel, slide)
    "BOUNCE": [(0, 2, 0, 1.0, False), (3, 1, 12, 0.78, True), (4, 2, 0, 0.92, True), (6, 2, 0, 0.8, False),
               (8, 2, 0, 0.98, False), (11, 1, 12, 0.78, True), (12, 2, 0, 0.9, True), (14, 1, 7, 0.78, True),
               (15, 1, 12, 0.72, True)],
    "GALLOP": [(0, 2, 0, 1.0, False), (2, 1, 0, 0.7, False), (3, 1, 12, 0.8, True), (4, 2, 0, 0.94, True),
               (6, 1, 0, 0.7, False), (7, 1, 12, 0.8, True), (8, 2, 0, 0.98, True), (10, 1, 0, 0.7, False),
               (11, 1, 12, 0.8, True), (12, 2, 0, 0.94, True), (14, 1, 7, 0.78, True), (15, 1, 10, 0.75, True)],
    "DREAM": [(0, 3, 0, 1.0, False), (3, 3, 0, 0.85, False), (6, 2, 12, 0.8, True), (8, 3, 7, 0.9, True),
              (11, 3, 0, 0.85, True), (14, 2, 12, 0.75, True)],
    "INTRO": [(0, 8, 0, 0.8, False), (8, 8, 0, 0.75, False)],
    "PEAK": [(0, 2, 0, 1.0, False), (2, 1, 12, 0.75, True), (3, 1, 0, 0.85, True), (4, 2, 0, 0.92, False),
             (6, 1, 12, 0.75, True), (7, 1, 0, 0.8, True), (8, 2, 0, 0.98, False), (10, 1, 12, 0.75, True),
             (11, 1, 0, 0.85, True), (12, 1, 0, 0.92, False), (13, 1, 7, 0.75, True), (14, 1, 12, 0.85, True),
             (15, 1, 10, 0.78, True)],
}


def bass_pat(bar, kind, vel=1.0, upto=16, frm=0):
    for s, l, iv, v, sl in BPAT[kind]:
        if s >= upto or s < frm:
            continue
        root = CHORD[chord_at(bar, s)][0]
        BASSN.append((t_of(bar, s), l * S16 * 0.88, root + iv, vel * v, sl))
    ev("bass_bar", t_of(bar))


def bass_notes(bar, notes, vel=1.0):
    for s, l, m, v, sl in notes:
        BASSN.append((t_of(bar, s), l * S16 * 0.88, m, vel * v, sl))


# ------------------------------------------------------------------ drums
_KICK = {}


def kick_at(bar, steps, vel=1.0, lpf=None):
    for s in steps:
        t = t_of(bar, s)
        if "k" not in _KICK:
            _KICK["k"] = I.kick(1.0, tune=49.0, decay=0.18, click=1.15)
            _KICK["soft"] = D.lp(_KICK["k"], 700)
        x = _KICK["soft"] if lpf else _KICK["k"]
        T["kick"].add(x * vel, t, 1.0, 0.0)
        nlog("perc:kick", t, 0.1, 0, vel)
        KICKS.append((t, vel)); ev("kick", t)


def four(bar, vel=1.0, upto=16, frm=0, extra=(), lpf=None):
    kick_at(bar, [s for s in (0, 4, 8, 12) + tuple(extra) if frm <= s < upto], vel, lpf)


def claps(bar, vel=1.0, steps=(4, 12), snare=0.0):
    for s in steps:
        hit("clap", "clap", t_of(bar, s), vel, D.rng().uniform(-0.12, 0.12))
        hit("clap", "clap", t_of(bar, s) + 0.011, vel * 0.55, D.rng().uniform(-0.4, 0.4))   # two hands: wider
        if snare:
            hit("snare", "snare", t_of(bar, s), snare, 0.0)
        ev("clap", t_of(bar, s))


_CLK = {}


def clock(trk_bar, steps, vel=1.0, kinds=("tick", "tock"), pan=(0.35, -0.35), swing=True, base_step=None):
    """the clocks: the groove's hi-hat.  kinds alternate tick/tock."""
    bar = trk_bar
    for i, s in enumerate(steps):
        kind = kinds[i % len(kinds)]
        key = (kind, D.rng().integers(6))
        if key not in _CLK:
            _CLK[key] = F.clock_tick(kind, 1.0, seed=hash(key) % 1000)
        t = t_of(bar, s, swing) + hum_t(0.0008)
        T["clock"].add(_CLK[key], t, vel * D.rng().uniform(0.9, 1.05), pan[i % len(pan)])
        nlog("perc:clock_" + kind, t, 0.05, 0, vel)
        ev("clock_tick", t)


def clock_8ths(bar, vel=1.0, upto=16, frm=0):
    """tick on the off-beat 8ths, tock on the beats (softer): a pendulum"""
    st = [s for s in range(frm, min(16, upto), 2)]
    for s in st:
        kind = "tick" if s % 4 == 2 else "tock"
        clock(bar, [s], vel * (0.85 if kind == "tick" else 0.75), kinds=(kind,), pan=(0.4 if kind == "tick" else -0.4,))


def clock_16ths(bar, vel=1.0, upto=16, frm=0):
    for s in range(frm, min(16, upto)):
        kind = "tick" if s % 2 == 0 else "pocket"
        v = vel * (1.0 if s % 4 == 2 else 0.62 if s % 2 == 0 else 0.45)
        clock(bar, [s], v, kinds=(kind,), pan=(0.45 if s % 2 else -0.3,))


def shaker16(bar, vel=1.0, upto=16, frm=0):
    for s in range(frm, min(16, upto)):
        v = vel * (0.95 if s % 2 == 1 else 0.55) * (1.15 if s % 4 == 2 else 1.0)
        hit("shaker", "shaker", t_of(bar, s, True), v, -0.5)


def frame_332(bar, vel=1.0, upto=16):
    """dabyl (frame drum): low open strokes on the 3+3+2 points, muted slaps between"""
    for s in range(min(16, upto)):
        if s in (0, 8):
            hit("frame", "frameL", t_of(bar, s, True), vel, -0.2)
        elif s in (3, 6, 11, 14):
            hit("frame", "frameS", t_of(bar, s, True), vel * 0.8, 0.25)
        elif s % 2 == 1:
            hit("frame", "frameSm", t_of(bar, s, True), vel * 0.35, 0.3)
    ev("frame_bar", t_of(bar))


def darbuka(bar, vel=1.0, upto=16, pattern="gallop"):
    """darbuka 16ths: dum on 0/8, tek-ka gallop"""
    for s in range(min(16, upto)):
        t = t_of(bar, s, True)
        if s in (0, 8):
            hit("darbuka", "dum", t, vel, -0.35)
        elif pattern == "gallop" and s % 4 in (2, 3):
            hit("darbuka", "tek", t, vel * (0.75 if s % 4 == 2 else 0.6), -0.4)
        elif s % 2 == 1:
            hit("darbuka", "ka", t, vel * 0.35, -0.45)


def tamb(bar, vel=1.0, steps=(4, 12)):
    for s in steps:
        hit("tamb", "tamb", t_of(bar, s, True), vel, 0.55, dur=0.3, lpf=9000)


def sleigh(bar, vel=1.0, steps=(2, 6, 10, 14)):
    """asatayak-like jingles on the off-beats"""
    for s in steps:
        hit("tamb", "sleigh", t_of(bar, s, True), vel, -0.55, dur=0.25, lpf=8500)


def tom_fill(bar, steps, vel=1.0):
    seq = ["tomH", "tomH", "tomL", "tomL", "tomH", "tomL"]
    for i, s in enumerate(steps):
        k = seq[i % len(seq)]
        hit("toms", k, t_of(bar, s), vel * (0.8 + 0.2 * i / max(1, len(steps) - 1)), 0.3 if k == "tomH" else -0.3)
    ev("fill", t_of(bar, steps[0]))
    accent(t_of(bar, steps[0]), "fill", "tom fill", 0.7)


def frame_fill(bar, steps, vel=1.0):
    for i, s in enumerate(steps):
        k = "frameS" if i % 2 == 0 else "frameL"
        hit("frame", k, t_of(bar, s), vel * (0.75 + 0.25 * i / max(1, len(steps) - 1)), 0.3 if k == "frameS" else -0.2)
    ev("fill", t_of(bar, steps[0]))
    accent(t_of(bar, steps[0]), "fill", "frame-drum (dabyl) fill", 0.7)


def snare_roll(bar, s0, s1, v0=0.2, v1=1.0):
    st = s0
    while st < s1:
        frac = (st - s0) / max(1e-9, (s1 - s0))
        hit("snare", "snare", t_of(bar, st), v0 + (v1 - v0) * frac ** 1.4, 0.1)
        st += 0.5 if frac > 0.5 else 1.0
    ev("snare_roll", t_of(bar, s0))


def crash(bar, s=0, vel=1.0):
    hit("cym", "crash", t_of(bar, s), vel, 0.2, dur=2.5, lpf=9000)
    ev("crash", t_of(bar, s))


def swell_into(bar, s=0, vel=1.0):
    x = kits()["swell"][0]
    a = np.abs(x).max(axis=1) if x.ndim == 2 else np.abs(x)
    pk = int(np.argmax(a))
    T["cym"].add(D.lp(x[:pk + int(0.03 * SR)], 8000), t_of(bar, s) - pk / SR, vel, -0.2)
    ev("swell", t_of(bar, s) - pk / SR)


def strike(bar, s=0, label="D3", vel=1.0, shift=0.0, pan=-0.2, length=4.5, boom=0.0):
    """the clock strikes: a deep tubular bell ('the hour'); boom = a sub impact under it"""
    if boom:
        T["fx"].add(F.boom(boom, seed=bar), t_of(bar, s), 1.0, 0.0)
        ev("impact", t_of(bar, s))
    x = I.bell(label, vel, shift=shift, length=length)
    T["bells"].add(D.lp(x, 5000), t_of(bar, s), 1.0, pan)
    hit("bells", "timp", t_of(bar, s), 0.35 * vel, 0.0)
    ev("clock_strike", t_of(bar, s))
    accent(t_of(bar, s), "clock_strike", "the clock strikes (deep bell)", 1.0)


def rev_tine(bar, s, midi, vel=1.0, length=None, pan=0.0):
    """a reversed music-box tine that swells INTO (bar, s)"""
    ln = length or 2 * BEAT
    x = F.music_box_reverse(midi, vel, ln)
    T["fx"].add(x, t_of(bar, s) - len(x) / SR, 1.0, pan)
    ev("reverse_tine", t_of(bar, s) - len(x) / SR)


def riser(bar, s0, bar1, s1, vel=1.0):
    t0 = t_of(bar, s0); dur = t_of(bar1, s1) - t0
    T["fx"].add(Y.riser(dur, vel, f1=5000.0), t0, 1.0, 0.0)
    ev("riser", t0)


def vib_chord(bar, s0, s1, vel=1.0, trem=0.4):
    vo = CHORD[chord_at(bar, s0)][2]
    for j, m in enumerate(vo):
        nlog("vibes", t_of(bar, s0), (s1 - s0) * S16, m, vel)
        T["vibes"].add(F.vibes(m, (s1 - s0) * S16, vel * (0.9 if j else 1.0), release=0.5,
                               trem_hz=BPM / 60 * 1.5, trem=trem), t_of(bar, s0) + j * 0.004, 1.0, (-0.5, 0.0, 0.5)[j])


def chime_chord(bar, s0, s1, vel=1.0):
    vo = CHORD[chord_at(bar, s0)][2]
    for j, m in enumerate(vo):
        T["chimes"].add(F.chime(m + 12, (s1 - s0) * S16, vel), t_of(bar, s0) + j * 0.01, 1.0, (-0.6, 0.1, 0.6)[j])


def harp_arp(bar, vel=1.0, upto=16, frm=0):
    for s in range(frm, min(16, upto), 2):
        vo = CHORD[chord_at(bar, s)][2]
        seq = [vo[0], vo[1], vo[2], vo[0] + 12, vo[2] + 12, vo[0] + 12, vo[2], vo[1]]
        nlog("harp", t_of(bar, s), S16 * 2, seq[(s // 2) % 8], vel)
        T["harp"].add(Y.harp(seq[(s // 2) % 8], S16 * 4, vel * (1.0 if s % 4 == 0 else 0.75)),
                      t_of(bar, s) + hum_t(0.002), 1.0, -0.45 + 0.9 * ((s // 2) % 8) / 7)


# =================================================================== ARRANGEMENT
def groove(b, kick=1.0, clap=0.9, clk=1.0, shk=0.55, frame=0.0, darb=0.0, snare=0.0, clk16=False, tambv=0.0,
           sleighv=0.0):
    four(b, kick)
    claps(b, clap, snare=snare)
    if clk16:
        clock_16ths(b, clk * 0.85)
    else:
        clock_8ths(b, clk)
    if shk:
        shaker16(b, shk)
    if frame:
        frame_332(b, frame)
    if darb:
        darbuka(b, darb)
    if tambv:
        tamb(b, tambv)
    if sleighv:
        sleigh(b, sleighv)


def arrange():
    reset()
    kits()
    T["wind"].add(F.wind(LENGTH + 2.0, 1.0, seed=5), 0.0, 1.0)

    # ===================================================== 0.000  INTRO -- the lullaby at once (bars 1-2)
    section(0, "intro_lullaby", "the music-box lullaby at 0.000 s, ticking clocks, a soft dombra pulse; space for "
                                "the spoken line; drum pickup into the drop at 3.529 s")
    play_hook(0, H1, mb=1.0, harp=0.45, dom=0.0)
    play_hook(1, H2, mb=1.0, harp=0.45)
    strike(0, 0, "D3", 0.55)
    accent(0.0, "hook", "first note of the lullaby hook (music box) + the clock strikes", 1.0)
    cue(0, "HOOK at 0.000 s: music box A5-F5-Bb5 | A5-F5-D5 (the lullaby chant); clock strikes; clocks tick")
    for b in (0, 1):
        clock_8ths(b, 0.75)
        bass_pat(b, "INTRO", 0.6)
    # the dombra breathes under the lullaby: soft open-fifth gallop (quiet), then louder
    dombra_gallop_chords(0, 0.35)
    dombra_gallop_chords(1, 0.55)
    four(1, 0.55, upto=8, lpf=True)
    cue(0, "soft dombra gallop on open fifths under the music box", 4)
    cue(1, "the chant one step lower (G5-E5-A5 | G5-E5-C#5); a muffled kick pulse starts", 0)
    frame_fill(1, [8, 10, 11, 12, 13, 14, 15], 0.8)
    snare_roll(1, 12, 16, 0.25, 0.8)
    rev_tine(2, 0, D6, 0.8)
    swell_into(2, 0, 0.5)
    cue(1, "PICKUP: frame-drum gallop + snare roll + reversed music box into the drop", 8)

    # ===================================================== 3.529  GROOVE (bars 3-8)
    section(2, "groove", "the drop: four-on-the-floor, clocks as hi-hats, bouncy bass; the hook on dombra + music "
                         "box; then the dombra answer riff")
    strike(2, 0, "D3", 0.8, boom=0.9); crash(2, 0, 0.6)
    accent(t_of(2), "drop", "DROP: kick, bass, clap, dombra + music box hook", 1.0)
    cue(2, "DROP at 3.529 s: kick + bouncy bass + clap; dombra and music box play the hook together")
    for i, b in enumerate(range(2, 6)):
        groove(b, 1.0, 0.85, 0.9, 0.5, frame=0.55 if b >= 4 else 0.0)
        bass_pat(b, "BOUNCE")
        play_hook(b, HOOK[i], mb=0.9, dom=0.95)
        dombra_gallop_chords(b, 0.5, pattern="chop")
    cue(3, "hook bar 2 (A7): the chant sinks a step", 0)
    cue(4, "the frame drum (dabyl) joins in 3+3+2; hook sinks again (Bb)", 0)
    cue(5, "THE JOLT: melodic-minor run E-F-G-A-B-C# up to D6, landing a beat early", 0)
    accent(t_of(5, 8), "jolt", "the jolt: run up to D6 (B natural + C#): 'wake up!'", 0.9)
    accent(t_of(5, 12), "jolt_peak", "D6 lands a beat early (anticipation)", 0.9)
    # bars 7-8: the dombra answer riff (kagys) -- music box rests, answers with two notes
    for b in (6, 7):
        groove(b, 1.0, 0.85, 1.0, 0.55, frame=0.65)
        bass_pat(b, "GALLOP")
    dombra_riff(6, [(0, D4, D3, 1.0, "d", 0), (1, None, None, 0.45, "u", 0.3), (2, D4, D3, 0.6, "d", 0),
                    (3, G4, D3, 0.95, "d", 0), (4, None, None, 0.45, "u", 0.3), (5, A4, D3, 0.6, "d", 0),
                    (6, Bb4, D3, 1.0, "d", 0), (7, A4, None, 0.5, "h", 0),
                    (8, G4, D3, 0.95, "d", 0), (9, None, None, 0.45, "u", 0.3), (10, G4, D3, 0.6, "d", 0),
                    (11, F4, D3, 0.9, "d", 0), (12, None, None, 0.45, "u", 0.3), (13, G4, D3, 0.6, "d", 0),
                    (14, D4, D3, 0.95, "d", 0), (15, None, None, 0.45, "u", 0.3)])
    dombra_riff(7, [(0, F4, F3, 1.0, "d", 0), (1, None, None, 0.45, "u", 0.3), (2, F4, F3, 0.6, "d", 0),
                    (3, Bb4, F3, 0.95, "d", 0), (4, None, None, 0.45, "u", 0.3), (5, A4, F3, 0.6, "d", 0),
                    (6, G4, F3, 0.95, "d", 0), (7, None, None, 0.45, "u", 0.3),
                    (8, A4, E3, 1.0, "d", 0), (9, None, None, 0.5, "u", 0), (10, A4, E3, 0.7, "d", 0),
                    (11, A4, E3, 0.75, "d", 0), (12, Cs5, E3, 1.0, "d", 0), (13, None, None, 0.5, "u", 0),
                    (14, E5, E3, 1.0, "d", 0), (15, None, None, 0.55, "u", 0)])
    for b in (6, 7):
        dombra_gallop_chords(b, 0.55, pattern="332")
    play_hook(6, [(14, 1, D6, "acc"), (15, 1, Bb5, "")], mb=0.8, log=False)
    play_hook(7, [(6, 1, Bb5, "acc"), (7, 1, G5, ""), (14, 1, A5, "acc"), (15, 1, Cs6, "")], mb=0.8, log=False)
    cue(6, "DOMBRA ANSWER RIFF (kagys strumming): D-G-Bb | G-F-D over Gm; music box answers D6-Bb5", 0)
    cue(7, "riff climbs A-C#-E over A7; music box answers; tom fill into the next section", 8)
    tom_fill(7, [12, 13, 14, 15], 0.75)
    accent(t_of(6), "riff", "dombra answer riff", 0.8)

    # ===================================================== 14.118  VARIATIONS (bars 9-16)
    section(8, "variations", "the hook with counter-melodies (dombra counter-gallop, harp, glockenspiel), stronger "
                             "percussion (darbuka, snare), then the second tune: THE GALLOP")
    crash(8, 0, 0.55)
    cue(8, "VARIATIONS: hook on music box + glockenspiel sparkle; the dombra switches to the counter-gallop; "
           "darbuka joins")
    for i, b in enumerate(range(8, 12)):
        groove(b, 1.0, 0.9, 1.0, 0.55, frame=0.55, darb=0.5, snare=0.35)
        bass_pat(b, "GALLOP" if i % 2 else "BOUNCE")
        play_hook(b, HOOK[i], mb=1.0, glock=0.35 if i % 2 == 0 else 0.0, harp=0.35)
        dombra_line(b, COUNTER[i], 0.9, tr=0, lst=DOM, fill=False)
        dombra_gallop_chords(b, 0.45, pattern="chop")
    cue(9, "harp doubles the chant an octave below; bass gallops", 0)
    cue(10, "glockenspiel sparkles on the music box", 0)
    cue(11, "the jolt again, with the counter-gallop climbing A-B-C# to D", 0)
    snare_roll(11, 8, 16, 0.2, 0.75)
    accent(t_of(11, 8), "build", "snare roll into the second tune", 0.7)
    # bars 13-16: THE GALLOP (second tune): dombra lead, music box answers in the gaps
    cue(12, "SECOND TUNE 'THE GALLOP' on the lead dombra (da-di-di horse rhythm); music box answers each bar", 0)
    accent(t_of(12), "theme_b", "second tune: the gallop", 0.9)
    crash(12, 0, 0.45)
    answers = [[(13, 1, Bb5, "acc"), (14, 2, A5, "")], [(13, 1, F5, "acc"), (14, 2, D6, "")],
               [(13, 1, D6, "acc"), (14, 2, C6, "")], [(13, 1, Cs6, "acc"), (14, 2, E6, "")]]
    for i, b in enumerate(range(12, 16)):
        groove(b, 1.0, 0.95, 1.0, 0.6, frame=0.6, darb=0.6, snare=0.45, clk16=(i >= 2), sleighv=0.35)
        bass_pat(b, "GALLOP")
        dombra_line(b, GALLOP[i], 1.0, tr=-12, lst=DOM, fill=False)
        play_hook(b, answers[i], mb=0.85, log=False, glock=0.3)
        dombra_gallop_chords(b, 0.5, pattern="gallop")
        ev("gallop_bar", t_of(b))
    cue(13, "gallop bar 2 (Dm); the music box answers F5-D6", 0)
    cue(14, "the clocks double to 16ths (tick + pocket watch)", 0)
    cue(15, "gallop climbs over A7; tom fill; the clocks speed up...", 0)
    tom_fill(15, [8, 10, 12, 13, 14, 15], 0.7)
    rev_tine(16, 0, A5, 0.9, length=4 * BEAT)
    swell_into(16, 0, 0.45)

    # ===================================================== 28.235  THE DREAM (bars 17-24)
    section(16, "dream", "falling asleep without stopping: the same lullaby turns B-flat major-7 (the dream), the "
                         "music box warps (tape wow), vibraphone tremolo, reversed tines, clocks tick at three "
                         "different speeds; the kick never stops")
    strike(16, 0, "D3", 0.7, shift=-4.0, boom=0.6)
    accent(t_of(16), "dream", "THE DREAM: the lullaby in B-flat major-7, warped music box", 1.0)
    cue(16, "THE DREAM at 28.235 s: same chant notes over Bbmaj7 (now sweet), the music box warps; vibraphone "
            "tremolo; the clock strikes low")
    dream_hook = [H1, H2_MAJ, H3, H4_SLEEP]
    for i, b in enumerate(range(16, 20)):
        four(b, 0.95)
        claps(b, 0.7)
        clock_8ths(b, 0.75)
        # the second and third clock: dotted-8th pocket watch and a slow mantel clock (polyrhythm)
        for k in range(6):
            s = (k * 3 + i * 4) % 16
            clock(b, [s], 0.5, kinds=("pocket",), pan=(0.6,), swing=False)
        clock(b, [0, 8], 0.7, kinds=("mantel",), pan=(-0.6,), swing=False)
        shaker16(b, 0.35)
        frame_332(b, 0.35)
        bass_pat(b, "DREAM", 0.95)
        play_hook(b, dream_hook[i], mb=0.95, trk="mbox_dream", wobble=14.0, vib=0.45, vib_tr=-12)
        dombra_gallop_chords(b, 0.45, pattern="trem")
        rev_tine(b + 1, 0, CHORD[chord_at(b + 1, 0)][2][2] + 12, 0.5, length=2 * BEAT, pan=-0.3)
    cue(17, "C major: the dream brightens; reversed tines breathe into every bar", 0)
    cue(18, "a pocket watch (dotted 8ths) and a mantel clock (half notes) tick against the beat", 0)
    cue(19, "the chant falls asleep instead of jolting: A-G-F-E-D-C#", 0)
    accent(t_of(19), "falling", "the jolt falls asleep (descending)", 0.7)
    # bars 21-24: the deep dream: the dombra plays the lullaby low and slow, the ocarina floats, then the build
    cue(20, "DEEP DREAM: the dombra takes the lullaby, low; the ocarina (steppe flute) floats above", 0)
    accent(t_of(20), "deep_dream", "deep dream: dombra lullaby, ocarina", 0.8)
    deep = [H1, H3, [(s, l, m - 2 if m in (A5, D5) else m, o) for s, l, m, o in H3],   # E-flat colour
            [(0, 3, Bb5, "acc"), (3, 3, A5, ""), (6, 2, G5, ""), (8, 3, Cs5, "acc"), (11, 3, E5, ""), (14, 2, A5, "")]]
    oca_line = [[(0, 16, D5, "long")], [(0, 8, Bb4, "long"), (8, 8, D5, "long")], [(0, 16, Eb5, "long")],
                [(0, 8, Cs5, "long"), (8, 8, E5, "long")]]
    for i, b in enumerate(range(20, 24)):
        four(b, 1.0)
        claps(b, 0.75, snare=0.25 if i >= 2 else 0.0)
        clock_16ths(b, 0.7 + 0.1 * i)
        for k in range(6):
            s = (k * 3 + i * 4) % 16
            clock(b, [s], 0.45, kinds=("pocket",), pan=(0.6,), swing=False)
        shaker16(b, 0.4 + 0.08 * i)
        frame_332(b, 0.45 + 0.1 * i)
        bass_pat(b, "DREAM" if i < 2 else "GALLOP", 0.95)
        dombra_line(b, deep[i], 0.85, tr=-12, lst=DOM)
        play_hook(b, deep[i], mb=0.45, trk="mbox_dream", wobble=22.0, log=False, mb_pan=-0.35,
                  upto=8 if b == 23 else None)
        play_hook(b, oca_line[i], mb=0.0, oca=0.42, oca_tr=0, log=False)
        vib_chord(b, 0, 16, 0.35)
    cue(21, "Gm7: the pocket watch and the 16th clocks overlap", 0)
    cue(22, "E-flat major (Neapolitan): the darkest, most surreal chord; snare joins the clap", 0)
    accent(t_of(22), "eb", "E-flat (Neapolitan): the nightmare inside the dream", 0.8)
    cue(23, "A7b9 build: snare roll, riser, the clocks race; at beat 3 everything stops except the kick and "
            "the clocks...", 0)
    snare_roll(23, 0, 8, 0.2, 0.9)
    riser(22, 0, 24, 0, 0.7)
    gap(23, 8, 16, keep=("kick", "clock", "fx", "bells", "wind", "mbox", "snare"))
    play_hook(23, [(8, 1, A5, "acc"), (9, 1, Bb5, ""), (10, 1, A5, ""), (11, 1, Bb5, ""), (12, 1, A5, "acc"),
                   (13, 1, Cs6, ""), (14, 1, E6, ""), (15, 1, G6, "")], mb=0.8, log=False)
    clock(23, [8, 9, 10, 11, 12, 13, 14, 15], 0.8, kinds=("tick", "tock"), swing=False)
    rev_tine(24, 0, D6, 1.0, length=4 * BEAT)
    swell_into(24, 0, 0.6)
    accent(t_of(23, 8), "wake", "the clocks race alone: the music box spins up A-Bb-A-Bb-A-C#-E-G", 0.9)

    # ===================================================== 42.353  RETURN (bars 25-32)
    section(24, "return", "WAKE UP: the hook returns with everything -- music box + dombra unison + harp + "
                          "glockenspiel, rhythm dombra, darbuka, tambourine; then the hook and the gallop together")
    strike(24, 0, "D3", 1.0, boom=1.0); crash(24, 0, 0.75)
    accent(t_of(24), "return", "RETURN: full hook, richest instrumentation", 1.0)
    cue(24, "RETURN at 42.353 s: the hook on music box + dombra + harp + glockenspiel; full percussion")
    for i, b in enumerate(range(24, 28)):
        groove(b, 1.05, 0.95, 1.0, 0.6, frame=0.6, darb=0.55, snare=0.45, tambv=0.4)
        bass_pat(b, "BOUNCE" if i % 2 == 0 else "GALLOP", 1.0)
        play_hook(b, HOOK[i], mb=1.0, dom=1.0, harp=0.4, glock=0.3)
        dombra_gallop_chords(b, 0.6, pattern="gallop")
    cue(25, "rhythm dombra gallops on open fifths under the hook", 0)
    cue(26, "glockenspiel + harp shimmer on the sinking chant", 0)
    cue(27, "the jolt (D6) with the whole band", 0)
    tom_fill(27, [12, 13, 14, 15], 0.8)
    # bars 29-32: the hook (music box + glock) AND the counter-gallop (dombra) together; ocarina descant
    cue(28, "BOTH TUNES AT ONCE: music box sings the hook, the dombra gallops the counter-melody, ocarina descant",
        0)
    accent(t_of(28), "counterpoint", "hook + gallop together", 0.9)
    crash(28, 0, 0.5)
    desc = [[(0, 8, D5, "long"), (8, 8, F5, "long")], [(0, 8, E5, "long"), (8, 8, G5, "long")],
            [(0, 8, F5, "long"), (8, 8, D5, "long")], [(0, 8, E5, "long"), (8, 8, Cs5, "long")]]
    for i, b in enumerate(range(28, 32)):
        groove(b, 1.05, 1.0, 1.0, 0.6, frame=0.65, darb=0.6, snare=0.5, clk16=True, tambv=0.45, sleighv=0.3)
        bass_pat(b, "PEAK", 1.0)
        play_hook(b, HOOK[i], mb=1.0, glock=0.35, harp=0.35)
        dombra_line(b, COUNTER[i], 1.0, tr=0, lst=DOM, fill=False)
        play_hook(b, desc[i], mb=0.0, oca=0.35, oca_tr=0, log=False)
        dombra_gallop_chords(b, 0.55, pattern="332")
    cue(29, "pocket-watch 16ths, sleigh-bell jingles (asatayak)", 0)
    cue(30, "the counter-gallop rises Bb-A-G", 0)
    cue(31, "the jolt climbs into the finale; snare roll + riser", 0)
    snare_roll(31, 8, 16, 0.25, 1.0)
    riser(31, 0, 32, 0, 0.6)
    rev_tine(32, 0, A5, 0.8, length=2 * BEAT)

    # ===================================================== 56.471  FINALE (bars 33-36)
    section(32, "finale", "explosive final variation: the chant in double-time 16ths on music box + dombra, the jolt "
                          "in even 8ths to D6, the last strike; the last bar hands the lullaby back to bar 1")
    strike(32, 0, "D3", 1.0, boom=1.0); crash(32, 0, 0.8)
    accent(t_of(32), "finale", "FINALE: the chant in double-time 16ths", 1.0)
    cue(32, "FINALE at 56.471 s: the chant in double-time 16ths (music box + dombra + glockenspiel)")
    fin = [H1_DIM, H3_DIM, H4_FINAL]
    for i, b in enumerate(range(32, 35)):
        groove(b, 1.1, 1.0, 1.0, 0.65, frame=0.7, darb=0.65, snare=0.55, clk16=True, tambv=0.5, sleighv=0.35)
        bass_pat(b, "PEAK", 1.0)
        play_hook(b, fin[i], mb=1.0, dom=1.0, glock=0.35, harp=0.35)
        dombra_gallop_chords(b, 0.6, pattern="gallop")
    cue(33, "B-flat: the sinking chant in 16ths", 0)
    cue(34, "THE LAST JOLT: E-F-G-A-B-C# in 8ths up to D6 with the whole band", 0)
    accent(t_of(34, 12), "jolt_peak", "the last D6", 1.0)
    tom_fill(34, [8, 10, 12, 13, 14, 15], 0.85)
    # last bar: the resolution hit, then the lullaby hands over to bar 1 (loop)
    strike(35, 0, "D3", 1.0, boom=0.9); crash(35, 0, 0.7)
    four(35, 1.1, upto=8)
    claps(35, 1.0, steps=(4,), snare=0.6)
    clock_8ths(35, 0.9)
    shaker16(35, 0.5, upto=8)
    frame_332(35, 0.6, upto=8)
    bass_notes(35, [(0, 4, D2, 1.0, False), (4, 2, D3, 0.8, True), (6, 2, D2, 0.85, True)])
    play_hook(35, END, mb=1.0, dom=1.0, harp=0.5, glock=0.35)
    play_hook(35, [(8, 2, A5, "acc"), (10, 2, G5, ""), (12, 2, E5, ""), (14, 2, Cs5, "")], mb=0.85, log=False)
    four(35, 0.6, frm=8, lpf=True)
    accent(t_of(35), "resolve", "THE RESOLUTION: D minor, the clock strikes", 1.0)
    cue(35, "ENDING at 61.765 s: D-minor strike; the kick fades to a muffled pulse; the music box plays "
            "A-G-E-C# -> loops into the hook at 0.000 s", 0)
    accent(t_of(35, 8), "loop_pickup", "music-box pickup A-G-E-C# leading back to bar 1", 0.6)

    render_lines()
    return T


# ------------------------------------------------------------------ continuous instruments
def _split(items, gap_s):
    items = sorted(items, key=lambda q: q["t"] if isinstance(q, dict) else q[0])
    return items


def render_lines():
    # lead dombra: one physical-model phrase for the whole song (strings ring through), centre-right
    for part, lst in (("dombra_lead", DOM), ("dombra_rhythm", DOM2)):
        cur = {"top": A3, "bot": D3}
        for e in sorted(lst, key=lambda e: e["t"]):
            for k in ("bot", "top"):
                if e.get(k) is not None:
                    cur[k] = e[k]
            ln = 0.06 if e.get("mute") else S16 * 1.8
            if e["dir"] in ("d", "u", "t"):
                nlog(part, e["t"], ln, cur["top"], e["v"])
            if e["dir"] in ("d", "u", "b"):
                nlog(part, e["t"], ln, cur["bot"], e["v"] * 0.9)
    for (t, d, m, v, sl) in BASSN:
        nlog("bass", t, d, m, v)
    if DOM:
        evs = sorted(DOM, key=lambda e: e["t"])
        y = F.dombra_phrase(evs, LENGTH, tuning=(D3, A3), seed=11, spread_ms=6.0)
        T["dombra"].add(y, 0.0, 1.0)
    if DOM2:
        evs = sorted(DOM2, key=lambda e: e["t"])
        y = F.dombra_phrase(evs, LENGTH, tuning=(D3, A3), seed=23, spread_ms=9.0, bright=0.85)
        # rhythm dombra: wide (two takes: a second, slightly later take on the right)
        y2 = F.dombra_phrase([dict(e, t=e["t"] + 0.009) for e in evs], LENGTH, tuning=(D3, A3), seed=37,
                             spread_ms=10.0, bright=0.8)
        st = np.stack([y[:, 0] * 0.9 + y[:, 1] * 0.3, y2[:, 0] * 0.3 + y2[:, 1] * 0.9], 1)
        T["dombra2"].add(st, 0.0, 1.0)
    # bass: monophonic phrases (slides connect)
    items = sorted(BASSN, key=lambda q: q[0])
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
        y = Y.slide_bass(notes, tot, vel=1.0, glide_ms=30)
        T["bass"].add(y, t0, 1.0, 0.0)
