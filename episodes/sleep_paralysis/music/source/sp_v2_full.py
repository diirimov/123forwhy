"""V2 THE SHADOW, the complete 60.000 s soundtrack: 34 bars at 136 BPM. Bars 1-8 are the approved hook, played by the
same code with the same random draws (sp_v2.py stays untouched); the rest grows out of its material only.

  bars  time            section     music
  1-8   0.00 - 14.12    HOOK        approved
  9-13  14.12 - 22.94   PRESENCE    question low (bassoon, clarinet, saw), answer high (balafon, pizz); real steps walk nearer
  14-17 22.94 - 30.00   VOICES      octave peak + a real woman's "ooh" as countermelody; whispers in the holes
  18-22 30.00 - 38.82   PRESSURE    the hook a fifth lower (D minor), floor drums on every beat, heartbeat under it
  23-27 38.82 - 47.65   SCIENCE     F / E7: lighter, music-box octave, no snare; last half bar only a heart and knuckles
  28-31 47.65 - 54.71   RELEASE     everything, with a third above the hook and the "ooh" on top
  32-34 54.71 - 60.00   LOOP        the opening arrangement again; last bar knocks straight into bar 1
"""
import numpy as np
import soundfile as sf
import av_kit as A
import gw_inst as GW
import instruments as I
import kz_inst as K
import kz2_inst as Z
import ss_inst as SS
import sp_kit as P
from dsp import SR
from parts import Human
from kz_song import Song
from sp_v2 import BPM, SW, ST, CELL as C0, VEL, ROOT as R0, KICK, MIX as M0, DELAY  # noqa: F401

tr = lambda c, n: tuple(m + n for m in C0[c])
CELL = dict(C0, Am3=C0["Am"], **{"Bb3": C0["Bb"], "E73": C0["E7"]},
            AmQ=(69, 69, 75, 74, 81, 84, 83, 80), BbQ=(70, 70, 77, 76, 82, 86, 84, 83), E7Q=(71, 71, 80, 77, 86, 84, 83, 80),
            E7F=(71, 74, 80, 77, 76, 74, 71, 68), Dm=tr("Am", -7), Eb=tr("Bb", -7), A7=tr("E7", -7), Dm2=tr("Am2", -7),
            F=(69, 69, 77, 76, 72, 74, 72, 71), E7s=(68, 68, 76, 74, 71, 74, 72, 71), F2=(72, 72, 81, 79, 77, 76, 74, 72), E7t=(71, 71, 80, 77, 76, 74, 72, 71))
ROOT = dict(R0, AmQ=(33, 33), BbQ=(34, 40), E7Q=(40, 40), E7F=(40, 40), Dm=(38, 38), Eb=(39, 33), A7=(33, 37), Dm2=(38, 41), F=(41, 36), E7s=(40, 40), F2=(41, 36), E7t=(40, 35))
CH = {"Am2": "Am", "Run": "Am", "AmQ": "Am", "BbQ": "Bb", "E7Q": "E7", "E7F": "E7", "Dm2": "Dm", "E7s": "E7", "F2": "F", "E7t": "E7"}
PLAN = ["Am", "Bb", "Am", "E7", "Am", "Bb", "Am2", "Run",
        "AmQ", "BbQ", "AmQ", "E7Q", "E7F",
        "Am", "Bb", "Am2", "E7",
        "Dm", "Eb", "Dm2", "A7", "E7F",
        "F", "E7s", "F2", "E7t", "E7s",
        "Am", "Bb", "Am2", "E7",
        "Am", "Bb", "E7F"]
SEC = [(0, "hook", 0), (8, "presence", 1), (13, "voices", 2), (17, "pressure", 3), (22, "science", 4), (27, "release", 5), (31, "loop", 6)]
SECT = lambda b: [n for a, n, _ in SEC if b >= a][-1]


def foley(name, vel=1.0, lo=60, hi=6000):
    y, _ = sf.read(f"{P.ROOT}/foley/{name}.wav")
    y = P.butter(P.butter(y, "high", lo), "low", hi)
    return P._fade(y / np.abs(y).max(), .03, .001) * vel


def whisper(take, vel=1.0):
    """a recording in samples/elevenlabs wins; else the converted take (unvoiced: noise-excited vocal-tract filter)"""
    import glob
    if glob.glob(f"{P.ROOT}/elevenlabs/{take}*.wav"):
        return P.whisper_slot(take, 0, vel)
    P.USED_SLOTS.append((take, False))
    y = P._load(f"{P.ROOT}/whispers_tts/{take}.wav")
    on = np.where(np.abs(y) > .05)[0]
    y = P._fade(P.butter(y[max(0, on[0] - 300):on[-1] + 900], "high", 350), .05, .004)
    e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same"))
    y = y / (e + .25 * e.max())                              # even the syllables out: intimate, every one audible
    return y / np.abs(y).max() * vel, min(P.attack(y), .12)


