"""VERSION 2 - THE POISONED WALTZ. 128 BPM, F# minor (Dorian B major, the bVI D major, the Neapolitan G major),
straight 16ths. A waltz played OVER a four-on-the-floor club groove: the melody and its accompaniment move in
3-beat waltz cells, 3 + 3 + 2 beats per two bars, so the waltz and the kick realign every second bar.

THE HOOK (music box from sample 0; the chamber strings take it over at the drop):
    cell 1 (bar 1 beats 1-3)        F#m   C#6 ~~ D6 . C#6 ~        "DIIING - di - DING"   (the b6 neighbour sigh)
    cell 2 (bar 1 beat 4 - bar 2 b2) B     B5  ~~ C#6. B5 ~          the same sigh a step down, over a MAJOR chord
    cell 3 (bar 2 beats 3-4)        C#7   A5  G#5  E#5 ~            the turn onto the leading tone
  Unexpected answers: in the long note of each cell the ACCORDION (a two-reed musette) cuts in with a quick 16th
  figure on the off-16ths, against the waltz.
  Phrase 2 (bars 3-4) climbs: the second cell leaps to F#6 over D major and falls F#6 E6 D6; bar 4 beat 4 the club
  drops out and the music box RUNS DOWN (its last note sags 40 cents while the spring's gear clicks slow down).
  Bars 5-8 (the drop): strings sing the hook an octave below the music box, the accordion answers on every cell,
  orchestral staccato stabs mark the waltz cells (beats 1, 4, 7), the rolling bass opens up; bars 7-8 the second
  cell falls onto the Neapolitan G major (strange and beautiful), then C#7 -> the final F#m hit.

ACCOMPANIMENT: a real waltz "oom-pah-pah" in the cells (cello pizzicato on the cell's beat 1, viola + violin
spiccato on its beats 2 and 3), against the club kick.
BASS: a dark rolling pulse bass on every 16th except the beat (TETANUS's rolling pattern), changing root at the
waltz-cell boundaries (beat 4 of the odd bars, beat 3 of the even bars).
"""
import numpy as np
import kz_song
import tet_inst as T
import sa2_inst as A
import cp_inst as C
import mh_inst as M
from mh_parts import phrase, play, hits, kicks, nm, Hum
from dsp import make_ir

NAME = "MAD_HATTERS_V2_POISONED_WALTZ"
TITLE = "THE POISONED WALTZ"
BPM = 128.0
NBARS = 8
LENGTH = 8 * 4 * 60.0 / BPM + 0.72          # 8 bars + the final hit's ring-out = 15.72 s
DELAY = 60.0 / BPM * 0.75

# ------------------------------------------------------------------------------------------------ harmony
# per 2-bar phrase: three waltz cells starting at steps 0, 12, 24 (of the phrase)
PH_CH = [("F#m", "B", "C#7"), ("F#m", "D", "C#7"), ("F#m", "B", "C#7"), ("F#m", "G", "C#7")]
CELL = (0, 12, 24)
ROOT = {"F#m": nm("F#1"), "B": nm("B1"), "C#7": nm("C#2"), "D": nm("D2"), "G": nm("G1")}
TONES = {"F#m": (54, 57, 61), "B": (54, 59, 63), "C#7": (56, 59, 61, 65), "D": (54, 57, 62), "G": (55, 59, 62)}


def chord_at(bar, step):
    """chord at (bar, step): the waltz cell that contains it"""
    ph = bar // 2
    g = (bar % 2) * 16 + step
    k = 2 if g >= 24 else (1 if g >= 12 else 0)
    return PH_CH[ph][k]


# ------------------------------------------------------------------------------------------------ melody
# 2-bar phrases on steps 0..31 (bar = step // 16)
MB_A = phrase("0:6:C#6:a 6:2:D6 8:4:C#6 12:6:B5:a 18:2:C#6 20:4:B5 24:2:A5:a 26:2:G#5 28:4:E#5")
MB_B = phrase("0:6:C#6:a 6:2:D6 8:4:C#6 12:6:F#6:a 18:2:E6 20:4:D6 24:2:C#6:a 26:2:B5 28:4:E#5")
MB_D = phrase("0:6:C#6:a 6:2:D6 8:4:C#6 12:6:B5:a 18:2:A5 20:4:G5 24:2:A5:a 26:2:G#5 28:4:E#5")
MB = [MB_A, MB_B, MB_A, MB_D]
# accordion answers (2-bar phrases, steps 0..31): quick off-16th figures inside the long notes
ANS_SPARSE = [phrase("21:1:F#5:x.8 22:1:G#5:x.85 23:1:A5:a"),
              phrase("9:1:A5:x.8 10:1:B5:x.85 11:1:C#6:a 29:1:B5:x.8 30:1:A5:x.85 31:1:G#5:a")]
