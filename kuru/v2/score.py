"""
KURU V2 -- DARK JUNGLE DANCE: the score.

140 BPM, D minor, 38 bars + ring-out = 67.593 s (the film's length). 16th grid with a light shuffle.

THE HOOK (bamboo flute, doubled by a hard-mallet balafon), over the Andalusian walk Dm | C | Bb | A:
    Dm  D5 . D5 Bb5 . . A5 . G5 A5 F5 . . .      "da - da - BWAAH - ah - di - di - DAAAH"
    C   G5 . F5 E5  . . D5 . C5 D5 E5 . . .      (same rhythm, one step down)
    Bb  D5 . D5 Bb5 . . A5 . G5 A5 D6 . . .      (the climb to the top D)
    A   C#6 . A5 G5 . F5 E5 . | (laugh space) |
  rhythm 2-1-3-2-1-1-4 against four-on-the-floor; the minor-6th sigh D5->Bb5->A5 is its signature.
  When the laughter joins, the long note is cut short and the laugh answers on steps 12-13-14 of each bar
  ("ha-ha-HA"), and fills the second half of the 4th bar: call and response, every bar.

SECTIONS (bar numbers from 1 in the sync sheet; 0-based here)
   0- 3 intro_hook   the hook from the first downbeat; light percussion, filter opening, room for the voice-over;
                     a little giggle teases the drop
   4-11 groove       full organic groove + bouncy bass; hook A, then the 3-3-2 B theme; almost no laughter
  12-15 laugh_hook   the giggle answers the flute (playful)
  16-19 laugh_drive  energetic laughs answer (female D5 / low male "ha"); bar 19: "ha-ha  KICK  ha-ha-ha  BASS  HA!"
  20-27 night        the groove keeps going; Dm-Eb (Phrygian), ocarina, mbira, frogs on the beat; the laughter
                     drifts far away and turns tired, then hysterical (wheeze, falling run)
  28-37 finale       hook + laughter + counter-melody + strongest bass; peak at 32; laugh break at 36;
                     last hook at 37; final hit on bar 38 and one last laugh in the dark
"""
import numpy as np
import common as C
from common import ts, at, bt, n, S16, BAR, BEAT
import dsp as D
from dsp import SR
import inst2 as I
import wind as W
import laughs as L
import jungle as J
import os
V3 = os.environ.get("KURU_VERSION", "3") == "3"

# ============================================================================ harmony
CH = {  # bass root, chord tones (pcs), 4th-octave voicing
    "Dm": (38, [2, 5, 9], [62, 65, 69]), "C": (36, [0, 4, 7], [60, 64, 67]), "Bb": (34, [10, 2, 5], [62, 65, 70]),
    "A": (33, [9, 1, 4], [61, 64, 69]), "A7": (33, [9, 1, 4, 7], [61, 64, 67, 69]), "Gm": (31, [7, 10, 2], [62, 67, 70]),
    "Eb": (39, [3, 7, 10], [63, 67, 70]), "F": (41, [5, 9, 0], [60, 65, 69]),
}
AND = ["Dm", "C", "Bb", "A"]
CHORDS = (AND * 2 + ["Gm", "Dm", "Bb", "A"] + AND * 2 +
          ["Dm", "Eb", "Dm", "Eb", "Bb", "C", "Dm", "A"] + AND * 2 + ["A", "Dm"])
assert len(CHORDS) == 38, len(CHORDS)


def chord(bar):
    return CH[CHORDS[min(bar, 37)]] if bar < 38 else CH["Dm"]


def tones(bar):
    return chord(bar)[1]


# ============================================================================ notation
def mel(spec):
    """'0:2:D5 3:3:Bb5:sc1 10:4:F5:f.5:v30:x.9' -> [dict(s, l, m, scoop, fall, vib, v)]"""
    out = []
    for tok in spec.split():
        p = tok.split(":")
        d = dict(s=float(p[0]), l=float(p[1]), m=n(p[2]))
        for f in p[3:]:
            if f.startswith("sc"):
                d["scoop"] = float(f[2:])
            elif f.startswith("f"):
                d["fall"] = float(f[1:])
            elif f.startswith("v"):
                d["vib"] = float(f[1:])
            elif f.startswith("x"):
                d["v"] = float(f[1:])
            elif f == "t":
                d["tongue"] = True
            elif f == "sl":
                d["slur"] = True
            elif f.startswith("g"):
                d["gate"] = float(f[1:])
        out.append(d)
    return out


H1 = "0:2:D5:sc.5 2:1:D5 3:3:Bb5:sc1 6:2:A5:sl 8:1:G5 9:1:A5:sl 10:4:F5:v26"
H2 = "0:2:G5:sc.4 2:1:F5 3:3:E5:sc.6 6:2:D5:sl 8:1:C5 9:1:D5:sl 10:4:E5:v26"
H3 = "0:2:D5:sc.5 2:1:D5 3:3:Bb5:sc1 6:2:A5:sl 8:1:G5 9:1:A5:sl 10:4:D6:sc1:v30"
H4 = "0:2:C#6:sc.6 2:1:A5:sl 3:2:G5 5:1:F5:sl 6:2:E5:f.5"
HOOK = [mel(H1), mel(H2), mel(H3), mel(H4)]


def short(notes, last_len=2, fall=0.35):
    """laugh version: the long last note is cut so the laugh can answer on steps 12-14"""
    out = [dict(x) for x in notes]
    if out[-1]["l"] >= 4:
        out[-1]["l"] = last_len
        out[-1]["fall"] = fall
        out[-1].pop("vib", None)
    return out


