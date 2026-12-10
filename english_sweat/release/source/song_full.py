"""
THE ENGLISH SWEAT -- FULL-LENGTH RELEASE (score and arrangement).

The approved 64 s soundtrack (../../source/song.py) stays untouched.  This file builds the
full-length single ON TOP of it:

  * every original section is played from the ORIGINAL arrangement code: the source of
    song.arrange() is split at its section markers and each chunk is executed again, shifted in
    time (and, for the reprise, transposed), so the hook, groove, fever, development, hypnotic
    lament and peak are note-for-note the approved music;
  * the new material (the Galliard theme, the street break, the key change to A minor, the
    descant, the lament reprise and the real ending) is written here with the same instruments,
    helpers and rhythmic language (Scotch snaps, 3+3+2 cross-rhythm, heartbeat 'lub' before
    every kick, band answers).

135 BPM, 4/4, 89 bars = 2:38.2 plus a 4 s ring-out.  G minor -> A minor (bar 58).

  bars   time   section
  0-1    0:00   HOOK             original
  2-6    0:03   GROOVE           original (stop)
  7-13   0:12   FEVER            original (stop)
  14-19  0:25   DEVELOPMENT      original (half-bar stop)
  20-27  0:36   GALLIARD A       NEW theme (passamezzo antico) on recorder + fiddle
  28-35  0:50   GALLIARD B       NEW: theme on shawms + recorders, tenor counter-line; stop
  36-42  1:04   HYPNOTIC         original lament (stop)
  43-49  1:16   PEAK             original (stop)
  50-57  1:29   STREET BREAK     NEW: heartbeat + log drums, then a riff groove with shawm/recorder
                                 call-and-response; the squeezed hook climbs over E (dominant of A)
  58-73  1:43   FINAL FEVER      NEW: the whole song a tone higher (A minor), fiddle descant, the
                                 Galliard returns, climb / false relation / shaking hook
  74-80  2:12   LAMENT REPRISE   original lament code, transposed to A, fuller orchestration
  81-88  2:24   CODA             NEW: last hooks, A major, unison tag, final chord, one heartbeat
"""
import os, sys, inspect, re
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.normpath(os.path.join(HERE, "..", "..", "source")))

import dsp as D
from dsp import SR
import instruments as I
import sweat_inst as W
import song as SG

# ------------------------------------------------------------------ length
NB = 89
SG.NBARS = NB
SG.LENGTH = NB * SG.BAR
SG.TAIL = 5.5
SG.N = int(round((SG.LENGTH + SG.TAIL) * SR))
SG.NLOOP = SG.N
BAR, S16, BEAT = SG.BAR, SG.S16, SG.BEAT
for k in ("fidlead", "descant"):
    if k not in SG.NAMES:
        SG.NAMES.append(k)

# pitches
from song import (G4, A4, Bb4, B4, C5, D5, Eb5, E5, F5, Fs5, G5, Ab5, A5, Bb5, B5, C6, D6, Eb6, F6, Fs4, F4,
                  H1, H1s, H2, H4, H1b, H2b, H1echo, STUT, LAMENT, CHORD, CLAVE)

# ------------------------------------------------------------------ the time / key / harmony state
ST = dict(off=0, tr=0, harm=None)
_t_of, _chord_at, _play_mel, _toll, _bass_note = SG.t_of, SG.chord_at, SG.play_mel, SG.toll, SG.bass_note

CHORD.update({"F": (29, [65, 69, 72]), "Bb": (34, [65, 70, 74]), "E": (40, [68, 71, 76])})


def tname(name, tr):
    if not tr:
        return name
    key = f"{name}^{tr}"
    if key not in CHORD:
        r, vo = CHORD[name]
        CHORD[key] = (r + tr, [m + tr for m in vo])
    return key


def t_of(bar, step=0.0, swing=False):
    return _t_of(bar + ST["off"], step, swing)


def chord_at(bar, step):
    name = ST["harm"](bar, step) if ST["harm"] else _chord_at(bar, step)
    return tname(name, ST["tr"]) if "^" not in name else name


def play_mel(bar, notes, vel=1.0, which="alto", trk="flute", tr=0, **kw):
    return _play_mel(bar, notes, vel, which, trk, tr + ST["tr"], **kw)


def toll(bar, s=0, label="D4", shift=0.0, *a, **kw):
    return _toll(bar, s, label, shift + ST["tr"], *a, **kw)


def bass_note(bar, s, midi, dur_steps, vel=1.0):
    return _bass_note(bar, s, midi + ST["tr"], dur_steps, vel)


