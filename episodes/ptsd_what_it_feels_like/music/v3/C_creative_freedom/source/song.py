"""PTSD V3-C  "THE FLINCH" -- REVISION 2 (18.0 s prototype). Draft 1 (G minor lullaby) is kept in ../draft1/.

123 BPM, 4/4, 16th swing 0.575, C minor, lament bass C-Bb-Ab-G (Cm | Cm/Bb | Abmaj7 | G with b9), 9 bars of 1.951 s.

  bar 1-4  (0.00-7.80 s)   STATEMENT  lament from sample 0: breathy flute leads, kalimba doubles at pitch; soft round
                           afro kick tuned to C, conga opens on 6/14 from bar 1. Bar 4 beat 3 = THE FLINCH: total stop,
                           only the kalimba's Ab (b9 over G) rings; beat 4 restarts with a lub-dub kick + bongo fill.
  bar 5-8  (7.80-15.61 s)  DROP       full band: low flute an octave under the lead, cello answer line, tambourine,
                           skip kicks, busier congas; bar 7 climbs to Ab5; bar 8 flinches again.
  bar 9    (15.61-18.0 s)  FINAL HIT  C minor hit, natural ring-out, last 0.25 s faded.

python3 song.py            -> ../../PTSD_MUSIC_V3_C_CREATIVE_FREEDOM.wav (+ ../PTSD_V3_C_BEATS.json)
"""
import os, sys, json
import numpy as np
from dsp import SR
import eng as E
from eng import n
import samples as S

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
FINAL = os.path.join(ROOT, "..", "PTSD_MUSIC_V3_C_CREATIVE_FREEDOM.wav")
DUR = 18.0
CLK = E.Clock(123, 0.575)          # Revision 2: 123 BPM, swing 0.575 (was 120 / 0.54)
T = CLK.t

# Revision 2: C minor, descending lament bass C - Bb - Ab - G (i | i/b7 | VImaj7 | V b9)
CHORDS = ["Cm", "Cm/Bb", "Abmaj7", "G", "Cm", "Cm/Bb", "Abmaj7", "G", "Cm"]
BASS = {"Cm": ("C2", "G1"), "Cm/Bb": ("Bb1", "F1"), "Abmaj7": ("Ab1", "Eb2"), "G": ("G1", "D2")}
PAD = {"Cm": ["G3", "C4", "Eb4"], "Cm/Bb": ["G3", "Bb3", "Eb4"], "Abmaj7": ["G3", "C4", "Eb4"],
       "G": ["G3", "B3", "D4"]}

# ---- THE LAMENT (flute leads; kalimba doubles at the same pitch as a colour). (16th step, length, note)
CALL = [(0, 2, "G4"), (2, 6, "C5"), (8, 2, "Bb4"), (10, 2, "Ab4"), (12, 4, "G4")]     # Cm     rise a 4th, sink
CALL_B = [(0, 6, "Eb5"), (6, 2, "D5"), (8, 8, "C5")]                                   # Cm/Bb  reach, settle
ANSW = [(2, 2, "Ab4"), (4, 2, "C5"), (6, 6, "G5"), (12, 4, "F5")]                      # Abmaj7 breath, leap to maj7
FLINCH = [(0, 2, "Eb5"), (2, 2, "D5"), (4, 4, "Ab4"), (12, 4, "B4")]                   # G      b9 Ab rings into the stop
CLIMB = [(2, 2, "C5"), (4, 2, "Eb5"), (6, 6, "Ab5"), (12, 4, "G5")]                    # Abmaj7 drop: climb to Ab5
MELODY = [CALL, CALL_B, ANSW, FLINCH, CALL, CALL_B, CLIMB, FLINCH]

# ---- low bowed answer line in the drop (cello model): follows the lament bass an octave+ up
CELLO = {4: [(0, 16, "G3")], 5: [(0, 8, "G3"), (8, 8, "F3")], 6: [(0, 8, "Eb3"), (8, 8, "C4")],
         7: [(0, 8, "D4")]}
HARP_ANS = {}

STOP = (8, 12)          # the flinch: beat 3 of bars 4 and 8


