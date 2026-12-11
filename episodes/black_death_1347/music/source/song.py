"""
THE BLACK DEATH (1347-1351) -- original soundtrack: score and arrangement.

136 BPM, 4/4, D minor (natural/harmonic, Phrygian Eb in the dark section), 51 bars = 90.000 s exactly.

THE HOOK -- "The Bell Cascade" (hurdy-gurdy)
  bar 1  A5-F5  G5-E5  F5-D5  Bb5-A5     falling thirds in a dotted gallop (3+1 per beat): church bells ringing
         Dm     C      Bb     A          down the changes; the last pair leaps UP a minor sixth and sighs Bb->A
                                         (b9 over the dominant: the tragic turn)
  bar 2  D5 . . A4 . . D5 . | . . . . F5 . G5 .      "the toll": ding-dong-ding (falling fourth), then the climb back
  answer D6-Bb5 C6-A5 Bb5-G5 E5-C#5 | D5 A4 D5        the same cascade a third higher, falling into the leading tone
         Bb     F/A   Gm     A
  Bass under the call walks the lament tetrachord D-C-Bb-A one chord per beat; under the answer Bb-A-G-A.
  Flute (recorder) response in the gap of every toll bar: "dee-dle-dah" D6-C6-A5.
  Dark section: E -> Eb in the cascade (Cm instead of C) and the toll slips up a semitone onto Eb (bII).

Notes are (step, length, midi) on the 16th grid; gs = bar * 16 + step.
"""
import numpy as np

import engine as E
import bd_inst as B
from engine import SR

TITLE = "The Black Death"
BPM = 136.0
BEAT = 60.0 / BPM
S16 = BEAT / 4
BAR = 4 * BEAT
NBARS = 51
DURATION = 90.0
N = int(round(DURATION * SR))
SWING = 0.53


def ts(gs):
    gs = float(gs)
    pair = np.floor(gs / 2); r = gs - 2 * pair
    frac = r * SWING if r <= 1 else SWING + (r - 1) * (1 - SWING)
    return (pair + frac) * 2 * S16


def at(bar, step=0):
    return bar * 16 + step


def dur(gs, length):
    return ts(gs + length) - ts(gs)


# ============================================================================ harmony
# chord -> (bass root midi, chord tones for pads / strums)
CH = {
    "Dm": (38, [50, 57, 62, 65]), "C": (36, [48, 55, 60, 64]), "Bb": (34, [46, 53, 58, 62]),
    "A": (33, [45, 52, 57, 61]), "A7": (33, [45, 52, 55, 61]), "F/A": (33, [45, 53, 57, 60]),
    "Gm": (31, [43, 50, 55, 58]), "F": (41, [53, 57, 60, 65]), "Cm": (36, [48, 55, 60, 63]),
    "Eb": (39, [51, 58, 63, 67]), "Dm/F": (41, [53, 57, 62, 65]),
}

# ============================================================================ themes
CASC_CALL = [(0, 3, 81), (3, 1, 77), (4, 3, 79), (7, 1, 76), (8, 3, 77), (11, 1, 74), (12, 2, 82), (14, 2, 81)]
CASC_ANS = [(0, 3, 86), (3, 1, 82), (4, 3, 84), (7, 1, 81), (8, 3, 82), (11, 1, 79), (12, 2, 76), (14, 2, 73)]
CASC_DARK = [(s, l, 75 if m == 76 else m) for s, l, m in CASC_CALL]
CASC_PEAK = CASC_ANS[:6] + [(12, 2, 81), (14, 2, 85)]          # climax answer: climbs A5-C#6 into D6
CH_CALL = ["Dm", "C", "Bb", "A"]
CH_ANS = ["Bb", "F/A", "Gm", "A"]
CH_DARK = ["Dm", "Cm", "Bb", "A"]


def toll(root):
    return [(0, 3, root), (3, 3, root - 5), (6, 2, root)]


PICK_CALL = [(12, 2, 77), (14, 2, 79)]          # F5 G5 -> A5
PICK_ANS = [(12, 2, 81), (14, 2, 84)]           # A5 C6 -> D6
FLUTE_RESP = [(8, 1, 86), (9, 1, 84), (10, 2, 81)]     # dee-dle-dah

B_CLIMB1 = [(0, 3, 74), (3, 1, 77), (4, 3, 76), (7, 1, 79), (8, 3, 77), (11, 1, 81), (12, 2, 79), (14, 2, 82)]
B_CLIMB2 = [(0, 3, 77), (3, 1, 81), (4, 3, 79), (7, 1, 82), (8, 3, 81), (11, 1, 84), (12, 2, 82), (14, 2, 86)]
CH_B1 = ["Dm", "C", "F", "Gm"]
CH_B2 = ["Dm", "Gm", "F", "Bb"]

