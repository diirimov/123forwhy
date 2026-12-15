"""HOOK B — THE OVERACTIVE MIND · 140 BPM · F minor with a restless #4 (B natural) and a Neapolitan G♭.

A slow, mysterious dotted-rhythm melody (one note every 3 sixteenths) rides on top of 16th-note arpeggios that
cycle in sixes, so the accents keep sliding against the four-on-the-floor kick: the body dances on 4, the mind
runs in 3.  A desk plays percussion: a clock ticks on the off-beats, a keyboard types under every long note,
a pen clicks.  Before the last hit everything stops except the clock, which speeds up.
"""
import numpy as np
import adhd_synth as Y_
from adhd_mix import Song, N, play, finish, delay_st, chorus, verb, duck, HALL, PLATE, ROOM

BARS = ["Fm", "Fm", "Db", "Bdim", "Fm", "Fm", "Gb", "C7b9"]
ROOT = {"Fm": 41, "Db": 37, "Bdim": 35, "Gb": 42, "C7b9": 36}
ARP = {"Fm": [65, 68, 72, 77, 72, 68], "Db": [61, 65, 68, 73, 68, 65], "Bdim": [59, 62, 65, 68, 65, 62],
       "Gb": [66, 70, 73, 78, 73, 70], "C7b9": [60, 64, 67, 70, 73, 70]}
PAD = {"Fm": [53, 56, 60, 67], "Db": [53, 56, 61, 65], "Bdim": [53, 56, 59, 62], "Gb": [54, 58, 61, 65],
       "C7b9": [52, 55, 58, 61]}


