"""HOOK C — DOPAMINE RUSH · 132 BPM · B♭ major, IV–V–iii–vi then the borrowed ♭VI–♭VII–I.

A funky bending lead sings a two-bar tune that steps down in sequence (the bittersweet part is the iii–vi
turn and the G♭maj7 that arrives after a breath of silence).  Miniature switches: a bell-pluck run takes over
half a bar, the lead gets 'stuck' and stutters upward, the band vanishes for an eighth note and lands on the
wrong-but-right chord, and the last beat is one long upward bend into the hit.
"""
import numpy as np
import adhd_synth as Y_
from adhd_mix import Song, N, play, finish, delay_st, chorus, verb, duck, HALL, PLATE, ROOM

BARS = ["Ebmaj9", "F", "Dm7", "Gm7", "Ebmaj9", "F", "Gbmaj7", "Ab"]
ROOT = {"Ebmaj9": 39, "F": 41, "Dm7": 38, "Gm7": 31, "Gbmaj7": 42, "Ab": 32, "Bb": 34}
CH = {"Ebmaj9": [55, 58, 62, 65], "F": [57, 60, 65, 67], "Dm7": [53, 57, 60, 62], "Gm7": [53, 58, 62, 67],
      "Gbmaj7": [53, 58, 61, 66], "Ab": [56, 58, 60, 63], "Bb": [53, 58, 60, 62, 65]}