ANS_FULL = [phrase("9:1:E#5:x.8 10:1:F#5:x.85 11:1:A5:a 21:1:F#5:x.8 22:1:G#5:x.85 23:1:A5:a "
                   "29:1:B5:x.8 30:1:G#5:x.85 31:1:F#5:a"),
            phrase("9:1:A5:x.8 10:1:B5:x.85 11:1:C#6:a 21:1:A5:x.8 22:1:B5:x.85 23:1:D6:a "
                   "29:1:D6:x.8 30:1:C#6:x.85 31:1:B5:a"),
            phrase("9:1:E#5:x.8 10:1:F#5:x.85 11:1:A5:a 21:1:F#5:x.8 22:1:G#5:x.85 23:1:A5:a "
                   "29:1:B5:x.8 30:1:G#5:x.85 31:1:F#5:a"),
            phrase("9:1:A5:x.8 10:1:B5:x.85 11:1:C#6:a 21:1:D5:x.8 22:1:E5:x.85 23:1:G5:a "
                   "29:1:B5:x.8 30:1:C#6:x.85 31:1:G#5:a")]


def split(notes, bar_in_phrase):
    """the notes of a 2-bar phrase that start in bar 0 or 1 of it, re-based to that bar"""
    lo = 16 * bar_in_phrase
    return [(s - lo, l, m, v, f) for (s, l, m, v, f) in notes if lo <= s < lo + 16]


def mbox(m, d, v, prev, fl, idx):
    return M.musicbox(m, v * (1.1 if "a" in fl else 0.95), seed=idx, ring=0.65)


def strings_lead(m, d, v, prev, fl, idx):
    """violin section: a real spiccato attack under a sustained vibrato take (the chamber strings sing)."""
    sus = A.vsco("vln_sus", m, d, v * 0.85, idx=idx, rel=0.12, skip=0.12, scoop=(0.4 if "a" in fl else 0.0),
                 scoop_t=0.06, layer_vel=min(1.0, v))
    sp = A.vsco("vln_spic", m, 0.1, v * 0.8, idx=idx, rel=0.04)
    n = max(len(sus), len(sp))
    y = np.zeros(n)
    t = np.arange(n) / 48000.0
    xf = np.clip((t - 0.02) / 0.08, 0, 1)
    y[: len(sp)] += sp * np.cos(xf[: len(sp)] * np.pi / 2)
    y[: len(sus)] += sus * np.sin(xf[: len(sus)] * np.pi / 2)
    return y


def viola_lead(m, d, v, prev, fl, idx):
    sus = A.vsco("vla_sus", m, d, v * 0.8, idx=idx, rel=0.12, skip=0.12)
    sp = A.vsco("vla_spic", m, 0.1, v * 0.75, idx=idx, rel=0.04)
    n = max(len(sus), len(sp))
    y = np.zeros(n)
    t = np.arange(n) / 48000.0
    xf = np.clip((t - 0.02) / 0.08, 0, 1)
    y[: len(sp)] += sp * np.cos(xf[: len(sp)] * np.pi / 2)
    y[: len(sus)] += sus * np.sin(xf[: len(sus)] * np.pi / 2)
    return y


def accordion(m, d, v, prev, fl, idx):
    return M.musette(m, max(d * 0.85, 0.075), v * (1.1 if "a" in fl else 0.9), seed=idx, swell=0.006,
                     release=0.035)


def third_below(m, ch):
    pcs = {p % 12 for p in TONES[ch]}
    for k in range(3, 6):
        if (m - k) % 12 in pcs:
            return m - k
    return m - 4


