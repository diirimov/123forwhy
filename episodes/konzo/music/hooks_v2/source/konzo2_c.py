"""KONZO V2 - C  MOZAMBIQUE GROOVE.  132 BPM, A major, 16th swing 0.53.

Inspired by marrabenta (the guitar dance music of Maputo), by the interlocking of Chopi timbila xylophone
orchestras and by modern Afro-house - used freely, with no claim of authenticity.

Identity: a clean electric guitar plays a lilting riff in parallel thirds and sixths (the marrabenta guitar
sound), and in the last beat of every bar two wooden instruments talk: a BRIGHT high balafon asks, a DARK low
marimba answers. In the middle section they take over: the balafon calls on a major chord, the marimba answers
with the same shape on its relative minor (bright phrase -> darker phrase, in the harmony itself).
        steps   0 .  2 .  4 . .  7 .  9 10 .  | 12 13 14 15
        guitar  E5   F#5  A5     F#5  E5 C#5  |                  (top line; a third or sixth below it)
        woods                                 | balafon E5 A5 C#6 B5 (bar 1)  /  marimba B4 G#4 F#4 E4 (bar 2)
   riff rhythm 2+2+3+2+1+2 (the 3 pushes the third beat early), then the woods.

FORM (4 + 2 + 1 + 4 bars + final hit, the full band from sample 0; its own shape, unlike A and B)
  1-4   HOOK         A | D-E | F#m | D-E (bright, bright, darker, home): guitar riff + wood answers; a warm
                     Afro-house kick, claps on 2 and 4, a 16th hi-hat motor with open hats on the offbeats,
                     congas and djembe, a muted 'chika' rhythm guitar, a funky bass with octave pops and ghosts.
  5-6   TIMBILA      A-F#m | D-Bm: the balafon calls on the major chord, the marimba answers on the relative
                     minor (5 1 3 2 1 5 in both, an octave and a minor third lower); the guitar comps.
  7     BREAK        E: marimba and bass in octaves, then the band stops on beat 3 and the guitar runs up alone
                     (B4 C#5 D5 D#5 E5 F#5 G#5 B5).
  8-11  THE STREET   the riff returns on the downbeat (a group 'WOO!', real voices) for four bars, tambourine and
                     bongos; bar 11 F#m-E with both woods answering together an octave apart.
  12    FINAL HIT    A major: a guitar chord, balafon, low marimba, bass, kick.
"""
import numpy as np
import instruments as I
import gw_inst as GW
import kz2_inst as Z
import kz2_vox as V
from parts import Human
from kz_song import Song

BPM = 132
NBARS = 11
PLAN = ["A", "D-E", "F#m", "D-E", "A-F#m", "D-Bm", "E", "A", "D-E", "F#m", "F#m-E"]
TIMBILA = (4, 5)
STOP_BAR = 6
LATE = 0.007                       # the hand drums sit a little behind the kick
RVEL = (1.0, 0.82, 0.95, 0.88, 0.78, 0.9)
# guitar riff: (step, len16, (low, top))
RIFF = {
    "A": [(0, 2, (73, 76)), (2, 2, (74, 78)), (4, 3, (73, 81)), (7, 2, (74, 78)), (9, 1, (73, 76)), (10, 2, (69, 73))],
    "D-E": [(0, 2, (74, 78)), (2, 2, (78, 81)), (4, 3, (74, 83)), (7, 2, (76, 80)), (9, 1, (71, 76)), (10, 2, (68, 71))],
    "F#m": [(0, 2, (69, 73)), (2, 2, (73, 76)), (4, 3, (69, 78)), (7, 2, (73, 76)), (9, 1, (69, 73)), (10, 2, (66, 69))],
    "D-E4": [(0, 2, (69, 74)), (2, 2, (74, 78)), (4, 3, (78, 81)), (7, 2, (76, 80)), (9, 1, (74, 78)), (10, 2, (71, 76))],
}
RIFF_OF_BAR = {0: "A", 1: "D-E", 2: "F#m", 3: "D-E4", 7: "A", 8: "D-E", 9: "F#m"}
# the wood answers in steps 12-15: (instrument, [midi x4])
# (the dark marimba answers sit in the 4th octave: clear of the bass, and still heard on a phone)
ANSWER = {0: ("bal", (76, 81, 85, 83)), 1: ("mar", (71, 68, 66, 64)), 2: ("bal", (85, 81, 78, 81)),
          3: ("mar", (64, 68, 71, 74)), 7: ("bal", (76, 81, 85, 83)), 8: ("mar", (71, 68, 66, 64)),
          9: ("bal", (85, 81, 78, 81))}
