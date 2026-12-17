"""HOOK 03 - PANDEMIC BOUNCE.  134 BPM, G minor (harmonic-minor F# in the D chord), swing 0.56.

Identity: the hook IS the notification. A stylised phone 'ding-DING' (real glockenspiel + soft FM bell) rises a
fourth, D6 -> G6; the lead hook sings the same fourth as syncopated pickups, "da-DUM da-DUM da-da-DUM-dum"
(D-G | D-G | Bb-A-G-F), entering on the '&' so the kick and bass own every downbeat. A rubbery slap-house
bounce bass (every note drops onto pitch) plays a tresillo-shifted riff on the 'a' of 1, the '&' of 2, the 'a'
of 3 and the '&'/'a' of 4: it never touches the kick. A soft electronic pulse blips on the offbeat 8ths;
dark organ/saw stabs punch the downbeat and the 'e' of 3.

Unexpected accents: before the title the whole band stops for one beat and only the notification plays
(ding-DING), then the title hit; at the end of bar 6 the bass stutters in 32nds with a clap roll (no kick);
a lone stab on the last 16th of each 2-bar phrase.
"""
import instruments as I
from parts import melody, doubled, bassline, hits, kick4, Human
from song import Song

G1, G2 = 31, 43
CH = {"Gm": [67, 70, 74], "Eb": [67, 70, 75], "D": [66, 69, 74], "Cm": [67, 72, 75]}
ROOT = {"Gm": 43, "Eb": 39, "D": 38, "Cm": 36}

H1 = [(2, 1, 74, 0.85), (3, 2, 79), (6, 1, 74, 0.85), (7, 2, 79), (10, 1, 82), (11, 1, 81, 0.9), (12, 2, 79),
      (14, 2, 77, 0.9)]
H2 = [(2, 1, 74, 0.85), (3, 2, 79), (6, 1, 74, 0.85), (7, 3, 82)]
H3 = [(2, 1, 74, 0.85), (3, 2, 79), (6, 1, 74, 0.85), (7, 2, 79), (10, 1, 82), (11, 1, 84, 0.9), (12, 2, 86),
      (14, 2, 82, 0.9)]
H4 = [(2, 1, 74, 0.85), (3, 2, 79), (6, 1, 74, 0.85), (7, 2, 79), (10, 1, 84), (11, 1, 82, 0.9), (12, 1, 81),
      (13, 1, 79, 0.9), (14, 2, 78)]
H7 = [(2, 1, 75, 0.85), (3, 2, 79), (6, 1, 75, 0.85), (7, 2, 84), (10, 1, 86), (11, 1, 84, 0.9), (12, 1, 82),
      (13, 1, 81, 0.9), (14, 2, 78)]


def bounce(chord_a, chord_b=None):
    """(step, len, midi, vel) - tresillo-shifted bounce riff, never on the kick."""
    a = ROOT[chord_a]
    if chord_b is None:                     # Gm: G2 . Bb2 | G2 . F2 G2
        return [(3, 2, a, 1.0), (6, 2, a + 3, 0.9), (11, 2, a, 1.0), (14, 1, a - 2, 0.85), (15, 1, a, 0.7)]
    b = ROOT[chord_b]                       # Eb|D or Cm|D: root . fifth | D . F# A
    return [(3, 2, a + 12 if a < 38 else a, 1.0), (6, 2, a + 7, 0.88), (11, 2, b, 1.0), (14, 1, b + 4, 0.85),
            (15, 1, b + 7, 0.72)]


