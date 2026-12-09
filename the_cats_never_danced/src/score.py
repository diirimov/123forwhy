"""THE CATS NEVER DANCED - the composition, as an event list.

Grid: 7200/53 BPM (= 135.85, "approximately 136"), chosen so that
  1 bar  = 106 frames @ 60 fps exactly, 1 beat = 26.5 frames,
  1 16th = 5300 samples @ 48 kHz exactly.
36 bars = 63.6 s of music + a ~1 s reverb tail.
"""
import numpy as np
from hook_lab import CANDIDATES, MIYAKO, deg2midi

SR = 48000
S16 = 5300
BEAT = 4 * S16
BAR = 16 * S16
BPM = 60 * SR / BEAT
N_BARS = 36

SECTIONS = [  # name, first bar, last bar (inclusive), description
    ("HOOK_INTRO", 0, 1, "Shamisen states the hook immediately; odaiko impact, shime roll, koto sweep into the drop"),
    ("ENTRANCE", 2, 5, "Drop: kick, sub bass, hyoshigi backbeat, taiko groove locked to the hook's 3-3-2 accents"),
    ("DEVELOPMENT", 6, 13, "Hook with rhythmic variations (ornamented, then open-string pedal); koto counter-line with bends"),
    ("DARK_VARIATION", 14, 19, "Shift to G miyako-bushi: low tsugaru riff, shakuhachi lament, half-time taiko over a straight kick"),
    ("INTENSIFY", 20, 27, "Tremolo hook, koto 16th cross-rhythms, dense taiko; wooden-clapper build and 1/8 gap"),
    ("CLIMAX_HOOK", 28, 33, "Strongest hook: shamisen in octaves, koto harmony, shakuhachi descant, taiko on every hook accent"),
    ("RESOLUTION", 34, 35, "Final odaiko, hook cell echoed by koto, shakuhachi falls away, distant mew"),
]

# chosen hook (see hook_lab.py)
H = CANDIDATES["F_hybrid_tresillo"]
H_ALT1 = CANDIDATES["A_chant_332"][0]           # used as a rhythmic variation bar
RIFF = CANDIDATES["B_tsugaru_riff"]             # dark section ostinato

G_MIYAKO = [0, 1, 5, 7, 8]                      # G Ab C D Eb when tonic = G

rng = np.random.default_rng(136)
EVENTS = []
CUES = []


def T(bar, pos=0.0):
    return int(round(bar * BAR + pos * S16))


def ev(inst, bar, pos, human_ms=0.0, **kw):
    t = T(bar, pos)
    if human_ms:
        t += int(rng.normal(0, human_ms) * SR / 1000)
    EVENTS.append(dict(inst=inst, t=max(0, t), **kw))


def cue(bar, pos, kind, label):
    CUES.append(dict(bar=bar, pos16=pos, t=T(bar, pos) / SR, kind=kind, label=label))


def hv(v, s=0.04):
    return float(np.clip(v + rng.normal(0, s), 0.05, 1.0))


# --------------------------------------------------------------------------- #
# helpers for melodic instruments
# --------------------------------------------------------------------------- #
def play_bar(inst, bar, notes, vel=0.9, scale=MIYAKO, tonic=62, oct_=0, dur_scale=1.0,
             accent=True, human=1.2, cue_kind=None, **extra):
    for p, d, l in notes:
        m = deg2midi(d, scale, tonic) + 12 * oct_
        acc = 1.0 if (not accent or p in (0, 3, 6, 10, 12) or l >= 2) else 0.86
        ev(inst, bar, p, human, midi=m, dur=l * S16 / SR * dur_scale, vel=hv(vel * acc), **extra)
        if cue_kind:
            cue(bar, p, cue_kind, f"{inst} {m}")


def ornament(notes):
    """Upper-neighbour grace notes (1/32 before) on long, accented notes + re-strike on long tails."""
    out = []
    for p, d, l in notes:
        if l >= 3 and p > 0:
            out.append((p - 0.5, d + 1, 0.5))
        out.append((p, d, l if l < 3 else l - 1))
        if l >= 3:
            out.append((p + l - 1, d, 1))
    return out


def pedal(notes, low=0):
    """Tsugaru-style: long notes become melody + open low-string thrums."""
    out = []
    for p, d, l in notes:
        out.append((p, d, 1 if l > 1 else l))
        for k in range(1, int(l)):
            out.append((p + k, low if k % 2 else d, 1))
    return out


