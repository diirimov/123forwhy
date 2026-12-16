"""THE HAUNTED DANCE -- scores.

Three hook candidates (8 s sketches, 4 bars each) and the 18.0 s prototype built from the winner.
Melodies are written as tokens  NOTE:LEN[ flags]  with LEN in 16ths; flags:
  g=X   grace note X just before the beat     m   upper mordent (note-upper-note)
  v     vibrato / bellows swell on a held note  s   bellows shake (16th tremolo) on the held part
  d     diminuendo (bellows close) on a final note
  /X    violin slide from X                     >   accent
"""
import re
import numpy as np

NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def nm(s):
    m = re.match(r"([A-G])(#|b)?(-?\d)", s)
    p = NOTE[m.group(1)] + {"#": 1, "b": -1, None: 0}[m.group(2)]
    return 12 * (int(m.group(3)) + 1) + p


class Clock:
    def __init__(self, bpm, swing=0.5, offset=0.0):
        self.bpm, self.swing, self.off = bpm, swing, offset
        self.beat = 60.0 / bpm
        self.s16 = self.beat / 4
        self.bar = 4 * self.beat

    def t(self, bar, step=0.0):
        """time of 16th `step` (float) inside bar `bar` (0-based); off-16ths pushed late by swing"""
        g = bar * 16 + step
        pair = np.floor(g / 2)
        r = g - 2 * pair
        frac = r * self.swing if r <= 1 else self.swing + (r - 1) * (1 - self.swing)
        return self.off + (pair + frac) * 2 * self.s16


def parse(line):
    """'D5:3 g=Eb5|C#5:1|...' -> list of (midi|None, len16, flags dict)"""
    out = []
    for tok in line.split("|"):
        tok = tok.strip()
        if not tok:
            continue
        parts = tok.split()
        n, ln = parts[0].split(":")
        fl = {}
        for f in parts[1:]:
            if f.startswith("g="):
                fl["grace"] = nm(f[2:])
            elif f.startswith("m="):           # mordent with an explicit neighbour note
                fl["m"] = True
                fl["mord"] = nm(f[2:])
            elif f.startswith("/"):
                fl["slide"] = nm(f[1:])
            else:
                for ch in f:
                    fl[ch] = True
        out.append((None if n == "r" else nm(n), float(ln), fl))
    return out


def melody_events(C, bar0, line, vel=0.85, transpose=0, inst="bayan", legato=True, start_step=0.0):
    """Render a parsed melody into note events for bayan / violin / cimbalom."""
    ev = []
    pos = start_step
    prev = None
    for midi, ln, fl in parse(line):
        t0 = C.t(bar0, pos)
        t1 = C.t(bar0, pos + ln)
        pos += ln
        if midi is None:
            prev = None
            continue
        midi += transpose
        dur = t1 - t0
        v = vel * (1.12 if fl.get(">") else 1.0)
        if inst == "bayan":
            if "grace" in fl:
                ev.append(dict(t=t0 - 0.045, dur=0.045, midi=fl["grace"] + transpose, vel=v * 0.9,
                               art="tongue", att=0.006))
                art = "leg"
            else:
                art = "leg" if (legato and prev is not None) else "tongue"
            if fl.get("m"):
                d = 0.038
                ev.append(dict(t=t0, dur=d, midi=midi, vel=v, art=art))
                ev.append(dict(t=t0 + d, dur=d, midi=(fl["mord"] + transpose) if "mord" in fl else midi + (2 if midi % 12 not in (1, 6) else 1),
                               vel=v, art="leg"))
                ev.append(dict(t=t0 + 2 * d, dur=dur - 2 * d - 0.01, midi=midi, vel=v, art="leg",
                               vib=14 if fl.get("v") else 0, swell=0.15 if fl.get("v") else 0))
            else:
                e = dict(t=t0, dur=dur - 0.012, midi=midi, vel=v, art=art)
                if fl.get("v"):
                    e.update(vib=12, swell=0.2)
                if fl.get("d"):                 # diminuendo: the bellows close on the final note
                    e.update(swell=-0.9, vib=8)
                if fl.get("s"):
                    e.update(shake=1.0 / (2 * C.s16), shake_from=min(0.35 * dur, 0.3), shake_depth=0.5)
                ev.append(e)
        elif inst == "violin":
            e = dict(t=t0, dur=dur - 0.01, midi=midi, vel=v, art="accent" if fl.get(">") else
                     ("legato" if prev is not None else "detache"), vib=1.0 if fl.get("v") else 0.6)
            if "slide" in fl:
                e.update(glide=fl["slide"] + transpose, glide_t=0.11)
            elif "grace" in fl:
                ev.append(dict(t=t0 - 0.05, dur=0.05, midi=fl["grace"] + transpose, vel=v * 0.8,
                               art="detache", vib=0))
                e.update(glide=fl["grace"] + transpose, glide_t=0.03)
            ev.append(e)
        elif inst == "cimb":
            ev.append(dict(t=t0, midi=midi, vel=v * (0.95 if ln >= 2 else 0.8),
                           damp=min(dur + 0.25, 1.4)))
            if ln >= 4 and fl.get("v"):          # cimbalom tremolo on the held note
                k = 1
                while C.t(bar0, pos - ln + k * 0.5) < t1 - 0.04:
                    ev.append(dict(t=C.t(bar0, pos - ln + k * 0.5), midi=midi, vel=v * 0.42,
                                   damp=0.3))
                    k += 1
        prev = midi
    return ev


