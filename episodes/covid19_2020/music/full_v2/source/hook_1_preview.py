"""HOOK 01 - LOCKDOWN GROOVE.  132 BPM, F minor (Phrygian Gb + harmonic-minor E natural), light swing 0.53.

Identity: a dotted "TWEN-ty TWEN-ty" lead riff (3+1 3+1 2 2 3+1) that ends on a pickup F which pushes into a
sinister Gb (the b2), then a Phrygian walk down Gb-F-Eb-Db-C; the soft monitor tone answers in the gaps.
Bass: a galloping 'e-AND-a' roll that lives between the kicks with an octave pop on the 'a' and a melodic
turn on beat 4. Monitor tone (C6, pitched, low-passed): offbeat blips under the narration, a one-beat
"flatline" before the title hit, then call-and-response with the riff.

bars (1-based)   1-2  narration bed: kick+gallop bass+hats from sample 0, riff teased (filtered, -7 dB),
                      monitor blips on the & of 2 and 4; bar 2 beat 4: band stops, monitor FLATLINE
                 3    TITLE HIT (impact + crash + sub boom) - full riff, pad, clap+snare
                 3-6  riff x2 (call / Phrygian answer, then the higher answer with the E-natural turn)
                 6    beat 4: clap roll + kick drop
                 7-8  payoff: riff with glass octave + ride, C7 arpeggio climbing into the
                 9    FINAL HIT on F (sample 14.545 s), ring-out to 15.000 s
"""
import instruments as I
from parts import melody, doubled, bassline, hits, kick4, Human
from song import Song

F2, Gb2, C2, Db2 = 41, 42, 36, 37

# lead riff (step, len, midi[, vel])
A1 = [(0, 2, 77), (3, 1, 77, 0.8), (4, 2, 80), (7, 1, 79, 0.85), (8, 1, 77), (10, 2, 72, 0.9), (12, 2, 75),
      (15, 1, 77, 0.85)]
A2 = [(0, 2, 78), (3, 1, 77, 0.85), (4, 1, 75), (6, 1, 73), (8, 3, 72)]
A3 = [(0, 2, 77), (3, 1, 77, 0.8), (4, 2, 80), (7, 1, 79, 0.85), (8, 1, 77), (10, 2, 84), (12, 1, 82),
      (14, 2, 80)]
A4 = [(0, 2, 80), (3, 1, 79, 0.85), (4, 1, 77), (6, 1, 73), (8, 2, 76), (11, 1, 77, 0.85), (12, 1, 79),
      (14, 2, 76)]
A8 = [(0, 2, 78), (3, 1, 77, 0.85), (4, 1, 75), (6, 1, 73), (8, 1, 72), (10, 1, 76), (12, 1, 79), (14, 2, 82)]

# gallop roll: (step, len, interval, vel); per-chord beat-4 turn
def roll(turn):
    base = [(1, 1, 0, 0.5), (2, 1, 0, 1.0), (3, 1, 12, 0.72),
            (5, 1, 0, 0.5), (6, 1, 0, 1.0), (7, 1, 3, 0.7),
            (9, 1, 0, 0.5), (10, 1, 0, 1.0), (11, 1, 12, 0.72)]
    return base + turn


TURN_F = [(13, 1, -5, 0.6), (14, 1, -2, 0.95), (15, 1, 0, 0.7)]          # C  Eb  F
TURN_TO_GB = [(13, 1, -2, 0.6), (14, 1, 0, 0.95), (15, 1, 1, 0.75)]      # Eb F  Gb  (pushes into the b2)
HALF_GB = [(1, 1, 0, 0.5), (2, 1, 0, 1.0), (3, 1, 12, 0.72), (5, 1, 0, 0.5), (6, 1, 0, 1.0), (7, 1, -1, 0.7)]
HALF_C = [(9, 1, 0, 0.5), (10, 1, 0, 1.0), (11, 1, 12, 0.72), (13, 1, 4, 0.6), (14, 1, 7, 0.95), (15, 1, 4, 0.7)]

FM = [65, 68, 72, 77]
GB = [66, 70, 73, 78]
DB = [65, 68, 73, 77]
CM = [64, 67, 70, 72]