def build(seed=11):
    song = E.Song(DUR + 0.5, seed=seed)
    tr = song.track
    tr("kick", lvl=-12.0, duck=0)
    tr("bass", lvl=-13.5, duck=8.0)
    tr("clap", lvl=-22.5, send=(-14, -10), duck=0)
    tr("shaker", lvl=-25.5, pan=0.35, lp=9000)
    tr("conga", lvl=-19.5, pan=-0.25, send=(None, -14))
    tr("bongo", lvl=-24.0, pan=0.3, send=(None, -14))
    tr("tamb", lvl=-28.0, pan=0.45, lp=9000)
    tr("kalimba", lvl=-19.0, pan=0.15, send=(-12, None), hp=180)
    tr("flute", lvl=-15.0, pan=-0.05, send=(-11, None), hp=200)
    tr("flute_lo", lvl=-20.0, pan=-0.2, send=(-10, None), hp=130)
    tr("cello", lvl=-19.0, pan=-0.3, send=(-10, None), hp=90)
    tr("harp", lvl=-18.5, pan=-0.2, send=(-12, None), hp=120)
    tr("pad", lvl=-26.0, send=(-8, None), hp=220)
    rng = song.rng
    hit_i = [0]

    def ph(trk, bar, s, name, v, pan=None):
        hit_i[0] += 1
        song.add(trk, S.perc(name, hit_i[0] * 5 + bar) * v, T(bar, s), pan=pan)

    for b in range(9):
        ch = CHORDS[b]
        drop = b >= 4
        stop = STOP if b in (3, 7) else None
        final = b == 8

        def ok(s):
            return stop is None or not (stop[0] <= s < stop[1])

        if final:
            t = T(8, 0)
            song.add("kick", E.afro_kick(1.0, length=0.9), t); song.kicks.append(t)
            song.add("bass", E.bass(n("C2"), 1.1, 1.0), t + 0.004)
            song.add("clap", E.clap(0.7, rng), t)
            ph("conga", 8, 0, "tumba", 1.0)
            ph("tamb", 8, 0, "tamb", 0.9)
            for m in ("C4", "G4", "C5"):
                song.add("kalimba", E.kalimba(n(m), 0.75, ring=1.9, rel=0.6), t + (0.012 if m != "C4" else 0))
            for t0, y in E.flute_phrase([(0, 12, n("C5"), dict(fall=0.25, vib=18))], CLK, 8, 0.85, seed=90):
                song.add("flute", y, t0)
            for m in PAD["Cm"]:
                song.add("pad", E.vibes_bowed(n(m), 1.3, 0.5, rel=0.5), t)
            song.ev(t, "hit", "FINAL HIT: C minor, natural ring-out")
            continue

        # ---------------- kick: four on the floor (+ skip ghost in the drop, lub-dub after each flinch)
        for s in (0, 4, 8, 12):
            if ok(s):
                t = T(b, s)
                song.add("kick", E.afro_kick(1.0), t); song.kicks.append(t)
        if stop:
            t = T(b, 13)
            song.add("kick", E.afro_kick(0.62, length=0.3), t)       # lub-DUB: the heart restarts
            song.ev(T(b, 8), "stop", f"THE FLINCH: one-beat total stop (bar {b + 1} beat 3)")
            song.ev(T(b, 12), "restart", "heartbeat double kick, lead picks up where it left off")
        elif drop and b in (4, 6):
            song.add("kick", E.afro_kick(0.45, length=0.22), T(b, 15))

        # ---------------- bass: pedal between the kicks + one answering note
        ped, ans = BASS[ch]
        pat = [(2, ped, 1.0, 1.6), (6, ped, 0.95, 1.0), (7, ped, 0.6, 0.9), (10, ped, 1.0, 1.6), (14, ans, 0.95, 1.6)]
        if drop:
            pat += [(15, ans, 0.55, 0.8)]
        for s, m, v, d in pat:
            if ok(s) and not (stop and s in (14, 15)):
                song.add("bass", E.bass(n(m), d * CLK.s16, v), T(b, s))
        if stop:      # after the flinch the bass answers on the "a" of 4 into the next downbeat
            song.add("bass", E.bass(n("G1"), 1.6 * CLK.s16, 1.0), T(b, 14))

        # ---------------- clap (2 & 4), shaker 16ths with off-beat lean
        if b >= 2:
            for s in (4, 12):
                if ok(s):
                    song.add("clap", E.clap(0.8 if not drop else 0.9, rng), T(b, s))
        for s in range(16):
            if ok(s):
                v = {0: 0.3, 1: 0.5, 2: 1.0, 3: 0.65}[s % 4] * (1.0 if b >= 1 else 0.75)
                song.add("shaker", E.shaker_syn(v, rng), T(b, s))

        # ---------------- congas (tumbao, leaning on "&" and "a"), tambourine
        if True:          # Revision 2: conga opens (6, 14) from bar 1 = forward lean
            pat = [(6, "conga_open", 0.9), (14, "conga_open", 1.0)] if b < 2 else [(3, "conga_mute", 0.55), (6, "conga_open", 0.9), (10, "tumba", 0.8), (11, "conga_mute", 0.5),
                   (14, "conga_open", 1.0), (15, "tumba", 0.7)]
            if drop:
                pat += [(7, "conga_mute", 0.45), (9, "quinto", 0.5), (13, "conga_mute", 0.45)]
            for s, nm, v in pat:
                if ok(s) and not (stop and s >= 12):
                    ph("conga", b, s, nm, v)
        if drop:
            for s in (2, 6, 10, 14):
                if ok(s):
                    ph("tamb", b, s, "tamb", 0.85 if s == 14 else 0.5)
        if stop:      # restart fill: bongo 16ths rising into the downbeat
            for s, nm, v in ((12, "bongo_l", 0.6), (13, "bongo_l", 0.7), (14, "bongo_h", 0.8), (15, "bongo_h", 1.0)):
                ph("bongo", b, s, nm, v)
        elif b in (1, 5):
            for s, nm, v in ((13, "bongo_h", 0.5), (15, "bongo_l", 0.7)):
                ph("bongo", b, s, nm, v)

        # ---------------- the lament: flute leads, kalimba doubles at the same pitch (colour), low flute in the drop
        mel = MELODY[b]
        for st, ln, m in mel:
            ring = 1.5 if ln >= 6 else 1.0
            if stop and st == 4:
                ring = 1.4            # the Ab (b9) rings alone through the flinch
            song.add("kalimba", E.kalimba(n(m), 0.8, ring=ring), T(b, st))
        lead = []
        for k, (st, ln, m) in enumerate(mel):
            o = {}
            if k == 0 or st == 6:
                o["scoop"] = 0.7      # lament scoops into the phrase starts and the leap
            if ln >= 6:
                o["vib"] = 20
            if ln >= 6 and st + ln == 16:
                o["fall"] = 0.3       # sighing fall at the end of held notes
            if stop and st == 4:
                o["gate"] = 0.8       # the breath is cut by the flinch
            lead.append((st, ln, n(m), o))
        for t0, y in E.flute_phrase(lead, CLK, b, 0.85, seed=10 + b):
            song.add("flute", y, t0)
        if drop:
            lo = [(st, ln, m - 12, dict(o, scoop=0.0, fall=0.0)) for st, ln, m, o in lead]
            for t0, y in E.flute_phrase(lo, CLK, b, 0.75, seed=40 + b):
                song.add("flute_lo", y, t0)
        for st, m in HARP_ANS.get(b, []):
            song.add("harp", E.harp(n(m), 0.75, ring=0.8), T(b, st))

        # ---------------- pad: bowed vibraphone chord (cut by the flinch)
        dpad = (T(b, 8) - T(b, 0) - 0.03) if stop else (CLK.bar - 0.03)
        for m in PAD[ch]:
            song.add("pad", E.vibes_bowed(n(m), dpad, 0.5, rel=0.06 if stop else 0.3), T(b, 0))
        if stop:
            for m in PAD[ch]:
                song.add("pad", E.vibes_bowed(n(m), T(b, 16) - T(b, 12) - 0.02, 0.45, rel=0.2), T(b, 12))

        # ---------------- markers
        if b == 0:
            song.ev(0.0, "hook", "HOOK from sample 0: flute lament G4-C5-Bb4-Ab4-G4 (2+6+2+2+4), kalimba doubling")
        if b == 2:
            song.ev(T(b, 0), "section", "full conga tumbao + clap enter")
        if b == 4:
            song.ev(T(b, 0), "drop", "DROP: full band, low flute octave, cello answer line, tambourine")
        if b == 6:
            song.ev(T(b, 6), "accent", "climb to Ab5 - the highest note")
        for s in (0, 4, 8, 12):
            if ok(s):
                song.ev(T(b, s), "beat", f"bar {b + 1} beat {s // 4 + 1}")

    # ---------------- cello answer line (one render, legato)
    notes = []
    for b, lst in CELLO.items():
        for st, ln, m in lst:
            t0, t1 = T(b, st), T(b, st + ln)
            if b == 7:
                t1 = min(t1, T(b, 8) - 0.02)
            notes.append(dict(t=t0, dur=t1 - t0 - 0.02, midi=n(m), vel=0.75, art="legato", vib=0.7))
    song.add("cello", E.ins.render_fiddle(notes, song.N, seed=8, body="cello"), 0.0)
    return song


