"""HOOK 03 - TRUST THE ENEMY.  130 BPM, G Dorian (Gm9 | C9) -> Ebmaj7#11 -> D7b9 -> G MAJOR, swing 0.57.

Identity: a retro-funk / electronic dialogue between captor and hostage.
  * CALL (plucked: real concert harp doubled by a muted clav): "D . Bb D . F D~" - a cautious G-minor shape.
  * RESPONSE (a warm, chorused vintage poly-synth): the SAME rhythm and the SAME shape one step up in C major,
    "E . C E . G E~". Every bar the fear is answered by warmth: that is the Stockholm turn, in two beats.
    Later the response leans on the Lydian A natural over Eb (warm but wrong) and the D7b9's F# / Eb.
  * The final hit is G MAJOR (a B natural where the whole hook had B flat): the hostage trusts the captor.
  * Rotary dial: the wind-up ratchet and the return pulses are played on the 16th grid (a 1973 dial returns at
    ~10 pulses a second; at 130 BPM a 16th is 8.7 per second, so the real mechanism is almost in tempo).
  * Playful bass: rubbery synth bass that climbs through each chord with slides (root, fifth, slide up,
    slide up), never on the kick.

bars (1-based)  1-2  narration bed: groove + bass + clav from sample 0, a brass stab on the first downbeat,
                     the call/response teased softly (filtered); dial pulses close bar 1
                     bar 2 beat 4: STOP - the dial winds and returns alone into
                3    TITLE HIT: crash + sub + brass stab, call/response in full
                4    variation (the response pushes up to A5); 5 Ebmaj7: Lydian A natural; 6 D7sus4 -> D7b9 + fill
                7-8  payoff: brass chords under the response, which now peaks on C6; dial pulses as percussion
                8    beat 4: FINAL HIT: G MAJOR (B natural) + harp glissando + crash, ring-out to 15.000 s
"""
import instruments as I
import ss_inst as X
from parts import melody, doubled, bassline, hits, kick4, Human
from song import Song

G1, C2, EB1, D2 = 31, 36, 39, 38

# chord -> (bass root, clav voicing (low), brass voicing)
CH = {"Gm9": (G1, [53, 58, 62], [58, 62, 65, 69]),
      "C9": (C2, [52, 58, 62], [64, 70, 74]),
      "Ebmaj7": (EB1, [55, 58, 62], [63, 67, 70, 74]),
      "D7sus4": (D2, [55, 60, 62], [62, 67, 72]),
      "D7b9": (D2, [54, 60, 63], [66, 72, 75]),
      "G": (G1, [55, 59, 62], [67, 71, 74, 81])}

# (step, len16, midi[, vel]) - call (steps 0-7, harp+clav) / response (steps 8-15, warm synth)
CALL = [(0, 1, 74), (2, 1, 70, 0.85), (3, 1, 74, 0.9), (5, 1, 77), (6, 2, 74, 0.9)]
CALL_V = [(0, 1, 74), (2, 1, 70, 0.85), (3, 1, 74, 0.9), (5, 1, 77), (6, 1, 79, 0.95), (7, 1, 77, 0.85)]
CALL_EB = [(0, 1, 79), (2, 1, 74, 0.85), (3, 1, 79, 0.9), (5, 1, 82), (6, 2, 79, 0.9)]
CALL_D = [(0, 1, 79), (2, 1, 74, 0.85), (3, 1, 79, 0.9), (5, 1, 81), (6, 2, 79, 0.9)]
RESP = [(8, 1, 76), (10, 1, 72, 0.85), (11, 1, 76, 0.9), (13, 1, 79), (14, 2, 76, 0.9)]
RESP_V = [(8, 1, 76), (10, 1, 72, 0.85), (11, 1, 76, 0.9), (13, 1, 79), (14, 1, 81, 0.95), (15, 1, 79, 0.85)]
RESP_EB = [(8, 1, 79), (10, 1, 75, 0.85), (11, 1, 79, 0.9), (13, 1, 82), (14, 2, 81, 0.95)]
RESP_D = [(8, 1, 78), (10, 1, 75, 0.85), (11, 1, 78, 0.9)]
RESP_PEAK = [(8, 1, 76), (10, 1, 72, 0.85), (11, 1, 76, 0.9), (13, 1, 79), (14, 1, 81, 0.95), (15, 1, 84, 0.9)]