HOOK_L = [short(HOOK[0]), short(HOOK[1]), short(HOOK[2]), HOOK[3]]
# B theme: 3-3-2 falling sequences (bars 8-11, over Gm Dm Bb A)
B_TH = [mel("0:3:G5:sc.5 3:3:Bb5 6:2:A5:sl 8:3:G5 11:3:F5 14:2:D5"),
        mel("0:3:F5:sc.5 3:3:A5 6:2:G5:sl 8:3:F5 11:3:E5 14:2:D5"),
        mel("0:3:D6:sc1 3:3:C6 6:2:Bb5:sl 8:3:A5 11:3:G5 14:2:F5"),
        mel("0:2:E5 2:1:F5:sl 3:3:G5:sc.5 6:2:A5:f.4")]
# night theme (ocarina), bars 20-23 and its answer 24-27 (flute, low and breathy)
OCA = [mel("0:6:A5:v30 6:2:G5 8:6:F5:v26 14:2:E5"),
       mel("0:4:G5:sc.6 4:4:Bb5:v30 8:6:G5:v26 14:2:Eb5"),
       mel("0:2:D5 2:2:F5 4:4:A5:v30 8:2:Bb5 10:6:A5:v30"),
       mel("0:6:Bb5:sc1:v34 6:2:G5 8:8:Eb5:v30:f.6")]
# harmony a third/sixth under the hook for the peak (ocarina)
HARM = [mel("0:2:A4 2:1:A4 3:3:F5:sc.6 6:2:F5 8:1:D5 9:1:F5 10:2:D5"),
        mel("0:2:E5 2:1:D5 3:3:C5 6:2:B4 8:1:A4 9:1:B4 10:2:C5"),
        mel("0:2:Bb4 2:1:Bb4 3:3:F5:sc.6 6:2:F5 8:1:D5 9:1:F5 10:2:Bb5"),
        mel("0:2:A5 2:1:E5 3:2:E5 5:1:D5 6:2:C#5")]


# ============================================================================ players
def gtime(bar, s):
    return ts(at(bar, s))


def flute(bar, notes, vel=0.9, octave=0, inst="flute", trk="flute", bal=True, bal_vel=0.55, plk=False,
          kal=False, seed=None, legato=None):
    notes = [dict(x, m=x["m"] + 12 * octave) for x in notes]
    lg = legato if legato is not None else ("marked" if inst == "flute" else True)
    for t, y in W.phrase(notes, 0, lambda s: gtime(bar, s) + I.hum(2.0), inst=inst, vel=vel, legato=lg,
                         seed=seed if seed is not None else bar * 7 + 3):
        C.add(trk, y, t)
    for nt in notes:
        t = gtime(bar, nt["s"]) + I.hum(1.5)
        d = (gtime(bar, nt["s"] + nt["l"]) - gtime(bar, nt["s"])) * 0.9
        acc = int(nt["s"]) % 16 in (0, 3, 10)
        if bal:
            C.add("baldub", I.sampled("bal" if acc else "baltr", nt["m"], d, bal_vel * (1.0 if acc else 0.85), ring=0.12), t)
        if plk:
            C.add("pluck", I.pluck(nt["m"] - 12, d * 0.8, 0.7, bright=1.0, decay=0.16), t + 0.002)
        if kal:
            C.add("kal", I.sampled("kal", nt["m"] + 12, d, 0.45, ring=0.3), t + 0.004)


OST = [(0, 0), (3, 2), (6, 3), (8, 1), (10, 2), (11, 3), (13, 4), (14, 2)]   # (step, index into chord ladder)


def ladder(bar, base=50):
    """chord tones from ~D3 upwards"""
    pcs = tones(bar)
    out = [m for m in range(base, base + 30) if m % 12 in pcs]
    return out


def mallets(bar, vel=0.5, lo=55, trk="mallet", inst="baltr", steps=None):
    lad = ladder(bar, lo)
    for s, k in OST:
        if steps is not None and s not in steps:
            continue
        g = gtime(bar, s) + I.hum(2.5)
        v = vel * (1.0 if s in (0, 6, 10) else 0.78) * I.rng().uniform(0.9, 1.05)
        C.add(trk, I.sampled(inst, lad[k], S16 * 2.2, v, ring=0.18), g)