# timbila section: balafon call (beats 1-2) on the major chord, marimba answer (beats 3-4) on the relative minor
CALL = {"A": (76, 81, 85, 83, 81, 76), "D": (69, 74, 78, 76, 74, 69)}
REPLY = {"F#m": (61, 66, 69, 68, 66, 61), "Bm": (54, 59, 62, 61, 59, 54)}
TIM_RHY = [(0, 1), (1, 1), (2, 2), (4, 1), (5, 1), (6, 2)]
CHIKA = {"A": (64, 69, 73), "D": (66, 69, 74), "E": (64, 68, 71), "F#m": (66, 69, 73), "Bm": (66, 71, 74)}
ROOT = {"A": 33, "D": 38, "E": 40, "F#m": 42, "Bm": 35}
KW = dict(tune=50.0, start=215.0, p_tau=0.024, hold=0.034, decay=0.22, click=0.15, knock=0.16, knock_hz=1200.0,
          drive=1.8, length=0.6)
RUN = (71, 73, 74, 75, 76, 78, 80, 83)


def half(c, x):
    if "-" in c:
        a, b = c.split("-")
        return a if x < 8 else b
    return c


def claps(s, t, v, idx):
    s.add("clap", I.clap(v, idx=idx, synth=0.35, real=0.9, tail=0.08, tone=1450), t)
    s.add("clap", I.S.hit("clap_solo", idx + 1, 0.62 * v, pitch=0.4), t + 0.007, pan=-0.33)
    s.add("clap", I.S.hit("clap_solo", idx + 2, 0.58 * v, pitch=-0.6), t + 0.012, pan=0.33)


def bass_events(c, nxt):
    """Funky bass: (step, midi, len16, vel, kind)."""
    if "-" not in c:
        r = ROOT[c]
        six = 9 if c in ("A", "D", "E") else 10
        nr = ROOT[half(nxt, 0)]
        s14 = r + 4 if six == 9 else r + 3
        appr = nr + 1 if abs(nr + 1 - s14) < abs(nr - 1 - s14) else nr - 1
        if appr == s14:                  # step 14 already leads in: enclose the next root from above instead
            appr = nr + 2
        return [(0, r, 1.4, 1.0, "n"), (2, r, 0.5, 0.45, "dead"), (3, r + 12, 0.6, 0.9, "pop"), (6, r + 7, 1.0, 0.84, "n"),
                (8, r, 1.0, 0.9, "n"), (10, r + six, 0.8, 0.82, "n"), (11, r + 12, 0.6, 0.9, "pop"),
                (13, r + 7, 0.8, 0.8, "n"), (14, s14, 0.8, 0.8, "n"), (15, appr, 0.7, 0.74, "n")]
    a, b = c.split("-")
    x, y = ROOT[a], ROOT[b]
    return [(0, x, 1.4, 1.0, "n"), (2, x, 0.5, 0.45, "dead"), (3, x + 12, 0.6, 0.9, "pop"), (6, x + 7, 1.0, 0.84, "n"),
            (8, y, 1.4, 0.95, "n"), (10, y, 0.5, 0.45, "dead"), (11, y + 12, 0.6, 0.9, "pop"), (13, y + 7, 0.8, 0.8, "n"),
            (14, y + 4 if b in ("A", "D", "E") else y + 3, 0.8, 0.8, "n")]