def bass_half(name):
    """playful sliding funk bass for half a bar (step, len, interval, vel[, glide_from_interval]): it CLIMBS
    through the chord with slides (root -> fifth -> slide up -> slide up) instead of popping octaves, and
    never plays on the kick."""
    if name == "Gm9":
        return [(1, 1, 0, 0.6), (2, 1, 7, 0.9), (3, 1, 10, 0.8, 7), (6, 2, 12, 1.0, 10)]
    if name == "C9":
        return [(1, 1, 0, 0.6), (2, 1, 7, 0.9), (3, 1, 9, 0.8, 7), (6, 2, 10, 1.0, 9)]
    if name == "Ebmaj7":
        return [(1, 1, 0, 0.6), (2, 1, 7, 0.9), (3, 1, 11, 0.8, 7), (6, 2, 12, 1.0, 11)]
    if name == "D7sus4":
        return [(1, 1, 0, 0.6), (2, 1, 7, 0.9), (3, 1, 10, 0.8, 7), (6, 1, 7, 0.85), (7, 1, 5, 0.75)]
    if name == "D7b9":
        return [(1, 1, 0, 0.6), (2, 1, 7, 0.9), (3, 1, 10, 0.8, 7), (6, 1, 7, 0.85), (7, 1, 4, 0.75)]
    raise ValueError(name)


def shift(riff, k):
    return [(r[0] + k,) + tuple(r[1:]) for r in riff]


CLAV = [(0, 0.8), (3, 0.6), (4, 0.4), (6, 0.85), (10, 0.8), (11, 0.45), (14, 0.85)]