def build():
    s = Song("SLEEP_PARALYSIS_V2_FULL_60S", "THE SHADOW (full)", BPM, 60.0, swing=SW, key="A minor (tritone Eb)")
    for b, c in enumerate(PLAN):
        s.chord(b, 0, CH.get(c, c))
        if c in ("Bb", "Run"):
            s.chord(b, 8, "E7")
    for a, n, _ in SEC:
        s.section(a, n, n)
    h = Human(66)
    hole = {3: 12, 26: 8}                                   # bar -> first step where only knuckles (or the heart) are left
    brk = lambda b, x: x >= hole.get(b, 99)
    for b, c in enumerate(PLAN):
        S = SECT(b)
        push = (2 <= b < 8) or S in ("presence", "voices", "pressure", "release")
        peak = (4 <= b < 8) or S in ("voices", "release")
        sci, low, prs = S == "science", S == "presence", S == "pressure"
        roll = peak or prs or sci or b == 12
        fill = b in (12, 21)                                # turnaround bars
        end = lambda x: b == 7 and x >= 15
        for x in (0, 4, 8, 12):
            if brk(b, x):
                continue
            t = s.t(b, x)
            s.add("kick", Z.kick_l(1.0 if x % 8 == 0 else .97, idx=b * 4 + x, frame=.3, **KICK), t)
            s.kicks.append(t)
        for x in (4, 12):
            if brk(b, x):
                continue
            A.claps(s, s.t(b, x), .97 * h.v(.96, 1.02), b * 8 + x, wide=.35)
            if push:
                s.add("snare", I.snare_layer(.9 * h.v(), idx=b + x, length=.18), s.t(b, x))
        for x in range(16):
            if brk(b, x) or end(x):
                continue
            t = s.t(b, x)
            s.add("hat", I.hat((.42, .24, .9, .4)[x % 4] * h.v(.92, 1.05), idx=b * 16 + x, length=.045), t + h.ms(.8), pan=.16)
            if (peak or sci) and x % 4 == 2:
                s.add("ohat", I.ohat((.8 if peak else .55) * h.v(), idx=b + x, length=.13), t, pan=-.12)
            if push or sci:
                s.add("shaker", I.shaker((.36, .46, .36, .7)[x % 4] * h.v(), idx=b * 16 + x), t + h.ms(1.2), pan=-.4)
            if x in (3, 7, 11):
                s.add("log", GW.perc("log_hi" if x != 7 else "log_lo", (.8, .95, .7)[(3, 7, 11).index(x)] * h.v(), idx=b + x, length=.25, decay=.08), t + h.ms(1.2), pan=(.4, -.4, .4)[(3, 7, 11).index(x)])
            if x in (5, 15) or (push and x == 9):
                s.add("wood", A.woodblock(.85 * h.v(), idx=2, pitch={5: 3, 15: -2, 9: 0}[x]), t, pan=-.45 if x == 5 else .45)
            if push and x in (6, 10, 14):
                s.add("frame", GW.perc("frame_lo", (.7, .85, .6)[(6, 10, 14).index(x)] * h.v(), idx=b + x, length=.3, decay=.1), t + h.ms(1.2), pan=-.15)
            if prs and x in (0, 3, 8, 11):                  # weight: floor drums lean on the beat and just before the next one
                s.add("frame", GW.perc("frame_lo", (1, .7, .95, .75)[(0, 3, 8, 11).index(x)], idx=b + x, pitch=-3, length=.32, decay=.12), t, pan=.12)
        # ------------------------------------------------------------ bass
        r1, r2 = ROOT[c]
        if roll:
            line = [(1, .7, 0, .72, 0), (2, .9, 0, 1, 1), (3, .7, 12, .84, 0), (5, .7, 0, .72, 0), (6, .9, 0, 1, 0), (7, .7, 12, .84, 0),
                    (9, .7, 0, .72, 0), (10, .9, 0, 1, 1), (11, .7, 12, .84, 0), (13, .7, 0, .74, 0), (14, .9, 0, 1, 0), (15, .7, 12, .86, 0)]
            if sci:                                         # fewer ghosts, lighter feet
                line = [n for n in line if n[0] not in (1, 9)]
        else:
            line = [(2, 1.1, 0, 1, 1), (3, .8, 12, .84, 0), (6, 1.1, 0, .97, 0), (7, .7, 0, .7, 0), (10, 1.1, 0, 1, 1), (11, .8, 12, .84, 0), (14, 1.0, 0, .95, 0), (15, .7, 12, .8, 0)]
        for x, ln, iv, v, bo in line:
            if brk(b, x) or (b == 7 and x >= 8):
                continue
            m = (r1 if x < 8 else r2) + iv
            t, d = s.t(b, x) + h.ms(.7), s.dur(b, x, ln) * .88
            s.add("bass", GW.stomp(m, d, v, boing=5.0 if bo else 0, bright=.6, glide_from=m - 1 if x == 6 else None), t)
            s.note("bass", t, m, d, v)
        # ------------------------------------------------------------ the hook
        for k, ((x, ln), m) in enumerate(zip(ST, CELL[c])):
            t, d, v = s.t(b, x) + h.ms(.9), s.dur(b, x, ln), VEL[k] * h.v(.96, 1.03)
            if brk(b, x):
                continue
            up = 12 if peak or prs or sci else 0
            q = low and not fill                            # question low, answer high
            if q:
                up = 0 if x < 8 else 0
            s.add("lead", Z.balafon(m + up, d, v * (.8 if q and x < 8 else 1), seed=b * 16 + k), t, pan=-.1)
            s.note("lead", t, m + up, d, v)
            if not (sci or (q and x >= 8)):
                s.add("clar", K.clarinet_s(m - (12 if q else 0), d * (.9 if ln == 2 else .8), v, idx=b * 8 + k), t, pan=.18)
                s.add("bsn", A.bsn(m - 12 if m - 12 >= 55 else m, d * .6, v, idx=b * 8 + k), t, pan=-.28)
            if (push and not (q and x >= 8)):               # the leap slides up like a head tilting too far
                s.add("saw", SS.moog_lead(m - (12 if q else 0), d * .85, v, glide=CELL[c][1] - (12 if q else 0) if k == 2 else None, glide_t=.05, bright=.9, res=.4, seed=k), t, pan=.05)
            if peak or sci or (q and x >= 8):
                s.add("pizz", A.pizz(m if not q else m - 12, d, v, idx=k), t, pan=.35)
            if sci:                                         # the same comb as a small clockwork: curiosity, not comfort
                s.add("box", P.mbox(m + 12, d, v * .9, seed=b * 9 + k), t, pan=.12)
            if S == "release" and k in (2, 3, 5, 6):        # a third above, on the long notes only
                iv = {75: 3, 74: 3, 77: 4, 76: 3, 78: 3, 80: 3}.get(m, 3)
                s.add("harm", Z.balafon(m + 12 + iv, d, v * .7, seed=b * 16 + k + 7), t, pan=.4)
        # ------------------------------------------------------------ countermelody: a real woman's open vowel, far behind
        if S in ("voices", "release") or b in (20, 21):
            line = {"Am": ((0, 5.5, 60, None), (6, 3, 63, 62), (10, 5, 62, None)), "Bb": ((0, 5.5, 62, None), (6, 3, 65, 64), (10, 5, 64, None)),
                    "Am2": ((0, 5.5, 64, None), (6, 3, 63, 64), (10, 5, 60, None)), "E7": ((0, 5.5, 62, None), (6, 3, 65, 64), (10, 5, 59, None)),
                    "A7": ((0, 7, 61, None), (8, 7, 64, 62)), "E7F": ((0, 7, 62, None), (8, 6, 59, 60))}[c]
            for x, ln, m, g in line:
                s.add("vox_ooh", P.ooh(m, s.dur(b, x, int(ln)) * .95, .9, glide_from=g), s.t(b, x) - .02, pan=-.35 if b % 2 else .35)
                s.note("ooh", s.t(b, x), m, .3, .8)
        # ------------------------------------------------------------ the door answers
        if b < 7 or (b > 7 and b not in (12, 16, 21, 25, 26, 30)):
            for x, v, tn in ((12, .8, 0), (13, .72, 0), (14, 1.0, -2 if b % 2 else 1)):
                s.add("knock", P.knock(v * (.8 if sci else 1) * h.v(.97, 1.02), idx=b * 3 + x, tune=tn), s.t(b, x), pan=(-.35, .35)[b % 2])
                s.cue(s.t(b, x), "KNOCK", "door", 2 if x == 14 else 1)
        if (push and b < 7) or (push and b > 7 and not fill):
            root = {"A": 45, "B": 46, "E": 40, "D": 38}[CH.get(c, c)[0]]
            seq = ((7, 1, .8, root), (15, 3, 1.0, root)) if b % 2 == 0 else ((5, 4, .7, root), (7, 1, .85, root), (15, 3, 1.0, root - 2 if root > 42 else root))
            for x, k, v, m in seq:
                if not brk(b, x):
                    s.add("vox_ha", P.near(P.ha(k, m, v), (-.3, .3)[x > 8]), s.t(b, x) - .008)
                    s.cue(s.t(b, x), "SHADOW", "huh", 2)
        if b in (1, 3, 5):
            s.add("breath", P.near(P.breath("min1" if b != 5 else "min2", .9, .22), (-.95, .95)[b == 3]), s.t(b, 11))
        if fill:                                            # turnaround: a snare and frame roll that climbs into the next section
            for i, x in enumerate(range(8, 16)):
                s.add("snare", I.snare_layer(.35 + .07 * i, idx=x, length=.1), s.t(b, x))
            for x in (12, 13, 14):
                s.add("log", GW.perc("log_lo", .8 + .1 * (x - 12), idx=x, pitch=(x - 12) * 3, length=.25), s.t(b, x), pan=(x - 13) * .4)
    # ---------------------------------------------------------------- approved bar 4 and bar 8 events
    for x, v in ((12, 1), (13, .85), (14, 1), (15, .9)):
        s.add("knock", P.knock(v, idx=x, tune=-3), s.t(3, x), pan=0)
    s.add("vox_ha", P.ha(2, 40, 1.0, length=.24), s.t(3, 15) - .008)

    def run(b, notes, top=12):
        for k, (x, m) in enumerate(notes):
            t = s.t(b, x)
            v = .74 + .1 * (k % 2 == 0)
            s.add("lead", Z.balafon(m + top, .12, v, seed=500 + k), t, pan=-.1); s.note("lead", t, m + top, .1, v)
            s.add("clar", K.clarinet_s(m, .09, v, idx=k), t, pan=.18)
            s.add("saw", SS.moog_lead(m, .09, v, bright=.9, res=.4), t, pan=.05)
            s.add("pizz", A.pizz(m, .1, v, idx=k), t, pan=.35)
            bm = m - 36 if m - 36 >= 33 else m - 24
            s.add("bass", GW.stomp(bm, .09, 1.0, bright=.7), t); s.note("bass", t, bm, .09, 1.0)
    run(7, ((8, 76), (9, 75), (10, 74), (11, 70), (12, 69), (13, 68), (14, 65)))
    for x, v in ((12, .6), (13, .75), (14, .95)):
        s.add("snare", I.snare_layer(v, idx=x, length=.1), s.t(7, x))
    s.add("knock", P.knock(1.0, idx=1, tune=-3), s.t(7, 15), pan=0)
    for b in (0, 4, 8, 13, 17, 22, 27, 31):
        s.add("crash", I.crash(.8, b, length=1.0), s.t(b, 0))
        s.add("boom", I.sub_boom(.8, decay=.2, length=.55), s.t(b, 0))
    # the entrance of the figure (bar 9): the approved final chord and the low voice
    for m in (69, 75, 81):
        s.add("lead", Z.balafon(m, .4, .8, seed=m), s.t(8, 0), pan=-.1)
    s.add("vox_ha", P.ha(2, 33, 1.0, length=.34), s.t(8, 0) - .008)
    s.cue(s.t(8, 0), "FIGURE", "it is standing there: head tilt", 3)
    s.cue(s.t(4, 0), "DROP", "peak: octave lead, rolling bass", 3)
    # bar 27, second half: only a heart and knuckles, then everything comes back
    for x in (8, 12):
        for d, v in ((0, 1.0), (2, .75)):
            s.add("heart", SS.heartbeat(v, f=56, knock=.5, seed=x + d), s.t(26, x + d))
    for x, v in ((13, .8), (14, .9), (15, 1.0)):
        s.add("knock", P.knock(v, idx=x, tune=-3), s.t(26, x), pan=0)
    s.stop_marks = [(s.t(3, 12), s.t(4, 0)), (s.t(26, 8), s.t(27, 0))]
    s.cue(s.t(27, 0), "DROP", "he can move", 3)
    # ---------------------------------------------------------------- the bedroom, on the grid
    def fol(tr_, y, b, x, side, label):
        s.add(tr_, P.near(y, side), s.t(b, x)); s.cue(s.t(b, x), "ROOM", label, 1)
    # quiet steps on boards: heel on the '&', the other foot answers; they come closer through the section
    for i, (b, x) in enumerate([(6, 2), (6, 10), (7, 2)] + [(b, x) for b in range(8, 13) for x in (2, 10)] + [(b, x) for b in (13, 15, 28, 32) for x in (2, 10)]):
        near_ = .45 + .055 * min(i, 10)
        fol("steps", foley(f"board_{'LR'[i % 2]}{1 + i // 2 % 4}", near_, 70, 5200)[:int(.2 * SR)], b, x, (.75 - .12 * min(i, 10)) * (1 if i < 13 else -1), "step on boards")
        s.add("steps", P.near(foley(f"step{1 + i % 6}", near_ * .8), .3), s.t(b, x) + .01)
    for b, x, n, sd in ((2, 14, "creak1", -.6), (5, 6, "creak2", .7), (7, 6, "creak_low", .8), (11, 6, "creak1", .5), (14, 6, "creak2", -.7), (16, 6, "creak_low", .4),
                        (17, 2, "creak_low", -.3), (19, 6, "creak1", .5), (20, 14, "creak2", -.4), (28, 6, "creak2", .6), (32, 14, "creak1", -.6)):
        fol("creak", foley(n, 1.0, 180, 5200), b, x, sd, "wood creaks")
    for i, (b, x) in enumerate([(3, 14), (5, 0), (12, 4), (17, 0), (17, 8), (18, 4), (19, 0), (20, 8), (21, 4), (27, 0), (27, 6), (31, 4)]):
        fol("cloth", foley(f"mattress{1 + i % 4}", 1.0, 90, 3800), b, x, (-.4, .4)[i % 2], "mattress")
    for b in range(4, 34):                                   # breathing: in on beat 2, out on beat 4 of every second bar
        if b % 2 == 0 and b not in (26,):
            s.add("breath", P.near(P.breath(f"fin{1 + b // 2 % 3}", .7, .34), -.5), s.t(b, 5))
            s.add("breath", P.near(P.breath(f"fout{1 + b // 2 % 4}", .6, .4), .5), s.t(b, 13))
    for b in list(range(5, 8)) + list(range(17, 22)) + [24, 25]:   # a heart under the bass: lub on the 'e', dub two 16ths later
        for x in (1, 9):
            s.add("heart", SS.heartbeat(.75, f=58, knock=.45, seed=b), s.t(b, x)); s.add("heart", SS.heartbeat(.5, f=66, knock=.4, seed=b + 1), s.t(b, x + 2))
    for b, x, tk, sd in ((5, 11, "F_dont_move", -.95), (9, 10, "F_its_here", .95), (11, 10, "F_look_at_me", -.95), (14, 10, "F_behind_you", .95), (16, 9, "F_wake_up", -.95),
                         (18, 10, "F_dont_move", .95), (21, 1, "F_its_here", -.95), (26, 9, "F_wake_up", 0), (30, 10, "F_behind_you", -.95), (33, 1, "F_dont_move", .95)):
        y, on = whisper(tk)
        s.add("vox_whisper", P.near(y, sd) if sd else np.stack([y, y], 1), s.t(b, x) - on + .02)
        s.cue(s.t(b, x), "WHISPER", tk, 3)
    # the last bar breathes in, so that bar 1 of the next play lands on it
    s.add("breath", P.near(P.breath("flong1", 1.0, .8, rev=True), .3), s.t(33, 16) - .8)
    s.final_t = s.t(33, 14)
    A.level(s, crest={"kick": 17, "bass": 12, "clap": 15, "snare": 14, "wood": 14, "knock": 16, "log": 15, "frame": 15, "breath": 13})
    return s


MIX = dict(M0)
MIX.update({
    "harm": dict(g=-7.0, room=-15, plate=-18, hp=300, lp=9000, degrit=6),
    "box": dict(g=-7.0, room=-15, plate=-16, hp=400, lp=8000, degrit=6),
    "vox_ooh": dict(g=-0.5, plate=-9, dly=-20, hp=180, eq=((1000, .8, 1.5), (300, 1.0, -1.0))),
    "vox_whisper": dict(g=-2.5, plate=-20, hp=300, eq=((3200, .8, 3.0), (7500, .8, 2.0))),
    "steps": dict(g=-5.5, room=-14, hp=70, eq=((220, 1.0, 2.0), (2200, .9, 2.0))),
    "creak": dict(g=-9.0, room=-13, hp=180, lp=5500, eq=((1600, .8, 2.0),)),
    "cloth": dict(g=-8.0, room=-16, hp=90, lp=4500, eq=((1400, .8, 2.0),)),
    "heart": dict(g=-8.0, hp=40, sc=6.0, rel=.08),
})