def build():
    s = Song("KONZO_V2_C_MOZAMBIQUE_GROOVE", "MOZAMBIQUE GROOVE", BPM, length=NBARS * 4 * 60 / BPM + 0.8, swing=0.53,
             key="A major (A D-E F#m D-E | A-F#m D-Bm A-F#m E | A D-E F#m-E)")
    for b, c in enumerate(PLAN):
        if "-" in c:
            p, q = c.split("-")
            s.chord(b, 0, p)
            s.chord(b, 8, q)
        else:
            s.chord(b, 0, c)
    s.chord(NBARS, 0, "A")
    s.section(0, "hook", "marrabenta guitar riff in thirds/sixths + bright balafon / dark marimba answers")
    s.section(4, "timbila", "balafon calls on the major chord, marimba answers on its relative minor")
    s.section(6, "guitar_break", "bar 7: the band stops on beat 3, the guitar runs up alone")
    s.section(7, "the_street", "riff returns for 4 bars with a group 'WOO!', tambourine, bongos; both woods in bar 11")
    s.section(NBARS, "final_hit", "A major final hit")
    hum = Human(31)

    def cut(b, x):
        return b == STOP_BAR and x >= 8

    # ------------------------------------------------------------------ drums
    for b in range(NBARS):
        h = Human(b * 29 + 1)
        for x in (0, 4, 8, 12):
            if cut(b, x):
                continue
            t = s.t(b, x)
            s.add("kick", Z.kick_l(1.0 if x == 0 else 0.94, idx=b * 4 + x, frame=0.28, **KW), t)
            s.kicks.append(t)
        for x in (4, 12):
            if cut(b, x):
                continue
            claps(s, s.t(b, x) + h.ms(0.8), (0.84 if b < 7 else 0.94) * h.v(0.94, 1.02), b * 10 + x)
        if not cut(b, 7):                    # a rim click on the '&a' of 2: the marrabenta snare push
            s.add("rim", I.rim(0.42 * h.v(0.9, 1.05), idx=b), s.t(b, 7) + h.ms(1.2), pan=0.15)
        for x in range(16):
            if cut(b, x):
                break
            if x % 4 == 2:                   # offbeat open-ish hats (Afro-house)
                s.add("ohat", I.ohat(0.5 * h.v(0.9, 1.05), idx=b * 4 + x, length=0.12), s.t(b, x) + h.ms(1.2), pan=0.22)
            else:                            # a closed-hat 16th motor (C has no shaker: its own top end)
                v = (0.5, 0.26, 0.0, 0.36)[x % 4]
                s.add("hat", I.hat(v * h.v(0.88, 1.05), idx=b * 16 + x, length=0.045, hp=6500), s.t(b, x) + h.ms(1.6),
                      pan=-0.3 if x % 2 else 0.3)
        # rolling hand drums: conga tumbao variant + djembe; a 16th roll at the end of each 4-bar phrase
        for x, nm, v in ((1, "conga_m", 0.3), (3, "conga", 0.55), (5, "conga_m", 0.3), (6, "tumba", 0.5),
                         (9, "conga_m", 0.3), (11, "conga", 0.58), (12, "quinto_m", 0.38), (14, "tumba", 0.52)):
            if cut(b, x):
                continue
            s.add("conga", GW.perc(nm, v * h.v(0.9, 1.05), idx=b * 16 + x, length=0.4), s.t(b, x) + LATE + h.ms(2.3),
                  pan={"conga": -0.3, "conga_m": -0.3, "tumba": -0.45, "quinto_m": 0.15}[nm])
        for x, k, v in ((2, "tone", 0.45), (7, "slap", 0.6), (10, "tone", 0.45), (15, "slap", 0.55)):
            if cut(b, x):
                continue
            s.add("djembe", GW.djembe(k, v * h.v(0.9, 1.05), idx=b * 16 + x), s.t(b, x) + LATE + h.ms(2.2), pan=0.26)
        if b in (3, 10):
            for k, x in enumerate((12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5)):
                s.add("conga", GW.perc("quinto" if k % 2 == 0 else "conga", 0.3 + 0.05 * k, idx=900 + b * 8 + k,
                                       length=0.2), s.t(b, x) + h.ms(1.5), pan=0.05 - 0.05 * (k % 3))
        if b >= 7:
            for x in (4, 12):
                s.add("tamb", I.tamb(0.5 * h.v(0.9, 1.05), idx=b * 2 + x, length=0.16), s.t(b, x) + h.ms(1.5), pan=0.4)
            for x in range(1, 16, 2):
                nm, v = ("bongo_h", 0.4) if x in (3, 11) else ("bongo_hm", 0.22)
                s.add("bongo", GW.perc(nm, v * h.v(0.88, 1.06), idx=b * 16 + x, length=0.22), s.t(b, x) + LATE + h.ms(2.5),
                      pan=0.45)

    # ------------------------------------------------------------------ guitars
    def gnote(track, m, d, v, t, seed, pan, mute=0.25, bright=1.0, slide=None, gain=1.0):
        y = Z.guitar_amp(Z.guitar(m, d, v, seed=seed, mute=mute, bright=bright, slide_from=slide), drive=1.3)
        s.add(track, y, t, pan=pan, gain=gain)

    for b, key in RIFF_OF_BAR.items():
        for k, (x, ln, (lo, top)) in enumerate(RIFF[key]):
            t = s.t(b, x) + hum.ms(1.5)
            d = s.dur(b, x, ln) * 0.9
            v = RVEL[k] * hum.v(0.95, 1.03) * (0.94 if b < 7 else 1.0)
            gnote("gtr_lead", lo, d, 0.8 * v, t, b * 32 + k * 2, -0.12)
            gnote("gtr_lead", top, d, v, t + 0.004, b * 32 + k * 2 + 1, 0.12)
            s.note("gtr_lead", t, top, d, v)
    # bar 11: F#m first half, the E answer in the second
    for k, (x, ln, (lo, top)) in enumerate(RIFF["F#m"][:3] + RIFF["D-E4"][3:]):
        t = s.t(10, x) + hum.ms(1.5)
        d = s.dur(10, x, ln) * 0.9
        v = RVEL[k] * hum.v(0.95, 1.03)
        gnote("gtr_lead", lo, d, 0.8 * v, t, 700 + k * 2, -0.12)
        gnote("gtr_lead", top, d, v, t + 0.004, 701 + k * 2, 0.12)
        s.note("gtr_lead", t, top, d, v)
    # bar 7: the guitar runs up alone after the stop
    for k, (x, m) in enumerate(zip(range(8, 16), RUN)):
        t = s.t(STOP_BAR, x) + hum.ms(1.2)
        d = s.dur(STOP_BAR, x, 1) * 0.92
        v = (0.7 + 0.04 * k) * hum.v(0.96, 1.03)
        gnote("gtr_lead", m, d, v, t, 800 + k, 0.05, mute=0.15, gain=1.8)     # +5 dB: a solo in the stop
        s.note("gtr_lead", t, m, d, v)
    s.cue(0.0, "HOOK", "guitar riff E5 F#5 A5 F#5 E5 C#5 (in thirds and sixths) from sample 0", 3)
    s.cue(s.t(STOP_BAR, 8), "BREAK", "bar 7 beat 3: the band stops, the guitar runs up B4..B5 alone", 3)
    s.stop_marks = [(s.t(STOP_BAR, 8), s.t(STOP_BAR + 1, 0))]
    # chika rhythm guitar: muted strums on the offbeat 8ths, an upstroke ghost on the 16th after
    for b, c in enumerate(PLAN):
        h = Human(b * 7 + 3)
        for x in (2, 6, 10, 14):
            if cut(b, x):
                continue
            ch = CHIKA[half(c, x)]
            s.add("chika", Z.chika(ch, (0.8 if b in TIMBILA else (0.7 if b >= 7 else 0.62)) * h.v(0.9, 1.05), seed=b * 16 + x),
                  s.t(b, x) + h.ms(1.6), pan=-0.38)
            if x in (6, 14):
                s.add("chika", Z.chika(ch, 0.32 * h.v(0.9, 1.05), seed=b * 16 + x + 1, up=True),
                      s.t(b, x + 1) + h.ms(1.6), pan=-0.38)
        if b in TIMBILA:                     # the guitar comps under the woods: a short sixth on the 'a' of 1 and 3
            for x in (3, 11):
                hc = half(c, x)
                lo, top = {"A": (69, 76), "D": (69, 78), "F#m": (73, 78), "Bm": (66, 74)}[hc]
                t = s.t(b, x) + h.ms(1.5)
                gnote("gtr_lead", lo, s.s16 * 1.0, 0.5, t, 600 + b * 4 + x, -0.12)     # one 16th: clear of the reply
                gnote("gtr_lead", top, s.s16 * 1.0, 0.6, t + 0.004, 601 + b * 4 + x, 0.12)

    # ------------------------------------------------------------------ the two woods
    def wood(kind, m, d, v, t, seed):
        if kind == "bal":
            s.add("bal", Z.balafon(m, d, v, seed=seed), t, pan=0.3)
            s.note("bal", t, m, d, v)
        else:
            s.add("mar", Z.marimba(m, d, v, seed=seed, bright=-0.5), t, pan=-0.22)
            s.note("mar", t, m, d, v)

    for b, (kind, ms) in ANSWER.items():
        for k, m in enumerate(ms):
            x = 12 + k
            wood(kind, m, s.dur(b, x, 1), (0.9, 0.78, 0.92, 0.84)[k] * hum.v(0.95, 1.03), s.t(b, x) + hum.ms(1.5),
                 b * 8 + k)
    for k, m in enumerate((64, 68, 71, 74)):           # bar 11: both woods together an octave apart (E7 up into A)
        x = 12 + k
        t = s.t(10, x) + hum.ms(1.2)
        wood("bal", m + 12, s.dur(10, x, 1), 0.9, t, 950 + k)
        wood("mar", m, s.dur(10, x, 1), 0.85, t + 0.003, 960 + k)
    for b in TIMBILA:
        hi, lo = PLAN[b].split("-")
        for k, (x, ln) in enumerate(TIM_RHY):
            v = (1.0, 0.8, 0.95, 0.82, 0.78, 0.9)[k] * hum.v(0.95, 1.03)
            wood("bal", CALL[hi][k], s.dur(b, x, ln), v, s.t(b, x) + hum.ms(1.5), 300 + b * 16 + k)
            wood("mar", REPLY[lo][k], s.dur(b, 8 + x, ln), v, s.t(b, 8 + x) + hum.ms(1.5), 400 + b * 16 + k)
    # bar 7 (E): the marimba and bass in octaves before the stop, then nothing but the guitar
    for k, (x, m, ln) in enumerate(((0, 52, 2), (2, 52, 1), (3, 56, 2), (5, 59, 1), (6, 62, 2))):
        wood("mar", m, s.dur(STOP_BAR, x, ln), 0.9, s.t(STOP_BAR, x) + hum.ms(1.2), 500 + k)
        s.add("bal", Z.balafon(m + 24, s.dur(STOP_BAR, x, ln), 0.6, seed=520 + k), s.t(STOP_BAR, x) + 0.004, pan=0.3)
    s.cue(s.t(0, 12), "WOODS", "bright balafon asks (bar 1), dark low marimba answers (bar 2)", 3)
    s.cue(s.t(4, 0), "TIMBILA", "bar 5: balafon on A, marimba answers on F#m (the same shape, an octave and a minor third lower)", 3)

    # ------------------------------------------------------------------ funky bass
    for b, c in enumerate(PLAN):
        h = Human(b * 13 + 6)
        nxt = PLAN[b + 1] if b + 1 < NBARS else "A"
        ev = bass_events(c, nxt)
        if b == STOP_BAR:
            ev = [(0, 40, 2, 1.0, "n"), (2, 40, 1, 0.8, "n"), (3, 44, 2, 0.88, "n"), (5, 47, 1, 0.84, "n"),
                  (6, 50, 1.5, 0.9, "pop")]
        for x, m, ln, v, kind in ev:
            if cut(b, x):
                continue
            t = s.t(b, x) + h.ms(1.0)
            d = s.dur(b, x, ln) * 0.86
            vv = v * h.v(0.95, 1.03)
            s.add("bass", Z.K.fbass(m, d, vv, pop=(kind == "pop"), dead=(kind == "dead"), seed=b * 16 + int(x), sub_from=52), t)
            if kind != "dead":
                s.note("bass", t, m, d, vv)

    # ------------------------------------------------------------------ voices, payoff, final hit
    woo = V.tame(V.polish(V.group([("woo", None, 1.0), ("woo", None, 0.75)], seed=61, width=0.8, ref="loud"), hp=180))
    V.put(s, "vox_woo", woo, s.t(7, 0) - 0.03, "woo", 0.8, "group 'WOO!' on the payoff downbeat", 3)
    s.add("crash", I.S.hit("crash_short", 5, 0.55), s.t(7, 0))
    s.cue(s.t(7, 0), "PAYOFF", "bar 8: the riff returns on the downbeat with a group WOO", 3)
    tf = s.t(NBARS, 0)
    s.final_t = tf
    s.add("kick", Z.kick_l(1.0, idx=999, frame=0.32, **KW), tf)
    s.kicks.append(tf)
    s.add("bass", Z.K.fbass(33, 0.62, 1.0, seed=991, sub_from=52), tf)
    s.add("bass", Z.K.fbass(45, 0.3, 0.5, pop=True, seed=992, sub_from=52), tf + 0.004)
    s.note("bass", tf, 33, 0.62, 1.0)
    for j, m in enumerate((69, 73, 76, 81)):
        gnote("gtr_lead", m, 0.7, 0.85 - 0.04 * j, tf + 0.012 * j, 990 + j, -0.15 + 0.1 * j, mute=0.05)
    s.note("gtr_lead", tf, 81, 0.7, 0.85)
    s.add("bal", Z.balafon(85, 0.6, 0.85, seed=995), tf + 0.006, pan=0.3)
    s.add("bal", Z.balafon(81, 0.6, 0.8, seed=996), tf + 0.01, pan=0.3)
    s.add("mar", Z.marimba(45, 0.7, 0.85, seed=997, bright=-0.5), tf + 0.003, pan=-0.22)
    s.add("mar", Z.marimba(57, 0.7, 0.75, seed=998, bright=-0.5), tf + 0.008, pan=-0.22)
    claps(s, tf + 0.003, 0.95, 990)
    s.add("crash", I.S.hit("crash_short", 6, 0.6), tf)
    s.add("conga", GW.perc("tumba", 0.7, idx=5, length=0.6), tf + 0.004, pan=-0.45)
    s.cue(tf, "FINAL", "final hit on A major", 3)
    for b in range(NBARS):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-4.0, hp=36, eq=((60, 1.0, 1.5), (380, 1.2, -2.5))),
    "bass": dict(g=-3.8, hp=38, sc=3.0, rel=0.07, eq=((800, 1.2, 1.5), (230, 1.0, -1.0))),
    "gtr_lead": dict(g=-11.5, room=-15, plate=-19, dly=-24, hp=180, eq=((2600, 1.0, 1.0),)),
    "chika": dict(g=-13.0, sc=1.5, rel=0.06, room=-17, hp=250, eq=((3200, 1.0, 1.5),)),
    "bal": dict(g=-4.5, room=-16, hp=250, degrit=(10, 1800)),
    "mar": dict(g=-9.5, room=-16, hp=90),
    "clap": dict(g=-6.5, room=-15, plate=-18, hp=200, eq=((3500, 1.0, 1.5),)),
    "rim": dict(g=-12.0, room=-16, hp=400),
    "hat": dict(g=-9.0, lp=11000),
    "ohat": dict(g=-10.5, room=-18, lp=11000),
    "conga": dict(g=-11.0, room=-16, hp=80),
    "djembe": dict(g=-12.0, room=-16, hp=80),
    "tamb": dict(g=-10.0, lp=11000, room=-18),
    "bongo": dict(g=-10.0, room=-16, hp=200),
    "crash": dict(g=-21.0, hall=-18, lp=10500),
    "vox_woo": dict(g=-2.5, plate=-13, hp=180),
}
DELAY = 0.75 * 60 / BPM
FADE_OUT = 0.2
