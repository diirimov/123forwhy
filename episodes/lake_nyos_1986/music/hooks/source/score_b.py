"""
VERSION B -- MIDNIGHT IN CAMEROON.  130 BPM, G minor, near-straight 16ths (swing 0.52). 8 bars + final hit.

IDEA: a Makossa band playing at midnight on a modern club floor. The bass guitar is the star (it walks and
pops through every chord with chromatic approach notes), two clean electric guitars interlock (a muted
"chika" 16th arpeggio and a high lead), and a tenor-sax section stabs the ends of phrases. The darkness is in
the harmony: Gm7 | Cm7 F7 | Ebmaj7 | D7(#9) -- the lead keeps landing on the major 7th and the #9.

LEAD HOOK (guitar, doubled by a soft pluck; starts on the "a" of beat 1, so the kick and the bass own the "one"):
  Gm7    . . . D6 D6 . F6~ . D6 C6 Bb5~ . C6 . G5~ .      "da-da DAA, da-di DAA, di DAA"
  Cm7 F7 . . . C6 C6 . Eb6~ . C6 Bb5 A5~ . F5 G5 A5 .     (the answer, climbing out of it)
  Ebmaj7 . . . D6 D6 . F6~ . D6 C6 Bb5~ . G5 . Bb5~ .     (same call, but now D is the maj7: lush and wrong)
  D7#9   . . . C6 C6 . F6~ . Eb6 D6 C6 A5 F#5~ . . .     (#9 and b9 -> the leading tone)
Every second bar something small changes (hat opening, bass fill, sax answer, guitar slide), as the brief asks.
Bar 8 ends with a rhythmic break (beat 4: only a bass slide and a sax fall), then the final hit on G minor.
"""
import numpy as np
from song import Song, n, SR
import players as P
from players import mel
import kinst as K
import lninst as L
import tet_inst as TI
from hd_dsp import butter

BPM, SWING = 130.0, 0.52
# chord: (root midi for bass, chord tones as midi in the guitar's rhythm register)
CH = {
    "Gm7": (43, [55, 58, 62, 65]), "Cm7": (36, [55, 58, 60, 63]), "F7": (41, [57, 60, 63, 65]),
    "Ebmaj7": (39, [55, 58, 62, 63]), "D7#9": (38, [54, 57, 60, 65]), "D7b9": (38, [54, 57, 60, 63]),
    "Gm": (43, [55, 58, 62, 67]),
}
# per bar: list of (start_step, chord)
PROG = [[(0, "Gm7")], [(0, "Cm7"), (8, "F7")], [(0, "Ebmaj7")], [(0, "D7#9")],
        [(0, "Gm7")], [(0, "Cm7"), (8, "F7")], [(0, "Ebmaj7")], [(0, "D7b9")], [(0, "Gm")]]

HOOK = {
    "Q": "3:1:D6 4:2:D6 6:2:F6:sl 8:1:D6 9:1:C6 10:2:Bb5 12:2:C6 14:2:G5",
    "A": "3:1:C6 4:2:C6 6:2:Eb6:sl 8:1:C6 9:1:Bb5 10:2:A5 12:1:F5 13:1:G5 14:2:A5",
    "Q2": "3:1:D6 4:2:D6 6:2:F6:sl 8:1:D6 9:1:C6 10:2:Bb5 12:2:G5 14:2:Bb5",
    "A2": "3:1:C6 4:2:C6 6:2:F6:sl 8:1:Eb6 9:1:D6 10:1:C6 11:1:A5 12:4:F#5",
    # bar 6 answer variation (hammer-on run instead of the climb)
    "A3": "3:1:C6 4:2:C6 6:2:Eb6:sl 8:1:D6 9:1:C6 10:1:Bb5 11:1:A5 12:1:G5 13:1:A5 14:2:C6",
    # bar 8 climax: the answer squeezed before the break
    "A4": "3:1:C6 4:2:C6 6:2:F6:sl 8:1:Eb6 9:1:D6 10:1:C6 11:1:A5 12:2:F#5",
}
CANDS = {   # alternative lead hooks tried for this version (see CANDIDATES.md)
    1: None,
    2: {"Q": "0:2:G5 2:1:Bb5 3:2:D6 5:1:C6 6:2:Bb5 8:1:G5 10:2:F5 12:1:G5 13:3:Bb5",
        "A": "0:2:G5 2:1:Bb5 3:2:Eb6 5:1:D6 6:2:C6 8:1:A5 10:2:F5 12:1:G5 13:3:A5"},
    3: {"Q": "2:1:G6 3:1:F6 4:1:D6 6:1:F6 7:1:D6 8:1:C6 10:1:D6 11:1:Bb5 12:2:G5",
        "A": "2:1:G6 3:1:Eb6 4:1:C6 6:1:Eb6 7:1:C6 8:1:Bb5 10:1:C6 11:1:A5 12:2:F5"},
}
SEQ = ["Q", "A", "Q2", "A2", "Q", "A3", "Q2", "A4"]