SG.t_of, SG.chord_at, SG.play_mel, SG.toll, SG.bass_note = t_of, chord_at, play_mel, toll, bass_note

# ------------------------------------------------------------------ the original arrangement, as chunks
_SRC = inspect.getsource(_ORIG := SG.arrange).splitlines()
CHUNK = {}
_cur = None
for ln in _SRC:
    m = re.match(r"\s*# =+\s+([\d.]+)\s+([A-Z]+)", ln)
    if m:
        _cur = m.group(2); CHUNK[_cur] = []; continue
    if re.match(r"\s*# =+\s+continuous", ln):
        _cur = None; continue
    if _cur:
        CHUNK[_cur].append(ln[4:] if ln.startswith("    ") else ln)
CHUNK = {k: "\n".join(v) for k, v in CHUNK.items()}
assert set(CHUNK) >= {"HOOK", "GROOVE", "FEVER", "DEVELOPMENT", "HYPNOTIC", "PEAK", "CONCLUSION"}, CHUNK.keys()

SECTIONS, CUES = [], []
GLASS = []        # (t0, dur, midi, trem, seed)


def section(bar, name, desc):
    SECTIONS.append(dict(bar=bar, name=name, desc=desc, time=round(_t_of(bar), 3)))


def cue(bar, text, step=0):
    CUES.append(dict(time=round(_t_of(bar, step), 3), bar=bar + 1, text=text))


def run_original(name, at_bar, orig_bar, tr=0):
    """execute an original section's code, shifted so that orig_bar lands on at_bar"""
    ST.update(off=at_bar - orig_bar, tr=tr, harm=None)
    ns = dict(SG.__dict__)
    G = {}
    ns["G"] = G
    nc = len(SG.CUES)
    exec(compile(CHUNK[name], f"<orig {name}>", "exec"), ns)
    for c in SG.CUES[nc:]:          # the original cue texts, re-timed
        CUES.append(dict(time=c["time"], bar=int(round(c["time"] / BAR)) + 1, text=f"[orig] {c['text']}"))
    for b, (bb, nb, m, trem) in G.items():
        dur = nb * BAR - (BAR * 0.5 if name == "HYPNOTIC" else 0)
        GLASS.append((t_of(bb), dur, m + tr, trem, bb + 100 * at_bar))
    ST.update(off=0, tr=0, harm=None)


# ------------------------------------------------------------------ harmony for the new sections
HOOKH = {"H1": ("Gm", "Gm"), "H1s": ("Gm", "Gm"), "H2": ("Cm", "D"), "H4": ("Cm", "D"), "H1b": ("Cm", "D"),
         "H2b": ("Eb", "G"), "STUT": ("D", "D"), "ECHO": ("Gm", "D"), "STUT_E": ("E", "E")}
MEL = {"H1": H1, "H1s": H1s, "H2": H2, "H4": H4, "H1b": H1b, "H2b": H2b, "STUT": STUT, "ECHO": H1echo, "STUT_E": STUT}

# THE GALLIARD -- the new B theme. Passamezzo antico (the Tudor dance ground: i VII i V | III VII i-V i),
# 3+3+2 hemiola (the song's clave rhythm) and the song's Scotch snaps leaping to the top note.
GAL = [
    [(0, 3, G5, "acc"), (3, 3, A5, ""), (6, 2, Bb5, ""), (8, 1, A5, "snap"), (9, 3, D6, "acc"), (12, 2, C6, ""), (14, 2, Bb5, "")],
    [(0, 3, A5, "acc"), (3, 3, F5, ""), (6, 2, C6, ""), (8, 2, A5, ""), (10, 2, G5, ""), (12, 4, F5, "hang")],
    [(0, 3, G5, "acc"), (3, 3, A5, ""), (6, 2, Bb5, ""), (8, 1, D5, "snap"), (9, 3, G5, "acc"), (12, 2, A5, ""), (14, 2, Bb5, "")],
    [(0, 2, A5, "shiver"), (2, 1, G5, ""), (3, 1, Fs5, ""), (4, 2, E5, ""), (6, 2, Fs5, ""), (8, 1, D5, "snap"), (9, 7, A5, "hang")],
    [(0, 3, D6, "acc"), (3, 3, C6, ""), (6, 2, Bb5, ""), (8, 1, F5, "snap"), (9, 3, D6, "acc"), (12, 2, C6, ""), (14, 2, Bb5, "")],
    [(0, 3, C6, "acc"), (3, 3, A5, ""), (6, 2, F5, ""), (8, 2, A5, ""), (10, 2, C6, ""), (12, 4, A5, "hang")],
    [(0, 2, Bb5, ""), (2, 2, A5, ""), (4, 2, G5, ""), (6, 2, Bb5, ""), (8, 2, A5, "shiver"), (10, 1, G5, ""), (11, 1, Fs5, ""), (12, 4, A5, "hang")],
    [(0, 3, G5, "acc"), (3, 1, D5, ""), (4, 4, G5, "end")],
]
GAL_H = [("Gm", "Gm"), ("F", "F"), ("Gm", "Gm"), ("D", "D"), ("Bb", "Bb"), ("F", "F"), ("Gm", "D"), ("Gm", "Gm")]
# tenor recorder counter-line for the second time round (long notes, the descending ground)
GAL_TEN = [[(0, 16, Bb4, "long")], [(0, 16, A4, "long")], [(0, 16, Bb4, "long")], [(0, 8, A4, "long"), (8, 8, Fs4, "long")],
           [(0, 16, D5, "long")], [(0, 16, C5, "long")], [(0, 8, Bb4, "long"), (8, 8, A4, "long")], [(0, 8, G4, "end")]]
