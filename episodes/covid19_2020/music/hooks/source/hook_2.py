"""HOOK 02 - NOSTALGIA 2020.  130 BPM, D major / B minor, swing 0.55.

Identity: a bittersweet nu-disco anthem. Harmony is the 'royal road' IV-V-iii-vi (Gmaj7 A F#m7 Bm7), the
progression that sounds like a memory; the bars under the narration start on iii-vi so the title hit lands on
the warm IV, and the tonic D is withheld until the very last hit (the first time 'home' sounds = hope).
Bar 8 borrows G minor (Gm6, the minor iv) for the bittersweet twist, then a chromatic lift Bb-B-C#-D.
Hook: short-short-LONG cells whose long note lands on the 'a' of beat 1 (an anticipation): "D-E F#~ E |
D-E A~ F#", sung by a warm chorused poly-synth, doubled by a real TX81Z FM piano.
Bass: octave disco bass (low on the beat, ducked; high on the offbeat, bouncing) with a chromatic approach
on the last 16th of each bar. Drums: round disco-house kick, clap+snare, open-hat offbeats, swung 16ths,
ghost snares, tambourine; a snare fill + short whoosh into the title, a tom fill into the payoff.
"""
import instruments as I
from parts import melody, doubled, bassline, hits, kick4, Human
from song import Song

# chord name -> (bass root, voicing)
CH = {"F#m7": (30, [61, 64, 66, 69]), "Bm7": (35, [62, 66, 69, 71]), "Gmaj7": (31, [62, 66, 67, 71]),
      "Aadd9": (33, [61, 64, 69, 71]), "Gm6": (31, [62, 64, 67, 70]), "A": (33, [61, 64, 69]),
      "D": (38, [62, 66, 69, 74])}

H_G = [(0, 1, 74), (1, 1, 76, 0.9), (3, 3, 78), (6, 2, 76, 0.9), (8, 1, 74), (9, 1, 76, 0.9), (11, 3, 81),
       (14, 2, 78, 0.9)]
H_A = [(0, 1, 76), (1, 1, 78, 0.9), (3, 3, 76), (6, 2, 73, 0.9), (8, 4, 71), (12, 2, 73, 0.85), (14, 2, 74, 0.9)]
H_FM = [(0, 1, 74), (1, 1, 76, 0.9), (3, 3, 78), (6, 2, 76, 0.9), (8, 1, 78), (9, 1, 81, 0.9), (11, 3, 85),
        (14, 2, 83, 0.9)]
H_BM = [(0, 1, 83), (1, 1, 81, 0.9), (3, 3, 78), (6, 2, 76, 0.9), (8, 5, 78)]
H_GM = [(0, 1, 74), (1, 1, 76, 0.9), (3, 3, 79), (6, 2, 82, 0.95), (8, 1, 81), (9, 1, 83, 0.9), (11, 5, 85)]
TEASE_0 = [(0, 1, 74), (1, 1, 76, 0.9), (3, 3, 78), (6, 2, 76, 0.9)]
TEASE_1 = [(0, 1, 83), (1, 1, 81, 0.9), (3, 3, 78), (6, 2, 76, 0.9)]


def octave_riff(approach):
    """the bass never sits on the kick: a held high note on every '&' (it bounces out of the sidechain), a low
    ghost on the 'e' of beats 2 and 4, and a chromatic approach on the last 16th into the next chord."""
    return [(2, 2, 12, 1.0), (5, 1, 0, 0.6), (6, 2, 12, 0.92), (10, 2, 12, 1.0), (13, 1, 0, 0.6),
            (14, 1, 12, 0.9), (15, 1, approach, 0.78)]