# funk bass per chord: (step, len, midi-name or 'x' ghost, vel, flags)  -- flags: p=pop, s=slide-in
BASS = {
    "Gm7": "0:2:G1:1 2:1:x:.5 3:1:G2:.85:p 5:1:F2:.7 6:1:G2:.75 7:1:D2:.8 8:2:G1:.95 10:1:x:.45 11:1:Bb1:.8 "
           "12:1:C2:.75 13:1:x:.45 14:1:D2:.85 15:1:B1:.7",
    "Cm7F7": "0:2:C2:1 2:1:x:.5 3:1:C3:.85:p 4:1:Bb2:.7 6:1:G2:.8 7:1:x:.45 8:2:F2:.95 10:1:F3:.8:p 11:1:Eb2:.75 "
             "12:1:C2:.75 13:1:x:.45 14:1:F2:.8 15:1:D2:.75",
    "Ebmaj7": "0:2:Eb2:1 2:1:x:.5 3:1:Eb2:.8 5:1:Bb1:.75 6:1:Eb2:.8 7:1:G2:.75 8:2:Bb2:.9:s 10:1:G2:.8 11:1:F2:.75 "
              "12:1:Eb2:.8 13:1:x:.45 14:1:D2:.8 15:1:C#2:.75",
    "D7#9": "0:2:D2:1 2:1:x:.5 3:1:D3:.85:p 4:1:C3:.7 6:1:A2:.8 7:1:F#2:.75 8:2:D2:.95 10:1:Eb2:.8 11:1:D2:.75 "
            "12:1:C2:.75 13:1:A1:.75 14:1:F#1:.8 15:1:F#1:.6",
}
BASS["D7b9"] = BASS["D7#9"]
BASS_BAR = ["Gm7", "Cm7F7", "Ebmaj7", "D7#9", "Gm7", "Cm7F7", "Ebmaj7", "D7b9"]
# variation every second bar: alternative fills for the last beat
BASS_FILL = {3: "12:1:C3:.8:p 13:1:A2:.75 14:1:F#2:.8 15:1:D2:.7", 5: "12:1:A1:.8 13:1:C2:.75 14:1:Eb2:.85:p 15:1:D2:.7"}

RHY = [(0, 0, 1), (1, 2, 1), (2, 3, 0), (3, 1, 0), (4, 0, 1), (5, 2, 1), (6, 3, 0), (7, 2, 1), (8, 1, 1),
       (9, 2, 1), (10, 3, 0), (11, 2, 0), (12, 0, 1), (13, 1, 1), (14, 3, 0), (15, 2, 1)]   # (step, tone idx, muted)


def parse_bass(spec):
    out = []
    for tok in spec.split():
        p = tok.split(":")
        d = dict(s=float(p[0]), l=float(p[1]), m=None if p[2] == "x" else n(p[2]), v=float(p[3]),
                 pop="p" in p[4:], slide="s" in p[4:])
        out.append(d)
    return out


def chord_at(bar, step):
    c = PROG[bar][0][1]
    for s, nm in PROG[bar]:
        if step >= s:
            c = nm
    return c