def build():
    s = Song("COVID19_HOOK_01_LOCKDOWN_GROOVE", "LOCKDOWN GROOVE", 132, swing=0.53, key="F minor (Phrygian b2, harmonic-minor E)")
    KW = dict(tune=51.9, start=215, hold=0.046, decay=0.125, drive=2.1, click=0.24, knock=0.16, knock_hz=1800)
    plan = ["Fm", "Gb", "Fm", "Gb|C", "Fm", "Db|C", "Fm", "Gb|C"]
    for b, c in enumerate(plan):
        if "|" in c:
            a, z = c.split("|")
            s.chord(b, 0, a); s.chord(b, 8, z)
        else:
            s.chord(b, 0, c)
    s.chord(8, 0, "Fm")
    s.section(0, "narration_bed", "full groove from sample 0; riff teased filtered; monitor blips; room for the voice")
    s.section(2, "title_hit", "impact on the downbeat for the COVID-19 title; full riff")
    s.section(6, "payoff", "riff + glass octave, climbing C7 arpeggio into the final F")
    s.section(8, "final_hit", "final F hit, ring-out")

    # ------------------------------------------------------------ drums
    for b in range(8):
        if b == 1:
            kick4(s, b, (0, 4, 8), **KW)                       # beat 4 dropped: the flatline moment
        elif b == 5:
            kick4(s, b, (0, 4, 8), **KW)                       # beat 4: clap roll
        else:
            kick4(s, b, **KW)
        cl = (4, 12) if b not in (1,) else (4,)
        hits(s, "clap", I.clap, b, [(x, 1.0 if b >= 2 else 0.85) for x in cl], seed=1)
        if b >= 2:
            hits(s, "snare", I.snare_layer, b, [x for x in cl if not (b == 5 and x == 12)], vel=0.55, seed=2)
        # hats: open on the offbeat 8ths, closed 16th ghosts around them (the 'tss' bounce)
        stop = 12 if b in (1, 5) else 16
        oh = [x for x in (2, 6, 10, 14) if x < stop]
        hits(s, "ohat", I.ohat, b, [(x, 0.85) for x in oh], seed=3, length=0.2 if b < 6 else 0.28)
        ch = [(x, (0.5 if x % 4 in (1, 3) else 0.32)) for x in range(stop) if x % 4 != 2]
        hits(s, "hat", I.hat, b, ch, seed=4)
        if b >= 2:
            hits(s, "shaker", I.shaker, b, [(x, 0.75 if x % 2 else 0.45) for x in range(stop)], seed=5)
        # syncopated rim: the 'a' of 1, the 'e' of 3 and the & of 4 - talks with the riff's dotted rhythm
        rims = [(3, 0.8), (9, 0.55), (14, 0.7)] if b >= 2 else [(3, 0.6), (14, 0.5)]
        hits(s, "rim", I.rim, b, [r for r in rims if r[0] < stop], seed=6)
    for x in range(12, 16):                                      # bar 6 beat 4: clap roll into the payoff
        s.add("clap", I.clap(0.45 + 0.17 * (x - 12), idx=x), s.t(5, x))
        s.add("snare", I.snare_layer(0.3 + 0.12 * (x - 12), idx=x), s.t(5, x) - 0.006)
    s.cue(s.t(5, 12), "fill", "clap roll, kick drops", 2)
    # ride-like brightness in the payoff: 16th tambourine
    for b in (6, 7):
        hits(s, "tamb", I.tamb, b, [(x, 0.7 if x % 4 == 2 else 0.35) for x in range(16)], seed=7)

    # ------------------------------------------------------------ bass (gallop roll)
    for b, c in enumerate(plan):
        if c == "Fm":
            nxt = plan[b + 1] if b + 1 < len(plan) else "Fm"
            riff = roll(TURN_TO_GB if nxt.startswith("Gb") else TURN_F)
            if b == 1 or b == 5:
                riff = [r for r in riff if r[0] < 12]
            bassline(s, "bass", I.bass_roll, b, riff, F2)
        elif c == "Gb":
            riff = [r for r in roll(TURN_F) if r[0] < 12]          # bar 2: stops before the flatline
            bassline(s, "bass", I.bass_roll, b, riff, Gb2)
        else:
            a, z = c.split("|")
            ra = {"Gb": Gb2, "Db": Db2}[a]
            bassline(s, "bass", I.bass_roll, b, HALF_GB, ra)
            half = HALF_C if b != 5 else [r for r in HALF_C if r[0] < 12]
            bassline(s, "bass", I.bass_roll, b, half, C2)

    # ------------------------------------------------------------ lead riff
    hum = Human(101)
    melody(s, "lead", I.lead_sinister, 0, A1, vel=0.78, legato=0.9, hum=hum, bright=0.55, layer="lead")
    melody(s, "lead", I.lead_sinister, 1, [n for n in A2 if n[0] < 8] + [(8, 3, 72)], vel=0.75, legato=0.9,
           hum=hum, bright=0.55, layer="lead")
    for b, ph in ((2, A1), (3, A2), (4, A3), (5, A4), (6, A1), (7, A8)):
        melody(s, "lead", I.lead_sinister, b, ph, vel=1.0, legato=0.8, hum=hum, vib_long=0.12, bright=1.2, layer="lead")
    for b, ph in ((6, A1), (7, A8)):
        doubled(s, "glass", I.glass, b, ph, vel=0.55, transpose=12)
    # final note
    s.add("lead", I.lead_sinister(77, 0.5, 1.0, vib=0.12), s.t(8, 0))
    s.add("glass", I.glass(89, 0.5, 0.6), s.t(8, 0))
    s.note("lead", s.t(8, 0), 77, 0.5, 1.0)

    # ------------------------------------------------------------ monitor tone (C6)
    for b in (0, 1):
        for x in (6, 14):
            if b == 1 and x == 14:
                continue
            s.add("monitor", I.monitor(84, 0.07, 0.8), s.t(b, x))
            s.note("monitor", s.t(b, x), 84, 0.07, 0.8)
    t0 = s.t(1, 12)
    flat = I.monitor(84, s.t(2, 0) - t0 - 0.012, 0.75)
    s.add("monitor", flat, t0)
    s.note("monitor", t0, 84, s.t(2, 0) - t0, 0.75)
    s.cue(t0, "flatline", "monitor flatline: band stops for one beat", 3)
    for b, xs in ((3, (13, 15)), (5, ())):
        for x in xs:
            s.add("monitor", I.monitor(84, 0.06, 0.7), s.t(b, x))
            s.note("monitor", s.t(b, x), 84, 0.06, 0.7)
    s.cue(s.t(3, 13), "answer", "monitor answers the riff", 1)

    # ------------------------------------------------------------ pad + title / final impacts
    pads = {"Fm": FM, "Gb": GB, "Db": DB, "C": CM}
    for b, c in enumerate(plan):
        if b < 2:
            continue
        parts_ = c.split("|")
        for k, nm in enumerate(parts_):
            st = 0 if k == 0 else 8
            ln = 16 if len(parts_) == 1 else 8
            s.add("pad", I.pad(pads[nm], s.dur(b, st, ln), 0.5, cutoff=1100), s.t(b, st))
    for bar, big in ((2, True), (8, True)):
        t = s.t(bar, 0)
        s.add("impact", I.sub_boom(0.9 if big else 0.6, f0=90, f1=44), t)
        s.add("crash", I.crash(0.8, idx=bar), t)
    s.add("fx", I.reverse_cymbal(0.42, 0.7), s.t(2, 0) - 0.42)
    s.add("bass", I.bass_roll(29, 0.6, 1.0), s.t(8, 0))
    s.add("kick", I.kick(1.0, **KW), s.t(8, 0)); s.kicks.append(s.t(8, 0))
    s.cue(s.t(2, 0), "TITLE", "title accent: impact + crash + full riff", 3)
    s.cue(s.t(8, 0), "FINAL", "final hit on F", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-1.0),
    "bass": dict(g=1.0, sc=5.0, rel=0.075, eq=((800, 1.0, -2.0), (190, 0.9, -2.0))),
    "clap": dict(g=-1.0, plate=-14, room=-12),
    "snare": dict(g=-9.0, room=-14),
    "hat": dict(g=-11.5),
    "ohat": dict(g=-11.0, sc=3.0, rel=0.1),
    "shaker": dict(g=-16.0),
    "tamb": dict(g=-18.0),
    "rim": dict(g=-11.0, room=-12),
    "lead": dict(g=-3.5, sc=2.5, rel=0.14, dly=-15, plate=-16, hall=-20, tape=1.1),
    "glass": dict(g=-15.0, sc=2.0, dly=-11, hall=-14),
    "monitor": dict(g=-14.0, dly=-9, hall=-16, hp=300),
    "pad": dict(g=-11.0, sc=8.0, rel=0.2, hall=-12, chorus=0.5),
    "impact": dict(g=-6.0),
    "crash": dict(g=-13.0, hall=-18),
    "fx": dict(g=-17.0),
}
DELAY = 0.75 * 60 / 132            # dotted 8th