# ------------------------------------------------------------------------------------------------ parts
def waltz_accomp(song, bar, vel=0.5, drop=False):
    """oom-pah-pah in waltz cells: cello pizz on the cell's first beat, viola+violin spiccato on its 2nd/3rd."""
    hum = Hum(bar * 23 + 5)
    ph = bar % 2
    for c0 in CELL:
        for k in range(3):
            g = c0 + 4 * k                              # step in the 2-bar phrase
            if g >= 32 or g // 16 != ph:
                continue
            s = g % 16
            if bar == 3 and s >= 12:
                continue
            ch = chord_at(bar, s)
            t = song.t(bar, s) + hum.ms(3)
            if k == 0:
                r = ROOT[ch] + 24 if ROOT[ch] + 24 <= 52 else ROOT[ch] + 12
                song.add("cello", A.vsco("cello_pizz", r, 0.4, vel * 1.15 * hum.v(), idx=bar + s), t)
                song.note("waltz_oom", t, r, 0.3, vel)
            else:
                tn = TONES[ch]
                for j, m in enumerate(tn[-3:]):
                    song.add("spic", A.vsco("vla_spic" if m < 60 else "vln_spic", m, 0.09,
                                            vel * (0.8 if k == 2 else 0.72) * hum.v(), idx=bar * 3 + j + k),
                             t + 0.003 * j, pan=(-0.35 + 0.35 * j))
                song.note("waltz_pah", t, tn[-1], 0.09, vel)


def rolling_bass(song, bar, full=False):
    hum = Hum(bar * 11 + 3)
    stop = bar == 3
    for s in range(16):
        if s % 4 == 0:
            continue
        if stop and s >= 12:
            continue
        ch = chord_at(bar, s)
        r = ROOT[ch]
        r = r + 12 if r < nm("D2") - 1 else r              # keep the roll between D2 and C#3
        v = 1.0 if s % 4 == 2 else 0.72
        m = r
        if full and s % 8 == 7:
            m = r + 12                                     # an octave lift on the 'a' of beats 2 and 4
        t = song.t(bar, s) + hum.ms(0.8)
        d = song.dur(bar, s, 1) * 0.78
        song.add("bass", C.bass_rolling(m, d, v, cut=1.0 if full else 0.85, growl=0.3, seed=bar * 16 + s), t)
        song.note("bass", t, m, d, v)
        if s % 4 == 2:
            song.add("sub", A.rubber(r - 12 if r - 12 >= nm("C#1") else r, d * 1.3, 0.5 * v, snap=0.0, sub=1.0,
                                     drive=0.6, bright=0.2, seed=s), t)


def drums(song, bar, full=False):
    stop = bar == 3
    kicks(song, bar, steps=(0, 4, 8) if stop else (0, 4, 8, 12), tail_hz=50.0, length=0.5)
    for s in (4, 12):
        if stop and s == 12:
            continue
        rng = np.random.default_rng(bar * 43 + s)
        t = song.t(bar, s)
        song.add("clap", T.clap(1.0, rng), t + 0.001)
        song.add("clap", M.kit("clap_solo", 0.6, idx=bar * 3 + s), t - 0.002, pan=-0.1)
        song.add("snare", M.kit("snare", 0.75, idx=bar + s), t)
    hats_o = [s for s in (2, 6, 10, 14) if not (stop and s >= 12)]
    hits(song, "ohat", lambda v, i: M.kit("hat_o", v, idx=i, length=0.16), bar, hats_o, vel=0.42, pan=0.2)
    closed = [(s, 0.9 if s % 2 == 0 else 0.55) for s in range(16) if s % 4 != 2 and not (stop and s >= 12)]
    if full or bar >= 2:
        hits(song, "hat", lambda v, i: M.kit("hat_close", v, idx=i), bar, closed, vel=0.32, pan=-0.25)
    if full:
        hits(song, "shaker", lambda v, i: M.kit("shaker", v, idx=i), bar,
             [(s, 1.0 if s % 2 else 0.6) for s in range(16)], vel=0.28, pan=0.35)