def tremolo(notes):
    out = []
    for p, d, l in notes:
        for k in range(int(l)):
            out.append((p + k, d, 1))
    return out


# --------------------------------------------------------------------------- #
# harmony (bass roots) per hook bar
# --------------------------------------------------------------------------- #
D2, Eb2, Bb1, A1, G1, Ab1, C2 = 38, 39, 34, 33, 31, 32, 36
HOOK_HARM = [[(0, D2)], [(0, Bb1), (8, A1)], [(0, D2)], [(0, Eb2), (8, D2)]]

BASS_PAT = {
    "off8": [(2, 0, 2), (6, 0, 2), (10, 0, 2), (14, 0, 2)],
    "gallop": [(2, 0, 1), (3, 0, 1), (6, 12, 1), (7, 0, 1), (10, 0, 1), (11, 0, 1), (14, 12, 1), (15, 0, 1)],
    "roll": [(1, 0, 1), (2, 0, 1), (3, 12, 1), (5, 0, 1), (6, 0, 1), (7, 12, 1), (9, 0, 1), (10, 0, 1),
             (11, 12, 1), (13, 0, 1), (14, 12, 1), (15, 0, 1)],
    "dark": [(3, 0, 2), (6, 0, 2), (10, 0, 1), (11, 12, 1), (14, 0, 2)],
    "climax": [(2, 0, 1), (3, 12, 1), (6, 0, 1), (7, 12, 1), (10, 0, 1), (11, 0, 1), (13, 12, 1), (14, 0, 1), (15, 12, 1)],
}


def root_at(harm, pos):
    r = harm[0][1]
    for p, m in harm:
        if pos >= p:
            r = m
    return r


def bass_bar(bar, harm, pat, vel=0.9, cutoff=850, env_amt=2200):
    prev = None
    for p, o, l in BASS_PAT[pat]:
        m = root_at(harm, p) + o
        sl = prev if (prev is not None and abs(prev - m) not in (0, 12) and abs(prev - m) < 7) else None
        ev("bass", bar, p, 0, midi=m, dur=l * S16 / SR * 0.92, vel=vel * (1.0 if o == 0 else 0.85),
           cutoff=cutoff, env_amt=env_amt, slide_from=sl)
        prev = m


# --------------------------------------------------------------------------- #
# koto cross-rhythm arpeggio (3 against 4 - the hypnotic engine)
# --------------------------------------------------------------------------- #
KOTO_CELLS = {D2: [62, 69, 74], Bb1: [58, 65 - 0, 70], A1: [57, 63, 69], Eb2: [63, 70, 75],
              G1: [55, 62, 67], Ab1: [56, 63, 68], C2: [60, 67, 72]}
KOTO_CELLS[Bb1] = [58, 62, 70]    # Bb D Bb (no F in the mode)


def koto_arp(bar, harm, vel=0.55, start=0, end=16, octave=0, group=3):
    for p in range(start, end):
        k = (bar * 16 + p) % group
        cell = KOTO_CELLS[root_at(harm, p)]
        m = cell[k % 3] + 12 * octave + (12 if (group == 4 and k == 3) else 0)
        ev("koto", bar, p, 1.0, midi=m, dur=0.12, vel=hv(vel * (1.0 if k == 0 else 0.72), 0.03), ring=0.45)


# --------------------------------------------------------------------------- #
# drums
# --------------------------------------------------------------------------- #
def kick_bar(bar, positions=(0, 4, 8, 12), vel=1.0):
    for p in positions:
        ev("kick", bar, p, 0, vel=vel)


def backbeat(bar, positions=(4, 12), vel=0.85, clap=True):
    for p in positions:
        ev("hyoshigi", bar, p, 0.6, vel=hv(vel))
        if clap:
            ev("clap", bar, p, 0, vel=hv(vel * 0.8))


def hats(bar, mode="off8", vel=0.5):
    if mode == "off8":
        for p in (2, 6, 10, 14):
            ev("hat", bar, p, 0.8, vel=hv(vel), open_=False)
    elif mode == "16":
        for p in range(16):
            ev("hat", bar, p, 0.8, vel=hv(vel * (1.0 if p % 4 == 2 else 0.55)), open_=False)
    elif mode == "open":
        for p in (2, 6, 10, 14):
            ev("hat", bar, p, 0.8, vel=hv(vel), open_=True)
        for p in (0, 1, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15):
            ev("hat", bar, p, 0.8, vel=hv(vel * 0.45), open_=False)