def main():
    song = build()
    rep = {}
    mixd = E.mix(song, report=rep)
    N = int(round(DUR * SR))
    mixd = mixd[:N]
    # energy rises: statement bars 1-2 sit 2 dB under the drop, bars 3-4 1.2 dB under (smooth 60 ms ramps)
    tt = np.arange(N) / SR
    b2, b4 = T(2, 0), T(4, 0)
    gdb = np.interp(tt, [0, b2 - 0.06, b2, b4 - 0.06, b4, DUR], [-2.0, -2.0, -1.2, -1.2, 0.0, 0.0])
    mixd = mixd * (10 ** (gdb / 20))[:, None]
    out, info = E.master(mixd, -13.0, ceiling=-1.2, fade_out=0.25)
    E.write(FINAL, out)
    print("final", FINAL, info, "TP", round(E.true_peak_db(out), 2))
    import check
    print("stem LUFS", check.stem_share(rep))
    # stems (dry, post-level, pre-master) for QA
    d = os.environ.get("PTSDC_STEMS", "/tmp/claude-0/s/281592273194/scratchpad/Cstems/final")
    os.makedirs(d, exist_ok=True)
    for k, y in rep.items():
        E.write(os.path.join(d, k + ".wav"), np.clip(y[:N], -1, 1))
    beats = dict(title="PTSD V3-C THE FLINCH (prototype, revision 2)", bpm=123, swing=0.575, key="C minor", meter="4/4", revision=2,
                 bar_s=round(CLK.bar, 6), duration_s=DUR, chords=CHORDS,
                 events=[dict(t=t, kind=k, label=l) for t, k, l in sorted(song.events)])
    json.dump(beats, open(os.path.join(ROOT, "PTSD_V3_C_BEATS.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