def build(cand=1):
    S = Song("LAKE NYOS B - MIDNIGHT IN CAMEROON", BPM, SWING, dur=15.6, seed=130)
    K.reseed(130)
    hooks = dict(HOOK)
    if CANDS.get(cand):
        hooks.update({"Q": CANDS[cand]["Q"], "Q2": CANDS[cand]["Q"], "A": CANDS[cand]["A"]})
    grng = np.random.default_rng(7)
    last_bass = 43
    for bar in range(8):
        brk = bar == 7                             # beat-4 break at the end of bar 8
        cut = range(12) if brk else range(16)
        var = bar % 2 == 1                         # every second bar: small variations
        # ---------------------------------------------- drums
        P.kick_t(S, bar, steps=[s for s in (0, 4, 8, 12) if s in cut], vel=1.0, tail=49.0)
        P.clap(S, bar, steps=(4,) if brk else (4, 12), vel=1.0, cajon=False)
        for s in cut:                               # 16th hats: closed, accent on the "&", open on the "a" of 4 every 2nd bar
            if var and s == 14:
                S.add("hat", L.vhit("hh_o", 0.55, S.rng, lp=10500, maxlen=0.3), S.t(bar, s) + S.hum(1.5), pan=0.25)
                continue
            acc = {0: 0.45, 1: 0.3, 2: 0.75, 3: 0.35}[s % 4]
            S.add("hat", L.vhit("hh_c", acc * S.vr(0.1), S.rng, lp=10500, maxlen=0.12), S.t(bar, s) + S.hum(1.5),
                  pan=0.25)
        P.shaker(S, bar, vel=0.45, steps=[s for s in cut if s % 2 == 1], pan=-0.4)
        if bar >= 2:   # interlocking congas from bar 3 (Makossa: light, conversational)
            P.kit(S, bar, "conga", "conga", [c for c in [(2, "q_open", 0.6), (3, "mute", 0.35), (6, "open", 0.7),
                                                          (7, "q_mute", 0.4), (10, "q_open", 0.6), (11, "open", 0.5),
                                                          (13, "tumba_m", 0.45), (14, "tumba", 0.75)] if c[0] in cut],
                  vel=0.9, pan=0.4)
        P.kit(S, bar, "rim", "clave", [(s, "c2", 0.45) for s in ((3, 10) if not var else (3, 6, 10)) if s in cut], pan=-0.25)
        # ---------------------------------------------- funk bass
        spec = BASS[BASS_BAR[bar]]
        notes = parse_bass(spec)
        if bar in BASS_FILL:
            notes = [x for x in notes if x["s"] < 12] + parse_bass(BASS_FILL[bar])
        for nt in notes:
            if nt["s"] not in cut:
                continue
            t = S.t(bar, nt["s"]) + S.hum(1.2)
            d = (S.t(bar, nt["s"] + nt["l"]) - S.t(bar, nt["s"])) * 0.86
            if nt["m"] is None:
                S.add("bass", L.funk_bass(last_bass, 0.05, nt["v"], grng, ghost=True), t)
                continue
            y = L.funk_bass(nt["m"], d, nt["v"], grng, pop=nt["pop"], slide_from=(nt["m"] - 2) if nt["slide"] else None)
            S.add("bass", y, t)
            S.note(t, "bass", nt["m"], d, nt["v"])
            last_bass = nt["m"]
        # ---------------------------------------------- rhythm guitar ("chika" 16th arpeggio), panned left
        for s, k, muted in RHY:
            if s not in cut:
                continue
            ct = CH[chord_at(bar, s)][1]
            m = ct[k % len(ct)]
            v = (0.42 if muted else 0.75) * S.vr(0.12)
            y = L.guitar(m, S.s16 * (0.6 if muted else 1.6), v, grng, mute=0.85 if muted else 0.15, bright=0.8)
            S.add("gtr_rhy", y, S.t(bar, s) + S.hum(2.0), pan=-0.55)
        # ---------------------------------------------- lead guitar hook (+ soft pluck doubling from bar 5)
        h = mel(hooks[SEQ[bar]])
        for i, nt in enumerate(h):
            if nt["s"] not in cut:
                continue
            t = S.t(bar, nt["s"]) + S.hum(1.5)
            d = (S.t(bar, nt["s"] + nt["l"]) - S.t(bar, nt["s"])) * 0.95
            slide = h[i - 1]["m"] if nt.get("slur") and i > 0 else None
            v = 0.85 * nt.get("v", 1.0) * S.vr(0.08) * (1.08 if nt["s"] in (3, 6, 10) else 1.0)
            S.add("gtr_lead", L.guitar(nt["m"], d, v, grng, mute=0.0, bright=1.0, slide_from=slide,
                                       vib=18 if nt["l"] >= 2 else 0), t, pan=0.18)
            S.note(t, "gtr_lead", nt["m"], d, v)
            if bar >= 4:
                S.add("pluck", K.pluck(nt["m"] + 12, d * 0.7, 0.5, bright=0.7, decay=0.12), t + 0.003, pan=-0.2)
        S.cue(S.t(bar, 3), f"lead hook {SEQ[bar]}", 3 if SEQ[bar].startswith("Q") else 2)
        # ---------------------------------------------- sax section accents
        if bar in (1, 3, 5):        # "ba-DAP" at the end of the answer bars
            ch = chord_at(bar, 14)
            top = {"F7": [57, 60, 63], "D7#9": [54, 57, 60], "Cm7": [55, 58, 63]}.get(ch, [55, 58, 62])
            for s, L_, fall in ((14, 1, 0.0), (15, 1, 1.2)) if bar != 3 else ((13, 1, 0.0), (14, 2, 2.0)):
                for j, m in enumerate(top):
                    S.add("sax", L.sax(m, S.s16 * L_ * 0.9, 0.75, kind="stac", fall=fall), S.t(bar, s) + S.hum(3),
                          pan=(-0.3, 0.0, 0.3)[j])
                S.note(S.t(bar, s), "sax", top[-1], S.s16 * L_, 0.75)
            S.cue(S.t(bar, 14 if bar != 3 else 13), "sax stab", 2)
        if bar in (2, 6):           # a short reed answer between the hook phrases
            for s, m in ((0, 62), (1, 63)):
                S.add("sax", L.sax(m, S.s16 * 0.9, 0.6, kind="stac"), S.t(bar, s) + S.hum(3), pan=-0.15)
        if bar == 7:                # the break: sax section falls off on beat 4, bass slides down
            for j, m in enumerate((54, 57, 60, 63)):
                S.add("sax", L.sax(m, S.beat * 0.85, 0.85, kind="sus", fall=3.0), S.t(bar, 12) + 0.004 * j,
                      pan=(-0.35, -0.1, 0.1, 0.35)[j])
            S.add("bass", L.funk_bass(50, S.beat * 0.9, 0.85, grng, slide_from=62, slide_t=0.35), S.t(bar, 12))
            S.cue(S.t(bar, 12), "BREAK: sax fall + bass slide", 3)
        # ---------------------------------------------- dark undertone pad (from bar 3)
        if bar >= 2:
            for s, nm in PROG[bar]:
                e = PROG[bar][PROG[bar].index((s, nm)) + 1][0] if (s, nm) != PROG[bar][-1] else (12 if brk else 16)
                tones = [m - 12 for m in CH[nm][1]]
                S.add("pad", L.pad(tones, S.t(bar, e) - S.t(bar, s), 0.5, grng, cutoff=1300, attack=0.12),
                      S.t(bar, s), pan=0.0)
        S.section(bar, f"bar {bar + 1} " + " ".join(c for _, c in PROG[bar]))
    # ---------------------------------------------- final hit (bar 9: G minor)
    tf = S.t(8)
    S.add("kick", TI.kick(1.0, S.rng, tail_hz=49.0), tf)
    S.kicks.append(tf)
    S.add("impact", L.impact(0.8, S.rng, f0=98, f1=49), tf)
    S.add("clap", K.clap(1.0), tf)
    S.add("hat", L.vhit("hh_o", 0.6, S.rng, lp=10500, maxlen=0.6), tf, pan=0.25)
    S.add("bass", L.funk_bass(31, 0.8, 1.0, grng), tf)
    S.note(tf, "bass", 31, 0.8, 1.0)
    for j, m in enumerate((50, 55, 58, 62)):
        S.add("sax", L.sax(m, 0.55, 0.9, kind="sus", fall=0.0), tf + 0.005 * j, pan=(-0.35, -0.1, 0.1, 0.35)[j])
    for j, m in enumerate((55, 58, 62, 67, 70)):
        S.add("gtr_rhy", L.guitar(m, 0.7, 0.7, grng, bright=0.9), tf + 0.008 * j, pan=-0.4)
    S.add("gtr_lead", L.guitar(79, 0.8, 0.8, grng, vib=25), tf + 0.01, pan=0.18)
    S.note(tf + 0.01, "gtr_lead", 79, 0.8, 0.8)
    S.cue(tf, "FINAL HIT (G minor)", 3)
    # clean amp + cab on both guitars, light chorus on the rhythm guitar
    for k, drv, ch in (("gtr_rhy", 1.2, True), ("gtr_lead", 1.2, False)):
        y = np.stack([L.guitar_amp(S.T[k][:, c], drive=drv) for c in range(2)], axis=1)
        S.T[k] = L.chorus_st(y) if ch else L.chorus_st(y, depth_ms=1.2, base_ms=7.0, rate=0.45, mix=0.2)
    S.section(8, "final hit Gm")
    return S