def stabs(song, bar):
    """the waltz-cell accents in the drop: staccato string + horn chords on beats 1, 4, 7 of each 2 bars"""
    ph = bar % 2
    for c0 in CELL:
        if c0 // 16 != ph:
            continue
        s = c0 % 16
        ch = chord_at(bar, s)
        t = song.t(bar, s)
        tn = TONES[ch]
        for j, m in enumerate(tn[-3:]):
            song.add("stab", A.vsco("vln_spic", m + 12, 0.12, 0.75, idx=bar * 5 + j), t + 0.002 * j,
                     pan=-0.3 + 0.3 * j)
            song.add("stab", A.vsco("vla_spic", m, 0.12, 0.7, idx=bar * 5 + j + 1), t + 0.003 * j)
        song.add("stab", A.brass([tn[-3] , tn[-1]], 0.14, 0.62, idx=bar + s), t + 0.004)
        song.add("tom", T.frame_drum(0.9, np.random.default_rng(bar * 3 + s), f=95), t + 0.001)
        song.cue(t, "accent", f"waltz-cell stab {ch}", 2)


def build():
    song = kz_song.Song(NAME, TITLE, BPM, LENGTH, swing=0.5, key="F# minor (Dorian B, bVI D, Neapolitan G)")
    for b in range(NBARS):
        last = None
        for s in range(16):
            c = chord_at(b, s)
            if c != last:
                song.chord(b, s, c)
                last = c
    song.section(0, "music_box", "Music-box waltz hook from sample 0 over the club groove; accordion answers")
    song.section(2, "climb", "The second cell leaps to F#6 over D major; bar 4 beat 4 the music box runs down")
    song.section(4, "drop", "Strings sing the hook under the music box, waltz-cell stabs, full club drums")
    song.section(6, "neapolitan", "The second cell falls onto G major (bII), C#7, final F#m hit")
    for b in range(NBARS):
        full = b >= 4
        ph, k = b // 2, b % 2
        drums(song, b, full)
        rolling_bass(song, b, full)
        waltz_accomp(song, b, 0.46 if not full else 0.4)
        mb = split(MB[ph], k)
        if b == 3:
            mb = [n for n in mb if n[0] < 12]
        play(song, "musicbox", b, mb, mbox, vel=0.85, pan=0.12, seed=1, layer="lead", hum_ms=2.0)
        if full:
            play(song, "strings", b, split(MB[ph], k), strings_lead, vel=0.85, pan=-0.12, seed=2, transpose=-12,
                 layer="strings", hum_ms=4.0, gate=1.0)
            harm = [(s, l, third_below(m - 12, chord_at(b, int(s))), v * 0.9, f) for (s, l, m, v, f) in
                    split(MB[ph], k)]
            play(song, "violas", b, harm, viola_lead, vel=0.7, pan=0.3, seed=3, layer="strings_harm",
                 hum_ms=4.0, gate=1.0)
            stabs(song, b)
            ans = split(ANS_FULL[ph], k)
        else:
            ans = split(ANS_SPARSE[ph % 2], k)
        if b == 3:
            ans = [n for n in ans if n[0] < 12]
        play(song, "accordion", b, ans, accordion, vel=0.75, pan=-0.3, seed=4, layer="answer", hum_ms=2.5)
    # ---- the music box runs down (bar 4, beat 4): the club stops, the last note sags, the spring clicks slow
    t0, t1 = song.t(3, 12), song.t(4, 0)
    song.stop_marks = [(t0, t1)]
    song.cue(t0, "FREEZE", "club drops out on beat 4 of bar 4: the music box runs down", 3)
    y = M.musicbox(nm("E#5"), 0.8, seed=77, ring=0.9)
    sag = A._vplay(y, -0.4 * np.clip(np.arange(len(y)) / 48000.0 / 0.45, 0, 1))
    song.add("musicbox", sag, song.t(3, 12), pan=0.12)
    song.note("lead", song.t(3, 12), nm("E#5"), t1 - t0, 0.8)
    for k, s in enumerate((12.0, 13.4, 14.6, 15.5)):
        song.add("gear", M.gear(0.5 - 0.08 * k, idx=k, pitch=-1.5 * k), song.t(3, s), pan=0.25)
    # the strings + bass rise into the drop (a rip from C#4 to C#5 on the last beat)
    song.add("strings", A.vsco("vln_sus", nm("C#5"), t1 - t0 + 0.05, 0.7, idx=7, glide=nm("C#4"),
                               glide_t=(t1 - t0) * 0.9, skip=0.05), t0 + 0.02, pan=-0.12)
    # ---- the drop (bar 5)
    t5 = song.t(4, 0)
    song.add("crash", M.kit("crash", 0.55, idx=1), t5, pan=-0.2)
    song.add("boom", A.sub_boom(0.85, f0=80, f1=38), t5)
    song.cue(t5, "DROP", "bar 5: strings take the hook, stabs on the waltz cells, full club groove", 3)
    song.cue(song.t(7, 0), "NEAPOLITAN", "bar 7 beat 4: the second cell falls onto G major", 2)
    # snare fill into the final hit
    for k, s in enumerate((12, 13, 14, 15)):
        song.add("snare", M.kit("snare", 0.4 + 0.12 * k, idx=k), song.t(7, s))
    # ---- final hit (bar 9 downbeat): F#m
    tf = song.t(8, 0)
    song.final_t = tf
    rng = np.random.default_rng(98)
    song.add("kick", T.kick(1.0, rng, tail_hz=50.0, length=0.45), tf)
    song.kicks.append(tf)
    song.add("crash", M.kit("crash", 0.6, idx=2), tf, pan=0.2)
    song.add("boom", A.sub_boom(1.0, f0=78, f1=37, decay=0.5), tf)
    song.add("bass", C.bass_rolling(nm("F#2"), 0.5, 1.0, growl=0.3), tf + 0.002)
    song.add("musicbox", M.musicbox(nm("F#6"), 0.9, seed=5, ring=1.2), tf, pan=0.12)
    song.add("musicbox", M.musicbox(nm("C#6"), 0.6, seed=6, ring=1.0), tf + 0.012, pan=0.12)
    song.add("strings", A.vsco("vln_sus", nm("A5"), 0.55, 0.8, idx=8, rel=0.2), tf, pan=-0.12)
    song.add("violas", A.vsco("vla_sus", nm("C#5"), 0.55, 0.75, idx=8, rel=0.2), tf, pan=0.3)
    song.add("cello", A.vsco("vc_sus", nm("F#3"), 0.55, 0.8, idx=8, rel=0.2), tf)
    song.add("accordion", M.musette([nm("F#4"), nm("A4"), nm("C#5")], 0.5, 0.75, seed=9, release=0.12), tf,
             pan=-0.3)
    song.add("stab", A.brass([nm("F#4"), nm("C#5")], 0.3, 0.7, idx=3), tf)
    song.add("clap", T.clap(0.9, rng), tf)
    song.cue(tf, "FINAL_HIT", "final hit F#m (bar 9 downbeat)", 3)
    song.note("lead", tf, nm("F#6"), 0.6, 0.9)
    return song