def mbira16(bar, vel=0.35, lo=57, every=1):
    lad = ladder(bar, lo)
    lows, highs = lad[:3], lad[3:7]
    for s in range(0, 16, every):
        g = gtime(bar, s) + I.hum(3)
        if s % 2 == 0:
            m = lows[(s // 2) % len(lows)]
            p = -0.55
        else:
            m = highs[(s // 2 + (s // 8)) % len(highs)]
            p = 0.55
        v = vel * (1.0 if s % 4 == 0 else 0.72) * I.rng().uniform(0.85, 1.1)
        C.add("mbira", I.mbira(m, S16 * 2.5, v, ring=0.35), g, pan=p)


RIFF = [(2, 1, 0, 0.95, False), (3, 1, 12, 0.72, True), (6, 1, 0, 0.95, False), (7, 1, 7, 0.6, False),
        (10, 1, 0, 0.95, False), (11, 1, 12, 0.72, True), (14, 1, 0, 0.9, False), (15, 1, 10, 0.62, False)]
RIFF_DRIVE = RIFF[:7] + [(15, 1, 12, 0.78, True)]
RIFF_NIGHT = [(2, 2, 0, 0.9, False), (6, 1, 0, 0.85, False), (7, 1, 12, 0.6, True), (10, 2, 0, 0.9, False),
              (14, 1, 7, 0.7, False), (15, 1, 10, 0.6, False)]
RIFF_PEAK = [(0, 1, 0, 0.7, False)] + RIFF[:6] + [(12, 1, 7, 0.7, False), (13, 1, 10, 0.7, False),
                                                  (14, 1, 12, 0.85, True), (15, 1, 15, 0.7, True)]


def bass(bar, riff=RIFF, vel=1.0, root=None, skip=()):
    r0 = chord(bar)[0] if root is None else root
    if r0 < 33:
        r0 += 12            # keep the walk between A1 and D2 ... G2
    for s, l, iv, v, pop in riff:
        if s in skip:
            continue
        g = gtime(bar, s) + I.hum(1.0)
        d = gtime(bar, s + l) - gtime(bar, s)
        C.add("bass", I.bounce_bass([(0, r0 + iv)], d * 0.92, v * vel, pop=pop), g)


def sub(bar, beats=4, vel=0.5):
    r0 = chord(bar)[0]
    if r0 < 33:
        r0 += 12
    x = np.sin(2 * np.pi * D.mtof(r0 - 12 + 12) * np.arange(int(beats * BEAT * SR)) / SR)
    x *= np.minimum(1, np.arange(len(x)) / (0.01 * SR)) * np.minimum(1, (len(x) - np.arange(len(x))) / (0.03 * SR))
    C.add("sub", x * 0.3 * vel, gtime(bar, 0))


# ---------------------------------------------------------------------------- drums
def kick(bar, steps=(0, 4, 8, 12), vel=1.0, frame=True):
    for s in steps:
        g = gtime(bar, s)
        C.add("kick", I.kick(vel * (1.0 if s % 8 == 0 else 0.94), fend=55), g)
        C.KICKS.append(g)
        if frame:
            C.add("frame", I.play_kit("frame", "lo", 0.85 * vel), g + 0.002)


def backbeat(bar, steps=(4, 12), vel=1.0, cajon=True):
    for s in steps:
        g = gtime(bar, s)
        C.add("clap", I.clap(vel), g)
        if cajon:
            C.add("cajon", I.play_kit("cajon", "slap", 0.9 * vel), g - 0.001)
        C.BACKBEAT.append(g)


SHK = [1.0, 0.45, 0.8, 0.5]


def shaker(bar, vel=0.6, steps=range(16)):
    for s in steps:
        g = gtime(bar, s) + I.hum(2)
        lay = "down" if s % 2 == 0 else "up"
        C.add("shaker", I.play_kit("shaker", lay, vel * SHK[s % 4] * I.rng().uniform(0.85, 1.1)), g)


def lshaker(bar, vel=0.5):
    for s in (2, 6, 10, 14):
        C.add("lshaker", I.play_kit("lshaker", "shake", vel * I.rng().uniform(0.85, 1.1)), gtime(bar, s) - 0.01)


def cabasa(bar, vel=0.45):
    for s in (2, 6, 10, 14):
        C.add("cabasa", I.play_kit("cabasa", "hit", vel * I.rng().uniform(0.85, 1.05)), gtime(bar, s))


def hats(bar, vel=0.5, open_last=False):
    for s in (2, 6, 10, 14):
        C.add("hat", I.soft_hat(vel, open_=(open_last and s == 14)), gtime(bar, s))


CONGA = [(1, "mute", 0.42), (2, "open", 0.78), (4, "q_mute", 0.62), (6, "open", 0.82), (7, "tumba", 0.66),
         (9, "mute", 0.4), (10, "open", 0.8), (12, "q_mute", 0.6), (14, "tumba", 0.88), (15, "tumba", 0.6)]


def congas(bar, vel=1.0, pat=CONGA):
    for s, lay, v in pat:
        C.add("conga", I.play_kit("conga", lay, v * vel * I.rng().uniform(0.9, 1.05)), gtime(bar, s) + I.hum(2.5))


def bongo_fill(bar, start=8, vel=0.8):
    for s in range(start, 16):
        lay = "hi" if s % 2 == 0 else "lo"
        v = vel * (0.55 + 0.45 * (s - start) / max(1, 15 - start))
        C.add("bongo", I.play_kit("bongo", lay, v), gtime(bar, s) + I.hum(2))


SLIT = [(0, "lo", 0.9), (3, "hi", 0.75), (6, "hi", 0.8), (10, "lo", 0.85), (12, "hi", 0.7), (14, "lo", 0.65)]


def slit(bar, vel=1.0, pat=SLIT):
    for s, lay, v in pat:
        C.add("slit", I.play_kit("slit", lay, v * vel), gtime(bar, s) + I.hum(2))


def clave(bar, which=0, vel=0.7):
    pat = (0, 3, 6, 10, 12) if which == 0 else (2, 4, 8, 11, 14)
    for s in pat:
        C.add("clave", I.play_kit("clave", "c1", vel * I.rng().uniform(0.85, 1.05)), gtime(bar, s))


def woodticks(bar, steps=(3, 7, 11, 15), vel=0.5):
    for s in steps:
        C.add("wood", I.play_kit("wood", "click", vel * I.rng().uniform(0.8, 1.05)), gtime(bar, s))


def toms(bar, steps=(12, 13, 14, 15), pitches=(4, 2, 0, -3), vel=0.85):
    for s, p in zip(steps, pitches):
        C.add("tom", I.play_kit("tom", "hit", vel, pitch=p), gtime(bar, s))


def darbuka_roll(bar, start=12, vel=0.7):
    for s in range(start, 16):
        for k in range(2):
            C.add("darbuka", I.play_kit("darbuka", "d3", vel * (0.5 + 0.5 * k), pitch=0), gtime(bar, s + k * 0.5))


def hands(bar, vel=0.6):
    """V3: frame-drum 'tak' hand accents + cajon ghost tones + a quiet bongo martillo: the forest of hands"""
    for s, v in ((2, 0.8), (5, 0.6), (10, 0.85), (13, 0.6)):
        C.add("hand", I.play_kit("frame", "hi", vel * v * I.rng().uniform(0.85, 1.05)), gtime(bar, s) + I.hum(2.5),
              pan=0.45)
    for s in (3, 7, 11, 15):
        C.add("hand", I.play_kit("cajon", "slap_mp", vel * 0.35 * I.rng().uniform(0.8, 1.1)), gtime(bar, s) + I.hum(2),
              pan=-0.4)
    for s in range(0, 16, 2):
        lay = "hi" if s % 4 else "hi_m"
        C.add("bongo", I.play_kit("bongo", lay, vel * (0.42 if s % 4 else 0.3) * I.rng().uniform(0.85, 1.1)),
              gtime(bar, s + 1) + I.hum(2.5))


def doumtek(bar, vel=0.6):
    """V3: darbuka doum-tek pattern for the peak (doum = low, tek = rim)"""
    for s, lay, v in ((0, "d1", 0.9), (3, "d3", 0.6), (6, "d1", 0.8), (8, "d3", 0.7), (10, "d1", 0.75),
                      (11, "d3", 0.5), (14, "d3", 0.75), (15, "d3", 0.55)):
        C.add("darbuka", I.play_kit("darbuka", lay, vel * v * I.rng().uniform(0.9, 1.05)), gtime(bar, s) + I.hum(2))


def drips(bar, vel=0.5, pat=(3, 9, 14), seed=0):
    r = np.random.default_rng(bar * 31 + seed)
    for s in pat:
        if r.random() < 0.8:
            C.add("amb_drip", J.drip(r.uniform(700, 1400), vel * r.uniform(0.6, 1.0), seed=bar * 16 + s),
                  gtime(bar, s) + r.normal(0, 0.004), pan=r.uniform(-0.8, 0.8))


def groove(bar, level=1.0, kick_on=True, conga=True, bongo=False, slit_on=True, hat_on=True, cab=True,
           clap_on=True, lshk=True, wood_on=False):
    if kick_on:
        kick(bar, vel=level)
    if clap_on:
        backbeat(bar, vel=0.95 * level)
    shaker(bar, 0.62 * level)
    if lshk:
        lshaker(bar, 0.5 * level)
    if cab:
        cabasa(bar, 0.42 * level)
    if hat_on:
        hats(bar, 0.5 * level)
    if conga:
        congas(bar, level)
    if slit_on:
        slit(bar, level * 0.9)
    if wood_on:
        woodticks(bar, vel=0.45 * level)
    if bongo:
        bongo_fill(bar, 8, 0.75 * level)
    if V3:
        hands(bar, 0.55 * level)


# ---------------------------------------------------------------------------- transitions
def swell_into(bar, L=None, vel=0.6, src="bal"):
    """reversed reverb of the next downbeat's chord -> pulls into it"""
    L = L or BEAT * 2
    vo = chord(bar)[2]
    xs = [I.sampled(src, m, 0.6, 0.8, ring=0.5) for m in vo]
    x = np.zeros(max(len(v) for v in xs))
    for v in xs:
        x[:len(v)] += v
    w = I.reverse_swell(x, L)
    C.add("fx", w * vel, gtime(bar, 0) - len(w) / SR)


def riser(bar_from, bars, vel=0.5):
    x = I.riser(bars * BAR, vel)
    C.add("fx", D.pan(x, 0), gtime(bar_from, 0))


def impact(bar, vel=1.0):
    g = gtime(bar, 0)
    C.add("boom", I.sub_boom(vel), g)
    C.ev(g, "impact", f"impact bar {bar + 1}", 3)


# ============================================================================ laughter
def snap(bar):
    return tones(bar)


# V3: several takes of every answer, rotated, so no two neighbouring answers use the same syllables
POOLS = {
    "gig": ("lgig", [["g4", "g5", "g6"], ["g7", "g3", "g4"], ["g5", "g6", "g8"], ["g2", "g3", "g4"],
                     ["g6", "g7", "g10"], ["g3", "g4", "g5"]], [0.9, 0.85, 1.0]),
    "d5": ("lhaha", [["u25", "u26", "u28"], ["u26", "u28", "u30"], ["u23", "u25", "u26"], ["u28", "u30", "u26"]],
           [0.85, 0.9, 1.0]),
    "e5": ("lhaha", [["u42", "u43", "u44"], ["u39", "u43", "u45"], ["u42", "u44", "u43"]], [1.0, 0.85, 0.9]),
    "rise": ("lhaha", [["u4", "u5", "u7"], ["u12", "u11", "u7"], ["u13", "u5", "u7"]], [0.8, 0.9, 1.05]),
    "male": ("lmale", [["m90", "m93", "m94"], ["m89", "m97", "m98"], ["m96", "m97", "m93"], ["m94", "m90", "m93"]],
             [0.95, 0.85, 1.0]),
}
_turn = {}


def answer3(bar, kind, vel=1.0, steps=(12, 13, 14), throw=0.35, pan=None, label=None):
    trk, takes, vs = POOLS[kind]
    k = _turn.get(kind, 0)
    _turn[kind] = k + 1
    t = [gtime(bar, s) for s in steps]
    L.seq(trk, takes[k % len(takes)], t, vel=vel, snap=snap(bar), vels=vs, throw=throw, pan=pan,
          label=label or f"{kind} answer")


def answer(bar, kind="gig", vel=1.0, steps=(12, 13, 14), throw=0.35, pan=None):
    """the 3-syllable laugh answer on steps 12-13-14 ("ha-ha-HA")"""
    t = [gtime(bar, s) for s in steps]
    if kind in POOLS and V3:
        return answer3(bar, kind, vel, steps, throw, pan)
    if kind == "gig2" and V3:
        return answer3(bar, "gig", vel, steps, throw, pan)
    if kind == "gig":
        L.seq("lgig", ["g4", "g5", "g6"], t, vel=vel, snap=snap(bar), vels=[0.9, 0.85, 1.0], throw=throw,
              pan=pan, label="giggle answer")
    elif kind == "gig2":
        L.seq("lgig", ["g7", "g3", "g4"], t, vel=vel, snap=snap(bar), vels=[0.85, 0.9, 1.0], throw=throw,
              pan=pan, label="giggle answer")
    elif kind == "d5":
        L.seq("lhaha", ["u25", "u26", "u28"], t, vel=vel, snap=snap(bar), vels=[0.85, 0.9, 1.0], throw=throw,
              pan=pan, label="ha-ha-HA (D5)")
    elif kind == "e5":
        L.seq("lhaha", ["u42", "u43", "u44"], t, vel=vel, snap=snap(bar), vels=[1.0, 0.85, 0.9], throw=throw,
              pan=pan, label="ha-ha-HA (E5)")
    elif kind == "male":
        L.seq("lmale", ["m90", "m93", "m94"], t, vel=vel, snap=snap(bar), vels=[0.95, 0.85, 1.0], throw=throw,
              pan=pan, label="male ha-ha-ha")


def run16(bar, names, start=8, trk="lgig", vel=1.0, throw=0.5, pan=None, label="laugh run", step=1.0):
    t = [gtime(bar, start + k * step) for k in range(len(names))]
    vs = [0.8 + 0.2 * k / max(1, len(names) - 1) for k in range(len(names))]
    L.seq(trk, names, t, vel=vel, snap=snap(bar), vels=vs, throw=throw, pan=pan, label=label)


def laugh_break(bar, big=False):
    """'Ha-ha -- KICK -- ha-ha-ha -- BASS -- HA!'  (the music stops; kick, bass and laughter play the bar)"""
    sp = snap(bar)
    t = lambda s: gtime(bar, s)
    L.seq("lhaha", ["u25", "u26"], [t(2), t(3)], vel=1.0, snap=sp, vels=[0.9, 1.0], label="laugh break: ha-ha")
    L.seq("lhaha", ["u28", "u30", "u31"], [t(5), t(6), t(7)], vel=1.0, snap=sp, vels=[0.85, 0.9, 1.0])
    if big:
        L.seq("lgig", ["g4", "g5"], [t(2), t(3)], vel=0.55, snap=sp, pan=-0.35)
        L.seq("lmale", ["m90", "m93", "m94"], [t(5), t(6), t(7)], vel=0.6, snap=sp, pan=0.3)
    L.place("lhaha", "u42", t(11), vel=1.15, snap=sp, throw=1.0, label="HA!")
    if big:
        L.place("lcrowd", "c_burst", t(12) - 0.05, vel=0.75, label="crowd bursts out", until=gtime(bar + 1, 9))
    C.ev(t(0), "stop", "laugh break", 3)


# ============================================================================ ambience
def ambience():
    # crickets all night, thinner where the groove is busiest
    cr = J.crickets(0, C.TOTAL + 1, n_ind=5, level=1.0, seed=11)
    C.add("amb_ins", cr, 0.0)
    # tree frogs: the "groove frogs" call on the 8th-note offbeats through the night section,
    # and a few loose ones elsewhere
    r = np.random.default_rng(7)
    for bar in range(20, 28):
        for s in (2, 6, 10, 14):
            if r.random() < 0.82:
                f = 1850 if s in (2, 10) else 2150
                v = 0.55 + 0.35 * r.random()
                C.add("amb_frog", J.frog_call(f, 118, 0.07, v, seed=bar * 16 + s), gtime(bar, s) + r.normal(0, 0.006),
                      pan=-0.55 if s in (2, 10) else 0.6)
    if V3:
        for bar in range(32, 36):
            for s in (6, 14):
                C.add("amb_frog", J.frog_call(2000, 118, 0.06, 0.5, seed=bar * 16 + s + 900), gtime(bar, s),
                      pan=0.65 if s == 6 else -0.65)
    for t in (1.2, 9.0, 16.5, 29.5, 52.0, 60.0):
        for k in range(int(r.integers(2, 5))):
            C.add("amb_frog", J.frog_call(r.uniform(1500, 2300), r.uniform(95, 135), r.uniform(0.05, 0.09), 0.45,
                                          seed=int(t * 100) + k), t + k * r.uniform(0.11, 0.16), pan=r.uniform(-0.9, 0.9))
    for t, p in ((3.5, 0.8), (23.0, -0.7), (36.5, 0.75), (44.0, -0.6), (57.5, 0.7)):
        C.add("amb_frog", J.coqui(0.6), t, pan=p)
    # distant birds: one at each scene change
    for t, kind, p in ((0.35, "fall", -0.6), (13.9, "trill", 0.7), (34.6, "hoot", -0.5), (41.4, "wolf", 0.65),
                       (48.3, "fall", 0.6), (62.0, "hoot", -0.55), (66.0, "fall", 0.4)):
        C.add("amb_bird", J.bird_call(kind, 0.8, seed=int(t * 10)), t, pan=p)
    # leaves: gusts that act as soft risers into sections
    for bar, L_ in ((3, 1.2), (11, 1.4), (19, 1.0), (23, 1.5), (27, 1.6), (35, 1.2)):
        g = gtime(bar + 1, 0)
        x = J.rustle(L_, 1.0, seed=bar, shape=lambda u: np.clip(u, 0, 1) ** 1.6 * (u < 1))
        C.add("amb_rust", x, g - L_)
    C.add("amb_rust", J.rustle(2.2, 0.6, seed=99), 0.0)


# ============================================================================ the song
def build():
    C.reset()
    I.reseed(1957)
    for name, pan, g in [
        ("kick", 0, 0), ("frame", 0, 0), ("clap", 0, 0), ("cajon", 0.1, 0), ("hat", 0.3, 0), ("shaker", -0.35, 0),
        ("lshaker", 0.4, 0), ("cabasa", 0.45, 0), ("conga", 0.3, 0), ("bongo", -0.35, 0), ("slit", -0.15, 0),
        ("clave", 0.5, 0), ("wood", 0.55, 0), ("tom", 0, 0), ("darbuka", -0.25, 0),
        ("bass", 0, 0), ("sub", 0, 0),
        ("flute", 0.04, 0), ("baldub", -0.28, 0), ("pluck", 0.0, 0), ("oca", -0.22, 0), ("mallet", 0.38, 0),
        ("marimba", -0.35, 0), ("mbira", 0, 0), ("kal", 0.45, 0),
        ("lgig", -0.12, 0), ("lhaha", 0.1, 0), ("lmale", 0.2, 0), ("lhyst", 0.0, 0), ("lcrowd", 0, 0), ("lthrow", 0, 0),
        ("amb_ins", 0, 0), ("amb_frog", 0, 0), ("amb_bird", 0, 0), ("amb_rust", 0, 0), ("amb_drip", 0, 0),
        ("hand", 0, 0),
        ("fx", 0, 0), ("boom", 0, 0)]:
        C.track(name, pan, g)

    # ------------------------------------------------------------------ 0-3 INTRO: the hook at once
    C.section(0, "intro_hook", "the bamboo-flute hook from the first downbeat over mbira, shakers and log drum; "
                                "kick and bass fade in under an opening filter; room for the voice-over")
    for b in range(4):
        flute(b, HOOK[b], vel=0.85, bal=True, bal_vel=0.42)
        mbira16(b, 0.3)
        shaker(b, 0.5)
        slit(b, 0.75)
        kick(b, vel=0.78 if b == 0 else 0.85, frame=True)          # muffled by the opening filter
        if b >= 1:
            congas(b, 0.7)
        if b >= 2:
            bass(b, RIFF, 0.8)
            lshaker(b, 0.4)
            hats(b, 0.35)
        C.ev(gtime(b, 0), "hook", f"hook bar {b + 1}", 2 if b == 0 else 1)
    backbeat(3, steps=(4,), vel=0.8)
    # the giggle teases the drop (after the voice-over has finished)
    L.place("lgig", "g_in", gtime(3, 8) + 0.03, vel=0.8, pan=-0.2)
    run16(3, ["g3", "g4", "g5", "g6"], start=10, trk="lgig", vel=0.85, throw=0.8, pan=-0.15, label="giggle tease")
    darbuka_roll(3, 12, 0.55)
    swell_into(4, BEAT * 2, 0.7)
    C.ev(gtime(3, 10), "laugh", "first giggle", 3)

    # ------------------------------------------------------------------ 4-11 GROOVE
    C.section(4, "groove", "full organic groove (kick+frame drum, clap+cajon, congas, log drum, shakers) and the "
                           "bouncy offbeat bass; hook A then the 3-3-2 B theme")
    impact(4, 0.9)
    for b in range(4, 12):
        groove(b, 1.0, bongo=(b in (7, 11)), wood_on=(b >= 8))
        bass(b, RIFF if b < 8 else RIFF_DRIVE, 1.0)
        mallets(b, 0.42)
        if b < 8:
            flute(b, HOOK[b - 4], vel=0.92, bal=True, bal_vel=0.55)
        else:
            flute(b, B_TH[b - 8], vel=0.92, bal=True, bal_vel=0.55)
            clave(b, b % 2, 0.55)
        if b in (8, 9, 10, 11):
            mbira16(b, 0.22)
        C.ev(gtime(b, 0), "bar", f"groove bar {b + 1}", 1)
    C.ev(gtime(8, 0), "theme", "B theme (3-3-2)", 2)
    # one tiny glimpse of laughter at the end of the first phrase (far left, with an echo)
    if V3:
        for b, kind, p in ((5, "gig", -0.45), (6, "gig", 0.45)):
            answer(b, kind, vel=0.62, throw=0.7, pan=p)
            C.ev(gtime(b, 12), "laugh", f"giggle answer bar {b + 1}", 2)
        for b in range(4, 12):
            drips(b, 0.45, seed=1)
    run16(7, ["g7", "g8"], start=12, trk="lgig", vel=0.55 if not V3 else 0.75, throw=0.9, pan=-0.6,
          label="distant hee-hee")
    toms(7, (14, 15), (2, -2), 0.6)
    # into the laughter: breath in ... and the giggle runs over the barline
    L.place("lgig", "g_in", gtime(11, 8), vel=0.95, pan=-0.1)
    run16(11, ["g1", "g2", "g3", "g4", "g5", "g6"], start=10, trk="lgig", vel=1.0, throw=0.6, label="giggle run in")
    toms(11, (12, 13, 14, 15), (4, 2, 0, -3), 0.7)
    swell_into(12, BEAT, 0.6)

    # ------------------------------------------------------------------ 12-15 LAUGH HOOK (playful)
    C.section(12, "laugh_hook", "the giggle answers the flute on steps 12-13-14 of every bar ('hee-hee-HEE'), "
                                "and runs through the 4th bar")
    impact(12, 0.8)
    for k, b in enumerate(range(12, 16)):
        groove(b, 1.0, bongo=False, wood_on=True)
        bass(b, RIFF, 1.0, skip=(14,) if k < 3 else ())
        mallets(b, 0.4)
        flute(b, HOOK_L[k], vel=0.92, bal=True, bal_vel=0.55)
        if k < 3:
            answer(b, "gig" if k != 1 else "gig2", vel=1.0, throw=0.35 if k < 2 else 0.6)
            C.ev(gtime(b, 12), "laugh", f"giggle answer bar {b + 1}", 2)
    run16(15, ["g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8"], start=8, trk="lgig", vel=1.0, throw=0.8,
          label="giggle run")

    # ------------------------------------------------------------------ 16-19 LAUGH DRIVE (energetic)
    C.section(16, "laugh_drive", "energetic laughter answers: female 'ha-ha-HA' on D5, low male 'ha-ha-ha', "
                                 "E5-D5; bar 20 is the laugh break: ha-ha / KICK / ha-ha-ha / BASS / HA!")
    for k, b in enumerate(range(16, 19)):
        groove(b, 1.0, bongo=(k == 2), wood_on=True)
        bass(b, RIFF_DRIVE, 1.05, skip=(14,))
        mallets(b, 0.42)
        mbira16(b, 0.18)
        flute(b, HOOK_L[k], vel=0.95, bal=True, bal_vel=0.6, kal=(k == 2))
        answer(b, ["d5", "male", "rise" if V3 else "e5"][k], vel=1.0, throw=0.4 if k < 2 else 0.9)
        C.ev(gtime(b, 12), "laugh", f"laugh answer bar {b + 1}", 2)
    # bar 19: the break
    kick(19, steps=(0, 4, 8, 12) if V3 else (4, 8), vel=1.0, frame=True)
    if V3:
        shaker(19, 0.3, steps=range(1, 16, 2)); congas(19, 0.45, [c for c in CONGA if c[0] >= 12])
    bass(19, [(8, 1, 0, 1.0, False), (9, 1, 12, 0.8, True), (10, 1, 7, 0.95, False), (12, 1, 0, 0.9, False)], 1.1)
    shaker(19, 0.35, steps=range(0, 16, 2))
    laugh_break(19, big=False)
    darbuka_roll(19, 13, 0.6)
    C.ev(gtime(19, 4), "kick", "break: kick", 2)
    C.ev(gtime(19, 8), "bass", "break: bass", 2)

    # ------------------------------------------------------------------ 20-27 NIGHT (mysterious, groove kept)
    C.section(20, "night", "the groove continues under a darker Dm-Eb Phrygian turn: ocarina, interlocking mbira, "
                           "frogs on the offbeats; the laughter drifts far away, turns tired, wheezes, then falls apart")
    for k, b in enumerate(range(20, 28)):
        kick(b, vel=0.95)
        backbeat(b, steps=(12,), vel=0.75) if k < 4 else backbeat(b, vel=0.85)
        shaker(b, 0.5)
        congas(b, 0.75, CONGA if k >= 4 else [c for c in CONGA if c[1] != "q_mute"])
        slit(b, 0.95)
        hats(b, 0.3 if k < 4 else 0.42)
        if k >= 4:
            lshaker(b, 0.42)
            cabasa(b, 0.35)
        bass(b, RIFF_NIGHT if k < 6 else RIFF, 0.95)
        mbira16(b, 0.38 if k < 4 else 0.3)
        if k < 4:
            flute(b, OCA[k], vel=0.95, inst="oca", trk="oca", bal=False)
            mallets(b, 0.28, lo=50, trk="marimba", inst="mar", steps=(0, 6, 10))
        else:
            # the hook comes back, low and breathy, only its head (the rest is answered by the dark)
            fl = [dict(x) for x in short(HOOK[[0, 1, 0, 3][k - 4]])][:6]
            flute(b, fl, vel=0.9, octave=-1, bal=True, bal_vel=0.45)
            mallets(b, 0.36)
        C.ev(gtime(b, 0), "bar", f"night bar {b + 1}", 1)
    C.ev(gtime(20, 0), "section", "night falls (Phrygian Eb)", 3)
    # laughter in the dark
    L.place("lgig", "giggle_short", gtime(21, 9), vel=0.42, pan=0.75, throw=1.0, label="a giggle, far away")
    tired = [gtime(23, s) for s in (2, 6, 10, 14)]
    L.seq("lhyst", ["u14", "u15", "u16", "u17"], tired, vel=0.85, pan=-0.25, throw=0.5,
          vels=[0.9, 0.8, 0.75, 0.7], label="tired haa.. haa..")
    # gasp + wheeze: the wheeze peak lands on bar 26's downbeat
    pk = gtime(26, 0)
    L.place("lhyst", "gasp_wheeze", pk - (5.624 - 3.452), vel=0.8, align="start", throw=0.9, pan=0.1)
    C.ev(pk, "laugh", "the wheeze", 3)
    answer(24, "gig2", vel=0.6, throw=0.9, pan=-0.45)
    answer(25, "d5", vel=0.7, throw=0.9, pan=0.4)
    # bar 27: the falling hysterical run over A, into the finale
    run16(27, ["u42", "u43", "u44", "u45", "u46", "u50"], start=6, trk="lhyst", vel=1.0, throw=1.0,
          label="falling hysteria", step=1.5)
    toms(27, (12, 13, 14, 15), (4, 2, 0, -3), 0.85)
    bongo_fill(27, 8, 0.8)
    swell_into(28, BEAT * 2, 0.8)
    if V3:
        for b in range(20, 28):
            drips(b, 0.55, pat=(1, 6, 11, 14), seed=2)
        C.add("amb_drip", J.cicada_swell(BAR * 2, 1.0, seed=3), gtime(26, 0))

    # ------------------------------------------------------------------ 28-37 FINALE
    C.section(28, "finale", "hook + laughter + counter-melody + the strongest bass: giggles, D5 'ha-ha-HA' and "
                            "the low male voice trade answers; peak at bar 33 with ocarina harmony and the crowd")
    impact(28, 1.0)
    kinds = ["gig", "d5", "male", None, "gig2", "e5", "d5", None] if not V3 else \
            ["gig", "male", "d5", None, "gig", "rise", "e5", None]
    for k, b in enumerate(range(28, 36)):
        peak = b >= 32
        groove(b, 1.0, bongo=(b in (31, 35)), wood_on=True)
        bass(b, RIFF_PEAK if peak else RIFF_DRIVE, 1.08 if peak else 1.04, skip=(14,) if kinds[k] else ())
        mallets(b, 0.45)
        mbira16(b, 0.2 if not peak else 0.24)
        hk = HOOK_L[k % 4]
        if V3 and k % 4 in (0, 2):
            # the laugh SINGS the head of the hook (ha on D5, ha on D5) and the flute completes it
            hk = [x for x in hk if x["s"] >= 3]
            L.seq("lhaha", [["u26", "u28"], ["u28", "u30"], ["u25", "u26"], ["u30", "u26"]][(k // 2) % 4],
                  [gtime(b, 0), gtime(b, 2)], vel=1.05, snap=snap(b), vels=[0.95, 1.0], pan=0.0,
                  label="the laugh sings the hook")
            for s_ in (0, 2):     # balafon keeps the pitch under the laugh
                C.add("baldub", I.sampled("bal", n("D5"), S16 * 1.6, 0.5, ring=0.12), gtime(b, s_))
        flute(b, hk, vel=1.0, bal=True, bal_vel=0.62, plk=peak, kal=peak)
        if V3:
            doumtek(b, 0.5 if not peak else 0.62)
            drips(b, 0.4, pat=(5, 15), seed=3)
        if peak:
            flute(b, HARM[k % 4] if k % 4 < 3 else HARM[3], vel=0.62, inst="oca", trk="oca", bal=False,
                  seed=500 + b)
            clave(b, b % 2, 0.5)
        if kinds[k]:
            answer(b, kinds[k], vel=1.05 if peak else 1.0, throw=0.45)
            if peak and kinds[k] in ("gig", "gig2"):
                answer(b, "d5", vel=0.45, throw=0.2, pan=0.45)      # the giggle doubled by a second voice
            if V3 and peak and kinds[k] in ("d5", "e5", "rise"):
                answer(b, "male", vel=0.5, throw=0.2, pan=-0.4)     # a low voice under the high one: a laughing chorus
            C.ev(gtime(b, 12), "laugh", f"laugh answer bar {b + 1}", 2)
    run16(31, ["u22", "u23", "u25", "u26", "u28", "u30", "u31"], start=8, trk="lhaha", vel=1.0, throw=0.8,
          label="hysterical run")
    L.place("lcrowd", "c_burst", gtime(32, 0) - 0.12, vel=0.55, label="crowd joins", until=gtime(33, 0))
    impact(32, 0.9)
    C.ev(gtime(32, 0), "section", "peak: harmony + crowd", 3)
    run16(35, ["g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8"], start=8, trk="lgig", vel=1.0, throw=0.6,
          label="giggle run")
    run16(35, ["u25", "u26", "u28", "u30"], start=12, trk="lhaha", vel=0.55, throw=0.4, pan=0.4)
    # bar 36: the big laugh break
    C.section(36, "laugh_break", "the music stops: ha-ha / KICK / ha-ha-ha / BASS / HA! and the crowd bursts out")
    kick(36, steps=(0, 4, 8, 12) if V3 else (4, 8), vel=1.05)
    if V3:
        shaker(36, 0.4); hands(36, 0.35)
    bass(36, [(8, 1, 0, 1.0, False), (9, 1, 12, 0.85, True), (10, 1, 7, 1.0, False), (12, 1, 0, 0.95, False)], 1.15)
    laugh_break(36, big=True)
    darbuka_roll(36, 12, 0.7)
    toms(36, (14, 15), (2, -3), 0.85)
    # bar 37: the last hook, full band
    C.section(37, "last_call", "the last statement of the hook, everyone in; giggle answer; final hit at 65.143 s "
                               "(bar 39 downbeat), then one last laugh fading into the jungle")
    groove(37, 1.05, bongo=True, wood_on=True)
    bass(37, RIFF_PEAK, 1.1, root=38, skip=(14,))
    mallets(37, 0.48)
    if V3:
        L.seq("lhaha", ["u26", "u28"], [gtime(37, 0), gtime(37, 2)], vel=1.1, snap=snap(37), vels=[0.95, 1.0],
              label="the laugh sings the hook")
        L.seq("lgig", ["g4", "g5"], [gtime(37, 0), gtime(37, 2)], vel=0.5, snap=snap(37), pan=-0.4)
        for s_ in (0, 2):
            C.add("baldub", I.sampled("bal", n("D5"), S16 * 1.6, 0.55, ring=0.12), gtime(37, s_))
        flute(37, [x for x in HOOK_L[0] if x["s"] >= 3], vel=1.0, bal=True, bal_vel=0.65, plk=True, kal=True)
        doumtek(37, 0.65)
    else:
        flute(37, HOOK_L[0], vel=1.0, bal=True, bal_vel=0.65, plk=True, kal=True)
    flute(37, HARM[0], vel=0.6, inst="oca", trk="oca", bal=False, seed=999)
    answer(37, "gig", vel=1.05, throw=0.5)
    answer(37, "d5", vel=0.5, throw=0.3, pan=0.45)
    if V3:
        answer(37, "male", vel=0.5, throw=0.3, pan=-0.45)
    swell_into(38, BEAT, 0.7)
    # bar 38: final hit + one last laugh in the dark
    g = gtime(38, 0)
    C.add("kick", I.kick(1.1), g); C.KICKS.append(g)
    C.add("frame", I.play_kit("frame", "lo", 1.0), g)
    C.add("clap", I.clap(0.9), g)
    C.add("boom", I.sub_boom(1.0, 58, 30, 2.4), g)
    C.add("bass", I.bounce_bass([(0, 38)], 0.9, 1.1, pop=True, decay=0.5), g)
    for m in (62, 65, 69, 74):
        C.add("baldub", I.sampled("bal", m, 1.2, 0.8, ring=0.6), g + I.hum(3))
    C.add("flute", W.note(n("D5"), 1.0, 0.85, "flute", scoop=0.8, fall=0.6, fall_t=0.4, seed=7), g)
    C.ev(g, "final", "final hit", 3)
    L.place("lhyst", "falling_tail", g + 0.55, vel=0.62, pan=0.15, throw=1.0, label="the last laugh")
    ambience()
    return C.T, C.SECTIONS, C.EVENTS, C.KICKS
