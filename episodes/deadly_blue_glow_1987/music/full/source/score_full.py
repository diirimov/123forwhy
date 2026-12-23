"""THE DEADLY BLUE GLOW, the complete soundtrack: version B, THE COUNTER, 122 BPM, 32 bars and a last hit, exactly 65.000 s.

Bars 1-8 are the approved demo, played by its own frozen code (../../hooks/source/glow_b.py) with the demo's own channel gains; its last hit is the downbeat of bar 9.
Everything after it is made of the demo's cells:
  THE RIFF        F# F# F# E D G C       falls and hangs on the wrong bright chord (C major)
  THE GLOW TUNE   B B B C# D B E | F# - E C# - A B | B B B C# D F# G | F# - E - -     the riff's rhythm turned upside down: it rises. D major. It is the sound of sharing something beautiful.
  THE SLIDE       E D C# A# | D C# C B   the sax line of the demo, continued downwards: the illness
  THE COUNTER     its gaps halve before every new part; in bar 24 it takes over completely; in bar 30 it gives four single clicks, one for each person who died
form (bars from 1): 1-8 demo | 9-12 riff, new answers | 13-16 the glow tune | 17-18 break, bass and counter | 19-22 the slide | 23-24 stop-time, the counter alone |
25-28 the glow tune poisoned (same notes, E minor and C major under them), loudest | 29-30 the riff on a bare piano, four clicks | 31-32 everybody | 33 B minor, the counter runs down."""
import os, sys
HK = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../hooks/source")); sys.path.insert(0, HK)
import glow_b as G
from band import *
from floor import *
from floor import Desk as _D

NAME, TITLE, BPM, KEY = "THE_DEADLY_BLUE_GLOW", "THE DEADLY BLUE GLOW", 122, "B minor (with C major)"; LENGTH = 65.0; DLY = G.DLY


class Desk(_D):
    """while the demo's code runs, nothing from its bar 9 on is let in"""
    gate = None
    def add(s, bus, x, t, g=1., p=0.):
        if s.gate is None or t < s.gate - .002: super().add(bus, x, t, g, p)


CH = {**G.CH, "GL": "G3 B3 D4 F#4", "AL": "A3 C#4 E4 G4", "BmL2": "F#3 B3 D4 A4", "F#mL": "F#3 A3 C#4 E4", "DL": "F#3 A3 D4 E4", "CL": "G3 B3 C4 E4", "F#": "F#4 A#4 C#5 E5", "Bmh": "B4 D5 F#5 B5", "D": "F#4 A4 D5 F#5", "Bb": "F4 Bb4 D5 F5", "CG": "G4 C5 E5 G5"}
RB = G.A0
R1 = RB + "12:3.6:C:1.05"; R2 = "0:1.5:Bm 3:1.3:Bm:.95 5:.8:Bm:.9 6:1.5:A 8:1.5:G 10:1.5:A 12:3.6:F#:1.05"
TOPS = {"Bm": 78, "A": 76, "G": 74, "Em": 79, "C": 72, "F#": 76}
#   the glow tune (four bars)
GT = ["0:2.7:B4 3:1.8:B4 5:.9:B4:.9 6:1.8:C#5 8:1.8:D5 10:1.8:B4 12:3.8:E5:1.08", "0:5.6:F#5:1.1:sc=1 6:1.8:E5 8:3.7:C#5:1.02 12:1.8:A4:.92 14:1.8:B4:.95",
      "0:2.7:B4 3:1.8:B4 5:.9:B4:.9 6:1.8:C#5 8:1.8:D5 10:1.8:F#5:1.02 12:3.8:G5:1.12", "0:5.6:F#5:1.1 6:1.8:E5 8:5.5:E5:1.05:fa=1"]