MIX = {
    "kick": dict(g=-1.5, hp=36), "clap": dict(g=-1.0, room=-14, hall=-22),
    "hat": dict(g=-8.0, lp=11000, room=-20), "shaker": dict(g=-2.0, lp=11000),
    "conga": dict(g=-5.0, room=-15), "rim": dict(g=-12.0, room=-16, lp=7000),
    "bass": dict(g=-1.0, duck="bass", hp=34, par_sat=(2.5, 250, 1600, -8)),
    "gtr_rhy": dict(g=-7.0, duck="inst", room=-14, hall=-22, dly=-22),
    "gtr_lead": dict(g=-5.0, duck="inst", hall=-15, dly=-18, room=-16, eq=[("peak", 1800, 0.9, 0.5), ("peak", 3200, 1.0, -1.5)]),
    "pluck": dict(g=-10.0, duck="inst", hall=-12, dly=-14, hp=400, lp=4500),
    "sax": dict(g=0.5, duck="inst", room=-12, hall=-17, eq=[("peak", 1200, 0.9, 1.0)], lp=9000),
    "pad": dict(g=-12.0, duck="pad", hall=-14, hp=120),
    "impact": dict(g=-7.0, hp=32),
    "_bus_eq": [("peak", 300, 0.9, -1.0), ("highshelf", 6000, 0.7, 0.5)],
    "_hall_t60": 1.3, "_duck_bass": 6.0, "_dly_t": 3 * 60 / 130 / 4,
}