def build():
    s = Song("STOCKHOLM_03_TRUST_THE_ENEMY", "TRUST THE ENEMY", 130, swing=0.57,
             key="G Dorian -> Ebmaj7(#11) -> D7b9 -> G major")
    KW = dict(tune=49.0, start=190, p_tau=0.026, hold=0.05, decay=0.14, drive=1.7, click=0.15, knock=0.12,
              knock_hz=1300)
    plan = ["Gm9|C9", "Gm9|C9", "Gm9|C9", "Gm9|C9", "Ebmaj7", "D7sus4|D7b9", "Gm9|C9", "Ebmaj7|D7b9"]
    for b, c in enumerate(plan):
        for k, nm in enumerate(c.split("|")):
            s.chord(b, 8 * k, nm)
    s.chord(7, 12, "G (major)")
    STOPS = (1, 5, 7)            # bar 2 / bar 6: stops with fills; bar 8: the final hit lands on beat 4
    s.section(0, "narration_bed", "groove + bass + clav from sample 0, brass stab on the first downbeat; call and "
                                  "response teased softly; the voice owns the mid range")
    s.section(2, "title_hit", "crash + sub + brass stab; call (harp+clav, G minor) / response (warm synth, C major)")
    s.section(4, "lydian_turn", "Ebmaj7 with the Lydian A natural, D7sus4 -> D7b9, fill")
    s.section(6, "payoff", "brass chords under the response, harp arpeggios, dial pulses as percussion")
    s.sections.append(dict(bar=8, beat=4, t=round(s.t(7, 12), 4), name="final_hit",
                       description="G MAJOR: the hostage trusts the captor"))

    def chord_at(b, x):
        c = plan[b].split("|")
        return c[0] if (x < 8 or len(c) == 1) else c[1]

    # ------------------------------------------------------------ drums
    for b in range(8):
        stop = 12 if b in STOPS else 16
        kick4(s, b, [x for x in (0, 4, 8, 12) if x < stop], **KW)
        cl = [x for x in (4, 12) if x < stop]
        hits(s, "clap", I.clap, b, [(x, 0.95 if b >= 2 else 0.8) for x in cl], seed=21, tail=0.13, tone=1100)
        hits(s, "snare", I.snare_layer, b, cl, vel=0.75, seed=22)
        if b >= 2:      # funk ghost snares on the swung 'a'
            hits(s, "ghost", I.snare_layer, b, [(x, 0.3) for x in (7, 10, 15) if x < stop], seed=29, length=0.1)
        hits(s, "hat", I.hat, b, [(x, 0.6 if x % 2 == 0 else 0.38) for x in range(stop)], seed=24, length=0.06)
        if stop == 16:
            hits(s, "ohat", I.ohat, b, [(14, 0.8)], seed=23, length=0.25)
        if b >= 2:
            hits(s, "shaker", I.shaker, b, [(x, 0.65 if x % 2 else 0.35) for x in range(stop)], seed=25)
            for x, v, kd in ((3, 0.7, "bongo_h"), (6, 0.55, "bongo_hm"), (11, 0.75, "bongo_l"), (14, 0.5, "bongo_hm")):
                if x < stop:
                    s.add("bongo", X.conga(v, idx=b * 4 + x, kind=kd, hp=150), s.t(b, x), pan=0.3)
    # bar 6 beat 4 fill: toms walking down + dial pulses
    for k, (x, f) in enumerate(((12, 220), (13, 185), (14, 147), (15, 123))):
        s.add("tom", I.tom(0.8 + 0.05 * k, f=f), s.t(5, x), pan=0.3 - 0.2 * k)
    s.cue(s.t(5, 12), "fill", "tom fill + dial pulses", 2)

    # ------------------------------------------------------------ rotary dial
    for x in (12, 13, 14, 15):                                    # bar 1 ends with four return pulses
        s.add("dial", X.dial_click(0.8, idx=x), s.t(0, x))
    s.cue(s.t(0, 12), "dial", "dial return pulses close bar 1", 1)
    # stop: wind (steps 12-13) + two return pulses (digit 2) on 14, 15 -> title
    s.add("dial", X.dial_wind(s.dur(1, 12, 2) * 0.95, 0.9, seed=3), s.t(1, 12))
    for x in (14, 15):
        s.add("dial", X.dial_click(1.0, idx=40 + x), s.t(1, x))
    s.cue(s.t(1, 12), "STOP", "band stops: the rotary dial winds and returns into the title", 3)
    for x in (12, 13, 14, 15):
        s.add("dial", X.dial_click(0.7, idx=60 + x), s.t(5, x) + s.s16 * 0.5)
    for b in (6, 7):                                              # payoff: pulses on the 'a' of every beat
        for x in (3, 7, 11, 15):
            if b == 7 and x > 11:
                continue
            s.add("dial", X.dial_click(0.55, idx=b * 16 + x), s.t(b, x))

    # ------------------------------------------------------------ bass
    for b, c in enumerate(plan):
        halves = c.split("|")
        if len(halves) == 1:
            halves = [c, c]
        for h, nm in enumerate(halves):
            riff = shift(bass_half(nm), 8 * h)
            if b in STOPS:
                riff = [r for r in riff if r[0] < 12]
            bassline(s, "bass", I.bass_bounce, b, riff, CH[nm][0], drop=2.0, cut=0.8, sub_split=43)

    # ------------------------------------------------------------ clav comping (low, muted funk)
    for b in range(8):
        stop = 12 if b in STOPS else 16
        for x, v in CLAV:
            if x >= stop:
                continue
            for m in CH[chord_at(b, x)][1]:
                s.add("clav", X.clav(m, s.dur(b, x, 0.7), v * (0.85 if b < 2 else 1.0)), s.t(b, x) + 0.0015 * (m % 4),
                      pan=-0.3)

    # ------------------------------------------------------------ call (harp + clav) / response (warm synth)
    phrases = {2: (CALL, RESP), 3: (CALL_V, RESP_V), 4: (CALL_EB, RESP_EB), 5: (CALL_D, RESP_D),
               6: (CALL_V, RESP_PEAK), 7: (CALL_EB, RESP_D)}
    hum = Human(303)
    # narration bed: the dialogue teased once in bar 1 (harp soft, the response on a muted pluck)
    doubled(s, "harp_soft", X.harp, 0, CALL, vel=0.75, layer="call_tease")
    doubled(s, "resp_soft", I.pluck_arp, 0, RESP, vel=0.6, layer="response_tease")
    for b, (cp, rp) in phrases.items():
        doubled(s, "harp", X.harp, b, cp, vel=1.0, layer="call", hum=hum)
        doubled(s, "clav_lead", X.clav, b, cp, vel=0.7, length_scale=0.6)
        melody(s, "resp", I.lead_warm, b, rp, vel=1.0, legato=0.9, hum=hum, vib_long=0.12, layer="response")
    # payoff: brass chords under each response
    for b in (6, 7):
        nm = chord_at(b, 8)
        s.add("brass", X.synth_brass(CH[nm][2], s.dur(b, 8, 3), 0.8), s.t(b, 8))
        if b == 6:
            s.add("brass", X.synth_brass(CH[nm][2], s.dur(b, 13, 2), 0.6), s.t(b, 13))
    # title + first-downbeat brass stabs
    for bar, v in ((0, 0.75), (2, 1.0)):
        s.add("brass", X.synth_brass(CH["Gm9"][2], s.dur(bar, 0, 1.6), v), s.t(bar, 0))
    # final: G major + harp glissando up into it
    t8 = s.t(7, 12)
    s.final_t = t8
    gl = [55, 57, 59, 62, 64, 66, 67, 69, 71, 74, 76, 78, 79, 81, 83]
    t_g = s.t(7, 10)
    for k, m in enumerate(gl):
        s.add("harp", X.harp(m, 0.5, 0.35 + 0.035 * k), t_g + k * (t8 - t_g) / len(gl), pan=-0.3 + 0.04 * k)
    s.add("brass", X.synth_brass(CH["G"][2], 0.6, 0.9), t8)
    s.add("resp", I.lead_warm(79, 0.6, 1.0, vib=0.12, glide=78), t8)
    s.add("harp", X.harp(79, 0.6, 0.9), t8)
    s.add("harp", X.harp(83, 0.6, 0.7), t8)
    s.note("response", t8, 79, 0.6, 1.0)

    # ------------------------------------------------------------ impacts
    for bar, t in ((2, s.t(2, 0)), (8, t8)):
        s.add("impact", I.sub_boom(0.85 if bar == 2 else 0.55, f0=85, f1=42), t)
        s.add("crash", I.crash(0.8, idx=bar + 5), t)
    s.add("kick", I.kick(1.0, **KW), t8); s.kicks.append(t8)
    s.add("bass", I.bass_bounce(G1, 0.45, 1.0, drop=2.0), t8)
    for m in CH["G"][1]:
        s.add("clav", X.clav(m, 0.3, 0.6), t8, pan=-0.3)
    s.cue(s.t(2, 0), "TITLE", "title accent: crash + sub + brass stab, call/response", 3)
    s.cue(t8, "FINAL", "final hit: G MAJOR (B natural)", 3)
    for b in range(8):
        s.cue(s.t(b, 0), "bar", f"bar {b + 1}", 0)
    return s