def render(outdir):
    S = Song("ADHD_HOOK_C_DOPAMINE_RUSH", "Dopamine Rush", 132,
             "Bb major: Ebmaj9 - F - Dm7 - Gm7 | Ebmaj9 - F - Gbmaj7 - Ab -> Bb", swing=0.56, seed=132)
    r = S.rng
    sc = dict(scoop=(-2.0, 0.08))
    vb = dict(vib=(5.8, 0.28, 0.16))

    # ------------------------------------------------------------------ the lead
    L = [
        (0, 0, "Bb5", 2, 1.0), (0, 2, "G5", 1, .8), (0, 3, "Bb5", 2, .95), (0, 5, "D6", 2, 1.0, sc), (0, 7, "C6", 1, .85),
        (0, 8, "Bb5", 3, .95), (0, 11, "G5", 1, .8), (0, 12, "F5", 2, .9), (0, 14, "G5", 2, .9),
        (1, 0, "A5", 2, 1.0), (1, 2, "F5", 1, .8), (1, 3, "A5", 2, .95), (1, 5, "C6", 2, 1.0, sc), (1, 7, "Bb5", 1, .85),
        (1, 8, "A5", 3, .95), (1, 11, "F5", 1, .8), (1, 12, "C6", 2, 1.0, dict(fall=(-3.0, 0.13))), (1, 14, "A5", 2, .9),
        (2, 0, "F5", 2, 1.0), (2, 2, "D5", 1, .8), (2, 3, "F5", 2, .95), (2, 5, "A5", 2, 1.0, sc), (2, 7, "G5", 1, .85),
        (2, 8, "F5", 2, .95), (2, 10, "D5", 1, .8), (2, 11, "F5", 1, .85), (2, 12, "A5", 2, .92), (2, 14, "C6", 2, .97),
        (3, 0, "D6", 4, 1.0, dict(scoop=(-4.0, 0.13), **vb)), (3, 4, "Bb5", 2, .9), (3, 6, "G5", 1, .85), (3, 7, "Bb5", 1, .9),
        (4, 0, "Bb5", 2, 1.0), (4, 2, "G5", 1, .8), (4, 3, "Bb5", 2, .95), (4, 5, "D6", 2, 1.0, sc), (4, 7, "C6", 1, .85),
        (4, 8, "Bb5", 1, .95),
        (5, 0, "A5", 2, 1.0), (5, 2, "F5", 1, .8), (5, 3, "A5", 2, .95), (5, 5, "C6", 2, 1.0, sc), (5, 7, "Bb5", 1, .85),
        (5, 8, "A5", 3, .95), (5, 11, "F5", 1, .8), (5, 12, "C6", 1, .9), (5, 13, "D6", 1, .93), (5, 14, "Eb6", 1, .96),
        (5, 15, "F6", 1, 1.0),
        (6, 0, "Db6", 3, 1.0, dict(scoop=(1.0, 0.1), **vb)), (6, 3, "Bb5", 2, .9), (6, 5, "F5", 2, .9), (6, 7, "Ab5", 1, .85),
        (6, 8, "Bb5", 3, .95), (6, 11, "Db6", 1, .9), (6, 12, "F6", 4, 1.0, dict(scoop=(-2.0, 0.09), **vb)),
        (7, 0, "Eb6", 3, 1.0), (7, 3, "C6", 2, .9), (7, 5, "Ab5", 1, .85), (7, 6, "C6", 2, .9), (7, 8, "Eb6", 2, .95),
        (7, 10, "F6", 2, 1.0, sc), (7, 12, "C6", 4.2, 1.0, dict(fall=(2.0, 0.40))),        # one long bend up into the hit
        (8, 0, "D6", 4, 1.0, vb),
    ]
    play(S, "lead", Y_.lead, L, log="lead", legato=0.94)
    play(S, "whistle", Y_.whistle, [e for e in L if e[0] >= 4 or (e[0] == 3 and e[1] == 0)], transpose=12, legato=0.94)

    # ------------------------------------------------------------------ miniature switches (bell-pluck)
    run = [(3, 8 + i, n, 1.4, .75 + .03 * i) for i, n in enumerate(["G6", "D6", "Bb5", "G5", "A5", "Bb5", "C6", "D6"])]
    stut = [(4, 9 + i, n, 1.0, .7 + .05 * i) for i, n in enumerate(["G5", "G5", "Bb5", "Bb5", "D6", "D6", "F6"])]
    tag = [(8, 0, "Bb6", 3, .8), (8, 2, "F6", 2, .5), (8, 3, "Bb6", 2, .45)]
    for ev, lg in ((run, "switch_run"), (stut, "switch_stutter"), (tag, None)):
        play(S, "pluck", Y_.pluck, ev, log=lg, bright=1.1, decay=0.12)
        play(S, "pluck", Y_.bell, ev, g=0.7, legato=1.0)
    # sparkle answers in the lead's gaps
    play(S, "pluck", Y_.bell, [(0, 15, "D7", 1.5, .4), (1, 10, "C7", 1.5, .35), (2, 15.5, "F6", 1, .35), (6, 10, "F6", 1.5, .4),
                               (6, 15, "Ab6", 1.5, .4), (7, 9, "Eb7", 1.5, .4)], legato=1.0)

    # ------------------------------------------------------------------ keys: syncopated e-piano + saw stabs
    for b in range(8):
        c = CH[BARS[b]]
        hits = [(0, 2, .9), (3, 2, .85), (7, 2, .9), (10, 2, .85), (14, 1.5, .8)]
        if b == 5: hits = hits[:4]
        if b == 7: hits = hits[:4]
        for st, ln, v in hits:
            S.add("keys", Y_.epiano(c, S.d(ln), v, r), b, st)
            S.add("keys", Y_.epiano([m + 12 for m in c[1:]], S.d(ln), v * .5, r), b, st)
            if st in (3, 10):
                S.add("stab", Y_.stab([m + 12 for m in c], S.d(1.6), v, r, cutoff=3600), b, st)
    S.add("keys", Y_.epiano(CH["Bb"], S.d(4), 1.0, r), 8, 0)
    S.add("stab", Y_.stab(CH["Bb"] + [70, 74], S.d(4), 1.0, r, cutoff=5000, decay=0.4, sustain=.4), 8, 0)

    # ------------------------------------------------------------------ funk bass
    def bass(b, step, m, ln=0.8, v=0.85, gl=None, pop=False):
        S.add("bass", Y_.bass_funk(m, S.d(ln), v, r, glide=gl, pop=pop), b, step)
        S.note("bass", b, step, m)
    for b in range(8):
        rt = ROOT[BARS[b]]; nx = ROOT[BARS[b + 1]] if b < 7 else ROOT["Bb"]
        hi = rt + 12 if rt < 40 else rt + 12
        bass(b, 0, rt, 1.6, .95)
        bass(b, 3, hi, .8, .9, gl=(hi - 2, 0.035), pop=True)
        bass(b, 6, rt, .8, .85)
        bass(b, 7, rt, .6, .65)
        if b == 7: 
            bass(b, 10, hi, .8, .9, gl=(hi - 2, 0.035), pop=True); break
        bass(b, 10, hi, .8, .9, gl=(hi - 2, 0.035), pop=True)
        bass(b, 11, rt + 7, .7, .7)
        bass(b, 13, rt, .8, .8)
        if b == 5: continue                                   # the breath before Gbmaj7
        up = nx > rt or (nx < rt - 6)
        a1, a2 = (nx - 2, nx - 1) if up else (nx + 2, nx + 1)
        if a1 < 30: a1 += 12; a2 += 12
        bass(b, 14, a1, .8, .8); bass(b, 15, a2, .85, .85, gl=(a1, 0.03))
    bass(8, 0, 34, 4, 1.0)

    # ------------------------------------------------------------------ drums
    for b in range(8):
        ks = [0, 4, 8, 12] if b != 7 else [0, 4, 8]
        if b in (1, 3): ks += [15]
        for st in ks:
            S.kicks.append(S.t(b, st))
            S.add("kick", Y_.kick(1.0 if st % 4 == 0 else .7, r, tail=51, punch=.9, decay=0.14, click=.2), b, st)
        for st in ([4, 12] if b != 7 else [4]):
            S.add("clap", Y_.clap(1.0, r, tail=0.085), b, st)
            S.add("clap", Y_.snare(.45, r, tone=215), b, st)
        for st in range(16):
            if (b == 7 and st >= 12) or (b == 5 and st >= 14): break
            if st % 4 == 2:
                S.add("hats", Y_.hat(.9, r, open_=True, dec=0.085), b, st, p=0.28)
            elif st % 2 == 1:
                S.add("hats", Y_.hat(.45 if st % 4 == 1 else .6, r), b, st, p=0.28)
            S.add("hats", Y_.shaker(.55 if st % 2 else .32, r), b, st, p=-.38, dt=r.uniform(0, 0.003))
        pat = ((2, 330, 0), (5, 247, 0), (7, 330, 1), (10, 247, 0), (13, 330, 0), (15, 370, 1)) if b % 2 == 0 else \
              ((2, 330, 0), (3, 330, 0), (7, 247, 1), (9, 330, 0), (13, 247, 0), (14, 330, 0))
        for st, f, sl in pat:
            if (b == 7 and st >= 12) or (b == 5 and st >= 14): continue
            S.add("perc", Y_.conga(.8, r, f, bool(sl)), b, st, p=-.35 if f < 300 else .4)
    for b, st, nt in ((0, 9, "Bb6"), (1, 9, "A6"), (2, 9, "A6"), (2, 13, "D7"), (4, 7.5, "Bb6"), (6, 6, "F6"), (6, 9, "Db7"), (7, 7, "Eb7")):
        S.add("perc", Y_.blip(N(nt), .6, r, drop=5), b, st, p=r.uniform(-.5, .5))
    for i, st in enumerate((13, 14, 15)):                                   # fill into bar 5
        S.add("clap", Y_.snare(.45 + .15 * i, r, tone=215, tail=0.05), 3, st, p=-.1 + .1 * i)
    S.add("perc", Y_.tom(.9, r, 156), 3, 14, p=-.3); S.add("perc", Y_.tom(.9, r, 117), 3, 15, p=.3)
    for st in (10, 11): S.add("clap", Y_.snare(.6, r, tone=215, tail=0.05), 7, st, p=.1)
    S.add("fx", Y_.swell(S.d(2), 1.0, r), 5, 14)
    S.add("fx", Y_.swell(S.d(4), 1.0, r, 400, 4500), 7, 12)
    S.add("fx", Y_.zap(.7, r, 2800, 300, 0.1), 4, 8.5)
    for b, v in ((0, .8), (4, .8), (6, 1.0), (8, 1.0)):
        S.add("fx", Y_.splash(v, r), b, 0)
    S.kicks.append(S.t(8, 0))
    S.add("kick", Y_.kick(1.0, r, tail=51, length=0.42, decay=0.2, punch=.9), 8, 0)
    S.add("clap", Y_.clap(.8, r, tail=0.12), 8, 0)

    # ------------------------------------------------------------------ mix
    st = S.stems
    d3, d2 = S.d(3), S.d(2)
    st["lead"] = chorus(st["lead"], mix=.28)
    st["lead"] = st["lead"] + delay_st(st["lead"], d3, d2, fb=.3, mix=.16, lp=4000) + verb(st["lead"], PLATE, .16)
    st["whistle"] = st["whistle"] + delay_st(st["whistle"], d3, d3, fb=.3, mix=.2) + verb(st["whistle"], HALL, .3)
    st["pluck"] = st["pluck"] + delay_st(st["pluck"], d2, d3, fb=.38, mix=.28, lp=5500) + verb(st["pluck"], HALL, .2)
    st["keys"] = duck(chorus(st["keys"], mix=.3) + verb(st["keys"], PLATE, .14), S.kicks, 3.5)
    st["stab"] = duck(chorus(st["stab"], mix=.3) + verb(st["stab"], PLATE, .2), S.kicks, 5)
    st["bass"] = duck(st["bass"], S.kicks, 4.5, release=0.09)
    st["clap"] = st["clap"] + verb(st["clap"], PLATE, .18, hp=600)
    st["perc"] = st["perc"] + verb(st["perc"], ROOM, .22)
    st["fx"] = st["fx"] + verb(st["fx"], HALL, .25)

    S.cue(0, 0, "lead tune from the first sample (scooped D6 on the 'and' of 2), funk bass + four on the floor")
    S.cue(1, 0, "the tune steps down in sequence; fall-off bend at the end")
    S.cue(2, 0, "bittersweet turn: Dm7")
    S.cue(3, 0, "long scooped D6 over Gm7")
    S.cue(3, 8, "SWITCH: bell-pluck run takes the second half of the bar")
    S.cue(4, 0, "tune returns with a whistle octave")
    S.cue(4, 9, "SWITCH: the lead gets stuck - plucks stutter upward")
    S.cue(5, 12, "rising 16ths, then an eighth-note of silence")
    S.cue(6, 0, "SURPRISE: lands on Gbmaj7 (borrowed bVI) with a splash")
    S.cue(7, 0, "Ab (bVII): the lift")
    S.cue(7, 12, "band stops, lead bends up a whole tone into the hit")
    S.cue(8, 0, "final hit Bb(add9), pluck tag")
    T = dict(kick=-15.0, bass=-17.0, lead=-15.0, whistle=-23.5, pluck=-19.5, keys=-20.5, stab=-24.0, clap=-21.0,
             hats=-27.0, perc=-25.0, fx=-28.5)
    meta = dict(chords_per_bar=BARS + ["Bb add9 (hit)"])
    return finish(S, outdir, T, meta)


if __name__ == "__main__":
    import sys
    render(sys.argv[1] if len(sys.argv) > 1 else "..")
