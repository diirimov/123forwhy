"""
FORGOTTEN GODS -- the full song, developed from the V3 'Dark Ritual Bounce' prototype.
    python3 song.py <outdir> [--stems]

126 BPM, 4/4, 16ths swung 57 %, tonic A. Lead character: the jaw harp (harmonic series of A, 110 Hz).

THE HOOK -- a 4-bar phrase. The jaw calls, the bass ANSWERS in every gap, and every phrase ends with
the signature 'bo-OING':

  A   h6~h8 -- h6 -- h7(choke) | bass BOOM-ba | h8 h9 h10(choke)          'BWAAANG bwong bwing . ba-da-DING'
  B   h12~ h11 h10 -- h8(choke) | bass da-dum | h6 h7 h6 h4(choke)         the jaw 'talks' high, falls
  A   (again)
  C   h10 . h10 h12~ -- h8(choke) | bass run A-C-D-E | bo-OING (h4->h8->h16)   THE TAG

Sections (one identity, three religions):
  invocation  bars 1-2    hook A, B on the bare groove
  CYBELE      bars 3-10   ecstatic: rattles, hand-drum frenzy, temple blocks, hook at home, then an octave higher
  MITHRAS     bars 11-18  the cave of the bull: jaw in its LOW harmonics, broken 'bull' kick, forge clinks,
                          bull-roarer, stop-time sacrifice hits, a freeze
  MANICHAEISM bars 19-26  light vs dark: every bar splits into LIGHT (high jaw, blocks, bright bronze) and
                          DARK (low bass run, low toms, low jaw); the exchange speeds up
  FINALE      bars 27-33  everything: the full hook with the densest groove, double answers, god hits; final hit
"""
import sys, os, json
import numpy as np
import soundfile as sf
from scipy.ndimage import uniform_filter1d
import dsp as D
from dsp import SR
import ritual as R
import engine as E

BPM = 126.0
BEAT = 60 / BPM; S16 = BEAT / 4; BAR = 4 * BEAT
SW = 0.57
NB = 33
FINAL_T = NB * BAR
END = FINAL_T + 1.15
A1, B1, C2, D2, E2, G1, F1 = 33, 35, 36, 38, 40, 31, 29
OUT = "FORGOTTEN_GODS_FINAL.wav"


def T(bar, s, swing=True):
    w = np.floor(s); fr = s - w
    if swing and int(w) % 2 == 1:
        s = w + (SW - 0.5) * 2 + fr * (1 - (SW - 0.5) * 2)
    return bar * BAR + s * S16


# ------------------------------------------------------------------ hook phrases (step, len, harmonic, opts)
HA = [(0, 3, 8, {"sweep_from": 6, "sweep_t": 0.07}), (3, 3, 6, {}), (6, 2, 7, {"choke": True}),
      (10, 1, 8, {}), (11, 1, 9, {"pluck": False}), (12, 3, 10, {"choke": True})]
HB = [(0, 2, 12, {"sweep_from": 8, "sweep_t": 0.05}), (2, 1, 11, {"pluck": False}), (3, 3, 10, {}),
      (6, 2, 8, {"choke": True}), (10, 1, 6, {}), (11, 1, 7, {"pluck": False}), (12, 2, 6, {}), (14, 2, 4, {"choke": True})]
HC = [(0, 1, 10, {"choke": True}), (2, 1, 10, {"choke": True}), (3, 3, 12, {"sweep_from": 10, "sweep_t": 0.05}),
      (6, 2, 8, {"choke": True}),
      (12, 2, 8, {"sweep_from": 4, "sweep_t": 0.14, "v": 1.3}), (14, 2, 16, {"sweep_from": 8, "sweep_t": 0.18, "v": 1.5})]
# octave-of-harmonics-higher versions (Cybele part 2, finale)
HA_HI = [(0, 3, 12, {"sweep_from": 8, "sweep_t": 0.07}), (3, 3, 10, {}), (6, 2, 11, {"choke": True}),
         (10, 1, 12, {}), (11, 1, 14, {"pluck": False}), (12, 3, 16, {"choke": True})]
# Mithras: the same shapes in the LOW harmonics, tighter chokes (secretive)
HA_LO = [(0, 3, 4, {"sweep_from": 3, "sweep_t": 0.08}), (3, 3, 3, {"choke": True}), (6, 2, 5, {"choke": True}),
         (10, 1, 4, {}), (11, 1, 5, {"pluck": False}), (12, 3, 6, {"choke": True})]
HB_LO = [(0, 2, 6, {"sweep_from": 4, "sweep_t": 0.06}), (2, 1, 7, {"pluck": False}), (3, 3, 5, {"choke": True}),
         (6, 2, 4, {"choke": True}), (10, 1, 3, {}), (11, 1, 4, {"pluck": False}), (12, 2, 3, {}), (14, 2, 2, {"choke": True})]

