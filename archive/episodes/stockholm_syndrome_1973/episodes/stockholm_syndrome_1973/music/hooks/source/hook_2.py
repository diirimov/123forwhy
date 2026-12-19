"""HOOK 02 - HOSTAGE.  134 BPM, C# minor (Phrygian D, harmonic-minor B#), swing 0.51.

Identity: dark, bouncy, hypnotic. The police siren is not a sound effect here: its two-tone interval (a rising
fourth, G#4 -> C#5) IS the hook. A soft rounded "siren voice" switches hi-lo on the beat under the intro; the
bell-pluck melody sings the same fourth, syncopated: "C#5 . . G#4 C#5 . E5 . D#5 . C#5 B4 G#4 . . B4".
In bar 6 the whole cell slides up a semitone onto D (the Phrygian bII): the room tilts.
  * Bass: a rolling 16th bass on every 16th that is not a kick ('K b b b'), octave pop and minor-third turn,
    and a two-16th gap at the end of each bar where the HEARTBEAT ("lub-dub") plays instead: the heart literally
    fills the bass's silence and pulls into the next kick.
  * Deep punchy kick, tight clap+snare on 2/4, open hat on the &, swung-straight closed hats, rim syncopation.
  * 0.000 s: kick + rolling bass + a siren "yelp" (a quick G#4 -> C#5 rise) - the attention grab.

bars (1-based)  1-2  narration bed: kick + rolling bass + heartbeat + hats from sample 0; the siren voice
                     switches hi-lo softly (low-passed, behind the voice); the hook only as a quiet low pluck
                     bar 2 beat 4: STOP - heartbeat alone, the siren glides down (a car passing)
                3    TITLE HIT: sub + crash + the hook on the bell pluck
                3-6  hook x2 (second time the high G#5 answer); bar 6 the cell moves to D (bII), then G#7
                7-8  payoff: dark saw double an octave below, the siren voice doubles the hook's fourths, tambourine
                9    FINAL HIT on C#m: kick + sub + the siren 'yelp' + bell, ring-out
"""
import instruments as I
import ss_inst as X
from parts import melody, doubled, bassline, hits, kick4, Human
from song import Song

CS2, A1, B1, D2, GS1 = 37, 33, 35, 38, 32

# chord -> (bass root, pad voicing)
CH = {"C#m": (CS2, [61, 64, 68]), "A": (A1, [61, 64, 69]), "B": (B1, [63, 66, 71]),
      "D": (D2, [62, 66, 69]), "G#7": (GS1, [60, 63, 66, 68])}

H1 = [(0, 2, 73), (3, 1, 68, 0.8), (4, 2, 73), (6, 2, 76), (8, 2, 75), (10, 1, 73, 0.85), (11, 1, 71, 0.85),
      (12, 3, 68), (15, 1, 71, 0.8)]
H1_HI = [(0, 2, 73), (3, 1, 68, 0.8), (4, 2, 73), (6, 2, 76), (8, 4, 80), (12, 1, 78, 0.9), (13, 1, 76, 0.85),
         (14, 2, 73)]
H_BII = [(0, 2, 74), (3, 1, 69, 0.8), (4, 2, 74), (6, 2, 78), (8, 2, 75), (10, 1, 72, 0.85), (11, 1, 75, 0.85),
         (12, 4, 80)]
H_END = [(0, 2, 73), (3, 1, 68, 0.8), (4, 2, 73), (6, 2, 76), (8, 1, 80, 0.95), (9, 1, 78, 0.85),
         (10, 1, 76, 0.85), (11, 1, 75, 0.85), (12, 2, 72), (14, 2, 75)]
TEASE = [(0, 2, 73), (3, 1, 68, 0.8), (4, 2, 73), (6, 2, 76)]


def roll(turn, third=3):
    """rolling bass: every 16th except the kicks; 13-14 left free for the heartbeat; turn on the last 16th
    (a chromatic approach to the next root: B# into C#m). third: 3 on minor chords, 4 on major / dominant."""
    r = [(1, 1, 0, 0.62), (2, 1, 0, 0.95), (3, 1, 0, 0.7),
         (5, 1, 0, 0.62), (6, 1, 12, 0.92), (7, 1, 0, 0.7),
         (9, 1, 0, 0.62), (10, 1, 0, 0.95), (11, 1, third, 0.75)]
    return r + [(15, 1, turn, 0.8)]


