"""PTSD V3-C  "THE FLINCH" (developed from sketch C1 "Interrupted Lullaby") -- 18.0 s prototype.

120 BPM, 4/4, 16th swing 0.54, G minor (harmonic-minor V; Phrygian Ab in the drop), 9 bars of 2.0 s.

  bar 1-4  (0.0-8.0 s)   STATEMENT  hook from sample 0: kalimba (daughter's lullaby) + low breathy flute an octave
                         below, deep afro-house groove; congas/clap join in bar 3. Bar 4 beat 3 = THE FLINCH:
                         the whole band stops dead for one beat, only the kalimba's tail rings; beat 4 restarts
                         with a heartbeat double kick (lub-dub) + bongo fill, the lead picks up where it left off.
  bar 5-8  (8.0-16.0 s)  DROP       full band: high flute joins the kalimba in unison, low "cello" answer line,
                         ghost kick skip, tambourine, busier congas; bar 7 climbs to the Phrygian Ab (the wound);
                         bar 8 flinches again (beat 3 stop) and pulls into ...
  bar 9    (16.0-18.0 s) FINAL HIT  G minor hit on the downbeat, natural ring-out, last 0.25 s faded.

python3 song.py            -> ../../PTSD_MUSIC_V3_C_CREATIVE_FREEDOM.wav (+ ../stems/, ../PTSD_V3_C_BEATS.json)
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
CLK = E.Clock(120, 0.54)
T = CLK.t

CHORDS = ["Gm", "Eb", "Cm", "D", "Gm", "Eb", "Cm", "D", "Gm"]
BASS = {"Gm": ("G1", "D2"), "Eb": ("Eb2", "Bb1"), "Cm": ("C2", "G1"), "D": ("D2", "A1")}
PAD = {"Gm": ["G3", "Bb3", "D4"], "Eb": ["G3", "Bb3", "Eb4"], "Cm": ["G3", "C4", "Eb4"], "D": ["F#3", "A3", "D4"]}

# ---- THE HOOK (kalimba, sounding pitch; flute doubles it). (16th step, length in 16ths, note)
CALL = [(0, 3, "F5"), (3, 3, "D5"), (6, 2, "G5"), (8, 2, "F5"), (10, 6, "D5")]          # Gm   sol-mi-la-sol-mi
ANSW = [(0, 3, "Eb5"), (3, 3, "D5"), (6, 2, "Bb4"), (8, 4, "C5")]                         # Eb   sigh down, rest
CALL2 = [(0, 3, "F5"), (3, 3, "D5"), (6, 2, "G5"), (8, 2, "F5"), (10, 6, "Eb5")]         # Cm   same cell, darker end
FLINCH = [(0, 3, "Eb5"), (3, 3, "D5"), (6, 2, "A4"), (12, 4, "F#4")]                      # D    b9 on top; beat 3 = stop
CLIMB = [(0, 3, "F5"), (3, 3, "D5"), (6, 2, "G5"), (8, 2, "Ab5"), (10, 6, "G5")]         # Cm   Phrygian Ab (drop)
MELODY = [CALL, ANSW, CALL2, FLINCH, CALL, ANSW, CLIMB, FLINCH]

# ---- low bowed answer line in the drop (cello model, long notes filling the lead's gaps)
CELLO = {4: [(0, 16, "G3")], 5: [(0, 8, "G3"), (8, 8, "Bb3")], 6: [(0, 8, "C4"), (8, 8, "Eb4")],
         7: [(0, 8, "D4")]}
# ---- answer figure in the lead's rests (harp, low): bar 2/6 steps 12-15 and bar 4/8 after the flinch
HARP_ANS = {1: [(12, "D4"), (13, "C4"), (14, "Bb3"), (15, "A3")], 5: [(12, "D4"), (13, "C4"), (14, "Bb3"), (15, "A3")]}

STOP = (8, 12)          # the flinch: beat 3 of bars 4 and 8


def build(seed=11):
    song = E.Song(DUR + 0.5, seed=seed)
    tr = song.track
    tr("kick", lvl=-12.0, duck=0)
    tr("bass", lvl=-13.5, duck=8.0)
    tr("clap", lvl=-22.5, send=(-14, -10), duck=0)
    tr("shaker", lvl=-28.5, pan=0.35, lp=9000)
    tr("conga", lvl=-19.5, pan=-0.25, send=(None, -14))
    tr("bongo", lvl=-24.0, pan=0.3, send=(None, -14))
    tr("tamb", lvl=-28.0, pan=0.45, lp=9000)
    tr("kalimba", lvl=-15.5, pan=0.12, send=(-12, None), hp=180)
    tr("flute_lo", lvl=-16.0, pan=-0.12, send=(-11, None), hp=160)
    tr("flute_hi", lvl=-19.0, pan=0.18, send=(-10, None), hp=250)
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
            song.add("kick", E.kick(1.0, 49.0, length=0.9), t); song.kicks.append(t)
            song.add("bass", E.bass(n("G1"), 1.1, 1.0), t + 0.004)
            song.add("clap", E.clap(0.7, rng), t)
            ph("conga", 8, 0, "tumba", 1.0)
            ph("tamb", 8, 0, "tamb", 0.9)
            for m in ("G4", "D5", "G5"):
                song.add("kalimba", E.kalimba(n(m), 0.75, ring=1.9, rel=0.6), t + (0.012 if m != "G4" else 0))
            for t0, y in E.flute_phrase([(0, 12, n("G4"), dict(fall=0.25, vib=18))], CLK, 8, 0.85, seed=90):
                song.add("flute_lo", y, t0)
            for m in PAD["Gm"]:
                song.add("pad", E.vibes_bowed(n(m), 1.3, 0.5, rel=0.5), t)
            song.ev(t, "hit", "FINAL HIT: G minor, natural ring-out")
            continue

        # ---------------- kick: four on the floor (+ skip ghost in the drop, lub-dub after each flinch)
        for s in (0, 4, 8, 12):
            if ok(s):
                t = T(b, s)
                song.add("kick", E.kick(1.0, 49.0), t); song.kicks.append(t)
        if stop:
            t = T(b, 13)
            song.add("kick", E.kick(0.62, 49.0, length=0.3), t)       # lub-DUB: the heart restarts
            song.ev(T(b, 8), "stop", f"THE FLINCH: one-beat total stop (bar {b + 1} beat 3)")
            song.ev(T(b, 12), "restart", "heartbeat double kick, lead picks up where it left off")
        elif drop and b in (4, 6):
            song.add("kick", E.kick(0.45, 49.0, length=0.22), T(b, 15))

        # ---------------- bass: pedal between the kicks + one answering note
        ped, ans = BASS[ch]
        pat = [(2, ped, 1.0, 1.6), (6, ped, 0.95, 1.0), (7, ped, 0.6, 0.9), (10, ped, 1.0, 1.6), (14, ans, 0.95, 1.6)]
        if drop:
            pat += [(15, ans, 0.55, 0.8)]
        for s, m, v, d in pat:
            if ok(s) and not (stop and s in (14, 15)):
                song.add("bass", E.bass(n(m), d * CLK.s16, v), T(b, s))
        if stop:      # after the flinch the bass answers on the "a" of 4 into the next downbeat
            song.add("bass", E.bass(n("D2"), 1.6 * CLK.s16, 1.0), T(b, 14))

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
        if b >= 2:
            pat = [(3, "conga_mute", 0.55), (6, "conga_open", 0.9), (10, "tumba", 0.8), (11, "conga_mute", 0.5),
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

        # ---------------- the hook
        mel = MELODY[b]
        for st, ln, m in mel:
            ring = 1.6 if ln >= 6 else 1.1
            if stop and st == 6:
                ring = 1.5            # this one rings alone through the flinch
            song.add("kalimba", E.kalimba(n(m), 0.85 if st in (0, 6) else 0.75, ring=ring), T(b, st))
        lo = []
        for st, ln, m in mel:
            o = {}
            if st == 0:
                o["scoop"] = 0.6
            if ln >= 6:
                o["vib"] = 18
                o["fall"] = 0.0
            if stop and st == 6:
                o["gate"] = 0.6       # the breath is cut by the flinch
            lo.append((st, ln, n(m) - 12, o))
        for t0, y in E.flute_phrase(lo, CLK, b, 0.85, seed=10 + b):
            song.add("flute_lo", y, t0)
        if drop:
            hi = [(st, ln, n(m), {"scoop": 0.4} if st == 0 else {}) for st, ln, m in mel]
            for t0, y in E.flute_phrase(hi, CLK, b, 0.7, seed=40 + b):
                song.add("flute_hi", y, t0)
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
            song.ev(0.0, "hook", "HOOK from sample 0: kalimba lullaby F5-D5-G5-F5-D5 (3+3+2+2+6) + low flute")
        if b == 2:
            song.ev(T(b, 0), "section", "congas + clap enter")
        if b == 4:
            song.ev(T(b, 0), "drop", "DROP: full band, high flute unison, cello answer line, tambourine")
        if b == 6:
            song.ev(T(b, 8), "accent", "Phrygian Ab5 - the wound (highest note)")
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
    gdb = np.interp(tt, [0, 3.94, 4.0, 7.94, 8.0, DUR], [-2.0, -2.0, -1.2, -1.2, 0.0, 0.0])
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
    beats = dict(title="PTSD V3-C THE FLINCH (prototype)", bpm=120, swing=0.54, key="G minor", meter="4/4",
                 bar_s=2.0, duration_s=DUR, chords=CHORDS,
                 events=[dict(t=t, kind=k, label=l) for t, k, l in sorted(song.events)])
    json.dump(beats, open(os.path.join(ROOT, "PTSD_V3_C_BEATS.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
