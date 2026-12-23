"""03 UNCONTROLLABLE - 138 BPM, F sharp Phrygian minor, straight 16ths, the fastest and hardest.

Lead and bass fight over one body. The lead twitches a six-note cell in the first half of the bar (F# F# C# F# G F#),
the bass answers in the second half with a run that falls chromatically back to the root.
Bars 1-4: they take half a bar each. Bars 5-8: only a beat each, and the whole cell climbs F# G G# A, bar by bar and
then half-bar by half-bar, over a rolling bass that never stops. The laughter tightens from two syllables to
an unbroken run, and it is the last thing before the final hit at 13.913 s.
"""
import instruments as I
import ss_inst as X
import gs_inst as G
import gs_laughs as L
from parts import melody, doubled, hits, kick4, bassline, Human
from cp_song import Song

BPM = 138
C1 = [(0, 1, 78), (1, 1, 78, .75), (3, 1, 73, .85), (4, 1, 78, .9), (6, 1, 79, 1), (7, 1, 78, .85)]
C2 = [(0, 1, 78), (1, 1, 78, .75), (3, 1, 73, .85), (4, 1, 78, .9), (6, 1, 81, 1), (7, 1, 79, .85)]
C3 = [(0, 1, 78), (1, 1, 78, .75), (3, 1, 74, .85), (4, 1, 78, .9), (6, 1, 81, 1), (7, 1, 78, .85)]
C4 = [(0, 1, 79), (1, 1, 79, .75), (3, 1, 74, .85), (4, 1, 79, .9), (6, 1, 83, 1), (7, 1, 79, .85),
      (8, 1, 80, .95), (10, 1, 77, .85), (11, 1, 80, .9), (13, 1, 83, .95), (14, 1, 86, 1), (15, 1, 85, .95)]
# bass: rolling figure under the lead, then the reply (step, len, midi, vel, talk)
R = {"F#": 30, "D": 38, "G": 31, "C#": 37, "G#": 32, "A": 33}
REPLY = [[(9, 1, 42, .9), (10, 1, 42, 1), (11, 1, 45, .9), (13, 1, 49, 1), (14, 1, 48, .95), (15, 1, 47, .9)],
         [(9, 1, 42, .9), (10, 1, 42, 1), (11, 1, 45, .9), (13, 1, 45, 1), (14, 1, 43, .95), (15, 1, 40, .9)],
         [(9, 1, 38, .9), (10, 1, 38, 1), (11, 1, 42, .9), (13, 1, 45, 1), (14, 1, 44, .95), (15, 1, 43, .9)]]
CLIMB = [("F#", 78), ("F#", 78), ("G", 79), ("G", 79), ("G#", 80), ("A", 81), ("C#", 85), None]