def build():
    s = Song("STOCKHOLM_02_HOSTAGE", "HOSTAGE", 134, swing=0.51, key="C# minor (Phrygian D, harmonic-minor B#)")
    KW = dict(tune=52.0, start=230, p_tau=0.02, hold=0.04, decay=0.115, drive=2.2, click=0.26, knock=0.2,
              knock_hz=1700)
    plan = ["C#m", "A|B", "C#m", "A", "C#m", "D|G#7", "C#m", "A|G#7"]
    for b, c in enumerate(plan):
        for k, nm in enumerate(c.split("|")):
            s.chord(b, 8 * k, nm)
    s.chord(8, 0, "C#m")
    s.section(0, "narration_bed", "kick + rolling bass + heartbeat from sample 0, siren voice hi-lo behind the voice")
    s.section(2, "title_hit", "sub + crash, the siren-fourth hook on the bell pluck")
    s.section(5, "phrygian_tilt", "the hook cell slides up to D (bII), G#7")
    s.section(6, "payoff", "dark saw octave double, siren voice doubles the fourths, tambourine")
    s.section(8, "final_hit", "C#m: kick + sub + siren yelp + bell")

    # ------------------------------------------------------------ drums
    for b in range(8):
        stop = 12 if b in (1, 5) else 16
        kick4(s, b, [x for x in (0, 4, 8, 12) if x < stop], **KW)
        cl = [x for x in (4, 12) if x < stop]
        hits(s, "clap", I.clap, b, [(x, 0.95 if b >= 2 else 0.8) for x in cl], seed=11, tail=0.09, tone=1350)
        hits(s, "snare", I.snare_layer, b, cl, vel=0.6, seed=12)
        hits(s, "ohat", I.ohat, b, [(x, 0.85) for x in (2, 6, 10, 14) if x < stop], seed=13, length=0.16)
        hits(s, "hat", I.hat, b, [(x, 0.55 if x % 2 else 0.3) for x in range(stop) if x % 4 != 2], seed=14,
             length=0.05)
        rims = [(3, 0.7), (6, 0.45), (11, 0.6)]
        hits(s, "rim", I.rim, b, [r for r in rims if r[0] < stop], seed=16, pan=0.2)
        if b >= 2:
            hits(s, "shaker", I.shaker, b, [(x, 0.7 if x % 2 else 0.35) for x in range(stop)], seed=15)
        if b >= 6:
            hits(s, "tamb", I.tamb, b, [(x, 0.75) for x in (2, 6, 10, 14)], seed=17)
        # heartbeat: lub on the 'e' of 4 (step 13), dub on the & (step 14) -> the kick
        if b not in (1, 5):
            s.add("heart", X.heartbeat(0.85, f=50.0, dec=0.07), s.t(b, 13))
            s.add("heart", X.heartbeat(1.0, f=58.0, dec=0.06, knock=0.45), s.t(b, 14))
            s.note("heart", s.t(b, 13), 0, 0.1, 0.85)
            s.note("heart", s.t(b, 14), 0, 0.1, 1.0)
    # the stop (bar 2 beat 4): heartbeat alone, a little faster (16ths -> on the beat)
    for x, v, f in ((12, 0.9, 50.0), (13, 1.0, 58.0), (14, 0.9, 50.0), (15, 1.0, 58.0)):
        s.add("heart", X.heartbeat(v, f=f, dec=0.07), s.t(1, x))
    s.cue(s.t(1, 12), "stop", "band stops: heartbeat alone, the siren passes", 3)
    # bar 6 beat 4: clap roll into the payoff + heartbeat doubling
    for x in range(12, 16):
        s.add("clap", I.clap(0.45 + 0.17 * (x - 12), idx=x), s.t(5, x))
        s.add("snare", I.snare_layer(0.3 + 0.12 * (x - 12), idx=x), s.t(5, x) - 0.006)
    s.add("heart", X.heartbeat(1.0, f=50.0), s.t(5, 12))
    s.add("heart", X.heartbeat(1.0, f=58.0, knock=0.45), s.t(5, 13))
    s.cue(s.t(5, 12), "fill", "clap roll + heartbeat, kick drops", 2)

    # ------------------------------------------------------------ rolling bass
    for b, c in enumerate(plan):
        halves = c.split("|")
        if len(halves) == 1:
            halves = [c, c]
        nxt = plan[b + 1].split("|")[0] if b + 1 < len(plan) else "C#m"
        r_next = CH[nxt][0]
        for h, nm in enumerate(halves):
            root = CH[nm][0]
            rf = roll(turn=(r_next - root) - 1 if r_next > root else (r_next - root) + 1,
                      third=3 if nm == "C#m" else 4)
            if h == 0:
                riff = [x for x in rf if x[0] < 8]
            else:
                riff = [x for x in rf if x[0] >= 8]
            if b in (1, 5):
                riff = [x for x in riff if x[0] < 12]
            bassline(s, "bass", I.bass_roll, b, riff, root, cut=0.85, sub_split=99)

    # ------------------------------------------------------------ siren voice
    # bars 1-2: soft hi-lo switching on the beat (G#4 low / C#5 high), behind the narration
    seg = []
    for b in range(2):
        for beat in range(4 if b == 0 else 3):
            seg.append((s.t(b, beat * 4) - s.t(0, 0), s.beat * 0.45, 73 if beat % 2 == 0 else 68))
    s.add("siren", X.siren_voice(seg, 0.8, bright=0.75), s.t(0, 0))
    # yelp at sample 0: a quick rise into C#5 (the attention grab)
    s.add("siren", X.siren_voice([(0.0, 0.06, 66), (0.06, 0.3, 73)], 1.0, glide=0.05), 0.0)
    s.cue(0.0, "SIREN", "siren yelp G#4->C#5 with the first kick (attention grab)", 3)
    # the stop: the siren passes - a slow downward glide (doppler)
    s.add("siren", X.siren_voice([(0.0, 0.05, 75), (0.05, s.beat * 0.95, 68)], 0.85, glide=s.beat * 0.9),
          s.t(1, 12))
    # payoff: the siren voice doubles the hook's fourths (soft, an octave below the bell)
    for b, ph in ((6, H1), (7, H_END)):
        notes = [(s.t(b, st) - s.t(b, 0), s.dur(b, st, ln) * 0.9, m - 12) for st, ln, m, *v in ph
                 if st in (0, 3, 4)]
        s.add("siren", X.siren_voice(notes, 0.65, glide=0.03, bright=0.9), s.t(b, 0))

    # ------------------------------------------------------------ hook: bell pluck (+ dark saw double)
    hum = Human(202)
    for b in (0, 1):
        doubled(s, "pluck_low", X.bell_pluck, b, TEASE, vel=0.6, transpose=-12, bright=0.5)
    for b, ph in ((2, H1), (3, H1_HI), (4, H1), (5, H_BII), (6, H1), (7, H_END)):
        doubled(s, "pluck", X.bell_pluck, b, ph, vel=1.0, layer="lead", hum=hum)
    for b, ph in ((6, H1), (7, H_END)):
        melody(s, "dark", I.lead_sinister, b, ph, vel=0.9, legato=0.85, transpose=-12, bright=0.8)
    s.add("pluck", X.bell_pluck(73, 0.6, 1.0), s.t(8, 0))
    s.add("pluck", X.bell_pluck(85, 0.6, 0.6), s.t(8, 0))
    s.note("lead", s.t(8, 0), 73, 0.6, 1.0)

    # ------------------------------------------------------------ pad (dark, sidechained, from the title on)
    for b in range(2, 8):
        segs = [(0, 16, plan[b])] if "|" not in plan[b] else [(0, 8, plan[b].split("|")[0]),
                                                                (8, 8, plan[b].split("|")[1])]
        for st, ln, nm in segs:
            s.add("pad", I.pad(CH[nm][1], s.dur(b, st, ln), 0.5, cutoff=950, attack=0.05, release=0.3),
                  s.t(b, st))

    # ------------------------------------------------------------ impacts
    for bar in (2, 8):
        t = s.t(bar, 0)
        s.add("impact", I.sub_boom(0.9, f0=88, f1=40), t)
        s.add("crash", I.crash(0.8, idx=bar + 3), t)
    s.add("fx", I.reverse_cymbal(0.4, 0.7), s.t(2, 0) - 0.4)
    t8 = s.t(8, 0)
    s.add("kick", I.kick(1.0, **KW), t8); s.kicks.append(t8)
    s.add("bass", I.bass_roll(CS2, 0.5, 1.0, sub_split=99), t8)
    s.add("siren", X.siren_voice([(0.0, 0.06, 68), (0.06, 0.45, 73)], 0.8, glide=0.05), t8)
    s.cue(s.t(2, 0), "TITLE", "title accent: sub + crash + the hook", 3)
    s.cue(t8, "FINAL", "final hit on C#m + siren yelp", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-1.0),
    "bass": dict(g=1.5, sc=4.5, rel=0.07, eq=((180, 0.9, -0.5), (800, 1.0, -2.0))),
    "heart": dict(g=-3.0, room=-18),
    "clap": dict(g=-2.0, plate=-13, room=-13),
    "snare": dict(g=-9.0, room=-14),
    "hat": dict(g=-12.0),
    "ohat": dict(g=-12.0, sc=3.0, rel=0.1),
    "rim": dict(g=-8.0, room=-12),
    "shaker": dict(g=-17.0),
    "tamb": dict(g=-17.0),
    "siren": dict(g=-11.0, sc=3.0, rel=0.15, dly=-14, hall=-11, hp=250, chorus=0.3),
    "pluck_low": dict(g=-12.0, sc=3.0, dly=-14, hall=-16, lp=2500),
    "pluck": dict(g=-7.0, sc=2.5, rel=0.12, dly=-12, plate=-15, hall=-19, hp=250, eq=((550, 1.0, -2.5), (2400, 1.0, 2.0))),
    "dark": dict(g=-9.0, sc=3.0, dly=-16, hall=-18, hp=150),
    "pad": dict(g=-13.0, sc=8.0, rel=0.2, hall=-12, chorus=0.5, hp=220),
    "impact": dict(g=-6.0),
    "crash": dict(g=-13.0, hall=-18),
    "fx": dict(g=-16.0),
}
DELAY = 0.75 * 60 / 134
FADE_OUT = 0.3
