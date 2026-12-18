"""HOOK 01 - CRIMINAL DISCO.  132 BPM, A minor (Dorian F#, a sneaky chromatic D#, E7#9), swing 0.54.

Identity: a bank robbery turned into a 1970s dance floor. The telephone is the band's second singer.
  * 0.000 s: the phone RINGS on the downbeat with the kick, the funk bass and the wah guitar (the attention grab);
    the gongs are tuned to A5 / E6 and the clapper strikes on 32nd notes, so the ring is in key and in time.
  * The analog lead's hook: "A-C-E (D#)E G~ E D C D | E~ C A~ [ring] C-D-D#" - a sneaky chromatic lower
    neighbour (D#) and a chromatic creep C-D-D# that walks into every answer, like someone tiptoeing to a vault.
    The answer climbs to A5 and twists on the E7#9 (G# against G natural: the dangerous chord).
  * Funk bass: octave pops on the '&', a ghost on the 'a', a b7-octave-b3 turn on beat 4: the low end bounces
    between the kicks.
  * Wah guitar: 16th 'chicken scratch' with chord chops on the offbeats, the wah opening on every chop.
  * Disco strings: rips up into the title and the final hit, sustained in the hook, octave doubling in the payoff.

bars (1-based)  1-2  narration bed: groove from sample 0, phone ring on beat 1 (0-0.68 s), guitar + bass vamp
                     Am9 | D9; lead silent so the voice owns the mid range
                     bar 2 beat 4: STOP - the phone rings alone, a string rip pulls into
                3    TITLE HIT (crash, sub, string stab) - the lead's hook (call)
                4    answer with the ring in the gap; 5-6 the higher answer, E7#9 twist; bar 6 beat 4 Syndrum fill
                7-8  payoff: call doubled by strings an octave up, congas + tambourine, E7 arpeggio climb
                9    FINAL HIT on Am(add9): ring + string rip + crash, ring-out to 15.000 s
"""
import instruments as I
import ss_inst as X
from parts import melody, doubled, bassline, hits, kick4, Human
from song import Song
from dsp import midi_hz

A1, D2, F1, E1 = 33, 38, 29, 40

# chord -> (bass root, guitar voicing, string voicing)
CH = {"Am9": (A1, [60, 64, 67, 71], [69, 72, 76]),
      "D9": (D2, [54, 60, 64, 69], [69, 72, 78]),
      "Fmaj7": (F1 + 12, [53, 57, 60, 64], [69, 72, 77]),
      "Dm9": (D2, [60, 64, 65, 69], [69, 74, 77]),
      "E7#9": (E1, [56, 62, 67], [68, 71, 74]),
      "Am": (A1, [57, 60, 64, 71], [69, 72, 76, 81])}

# ------------------------------------------------------------------ lead phrases (step, len16, midi[, vel])
CALL = [(2, 1, 69, 0.85), (3, 1, 72, 0.9), (4, 2, 76), (6, 1, 75, 0.8), (7, 1, 76, 0.9), (8, 3, 79),
        (11, 1, 76, 0.85), (12, 2, 74, 0.95), (14, 1, 72, 0.85), (15, 1, 74, 0.9)]
CALL_B = [(0, 3, 76), (4, 1, 72, 0.85), (6, 2, 69)]                       # + ring in steps 8-12
CREEP = [(13, 1, 72, 0.8), (14, 1, 74, 0.85), (15, 1, 75, 0.9)]           # C-D-D# creeps into the answer
ANS = [(0, 2, 76), (2, 1, 77, 0.9), (3, 1, 76, 0.85), (4, 2, 74), (6, 1, 72, 0.85), (7, 1, 74, 0.9),
       (8, 3, 81), (11, 1, 79, 0.9), (12, 2, 77), (14, 2, 76, 0.9)]
ANS_B = [(0, 3, 80), (3, 1, 79, 0.85), (4, 2, 76), (6, 2, 71, 0.9), (8, 2, 74), (10, 2, 71, 0.85)]
CLIMB = [(0, 3, 76), (4, 1, 72, 0.85), (6, 2, 69), (8, 1, 64, 0.8), (9, 1, 68, 0.82), (10, 1, 71, 0.85),
         (11, 1, 74, 0.88), (12, 1, 76, 0.9), (13, 1, 80, 0.92), (14, 2, 83, 0.95)]