# ============================================================================ tracks
SPEC = {  # name: (pan, room, plate, hall, stem)
    "kick": (0, 0, 0, 0, "drums"), "clap": (0.04, 0.06, 0.16, 0, "drums"), "snare": (-0.06, 0.1, 0.08, 0, "drums"),
    "tom": (0, 0.14, 0, 0.05, "drums"), "cym": (0, 0.1, 0, 0.08, "drums"),
    "riq": (0.36, 0.06, 0.04, 0, "percussion"), "shaker": (-0.5, 0.05, 0, 0, "percussion"),
    "frame": (-0.22, 0.1, 0, 0.03, "percussion"), "tamb": (0.48, 0.07, 0.03, 0, "percussion"),
    "darb": (0.25, 0.09, 0.02, 0.02, "percussion"), "bdrum": (0, 0.08, 0, 0.12, "percussion"),
    "bass": (0, 0, 0, 0, "bass"), "sub": (0, 0, 0, 0, "bass"),
    "gurdy": (0.0, 0.12, 0.1, 0.06, "lead"), "gurdy_lo": (-0.18, 0.12, 0.06, 0.04, "lead"),
    "lute_lead": (0.22, 0.12, 0.06, 0.05, "lead"),
    "fiddle": (0.32, 0.14, 0.1, 0.06, "strings"), "fiddle2": (-0.42, 0.14, 0.1, 0.06, "strings"),
    "flute": (0.3, 0.16, 0.12, 0.12, "flute"), "descant": (-0.3, 0.16, 0.1, 0.12, "flute"),
    "bell_big": (0.0, 0.05, 0, 0.55, "bells"), "bell_toll": (-0.12, 0.08, 0.04, 0.35, "bells"),
    "carillon": (0.18, 0.1, 0.08, 0.25, "bells"),
    "organ": (0, 0.2, 0.04, 0.25, "harmony"), "drone": (0, 0.18, 0, 0.1, "harmony"),
    "lute": (-0.36, 0.12, 0.05, 0.05, "harmony"),
    "fx": (0, 0.1, 0, 0.3, "fx"), "boom": (0, 0.05, 0, 0.1, "fx"),
}
STEMS = ["drums", "percussion", "bass", "lead", "strings", "flute", "bells", "harmony", "fx"]
T = {}
SECTIONS = []      # (bar, name, description)
ACCENTS = []       # (time, kind, text)
EVENTS = []        # dict(t, layer, midi, vel, dur, bar, step)
MIDI_NOTES = []    # (layer, t, dur, midi, vel) for the arrangement MIDI


class STrack(E.Track):
    def __init__(self, n, pan, room, plate, hall, stem):
        super().__init__(n, pan, room, plate, stem)
        self.hall = hall

    def add_st(self, x, t, pan=None, gain=1.0):
        """stereo sample with balance panning"""
        p = self.pan if pan is None else pan
        gl, gr = np.cos((p + 1) * np.pi / 4) * 1.4142, np.sin((p + 1) * np.pi / 4) * 1.4142
        y = x * np.array([gl, gr])[None, :]
        self.add(y, t, gain=gain)


def reset():
    T.clear(); SECTIONS.clear(); ACCENTS.clear(); EVENTS.clear(); MIDI_NOTES.clear()
    E.reseed(1347); B.reseed(1347)
    for k, (p, r, pl, h, st) in SPEC.items():
        T[k] = STrack(N, p, r, pl, h, st)