# fiddle descant over the hook in the final fever (long, singing notes a third/sixth above)
DESC = {"H1": [(0, 8, Bb5, "long"), (8, 6, D6, "long"), (14, 2, C6, "")],
        "H1s": [(0, 8, D6, "long"), (8, 6, Bb5, "long"), (14, 2, C6, "")],
        "H2": [(0, 8, Eb6, "long"), (8, 6, D6, "long"), (14, 2, C6, "")],
        "H4": [(0, 8, Eb6, "long"), (8, 4, D6, "long"), (12, 4, B5, "end")]}

PLAN = {}         # bar -> (melody key or ('GAL', i)) for the harmony of the new sections


def plan_harm(bar, step):
    k = PLAN.get(bar + ST["off"])
    if k is None:
        return _chord_at(bar % 36, step)
    if isinstance(k, tuple):
        h = GAL_H[k[1]]
        return h[0 if step < 8 else 1]
    if k == "H4" and step >= 12:
        return "G"
    if k == "END":
        return "G"
    if k == "TAG":
        return "Gm" if step < 12 else "D"
    h = HOOKH[k]
    return h[0 if step < 8 else 1]


def new_section(tr):
    ST.update(off=0, tr=tr, harm=plan_harm)


# ------------------------------------------------------------------ new-section helpers
FIDLEAD, DESCANT = [], []


def line(lst, bar, notes, vel=1.0, tr=0):
    for s, l, m, opt in notes:
        d = max(l * S16 * (0.62 if opt == "snap" else 0.95), 0.07)
        lst.append((t_of(bar, s), d, m + tr + ST["tr"], vel * (0.8 if opt == "snap" else 1.0)))


def galliard_toms(b, vel=0.6, up=16):
    """the hemiola on the toms: 3+3+2 | 3+3+2"""
    for i, s in enumerate((0, 3, 6, 8, 11, 14)):
        if s < up:
            SG.hit("toms", "tomL" if s in (0, 8) else "tomH", t_of(b, s), vel * (1.0 if s in (0, 8) else 0.8),
                   -0.3 if s in (0, 8) else 0.3)


def frame_backbeat(b, vel=0.7, up=16):
    for s in (4, 12):
        if s < up:
            SG.hit("slit", "frame_lo", t_of(b, s), vel, -0.1)


def riff_bass(b, vel=1.0, up=16, sub=0.5):
    """3+3+2 street riff: root, octave, root | b7, octave, root, fifth"""
    for s, iv, v in ((0, 0, 1.0), (3, 12, 0.8), (6, 0, 0.9), (8, 10, 0.82), (10, 12, 0.85), (12, 0, 0.95), (14, 7, 0.8)):
        if s >= up:
            continue
        root = CHORD[chord_at(b, s)][0]
        SG.T["bass"].add(I.bass2(root + iv, S16 * (1.7 if s in (0, 3, 12) else 1.5), vel * v), t_of(b, s), 1.0, 0.0)
        if sub and iv == 0:
            SG.T["sub"].add(I.sub(root - 12 if root >= 34 else root, S16 * 1.6, sub), t_of(b, s), 1.0, 0.0)


def harpsi_line(b, notes, vel=0.8, tr=0):
    for s, l, m, opt in notes:
        SG.T["harpsi"].add(W.harpsi(m + tr + ST["tr"], l * S16 * (0.6 if opt == "snap" else 0.9), vel, "norm"),
                           t_of(b, s), 1.0, 0.1)


