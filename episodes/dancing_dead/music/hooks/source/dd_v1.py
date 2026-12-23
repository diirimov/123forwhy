"""V1 - THE FORBIDDEN DANCE. 134 BPM, F sharp minor, swing .55. African-inspired hand drums under dark melodic house.

THE TUNE (marimba) is one gesture: a drop, two steps up, and a sigh of two notes. Rhythm 2-3-2-3-2-(4):
    F#m  F# . C#  . . E  . F# . . D  . C# . . .     the sigh is b6-5, the semitone that hurts
    C#7  G# . E#  . . F# . G# . . D' . C#' . . .    the same sigh an octave higher, after a tritone leap
    F#m  (first line again: the title lands on the line the listener has just learned)
    D    F# . D   . . E  . F# . . B  . A  . . .
Every sigh is cut short, and a talking drum says it back, on the same two pitches, the way it would say a name.
In bars 7-8 the room answers: men who should not be there sing the tune, two octaves down, exactly in time, over a major
chord. It is the first time the tune sounds happy."""
import os
from dd_play import *

BPM = 134; DELAY = 60 / BPM * .75
HOOKS = {
    "a": ["0:2:F#5:v=1.12 2:3:C#5:v=.95 5:2:E5:v=.92 7:3:F#5:v=1.05 10:2:D5:v=1.08 12:3:C#5",
          "0:2:F#5:v=1.12 2:3:C#5:v=.95 5:2:E5:v=.92 7:3:A5:v=1.1 10:2:G#5:v=1.05 12:3:F#5",
          "0:2:F#5:v=1.12 2:3:D5:v=.95 5:2:E5:v=.92 7:3:F#5:v=1.05 10:2:B5:v=1.12 12:3:A5",
          "0:2:G#5:v=1.12 2:3:E#5:v=.95 5:2:F#5:v=.92 7:3:G#5:v=1.05 10:2:D6:v=1.18 12:2.6:C#6:v=1.05"],
    "b": ["0:3:C#5:v=1.1 3:3:F#5 6:3:E5 10:2:F#5 12:3:A5:v=1.1", "0:3:G#5:v=1.1 3:3:F#5 6:3:E5 10:2:D5 12:3:C#5:v=1.05",
          "0:3:D5:v=1.1 3:3:F#5 6:3:E5 10:2:F#5 12:3:B5:v=1.1", "0:3:A5:v=1.1 3:3:G#5 6:3:E#5 10:2:G#5 12:2.6:C#5:v=1.05"],
}
H = HOOKS[os.environ.get("DD_HOOK1", "a")]
H = [" ".join(x.replace("12:3:", "12:1.4:").replace("12:2.6:", "12:1.4:") for x in h.split()) for h in H]
BM6 = "0:2:F#5:v=1.12 2:3:D5:v=.95 5:2:E5:v=.92 7:2:F#5:v=1.12 9:3:D5:v=.95 12:2:E5:v=.92 14:2:F#5:v=1.1"      # bar 6: the tune trips over itself, its head returns every seven 16ths
TUNE = [H[0], H[3], H[0], H[2], H[0], BM6, H[0], H[3]]
CH = ["F#m", "C#7", "F#m", "D", "F#m", "Bm", "A", "C#7"]
B = {"F#m": "2:1.7:F#1 6:.9:F#2:v=.95 7:.9:C#2:v=.88 10:.9:F#1 11:.9:F#1:v=.8 13:.8:E2:v=.82 14:1.6:F#2:gl=E2",
     "D": "2:1.7:D2 6:.9:D3:v=.9 7:.9:A2:v=.88 10:.9:D2 11:.9:D2:v=.8 13:.8:E2:v=.82 14:1.6:D2",
     "C#7": "2:1.7:C#2 6:.9:C#3:v=.9 7:.9:G#2:v=.88 10:.9:C#2 11:.9:C#2:v=.8 13:.8:B1:v=.85 14:1.6:C#2:gl=B1",
     "Bm": "2:1.7:B1 6:.9:B2:v=.95 7:.9:F#2:v=.88 10:.9:B1 11:.9:B1:v=.8 13:.8:C#2:v=.82 14:1.6:D2:gl=C#2",
     "A": "2:1.7:A1 6:.9:A2:v=.95 7:.9:E2:v=.88 10:.9:A1 11:.9:A1:v=.8 13:.8:B1:v=.82 14:1.6:C#2:gl=B1"}
B0 = {"F#m": "2:1.7:F#1 6:.9:F#2:v=.9 10:1.7:F#1 14:1.6:F#2:v=.9", "C#7": "2:1.7:C#2 6:.9:C#3:v=.9 10:1.7:C#2"}
PAD = {"F#m": "F#2 F#3 A3", "D": "D3 F#3 A3", "C#7": "C#3 E#3 B3", "Bm": "B2 D3 F#3", "A": "A2 E3 A3"}