def render(outdir):
    S = Song("ADHD_HOOK_B_OVERACTIVE_MIND", "The Overactive Mind", 140,
             "F minor with #4 (B natural), Neapolitan Gb, C7b9", swing=0.5, seed=140)
    r = S.rng
    vb = dict(vib=(5.6, 0.25, 0.14))

    # ------------------------------------------------------------------ the melody (hollow lead)
    M = [
        (0, 0, "C5", 3, 1.0), (0, 3, "Ab4", 3, .9), (0, 6, "B4", 3, .95), (0, 9, "C5", 3, .9), (0, 12, "F5", 4, 1.0, vb),
        (1, 0, "Eb5", 3, 1.0), (1, 3, "Db5", 3, .9), (1, 6, "C5", 3, .9), (1, 9, "Ab4", 3, .9), (1, 12, "B4", 2, 1.0), (1, 14, "C5", 2, .95),
        (2, 0, "Db5", 3, 1.0), (2, 3, "Ab4", 3, .9), (2, 6, "C5", 3, .95), (2, 9, "Db5", 3, .9), (2, 12, "Ab5", 4, 1.0, vb),
        (3, 0, "F5", 3, 1.0), (3, 3, "D5", 3, .95), (3, 6, "B4", 3, .95), (3, 9, "Ab4", 3, .9), (3, 12, "G4", 2, .9),
        (3, 14, "E4", 2, .95),
        (4, 0, "C5", 3, 1.0), (4, 3, "Ab4", 3, .9), (4, 6, "B4", 3, .95), (4, 9, "C5", 3, .9), (4, 12, "F5", 4, 1.0, vb),
        (5, 0, "Eb5", 3, 1.0), (5, 3, "Db5", 3, .9), (5, 6, "C5", 2, .9),
        (6, 0, "Db5", 3, 1.0), (6, 3, "Bb4", 3, .9), (6, 6, "Db5", 3, .95), (6, 9, "Gb5", 3, 1.0), (6, 12, "F5", 4, 1.0, vb),
        (7, 0, "E5", 3, 1.0), (7, 3, "G5", 3, 1.0), (7, 6, "Bb5", 3, 1.0), (7, 9, "Db6", 3, 1.0),
        (8, 0, "F5", 7, 1.0, vb),
    ]
    prev = None; Mg = []
    for e in M:                                    # 40 ms portamento between consecutive notes
        o = dict(e[5]) if len(e) > 5 else {}
        if prev is not None and (e[0] * 16 + e[1]) - (prev[0] * 16 + prev[1] + prev[3]) <= 0:
            o["glide_from"] = prev[2]
        Mg.append(e[:5] + (o,)); prev = e
    play(S, "lead", Y_.hollow, Mg, log="lead", legato=0.97)
    play(S, "lead", Y_.hollow, [e for e in Mg if e[0] >= 4], g=0.25, transpose=-12)       # weight in part 2
    play(S, "bell", Y_.bell, [e[:5] for e in M if e[0] >= 4], transpose=12, g=0.8, legato=1.0)
    play(S, "bell", Y_.bell, [(b, s, n, 4, .5) for b, s, n in ((0, 12, "F6"), (1, 14, "C6"), (2, 12, "Ab6"))], legato=1.0)

    # ------------------------------------------------------------------ racing arpeggios (cycle of 6 over 16)
    def arp(b, step, m, v, bright, ln=0.8):
        S.add("arp", Y_.pluck(m, S.d(ln), v, r, bright=bright, decay=0.09, rel=0.06), b, step,
              p=0.38 if int(step * 2) % 2 == 0 and int(step) % 2 == 0 else -0.38)
        S.note("arp", b, step, m)
    for b in range(8):
        cyc = ARP[BARS[b]]
        c7 = ARP["C7b9"]
        br = 0.55 + 0.4 * (b / 7) + 0.15 * np.sin(np.pi * b / 2)
        for st in range(16):
            if b == 7 and st >= 12: break
            if b == 5 and st >= 8: break
            if b in (4, 6) and st >= 14: break
            acc = st % 3 == 0
            m = c7[st % 6] if (b == 3 and st >= 12) else cyc[st % 6]       # bar 4 turns to C7b9 on beat 4
            arp(b, st, m, 0.92 if acc else 0.68, br * (1.1 if acc else 0.92))
            if b >= 4 and acc:
                arp(b, st, m + 12, 0.5, br)
    for b, notes in ((4, [72, 77, 80, 84]), (6, [73, 78, 82, 85])):            # 32nd-note bursts
        for i, m in enumerate(notes):
            arp(b, 14 + i * 0.5, m, 0.75 + 0.08 * i, 1.2, ln=0.45)
    for i, m in enumerate([77, 76, 75, 74, 73, 72, 71, 70]):                  # INTERRUPT: chromatic slide
        arp(5, 8 + i, m, 1.0, 1.25); arp(5, 8 + i, m + 12, 0.55, 1.1)
        S.note("arp_run", 5, 8 + i, m)

    # ------------------------------------------------------------------ dark pad
    for b in range(8):
        ln = 12 if b in (3, 7) else 16
        S.add("pad", Y_.stab(PAD[BARS[b]], S.d(ln), .8, r, cutoff=1500 + 120 * b, decay=1.2, sustain=.7, rel=0.12), b, 0)
        if b == 3:
            S.add("pad", Y_.stab(PAD["C7b9"], S.d(4), .8, r, cutoff=1900, decay=1.2, sustain=.7, rel=0.12), b, 12)
    S.add("pad", Y_.stab([53, 56, 60, 65], S.d(9), 1.0, r, cutoff=2600, decay=0.6, sustain=.4, rel=0.3), 8, 0)

    # ------------------------------------------------------------------ rolling bass
    def bass(b, step, m, ln=0.85, v=0.85, gl=None, op=1.0):
        S.add("bass", Y_.bass_reese(m, S.d(ln), v, r, glide=gl, open_=op), b, step)
        S.note("bass", b, step, m)
    for b in range(8):
        rt = ROOT[BARS[b]]; nx = ROOT[BARS[b + 1]] if b < 7 else 29
        for beat in range(4):
            st = beat * 4
            if b == 7 and beat == 3: break
            if b == 3 and beat == 3: rt = ROOT["C7b9"]
            bass(b, st + 1, rt, .85, .72, op=.6)
            bass(b, st + 2, rt, .85, .85, op=.8)
            m3 = rt + 12
            if st + 3 == 11 and b % 2 == 0: m3 = rt + 10
            if st + 3 == 15: m3 = nx + 1          # Phrygian approach from above
            bass(b, st + 3, m3, .9, 1.0, op=1.2)
    bass(8, 0, 41, 9, 1.0, op=1.0); bass(8, 0, 29, 9, .5, op=.3)

    # ------------------------------------------------------------------ drums
    for b in range(8):
        ks = [0, 4, 8, 12] if b != 7 else [0, 4, 8]
        if b == 3: ks += [14, 15]
        if b == 5: ks += [10]
        for st in ks:
            S.kicks.append(S.t(b, st))
            S.add("kick", Y_.kick(1.0 if st % 4 == 0 else .78, r, tail=49, punch=1.15, decay=0.13, click=.3), b, st)
        for st in ([4, 12] if b != 7 else [4]):
            S.add("clap", Y_.clap(1.0, r, tail=0.06), b, st)
            S.add("clap", Y_.snare(.7, r, tone=185, tail=0.06), b, st)
        if b == 1: S.add("clap", Y_.snare(.4, r, tone=185, tail=0.04), b, 15, p=.15)
        if b == 5:
            for st in (7, 10): S.add("clap", Y_.snare(.6, r, tone=200, tail=0.05), b, st, p=-.15)
        for st in range(16):
            if b == 7 and st >= 12: break
            if st % 4 == 2:
                S.add("hats", Y_.hat(.6, r, open_=True, dec=0.055), b, st, p=0.3)
            elif st % 2 == 1:
                S.add("hats", Y_.hat(.55 if st % 4 == 1 else .7, r, dec=0.02), b, st, p=0.3)
            S.add("hats", Y_.shaker(.5 if st % 2 else .28, r), b, st, p=-.4, dt=r.uniform(0, 0.002))
        for st in ((6, 15) if b % 2 == 0 else (3, 9)):
            if b == 7 and st >= 12: continue
            S.add("perc", Y_.rim(.7, r, 1500), b, st, p=-.35)
    for b, st, f in ((1, 11, 131), (1, 14, 87), (3, 10, 131), (3, 13, 104), (6, 11, 104), (6, 14, 87), (5, 13, 131), (5, 15, 104)):
        S.add("perc", Y_.tom(.9, r, f, dec=0.11), b, st, p=.3 if f > 100 else -.2)
    S.add("fx", Y_.swell(S.d(3), 1.0, r), 3, 13)
    for b in (0, 4, 8):
        S.add("fx", Y_.splash(.8, r, dec=0.5), b, 0)
    S.kicks.append(S.t(8, 0))
    S.add("kick", Y_.kick(1.0, r, tail=49, length=0.6, decay=0.26, punch=1.15), 8, 0)
    S.add("clap", Y_.clap(.8, r, tail=0.12), 8, 0)

    # ------------------------------------------------------------------ the desk: clock, keyboard, pen
    def fol(kind, b, step, v, p):
        x = {"tick": lambda: Y_.tick(v, r), "tock": lambda: Y_.tick(v, r, tock=True), "pen": lambda: Y_.pen_click(v, r),
             "key": lambda: Y_.key(v, r), "space": lambda: Y_.key(v, r, space=True)}[kind]()
        S.add("foley", x, b, step, p=p)
        S.note(kind if kind in ("pen",) else ("clock" if kind in ("tick", "tock") else "keyboard"), b, step, 0)
    for b in range(8):
        for st in (2, 6, 10, 14):
            if b == 7 and st >= 12: break
            fol("tick" if st in (2, 10) else "tock", b, st, .9, -.2)
        if b % 2 == 0:                                   # typing under the melody's long note
            for st in (12, 12.5, 13, 14, 14.5):
                fol("key", b, st, r.uniform(.65, 1.0), r.uniform(.15, .55))
            fol("space", b, 15, 1.0, .35)
        else:
            if b != 7:
                for st in (13, 13.5, 14.5):
                    fol("key", b, st, r.uniform(.6, .9), r.uniform(.15, .55))
            fol("pen", b, 7, 1.0, -.45)
    fol("pen", 5, 15, .9, -.45)
    fol("space", 3, 15.5, 1.0, .35)
    for i, st in enumerate((12, 13, 14, 14.5, 15, 15.34, 15.67)):      # the stop: only the clock, speeding up
        fol("tick" if i % 2 == 0 else "tock", 7, st, 2.6 + 0.25 * i, -.1)
    fol("tock", 8, 4, .9, -.2); fol("tick", 8, 8, .75, -.2)             # ...and it keeps ticking after the hit

    # ------------------------------------------------------------------ mix
    st = S.stems
    d3, d2 = S.d(3), S.d(2)
    st["lead"] = chorus(st["lead"], mix=.25)
    st["lead"] = st["lead"] + delay_st(st["lead"], d3, d3 * 2, fb=.38, mix=.2, lp=3500) + verb(st["lead"], HALL, .2)
    st["bell"] = st["bell"] + delay_st(st["bell"], d3, d2, fb=.4, mix=.3, lp=5500) + verb(st["bell"], HALL, .3)
    st["arp"] = duck(st["arp"] + delay_st(st["arp"], d3, d3, fb=.3, mix=.14, lp=3500) + verb(st["arp"], PLATE, .1), S.kicks, 3)
    st["pad"] = duck(chorus(st["pad"], mix=.4) + verb(st["pad"], HALL, .25), S.kicks, 8, release=0.2)
    st["bass"] = duck(st["bass"], S.kicks, 8, release=0.11)
    st["clap"] = st["clap"] + verb(st["clap"], PLATE, .14, hp=600)
    st["perc"] = st["perc"] + verb(st["perc"], ROOM, .25)
    st["foley"] = st["foley"] + verb(st["foley"], ROOM, .3, hp=500)
    st["fx"] = st["fx"] + verb(st["fx"], HALL, .25)

    S.cue(0, 0, "melody starts on the first sample (dotted rhythm) over racing 16th arpeggios")
    S.cue(0, 12, "keyboard types under the long note (every odd bar); clock ticks on the off-beats")
    S.cue(1, 7, "pen click; melody hangs on the tritone B natural")
    S.cue(2, 0, "answer phrase, Db")
    S.cue(3, 0, "falling diminished line; double kick + space bar into bar 5")
    S.cue(4, 0, "melody returns doubled by glass bell, arpeggio opens up an octave")
    S.cue(4, 14, "32nd-note arpeggio burst")
    S.cue(5, 8, "INTERRUPT: melody cut off by a chromatic arpeggio slide, displaced snares")
    S.cue(6, 0, "Neapolitan Gb: the thought changes colour")
    S.cue(7, 0, "rising C7b9 line")
    S.cue(7, 12, "STOP: everything cuts, only the clock, accelerating")
    S.cue(8, 0, "final hit Fm; the clock keeps ticking")
    T = dict(kick=-15.0, bass=-17.0, lead=-15.5, bell=-21.5, arp=-19.5, pad=-26.0, clap=-20.0, hats=-26.5,
             perc=-25.0, foley=-21.5, fx=-28.5)
    meta = dict(chords_per_bar=["Fm", "Fm", "Db", "Bdim | C7b9 (beat 4)", "Fm", "Fm", "Gb", "C7b9", "Fm (hit)"])
    return finish(S, outdir, T, meta, caps=dict(foley=-7.0))


if __name__ == "__main__":
    import sys
    render(sys.argv[1] if len(sys.argv) > 1 else "..")