GTd = [GT[0], GT[1].replace("12:1.8:A4", "12:1.8:A#4"), GT[2], GT[3]]
COMP = lambda a, b: f"2:1:{a} 5:.8:{a}:.8 6:1.3:{a} 10:1:{b} 13:.8:{b}:.8 14:1.3:{b}"
def oct4(r, o, f, r2, o2, f2, tail): return f"0:1.7:{r}:.9 2:.95:{o}:.9 3:1.8:{r} 5:.95:{o}:.8 6:1.8:{f} 8:1.7:{r2}:.9 10:.95:{o2}:.9 11:1.7:{r2} 13:.95:{f2}:.85 14:.95:{tail[0]} 15:.95:{tail[1]}"
BRIGHT = [("GL", "AL", oct4("G1", "G2", "D2", "A1", "A2", "E2", ("A1", "A#1"))), ("BmL2", "F#mL", oct4("B1", "B2", "F#2", "F#1", "F#2", "C#2", ("F#1", "F#1"))), ("GL", "AL", oct4("G1", "G2", "D2", "A1", "A2", "E2", ("A1", "C#2"))), ("DL", "CL", oct4("D2", "D3", "A1", "C2", "C3", "G1", ("C2", "A#1")))]
DARK = [("EmL", "CL", oct4("E1", "E2", "B1", "C2", "C3", "G1", ("C2", "A#1"))), ("BmL", "F#7", oct4("B1", "B2", "F#2", "F#1", "F#2", "C#2", ("F#1", "D#2"))), ("EmL", "CL", oct4("E1", "E2", "B1", "C2", "C3", "G1", ("C2", "A#1"))), ("BmL", "CL", oct4("B1", "B2", "F#2", "C2", "C3", "G1", ("C2", "A#1")))]
SL = {18: ("EmL", "F#7", G.SAX[4], G.BASS[4]), 19: ("BmL", "CM", G.SAX[5], G.BASS[5]), 20: ("EmL", "F#7", "0:5.7:B4:1.:sc=2 6:1.8:A4:.95 8:5.7:G4:1.05 14:1.8:F#4:.9", G.BASS[4]), 21: ("GL", "F#7", "0:5.7:D5:1.05:sc=1 6:1.8:B4:.95 8:5.6:A#4:1.05:sc=1 14:1.8:C#5:.95", oct4("G1", "G2", "D2", "F#1", "F#2", "C#2", ("F#1", "A#1")))}