MIX = {
    "kick": dict(g=-1.0),
    "bass": dict(g=-1.0, sc=4.0, rel=0.07, eq=((130, 0.9, -1.5), (270, 1.0, -3.0))),
    "clap": dict(g=-2.0, plate=-13, room=-14),
    "snare": dict(g=-7.0, plate=-16, room=-14),
    "ghost": dict(g=-8.0, room=-14),
    "hat": dict(g=-12.0),
    "ohat": dict(g=-11.0, sc=3.0, rel=0.1),
    "shaker": dict(g=-17.0),
    "bongo": dict(g=-14.0, room=-12),
    "cowbell": dict(g=-19.0, room=-14),
    "tom": dict(g=-16.0, room=-12, hp=90),
    "dial": dict(g=-8.0, room=-16, plate=-18, lp=6000),
    "clav": dict(g=-12.0, sc=2.5, rel=0.08, hp=160, room=-16),
    "clav_lead": dict(g=-12.0, sc=2.0, hp=250, room=-16),
    "harp": dict(g=-4.0, sc=2.0, plate=-14, dly=-17, hp=180),
    "harp_soft": dict(g=-10.0, plate=-14, dly=-17, hp=200, lp=3500),
    "resp_soft": dict(g=-15.0, dly=-14, hp=250, lp=2500),
    "resp": dict(g=0.0, sc=2.5, rel=0.12, chorus=0.55, dly=-14, plate=-15, hall=-20, tape=1.2),
    "brass": dict(g=-7.0, sc=3.0, chorus=0.5, plate=-14, hall=-18, hp=180),
    "impact": dict(g=-7.0),
    "crash": dict(g=-13.0, hall=-18),
}
DELAY = 0.75 * 60 / 130
FADE_OUT = 0.22