def IRS():
    return dict(plate=make_ir(1.2, predelay=0.014, bright=1.0, seed=41, er_density=24, er_time=0.03, width=1.0),
                hall=make_ir(2.0, predelay=0.024, bright=0.8, seed=42, width=1.0),
                room=make_ir(0.5, predelay=0.005, bright=0.9, seed=43, er_density=20, er_time=0.03, width=0.8))


_I = dict(sc=2.5, rel=0.16)
MIX = {
    "kick": dict(g=-1.0),
    "boom": dict(g=-7.0),
    "bass": dict(g=-1.0, sc=9.0, rel=0.13),
    "sub": dict(g=-6.0, sc=9.0, rel=0.13, lp=140),
    "musicbox": dict(g=-3.0, plate=-11, hall=-16, dly=-20, **_I),
    "strings": dict(g=-2.0, hall=-11, room=-20, **_I),
    "violas": dict(g=-6.0, hall=-12, **_I),
    "accordion": dict(g=-3.0, room=-15, hall=-18, lp=7000, **_I),
    "cello": dict(g=-6.0, hp=60, room=-18, **_I),
    "spic": dict(g=-7.0, room=-16, hall=-19, **_I),
    "stab": dict(g=-5.0, hall=-13, room=-16, **_I),
    "tom": dict(g=-8.0, room=-16),
    "clap": dict(g=-2.5, hall=-16, room=-12),
    "snare": dict(g=-8.0, room=-14),
    "ohat": dict(g=-8.0, lp=13000, **_I),
    "hat": dict(g=-9.0, lp=13000, **_I),
    "shaker": dict(g=-12.0, lp=12000, **_I),
    "gear": dict(g=-8.0, room=-16),
    "crash": dict(g=-12.0, lp=10000, hall=-16),
}