def score():
    G.Desk = Desk; G.LENGTH = LENGTH; Desk.gate = 8 * 4 * 60 / BPM; D = G.score(); Desk.gate = None; t8 = D.t(8)
    D.kicks = [t for t in D.kicks if t < t8 - .002]; D.on = {b: [t for t in v if t < t8 - .002] for b, v in D.on.items()}; D.log = {b: [n for n in v if n["t"] < t8 - .002] for b, v in D.log.items()}; D.chords = [c for c in D.chords if c["t"] < t8 - .002]; D.sections = [s for s in D.sections if s[0] < t8 - .002]
    K = beater(kick(53, 260, .019, .042, .075, .28, 2.0, .42)); idx = D.idx
    def tick(b, rows, g=1., f=2350., sway=.5):
        for i, (st, v) in enumerate(rows): t = D.t(b, st); D.add("tick", click(v, idx("tick"), f), t, g, sway * np.sin(i * 1.9)); D.hit("tick", t)
    def holes(b, g=.8): tick(b, [(2, .8), (4, .75), (7, .85), (9, .75), (11, .9)], g)
    def haze(b, p, g=.6): tick(b, [(st, .35 + .4 * float(D.r.random())) for st in range(16) if D.r.random() < p], g, 2650., .6)
    def riff(b, spec, band=1, v=1., oct_=0, log=True):
        stabs(D, b, spec, CH, (lambda ms, d, v, idx=0: piano([m + oct_ for m in ms], d, v, idx)) if oct_ else piano, "piano", hum=1.5, vel=.9 * v)
        if log:
            for q in spec.split(): a = q.split(":"); D.note("lead", b, float(a[0]), float(a[1]), TOPS[a[2]] + oct_, 1.)
        last = spec.split()[-1].split(":")[2]
        if band: stabs(D, b, spec, CH, lambda ms, d, v, idx=0: gline(ms[0], min(d, .22), v, idx, "gt_f"), "gtr", p=-.32, hum=2); stabs(D, b, f"12:1.1:{last}", CH, lambda ms, d, v, idx=0: spic(ms + [ms[-1] + 12], .2, v, idx), "hitstr"); stabs(D, b, f"12:1.1:{last}", CH, lambda ms, d, v, idx=0: brass([ms[0] - 12, ms[2] - 12, ms[0] + 12], d, v, idx), "brass")
    def drums(b, kicks_=(0, 4, 8, 12), clap_="....9.......9...", odd=None, hat_="8463846384638463", oh_="..9...9...9...9.", conga=True, bell=False, upto=16, soft=1.):
        kicks(D, b, [x for x in kicks_ if x < upto], K, soft); odd = b % 2 if odd is None else odd
        if b % 2 and upto == 16 and len(kicks_) == 4: kicks(D, b, [15], K, .6)
        sn = "....9.......9..5" if odd else "....9.....4.9..."
        if soft >= 1: hits(D, b, "snare", lambda v, i: snare(v, i, 188, .085, 1., 1500), sn, 1., upto=upto); hits(D, b, "snr", "sn_rim", sn, 1., upto=upto, decay=.10)
        hits(D, b, "clap", lambda v, i: clap(v, i, tail=.10, tone=1050), clap_, soft, upto=upto)
        if hat_: hits(D, b, "hat", lambda v, i: hat(v, .020, i, 1.18, 8000), hat_, 1., p=-.2, upto=upto, hum=1.5)
        if oh_: hits(D, b, "oh", lambda v, i: hat(v, .06, i + 50, 1., 6600, .05), oh_, 1., p=.12, upto=upto, hum=1)
        if conga: hits(D, b, "conga", "quinto", "..5..7..6..5..7." if b % 2 else "..5..7..6.75..7.", p=.40, late=4, upto=upto); hits(D, b, "conga", "tumba", "7.....68......6.", p=.30, late=4, upto=upto)
        if bell: hits(D, b, "bellc", "cowbell", "9..6..8.6..8..6.", p=-.45, late=2, upto=upto)
    def toms(b, sts): [D.add("tom", S.drum(n, .85), D.t(b, st), 1., p) or D.hit("tom", D.t(b, st)) for st, n, p in sts]
    FILL = ((12, "tom_h", .3), (13, "tom_h", .15), (14, "tom_m", 0.), (15, "tom_l", -.2))
    def chorus(b, i, plan, tune, wide):
        a, c, bs = plan[i]; D.chords += [dict(t=round(D.t(b), 4), name=a), dict(t=round(D.t(b, 8), 4), name=c)]
        mel(D, b, tune[i], sax, "sax", log="lead", hum=3, late=2, growl=.12 if wide else 0.)
        mel(D, b, tune[i], lambda m, d, v, idx=0, **k: strings(m, d, v, idx, att=.03, r=.10, parts=("vn_su", "va_su")), "chst", tr=12 if wide else 0, hum=3)
        if wide: mel(D, b, tune[i], lambda m, d, v, idx=0, **k: strings(m, d, v, idx, att=.03, r=.10, parts=("va_su", "vc_su")), "chst2", tr=-12, hum=3)
        stabs(D, b, COMP(a, c), CH, lambda ms, d, v, idx=0: piano([m + 12 for m in ms] + [ms[0]], d, v, idx), "piano2"); stabs(D, b, COMP(a, c), CH, lambda ms, d, v, idx=0: chop([m + 12 for m in ms], .075, v, idx), "chop", p=-.40)
        [D.add("pad", strings(ch(CH[x]), D.d(b, s, 8) * .95, .85, idx("pad"), att=.10), D.t(b, s) - .02) for s, x in ((0, a), (8, c))]
        bassline(D, b, bs, fmbass); drums(b, bell=True)
        BRS = {1: "11:.7:%s 13:.7:%s:.9" % (c, c), 3: "8:.8:%s 11:.7:%s:.9 14:1.4:%s" % (c, c, c)}.get(i)
        if BRS: stabs(D, b, BRS, CH, lambda ms, d, v, idx=0: brass([ms[0], ms[2], ms[0] + 12, ms[1] + 12], d, v, idx), "brass")
    def hitbar(b, v=1.): D.add("crash", S.drum("crash", .9, idx=b), D.t(b), v, -.25); D.add("boom", boom(v, 52), D.t(b)); D.hit("crash", D.t(b))
    sec = lambda b, n, w, st=0: D.sections.append((D.t(b, st), n, w))

    # ---- 9-12: the riff goes on, the answers change. Bar 9 opens on the demo's last hit
    sec(8, "RIFF, NEW ANSWERS", "the demo's last hit is the downbeat; the sax and the strings answer the riff in turn"); hitbar(8)
    for b, r in ((8, R1), (10, R1)): D.chords.append(dict(t=round(D.t(b), 4), name="Bm A G Em C")); riff(b, r); bassline(D, b, G.BASS[0], fmbass); drums(b); holes(b)
    D.chords += [dict(t=round(D.t(9), 4), name="C Bm"), dict(t=round(D.t(11), 4), name="C F#7")]
    bassline(D, 9, G.BASS[3], fmbass); drums(9); tick(9, G.ROLL); mel(D, 9, "8:1.7:D5:1.:sc=1 10:1.7:F#5:1.05 12:1.4:E5 14:1.6:B4:.95:fa=2", sax, "sax", log="answer", hum=3, late=4)
    stabs(D, 9, "8:1.1:Bm:.8 11:.8:Bm:.7", CH, piano, "piano", hum=1.5)
    bassline(D, 11, "0:2.4:C2:.95 3:1.6:C2 5:.9:G1:.85 6:1.7:C2 8:1.7:F#1 10:1.7:F#1 12:.95:A#1:.9 13:.95:C#2:.9 14:.95:E2 15:.95:F#2", fmbass); drums(11, upto=12); kicks(D, 11, [12, 14], K, .8); tick(11, G.ROLL)
    mel(D, 11, "8:.9:C#5 9:.9:E5 10:.9:F#5:1.05 11:.9:A#5:1.05 12:.9:C#6:1.1 13:.9:A#5 14:1.7:F#5:1.05", lambda m, d, v, idx=0: spic([m, m - 12], .15, v, idx), "hitstr", log="answer"); toms(11, FILL)
    # ---- 13-16: the glow tune, D major
    sec(12, "THE GLOW TUNE", "the riff's rhythm turned upside down, D major; it still ends on the wrong C"); hitbar(12)
    for i in range(4): chorus(12 + i, i, BRIGHT, GT, False)
    haze(13, .3, .5); tick(15, [(8 + s, v) for s, v in G.ROLL], 1.); toms(15, ((14, "tom_m", .1), (15, "tom_l", -.2)))
    # ---- 17-18: break. The bass owns the riff again, the counter fills every hole; the piano whispers it two octaves down
    sec(16, "BREAK", "bass, claps, counter; the kick stays"); D.chords.append(dict(t=round(D.t(16), 4), name="Bm A G Em C"))
    for b in (16, 17):
        bassline(D, b, G.BASS[6], fmbass); hits(D, b, "conga", "tumba", "7.....68......6.", p=.30, late=4); drums(b, hat_=None, conga=False, soft=.9, clap_="....9..6....9.6."); hits(D, b, "conga", "quinto", "..5..7..6..5..7.", p=.40, late=4)
        tick(b, [(2, .8), (4, .8), (7, .85), (9, .85), (11, .85)] + ([(13, .9), (14, .9), (15, .95)] if b == 16 else [(13, .9), (13.5, .9), (14, .9), (14.25, .9), (14.5, .95), (14.75, .95), (15, 1.), (15.25, 1.), (15.5, 1.), (15.75, 1.)]), 1.1)
        stabs(D, b, RB + "12:3.4:C", CH, lambda ms, d, v, idx=0: piano([ms[0] - 24, ms[3] - 24], d, v, idx), "pianolow", hum=1.5)
        for q in (RB + "12:3.4:C").split(): a = q.split(":"); D.note("lead", b, float(a[0]), float(a[1]), TOPS[a[2]] - 24, 1.)
    [D.add("pad", strings(ch(n), D.d(16, 0, 31), .8, idx("pad"), att=1.6, r=.3, parts=("vn_tr",)), D.t(16)) for n in ("F#5 B5",)]
    # ---- 19-22: the slide goes on down
    sec(18, "THE SLIDE", "off-beat piano; the sax sinks for four bars"); hitbar(18, .9)
    for b, (a, c, sx, bs) in SL.items():
        D.chords += [dict(t=round(D.t(b), 4), name=a), dict(t=round(D.t(b, 8), 4), name=c)]; mel(D, b, sx, sax, "sax", log="lead", hum=3, late=4); stabs(D, b, COMP(a, c), CH, lambda ms, d, v, idx=0: piano([m + 12 for m in ms] + [ms[0]], d, v, idx), "piano2")
        [D.add("pad", strings(ch(CH[x]), D.d(b, s, 8) * .95, .85, idx("pad"), att=.10), D.t(b, s) - .02) for s, x in ((0, a), (8, c))]; bassline(D, b, bs, fmbass); drums(b, bell=b < 20); haze(b, .35 + .12 * (b - 18), .6 + .1 * (b - 18))
        if b >= 20: mel(D, b, sx, lambda m, d, v, idx=0, **k: strings(m, d, v, idx, att=.05, r=.12, parts=("vn_su", "va_su")), "chst", tr=0, hum=4, vel=.8)
    # ---- 23-24: stop-time. One chord, then the counter; the counter wins
    sec(22, "STOP-TIME", "single hits, the counter answers"); hitbar(22, .8)
    for st, c in ((0, "Bm"), (8, "C")): D.chords.append(dict(t=round(D.t(22, st), 4), name=c)); stabs(D, 22, f"{st}:1.4:{c}:1.05", CH, piano, "piano", hum=0); stabs(D, 22, f"{st}:1.2:{c}", CH, lambda ms, d, v, idx=0: brass([ms[0] - 12, ms[2] - 12, ms[0], ms[3]], d, v, idx), "brass"); stabs(D, 22, f"{st}:1.1:{c}", CH, lambda ms, d, v, idx=0: spic(ms + [ms[-1] + 12], .2, v, idx), "hitstr"); D.note("lead", 22, st, 1.4, TOPS[c], 1.)
    bassline(D, 22, "0:1.8:B1 6:.9:B1:.8 7:.9:B1:.85 8:1.8:C2 14:.9:C2:.8 15:.9:C2:.85", fmbass); drums(22, kicks_=(0, 8), odd=0, hat_="..6.8.6...6.8.6.", oh_=None, conga=False); tick(22, [(2, .8), (4, .8), (5, .85), (6, .9), (7, .9), (10, .8), (12, .85), (13, .9), (13.5, .9), (14, .9), (14.5, .95), (15, .95), (15.5, 1.)], 1.15)
    sec(23, "THE COUNTER TAKES OVER", "clicks every 32nd; band out on the last beat"); D.chords.append(dict(t=round(D.t(23), 4), name="F#7")); kicks(D, 23, (0, 2, 4, 6, 8, 9, 10, 11), K, .85); bassline(D, 23, "0:1.7:F#1 2:1.7:F#1 4:1.7:F#1 6:1.7:F#1 8:.9:F#1 9:.9:F#1 10:.9:A#1 11:.9:C#2", fmbass); D.add("pad", strings(ch("F#4 A#4 C#5 E5"), D.d(23, 0, 12), 1., idx("pad"), att=.9, r=.04, parts=("vn_tr", "va_su")), D.t(23))
    tick(23, [(i * .5, .55 + .018 * i) for i in range(24)] + [(12 + .25 * i, 1.) for i in range(15)], 1.25); hits(D, 23, "snare", lambda v, i: snare(v, i, 188, .06, 1., 1500), "4.4.5.5.67890000".replace("0", "."), .8); D.add("fx", reverse(S.drum("crash", .9, idx=2), D.beat * 2), D.t(24) - D.beat * 2, .8); D.add("fx", reverse(piano(ch(CH["Bm"]), 1.2, 1., 4), D.beat), D.t(24) - D.beat)
    # ---- 25-28: the glow tune, poisoned
    sec(24, "THE GLOW TUNE, POISONED", "the same tune, note for note; E minor, C major and B minor under it"); hitbar(24, 1.1)
    for i in range(4): chorus(24 + i, i, DARK, GTd, True); haze(24 + i, .4, .8)
    hitbar(26, .7); toms(27, FILL)
    # ---- 29-30: bare
    sec(28, "FOUR CLICKS", "the riff on a bare piano; in bar 30 the counter gives four single clicks"); D.chords += [dict(t=round(D.t(28), 4), name="Bm A G Em C"), dict(t=round(D.t(29), 4), name="C Bm")]
    riff(28, RB + "12:7.5:C", band=0, v=.9); D.add("pad", strings(ch("F#4 B4 D5"), D.d(28, 0, 12) * .97, .9, idx("pad"), att=.35), D.t(28)); D.add("pad", strings(ch("E4 G4 C5"), D.d(28, 12, 11), .9, idx("pad"), att=.2), D.t(28, 12)); D.add("pad", strings(ch("D4 F#4 B4"), D.d(29, 8, 8) * .97, .9, idx("pad"), att=.2), D.t(29, 8))
    bassline(D, 28, "0:4:B1:.9 6:1.8:A1:.85 8:1.8:G1:.85 10:1.8:E1:.85 12:3.8:C2", fmbass); bassline(D, 29, "0:3.7:C2:.9 4:3.6:C2:.8 8:3.7:B1:.9 12:1.8:F#1:.85 14:1.8:A#1:.9", fmbass)
    for b in (28, 29): drums(b, hat_=None, oh_="..6...6...6...6.", conga=False, soft=.85)
    tick(29, [(0, 1.), (4, 1.), (8, 1.), (12, 1.)], 1.7, 2100., .35); mel(D, 29, "0:7:C5:.8 8:5.5:B4:.85:fa=1", sax, "sax", log="answer", hum=3, late=4); D.add("fx", reverse(S.drum("crash", .9, idx=1), D.beat * 1.5), D.t(30) - D.beat * 1.5, .7)
    # ---- 31-32: everybody, then the C that will not leave
    sec(30, "EVERYBODY", "riff in piano, sax, horns, guitar and strings"); hitbar(30); D.chords += [dict(t=round(D.t(30), 4), name="Bm A G Em C"), dict(t=round(D.t(31), 4), name="C F#7")]
    riff(30, R1); bassline(D, 30, G.BASS[7], fmbass); drums(30, bell=True); holes(30); mel(D, 30, "0:1.5:F#4 3:1.3:F#4 5:.8:F#4 6:1.5:E4 8:1.5:D4 10:1.5:G4 12:3.4:C4:1.05", sax, "sax", tr=12, growl=.3); stabs(D, 30, "0:1.1:Bm 6:1.1:A 8:1.1:G 10:1.1:Em", CH, lambda ms, d, v, idx=0: brass([ms[0] - 12, ms[2] - 12, ms[0] + 12], d, v, idx), "brass", vel=.85); mel(D, 30, "0:2.7:F#5 3:1.8:F#5 5:.9:F#5 6:1.8:E5 8:1.8:D5 10:1.8:G5 12:3.8:C5", lambda m, d, v, idx=0, **k: strings(m, d, v, idx, att=.03, r=.10), "chst", tr=12, hum=3)
    stabs(D, 31, "0:1.2:C 3:1.1:C:.9 6:1.6:C 8:1.2:F# 11:1:F#:.9 14:1.6:F#", CH, piano, "piano", hum=1.5); stabs(D, 31, "0:1.1:C 6:1.1:C 8:1.1:F# 14:1.3:F#", CH, lambda ms, d, v, idx=0: brass([ms[0] - 12, ms[2] - 12, ms[0], ms[3]], d, v, idx), "brass"); mel(D, 31, "0:5.6:C5:1.05 6:1.8:E5 8:5.6:C#5:1.08 14:1.8:A#4", sax, "sax", log="lead", growl=.2, hum=3); D.add("pad", strings(ch("E4 G4 C5"), D.d(31, 0, 8) * .95, .9, idx("pad"), att=.06), D.t(31)); D.add("pad", strings(ch("E4 A#4 C#5"), D.d(31, 8, 8) * .95, .9, idx("pad"), att=.06), D.t(31, 8))
    bassline(D, 31, "0:1.7:C2:.95 3:1.7:C2 5:.9:G1:.85 6:1.7:C2 8:1.7:F#1:.95 11:1.7:F#1 13:.95:F#1:.85 14:1.8:A#1", fmbass); drums(31, bell=True); tick(31, [(2, .8), (4, .8), (7, .85), (10, .85), (12, .85), (13, .9)], .9); toms(31, ((14, "tom_m", .1), (15, "tom_l", -.2)))
    # ---- 33: home, and the counter runs down: its gaps double
    t = D.final_t = D.t(32); sec(32, "FINAL", "B minor; the counter's gaps double"); D.chords.append(dict(t=round(t, 4), name="Bm")); kicks(D, 32, (0,), K); hitbar(32); D.add("snare", snare(1., 77, 188, .10, 1., 1500), t); D.hit("snare", t); D.add("clap", clap(1., 78), t); D.hit("clap", t); bassline(D, 32, "0:3:B1", fmbass); stabs(D, 32, "0:3.4:Bend", CH, piano, "piano"); D.add("brass", brass(ch("F#3 B3 F#4 B4"), .24, 1., 9), t); D.add("hitstr", spic(ch("F#4 B4 D5 B5"), .22, 1., 9), t); mel(D, 32, "0:2.6:B4:1.:fa=1", sax, "sax", growl=.3)
    D.note("lead", 32, 0, 3, 78, 1.); tick(32, [(2, .95), (2.5, .95), (3.5, .9), (5.5, .85), (9.5, .8), (15.5, .7)], 1.2); D.sections.sort(key=lambda z: z[0]); D.chords.sort(key=lambda z: z["t"]); return D


#   levels of the channels the demo did not have; the demo's own channels keep the demo's gains
NEW = dict(chst=-9.5, chst2=-13., chop=-17., pianolow=-13.)
MIXNEW = {"chst": dict(hp=300, lp=9500, hall=-13, plate=-15, sc=2, rel=.16), "chst2": dict(hp=170, lp=6000, hall=-14, sc=2, rel=.16), "chop": dict(hp=300, lp=7500, room=-14), "pianolow": dict(hp=90, room=-15, sc=3)}
RIDES = [("*", 0, 0, 2, 0, -.6), ("sax", 12, 0, 16, 0, 1.0), ("sax", 24, 0, 28, 0, 1.5), ("*", 24, 0, 28, 0, .5), ("*", 28, 0, 30, 0, .6)]