# ---------------------------------------------------------------------------------------------- candidates
CANDS = {
    1: dict(
        name="BAYAN LAMENT", bpm=126.0, swing=0.54, key="G Ukrainian Dorian (G A Bb C# D E F) + D Hijaz",
        lead="bayan", double="cimb",
        mel=["D5:3 g=Eb5|C#5:1|D5:2|Bb4:2|A4:4 v|r:2|G4:1|A4:1",
             "Bb4:3 m|A4:1|C#5:2|D5:6 vs|r:4",
             "Eb5:3 g=F5|D5:1|C5:2|Bb4:2|C5:4 v|r:2|Bb4:1|C5:1",
             "Eb5:3 m|D5:1|C5:2|Bb4:2|A4:6 vs|r:2"],
        answer={1: "C#5:1|D5:1|A4:2", 3: "F#4:1|G4:1"},  # cimbalom/violin answer in the rests (start 12 / 14)
        chords=[("G1", ["G3", "Bb3", "D4"], "D2"), ("G1", ["G3", "Bb3", "D4"], "D2"),
                ("Eb2", ["G3", "Bb3", "Eb4"], "Bb1"), ("D2", ["F#3", "A3", "D4"], "A1")],
        bass_steps=[(2, 0), (6, 0), (10, 1), (14, 0)],    # (16th, 0=root 1=answer)
        drums="lament"),
    2: dict(
        name="FREYGISH SPIRAL", bpm=122.0, swing=0.5, key="D Freygish / Hijaz (D Eb F# G A Bb C)",
        lead="violin", double="cimb",
        mel=["A4:3 >|A4:3|Bb4:2|A4:2|G4:2|F#4:4 v",
             "G4:3 >|F#4:3|Eb4:2|D4:6 v|r:2",
             "D5:3 > /A4|D5:3|Eb5:2|D5:2|C5:2|Bb4:4 v",
             "A4:3 >|G4:3|F#4:2|Eb4:2|F#4:2|D4:4 v"],
        answer={1: "A4:1|D5:1"},
        chords=[("D2", ["F#3", "A3", "D4"], "Eb2"), ("D2", ["F#3", "A3", "D4"], "Eb2"),
                ("C2", ["G3", "C4", "Eb4"], "G1"), ("D2", ["F#3", "A3", "D4"], "Eb2")],
        bass_steps=[(2, 0), (6, 0), (10, 1), (14, 0)],
        drums="spiral"),
    3: dict(
        name="DOINA HEARTBEAT", bpm=130.0, swing=0.55, key="A harmonic minor + raised 4th (D#)",
        lead="violin", double=None,
        mel=["E5:6 v /B4|D#5:1|E5:1|F5:2|E5:2|D5:2|C5:2",
             "B4:6 v|C5:2|A4:6 v|r:2",
             "D5:6 v /A4|E5:1|F5:1|E5:2|D5:2|C5:2|B4:2",
             "F5:3|E5:1|D5:2|C5:1|B4:1|G#4:6 v|r:2"],
        answer={},
        chords=[("A1", ["A3", "C4", "E4"], "E2"), ("A1", ["A3", "C4", "E4"], "E2"),
                ("D2", ["A3", "D4", "F4"], "A1"), ("E2", ["G#3", "B3", "E4"], "B1")],
        bass_steps=[(3, 0), (7, 0), (11, 1), (15, 0)],
        drums="doina"),
}