def build():
    s = Song("03_UNCONTROLLABLE", "UNCONTROLLABLE", BPM, key="F sharp minor (Phrygian G)")
    KW = dict(tune=46.25, start=240, p_tau=.024, hold=.05, decay=.115, drive=2.4, click=.3, knock=.24, knock_hz=1900)
    h = Human(33)

    def roll(b, x0, x1, root, v=.8):
        for x in range(x0, x1):
            if x % 4:
                m = R[root] + (12 if x % 4 == 3 else 0)
                s.add("bass", G.bass_lurch(m, s.s16 * .82, v * (1 if x % 4 == 2 else .82 if x % 4 == 3 else .58)), s.t(b, x)); s.note("bass", s.t(b, x), m, s.s16 * .82, v)

    def reply(b, notes):
        prev = None
        for x, ln, m, v in notes:
            s.add("bass", G.bass_lurch(m, s.s16 * ln * .88, v, glide=prev, talk=1.0), s.t(b, x)); s.note("bass", s.t(b, x), m, s.s16 * .88, v)
            prev = m if x % 4 != 3 else None

    for b in range(8):
        up, last = b >= 4, b == 7
        kick4(s, b, **KW)
        hits(s, "clap", I.clap, b, [4, 12], seed=1, tail=.12, tone=1150)
        hits(s, "snare", I.snare_layer, b, [4, 12], vel=.8, seed=2)
        end = 8 if last else 16
        hits(s, "ohat", I.ohat, b, [(x, .9) for x in (2, 6, 10, 14)], seed=3, length=.17)
        hits(s, "hat", I.hat, b, [(x, (.4, .55, .3, .75)[x % 4]) for x in range(end)], seed=4, length=.045)
        # organic engine: darbuka + congas, 3-3-2-3-3-2 against the kick
        for x, v, k in [(0, .8, "darb_d"), (3, .8, "darb_t"), (5, .5, "darb_t"), (6, .85, "darb_d"), (7, .55, "darb_t"), (9, .6, "darb_t"),
                        (11, .9, "darb_t"), (12, .6, "darb_d"), (14, .85, "darb_d"), (15, .65, "darb_t")]:
            if x < end:
                s.add("darb", G.perc(v * h.v(), b * 3 + x, k, decay=.1, hp=110), s.t(b, x) + h.ms(1.5), pan=-.35 if k == "darb_t" else -.1)
        for x, v, k in [(2, .7, "quinto"), (3, .5, "quinto_mute"), (7, .8, "conga"), (10, .75, "quinto"), (13, .8, "conga"), (14, .5, "quinto_mute")]:
            if x < end:
                s.add("conga", G.perc(v * h.v(), b + x, k, decay=.1, hp=110), s.t(b, x) + h.ms(1.5), pan=.4)
        if up:
            hits(s, "tamb", I.tamb, b, [(x, .85 if x % 4 == 2 else .4) for x in range(end)], seed=7)
            hits(s, "ride", X.cowbell, b, [(x, .7) for x in ((3, 6, 11, 14) if not last else (3, 6))], seed=8, pitch=2)
        if b % 2:                                      # quick 32nd fills, alternating skins
            for i, x in enumerate((14, 14.5, 15, 15.5) if not last else (8, 9, 10, 11, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5)):
                s.add("fill", G.perc(.45 + (.12 if not last else .045) * i, i + b, ("bongo_h", "bongo_l")[i % 2], decay=.08, hp=130), s.t(b, x), pan=.5 - i * .09)
    # ---- bars 1-4: half a bar each
    for b, (cell, root) in enumerate(((C1, "F#"), (C2, "F#"), (C3, "D"), (C4, "G"))):
        s.chord(b, 0, ("F#m", "F#m", "D", "G")[b])
        if root == "D":
            for x, v in ((1, .65), (2, .85), (3, .65), (5, .65), (6, .85), (7, .65)):
                s.add("bass", G.bass_lurch(38, s.s16 * .82, v), s.t(b, x)); s.note("bass", s.t(b, x), 38, s.s16, v)
        else:
            roll(b, 0, 8, root)
        if b < 3:
            reply(b, REPLY[b])
        else:
            s.chord(3, 8, "C#7"); roll(b, 8, 16, "C#", .85)
        melody(s, "lead", G.lead_twitch, b, cell, legato=.72, hum=Human(b), glide=False, layer="lead")
    # ---- bars 5-8: a beat each, climbing
    for hb, c in enumerate(CLIMB):
        if c is None:
            continue
        b, o = 4 + hb // 2, 8 * (hb % 2)
        root, m = c
        s.chord(b, o, root)
        third = {"F#": 3, "G": 4, "G#": 3, "A": 3, "C#": 4}[root]
        top = m + (third if hb % 2 else 1 if root != "C#" else 3)
        cell = [(o, 1, m), (o + 1, 1, m, .8), (o + 3, 1, top, 1), (o + 6, 1, m, .8)]
        melody(s, "lead", G.lead_twitch, b, cell, legato=.72, hum=Human(b), glide=False, layer="lead", bright=1 + .04 * hb)
        melody(s, "lead_hi", G.lead_twitch, b, cell[:3], legato=.6, transpose=12, hum=Human(b), glide=False, bright=.7)
        r = R[root]
        roll(b, o, o + 4, root, .9)
        lo = r if r >= 36 else r + 12
        reply(b, [(o + 5, 1, lo, .95), (o + 6, 1, lo + third, 1), (o + 7, 1, lo + 7 if root != "C#" else lo + 10, .95)])
    # offbeat stabs that land where nobody expects them
    for b, x, ms in ((0, 11, (66, 69, 73)), (1, 7, (66, 69, 73)), (1, 11, (67, 71, 74)), (2, 11, (66, 69, 74)), (3, 5, (67, 71, 74)), (3, 9, (65, 68, 71)),
                     (4, 7, (66, 69, 73)), (4, 13, (66, 69, 73)), (5, 5, (67, 71, 74)), (5, 11, (67, 71, 74)), (6, 5, (68, 71, 75)), (6, 13, (69, 72, 76)), (7, 5, (65, 68, 71))):
        s.add("stab", X.synth_brass(ms, .085, .9, bright=1.2), s.t(b, x)); s.cue(s.t(b, x), "ACCENT", "offbeat stab", 2)
    # ---- laughter: chops that tighten
    L.run(s, "laugh_a", ["u5", "u7"], 1, [12, 14], .9, [.9, 1], label="two", pan=-.1)
    L.run(s, "laugh_a", ["u25", "u26", "u28"], 2, [12, 13, 14], .9, [.85, .95, 1], semis=-.6, label="three", pan=.1)
    L.run(s, "laugh_a", ["u4", "u5", "u7"], 4, [12, 14, 15], .95, [.8, .9, 1], label="three", pan=-.1)
    L.run(s, "laugh_a", ["u26", "u28", "u30", "u31"], 5, [10, 12, 14, 15], .95, [.9, 1, .9, .85], semis=.4, label="four", pan=.1)
    L.run(s, "laugh_a", ["u5", "u7", "u8", "u11", "u12"], 6, [6, 8, 10, 12, 14], 1.0, [.85, 1, .95, .95, .9], semis=.6, label="every offbeat", pan=-.1)
    L.run(s, "laugh_a", ["u25", "u26", "u28", "u43", "u42", "u44"], 7, [8, 9.5, 11, 12, 13.5, 15], 1.1, [.85, .9, 1, .95, 1, .95], semis=.5, label="cannot stop")
    t8 = s.t(8, 0)
    s.add("rev", I.reverse_cymbal(s.t(4, 0) - s.t(3, 12), .6), s.t(3, 12)); s.add("rev", I.reverse_cymbal(t8 - s.t(7, 10), .7), s.t(7, 10))
    for i, x in enumerate(range(8, 16)):               # the lead keeps twitching through the last two beats
        m = (85, 86)[i % 2]
        s.add("lead", G.lead_twitch(m, s.s16 * .6, .55 + .05 * i, bright=.6 + .07 * i), s.t(7, x)); s.note("lead", s.t(7, x), m, .06, .7)
        if x % 4:
            s.add("bass", G.bass_lurch(37, s.s16 * .82, .8, talk=.1 * i), s.t(7, x)); s.note("bass", s.t(7, x), 37, .09, .8)
    s.chord(7, 8, "C#7b9")
    for t in (s.t(4, 0), t8):
        s.add("impact", I.sub_boom(.85, f0=92, f1=46), t); s.add("crash", I.crash(.8, idx=2), t)
    s.add("kick", I.kick(1.0, **KW), t8); s.kicks.append(t8); s.add("clap", I.clap(1.0, idx=7), t8)
    s.add("bass", G.bass_lurch(42, .3, 1, talk=.6), t8)
    s.add("stab", X.synth_brass((66, 69, 73, 78), .22, 1.0, bright=1.2), t8); s.add("lead", G.lead_twitch(90, .2, 1.0), t8)
    s.final_t = t8
    return s


MIX = {
    "kick": dict(g=-.6), "bass": dict(g=-2.7, sc=5.5, rel=.1, eq=((250, 1, -2.5), (1100, .9, 1.5)), ld=1),
    "clap": dict(g=-3, plate=-14, room=-15), "snare": dict(g=-6.5, room=-15),
    "ohat": dict(g=-10, sc=3, rel=.09), "hat": dict(g=-10.5), "tamb": dict(g=-16), "ride": dict(g=-16, room=-14),
    "darb": dict(g=-4.2, room=-13, ld=3), "conga": dict(g=-6, room=-13, ld=3), "fill": dict(g=-8, room=-12, ld=3),
    "lead": dict(g=1.5, sc=1.5, rel=.08, plate=-15, dly=-17, ld=5), "lead_hi": dict(g=-10, plate=-14, dly=-18, chorus=.6, ld=4),
    "stab": dict(g=-2.8, plate=-13, chorus=.35, ld=2),
    "laugh_a": dict(g=6.5, plate=-16, dly=-22),
    "impact": dict(g=-8), "crash": dict(g=-14.5, hall=-18), "rev": dict(g=-14, hall=-15),
}
DELAY = .75 * 60 / BPM