def ev(layer, gs, midi=None, vel=1.0, length=None, label=None):
    t = ts(gs)
    d = dur(gs, length) if length else None
    EVENTS.append(dict(t=round(t, 4), layer=layer, midi=midi, vel=round(float(vel), 3),
                       dur=None if d is None else round(d, 4), bar=int(gs // 16) + 1, step=int(gs % 16),
                       **({"label": label} if label else {})))
    if midi is not None and d is not None:
        MIDI_NOTES.append((layer, t, d, midi, vel))


def section(bar, name, txt):
    SECTIONS.append((bar, name, txt))
    ACCENTS.append((ts(at(bar)), "section", name))


def accent(gs, kind, text):
    ACCENTS.append((ts(gs), kind, text))


def vel_of(step, base):
    s = step % 16
    return base * (1.0 if s in (0, 8) else 0.95 if s in (4, 12) else 0.9 if s % 2 == 0 else 0.84)


def chord_at(bar):
    return CHORDS.get(bar, ["Dm"] * 4)


CHORDS = {}       # bar -> 4 chords (one per beat); filled by the arrangement

# ============================================================================ players
GURDY_PHRASES = {"gurdy": [], "gurdy_lo": []}     # collected, rendered as continuous lines later


def lead(gs0, notes, vel=1.0, tr=0, gurdy=True, lo=False, lute=False, fiddle=False, carillon=False,
         flute=False, fid_oct=0, car_oct=0, layer_note="lead"):
    for s, l, m in notes:
        g = gs0 + s
        t = ts(g); d = dur(g, l)
        v = vel_of(g, vel)
        mm = m + tr
        if gurdy:
            GURDY_PHRASES["gurdy"].append((t + E.hum(0.002), d * 0.96, mm, v))
            ev("gurdy", g, mm, v, l)
        if lo:
            GURDY_PHRASES["gurdy_lo"].append((t + 0.006 + E.hum(0.002), d * 0.94, mm, v * 0.9))
        if lute:
            T["lute_lead"].add(B.lute2(mm, d * 1.05, v * 1.0), t + E.hum(0.003))
            ev("lute_lead", g, mm, v, l)
        if fiddle:
            T["fiddle"].add(B.fiddle_clean(mm + 12 * fid_oct, d * 0.97, v, spic=l <= 1), t + 0.008 + E.hum(0.003))
            ev("fiddle", g, mm + 12 * fid_oct, v, l)
        if carillon:
            T["carillon"].add(B.carillon(mm + 12 * car_oct, v), t + E.hum(0.002))
            ev("carillon", g, mm + 12 * car_oct, v, l)
        if flute:
            r = B.SMP.recorder(mm, d * 0.92, v)
            if r is not None:
                T["flute"].add_st(r, t + E.hum(0.003))
            ev("flute", g, mm, v, l)


def flute_resp(gs0, notes=FLUTE_RESP, vel=0.9, tr=0, trk="flute"):
    for s, l, m in notes:
        g = gs0 + s
        t = ts(g); d = dur(g, l)
        r = B.SMP.recorder(m + tr, d * (0.9 if l <= 1 else 0.95), vel_of(g, vel))
        if r is not None:
            T[trk].add_st(r, t + E.hum(0.003))
        ev(trk, g, m + tr, vel, l)


def bells_toll(bar, root=62, vel=1.0, big=True):
    """the toll motif on real tuned bells: root, a fourth below, root (3+3+2)"""
    for s, m, v in ((0, root, 1.0), (3, root - 5, 0.82), (6, root, 0.92)):
        g = at(bar, s)
        T["bell_toll"].add_st(B.church_bell(m, vel * v, length=3.4, size=0.6, strike_layer=False), ts(g))
        ev("bell_toll", g, m, vel * v, 2)
    if big:
        big_bell(at(bar), root - 12, vel)


def big_bell(gs, midi=50, vel=1.0, length=7.0):
    T["bell_big"].add_st(B.church_bell(midi, vel, length=length, size=1.3), ts(gs))
    ev("bell_big", gs, midi, vel, 16)
    accent(gs, "bell", f"church bell {midi}")


def chords(bar, chs):
    CHORDS[bar] = list(chs)


# ---------------------------------------------------------------------------- bass
def bass_bounce(bar, vel=1.0, pops=True):
    chs = chord_at(bar)
    for beat, ch in enumerate(chs):
        r = CH[ch][0]
        g = at(bar, beat * 4 + 2)
        T["bass"].add(E.deep_bass(r, dur(g, 1) * 1.55, vel * (1.0 if beat % 2 == 0 else 0.93)), ts(g) + E.hum(0.002))
        ev("bass", g, r, vel, 1)
        if pops and beat in (0, 2):
            g2 = at(bar, beat * 4 + 3)
            T["bass"].add(E.deep_bass(r + 12, dur(g2, 1) * 0.8, vel * 0.62, pop=True), ts(g2) + E.hum(0.002))
            ev("bass", g2, r + 12, vel * 0.62, 1)
    # same-chord bars: walk to the fifth on the last 16th
    if len(set(chs)) == 1:
        r = CH[chs[0]][0]
        g = at(bar, 15)
        T["bass"].add(E.deep_bass(r + 7, dur(g, 1) * 0.8, vel * 0.6, pop=True), ts(g))
        ev("bass", g, r + 7, vel * 0.6, 1)


def bass_drive(bar, vel=1.0):
    """drop 2 / climax: gliding growl sub per beat + rolling offbeat 16ths"""
    chs = chord_at(bar)
    t0 = ts(at(bar))
    pts = [(ts(at(bar, b * 4)) - t0, CH[ch][0]) for b, ch in enumerate(chs)]
    T["sub"].add(E.growl_bass(pts, BAR - 0.01, vel * 0.8, gtime=0.03), t0)
    for b, ch in enumerate(chs):
        r = CH[ch][0]
        for s, v, o in ((1, 0.5, 0), (2, 0.95, 0), (3, 0.62, 12)):
            g = at(bar, b * 4 + s)
            T["bass"].add(E.deep_bass(r + o, dur(g, 1) * 0.85, vel * v, pop=o > 0), ts(g) + E.hum(0.0015))
            ev("bass", g, r + o, vel * v, 1)


def bass_dark(bar, vel=1.0):
    """dark section: legato gliding bass that slides between the chord roots + offbeat pops"""
    chs = chord_at(bar)
    t0 = ts(at(bar))
    pts = [(ts(at(bar, b * 4)) - t0, CH[ch][0]) for b, ch in enumerate(chs)]
    T["sub"].add(E.growl_bass(pts, BAR - 0.01, vel, gtime=0.05), t0)
    for b, ch in enumerate(chs):
        r = CH[ch][0]
        g = at(bar, b * 4 + 2)
        T["bass"].add(E.deep_bass(r + 12, dur(g, 1) * 0.9, vel * 0.55, pop=True), ts(g))
        ev("bass", g, r, vel, 1)


# ---------------------------------------------------------------------------- drums
def groove(bar, level=1, kick=True, clap=True, riq=True, shaker=False, tamb=False, frame=False, darb=False,
           skip_beats=()):
    for beat in range(4):
        if beat in skip_beats:
            continue
        g = at(bar, beat * 4)
        if kick:
            T["kick"].add(E.club_kick(1.0 if beat % 2 == 0 else 0.95, long=True), ts(g))
            ev("kick", g, None, 1.0)
        if clap and beat in (1, 3):
            c = B.perc("clap", 0.6 + 0.1 * level, maxlen=0.35)
            T["clap"].add_st(c, ts(g) - 0.002)
            s = B.perc("rope_snare_hi" if level >= 2 else "rope_snare", 0.42 + 0.1 * level, maxlen=0.4)
            T["snare"].add_st(s, ts(g) + E.hum(0.002))
            ev("clap", g, None, 1.0)
        if riq:
            g2 = at(bar, beat * 4 + 2)
            T["riq"].add(E.riq(0.9 if level < 2 else 1.0), ts(g2) + E.hum(0.003))
            ev("riq", g2, None, 0.9)
    for s in range(16):
        g = at(bar, s)
        if any(s // 4 == b for b in skip_beats):
            continue
        if shaker:
            T["shaker"].add(E.shaker(vel_of(s, 0.75) * E.rng.uniform(0.85, 1.1)), ts(g) + E.hum(0.003))
        if tamb and s % 2 == 1:
            t = B.perc("tamb" if s % 4 == 3 else "tamb2", (0.32 if s % 4 == 1 else 0.24) * E.rng.uniform(0.85, 1.1),
                       maxlen=0.25)
            T["tamb"].add_st(t, ts(g) + E.hum(0.003))
    if frame:      # muted frame drum on the 'a' of beats 2 and 4 + open hit on the 'e' of beat 3
        for s, nm, v in ((7, "frame_mute", 0.5), (9, "frame_open", 0.42), (15, "frame_mute", 0.55)):
            if s // 4 in skip_beats:
                continue
            T["frame"].add_st(B.perc(nm, v, maxlen=0.5), ts(at(bar, s)) + E.hum(0.003))
            ev("frame", at(bar, s), None, v)
    if darb:       # doum . . tek . tek doum . | doum . tek . tek . ka ka  (the organic medieval layer)
        pat = ((0, "darb_doum", 0.55), (3, "darb_tek", 0.4), (5, "darb_tek", 0.36), (6, "darb_doum", 0.5),
               (8, "darb_doum", 0.5), (10, "darb_tek", 0.42), (12, "darb_tek", 0.36), (14, "darb_ka", 0.3),
               (15, "darb_ka", 0.26))
        for s, nm, v in pat:
            if s // 4 in skip_beats:
                continue
            T["darb"].add_st(B.perc(nm, v * E.rng.uniform(0.9, 1.08), maxlen=0.4), ts(at(bar, s)) + E.hum(0.003))
            ev("darb", at(bar, s), None, v)


def fill(bar, kind="snare", start=12):
    if kind == "snare":
        for k, s in enumerate(range(start, 16)):
            T["snare"].add_st(B.perc("rope_snare_hi", 0.3 + 0.1 * k, maxlen=0.3), ts(at(bar, s)))
        accent(at(bar, start), "fill", "rope-snare fill")
    elif kind == "tom":
        for k, (s, p) in enumerate(((8, 150), (10, 130), (12, 112), (13, 100), (14, 90), (15, 80))):
            T["tom"].add(E.tom(p, 0.55 + 0.07 * k), ts(at(bar, s)))
        accent(at(bar, 8), "fill", "tom fill")
    elif kind == "frame":
        for k, s in enumerate(range(start, 16)):
            T["frame"].add_st(B.perc("frame_open" if s % 2 == 0 else "frame_small", 0.35 + 0.08 * k, maxlen=0.4),
                              ts(at(bar, s)))
        accent(at(bar, start), "fill", "frame-drum pickup")
    elif kind == "darb":
        for k, s in enumerate(range(start, 16)):
            T["darb"].add_st(B.perc("darb_tek" if s % 2 else "darb_doum", 0.35 + 0.07 * k, maxlen=0.3), ts(at(bar, s)))
        accent(at(bar, start), "fill", "darbuka fill")


def impact(bar, vel=1.0, crash=True, bell=50):
    g = at(bar)
    T["boom"].add(E.boom(vel * 0.9), ts(g))
    T["bdrum"].add_st(B.perc("bass_drum", vel * 0.8, maxlen=1.2), ts(g))
    if crash:
        T["cym"].add(E.crash(2.0, 0.7 * vel), ts(g))
    if bell:
        big_bell(g, bell, vel)
    accent(g, "impact", f"impact bar {bar + 1}")


def swell_into(bar, beats=2, midi=62):
    d = beats * BEAT
    T["fx"].add_st(B.rev_swell(midi, d, 0.9), ts(at(bar)) - d)
    accent(at(bar) - beats * 4, "swell", f"reverse-bell swell into bar {bar + 1}")


# ---------------------------------------------------------------------------- harmony layers
def organ_bar(bar, vel=0.6, per_beat=False, stop="8'"):
    chs = chord_at(bar)
    if per_beat:
        groups = [(b, 1, ch) for b, ch in enumerate(chs)]
    else:  # merge equal neighbours
        groups = []
        for b, ch in enumerate(chs):
            if groups and groups[-1][2] == ch:
                groups[-1] = (groups[-1][0], groups[-1][1] + 1, ch)
            else:
                groups.append((b, 1, ch))
    for b, nb, ch in groups:
        g = at(bar, b * 4)
        d = dur(g, nb * 4) * 0.98
        for m in CH[ch][1]:
            y = B.SMP.organ(m, d, vel, stop)
            if y is not None:
                T["organ"].add_st(y, ts(g) + E.hum(0.002))
        ev("organ", g, CH[ch][1][0], vel, nb * 4, label=ch)


def lute_chops(bar, vel=0.8):
    for b, ch in enumerate(chord_at(bar)):
        g = at(bar, b * 4 + 2)
        ms = [m + 12 for m in CH[ch][1][:3]]
        T["lute"].add(E.strum(ms, dur(g, 1) * 1.2, vel * (1.0 if b % 2 == 0 else 0.88), down=b % 2 == 0),
                      ts(g) + E.hum(0.004))
        ev("lute", g, ms[0], vel, 1, label=ch)


DRONE_SPANS = []


def drone_span(bar0, bar1, midis=(50, 57), level=1.0):
    DRONE_SPANS.append((bar0, bar1, midis, level))


def descant(bar, notes, vel=0.6):
    """recorder counter-melody (quarter notes, in tenths with the bass)"""
    for s, l, m in notes:
        g = at(bar, s)
        r = B.SMP.recorder(m, dur(g, l) * 0.94, vel)
        if r is not None:
            T["descant"].add_st(r, ts(g) + E.hum(0.003))
        ev("descant", g, m, vel, l)


DESC_CALL = [(0, 4, 89), (4, 4, 88), (8, 4, 86), (12, 4, 85)]          # F6 E6 D6 C#6 over D C Bb A
DESC_ANS = [(0, 4, 86), (4, 4, 84), (8, 4, 82), (12, 4, 85)]           # D6 C6 Bb5 C#6 over Bb A G A
DESC_TOLL = [(0, 8, 86)]


# ============================================================================ units
def hook_unit(bar, kind="call", dark=False, pick="call", flute=False, lo=False, lute=True, fiddle=False,
              carillon=False, vel=1.0, toll_bells=False, big=True, toll_flute=False, peak=False, dist_bell=False):
    """2 bars: cascade + toll (+ flute response) + pickup"""
    if kind == "call":
        casc = CASC_DARK if dark else CASC_CALL
        chords(bar, CH_DARK if dark else CH_CALL)
        troot = 75 if dark else 74
        chords(bar + 1, ["Eb"] * 4 if dark else ["Dm"] * 4)
    else:
        casc = CASC_PEAK if peak else CASC_ANS
        chords(bar, CH_ANS)
        troot = 86 if peak else 74
        chords(bar + 1, ["Dm"] * 4)
    tl = toll(troot)
    pk = {"call": PICK_CALL, "ans": PICK_ANS, None: []}[pick] if isinstance(pick, (str, type(None))) else pick
    if dark and kind == "call" and pick == "ans":
        pk = [(12, 2, 79), (14, 2, 84)]          # G5 C6 over Eb -> D6
    notes = casc + [(16 + s, l, m) for s, l, m in tl] + [(16 + s, l, m) for s, l, m in pk]
    lead(at(bar), notes, vel, lo=lo, lute=lute, fiddle=fiddle, carillon=False)
    if carillon:
        lead(at(bar), casc + [(16 + s, l, m) for s, l, m in tl], vel * 0.8, gurdy=False, carillon=True)
    if flute:
        flute_resp(at(bar + 1), FLUTE_RESP if not (dark and kind == "call") else [(8, 1, 87), (9, 1, 84), (10, 2, 82)])
    if toll_bells:
        bells_toll(bar + 1, troot - 12, 0.85, big=big)
    elif dist_bell:                                  # the city's bells keep tolling in the distance
        big_bell(at(bar + 1), troot - 24, 0.5, length=5.0)
    accent(at(bar), "hook", f"{'dark ' if dark else ''}{kind} cascade")
    accent(at(bar + 1), "toll", f"toll on {troot}")


# ============================================================================ arrangement
def build():
    reset()
    DRONE_SPANS.clear(); GURDY_PHRASES["gurdy"].clear(); GURDY_PHRASES["gurdy_lo"].clear(); CHORDS.clear()

    # ------------------------------------------------------------------ 0:00 OPENING (bars 1-2)
    section(0, "OPENING", "distant church bell, the cascade on a lone lute, bells answer with the toll")
    chords(0, CH_CALL); chords(1, ["Dm"] * 4)
    big_bell(at(0), 50, 1.0, length=7.5)
    for s, l, m in CASC_CALL:                               # the identity, stated at sample 0
        g = at(0, s)
        T["lute_lead"].add(B.lute2(m, dur(g, l) * 1.3, vel_of(s, 1.0) * 2.0, 0.72), ts(g) + E.hum(0.002))
        ev("lute_lead", g, m, 1.0, l)
    accent(at(0), "hook", "cascade on lute (intro)")
    bells_toll(1, 62, 1.0, big=False)                       # the bells answer: D A D
    accent(at(1), "toll", "bells toll D-A-D")
    org = [(50, 0.32), (57, 0.26)]
    for m, v in org:
        y = B.SMP.organ(m, 2 * BAR - 0.1, v)
        if y is not None:
            T["organ"].add_st(y, 0.0)
    ev("organ", at(0), 50, 0.3, 32, label="D5 pad")
    drone_span(0, 2, (50, 57), 0.45)
    for s_, v_ in ((0, 0.35), (4, 0.3), (8, 0.38)):        # a muted frame-drum pulse under the toll
        T["frame"].add_st(B.perc("frame_mute", v_, maxlen=0.4), ts(at(1, s_)))
        ev("frame", at(1, s_), None, v_)
    lead(at(1), PICK_CALL, 0.8)                             # the wheel starts turning: F5 G5 -> drop
    fill(1, "frame", 12)
    swell_into(2, 2, 62)

    # ------------------------------------------------------------------ 0:03.5 FIRST DROP (bars 3-10)
    section(2, "FIRST DROP", "the gurdy explodes in with the hook; four-on-the-floor, bouncing bass")
    impact(2, 1.0, crash=True, bell=50)
    for k, bar in enumerate(range(2, 10, 2)):
        kind = "call" if k % 2 == 0 else "ans"
        nxt = "ans" if kind == "call" else "call"
        hook_unit(bar, kind, pick=nxt, lo=bar >= 6, lute=True, dist_bell=True)
    for bar in range(2, 10):
        groove(bar, 1, shaker=True, frame=True, tamb=bar >= 6)
        bass_bounce(bar)
    drone_span(2, 10, (50, 57), 1.0)
    fill(9, "snare", 12)

    # ------------------------------------------------------------------ 0:17.6 DEVELOPMENT (bars 11-19)
    section(10, "DEVELOPMENT", "flute responses, darbuka, then the B theme climbs (the cascade inverted)")
    T["cym"].add(E.crash(1.6, 0.45), ts(at(10)))
    hook_unit(10, "call", pick="ans", flute=True, lute=True, dist_bell=True)
    hook_unit(12, "ans", pick=[(12, 2, 69), (14, 2, 72)], flute=True, lute=True, dist_bell=True)  # A4 C5 -> D5
    # B theme: the climb, answered by falling flute figures
    chords(14, CH_B1); chords(15, ["A"] * 4); chords(16, CH_B2); chords(17, ["A7"] * 4)
    lead(at(14), B_CLIMB1 + [(16, 6, 81)], 1.0, lute=True)
    flute_resp(at(15), [(8, 1, 86), (9, 1, 84), (10, 2, 82), (12, 1, 81), (13, 1, 79), (14, 2, 77)])
    lead(at(16), B_CLIMB2 + [(16, 6, 85), (28, 2, 76), (30, 2, 73)], 1.0, lute=True)
    flute_resp(at(17), [(8, 1, 88), (9, 1, 86), (10, 2, 85)])
    accent(at(14), "hook", "B theme: the climb")
    accent(at(16), "hook", "B theme: the climb, higher")
    for bar in range(10, 18):
        groove(bar, 1, shaker=True, frame=True, darb=bar >= 11, tamb=bar >= 14)
        bass_bounce(bar)
    drone_span(10, 18, (50, 57), 0.9)
    fill(13, "darb", 12)
    fill(17, "tom", 8)
    # bar 19 (index 18): THE TOLL -- great bells ring the motif over kick and bass, toms roll in
    section(18, "THE TOLL", "the great bells ring the toll; the street empties")
    chords(18, ["Dm"] * 4)
    lead(at(18), toll(74), 1.0, lute=True)
    bells_toll(18, 62, 1.0, big=True)
    groove(18, 1, clap=True, riq=True, shaker=False)
    bass_bounce(18, 0.9)
    fill(18, "tom", 8)
    swell_into(19, 2, 63)

    # ------------------------------------------------------------------ 0:33.5 DARK PROGRESSION (bars 20-28)
    section(19, "DARK PROGRESSION", "Phrygian: E becomes Eb, the toll slips onto Eb; organ and great bells")
    impact(19, 0.9, crash=False, bell=50)
    hook_unit(19, "call", dark=True, pick="ans", lo=True, lute=False, fiddle=True, toll_bells=True)
    hook_unit(21, "ans", pick="call", lo=True, lute=False, fiddle=True, toll_bells=True, big=False)
    hook_unit(23, "call", dark=True, pick="ans", lo=True, lute=True, fiddle=True, toll_bells=True, flute=False)
    hook_unit(25, "ans", pick=None, lo=True, lute=True, fiddle=True, toll_bells=True, big=False)
    for bar in range(19, 27):
        groove(bar, 1, shaker=True, frame=True, darb=bar >= 23, tamb=False)
        bass_dark(bar) if bar < 23 else bass_drive(bar, 0.9)
        organ_bar(bar, 0.5 if bar < 23 else 0.58)
        if bar % 2 == 1:
            big_bell(at(bar), CH[chord_at(bar)[0]][0] + 12 if chord_at(bar)[0] != "Dm" else 50, 0.7)
    # lament counter-line on the second fiddle (23-26): D5 C5 Bb4 A4 | Bb4 . A4 . | ...
    for s, l, m in [(0, 4, 74), (4, 4, 72), (8, 4, 70), (12, 4, 69), (16, 8, 70), (24, 8, 69),
                    (32, 4, 74), (36, 4, 72), (40, 4, 70), (44, 4, 69), (48, 16, 69)]:
        g = at(23) + s
        T["fiddle2"].add(B.fiddle_clean(m, dur(g, l) * 0.98, 0.7), ts(g))
        ev("fiddle2", g, m, 0.7, l)
    fill(22, "frame", 12)
    fill(26, "snare", 12)
    # bar 28 (index 27): BUILD on A7
    section(27, "BUILD", "A7 arpeggio climbs, rope-snare roll, the kick drops on beat 4")
    chords(27, ["A7"] * 4)
    lead(at(27), [(0, 2, 69), (2, 2, 73), (4, 2, 76), (6, 2, 79), (8, 2, 81), (10, 2, 85), (12, 4, 88)], 1.0,
         fiddle=True, lute=True)
    groove(27, 2, shaker=True, skip_beats=(3,), riq=True)
    for k, s in enumerate(range(0, 14)):
        T["snare"].add_st(B.perc("rope_snare_hi", 0.18 + 0.045 * k, maxlen=0.25), ts(at(27, s)))
    for s in (0, 2, 4, 6, 8, 10):
        T["bass"].add(E.deep_bass(33, dur(at(27, s), 1) * 1.4, 0.75 + 0.04 * s / 2), ts(at(27, s)))
    organ_bar(27, 0.55)
    swell_into(28, 2, 62)
    accent(at(27, 12), "stop", "kick drop beat 4 (pre-drop)")

    # ------------------------------------------------------------------ 0:49.4 SECOND DROP (bars 29-37)
    section(28, "SECOND DROP", "hook doubled by fiddle and low gurdy, recorder descant, driving bass")
    impact(28, 1.0, crash=True, bell=50)
    for k, bar in enumerate(range(28, 36, 2)):
        kind = "call" if k % 2 == 0 else "ans"
        nxt = ("ans" if kind == "call" else "call") if bar < 34 else None
        hook_unit(bar, kind, pick=nxt, lo=True, lute=True, fiddle=True, flute=True)
        descant(bar, DESC_CALL if kind == "call" else DESC_ANS, 0.5)
    for bar in range(28, 36):
        groove(bar, 2, shaker=True, frame=True, darb=True, tamb=True)
        bass_drive(bar)
        lute_chops(bar, 0.7)
    drone_span(28, 36, (50, 57), 0.8)
    fill(31, "darb", 12)
    fill(33, "frame", 12)
    # bar 37 (index 36): STOP-TIME -- one tutti hit, the bell rings alone, pickup into the climax
    section(36, "STOP", "tutti hit on the downbeat, the great bell rings alone, frame-drum pickup")
    chords(36, ["Dm"] * 4)
    impact(36, 0.9, crash=True, bell=50)
    T["kick"].add(E.club_kick(1.0, long=True), ts(at(36)))
    T["bass"].add(E.deep_bass(38, BEAT * 0.9, 1.0), ts(at(36)))
    T["lute"].add(E.strum([50, 57, 62, 65, 69], BEAT, 1.0), ts(at(36)))
    lead(at(36), [(0, 2, 74)], 1.0, lo=True, fiddle=True)
    accent(at(36, 2), "freeze", "stop-time: bell alone (freeze until beat 4)")
    lead(at(36), PICK_CALL, 0.95, fiddle=True)
    fill(36, "frame", 12)

    # ------------------------------------------------------------------ 1:05.3 FINAL CLIMAX (bars 38-46)
    section(37, "FINAL CLIMAX", "everything: carillon doubles the cascade, organ, descant, great bells, peak answer")
    impact(37, 1.1, crash=True, bell=50)
    for k, bar in enumerate(range(37, 45, 2)):
        kind = "call" if k % 2 == 0 else "ans"
        peak = bar == 43
        nxt = ("ans" if kind == "call" else "call") if bar < 43 else None
        hook_unit(bar, kind, pick=nxt, lo=True, lute=True, fiddle=True, flute=True, carillon=True,
                  toll_bells=True, big=(k % 2 == 0), peak=peak)
        descant(bar, DESC_CALL if kind == "call" else DESC_ANS, 0.55)
        if peak:
            accent(at(bar, 12), "peak", "climax: the answer climbs A5-C#6-D6")
    for bar in range(37, 45):
        groove(bar, 2, shaker=True, frame=True, darb=True, tamb=True)
        bass_drive(bar, 1.05)
        organ_bar(bar, 0.55, stop="Full" if bar >= 41 else "8'")
        lute_chops(bar, 0.75)
    drone_span(37, 45, (50, 57), 0.8)
    fill(40, "tom", 8)
    # bar 46 (index 45): TAG -- the toll on Bb then A, everybody, great bells, rope-snare fill
    section(45, "TAG", "the toll on Bb then on A, tutti, great bells; rope-snare fill")
    chords(45, ["Bb", "Bb", "A", "A"])
    lead(at(45), [(0, 3, 86), (3, 3, 82), (6, 2, 86), (8, 3, 85), (11, 3, 81), (14, 2, 79)], 1.0, lo=True,
         fiddle=True, lute=True, carillon=True)
    big_bell(at(45), 46, 0.9); big_bell(at(45, 8), 45, 0.85)
    groove(45, 2, shaker=True, frame=False, darb=True, tamb=True)
    bass_drive(45, 1.0)
    organ_bar(45, 0.55, stop="Full")
    fill(45, "snare", 12)

    # ------------------------------------------------------------------ 1:21.2 ENDING (bars 47-51)
    section(46, "ENDING", "the hook one last time, groove to the end, Phrygian cadence Eb-A-D, distant bell")
    T["cym"].add(E.crash(1.8, 0.55), ts(at(46)))
    hook_unit(46, "call", pick="ans", lo=True, lute=True, fiddle=True, flute=True)
    chords(48, CH_ANS); chords(49, ["Eb", "Eb", "A7", "A7"])
    lead(at(48), CASC_ANS + [(16, 3, 75), (19, 3, 70), (22, 2, 75), (24, 2, 73), (26, 2, 76), (28, 2, 79),
                             (30, 2, 81)], 1.0, lo=True, fiddle=True, lute=True)
    accent(at(48), "hook", "ans cascade (last)")
    accent(at(49), "toll", "toll slips to Eb, then the A7 run")
    big_bell(at(49), 51, 0.8)
    for bar in range(46, 50):
        groove(bar, 2 if bar < 49 else 1, shaker=True, frame=True, darb=bar < 49, tamb=bar < 49)
        bass_bounce(bar, 1.0)
    organ_bar(49, 0.5)
    drone_span(46, 49, (50, 57), 0.8)
    fill(49, "frame", 12)
    # bar 51 (index 50): the resolution -- open fifth D, great bell, then a distant bell
    section(50, "RESOLUTION", "final hit on an open D fifth; great bell D and a distant bell ring out to 90 s")
    chords(50, ["Dm"] * 4)
    g = at(50)
    T["kick"].add(E.club_kick(1.0, long=True), ts(g))
    T["boom"].add(E.boom(1.0), ts(g))
    T["bdrum"].add_st(B.perc("bass_drum", 0.9, maxlen=1.6), ts(g))
    T["cym"].add(E.crash(2.0, 0.6), ts(g))
    T["sub"].add(E.growl_bass([(0, 38)], 1.6, 0.9), ts(g))
    T["lute"].add(E.strum([38 + 12, 45 + 12, 50 + 12, 57 + 12, 62 + 12], 1.6, 1.0), ts(g))
    for m in (50, 57, 62, 69):
        y = B.SMP.organ(m, 1.55, 0.6, "Full")
        if y is not None:
            T["organ"].add_st(y, ts(g))
    lead(at(50), [(0, 12, 74)], 1.0, lo=True, fiddle=True)
    for m in (62, 69, 74):
        T["fiddle2"].add(B.fiddle_clean(m, 1.4, 0.55), ts(g) + 0.01)
    big_bell(g, 50, 1.0, length=4.0)
    T["bell_big"].add_st(B.church_bell(62, 0.55, length=2.6, size=1.0), ts(at(50, 8)), pan=0.35)
    ev("bell_big", at(50, 8), 62, 0.55, 8, label="distant bell")
    accent(g, "final", "final hit: open fifth D + great bell")
    accent(at(50, 8), "bell", "distant bell (last sound)")

    # ------------------------------------------------------------------ drones and gurdy lines
    for b0, b1, midis, lv in DRONE_SPANS:
        t0, t1 = ts(at(b0)), ts(at(b1))
        d = E.drone(t1 - t0 + 0.12, list(midis), [lv, lv * 0.8], fade=0.06)
        T["drone"].add(d, t0)
    for name in ("gurdy", "gurdy_lo"):
        ph = sorted(GURDY_PHRASES[name])
        groups = []
        for nt in ph:
            if groups and nt[0] - (groups[-1][-1][0] + groups[-1][-1][1]) < 0.18:
                groups[-1].append(nt)
            else:
                groups.append([nt])
        for gr in groups:
            y = B.gurdy_line(gr, 1.0, low_octave=(name == "gurdy_lo"), bright=0.85 if name == "gurdy_lo" else 1.0)
            T[name].add(y, gr[0][0])
    EVENTS.sort(key=lambda e: e["t"])
    ACCENTS.sort()
    return T