def bass_half(turn, nm="Am9"):
    """one half bar of funk bass, relative to the root (step, len, interval, vel); turn=True ends with a run.
    The b7 / third are chosen per chord so they never rub against the guitar voicing (major third on D9 and
    Fmaj7, the fifth instead of a b7 on Fmaj7; the #9 G stays on E7#9 on purpose)."""
    third = 16 if nm in ("D9", "Fmaj7") else 15
    sev = 7 if nm == "Fmaj7" else 10
    a = [(1, 1, 0, 0.6), (2, 1, 12, 1.0), (3, 1, 0, 0.55), (5, 1, sev, 0.78), (6, 2, 12, 0.98)]
    b = [(1, 1, 0, 0.6), (2, 1, 12, 0.98), (3, 1, 0, 0.5), (4, 1, 12, 0.7), (5, 1, third, 0.85),
         (6, 1, 14, 0.8), (7, 1, 7, 0.78)]
    return b if turn else a


def shift(riff, k):
    return [(r[0] + k,) + tuple(r[1:]) for r in riff]


GUITAR = [(0, "dead", 0.5), (1, "dead", 0.35), (2, "chop", 1.0), (3, "dead", 0.4), (4, "dead", 0.45),
          (5, "chop", 0.6), (6, "chop", 0.95), (7, "dead", 0.4), (8, "dead", 0.5), (9, "dead", 0.35),
          (10, "chop", 1.0), (11, "dead", 0.4), (12, "dead", 0.45), (13, "chop", 0.6), (14, "chop", 0.95),
          (15, "dead", 0.4)]