def build():
    s = Song("COVID19_HOOK_02_NOSTALGIA_2020", "NOSTALGIA 2020", 130, swing=0.55,
             key="D major / B minor (royal road IV-V-iii-vi, borrowed iv)")
    KW = dict(tune=55.0, start=190, p_tau=0.026, hold=0.05, decay=0.14, drive=1.7, click=0.14, knock=0.1,
              knock_hz=1300)
    plan = ["F#m7", "Bm7", "Gmaj7", "Aadd9", "F#m7", "Bm7", "Gmaj7", "Gm6|A"]
    for b, c in enumerate(plan):
        if "|" in c:
            a, z = c.split("|")
            s.chord(b, 0, a); s.chord(b, 8, z)
        else:
            s.chord(b, 0, c)
    s.chord(8, 0, "D")
    s.section(0, "narration_bed", "pumping chords, octave bass and the hook cells on FM piano from sample 0; voice room")
    s.section(2, "title_hit", "whoosh + crash on the IV chord; the warm lead takes the hook")
    s.section(6, "payoff", "hook + arpeggio + tambourine; borrowed G minor, chromatic lift")
    s.section(8, "final_hit", "first and only D major tonic: hope")

    # ------------------------------------------------------------ drums
    for b in range(8):
        stop = 12 if b in (1, 5) else 16
        kick4(s, b, [x for x in (0, 4, 8, 12) if x < stop], **KW)
        hits(s, "clap", I.clap, b, [(4, 0.9), (12, 0.95)] if stop == 16 else [(4, 0.9)], seed=1, tail=0.14,
             tone=1100)
        hits(s, "snare", I.snare_layer, b, [4, 12] if stop == 16 else [4], vel=0.8, seed=2)
        if b >= 2:   # disco ghost snares on the swung 'a'
            hits(s, "ghost", I.snare_layer, b, [(7, 0.35), (15, 0.3)] if stop == 16 else [(7, 0.35)], seed=9,
                 length=0.12)
        oh = [x for x in (2, 6, 10, 14) if x < stop]
        hits(s, "ohat", I.ohat, b, [(x, 0.9) for x in oh], seed=3, length=0.3)
        ch = [(x, 0.55 if x % 2 else 0.3) for x in range(stop) if x % 4 != 2]
        hits(s, "hat", I.hat, b, ch, seed=4, length=0.06)
        hits(s, "shaker", I.shaker, b, [(x, 0.7 if x % 2 else 0.4) for x in range(stop)], seed=5)
        if b >= 6:
            hits(s, "tamb", I.tamb, b, [(x, 0.8 if x % 4 == 2 else 0.4) for x in range(16)], seed=7)
        elif b >= 2:
            hits(s, "tamb", I.tamb, b, [(4, 0.7), (12, 0.7)] if stop == 16 else [(4, 0.7)], seed=7)
    for x in range(12, 16):                                   # bar 2 beat 4: snare fill into the title
        s.add("snare", I.snare_layer(0.35 + 0.17 * (x - 12), idx=x), s.t(1, x) - 0.006)
        s.add("clap", I.clap(0.3 + 0.15 * (x - 12), idx=x), s.t(1, x))
    s.add("fx", I.noise_sweep(0.5, 0.8), s.t(2, 0) - 0.5)
    s.cue(s.t(1, 12), "fill", "snare fill + whoosh into the title", 2)
    for k, (x, f) in enumerate(((12, 196), (13, 165), (14, 131), (15, 110))):   # tom fill into the payoff
        s.add("tom", I.tom(0.85 + 0.05 * k, f=f), s.t(5, x))
    s.cue(s.t(5, 12), "fill", "disco tom fill", 2)

    # ------------------------------------------------------------ bass
    for b, c in enumerate(plan):
        nxt = plan[b + 1].split("|")[0] if b + 1 < len(plan) else "D"
        if "|" in c:
            a, z = c.split("|")
            r1, r2 = CH[a][0], CH[z][0]
            first = [x for x in octave_riff(0) if x[0] < 8]
            second = [x for x in octave_riff(CH["D"][0] + 12 - r2 - 1) if x[0] >= 8]
            bassline(s, "bass", I.bass_disco, b, first, r1, sub_split=42)
            bassline(s, "bass", I.bass_disco, b, second, r2, sub_split=42)
            continue
        r = CH[c][0]
        nr = CH[nxt][0]
        appr = (nr + 12 - 1) - r if nr >= r else (nr + 12 + 1) - r       # chromatic approach to the next root
        riff = octave_riff(appr)
        if b in (1, 5):
            riff = [x for x in riff if x[0] < 12]
        bassline(s, "bass", I.bass_disco, b, riff, r, sub_split=42)

    # ------------------------------------------------------------ chords: pumping pad + FM piano stabs
    for b, c in enumerate(plan):
        segs = [(0, 16, c)] if "|" not in c else [(0, 8, c.split("|")[0]), (8, 8, c.split("|")[1])]
        for st, ln, nm in segs:
            v = CH[nm][1]
            s.add("pad", I.pad([m - 12 for m in v] + v[-1:], s.dur(b, st, ln), 0.6, cutoff=1500, attack=0.03,
                               release=0.25), s.t(b, st))
            for x, vv in ((2, 0.85), (7, 0.5), (10, 0.85), (15, 0.5)):
                if st <= x < st + ln and not (b in (1, 5) and x >= 12):
                    for m in v:
                        s.add("ep", I.ep(m, s.dur(b, x, 1.2), 0.5 * vv), s.t(b, x) + 0.002 * (m % 3), pan=0.0)

    # ------------------------------------------------------------ hook
    hum = Human(202)
    doubled(s, "ep_lead", I.ep, 0, TEASE_0, vel=0.9, transpose=0, layer="lead_tease")
    doubled(s, "ep_lead", I.ep, 1, TEASE_1, vel=0.9, transpose=0, layer="lead_tease")
    for b, ph in ((2, H_G), (3, H_A), (4, H_FM), (5, H_BM), (6, H_G), (7, H_GM)):
        melody(s, "lead", I.lead_warm, b, ph, vel=1.0, legato=0.86, hum=hum, vib_long=0.1, layer="lead")
        doubled(s, "ep_lead", I.ep, b, ph, vel=0.75, transpose=-12)
    s.add("lead", I.lead_warm(86, 0.4, 1.0, vib=0.1), s.t(8, 0))
    s.note("lead", s.t(8, 0), 86, 0.4, 1.0)
    # arpeggio sparkle in the payoff (chord tones, up-down 16ths)
    for b in (6, 7):
        c = plan[b]
        for x in range(16):
            nm = c if "|" not in c else c.split("|")[0 if x < 8 else 1]
            v = CH[nm][1]
            seq = [v[0] + 12, v[1] + 12, v[2] + 12, v[-1] + 12]
            m = seq[[0, 1, 2, 3, 2, 1, 2, 3][x % 8]]
            s.add("arp", I.pluck_arp(m, s.dur(b, x, 0.9), 0.6 if x % 4 == 0 else 0.42), s.t(b, x),
                  pan=-0.35 if x % 2 else 0.35)
            s.note("arp", s.t(b, x), m, s.dur(b, x, 0.9), 0.5)

    # ------------------------------------------------------------ impacts
    for bar in (2, 8):
        t = s.t(bar, 0)
        s.add("impact", I.sub_boom(0.8, f0=85, f1=46), t)
        s.add("crash", I.crash(0.85, idx=bar), t)
    t8 = s.t(8, 0)
    s.add("kick", I.kick(1.0, **KW), t8); s.kicks.append(t8)
    s.add("bass", I.bass_disco(38, 0.3, 1.0), t8)
    s.add("pad", I.pad(CH["D"][1], 0.3, 0.7, cutoff=1800, attack=0.01), t8)
    for m in CH["D"][1]:
        s.add("ep", I.ep(m, 0.3, 0.6), t8)
    s.cue(s.t(2, 0), "TITLE", "title accent on the IV chord: whoosh + crash + lead", 3)
    s.cue(t8, "FINAL", "final hit: D major tonic", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-1.0),
    "bass": dict(g=-0.5, sc=6.0, rel=0.09, eq=((120, 0.9, -1.5), (240, 1.0, -1.5))),
    "clap": dict(g=-1.0, plate=-13, room=-14),
    "snare": dict(g=-6.0, plate=-16, room=-14),
    "ghost": dict(g=-6.0, room=-14),
    "hat": dict(g=-9.0),
    "ohat": dict(g=-11.0, sc=3.0, rel=0.1),
    "shaker": dict(g=-16.0),
    "tamb": dict(g=-15.0),
    "tom": dict(g=-16.0, room=-12, hp=90),
    "pad": dict(g=-6.0, hp=220, sc=10.0, rel=0.22, chorus=0.6, hall=-14, tape=1.2),
    "ep": dict(g=-10.0, sc=4.0, rel=0.15, chorus=0.5, plate=-16, tape=1.3, hp=180),
    "ep_lead": dict(g=-10.0, sc=2.0, chorus=0.4, plate=-14, dly=-14, tape=1.2, hp=150),
    "lead": dict(g=0.0, sc=3.0, rel=0.14, chorus=0.55, dly=-13, plate=-14, hall=-20, tape=1.2),
    "arp": dict(g=-12.0, sc=4.0, dly=-10, hall=-16, hp=400),
    "impact": dict(g=-7.0),
    "crash": dict(g=-13.0, hall=-18),
    "fx": dict(g=-8.0, hp=500),
}
DELAY = 0.75 * 60 / 130
FADE_OUT = 0.22