def suzu(bar, mode="16", vel=0.42):
    rng_p = range(16) if mode == "16" else (2, 6, 10, 14)
    for p in rng_p:
        ev("suzu", bar, p, 1.5, vel=hv(vel * (1.0 if p % 4 == 2 else 0.6)))


def shime(bar, mode="8", vel=0.6, start=0, end=16):
    if mode == "8":
        ps = [p for p in range(start, end) if p % 2 == 0]
    elif mode == "tenteke":    # ten - te-ke - ten : accent pattern
        ps = list(range(start, end))
    else:
        ps = list(range(start, end))
    for p in ps:
        acc = 1.0 if p % 4 == 0 else (0.75 if p % 2 == 0 else 0.5)
        ev("shime", bar, p, 1.2, vel=hv(vel * acc))


CHU_GROOVES = {
    # taiko groove shares the hook's 3-3-2 accent map
    "T1": [(0, 1.0), (3, 0.85), (6, 0.85), (10, 0.75), (12, 0.6)],
    "T2": [(0, 1.0), (3, 0.85), (6, 0.85), (8, 0.5), (10, 0.75), (11, 0.45), (12, 0.6), (14, 0.5)],
    "T3": [(0, 1.0), (2, 0.4), (3, 0.85), (5, 0.4), (6, 0.85), (8, 0.6), (9, 0.4), (10, 0.8), (12, 0.7), (13, 0.4), (14, 0.7), (15, 0.5)],
    "half": [(0, 1.0), (8, 1.0), (11, 0.5), (14, 0.6)],
}


def chu(bar, groove, vel=0.85):
    for i, (p, a) in enumerate(CHU_GROOVES[groove]):
        kind = "chu" if a >= 0.7 else "chu_hi"
        ev(kind, bar, p, 1.5, vel=hv(vel * a), detune=float(rng.normal(0, 8)))


def kachi(bar, positions, vel=0.6):
    for p in positions:
        ev("kachi", bar, p, 1.0, vel=hv(vel))


def odaiko(bar, pos=0, vel=1.0, label="odaiko"):
    ev("odaiko", bar, pos, 0, vel=vel)
    cue(bar, pos, "odaiko", label)


def taiko_fill(bar, start, end, vel=0.8, crescendo=True):
    n = end - start
    for i, p in enumerate(range(start, end)):
        v = vel * (0.55 + 0.45 * i / max(1, n - 1)) if crescendo else vel
        kind = ["chu_hi", "chu_hi", "chu", "chu"][i % 4] if i < n - 2 else "chu"
        ev(kind, bar, p, 1.0, vel=hv(v), detune=float(-30 * i / n))
    cue(bar, start, "fill", f"taiko fill {n} x 16th")