def build():
    s = Song("STOCKHOLM_01_CRIMINAL_DISCO", "CRIMINAL DISCO", 132, swing=0.54,
             key="A minor (Dorian F#, chromatic D#, E7#9)")
    KW = dict(tune=55.0, start=200, p_tau=0.024, hold=0.044, decay=0.13, drive=1.9, click=0.18, knock=0.14,
              knock_hz=1500)
    plan = ["Am9|D9", "Am9|D9", "Am9", "Fmaj7", "Dm9", "E7#9", "Am9", "Fmaj7|E7#9"]
    for b, c in enumerate(plan):
        for k, nm in enumerate(c.split("|")):
            s.chord(b, 8 * k, nm)
    s.chord(8, 0, "Am(add9)")
    s.section(0, "narration_bed", "phone ring on the first downbeat, then bass + wah guitar + drums (Am9|D9 vamp); "
                                  "lead silent: the voice owns 1-4 kHz")
    s.section(2, "title_hit", "string rip -> crash + sub + string stab; the lead's hook (call)")
    s.section(4, "answer", "the higher answer, E7#9 twist, Syndrum fill")
    s.section(6, "payoff", "call doubled by strings an octave up, congas, E7 arpeggio climb")
    s.section(8, "final_hit", "Am(add9) + phone ring + crash, ring-out")

    # ------------------------------------------------------------ drums
    for b in range(8):
        stop = 12 if b in (1, 5) else 16
        kick4(s, b, [x for x in (0, 4, 8, 12) if x < stop], **KW)
        cl = [x for x in (4, 12) if x < stop]
        hits(s, "clap", I.clap, b, [(x, 1.0 if b >= 2 else 0.85) for x in cl], seed=1, tail=0.12, tone=1200)
        hits(s, "snare", I.snare_layer, b, cl, vel=0.7, seed=2)
        hits(s, "ohat", I.ohat, b, [(x, 0.9) for x in (2, 6, 10, 14) if x < stop], seed=3, length=0.22)
        hits(s, "hat", I.hat, b, [(x, 0.55 if x % 2 else 0.33) for x in range(stop) if x % 4 != 2], seed=4)
        if b >= 2:
            hits(s, "shaker", I.shaker, b, [(x, 0.7 if x % 2 else 0.4) for x in range(stop)], seed=5)
        # congas: a disco tumbao (open tones on the 'a' of 1 and the & of 3, slaps answering)
        cg = [(3, 0.8, "conga"), (6, 0.6, "quinto_mute"), (7, 0.7, "quinto"), (11, 0.85, "conga"),
              (14, 0.6, "quinto_mute"), (15, 0.75, "quinto")]
        if b >= 2:
            for x, v, kd in cg:
                if x < stop:
                    s.add("conga", X.conga(v * (1.0 if b >= 6 else 0.8), idx=b * 5 + x, kind=kd),
                          s.t(b, x), pan=-0.25 if kd == "conga" else 0.3)
        if b >= 6:
            hits(s, "tamb", I.tamb, b, [(x, 0.75 if x % 4 == 2 else 0.4) for x in range(16)], seed=7)
    # bar 6, beat 4: Syndrum fill ('pew pew pew pew'), the kick drops out
    for k, x in enumerate((12, 13, 14, 15)):
        s.add("syndrum", X.syndrum(0.8 + 0.05 * k, f0=520 - 70 * k, f1=150 - 15 * k, seed=k), s.t(5, x),
              pan=(-0.4 + 0.27 * k))
    s.cue(s.t(5, 12), "fill", "Syndrum fill, kick drops", 2)

    # ------------------------------------------------------------ bass
    for b, c in enumerate(plan):
        halves = c.split("|")
        if len(halves) == 1:
            halves = [c, c]
        for h, nm in enumerate(halves):
            if b in (1, 5) and h == 1:
                riff = [r for r in bass_half(False, nm) if r[0] < 4]
            else:
                riff = bass_half(turn=(h == 1), nm=nm)
            bassline(s, "bass", I.bass_disco, b, shift(riff, 8 * h), CH[nm][0], sub_split=45)

    # ------------------------------------------------------------ wah guitar (16th chicken scratch)
    for b, c in enumerate(plan):
        stop = 12 if b in (1, 5) else 16
        for x, mode, v in GUITAR:
            if x >= stop:
                continue
            nm = c.split("|")[0 if (x < 8 or "|" not in c) else 1]
            vo = CH[nm][1]
            up = (x % 2 == 1)
            wah = (500, 2400) if mode == "chop" else None
            y = X.guitar_chord(vo, s.dur(b, x, 0.85 if mode == "chop" else 0.5), v * (0.8 if b < 2 else 1.0),
                               mode=mode, up=up,
                               seed=b * 16 + x, wah=wah)
            s.add("guitar", y, s.t(b, x) - 0.004, pan=0.38)

    # ------------------------------------------------------------ strings
    # bars 3-8 sustained voicings (soft), stabs on the '&' of 4 pushing into each chord
    for b in range(2, 8):
        segs = [(0, 16, plan[b])] if "|" not in plan[b] else [(0, 8, plan[b].split("|")[0]),
                                                                (8, 8, plan[b].split("|")[1])]
        for st, ln, nm in segs:
            s.add("strings", X.strings([m + 12 for m in CH[nm][2]], s.dur(b, st, ln) * 0.97, 0.6, attack=0.05,
                                       release=0.3,
                                       seed=b * 3 + st), s.t(b, st))
    # rips: into the title (bar 3) and into the final hit (bar 9)
    s.add("rip", X.strings_rip(57, 81, s.t(2, 0) - s.t(1, 12), 1.0, seed=3), s.t(1, 12))
    s.add("rip", X.strings_rip(64, 88, s.t(8, 0) - s.t(7, 13), 0.85, seed=4, voices=(0, -12)), s.t(7, 13))
    s.cue(s.t(1, 12), "rip", "string rip up into the title", 2)
    # title stab and final chord
    s.add("strings", X.strings([69, 72, 76, 81], 0.42, 1.0, stab=True, release=0.25, seed=21), s.t(2, 0))
    s.add("strings", X.strings([69, 72, 76, 81, 83], 0.9, 1.0, stab=True, release=0.5, seed=22), s.t(8, 0))

    # ------------------------------------------------------------ lead (analog mono)
    hum = Human(101)
    L = dict(legato=0.88, hum=hum, vib_long=0.12, layer="lead")
    melody(s, "lead", X.moog_lead, 2, CALL, **L)
    melody(s, "lead", X.moog_lead, 3, CALL_B + CREEP, **L)
    melody(s, "lead", X.moog_lead, 4, ANS, **L)
    melody(s, "lead", X.moog_lead, 5, ANS_B, **L)
    melody(s, "lead", X.moog_lead, 6, CALL, **L)
    melody(s, "lead", X.moog_lead, 7, CLIMB, **L)
    s.add("lead", X.moog_lead(81, 0.55, 1.0, glide=83, vib=0.14), s.t(8, 0))
    s.note("lead", s.t(8, 0), 81, 0.55, 1.0)
    # payoff: strings double the lead an octave up (staccato-ish players)
    for b, ph in ((6, CALL), (7, CLIMB)):
        for st, ln, m, *v in ph:
            s.add("strings_lead", X.strings([m + 12], s.dur(b, st, ln) * 0.85, 0.8 * (v[0] if v else 1.0),
                                            attack=0.012, release=0.12, players=4, seed=b * 50 + st, bright=1.1),
                  s.t(b, st))

    # ------------------------------------------------------------ the telephone
    A5, E6 = midi_hz(81), midi_hz(88)
    rate = 1.0 / (s.beat / 8)                       # clapper on 32nd notes (17.6 strokes per second)
    s.add("phone", X.phone_ring(s.dur(0, 0, 4), A5, E6, rate, 1.0, seed=1), 0.0)
    s.cue(0.0, "PHONE", "phone ring on the first downbeat (attention grab)", 3)
    s.add("phone", X.phone_ring(s.dur(1, 12, 3.4), A5, E6, rate, 0.95, seed=2), s.t(1, 12))
    s.cue(s.t(1, 12), "PHONE", "stop: the phone rings alone before the title", 3)
    for b in (3,):
        s.add("phone", X.phone_ring(s.dur(b, 8, 4), A5, E6, rate, 0.8, seed=3 + b), s.t(b, 8))
        s.cue(s.t(b, 8), "PHONE", "the phone answers the lead's call", 2)
    s.add("phone", X.phone_ring(s.dur(5, 14, 2.0), midi_hz(80), E6, rate, 0.55, seed=9), s.t(5, 14))
    s.add("phone", X.phone_ring(s.dur(8, 0, 4), A5, E6, rate, 0.85, seed=11), s.t(8, 0))

    # ------------------------------------------------------------ impacts
    for bar in (2, 8):
        t = s.t(bar, 0)
        s.add("impact", I.sub_boom(0.85, f0=90, f1=44), t)
        s.add("crash", I.crash(0.85, idx=bar), t)
    t8 = s.t(8, 0)
    s.add("kick", I.kick(1.0, **KW), t8); s.kicks.append(t8)
    s.add("bass", I.bass_disco(A1, 0.45, 1.0), t8)
    s.add("guitar", X.guitar_chord(CH["Am"][1], 0.6, 1.0, mode="ring", wah=(600, 2200)), t8 - 0.004, pan=0.38)
    s.cue(s.t(2, 0), "TITLE", "title accent: rip -> crash + sub + string stab + lead hook", 3)
    s.cue(t8, "FINAL", "final hit: Am(add9) + ring", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-1.5),
    "bass": dict(g=0.5, sc=4.0, rel=0.07, eq=((125, 0.9, -1.5), (260, 1.0, -3.5))),
    "clap": dict(g=-2.0, plate=-13, room=-14),
    "snare": dict(g=-7.0, plate=-16, room=-14),
    "hat": dict(g=-11.0),
    "ohat": dict(g=-10.0, sc=3.0, rel=0.1),
    "shaker": dict(g=-17.0),
    "tamb": dict(g=-17.0),
    "conga": dict(g=-12.0, room=-12, hp=90),
    "syndrum": dict(g=-13.5, plate=-12, hp=80),
    "guitar": dict(g=-9.0, sc=2.0, rel=0.08, room=-15, plate=-20, hp=180, eq=((300, 1.0, -2.0),)),
    "strings": dict(g=-9.0, sc=4.0, rel=0.18, chorus=0.45, hall=-10, plate=-16, hp=200),
    "strings_lead": dict(g=-10.0, sc=2.0, chorus=0.35, hall=-12, hp=300),
    "rip": dict(g=-6.0, hall=-12, chorus=0.4),
    "lead": dict(g=-3.0, sc=2.5, rel=0.12, dly=-15, plate=-15, hall=-21, tape=1.15),
    "phone": dict(g=-12.0, plate=-14, dly=-18),
    "impact": dict(g=-7.0),
    "crash": dict(g=-13.0, hall=-18),
}
DELAY = 0.75 * 60 / 132
FADE_OUT = 0.18