def drums(C, bar, style, E, level=1.0, rng=None, stop_after=None):
    """one bar of the groove into event dict E. stop_after: 16th index after which the bar is silent."""
    def add(k, step, vel, **kw):
        if stop_after is not None and step >= stop_after:
            return
        E.setdefault(k, []).append(dict(t=C.t(bar, step), vel=vel * (1 + 0.06 * rng.standard_normal()), **kw))
    for b in range(4):
        add("kick", 4 * b, 1.0)
    for s in (4, 12):
        add("clap", s, 0.9)
    if style == "lament":
        for s in range(16):
            v = {0: 0.35, 1: 0.25, 2: 0.7, 3: 0.55}[s % 4]
            add("shaker", s, v * 0.9)
        for s in (2, 6, 10, 14):
            add("tamb", s, 0.8)
        add("tamb", 15, 0.4)
        for s, k, v in ((3, "tek", 0.7), (5, "ka", 0.35), (7, "tek", 0.8), (9, "ka", 0.3),
                        (10, "doum", 0.45), (11, "tek", 0.7), (13, "ka", 0.35), (14, "tek", 0.55),
                        (15, "tek", 0.75)):
            add(k, s, v * level)
        if level > 1.0:
            add("frame", 15, 0.6)
            add("frame", 7, 0.45)
    elif style == "spiral":
        for s in range(16):
            add("shaker", s, 0.6 if s % 2 else 0.3)
        for s in (2, 6, 10, 14):
            add("tamb", s, 0.75)
        for s, k, v in ((0, "frame", 0.6), (3, "frame", 0.7), (6, "frame", 0.75), (8, "frame", 0.5),
                        (11, "frame", 0.7), (14, "frame", 0.75)):
            add(k, s, v)
        for s, k, v in ((3, "tek", 0.6), (6, "tek", 0.75), (11, "tek", 0.6), (14, "tek", 0.75),
                        (15, "ka", 0.4)):
            add(k, s, v)
    elif style == "doina":
        for s in range(16):
            add("shaker", s, 0.55 if s % 2 else 0.3)
        for s in (2, 6, 10, 14):
            add("tamb", s, 0.7)
        for s, k, v in ((2, "tek", 0.55), (6, "tek", 0.65), (9, "ka", 0.3), (10, "tek", 0.55),
                        (13, "doum", 0.4), (14, "tek", 0.7)):
            add(k, s, v)


def sketch(cid, seed=1):
    """4-bar hook sketch with full groove (the candidate's identity)."""
    c = CANDS[cid]
    C = Clock(c["bpm"], c["swing"])
    rng = np.random.default_rng(seed)
    E = {}
    for b in range(4):
        drums(C, b, c["drums"], E, rng=rng)
        root, pad, ans = c["chords"][b]
        for s, which in c["bass_steps"]:
            m = nm(root) if which == 0 else nm(ans)
            E.setdefault("bass", []).append(dict(t=C.t(b, s), dur=C.s16 * 1.6, midi=m, vel=0.95))
        for i, p in enumerate(pad):
            E.setdefault(f"pad{i}", []).append(dict(t=C.t(b, 0), dur=C.bar - 0.02, midi=nm(p),
                                                    vel=0.5, art="tongue", att=0.18, swell=0.25))
        if c["drums"] == "doina":    # accordion off-beat chord stabs ("pah")
            for s in (2, 6, 10, 14):
                for i, p in enumerate(pad):
                    E.setdefault(f"stab{i}", []).append(dict(t=C.t(b, s), dur=C.s16 * 1.3, midi=nm(p) + 12,
                                                             vel=0.6, art="tongue", att=0.008))
        E.setdefault("lead", []).extend(melody_events(C, b, c["mel"][b], inst=c["lead"]))
        if c["double"]:
            E.setdefault("dbl", []).extend(melody_events(C, b, c["mel"][b], inst=c["double"], vel=0.7))
        if b in c["answer"]:
            st = 12 if b != 3 else 14
            inst = "violin" if c["lead"] == "bayan" else "cimb"
            E.setdefault("ans" if inst == "violin" else "dbl", []).extend(
                melody_events(C, b, c["answer"][b], inst=inst, vel=0.75, start_step=st))
    dur = 4 * C.bar + 0.6
    return E, C, dur