def tremolo(spec):
    """the tune with every note rolled in 16ths: the hand gets impatient, the melody stays the same"""
    out = []
    for tok in spec.split():
        p = tok.split(":"); st, l = int(p[0]), (2 if p[0] == "12" else int(float(p[1]))); v = next((float(o[2:]) for o in p[3:] if o.startswith("v=")), 1.)
        for i in range(l): out.append(f"{st + i}:.95:{p[2]}:v={v * (.96 if i == 0 else .50 if i % 2 else .60):.2f}")
    return " ".join(out)


def build():
    s = Song("DANCING_DEAD_V1_FORBIDDEN_DANCE", "THE FORBIDDEN DANCE", BPM, swing=.55, key="F# minor")
    for b in range(8):
        c = CH[b]; full = b >= 2; big = b >= 4; end = {1: 12, 7: 12}.get(b, 16); cut = lambda p, e=end: "".join(x if i < e else "." for i, x in enumerate(p)); s.chord(b, 0, c)
        # --- the tune
        L = TUNE[b]; roll = b == 7; soft = .84 if b == 6 else 1.          # while the men sing, the marimba steps back
        mel(s, b, tremolo(L) if roll else L, I.marimba, "lead", .95 * soft, pan=-.04, log=None if roll else "lead", bright=.35, hum=2.5)
        if roll: [s.note("lead", s.t(b, float(p.split(":")[0])), nn(p.split(":")[2]), s.dur(b, float(p.split(":")[0]), float(p.split(":")[1])), 1.) for p in L.split()]
        if not roll: mel(s, b, L, lambda m, d, v, idx=0, **k: I.marimba(m, d, v, idx, dead=True, bright=1., body=0), "lead_bk", .97 * soft, pan=.06, hum=2)      # the bark of the mallet: a dead stroke on the same bar
        mel(s, b, L, I.marimba, "lead_lo", .8, tr=-12, pan=.10, hum=4, bright=-.2)
        if big: mel(s, b, L, lambda m, d, v, idx=0, **k: I.flute(m, d, v, idx, scoop=.3), "lead_fl", .8, pan=.22, hum=4, late=4)
        if b in (4, 5): mel(s, b, L, I.mbira, "lead_hi", .8, tr=12, pan=-.38, hum=4)
        # --- low end
        kicks(s, b, [x for x in (0, 4, 8, 12) if x < end], tail=55. if c == "A" else 46.5, bloom=.21, click=.36, knock=.28, skin=.35)
        bs = B[c] if full else B0[c]; bass(s, b, " ".join(t for t in bs.split() if float(t.split(":")[0]) < (13 if end == 12 else 16)), I.bass_log)
        # --- skins: three bobobo drums talk to each other; the low one leans on 3+3+2, the tenor answers the tune's off-beats
        P = [("9..5..8.9..5..8.", "..7..8.7..8.....", "6..4.4..5..5....", "....8.......8..."), ("9..5..8.9..5.67.", "..7..8.7..8.7...", "6..4.4..5..5....", "....8.......8...")][b % 2]
        hits(s, b, "low", "bob_bass", cut(P[0]), 1., pan=-.10, late=5); hits(s, b, "bob", "bob_ten", cut(P[1]), 1., pan=.30, late=6); hits(s, b, "bob", "bob_ten_m", cut(P[2]), .8, pan=.34, late=5); hits(s, b, "bob2", "bob_slap", cut(P[3]), 1., pan=-.32, late=3)
        if full: hits(s, b, "bob2", "bob_hi", cut("...6..7..6......"), .9, pan=-.36, late=6)
        hits(s, b, "cajon", "cajon_s", cut("9...8...9...8..."), 1., pan=-.04, late=1, hum=1.5)                                   # a flat hand on every beat; the tune leaves beat 3 empty, the hand never does
        if big: hits(s, b, "conga", "quinto", cut("......7...5....."), .8, pan=-.5, late=7)
        # --- hands and seeds
        for st, v in grid(cut("....9.......9...") if b != 1 else "....9..........."): t = s.t(b, st); s.add("clap", I.claps(v, s.idx("clap"), n=5 if full else 3), t + .002); s.midi("clap", t, 39, .08, v)
        for st, v in grid("7285728572857285" if not full else "7286729572867296"): hits(s, b, "shk", "egg" if st % 2 else "shk_d", f"{int(st)}:{v:.2f}", 1., pan=.42, late=-2, hum=1.5)
        hits(s, b, "shek", "shekere", cut("..9...9...9...9."), 1. if full else .7, pan=-.22, late=-1, hum=2); hits(s, b, "hat", "hat_o", cut("..8...8...8...8."), 1. if full else .6, pan=.12, length=.085, hum=1.5)      # every off-beat, no exceptions: this is what the body holds on to
        if big: hits(s, b, "clave", "wood", cut("9..8..9...8.9..."), 1., pan=.55, hum=2)
        # --- warmth: men humming with closed lips, breathing with the kick
        if full and b < 6: s.add("vox_pad", I.men(ch(PAD[c]), s.dur(b, 0, end) * .97, .9, 40 + b, n=3, vowel="mm", spread=.02, scoop=.1, width=.9), s.t(b)); [s.midi("vox_pad", s.t(b), m, s.dur(b, 0, end), .5) for m in ch(PAD[c])]
        if big: mel(s, b, {"F#m": "1:1:A4 3:1:C#5 6:1:A4 9:1:F#4 11:1:A4 14:1:A4", "A": "1:1:A4 3:1:E5 6:1:A4 9:1:F#4 11:1:A4 14:1:A4", "Bm": "1:1:B4 3:1:D5 6:1:B4 9:1:F#4 11:1:D5 14:1:B4", "D": "1:1:A4 3:1:D5 6:1:A4 9:1:F#4 11:1:D5 14:1:A4", "C#7": "1:1:G#4 3:1:B4 6:1:G#4 9:1:E#4 11:1:B4"}[c], I.mbira, "bubble", .8, pan=.5, hum=3.5)
    # --- the talking drum repeats the last two notes of every line
    SG = "13:1:D4>D4:.8 14:2:D4>C#4:1."
    talks(s, 0, SG); talks(s, 1, "12:1:G#3>G#3:.7 13:1:G#3>B3:.8 14:1:B3>B3:.9 15:1:D4>C#4:1.15"); talks(s, 2, "6:1.5:F#3>A3:.55 " + SG); talks(s, 3, "6:1.5:F#3>A3:.55 13:1:B3>B3:.8 14:2:B3>A3:1.")
    talks(s, 4, "3:1:F#3>F#3:.5 6:1.5:F#3>A3:.65 " + SG); talks(s, 5, "3:1:F#3>F#3:.5 6:1.5:F#3>B3:.65 11:1:F#3>B3:.7"); talks(s, 6, "6:1.5:E3>A3:.65 " + SG); talks(s, 7, "12:.5:G#3>G#3:.6 12.5:.5:G#3>G#3:.7 13:.5:G#3>B3:.8 13.5:.5:B3>B3:.8 14:1:B3>B3:.95 15:1:D4>C#4:1.2")
    # --- the men: short answers, then the whole tune
    al = lambda b, st, l, c, v, i, **k: (s.add("vox_men", I.men(ch(c), s.dur(b, st, l) * .95, v, i, **k), s.t(b, st) - .008), [s.midi("vox_men", s.t(b, st), m, s.dur(b, st, l), v) for m in ch(c)], s.note("men", s.t(b, st), ch(c)[-1], s.dur(b, st, l), v))
    for b, a in ((2, "F#2 C#3"), (3, "A2 D3"), (4, "F#2 C#3"), (5, "F#2 B2")): al(b, 14, 2, a, .8 if b < 4 else .95, b, n=4, vowel="oh", fall=1.2)
    for b in (6, 7):
        for tok in TUNE[b].split():
            p = tok.split(":"); m = nn(p[2]) - 24; st, l = float(p[0]), float(p[1]); y = I.men([m], s.dur(b, st, max(l, 2)) * .92, 1., s.idx("sing"), n=7, vowel="ah", scoop=.35, width=.8); s.add("vox_sing", y, s.t(b, st) - .010); s.midi("vox_sing", s.t(b, st), m, s.dur(b, st, l), .9); s.note("sing", s.t(b, st), m, s.dur(b, st, l), 1.)
    # --- doors opening
    ro = lambda c: sum(np.pad(I.marimba(m, .5, .9, 3), (0, 30000))[:52000] for m in ch(c)); swell(s, 2, 0, ro("C#5 F#5 A5"), s.beat * 1.6, "fx", .9); swell(s, 6, 0, ro("A4 C#5 E5"), s.beat * 1.6, "fx", .8)
    for b, v in ((2, 1.), (4, .6), (6, .9)): s.add("boom", I.boom(v, 55. if b == 6 else 46.2), s.t(b)); s.add("crash", S.drum("crash", .9, idx=b) * v, s.t(b)); s.cue(s.t(b), "IMPACT", {2: "TITLE: THE DANCING DEAD", 4: "full dance", 6: "the men sing"}[b], 3 if b == 2 else 2)
    # --- final hit, and the drum has the last word
    t = s.final_t = s.t(8); kicks(s, 8, (0,), 1.05, tail=46.5, bloom=.28, skin=.35); bass(s, 8, "0:4.5:F#1", I.bass_log); s.add("boom", I.boom(1.1, 46.2), t); s.add("crash", S.drum("crash", .9, idx=1), t); s.add("clap", I.claps(1., 99, n=7), t); hits(s, 8, "low", "bob_bass", "0:1", hum=0)
    for i, m in enumerate(ch("F#4 A4 C#5 F#5")): s.add("lead", I.marimba(m, .6, .95, 5, bright=.3), t + .006 * i); s.midi("lead", t, m, .5, .9)
    s.note("lead", t, nn("F#5"), .5, 1.); s.add("vox_sing", I.men(ch("F#2 C#3 F#3"), .42, 1., 77, n=5, fall=0), t - .01); talks(s, 8, "2:1:C#4>C#4:.8 3:3:C#4>F#3:1.")
    for b, n, d in ((0, "HOOK", "marimba tune, drums, bouncing root"), (2, "TITLE", "full bass riff, claps, humming men, shekere"), (4, "DANCE", "flute and a high thumb piano join, clave, conga, mbira"), (6, "THE ROOM ANSWERS", "the men sing the tune, the marimba rolls it"), (8, "FINAL", "hit; the talking drum has the last word")): s.section(b, n, d)
    for b in range(8): s.move(b, 10, "SIGH", strength=2); s.move(b, 14, "DRUM_ANSWER", strength=2)
    return s