def build():
    s = Song("COVID19_HOOK_03_PANDEMIC_BOUNCE", "PANDEMIC BOUNCE", 134, swing=0.56,
             key="G minor (harmonic-minor F# over D)")
    KW = dict(tune=49.0, start=245, p_tau=0.02, hold=0.04, decay=0.11, drive=2.0, click=0.3, knock=0.24,
              knock_hz=2100)
    plan = ["Gm", "Gm", "Gm", "Eb|D", "Gm", "Eb|D", "Gm", "Cm|D"]
    for b, c in enumerate(plan):
        if "|" in c:
            a, z = c.split("|")
            s.chord(b, 0, a); s.chord(b, 8, z)
        else:
            s.chord(b, 0, c)
    s.chord(8, 0, "Gm")
    s.section(0, "narration_bed", "kick + bounce bass + pulse + shuffled hats from sample 0; hook teased")
    s.section(1, "notification_stop", "bar 2 beat 4: total stop, only the notification ding-DING")
    s.section(2, "title_hit", "impact + crash on the downbeat; full hook with stabs")
    s.section(5, "stutter", "bar 6 beat 4: 32nd bass stutter + clap roll, no kick")
    s.section(6, "payoff", "hook with octave double, more stabs, open hats")
    s.section(8, "final_hit", "final G minor hit + last ding")

    stop_bars = {1: 12, 5: 12}
    # ------------------------------------------------------------ drums
    for b in range(8):
        stop = stop_bars.get(b, 16)
        kick4(s, b, [x for x in (0, 4, 8, 12) if x < stop], **KW)
        hits(s, "clap", I.clap, b, [(x, 1.0) for x in (4, 12) if x < stop], seed=1, tail=0.08, tone=1500)
        if b >= 2:
            hits(s, "snare", I.snare_layer, b, [x for x in (4, 12) if x < stop], vel=0.6, seed=2, length=0.2)
        # shuffled 16th hats: 8th offbeats accented, swung 'e'/'a' ghosts
        ch = [(x, {0: 0.35, 1: 0.45, 2: 0.9, 3: 0.55}[x % 4]) for x in range(stop)]
        hits(s, "hat", I.hat, b, ch, seed=4, length=0.05)
        oh = [x for x in ((6, 14) if b < 6 else (2, 6, 10, 14)) if x < stop]
        hits(s, "ohat", I.ohat, b, [(x, 0.8) for x in oh], seed=3, length=0.22)
        # syncopated clave: a 2-bar cross pattern (3-3-4-2-4 feel against the bass)
        cl = (3, 10) if b % 2 == 0 else (6, 13)
        hits(s, "clave", I.clave, b, [(x, 0.8) for x in cl if x < stop], seed=8)
        if b >= 2:
            hits(s, "shaker", I.shaker, b, [(x, 0.7 if x % 2 else 0.4) for x in range(stop)], seed=5)
    # bar 6 beat 4: 32nd clap roll
    for k in range(8):
        x = 12 + k * 0.5
        s.add("clap", I.clap(0.35 + 0.08 * k, idx=k, tail=0.05, tone=1500), s.t(5, x))
    s.cue(s.t(5, 12), "stutter", "32nd bass stutter + clap roll, kick drops", 3)

    # ------------------------------------------------------------ bass
    for b, c in enumerate(plan):
        stop = stop_bars.get(b, 16)
        if "|" in c:
            a, z = c.split("|")
            riff = bounce(a, z)
        else:
            riff = bounce(c)
        riff = [r for r in riff if r[0] < stop]
        for st, ln, m, v in riff:
            t = s.t(b, st)
            d = s.dur(b, st, ln) * 0.88
            s.add("bass", I.bass_bounce(m, d, v, sub_split=43), t)
            s.note("bass", t, m, d, v)
    for k in range(8):                       # the stutter: D2 retriggered in 32nds, filter opening
        x = 12 + k * 0.5
        t = s.t(5, x)
        s.add("bass", I.bass_bounce(38 + (12 if k >= 6 else 0), s.s16 * 0.42, 0.7 + 0.04 * k,
                                    cut=0.5 + 0.08 * k, drop=3.0), t)
        s.note("bass", t, 38 + (12 if k >= 6 else 0), s.s16 * 0.42, 0.7)

    # ------------------------------------------------------------ soft electronic pulse (offbeat 8ths)
    for b in range(8):
        stop = stop_bars.get(b, 16)
        for x in (2, 6, 10, 14):
            if x >= stop:
                continue
            c = plan[b].split("|")[0 if x < 8 else -1]
            m = {"Gm": 79, "Eb": 79, "D": 78, "Cm": 79}[c] if x % 8 == 2 else {"Gm": 74, "Eb": 75, "D": 74,
                                                                                "Cm": 75}[c]
            s.add("pulse", I.pulse_blip(m, 0.8), s.t(b, x))

    # ------------------------------------------------------------ lead hook
    hum = Human(303)
    melody(s, "lead", I.lead_bounce, 0, H1, vel=0.75, legato=0.8, hum=hum, layer="lead")
    melody(s, "lead", I.lead_bounce, 1, [n for n in H2], vel=0.75, legato=0.8, hum=hum, layer="lead")
    for b, ph in ((2, H1), (3, H2), (4, H3), (5, H4), (6, H1), (7, H7)):
        melody(s, "lead", I.lead_bounce, b, ph, vel=1.0, legato=0.8, hum=hum, layer="lead")
    for b, ph in ((6, H1), (7, H7)):
        doubled(s, "lead_hi", I.lead_bounce, b, ph, vel=0.6, transpose=12)
    s.add("lead", I.lead_bounce(79, 0.45, 1.0), s.t(8, 0))
    s.note("lead", s.t(8, 0), 79, 0.45, 1.0)

    # ------------------------------------------------------------ notification (D6 -> G6, the hook's fourth)
    def ding(bar, step, m=(86, 91), steps=(0, 2), vel=0.9, label="notification ding-DING"):
        for k, (dm, ds) in enumerate(zip(m, steps)):
            t = s.t(bar, step + ds)
            s.add("notif", I.notification(dm, vel * (0.85 if k == 0 else 1.0), length=0.9), t)
            s.note("notification", t, dm, 0.3, vel)
        s.cue(s.t(bar, step), "notification", label, 2)
    ding(1, 12, label="notification over total silence (pre-title)")
    ding(3, 10, label="notification answers the hook")
    ding(7, 6, m=(86, 91), steps=(0, 2), vel=0.7, label="notification echo in the payoff")
    t8 = s.t(8, 0)
    s.add("notif", I.notification(91, 0.8, length=1.0), t8 + s.s16 * 2)

    # ------------------------------------------------------------ dark stabs
    for b, c in enumerate(plan):
        if b < 2:
            s.add("stab", I.stab(CH[c], s.dur(b, 0, 1.2), 0.75), s.t(b, 0))
            continue
        a = c.split("|")[0]
        z = c.split("|")[-1]
        pts = [(0, a, 0.95), (9, z, 0.75)]
        if b % 2 == 1 and b != 5:
            pts.append((15, z, 0.85))
        if b >= 6:
            pts.append((6, a, 0.6))
        for x, nm, v in pts:
            s.add("stab", I.stab(CH[nm], s.dur(b, x, 1.1), v), s.t(b, x))
    s.add("stab", I.stab(CH["Gm"], 0.35, 1.0), t8)

    # ------------------------------------------------------------ impacts
    for bar in (2, 8):
        t = s.t(bar, 0)
        s.add("impact", I.sub_boom(0.85, f0=100, f1=44), t)
        s.add("crash", I.crash(0.85, idx=bar), t)
    s.add("kick", I.kick(1.0, **KW), t8); s.kicks.append(t8)
    s.add("bass", I.bass_bounce(43, 0.45, 1.0, sub_split=43), t8)
    s.cue(s.t(2, 0), "TITLE", "title accent after the notification stop", 3)
    s.cue(t8, "FINAL", "final G minor hit + last ding", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-1.0),
    "bass": dict(g=0.0, sc=5.0, rel=0.08, eq=((130, 0.9, -1.5), (800, 1.0, -2.0))),
    "clap": dict(g=-1.0, plate=-14, room=-13),
    "snare": dict(g=-9.0, room=-14),
    "hat": dict(g=-8.5),
    "ohat": dict(g=-10.5, sc=3.0, rel=0.1),
    "clave": dict(g=-10.0, room=-12),
    "shaker": dict(g=-17.0),
    "pulse": dict(g=-12.5, sc=3.0, dly=-14, hp=250),
    "lead": dict(g=-3.0, sc=2.5, rel=0.12, chorus=0.3, dly=-14, plate=-15, tape=1.1),
    "lead_hi": dict(g=-12.0, sc=2.5, chorus=0.4, dly=-12, plate=-14, hp=600),
    "notif": dict(g=-8.0, dly=-10, hall=-14, plate=-16),
    "stab": dict(g=-4.0, sc=4.0, rel=0.12, chorus=0.45, plate=-14, hp=200),
    "impact": dict(g=-7.0),
    "crash": dict(g=-13.0, hall=-18),
}
DELAY = 0.75 * 60 / 134
FADE_OUT = 0.35