# =========================================================================== #
# COMPOSITION
# =========================================================================== #
def compose():
    EVENTS.clear(); CUES.clear()
    for name, b0, b1, desc in SECTIONS:
        cue(b0, 0, "section", name)

    # ---------------- HOOK_INTRO (bars 0-1, 0.00-3.53 s) -------------------- #
    play_bar("sham", 0, H[0], 0.95, cue_kind="hook")
    play_bar("sham", 1, H[1], 0.95, cue_kind="hook")
    odaiko(0, 0, 1.0, "opening impact")
    ev("bass", 0, 0, 0, midi=26, dur=1.1, vel=0.75, cutoff=120, env_amt=200, slide_from=None)   # sub boom D1
    chu(1, "T1", 0.55)
    kachi(0, [8, 10, 12, 14], 0.45)
    shime(1, "16", 0.55, start=8, end=16)       # roll into the drop
    for i, m in enumerate([62, 63, 67, 69, 70, 74, 75, 79, 81]):   # koto sweep (sukui-zume gliss)
        ev("koto", 1, 12 + i * 4 / 9, 0, midi=m, dur=0.1, vel=0.25 + 0.05 * i, ring=0.6)
    cue(1, 12, "transition", "koto sweep into drop")

    # ---------------- ENTRANCE (bars 2-5, 3.53-10.59 s) --------------------- #
    for i, bar in enumerate(range(2, 6)):
        hb = H[i]
        play_bar("sham", bar, hb, 0.92, cue_kind="hook")
        kick_bar(bar)
        backbeat(bar, vel=0.82)
        chu(bar, "T1", 0.8)
        bass_bar(bar, HOOK_HARM[i], "off8" if bar < 4 else "gallop")
        if bar >= 3:
            suzu(bar, "off8", 0.4)
        if bar >= 4:
            koto_arp(bar, HOOK_HARM[i], 0.42)
            shime(bar, "8", 0.5)
    odaiko(2, 0, 1.0, "DROP")
    cue(2, 0, "drop", "beat enters")
    cue(3, 0, "change", "suzu bells enter")
    cue(4, 0, "change", "koto cross-rhythm + galloping bass")
    taiko_fill(5, 12, 16, 0.8)
    kachi(5, [12, 13, 14, 15], 0.5)

    # ---------------- DEVELOPMENT (bars 6-13, 10.59-24.71 s) ---------------- #
    # cycle 1 (6-9): ornamented hook, A-chant bar as rhythmic variation, koto counter-line
    dev1 = [ornament(H[0]), ornament(H[1]), H_ALT1, ornament(H[3])]
    koto_counter = [
        [(0, 3, 6, (0.18, 100, 0.10)), (8, 2, 4, None), (12, 3, 4, None)],
        [(0, 4, 6, None), (6, 5, 2, None), (8, 3, 8, (0.25, 100, 0.12, 0.6))],
        [(0, 3, 6, (0.18, 100, 0.10)), (8, 2, 4, None), (12, 1, 4, None)],
        [(0, 1, 6, (0.0, -100, 0.001, 0.12)), (8, 0, 8, None)],
    ]
    for i, bar in enumerate(range(6, 10)):
        play_bar("sham", bar, dev1[i], 0.92, cue_kind="hook")
        kick_bar(bar); backbeat(bar, vel=0.85); chu(bar, "T2", 0.8)
        bass_bar(bar, HOOK_HARM[i], "gallop")
        hats(bar, "off8", 0.45); suzu(bar, "16" if bar >= 8 else "off8", 0.38)
        for p, d, l, bend in koto_counter[i]:
            ev("koto", bar, p, 1.0, midi=deg2midi(d) - 12, dur=l * S16 / SR, vel=hv(0.68), ring=0.9,
               bend=bend)
        if bar >= 8:
            shime(bar, "tenteke", 0.5)
    cue(6, 0, "change", "hook variation 1: grace notes + koto counter-line")
    cue(8, 0, "change", "chant-bar rhythmic variation, shime ten-teke")
    ev("hat", 7, 14, 0, vel=0.55, open_=True)
    ev("shaku", 9, 8, 0, midi=74, dur=0.55, vel=0.7, scoop=-150, muraiki=0.6, end_fall=-350, vib_depth=0)
    cue(9, 8, "accent", "shakuhachi muraiki swoop")
    kachi(9, [14, 15], 0.6)

    # cycle 2 (10-13): open-string pedal hook (tsugaru drive), koto harmony stabs, rolling bass
    for i, bar in enumerate(range(10, 14)):
        play_bar("sham", bar, pedal(H[i]), 0.9, cue_kind="hook")
        bass_bar(bar, HOOK_HARM[i], "roll")
        hats(bar, "16", 0.42); suzu(bar, "16", 0.4); shime(bar, "tenteke", 0.55)
        for p, d, l in H[i]:
            if l >= 2:
                ev("koto", bar, p, 1.0, midi=deg2midi(d - 2), dur=l * S16 / SR, vel=hv(0.6), ring=0.5)
        if bar < 13:
            kick_bar(bar); backbeat(bar, vel=0.85); chu(bar, "T2", 0.82)
        else:
            kick_bar(bar, (0, 4)); backbeat(bar, (4,), 0.85)
            chu(bar, "T1", 0.8)
    odaiko(10, 0, 0.9, "pedal-hook variation")
    cue(10, 0, "change", "hook variation 2: open-string pedal drive, koto harmony")
    cue(12, 0, "change", "koto stabs + full ten-teke")
    taiko_fill(13, 8, 16, 0.85)
    ev("shaku", 13, 8, 0, midi=69, dur=0.85, vel=0.75, scoop=-120, muraiki=0.5, glide_to=74, glide_at=0.55,
       vib_depth=12, end_fall=-60)
    cue(13, 8, "transition", "kick drops out, taiko fill + shakuhachi rise")

    # ---------------- DARK_VARIATION (bars 14-19, 24.71-35.29 s) ------------ #
    dark_harm = [[(0, G1)], [(0, G1)], [(0, Ab1)], [(0, G1)], [(0, Eb2)], [(0, D2), (12, A1)]]
    shaku_dark = [
        [(0, 74, 6), (6, 75, 2), (8, 74, 4), (12, 72, 4)],
        [(0, 68, 8), (8, 67, 8)],
        [(0, 67, 4), (4, 68, 2), (6, 72, 2), (8, 74, 4), (12, 75, 4)],
        [(0, 74, 6), (6, 72, 2), (8, 68, 8)],
        [(0, 75, 6), (6, 74, 2), (8, 70, 4), (12, 69, 4)],
        [(0, 70, 2), (2, 69, 2), (4, 63, 4), (8, 62, 8)],
    ]
    for i, bar in enumerate(range(14, 20)):
        kick_bar(bar)
        backbeat(bar, (8,), 0.9)                # half-time backbeat over a straight kick
        chu(bar, "half", 0.9)
        hats(bar, "off8", 0.4)
        suzu(bar, "off8", 0.32)
        kachi(bar, [3, 6, 11, 14], 0.4)
        odaiko(bar, 0, 0.95, "dark downbeat") if bar % 2 == 0 else ev("odaiko", bar, 0, 0, vel=0.75)
        bass_bar(bar, dark_harm[i], "dark", 0.92, cutoff=520, env_amt=1500)
        # low shamisen tsugaru riff: G miyako for 14-17, back to D for 18-19
        if bar < 18:
            r = RIFF[1] if i % 2 else RIFF[0]
            play_bar("sham", bar, r, 0.78, scale=G_MIYAKO, tonic=55)
        else:
            play_bar("sham", bar, RIFF[2] if bar == 18 else RIFF[3], 0.8, tonic=50)
        for p, m, l in shaku_dark[i]:
            ev("shaku", bar, p, 0, midi=m, dur=l * S16 / SR * 0.97, vel=0.72 if l < 6 else 0.8,
               scoop=-90 if l >= 4 else -40, vib_depth=22 if l >= 6 else 10, vib_delay=0.25,
               end_fall=-80 if l >= 8 else 0, breath=0.32)
            cue(bar, p, "melody", f"shakuhachi {m}")
    # koto echoes the hook cell in the dark mode: "G G Ab G"
    for p, d, l in [(8, 5, 2), (10, 5, 1), (11, 6, 3), (14, 5, 2)]:
        ev("koto", 15, p, 1.0, midi=deg2midi(d, G_MIYAKO, 55), dur=l * S16 / SR, vel=0.6, ring=0.9,
           bend=(0.12, 100, 0.08) if d == 6 else None)
    cue(15, 8, "accent", "koto echoes hook cell (G G Ab G)")
    ev("mew", 15, 12.5, 0, m0=79, m1=80, m2=75, dur=0.5, vel=0.32, pan=-0.55, far=True)
    cue(15, 12.5, "cat", "distant mew (answer)")
    ev("mew", 17, 8, 0, m0=75, m1=80, m2=74, dur=0.62, vel=0.5, pan=0.4, far=False)
    cue(17, 8, "cat", "mew answers the shakuhachi")
    cue(14, 0, "change", "mode shift to G miyako; half-time backbeat")
    cue(16, 0, "change", "harmony to Ab (darkest point)")
    cue(18, 0, "change", "return toward D (Eb -> D cadence)")
    taiko_fill(19, 8, 16, 0.85)
    shime(19, "16", 0.55, start=8, end=16)

    # ---------------- INTENSIFY (bars 20-27, 35.29-49.41 s) ----------------- #
    song = CANDIDATES["C_minyo_song"]
    for i, bar in enumerate(range(20, 28)):
        hi = i % 4
        harm = HOOK_HARM[hi]
        if bar < 24:
            play_bar("sham", bar, tremolo(H[hi]), 0.88, cue_kind="hook")
        else:
            play_bar("sham", bar, ornament(H[hi]), 0.94, cue_kind="hook")
            play_bar("sham2", bar, H[hi], 0.8, oct_=-1)
        last = bar == 27
        kick_bar(bar, (0, 4, 8, 10, 12) if last else (0, 4, 8, 12))
        if not last:
            backbeat(bar, vel=0.88)
            hats(bar, "16", 0.45)
            suzu(bar, "16", 0.42)
            shime(bar, "tenteke", 0.6)
            chu(bar, "T3", 0.82)
            bass_bar(bar, harm, "roll", 0.92, cutoff=950 + 80 * i)
            koto_arp(bar, harm, 0.5 + 0.02 * i, group=3 if bar < 24 else 4, octave=1 if bar == 25 else 0)
        else:
            backbeat(bar, (4,), 0.9, clap=True)
            # build: clapper roll (tsuke-uchi style) + taiko roll, gap on the last 1/8
            for p in range(8, 14):
                ev("hyoshigi", bar, p, 0, vel=0.5 + 0.08 * (p - 8))
                ev("hyoshigi", bar, p + 0.5, 0, vel=0.45 + 0.08 * (p - 8))
            for p in range(0, 14):
                ev("shime", bar, p, 0, vel=0.45 + 0.04 * p)
                ev("shime", bar, p + 0.5, 0, vel=0.35 + 0.04 * p)
            bass_bar(bar, harm, "roll", 0.95, cutoff=1500)
            koto_arp(bar, harm, 0.62, end=14, group=4)
        if bar in (20, 22, 24, 26):
            odaiko(bar, 0, 0.95, "intensify downbeat")
        # shakuhachi descant (min'yo song shape, an octave up) from bar 24
        if 24 <= bar <= 26:
            for p, d, l in song[bar - 24]:
                ev("shaku", bar, p, 0, midi=deg2midi(d) + 12, dur=l * S16 / SR * 0.95, vel=0.62,
                   scoop=-70, vib_depth=16, vib_delay=0.2, breath=0.25)
    for p in range(8, 12):
        ev("chu", 26, p * 2 / 2 + 4, 0, vel=0.6 + 0.08 * (p - 8))
    taiko_fill(27, 4, 14, 0.9)
    ev("shaku", 27, 0, 0, midi=81, dur=1.45, vel=0.7, scoop=-200, vib_depth=26, vib_delay=0.15, swell=0.6,
       breath=0.3)
    # koto rising tremolo in the build
    for p in range(0, 14):
        ev("koto", 27, p + 0.5, 0, midi=[74, 75, 79, 81][min(3, p // 4)], dur=0.06, vel=0.3 + 0.03 * p, ring=0.2)
    cue(20, 0, "change", "tremolo hook + koto 16th cross-rhythm, dense taiko")
    cue(22, 0, "change", "intensify: second tremolo cycle")
    cue(24, 0, "change", "shamisen octave doubling + shakuhachi descant, koto 4-groups")
    cue(26, 0, "change", "build begins (taiko pulse)")
    cue(27, 8, "build", "clapper + shime roll (32nds)")
    cue(27, 14, "gap", "1/8 silence - only the shamisen pickup")
    play_bar("sham", 27, [(14, 3, 1), (15, 4, 1)], 1.0, accent=False)

    # ---------------- CLIMAX_HOOK (bars 28-33, 49.41-60.00 s) --------------- #
    clim = [H[0], H[1], H[2], H[3], H[0], H[3]]
    harms = [HOOK_HARM[0], HOOK_HARM[1], HOOK_HARM[2], HOOK_HARM[3], HOOK_HARM[0], HOOK_HARM[3]]
    descant = [
        [(0, 81, 16)],
        [(0, 82, 8), (8, 81, 8)],
        [(0, 81, 16)],
        [(0, 82, 6), (6, 81, 2), (8, 79, 8)],
        [(0, 86, 16)],
        [(0, 87, 8), (8, 86, 8)],
    ]
    for i, bar in enumerate(range(28, 34)):
        hb = clim[i]
        orn = ornament(hb)
        play_bar("sham", bar, orn, 1.0, cue_kind="hook")
        play_bar("sham2", bar, hb, 0.85, oct_=-1)
        # koto parallel harmony (scale-step below)
        for p, d, l in hb:
            ev("koto", bar, p, 1.0, midi=deg2midi(d - 2), dur=l * S16 / SR, vel=hv(0.55), ring=0.4)
        kick_bar(bar)
        backbeat(bar, vel=0.92)
        hats(bar, "open", 0.5)
        suzu(bar, "16", 0.45)
        shime(bar, "tenteke", 0.6)
        # taiko locked to the hook's accents -> animation hit points
        for p, d, l in hb:
            if l >= 2 or p in (0, 3, 6):
                ev("chu", bar, p, 1.0, vel=hv(0.9 if p in (0, 3, 6) else 0.7), detune=float(rng.normal(0, 8)))
                cue(bar, p, "hit", "taiko on hook accent")
        odaiko(bar, 0, 1.0, "climax downbeat")
        bass_bar(bar, harms[i], "climax", 0.95, cutoff=1000, env_amt=2600)
        for p, m, l in descant[i]:
            ev("shaku", bar, p, 0, midi=m, dur=l * S16 / SR * 0.97, vel=0.6, scoop=-100 if p == 0 else -40,
               vib_depth=22, vib_delay=0.2, breath=0.22, muraiki=0.35 if (p == 0 and i in (0, 4)) else 0.0)
    cue(28, 0, "drop", "CLIMAX: full hook")
    cue(30, 0, "change", "hook call repeats (all layers)")
    cue(32, 0, "change", "final statement, descant up an octave")
    cue(33, 8, "accent", "final cadence Eb -> D")
    ev("hat", 31, 14, 0, vel=0.6, open_=True)
    taiko_fill(31, 12, 16, 0.85)

    # ---------------- RESOLUTION (bars 34-35, 60.00-63.60 s) ---------------- #
    odaiko(34, 0, 1.0, "final impact")
    ev("chu", 34, 0, 0, vel=0.9, detune=0.0)
    ev("kick", 34, 0, 0, vel=0.9)
    ev("bass", 34, 0, 0, midi=26, dur=2.2, vel=0.8, cutoff=110, env_amt=150, slide_from=None)
    play_bar("sham", 34, [(0, 5, 2), (2, 5, 1), (3, 6, 3), (6, 5, 4)], 0.85)
    for p, d, l in [(8, 0, 2), (10, 0, 1), (11, 1, 3), (14, 0, 2)]:
        ev("koto", 34, p, 0.5, midi=deg2midi(d), dur=l * S16 / SR, vel=0.62, ring=1.4,
           bend=(0.05, 100, 0.08, 0.25) if d == 1 else None)
    ev("shaku", 34, 8, 0, midi=74, dur=2.6, vel=0.62, scoop=-120, vib_depth=20, vib_delay=0.4, end_fall=-180,
       breath=0.4, release=0.5)
    ev("mew", 35, 6, 0, m0=69, m1=74, m2=69, dur=0.7, vel=0.28, pan=0.6, far=True)
    ev("koto", 35, 12, 0, midi=86, dur=0.3, vel=0.25, ring=1.2)
    ev("odaiko", 35, 12, 0, vel=0.35)
    cue(34, 0, "change", "drums stop - hook cell rings out")
    cue(34, 8, "accent", "koto echo with Eb bend")
    cue(35, 6, "cat", "last distant mew")
    cue(35, 12, "end", "final koto harmonic + soft odaiko")
    # ---------------- extra 2-bar-or-less variations ------------------------ #
    cue(7, 14, "accent", "open hat + kachi pickup")
    kachi(7, [13, 15], 0.55)
    ev("chu", 11, 14, 0, vel=0.85, detune=-20.0); ev("chu", 11, 15, 0, vel=0.95, detune=-35.0)
    cue(11, 14, "accent", "taiko don-don pickup")
    ev("shaku", 21, 12, 0, midi=81, dur=0.22, vel=0.62, scoop=-250, muraiki=0.8, vib_depth=0, end_fall=-500,
       release=0.08)
    cue(21, 12, "accent", "shakuhachi breath stab")
    kachi(23, [12, 13, 14, 15], 0.6)
    cue(23, 12, "accent", "kachi rim run")
    cue(25, 0, "change", "koto lifts an octave")
    ev("odaiko", 29, 14, 0, vel=0.7); ev("odaiko", 29, 15, 0, vel=0.85)
    cue(29, 14, "accent", "odaiko double")
    ev("hat", 33, 6, 0, vel=0.6, open_=True)
    cue(33, 6, "accent", "open hat lift before final cadence")
    cue(21, 0, "change", "hook answer, bass roll")
    cue(18, 8, "accent", "shakuhachi Bb-A lament over Eb")
    return EVENTS, CUES


if __name__ == "__main__":
    e, c = compose()
    from collections import Counter
    print(len(e), "events;", Counter(x["inst"] for x in e))
    print("BPM", BPM, "bar s", BAR / SR, "end s", N_BARS * BAR / SR)