def TONE(x):
    from dsp import filt
    return filt(filt(filt(x, "peak", 270, .8, -1.2), "highshelf", 3600, .7, 1.8), "highshelf", 11500, .7, -1.)


LEAD = ["lead", "lead_fl"]
RIDE = [(6, 0., .8)]          # (bar, dB before, dB after)
MIX = {
    "kick": dict(g=0), "boom": dict(g=0), "bass": dict(g=0, sc=5, rel=.09), "lead": dict(g=0, hp=230, lp=10500, eq=((900, .8, 1.5),), room=-16, plate=-17, dly=-19, sc=1.2, ld=3.), "lead_bk": dict(g=0, hp=700, lp=11000, room=-17, dly=-22, ld=1.5), "lead_lo": dict(g=0, hp=200, lp=6000, room=-18, sc=2, ld=4), "lead_hi": dict(g=0, hp=500, lp=9000, plate=-13, dly=-17), "lead_fl": dict(g=0, hp=350, lp=7500, plate=-14, hall=-18, sc=1.5, ld=2, degrit=(5, 1800)),
    "bubble": dict(g=0, hp=280, lp=6500, plate=-14, dly=-16, sc=2, ld=2), "low": dict(g=0, hp=95, room=-17, sc=2.5), "bob": dict(g=0, hp=140, room=-15, sc=1), "bob2": dict(g=0, hp=170, room=-15, sc=1), "conga": dict(g=0, hp=170, room=-16, sc=1.5), "talk": dict(g=0, hp=110, room=-15, plate=-18), "clap": dict(g=0, hp=420, lp=9500, room=-14, plate=-17),
    "shk": dict(g=0, hp=3200, lp=11000), "shek": dict(g=0, hp=1800, lp=10500, room=-18), "cajon": dict(g=0, hp=200, lp=9500, room=-17), "hat": dict(g=0, hp=3200, lp=10000), "clave": dict(g=0, hp=700, lp=9000, room=-14, dly=-20), "fx": dict(g=0, hp=250), "crash": dict(g=0, hp=600, lp=9500, plate=-15),
    "vox_pad": dict(g=0, hp=120, eq=((300, .8, -2.),), plate=-16), "vox_men": dict(g=0, hp=120, eq=((250, 1., -2.), (2200, .8, 2.)), plate=-11, dly=-16), "vox_sing": dict(g=0, hp=115, eq=((230, 1., -3.), (900, .8, 1.5), (2300, .8, 3.5)), plate=-14, dly=-22),
}
T = dict(boom=-11, bass=-.8, lead=-4.4, lead_bk=-12, lead_lo=-13, lead_hi=-17, lead_fl=-13, bubble=-19, low=-10.5, bob=-14, bob2=-13.5, conga=-18, talk=-9.5, clap=-8.5, shk=-18.5, cajon=-8, shek=-15.5, hat=-16.5, clave=-22, fx=-17, crash=-22, vox_pad=-17.5, vox_men=-12.8, vox_sing=-3.8)