def drop(b, bell=5.0, crash_v=0.9, gong=False):
    SG.bigdrum(b, 0, 1.0); SG.crash(b, 0, crash_v); toll(b, 0, "D4", bell, 0.9)
    if gong:
        SG.hit("cym", "gong", t_of(b, 0), 0.5, 0.0)
    SG.accent(t_of(b), "drop", "payoff", 1.0)


def stop_bar(b, s0, beats=((12, "lub"), (13, "dub"), (14, "lub"), (15, "dub")), vel=1.0):
    SG.gap(b, s0, 16)
    for s, k in beats:
        SG.heart_at(b, s, k, vel)


def full_kit(b, up=16, level=1.0, bass="peak", sub=0.55, sleigh=True, toccata=False, psal=False, clave=True,
             pad=True, big_odd=True):
    SG.four(b, 1.05 * level, up)
    SG.lubs(b, 0.7, upto=up)
    if bass == "riff":
        riff_bass(b, 1.05, up, sub)
    else:
        SG.play_bass(b, bass, 1.1, upto=up, sub=sub)
    SG.clap_at(b, [s for s in (4, 12) if s < up], 1.0 * level, snare=0.6)
    if up == 16:
        SG.clap_at(b, [15], 0.4)
    SG.tamb8(b, 0.9, up)
    SG.shaker16(b, 0.6, up)
    if sleigh:
        SG.sleigh8(b, 0.62, up, steps=(2, 6, 10, 14, 3, 11))
    SG.harpsi_chops(b, 0.85, upto=up)
    if clave:
        SG.claves(b, 0.7, up)
    if toccata:
        SG.toccata(b, 0.7, upto=up)
    if psal:
        SG.psal_chops(b, 0.7, upto=up)
    if pad:
        SG.pad(b, 0, min(8, up), 0.9)
        if up > 8:
            SG.pad(b, 8, up, 0.9)
    if big_odd and b % 2 == 1:
        SG.bigdrum(b, 8, 0.7)


def hook_bar(b, key, vel=1.05, desc=True, **kw):
    PLAN[b] = key
    play_mel(b, MEL[key], vel, **kw)
    if desc and key in DESC:
        line(DESCANT, b, DESC[key], 0.9)


