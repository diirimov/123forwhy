"""Score helpers shared by the three versions: a Song collects note/hit events per track on a musical grid
and records the sync metadata (sections, accents, plague-reveal slots, hook notes) for the beat map."""
import re
from collections import defaultdict
from dsp import Grid

# darbuka stroke letters used in drum strings
#   D doum  T tek  K ka  S slap  F flam  R 32nd roll (tek-ka) over the step  . rest
DARB = {"D": "doum", "T": "tek", "K": "ka", "S": "slap", "F": "flam"}


class Song:
    def __init__(self, title, slug, bpm, swing, bars, total, key, mode):
        self.title = title
        self.slug = slug
        self.G = Grid(bpm, swing, bars)
        self.bars = bars
        self.total = total
        self.key = key
        self.mode = mode
        self.ev = defaultdict(list)
        self.sections = []      # (bar, name, description)
        self.accents = []       # dict(t, bar, step, strength 1..3, label)
        self.plague = []        # dict(t, bar, label): the 10 reveal slots
        self.hook_notes = []    # dict(t, m, dur)
        self.mix = {}
        self.params = {}

    # ------------------------------------------------------------------ time
    def t(self, bar, step=0.0):
        return self.G.t(bar, step)

    def span(self, bar, step, length):
        a = self.G.t(bar, step)
        b = self.G.t(bar, step + length)
        return a, b - a

    # ------------------------------------------------------------------ events
    def note(self, track, bar, step, length, m, v=0.8, gate=0.92, hook=False, **kw):
        a, d = self.span(bar, step, length)
        e = dict(t=a, dur=d * gate, m=m, v=v, bar=bar, step=step, **kw)
        self.ev[track].append(e)
        if hook:
            self.hook_notes.append(dict(t=round(a, 4), m=m, dur=round(d, 4), track=track))
        return e

    def phrase(self, track, bar, notes, tr=0, v=0.8, gate=0.92, hook=False, vel_acc=None, **kw):
        """notes: list of (step, length, midi[, dict of extra keys]). Steps may exceed 16 (spill to next bar)."""
        out = []
        for q in notes:
            s, l, m = q[0], q[1], q[2]
            extra = dict(kw)
            if len(q) > 3 and q[3]:
                extra.update(q[3])
            vv = extra.pop("v", v)
            if vel_acc and (s % 4 == 0):
                vv = min(1.0, vv * vel_acc)
            g = extra.pop("gate", gate)
            b = bar + int(s // 16)
            out.append(self.note(track, b, s % 16, l, m + tr, vv, g, hook, **extra))
        return out

    def hit(self, track, bar, step, v=1.0, **kw):
        e = dict(t=self.G.t(bar, step), v=v, bar=bar, step=step, **kw)
        self.ev[track].append(e)
        return e

    def pattern(self, track, bar, pat, vmap=None, v=1.0, **kw):
        """pat: 16 chars, '.' rest; any other char = hit; vmap maps char -> velocity (default x=1, o=0.6, g=0.35)."""
        vm = {"x": 1.0, "X": 1.15, "o": 0.6, "g": 0.35, "-": 0.45}
        if vmap:
            vm.update(vmap)
        for i, c in enumerate(pat.replace(" ", "")):
            if c == ".":
                continue
            self.hit(track, bar, i, v * vm.get(c, 1.0), ch=c, **kw)

    def darb(self, bar, pat, v=1.0, track="darb", accent=None):
        """darbuka string: 16 chars of D T K S F R . ; lowercase = ghost (soft)."""
        p = pat.replace(" ", "")
        for i, c in enumerate(p):
            if c == ".":
                continue
            ghost = c.islower()
            C = c.upper()
            vv = v * (0.42 if ghost else 1.0)
            if accent and i in accent:
                vv *= 1.15
            if C == "R":
                for j in range(2):
                    self.hit(track, bar, i + 0.5 * j, vv * (0.55 + 0.2 * j), stroke="tek" if j == 0 else "ka")
                continue
            self.hit(track, bar, i, vv, stroke=DARB[C])

    def roll(self, track, bar, step0, steps, v0=0.3, v1=1.0, rate=2, strokes=("tek", "ka")):
        """darbuka roll: 'rate' strokes per 16th, crescendo v0 -> v1."""
        n = int(steps * rate)
        for k in range(n):
            u = k / max(n - 1, 1)
            self.hit(track, bar, step0 + k / rate, v0 + (v1 - v0) * u, stroke=strokes[k % len(strokes)])

    # ------------------------------------------------------------------ metadata
    def section(self, bar, name, desc):
        self.sections.append((bar, name, desc))

    def accent(self, bar, step, strength, label):
        label = re.sub(r"\s*\(\d+\.\d+ s\)", "", label)     # times come from the grid, never from the label
        self.accents.append(dict(t=round(self.G.t(bar, step), 4), bar=bar + 1, beat=int(step // 4) + 1,
                                 step=step, strength=strength, label=label))

    def plague_slot(self, bar, step, label):
        self.plague.append(dict(t=round(self.G.t(bar, step), 4), bar=bar + 1, label=label))