# bass answers (step, midi, len_steps, opts)
ANS_A = [(2, A1, 2, {}), (8, A1, 1, {"boing": 9}), (9, E2, 1, {}), (14, G1, 2, {"slide_to": A1})]
ANS_B = [(2, A1, 2, {}), (5, A1, 1, {"boing": 4}), (8, C2, 1, {"boing": 7}), (9, A1, 1, {}), (15, E2, 1, {})]
ANS_C = [(2, A1, 2, {}), (8, A1, 1, {}), (9, C2, 1, {}), (10, D2, 1, {}), (11, E2, 1, {"slide_to": A1 + 12})]
ANS = {"A": ANS_A, "B": ANS_B, "C": ANS_C}

NAMES = ["kick", "bass", "lead", "wood", "bronze", "tom", "rattle", "clack", "fx", "sub"]


class Song:
    def __init__(self):
        self.S = E.Song(END + 1.5, NAMES, seed=126)
        self.jaw = []
        self.ev = {}
        self.cues = []
        self.sections = []
        self.notes = []            # melody + bass notes for the beat map
        self.accents = []          # (time, strength 1-3, kind, description)
        self.freezes = []          # (t0, t1, keep)
        self.no_answer = {(8, 2), (31, 2), (31, 5)}     # stop-time bars: the bass only plays the unison hits

    # -------------------------------------------------------------- logging
    def e(self, k, t):
        self.ev.setdefault(k, []).append(round(float(t), 4))

    def acc(self, t, strength, kind, desc):
        self.accents.append(dict(time=round(float(t), 4), strength=strength, kind=kind, description=desc))
        if kind == "boing":
            self.e("boing", t)

    def cue(self, bar, s, text, anim):
        self.cues.append(dict(time=round(T(bar, s, False), 4), bar=bar + 1, step=s, music=text, animation=anim))

    def section(self, bar, name, desc):
        self.sections.append(dict(bar=bar, name=name, desc=desc))

    # -------------------------------------------------------------- instruments
    def kick(self, b, s, heavy=True, sw=False):
        t = T(b, s, sw)
        self.S.add("kick", R.tribal_kick(1.0 if heavy else 0.6, weight=1.0 if heavy else 0.55), t)
        self.S.kicks.append(t); self.e("kick_heavy" if heavy else "kick_light", t)

    def four(self, b, upto=16):
        for s in (0, 4, 8, 12):
            if s < upto:
                self.kick(b, s, s in (0, 8))

    def broken(self, b, upto=16):
        for s, h in ((0, True), (7, False), (10, True), (12, False)):
            if s < upto:
                self.kick(b, s, h, sw=True)

    def bass(self, b, s, m, l, v=1.0, **kw):
        t = T(b, s)
        self.S.add("bass", R.rubber_bass(m, l * S16, v, **kw), t)
        self.e("bass", t); self.notes.append(dict(time=round(t, 4), voice="bass", midi=int(m), steps=l))

    def answer(self, b, kind, upto=16, frm=0, v=1.0, octave=0):
        for s, m, l, kw in ANS[kind]:
            if (b, s) in self.no_answer:
                continue
            if frm <= s < upto:
                self.bass(b, s, m + octave, l, v, **kw)
                if s in (8, 9, 10, 11):
                    self.e("bass_answer", T(b, s))
                    if s == 8:
                        self.acc(T(b, s), 1, "bass_answer", "the bass answers the jaw")

    def clack(self, b, s, v=0.9):
        self.S.add("clack", R.clack(v), T(b, s), 1.0, 0.25); self.e("clack", T(b, s))

    def snap(self, b, s, v=1.0):
        self.S.add("clack", R.snap(v), T(b, s), 1.0, -0.2); self.e("snap", T(b, s))

    def hook(self, b, ph, upto=16, frm=0, name=""):
        for (s, l, h, o) in ph:
            if frm <= s < upto:
                t = T(b, s)
                self.jaw.append((t, l * S16, h, o)); self.e("jaw", t)
                art = "sweep" if "sweep_from" in o else ("legato" if o.get("pluck") is False else "pluck")
                self.notes.append(dict(time=round(t, 4), voice="jaw_harp", harmonic=int(h),
                                       hz=round(110.0 * h, 1), steps=l, articulation=art + ("+choke" if o.get("choke") else "")))
        if name:
            self.e("hook_" + name, T(b, 0, False))
        if name == "C" and upto > 12:          # every tag ends with the signature bo-OING
            tb = round(T(b, 12, False), 4)
            if tb not in self.ev.get("boing", []):
                self.acc(tb, 3, "boing", "signature bo-OING")

    def toms(self, b, pat, v=1.0):
        for s, f, k, vv in pat:
            self.S.add("tom", R.tom(f, vv * v, k), T(b, s) + self.S.human(0.003), 1.0, 0.35 if f > 150 else -0.35)
            self.e("tom", T(b, s))

    def rattles(self, b, upto=16, frm=0, v=1.0, dbl=False):
        for s in range(frm, upto):
            self.S.add("rattle", R.rattle(v * (0.95 if s % 4 == 2 else (0.55 if s % 2 else 0.33)), seed=b * 16 + s),
                       T(b, s) + self.S.human(0.002), 1.0, -0.4)
            if dbl and s % 2 == 1:
                self.S.add("rattle", R.rattle(0.4 * v, seed=b * 31 + s), T(b, s + 0.5, False), 1.0, 0.45)

    def blocks(self, b, notes, v=1.0, name="block"):
        for s, m in notes:
            self.S.add("wood", R.temple_block(m, v), T(b, s), 1.0, 0.4 if m > 76 else -0.1)
            self.e(name, T(b, s))
        self.acc(T(b, notes[0][0]), 1, name, "temple-block answer")

    def god(self, b, s=0, v=1.0, m=57, desc="god hit"):
        t = T(b, s, False)
        self.S.add("bronze", R.bronze(m, 2.2, v), t, 1.0, -0.15)
        self.S.add("bronze", R.bronze(m + 12, 1.6, v * 0.6, sag=-50), t, 1.0, 0.3)
        self.S.add("sub", R.sub_drop(v), t)
        self.e("god_hit", t); self.acc(t, 3, "god_hit", desc)

    def clink(self, b, s, v=0.7, m=None):
        if m is None:
            m = (93, 88, 91, 86)[(b * 4 + s // 4) % 4]
        self.S.add("bronze", R.clink(m, v), T(b, s), 1.0, 0.45 if s % 4 else -0.45); self.e("forge_clink", T(b, s))

    def roarer(self, b, s, dur, v=1.0, rise=True, f0=150):
        t = T(b, s, False)
        self.S.add("fx", R.bull_roarer(dur, v, f0=f0, seed=b, rise=rise), t)
        self.e("bull_roarer", t)

    def freeze(self, b, s0, s1, keep=("lead", "fx", "bronze")):
        self.freezes.append((T(b, s0, False), T(b, s1, False), keep))
        self.e("freeze", T(b, s0, False)); self.acc(T(b, s0, False), 3, "freeze", "the band stops dead")

    def stop_hits(self, b, steps, m_bass=(A1, E2, A1)):
        for i, s in enumerate(steps):
            self.kick(b, s, True)
            self.S.add("tom", R.tom(120, 0.9, "open"), T(b, s), 1.0, -0.3)
            self.S.add("clack", R.clack(1.0), T(b, s), 1.0, 0.25)
            self.bass(b, s, m_bass[i % len(m_bass)], 2 if i < len(steps) - 1 else 1)
            self.e("stop_hit", T(b, s)); self.acc(T(b, s), 2, "stop_hit", "unison ritual hit")

    def triplet_fill(self, b, start_step=8, v=1.0):
        for j in range(6):
            t = T(b, start_step, False) + j * (2 * BEAT / 6)
            f = [260, 220, 180, 150, 120, 100][j]
            self.S.add("tom", R.tom(f, (0.75 + 0.05 * j) * v, "open"), t, 1.0, (-0.4, 0.4)[j % 2])
        self.e("triplet_fill", T(b, start_step, False)); self.acc(T(b, start_step, False), 2, "fill", "triplet tom fill")

    # -------------------------------------------------------------- the groove layers
    TOMS_A = [(3, 120, "mute", .7), (7, 180, "open", .8), (10, 260, "slap", .7), (11, 120, "mute", .5), (15, 180, "open", .6)]
    TOMS_B = [(3, 120, "mute", .7), (6, 260, "slap", .5), (7, 180, "open", .8), (13, 120, "open", .6)]
    TOMS_FRENZY = [(1, 260, "slap", .5), (3, 120, "mute", .7), (5, 260, "slap", .5), (7, 180, "open", .8), (9, 260, "slap", .5),
                   (10, 260, "slap", .7), (11, 120, "mute", .6), (13, 180, "open", .6), (14, 260, "slap", .5), (15, 180, "open", .7)]
    TOMS_BULL = [(1, 120, "mute", .6), (3, 180, "open", .8), (5, 260, "slap", .6), (8, 100, "open", .9), (11, 180, "open", .7),
                 (13, 260, "slap", .7), (15, 120, "mute", .6)]

    def phrase(self, b0, kinds, variant="home", perc="cybele", toms_pat=None, upto_last=16):
        """a 4-bar hook phrase (A B A C) with bass answers; variant picks the jaw register"""
        lib = {"home": {"A": HA, "B": HB, "C": HC}, "hi": {"A": HA_HI, "B": HB, "C": HC},
               "lo": {"A": HA_LO, "B": HB_LO, "C": HC}}[variant]
        for i, k in enumerate(kinds):
            b = b0 + i
            up = upto_last if i == len(kinds) - 1 else 16
            self.hook(b, lib[k], upto=up, name=k)
            self.answer(b, k, upto=up if k != "C" else 12)


# ================================================================== arrangement
def arrange():
    G = Song()
    S = G.S

    # ---------------------------------------------------------------- INVOCATION (bars 1-2)
    G.section(0, "invocation", "hook A and B on the bare groove: god hit at 0.000, heavy/light kick, bass answers")
    G.god(0, 0, 1.0, desc="opening god hit")
    G.cue(0, 0, "god hit + jaw harp 'BWAAANG' (hook A)", "statue appears; first head turn")
    for b, k in ((0, "A"), (1, "B")):
        G.hook(b, {"A": HA, "B": HB}[k], name=k)
        G.answer(b, k)
        G.four(b)
        G.clack(b, 6); G.clack(b, 14)
    G.snap(1, 12)
    G.toms(1, G.TOMS_B, 0.8)
    G.cue(0, 8, "bass answers 'BOOM-ba'", "crowd bounce")
    G.cue(1, 0, "the jaw talks high (hook B)", "face change: eyebrows up")
    G.roarer(1, 8, 0.95, 0.6)

    # ---------------------------------------------------------------- CYBELE (bars 3-10)
    G.section(2, "cybele", "CYBELE: ecstatic dance. Hook at home register, rattles, hand-drum frenzy, temple-block answers")
    G.god(2, 0, 1.0, m=57, desc="Cybele enters")
    G.cue(2, 0, "CYBELE: god hit; full groove, rattles", "Cybele on her lion chariot; crowd starts dancing")
    G.phrase(2, "ABAC")
    for i, b in enumerate(range(2, 6)):
        G.four(b, upto=12 if i == 3 else 16)
        G.clack(b, 6)
        if i != 3:
            G.clack(b, 14)
        G.rattles(b, upto=12 if i == 3 else 16)
        G.toms(b, G.TOMS_A if i % 2 == 0 else G.TOMS_B)
    G.snap(3, 12)
    G.blocks(2, [(8, 81), (9, 76)]); G.blocks(4, [(8, 81), (9, 76), (13, 84)])
    G.cue(2, 8, "temple blocks 'tok-tok'", "two jerky head turns")
    G.cue(3, 0, "hook B", "priests twirl")
    G.cue(5, 0, "TAG: 'DING . DING-DIIING' then the bass climbs A-C-D-E", "four-step climb")
    G.cue(5, 12, "signature 'bo-OING' (band drops out under it)", "everyone jumps; camera bump")
    G.freeze(5, 12, 16)
    # part 2: an octave of harmonics higher, frenzy
    G.god(6, 0, 0.8, m=64, desc="frenzy")
    G.cue(6, 0, "the jaw jumps higher; hand drums go frenzied 16ths; double rattles", "wild spinning dance, hair flying")
    G.phrase(6, "ABAC", variant="hi")
    for i, b in enumerate(range(6, 10)):
        st = (b == 8)
        if st:
            G.kick(b, 8, True); G.kick(b, 12, False)
        else:
            G.four(b, upto=12 if i == 3 else 16)
        if not st:
            G.clack(b, 6)
        G.clack(b, 14)
        G.rattles(b, dbl=True, upto=12 if i == 3 else 16, frm=8 if st else 0)
        G.toms(b, [t for t in G.TOMS_FRENZY if (t[0] >= 8 or not st) and (i < 3 or t[0] < 8)])
        G.snap(b, 12)
    G.blocks(7, [(12, 84), (13, 81), (14, 76), (15, 72)])
    G.cue(7, 12, "temple-block run 'ta-ka-ta-ka'", "comic four-step shuffle")
    G.stop_hits(8, (0, 3, 6))
    G.cue(8, 0, "STOP-TIME: band hits with the jaw on 1, 1a, 2&", "three synchronized ritual poses")
    G.triplet_fill(9, 8, 0.9)
    G.cue(9, 8, "triplet tom fill + bull-roarer rises", "camera pulls down into the earth")
    G.roarer(9, 4, 1.45, 0.9, f0=120)

    # ---------------------------------------------------------------- MITHRAS (bars 11-18)
    G.section(10, "mithras", "MITHRAS: the cave of the bull. Jaw in its LOW harmonics with tight chokes, broken 'bull' kick, "
                             "forge clinks, bull-roarer, stop-time sacrifice, a freeze")
    G.god(10, 0, 1.0, m=45, desc="Mithras: the cave opens")
    G.cue(10, 0, "MITHRAS: low god hit; jaw drops to its low harmonics; the kick breaks into the 'bull' pattern",
          "dark cave, torchlight; initiates crouch")
    G.phrase(10, "ABAC", variant="lo")
    for i, b in enumerate(range(10, 14)):
        if i < 3:
            G.broken(b)
        else:
            G.broken(b, upto=12)
        G.toms(b, G.TOMS_BULL if i < 3 else [t for t in G.TOMS_BULL if t[0] < 12], 0.95)
        for s in (2, 6, 10, 14):
            if not (i == 3 and s >= 12):
                G.clink(b, s, 0.55 if s % 8 == 2 else 0.75)
        G.snap(b, 4); G.snap(b, 12) if i < 3 else None
        G.rattles(b, upto=12 if i == 3 else 16, v=0.55)
    G.cue(10, 2, "forge clinks on every offbeat (the smith's hammer)", "hammer swings on each clink")
    G.cue(11, 0, "low hook B: secretive, choked", "eyes glinting in the dark")
    G.cue(13, 12, "the signature bo-OING, deep in the cave", "torches flare")
    G.freeze(13, 12, 16)
    G.roarer(12, 0, 3.0, 0.55, rise=False, f0=110)
    # the sacrifice
    G.god(14, 0, 1.0, m=45, desc="the bull")
    G.stop_hits(14, (0, 3, 6, 9), m_bass=(A1, A1, E2, G1))
    G.cue(14, 0, "STOP-TIME SACRIFICE: four unison hits (1, 1a, 2&, 3e)", "Mithras raises the knife: four freeze-frames")
    G.hook(14, [(0, 1, 4, {"choke": True}), (3, 1, 4, {"choke": True}), (6, 1, 5, {"choke": True}), (9, 2, 6, {"choke": True}),
                (12, 4, 8, {"sweep_from": 3, "sweep_t": 0.25, "v": 1.3})], name="sacrifice")
    G.clink(14, 12, 1.0, 81); G.clink(14, 14, 0.8, 88)
    G.cue(14, 12, "the jaw rises out of the hits", "the bull rears")
    G.phrase(15, "BAC", variant="lo")
    for i, b in enumerate(range(15, 18)):
        G.broken(b, upto=8 if i == 2 else 16) if i < 2 else G.four(b, upto=8)
        G.toms(b, G.TOMS_BULL if i < 2 else [t for t in G.TOMS_BULL if t[0] < 8], 1.0)
        for s in (2, 6, 10, 14):
            if not (i == 2 and s >= 8):
                G.clink(b, s, 0.7)
        G.rattles(b, upto=8 if i == 2 else 16, v=0.7)
        G.snap(b, 4)
    G.cue(15, 0, "low hook B", "initiates stomp in a circle")
    G.cue(16, 0, "low hook A; clinks + toms", "camera circles the altar")
    G.freeze(17, 8, 16, keep=("lead", "fx", "bronze", "bass"))
    G.roarer(17, 4, 1.4, 1.0, f0=140)
    G.cue(17, 8, "the cave goes silent: only the bass climb, the bull-roarer and the bo-OING", "light breaks through the roof")

    # ---------------------------------------------------------------- MANICHAEISM (bars 19-26)
    G.section(18, "manichaeism", "MANICHAEISM: light vs dark. Each bar: LIGHT on beats 1-2 (high jaw, blocks, bright bronze), "
                                 "DARK on beats 3-4 (low bass run, low toms, low jaw). From bar 23 they trade every beat")
    G.god(18, 0, 1.0, m=69, desc="the light")
    G.cue(18, 0, "MANICHAEISM: bright god hit; LIGHT (beats 1-2) vs DARK (beats 3-4)", "screen splits: gold light vs black shadow")
    LIGHT = [[(0, 2, 12, {"sweep_from": 8, "sweep_t": 0.05}), (2, 1, 14, {"pluck": False}), (3, 2, 16, {"choke": True}),
              (6, 2, 12, {"choke": True})],
             [(0, 2, 16, {"sweep_from": 12, "sweep_t": 0.05}), (2, 1, 14, {"pluck": False}), (3, 2, 12, {}), (6, 2, 10, {"choke": True})]]
    DARK = [[(8, 1, 3, {"choke": True}), (10, 2, 4, {"sweep_from": 2, "sweep_t": 0.08}), (12, 1, 3, {}), (14, 2, 2, {"choke": True})],
            [(8, 1, 4, {"choke": True}), (9, 1, 3, {"choke": True}), (10, 2, 5, {"choke": True}), (13, 3, 2, {"sweep_from": 4, "sweep_t": 0.2})]]
    for i, b in enumerate(range(18, 22)):
        G.hook(b, LIGHT[i % 2], name="light"); G.hook(b, DARK[i % 2], name="dark")
        G.four(b)
        G.blocks(b, [(1, 88), (3, 84), (5, 88)] if i % 2 == 0 else [(1, 84), (2, 88), (5, 91)], 0.85, name="light_block")
        G.S.add("bronze", R.bronze(81 + (i % 2) * 3, 0.9, 0.45, sag=-15), T(b, 0, False), 1.0, 0.45)
        G.rattles(b, upto=8, dbl=True)
        for s, m, l, kw in ((8, A1, 1, {"boing": 5}), (10, G1, 1, {}), (11, F1 + 12, 1, {}), (12, E2 - 12, 2, {"slide_to": A1}),
                            (15, A1, 1, {})):
            G.bass(b, s, m, l, 1.0, **kw)
        G.toms(b, [(9, 100, "open", .9), (11, 120, "mute", .7), (13, 100, "open", .8), (15, 120, "mute", .6)])
        G.clack(b, 6); G.snap(b, 12)
        G.e("light", T(b, 0, False)); G.e("dark", T(b, 8, False))
        G.acc(T(b, 0, False), 1, "light", "light half"); G.acc(T(b, 8, False), 1, "dark", "dark half")
    G.cue(19, 0, "light answers again, higher", "angels of light shimmer")
    G.cue(20, 8, "dark answers: bass run + low jaw", "shadow demons lurch")
    G.cue(21, 0, "light flickers higher (blocks 84-88-91)", "light beams sweep the crowd")
    # bars 23-26: they trade every BEAT
    G.cue(22, 0, "the battle speeds up: light and dark trade EVERY BEAT", "rapid cuts between light and dark")
    for i, b in enumerate(range(22, 26)):
        last = i == 3
        for q in range(4):
            if last and q == 3:
                continue
            s0 = 4 * q
            if q % 2 == 0:
                G.hook(b, [(s0, 1, 12 + 2 * (i % 2), {"sweep_from": 10}), (s0 + 1, 1, 14, {"pluck": False}),
                           (s0 + 2, 2, 16, {"choke": True})], name="light")
                G.blocks(b, [(s0 + 3, 88)], 0.8, name="light_block")
                G.e("light", T(b, s0, False))
            else:
                G.hook(b, [(s0, 1, 4, {"choke": True}), (s0 + 2, 2, 3, {"sweep_from": 5, "choke": True})], name="dark")
                G.bass(b, s0, A1, 1, 1.0, boing=9); G.bass(b, s0 + 2, E2 - 12, 1, 0.9); G.bass(b, s0 + 3, G1, 1, 0.8, slide_to=A1)
                G.toms(b, [(s0 + 1, 100, "open", .8), (s0 + 3, 120, "mute", .6)])
                G.e("dark", T(b, s0, False))
        G.four(b, upto=12 if last else 16)
        G.rattles(b, upto=12 if last else 16, dbl=True)
        G.clack(b, 6)
        if not last:
            G.clack(b, 14)
    G.god(24, 0, 0.8, m=69, desc="light flares")
    G.cue(24, 0, "bright god hit: the light flares mid-battle", "a giant figure of light rises")
    G.triplet_fill(25, 8, 1.0)
    G.roarer(25, 0, 1.9, 0.8, f0=160)
    G.cue(25, 8, "triplet tom fill + bull-roarer: into the finale", "camera rockets up through the temple roof")

    # ---------------------------------------------------------------- FINALE (bars 27-33)
    G.section(26, "finale", "FINALE: every god at once. The full hook (A B A C, then A-hi B C) with the densest groove: "
                            "double rattles, frenzy toms, clinks, blocks answering every phrase, double bass answers")
    G.god(26, 0, 1.0, m=57, desc="all the gods")
    G.cue(26, 0, "FINALE: god hit; the full hook with everything", "all three cults dance together; gods tower behind")
    G.phrase(26, "ABAC")
    G.phrase(30, "ABC", variant="hi")
    for i, b in enumerate(range(26, 33)):
        last = b == 32
        endp = (b == 29)
        up = 12 if (endp or last) else 16
        st = (b == 31)
        if st:
            G.kick(b, 8, True); G.kick(b, 12, False)
        else:
            G.four(b, upto=up)
            G.clack(b, 6)
        if up == 16:
            G.clack(b, 14)
        G.snap(b, 12) if up == 16 else None
        G.rattles(b, upto=up, dbl=True, frm=8 if st else 0)
        G.toms(b, [t for t in G.TOMS_FRENZY if t[0] < up and (t[0] >= 8 or not st)])
        for s in (2, 10):
            if not (st and s < 8):
                G.clink(b, s, 0.5)
        if b in (26, 28, 30):
            G.blocks(b, [(8, 81), (9, 76)], 0.9)
        if b in (27, 31):
            G.blocks(b, [(12, 84), (13, 81), (14, 76), (15, 72)], 0.9)
        # double answers: the bass also answers in the second gap of A and B (an octave up, playful)
        if b in (26, 28):
            G.bass(b, 13, A1 + 12, 1, 0.8, boing=5)
    G.cue(27, 12, "temple-block run", "synchronized shuffle")
    G.cue(28, 0, "hook A again, bass now answers twice", "whole civilization in lockstep")
    G.freeze(29, 12, 16)
    G.cue(29, 12, "bo-OING (freeze)", "everyone freezes mid-air")
    G.god(30, 0, 0.9, m=64, desc="highest gods")
    G.cue(30, 0, "the hook an octave of harmonics higher; god hit", "giant statues raise their arms")
    G.stop_hits(31, (0, 3, 6))
    G.cue(31, 0, "STOP-TIME: three unison hits, then back in", "three final ritual poses")
    G.freeze(32, 12, 16)
    G.cue(32, 0, "last tag: 'DING . DING-DIIING', bass climb...", "crowd crouches")
    G.cue(32, 12, "...final bo-OING alone", "everyone leaps")
    # final hit (bar 34 downbeat)
    ft = FINAL_T
    G.god(NB, 0, 0.8, m=57, desc="FINAL HIT")
    G.kick(NB, 0, True)
    G.bass(NB, 0, A1, 4, 1.0, boing=12, boing_t=0.06)
    G.jaw.append((ft, 0.7, 8, {"sweep_from": 16, "sweep_t": 0.14, "v": 0.5}))
    S.add("tom", R.tom(100, 1.0, "open"), ft, 1.0, 0.0)
    G.cues.append(dict(time=round(ft, 4), bar=NB + 1, step=0, music="FINAL HIT: bronze + kick + sub; jaw falls h16 -> h8",
                       animation="title card / gods vanish"))

    S.add("lead", R.jaw_harp(sorted(G.jaw, key=lambda q: q[0]), END + 0.5, f0=110.0, q=24.0), 0.0)
    for t0, t1, keep in G.freezes:
        a, b = int(t0 * SR), int(t1 * SR)
        for tr in NAMES:
            if tr in keep:
                continue
            g = np.ones(S.N); g[a:b] = 0
            S.T[tr] *= uniform_filter1d(g, int(0.004 * SR))[:, None]
    return G


# ================================================================== mix (V3 prototype mix + section shaping)
SECTION_GAIN = {"invocation": -0.6, "cybele": 0.0, "mithras": -0.3, "manichaeism": 0.0, "finale": 0.6}


def mix(G):
    S = G.S
    k = S.kicks
    ch = {
        "kick":   E.chain(S.T["kick"], hp=30, eq=[(55, 1.5, 1.0), (350, -2.5, 1.0), (2500, 1.0, 1.0)]) * D.db(-1.0),
        "sub":    E.chain(S.T["sub"], hp=28, lp=200) * D.db(-6),
        "bass":   E.pump(E.chain(S.T["bass"], hp=30, eq=[(110, 1.5, 1.0), (500, -1.5, 1.0)], comp=(-16, 3.0, 0.003, 0.08)),
                         k, -5) * D.db(0.5),
        "lead":   E.chain(S.T["lead"], hp=140, eq=[(280, -2.0, 1.0), (400, -2.0, 1.0), (720, -3.0, 0.9), (1800, 1.5, 1.0), (4000, 3.0, 1.0),
                                                   (8000, 2.0, 1.0)], comp=(-18, 3.0, 0.003, 0.1)) * D.db(10.0),
        "wood":   E.chain(S.T["wood"], hp=250, comp=(-20, 2.5, 0.001, 0.06)) * D.db(0),
        "bronze": E.chain(S.T["bronze"], hp=150, eq=[(3000, -2.0, 1.0)]) * D.db(-5),
        "tom":    E.chain(S.T["tom"], hp=70, eq=[(140, 1.5, 1.0), (2500, 1.5, 1.0)], comp=(-20, 3.0, 0.002, 0.08)) * D.db(0),
        "rattle": E.chain(S.T["rattle"], hp=3500, width=1.4) * D.db(8),
        "clack":  E.chain(S.T["clack"], hp=400, eq=[(2000, 1.5, 1.0), (6000, 2.0, 1.0)]) * D.db(2),
        "fx":     E.chain(S.T["fx"], hp=60, eq=[(250, -2.0, 1.0)], width=1.3) * D.db(-4),
    }
    # transient shaping: clacks, snaps and rattles have needle peaks far above their loudness -> tame the tips only
    def tip(x, thr):
        a_ = np.abs(x); o = a_ > thr; y_ = x.copy()
        y_[o] = np.sign(x[o]) * (thr + 0.3 * thr * np.tanh((a_[o] - thr) / (0.3 * thr)))
        return y_
    ch["clack"] = tip(ch["clack"], 0.32)
    ch["rattle"] = tip(ch["rattle"], 0.22)
    ch["wood"] = tip(ch["wood"], 0.2)
    temple = D.make_ir(2.2, predelay=0.03, damp_hi=5500, damp_lo=180, size=1.6, seed=77)
    room = D.make_ir(0.5, predelay=0.005, damp_hi=8000, size=0.4, seed=78)
    send_t = ch["lead"] * 0.16 + ch["bronze"] * 0.5 + ch["wood"] * 0.3 + ch["clack"] * 0.15 + ch["fx"] * 0.2
    send_r = ch["tom"] * 0.3 + ch["clack"] * 0.3 + ch["rattle"] * 0.2
    wet = E.pump(D.convolve_st(D.hp(send_t, 220), temple) * 0.4, k, -5) + D.convolve_st(D.hp(send_r, 200), room) * 0.5
    dl = D.hp(ch["lead"] * 0.12, 500)
    dly = D.delay(dl, 3 * S16, fb=0.3, mix=1.0, lpf=4500, hpf=600, n_rep=4) - dl
    # drum bus: shave only the transient tips (kick + clack + tom coincidences) so the master limiter relaxes
    drums = ch["kick"] + ch["tom"] + ch["clack"] + ch["sub"]
    pk = np.percentile(np.abs(drums), 99.7)
    t_ = pk * 1.15
    a_ = np.abs(drums)
    over = a_ > t_
    drums_c = drums.copy()
    drums_c[over] = np.sign(drums[over]) * (t_ + 0.35 * t_ * np.tanh((a_[over] - t_) / (0.35 * t_)))
    rest = sum(v for n_, v in ch.items() if n_ not in ("kick", "tom", "clack", "sub"))
    full = drums_c + rest + wet + E.pump(dly * 0.6, k, -4)
    g = np.zeros(len(full))
    for sct in G.sections:
        g[int(sct["bar"] * BAR * SR):] = SECTION_GAIN.get(sct["name"], 0.0)
    full = full * D.db(uniform_filter1d(g, int(0.15 * SR)))[:, None]
    y, gr = E.master(full, -9.8, -1.2)
    n = int(END * SR)
    y = y[:n]
    kf = int(0.5 * SR)
    y[-kf:] *= (np.cos(np.linspace(0, np.pi / 2, kf)) ** 2)[:, None]
    return y, gr, ch


# ================================================================== beat map
def beatmap(G, lu, tp, dur):
    nb = int(dur / BEAT) + 1
    heavy = set(round(t, 3) for t in G.ev.get("kick_heavy", []))
    beats = []
    for i in range(nb):
        t = i * BEAT
        bar, beat = i // 4 + 1, i % 4 + 1
        sec = [s["name"] for s in G.sections if s["bar"] * BAR <= t + 1e-6][-1] if G.sections else ""
        beats.append(dict(index=i, time=round(t, 4), bar=bar, beat=beat, downbeat=beat == 1,
                          weight="heavy" if beat in (1, 3) else "light", section=sec))
    secs = []
    for i, s in enumerate(G.sections):
        e = G.sections[i + 1]["bar"] * BAR if i + 1 < len(G.sections) else dur
        secs.append(dict(name=s["name"], start=round(s["bar"] * BAR, 4), end=round(e, 4), start_bar=s["bar"] + 1,
                         description=s["desc"]))
    sixteenths = [dict(index=i, time=round(T(i // 16, i % 16), 4), bar=i // 16 + 1, step=i % 16)
                  for i in range(int(FINAL_T / S16) + 1)]
    return dict(
        title="FORGOTTEN GODS", file=OUT, bpm=BPM, time_signature="4/4", swing_16ths=SW,
        swing_note="odd 16th steps are delayed: step time = bar*BAR + (step + (SW-0.5)*2 if step odd) * S16",
        key="A (jaw harp f0 = 110 Hz; melody in its harmonic series)", sample_rate=SR, channels=2, bit_depth=24,
        duration_seconds=round(dur, 4), beat_seconds=round(BEAT, 6), bar_seconds=round(BAR, 6),
        sixteenth_seconds=round(S16, 6), final_hit=round(FINAL_T, 4),
        loudness=dict(integrated_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2)),
        sections=secs,
        cues=sorted(G.cues, key=lambda c: c["time"]),
        accents=sorted(G.accents, key=lambda a: a["time"]),
        freezes=[dict(start=round(a, 4), end=round(b, 4)) for a, b, k in G.freezes],
        events={k: sorted(set(v)) for k, v in sorted(G.ev.items())},
        notes=sorted(G.notes, key=lambda d: d["time"]),
        beats=beats, downbeats=[round(i * BAR, 4) for i in range(NB + 1)], sixteenths=sixteenths,
        legend=dict(
            kick_heavy="beats 1 and 3 (big head nods / stomps)", kick_light="beats 2 and 4 (small bobs)",
            clack="wooden sticks on the 'and' of 2 and 4 (shoulder pops)", snap="finger snap on beat 4 (eye/eyebrow snaps)",
            jaw="every jaw-harp note (mouth / face animation)", bass_answer="the bass answering the jaw (body bounces)",
            god_hit="bronze gong-chime + sub: gods and statues appear", freeze="band stops: freeze-frames, double-takes",
            stop_hit="unison ritual hits: synchronized poses", boing="signature bo-OING: jumps, camera bumps",
            triplet_fill="triplet tom fills: camera moves / scene transitions", bull_roarer="whirling roar: transitions",
            forge_clink="Mithras hammer clinks", light="Manichaean LIGHT moments", dark="Manichaean DARK moments",
            block="temple-block answers: comic / uncanny moves"),
    )


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else ".."
    os.makedirs(out, exist_ok=True)
    D.reseed(126)
    G = arrange()
    y, gr, ch = mix(G)
    lu, tp = D.lufs(y), D.true_peak_db(y)
    print(f"LUFS {lu:.2f}  TP {tp:.2f}  GR {gr:.2f}  len {len(y) / SR:.2f}s")
    if E.LAST_GAIN is not None:
        gdb = D.todb(E.LAST_GAIN)
        worst = np.argsort(gdb)[:1]
        hot = np.unique((np.where(gdb < -3.0)[0] / SR).round(1))
        print("limiter > 3 dB at", hot.tolist()[:20], " worst at", round(worst[0] / SR, 3))
    r = np.random.default_rng(1)
    sf.write(os.path.join(out, OUT), y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, SR, subtype="PCM_24")
    json.dump(beatmap(G, lu, tp, len(y) / SR), open(os.path.join(out, "FORGOTTEN_GODS_BEATMAP.json"), "w"), indent=1)
    if "--stems" in sys.argv:
        os.makedirs(os.path.join(out, "stems"), exist_ok=True)
        for k_, v in ch.items():
            sf.write(os.path.join(out, "stems", k_ + ".wav"), v[:len(y)], SR, subtype="PCM_24")