# ------------------------------------------------------------------ arrangement
def arrange():
    SG.reset()
    SG.PADS.clear()
    SG.kits()
    for L in (SECTIONS, CUES, GLASS, FIDLEAD, DESCANT):
        L.clear()
    PLAN.clear()

    # ================================================= 0:00  the approved soundtrack, bars 1-20
    section(0, "hook", "the original hook at 0.000 s: Scotch snaps climbing from D5 over a heartbeat")
    run_original("HOOK", 0, 0)
    section(2, "groove", "original groove: four-on-the-floor + heartbeat, bouncing bass, claps")
    run_original("GROOVE", 2, 2)
    section(7, "fever", "original fever: the hook climbs, harpsichord toccata, false relation, shaking hook")
    run_original("FEVER", 7, 7)
    section(14, "development", "original development: shawm band, fiddle section, the climb")
    run_original("DEVELOPMENT", 14, 14)

    # ================================================= 0:36  GALLIARD A (bars 21-28) -- the new theme
    new_section(0)
    section(20, "galliard_a", "NEW theme: the Galliard (passamezzo antico, 3+3+2) on recorder + fiddle")
    cue(20, "GALLIARD: new theme on recorder + fiddle over a hemiola on the toms")
    drop(20, bell=5.0, crash_v=0.8)
    for i in range(8):
        b = 20 + i
        PLAN[b] = ("GAL", i)
        line(FIDLEAD, b, GAL[i], 0.8)                  # fiddle + recorder in unison, the soprano joins later
        play_mel(b, GAL[i], 0.95, double8=(0.35 if i >= 4 else 0.0), log=False)
        up = 16
        SG.four(b, 1.0, up)
        SG.lubs(b, 0.55, upto=up)
        SG.play_bass(b, "bounce", 1.0, upto=up, sub=0.45)
        SG.clap_at(b, (4, 12), 0.85)
        SG.tamb8(b, 0.8, up)
        SG.shaker16(b, 0.5 if i < 4 else 0.6, up)
        galliard_toms(b, 0.55 if i < 4 else 0.7)
        SG.harpsi_chops(b, 0.8, upto=up, stop="lute")
        if i >= 4:
            SG.psal_chops(b, 0.65, upto=up)
            SG.pad(b, 0, 16, 0.7)
    cue(24, "the soprano recorder doubles the Galliard an octave up; psaltery and fiddle section fill in")
    SG.band_answer(27, 1.0)
    SG.swell_into(28, 0, 0.7)

    # ================================================= 0:50  GALLIARD B (bars 29-36)
    section(28, "galliard_b", "the Galliard on a pair of shawms + recorders, tenor counter-line, then a stop")
    cue(28, "GALLIARD B: shawms + recorders + fiddles, tenor-recorder counter-line, sleigh bells")
    drop(28, bell=5.0, crash_v=0.9)
    for i in range(7):
        b = 28 + i
        PLAN[b] = ("GAL", i)
        play_mel(b, GAL[i], 1.02, fid=0.85, shawm=0.95, double8=(0.4 if i >= 4 else 0.0), log=False)
        play_mel(b, GAL_TEN[i], 0.8, which="tenor", trk="flute_lo", log=False)
        SG.four(b, 1.03, 16)
        SG.lubs(b, 0.62)
        SG.play_bass(b, "roll", 1.05, sub=0.5)
        SG.clap_at(b, (4, 12), 0.95, snare=0.5)
        if b % 2:
            SG.clap_at(b, [15], 0.42)
        SG.tamb8(b, 0.85)
        SG.shaker16(b, 0.58)
        SG.sleigh8(b, 0.55)
        galliard_toms(b, 0.6)
        SG.harpsi_chops(b, 0.82)
        SG.pad(b, 0, 16, 0.85)
        if i >= 4:
            SG.toccata(b, 0.6)
    # bar 36: tension -- the hook's first half returns (the way back to the delirium)
    PLAN[35] = "ECHO"
    play_mel(35, H1echo, 0.95, fid=0.7)
    cue(35, "TENSION: the hook's first half returns; snare build; stop; heartbeat alone")
    SG.four(35, 1.0, 12); SG.lubs(35, 0.6, upto=12); SG.play_bass(35, "bounce", 1.0, upto=12, sub=0.45)
    SG.clap_at(35, (4,), 0.9); SG.tamb8(35, 0.8, 12); SG.harpsi_chops(35, 0.8, upto=12)
    SG.snare_roll(35, 6, 12, 0.25, 0.9)
    SG.fx_riser(35, 4, 16, 0.6)
    stop_bar(35, 12)
    SG.swell_into(36, 0, 0.8, "swell2")

    # ================================================= 1:04  HYPNOTIC + PEAK: the original sections
    section(36, "hypnotic", "original hypnotic lament: chromatic bass G-F#-F-E-Eb-D, 3-against-4 cell")
    run_original("HYPNOTIC", 36, 20)
    section(43, "peak", "original peak: the hook with every layer, the cell turning underneath")
    run_original("PEAK", 43, 27)

    # ================================================= 1:29  STREET BREAK (bars 51-58)
    new_section(0)
    section(50, "street_break", "NEW: heartbeat + log drums with the hook on harpsichord, then a riff groove with "
                                "shawm / recorder call-and-response; the squeezed hook climbs over E")
    cue(50, "BREAK: the kick drops out; heartbeat, log drums, the hook on solo harpsichord, hurdy-gurdy drone")
    SG.bigdrum(50, 0, 0.9); SG.crash(50, 0, 0.6)
    for i, key in enumerate(("H1", "H2")):
        b = 50 + i
        PLAN[b] = key
        harpsi_line(b, MEL[key], 0.9)
        harpsi_line(b, MEL[key], 0.45, tr=-12)
        for s in (0, 8):
            SG.heart_at(b, s, "dub", 1.0); SG.hit("slit", "slitL", t_of(b, s), 0.7, -0.3)
        for s in (7, 15):
            SG.heart_at(b, s, "lub", 0.8)
        for s in (3, 6, 11, 14):
            SG.hit("slit", "slitH", t_of(b, s), 0.6, 0.3)
        frame_backbeat(b, 0.8)
        SG.hit("clap", "solo", t_of(b, 4) + 0.004, 0.4, 0.5); SG.hit("clap", "solo", t_of(b, 12) + 0.004, 0.45, -0.5)
        SG.shaker16(b, 0.45)
        SG.claves(b, 0.55)
        SG.T["sub"].add(I.sub(31 if i == 0 else 36, BAR * (0.45 if i else 0.95), 0.5), t_of(b, 0), 1.0, 0.0)
    SG.band_answer(51, 0.9)
    SG.swell_into(52, 0, 0.7)
    cue(52, "RIFF GROOVE: 3+3+2 bass riff; the shawms call the hook, the recorders answer")
    calls = [("H1", 52), ("H2", 53), ("H1b", 54), ("H2b", 55)]
    for key, b in calls:
        PLAN[b] = key
        mel = MEL[key]
        play_mel(b, [n for n in mel if n[0] < 8], 0.9, which="tenor", trk="flute_lo", tr=-12, shawm=1.0,
                 shawm_tr=0, log=False)                                       # the call (low, buzzing)
        play_mel(b, [n for n in mel if n[0] >= 8], 1.0, fid=0.8, double8=0.35)  # the answer (high)
        full_kit(b, bass="riff", sleigh=False, clave=True, pad=False, big_odd=False)
        galliard_toms(b, 0.5)
    SG.band_answer(53, 1.05, big=True)
    toll(55, 8, "D4", 9.0, 0.6, pan=0.45, crack=0.7)
    # bar 57: echo + build;  bar 58: the squeezed hook over E, the dominant of A minor
    PLAN[56] = "ECHO"
    play_mel(56, H1echo, 1.0, fid=0.8, shawm=0.8)
    full_kit(56, bass="riff", sleigh=False, pad=False)
    SG.snare_roll(56, 8, 16, 0.25, 0.7)
    cue(57, "MODULATION: the squeezed hook climbs over E major; snare roll + riser; stop")
    PLAN[57] = "STUT_E"
    play_mel(57, STUT, 1.05, tr=2, fid=0.9, fid_lo=0.6, shawm=1.0, double8=0.5)
    full_kit(57, up=12, bass="peak", sleigh=True, pad=True)
    SG.snare_roll(57, 0, 12, 0.35, 1.0)
    SG.tom_fill(57, [8, 9, 10, 11], 1.0)
    SG.fx_riser(57, 0, 16, 0.9, glass_from=76, up=12)
    stop_bar(57, 12, vel=1.05)
    SG.swell_into(58, 0, 1.0, "swell2")

    # ================================================= 1:43  FINAL FEVER in A minor (bars 59-74)
    new_section(2)
    section(58, "final_fever", "NEW: the whole song a tone higher (A minor), fiddle descant, the Galliard returns, "
                               "climb / false relation / shaking hook")
    cue(58, "KEY CHANGE: the hook in A minor with every layer + a fiddle descant above it")
    drop(58, bell=5.0, crash_v=1.0, gong=True)
    toll(58, 0, "D4", -7.0, 0.6, pan=0.5)
    seq = [(58, "H1"), (59, "H2"), (60, "H1"), (61, "H4")]
    for b, key in seq:
        hook_bar(b, key, 1.05, fid=0.9, fid_lo=0.6, shawm=1.0, double8=0.6)
        full_kit(b, toccata=(b >= 60), psal=True)
    SG.band_answer(59, 1.2, big=True)
    toll(61, 12, "D4", 5.0, 0.7, pan=0.4, crack=0.35)
    cue(61, "A MAJOR: the closing phrase resolves (Picardy third), bell", 12)
    cue(62, "THE GALLIARD RETURNS in A minor on recorders + shawms + fiddles, the cell underneath")
    SG.crash(62, 0, 0.7)
    for i in range(4):
        b = 62 + i
        PLAN[b] = ("GAL", i)
        play_mel(b, GAL[i], 1.05, fid=0.9, shawm=1.0, double8=0.5, log=False)
        play_mel(b, GAL_TEN[i], 0.85, which="tenor", trk="flute_lo", log=False)
        full_kit(b, toccata=False, psal=True)
        galliard_toms(b, 0.6)
    ST["off"] = 0
    SG.hypnotic_cell(62, 4, 0.6)
    cue(66, "THE CLIMB in A: up to F6; the false relation (C# against C) with the cracked bell")
    for b, key in ((66, "H1b"), (67, "H2b"), (68, "H1s"), (69, "H2"), (70, "H1b"), (71, "H2"), (72, "H1")):
        hook_bar(b, key, 1.06, fid=0.92, fid_lo=0.6, shawm=1.0, double8=0.6)
        full_kit(b, toccata=True, psal=True)
    SG.crash(66, 0, 0.8)
    toll(67, 8, "D4", 9.0, 0.75, pan=0.45, crack=0.75)
    cue(68, "SHAKING hook in A, the band answers with the big drum", 0)
    SG.band_answer(69, 1.2, big=True)
    SG.crash(70, 0, 0.75)
    SG.band_answer(71, 1.2, big=True)
    T = SG.T
    T["sizzle"].add(W.sizzle(16 * 15, S16, 1.0), t_of(58), 1.0)
    cue(73, "TENSION: the squeezed hook in A, whole band; stop; heartbeat alone")
    PLAN[73] = "STUT"
    play_mel(73, STUT, 1.06, fid=0.92, fid_lo=0.6, shawm=1.0, double8=0.6)
    full_kit(73, up=12, toccata=True)
    SG.snare_roll(73, 0, 12, 0.35, 1.0)
    SG.tom_fill(73, [8, 9, 10, 11], 1.0)
    SG.fx_riser(73, 0, 16, 0.85, glass_from=76, up=12)
    stop_bar(73, 12, vel=1.05)
    SG.swell_into(74, 0, 1.0, "swell2")
    GLASS.append((t_of(58), 15 * BAR, 81, 0.5, 58))

    # ================================================= 2:12  LAMENT REPRISE in A (bars 75-81)
    section(74, "lament_reprise", "original lament code, a tone higher, with tenor recorder, low fiddles and the toccata")
    run_original("HYPNOTIC", 74, 20, tr=2)
    ST.update(off=0, tr=2, harm=None)
    for k, mel in enumerate(LAMENT):
        b = 74 + k
        ST["off"] = 54
        play_mel(20 + k, mel, 0.8, which="tenor", trk="flute_lo", tr=-12, fid_lo=0.65, log=False)
        SG.toccata(20 + k, 0.55)
        SG.sleigh8(20 + k, 0.5)
        if k % 2:
            SG.bigdrum(20 + k, 8, 0.65)
        ST["off"] = 0
    T["sizzle"].add(W.sizzle(16 * 6, S16, 0.9), t_of(74), 1.0)
    cue(74, "LAMENT REPRISE in A minor: the delirium melody, full band, low fiddles + tenor recorder")
    cue(80, "TENSION: trilled E6; stop; the heartbeat races alone", 0)

    # ================================================= 2:24  CODA in A (bars 82-89)
    new_section(2)
    section(81, "coda", "NEW: the last hooks in A, the closing phrase on A major, a unison tag, the final chord, "
                        "one last heartbeat")
    cue(81, "CODA: the hook, every instrument")
    drop(81, bell=5.0, crash_v=1.0, gong=True)
    toll(81, 0, "D4", -7.0, 0.6, pan=0.5)
    for b, key in ((81, "H1"), (82, "H2"), (83, "H1b"), (84, "H2b"), (85, "H1s"), (86, "H4")):
        hook_bar(b, key, 1.06, fid=0.92, fid_lo=0.6, shawm=1.0, double8=0.6)
        full_kit(b, toccata=(b >= 83), psal=True)
    SG.band_answer(82, 1.2, big=True)
    SG.crash(83, 0, 0.8)
    toll(84, 8, "D4", 9.0, 0.7, pan=0.45, crack=0.7)
    SG.crash(85, 0, 0.8)
    toll(86, 12, "D4", 5.0, 0.8, crack=0.3)
    cue(86, "the closing phrase lands on A MAJOR, bell", 12)
    T["sizzle"].add(W.sizzle(16 * 6, S16, 1.0), t_of(81), 1.0)
    # bar 88: the tag -- the first half of the hook once more, every note hammered by the drums
    PLAN[87] = "TAG"
    tag = [(0, 1, D5, "snap"), (1, 3, G5, "acc"), (4, 1, D5, "snap"), (5, 3, A5, "acc"), (8, 1, D5, "snap"),
           (9, 3, Bb5, "acc"), (12, 2, A5, "shiver"), (14, 1, G5, ""), (15, 1, Fs5, "")]
    play_mel(87, tag, 1.08, fid=0.95, fid_lo=0.7, shawm=1.0, double8=0.6)
    cue(87, "TAG: the hook's snaps hammered by the whole band")
    SG.four(87, 1.05)
    SG.lubs(87, 0.7)
    for s in (1, 5, 9):
        SG.hit("toms", "tomL", t_of(87, s), 0.9, -0.25); SG.hit("toms", "tomH", t_of(87, s) + 0.01, 0.6, 0.25)
        SG.clap_at(87, [s], 0.8)
        for m in CHORD[chord_at(87, s)][1]:
            SG.T["harpsi"].add(W.harpsi(m, 0.15, 0.9, "norm"), t_of(87, s), 1.0, 0.2)
    SG.clap_at(87, (4, 12), 1.0, snare=0.6)
    SG.play_bass(87, "peak", 1.1, sub=0.55)
    SG.pad(87, 0, 16, 0.95)
    SG.snare_roll(87, 12, 16, 0.4, 1.0)
    SG.swell_into(88, 0, 1.0, "swell2")
    # bar 89: the final chord -- A major, everything, then a single heartbeat in the ring-out
    PLAN[88] = "END"
    cue(88, "FINAL CHORD: A major, big drum, gong, cracked bell; one heartbeat in the ring-out")
    SG.bigdrum(88, 0, 1.0); SG.crash(88, 0, 1.0); SG.hit("cym", "gong", t_of(88, 0), 0.7, 0.0)
    SG.kick_at(88, [0], 1.1)
    toll(88, 0, "D4", 5.0, 1.0, crack=0.3, length=7.0); toll(88, 0, "D4", -7.0, 0.6, pan=0.5, length=7.0)
    play_mel(88, [(0, 20, G4, "end")], 1.0, fid=0.9, fid_lo=0.6, shawm=0.9, double8=0.5)
    play_mel(88, [(0, 20, B4, "end")], 0.7, which="tenor", trk="flute_lo", log=False)
    bass_note(88, 0, 31, 20, 1.1)
    SG.T["sub"].add(I.sub(31 + 2, 2.6, 0.75), t_of(88, 0), 1.0, 0.0)
    SG.pad(88, 0, 24, 1.0, voices=[67 + 2, 71 + 2, 74 + 2])
    for m in (67, 71, 74, 79, 83):
        SG.T["harpsi"].add(W.harpsi(m + 2, 1.2, 0.95, "norm"), t_of(88, 0) + (m - 67) * 0.003, 1.0, 0.0)
    SG.heart_at(88, 10, "lub", 0.75)
    SG.heart_at(88, 11, "dub", 0.85)
    SG.accent(t_of(88), "end", "final chord", 1.0)
    ST.update(off=0, tr=0, harm=None)

    render_continuous()
    return SG.T


# ------------------------------------------------------------------ continuous instruments
def render_continuous():
    SG.render_lines()                       # fiddles, shawm pair, fiddle-section pads (absolute times)
    for name, notes, kw in (("fidlead", FIDLEAD, dict(vib=18)), ("descant", DESCANT, dict(vib=20))):
        for k, ph in enumerate(SG.phrases(notes, BEAT * 0.9) if notes else []):
            t0 = ph[0][0]
            rel = [(t - t0, d, m, v) for (t, d, m, v) in ph]
            total = rel[-1][0] + rel[-1][1] + 0.12
            y = I.fiddle(rel, total, vel=1.0, seed=500 + k * 7 + (3 if name == "descant" else 0), accent=0.45, **kw)
            SG.T[name].add(y, t0, 1.0, 0.18 if name == "fidlead" else 0.3)
    # hurdy-gurdy drone (G / D; D / D for the lament), up a tone from the key change
    plan = [(0, 14, [43, 50], 1.0), (14, 20, [43, 50], 0.8), (20, 36, [43, 50], 0.75), (36, 43, [50, 62], 0.9),
            (43, 50, [43, 50], 0.9), (50, 58, [43, 50], 1.0), (58, 74, [45, 52], 0.9), (74, 81, [52, 64], 0.9),
            (81, 89, [45, 52], 0.9)]
    for (b0, b1, mids, lev) in plan:
        t0 = b0 * BAR
        t1 = b1 * BAR + (2.5 if b1 == 89 else 0.15)
        n = int((t1 - t0) * SR)
        for j, m in enumerate(mids):
            v = I.wheel(n, level=0.2, crank_hz=SG.BPM / 60 / 2, attack=0.03 if b0 == 0 else 0.12, release=0.25)
            y = I.gurdy_string(np.full(n, float(m)), v, force=0.3, beta=0.11 + 0.01 * j, seed=11 + j + b0)
            y = y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.05 * lev
            SG.T["drone"].add(y, t0, 1.0, (-0.35, 0.35)[j])
    trem_hz = 1.0 / (2 * S16)
    for (t0, dur, m, trem, seed) in GLASS:
        y = W.glass(m, dur, 1.0, wobble=26, wobble_hz=0.7, trem=trem, trem_hz=trem_hz, attack=0.6, release=0.4, seed=seed)
        y2 = W.glass(m - 5, dur, 0.6, wobble=30, wobble_hz=0.55, trem=trem, trem_hz=trem_hz, attack=1.0, release=0.4,
                     seed=seed + 1)
        SG.T["glass"].add(y, t0, 1.0, -0.5)
        SG.T["glass"].add(y2, t0, 1.0, 0.5)
