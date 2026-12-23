"""THE DEADLY SMILE - the full song (from version C, SAY CHEESE). 126 BPM, F minor whose third is bent up into major. 34 bars + final chord, 66.4 s.

Everything grows out of the approved eight bars: the GRIN (1 b3 5 3~), the horns' 'dum-da-dum', the SLIDE (the line that falls down the face by
semitones) and the CLIMB (the grin in minor thirds).
 bars  1-8   HOOK      as approved, sample for sample before mastering
       9-12  CREEP     the slide becomes a tune of its own: sax low, clavinet and bass in unison, violins answer            (the toxin)
      13-16  WIRES     the horns' figure is passed around over a rising floor; then the sax alone, A flat to A             (the nerves, the jaw)
      17-24  GRIN II   the hook with trumpets, violins an octave up and a new string line against it                       (the smile)
      25-28  SPASM     the whole band hits only the grin's rhythm (0 3 5 6); the sax breaks out in between; it climbs       (the spasms)
      29-31  GRIN III  everything; the chords lift D flat, E flat ...
      31-32  THE SMILE ... into F major: the same four notes, and for the first time nobody has to bend the third          (his face lets go)
      33-34  CODA      the bent grin once more, almost alone; the climb; the hit
"""
from ds_c_hook import *
import ds_c_hook as H

NB = 34; LENGTH = 66.4
V.update({"Ab7": "Gb3 C4 Eb4", "Bdim": "Ab3 B3 D4", "Dbmaj7": "F3 Ab3 C4", "Eb7": "G3 Db4 Eb4", "F": "A3 C4 F4", "Fm9": "Ab3 C4 G4", "C7b9": "E3 Bb3 Db4", "Bbm9": "Ab3 C4 Db4", "Db6": "F3 Ab3 Bb3", "Gb7": "Bb3 E4 Gb4"})
R = {"Fm7": 29, "F7": 29, "Fm9": 29, "F": 29, "Bbm7": 34, "Bb7": 34, "Bbm9": 34, "Db6": 37, "Db9": 37, "Dbmaj7": 37, "Eb7": 39, "C7": 36, "C7b9": 36, "Ab7": 32, "Gb7": 30}


def drums(s, b, end=16, v=1., hats=1, perc=1, tamb=0, cow=0, ghost=1, clap=True, kick=(0, 4, 8, 12), n=7):
    """the hook's own kit, bar by bar"""
    cut = lambda q: "".join(x if i < end else "." for i, x in enumerate(q)); odd = b % 2
    kicks(s, b, [x for x in kick if x < end], tail=65.4, bloom=.13)
    if clap: hits(s, b, "clap", lambda v, i: I.claps(v, i, n=n), cut("....9.......9..."), v, late=2); hits(s, b, "snare", I.snare, cut("....9.......9..."), v)
    if ghost: hits(s, b, "ghost", "sn_g", cut(".4.....7.4.....4" if not odd else ".4.....7.4....56"), 1., pan=-.06, late=4)
    if hats: hits(s, b, "ohat", "hh_o", cut("......7.......9." if hats == 1 else "..8...8...8...9."), 1., pan=.15, length=.18, hum=1.); hits(s, b, "hat", "hh_c", cut("835483.4835483.4" if hats == 1 else "83.483.483.483.4"), 1., pan=.2, late=-1, hum=1.5)
    if perc: hits(s, b, "bongo", "bg_h", cut("7..57.7.7..57.75" if not odd else "7..5..7.77.5..77"), 1., pan=-.36, late=4); hits(s, b, "bongo", "bg_l", cut("......8.......8."), 1., pan=-.28, late=5); hits(s, b, "conga", "tba", cut("...7......77...." if not odd else "...7..7...7..7.."), 1., pan=.34, late=6)
    if tamb: hits(s, b, "tamb", "tb_sh", cut("5386538653865386"), tamb, pan=-.44, late=-2)
    if cow: hits(s, b, "cow", "cow", cut("8...8...8...8..." if cow == 1 else "8.8.8.8.8.8.8.8."), .8, pan=-.5)


def bs(s, b, spec, dr=1.2, gate=.9):
    """bass tokens 'step:len:Note[:vel][:g=glide note]'"""
    for tok in spec.split():
        p = tok.split(":"); st, l, m = float(p[0]), float(p[1]), nn(p[2]); v = float(p[3]) if len(p) > 3 and "=" not in p[3] else .95; gl = next((nn(q[2:]) for q in p[3:] if q.startswith("g=")), None); d = s.dur(b, st, l) * gate
        s.jb(s.t(b, st), m, d, v, s.idx("b%d" % m), glide=gl, stac=l <= 1 and m >= 41, cut=1.2 if m >= 41 else .9, drive=dr); s.note("bass", s.t(b, st), m, d, v); s.midi("bass", s.t(b, st), m, d, v)


def groove(s, b, r, minor=True, end=16, turn=None):
    """the hook's bass line on any root"""
    third = r + 4; L = [(0, 1.5, r, 1.), (2, .9, r + 12, .80), (3, 1.7, r + 12, 1.), (5, .9, r + (3 if minor else 2), .92), (6, 1.9, third, 1.1), (9, .9, r + 7, .80), (10, .9, r + 12, 1.02), (11, .9, r + 10, .92), (13, .9, r + 7, .86), (14, .9, r + 12, .9), (15, .9, (turn or r), .92)]
    for st, l, m, v in L:
        if st < end: d = s.dur(b, st, l) * .9; s.jb(s.t(b, st), m, d, v, s.idx("b%d" % m), glide=m - 1 if st == 6 else None, stac=st in (2, 3, 10, 14), cut=1.25 if st in (2, 3, 10, 14) else .9, drive=1.2); s.note("bass", s.t(b, st), m, d, v); s.midi("bass", s.t(b, st), m, d, v)


def comp(s, b, a, z, end=16, q=6, clav=True, rh=1.):
    ca, cz = V[a], V[z]; s.chord(b, 0, a); a != z and s.chord(b, q, z)
    for st, l, v in ((0, 1.2, .9), (3, .8, .6), (6, 2.4, 1.), (10.98, .7, .55), (14, 1.2, .85)):
        if st < end: chord(s, b, [(st, l, ca if st < q else cz, v * rh)], I.rhodes, "rhodes", pan=-.24)
    up8 = lambda c: " ".join(x[:-1] + str(int(x[-1]) + 1) for x in c.split()[1:])
    if clav: [chord(s, b, [(st, .55, up8(ca if st < q else cz), v)], I.clav, "clav", pan=.44) for st, v in ((1, .5), (2, .95), (4.98, .5), (7, .8), (9, .5), (10, .95), (13, .6), (14, .9)) if st < end]


def st_(s, b, spec, vel=.95, track="strings", **k): mel(s, b, spec, I.violins, track, vel, log="strings", hum=4, **k)
def hn(s, b, L): [chord(s, b, [(st, l, c, v)], I.brass, "horns", late=2) for st, l, c, v in L]
def run(s, b, st0, notes, step=.5, v0=.7, dv=.04): [(s.add("strings", I.violins(nn(m), s.dur(b, st0 + i * step, step), v0 + dv * i, i, short=True), s.t(b, st0 + i * step)), s.midi("strings", s.t(b, st0 + i * step), nn(m), .05, .8)) for i, m in enumerate(notes.split())]
def sx(s, b, spec, **k):
    """sax tokens 'step:len:Note[:v=][:sc=scoop][:gl=Note]'"""
    L = []
    for tok in spec.split():
        p = tok.split(":"); kw = {}; v = 1.
        for o in p[3:]:
            a, z = o.split("=")
            if a == "v": v = float(z)
            elif a == "sc": kw.update(scoop=float(z), scoop_t=.17)
            elif a == "gl": kw["glide"] = nn(z)
            elif a == "fa": kw["fall"] = float(z)
        L.append((float(p[0]), float(p[1]), nn(p[2]), v, kw))
    sing(s, b, L, **k)


def build():
    s = Song("THE_DEADLY_SMILE_C", "THE DEADLY SMILE", BPM, LENGTH, swing=.56, key="F minor / F major (the third is bent up)"); s.kk = dict(tail=65.4, bloom=.13); F, Bb = nn("F4"), nn("Bb4")
    hook(s); s.name = "THE_DEADLY_SMILE"; s.sections = [z for z in s.sections if z["bar"] < 9]
    # ============================================================ 9-12 CREEP: the slide down the face becomes a melody
    impact(s, 8, tail=43.7, v=.9, label="CREEP: under the skin")
    P = [("Fm7", "F7"), ("Bbm7", "Bb7"), ("Db9", "Db9"), ("C7b9", "C7b9")]
    A = ["0:1.8:C5:v=1.08 2:.95:C5:v=.9 3:1.8:B4:v=1. 5:.95:Bb4:v=.95 6:3.8:A4:v=1.12:gl=Bb4", "0:1.8:F5:v=1.08 2:.95:F5:v=.9 3:1.8:E5:v=1. 5:.95:Eb5:v=.95 6:3.8:D5:v=1.12:gl=Eb5",
         "0:1.8:Eb5:v=1.05 2:.95:Eb5:v=.9 3:1.8:D5:v=1. 5:.95:Db5:v=.95 6:1.8:B4:v=1.05 8:.95:Ab4 9:.95:B4 10:3:Eb5:v=1.1", "0:1.8:E5:v=1.1 2:.95:Db5:v=.95 3:1.8:Bb4 5:.95:G4 6:2.8:E4:v=1.05:sc=.9"]
    for k, b in enumerate(range(8, 12)):
        a, z = P[k]; end = 12 if b == 11 else 16; drums(s, b, end, perc=k > 0, n=6); comp(s, b, a, z, end, clav=False)
        sx(s, b, A[k]); s.move(b, 0, "SLIDE_TUNE"); s.move(b, 6, "SLIDE_LANDS", strength=2)
        # clavinet and bass talk in unison: a crawling figure on the 16ths
        rt = {8: 29, 9: 34, 10: 37, 11: 36}[b]
        crawl = {8: "0:1.4:F1:1 2:.9:F2:.8 3:1:C2:.9 5:.9:Eb2:.9 6:1.8:A1:1.08:g=Ab1 9:.9:C2:.85 10:.9:D2:.95 11:.9:Eb2:.95 13:.9:E2:.9 14:.9:F2:1 15:.9:A1:.9", 9: "0:1.4:Bb1:1 2:.9:Bb2:.8 3:1:F2:.9 5:.9:Ab2:.9 6:1.8:D2:1.08:g=Db2 9:.9:F2:.85 10:.9:G2:.95 11:.9:Ab2:.95 13:.9:A2:.9 14:.9:Bb2:1 15:.9:C2:.9",
                 10: "0:1.4:Db2:1 2:.9:Db3:.8 3:1:Ab1:.9 5:.9:B1:.9 6:1.8:F2:1.05 9:.9:Ab1:.85 10:.9:B1:.95 11:.9:Db2:.95 13:.9:Eb2:.9 14:.9:F2:1 15:.9:Db2:.9", 11: "0:1.4:C2:1 2:.9:C3:.85 3:1:G1:.9 5:.9:Bb1:.9 6:1.8:E2:1.05 9:.9:G1:.9 10:.9:Bb1:1 11:.8:C2:1"}[b]
        bs(s, b, crawl)
        for tok in crawl.split():
            p = tok.split(":"); st = float(p[0])
            if st >= 9 or st in (3, 5): chord(s, b, [(st, .7, p[2][:-1] + str(int(p[2][-1]) + 2), .95)], I.clav, "clav", pan=.44)
        ans = {8: "10:1:Eb6:v=1.05 11:1:D6 12:1.8:C6:v=1.1 14:1.8:A5:gl=Ab5:v=1.1", 9: "10:1:Ab5:v=1.05 11:1:G5 12:1.8:F5:v=1.1 14:1.8:D5:gl=Db5:v=1.1", 10: "13:1:F5 14:1:Ab5 15:1:B5"}.get(b); ans and st_(s, b, ans, 1.05); ans and s.move(b, int(ans.split(":")[0]), "VIOLINS_ANSWER")
    run(s, 11, 12, "E5 F5 G5 Ab5 Bb5 C6 Db6 E6"); hits(s, 11, "syn", lambda v, i: I.syn_tom(v, 420 - 60 * (i % 4), 130 - 14 * (i % 4)), "12:.85 13:.8 14:.95 15:1", 1., pan=.1); s.cue(s.t(11, 12), "FILL", "violins run, toms", 2)
    # ============================================================ 13-16 WIRES: the horns' figure is passed around over a rising floor
    impact(s, 12, tail=43.7, v=.8, label="WIRES: signal and answer", strength=2)
    Q = [("Dbmaj7", "Dbmaj7"), ("Eb7", "Eb7"), ("Fm7", "F7"), ("C7b9", "C7b9")]
    HNS = {12: ("F4 Ab4 C5", "Eb4 G4 C5", "F4 Ab4 C5 F5"), 13: ("G4 Bb4 Db5", "F4 Bb4 Db5", "G4 Db5 Eb5 G5"), 14: ("Ab4 C5 Eb5", "G4 C5 Eb5", "A4 C5 Eb5 A5"), 15: ("G4 Bb4 E5", "G4 Bb4 Db5", "E4 Bb4 C5 E5")}
    SG = {12: "4:.95:C5 5:.95:Bb4 6:1.8:C5:v=1.12 8:1:Ab4", 13: "4:.95:Db5 5:.95:C5 6:1.8:Db5:v=1.12 8:1:Bb4", 14: "4:.95:Eb5 5:.95:Db5 6:1.8:Eb5:v=1.14 8:1:C5", 15: "4:.95:E5 5:.95:Db5 6:2.6:E5:v=1.15 9:.95:C5 10:.95:Bb4 11:.95:G4"}
    BW = {12: "0:1.6:Db2:1 2:.9:Db3 3:.9:Db2 5:.9:Db2 6:1.8:Ab1:1.08 8:.9:Db2 9:.9:Ab2 10:.9:Db3:1 11:.9:Db2 13:.9:Ab1 14:.9:Db3:1 15:.9:D2", 13: "0:1.6:Eb2:1 2:.9:Eb3:1 3:.9:Eb2:1 5:.9:Eb2 6:1.8:Bb1:1.08 8:.9:Eb2 9:.9:Bb2 10:.9:Eb3:1 11:.9:Eb2 13:.9:Bb1 14:.9:Eb3:1 15:.9:E2", 14: "0:1.6:F2:1 2:.9:F3:1 3:.9:F2:1 5:.9:Ab1 6:1.8:A1:1.1:g=Ab1 8:.9:C2 9:.9:F2 10:.9:F2:1 11:.9:Eb2 13:.9:C2 14:.9:F2:1 15:.9:B1", 15: "0:1.4:C2:1 2:.9:C3 3:.9:C2 5:.9:E2 6:1.5:G2:1.05 9:.9:Bb1 10:.9:C2:1 11:.8:E2"}
    for k, b in enumerate(range(12, 16)):
        a, z = Q[k]; end = 12 if b == 15 else 16; drums(s, b, end, hats=2, tamb=.9 if k > 1 else 0, n=6); comp(s, b, a, z, end, q=8, clav=k > 0, rh=.9); bs(s, b, BW[b]); c = HNS[b]
        hn(s, b, [(0, .7, c[0], .95), (1, .7, c[1], .85), (2, 1.6, c[2], 1.12)]); s.move(b, 0, "HORNS_CALL", strength=2); sx(s, b, SG[b]); s.move(b, 4, "SAX_ANSWERS")
        if b < 15: hn(s, b, [(12, .7, c[0], .8), (13, .7, c[1], .7), (14, 1.4, c[2], 1.)]); st_(s, b, {12: "10:6:F5:v=.9", 13: "10:6:G5:v=.95", 14: "10:2:Ab5 12:2:A5:gl=Ab5 14:2:C6"}[b])
    st_(s, 15, "0:4:G5 4:4:Bb5:gl=G5 8:4:Db6:gl=Bb5:v=1.1")
    sing(s, 15, [(12, 1.8, nn("Ab4"), 1.05, {}), (14, 1.9, nn("A4"), 1.18, {"glide": nn("Ab4"), "glide_t": .16})]); hits(s, 15, "snap", lambda v, i: I.crowd("snap", v, i, n=6), "12:.9 14:1", 1.); s.cue(s.t(15, 12), "STOP", "only the sax: A flat, A", 3); s.move(15, 14, "GRIN_ALONE", strength=3)
    # ============================================================ 17-24 GRIN II
    impact(s, 16, tail=43.7, v=1.05, label="GRIN II: the smile takes the face")
    P2 = [("Fm7", "F7"), ("Bbm7", "Bb7"), ("Fm7", "F7"), ("Db9", "C7"), ("Fm7", "F7"), ("Bb7", "Bb7"), ("Db6", "Eb7"), ("C7b9", "C7b9")]
    top = {16: "0:3:C6 3:3:Eb6:gl=C6 6:6:F6:gl=Eb6:v=1.05", 17: "0:3:Db6 3:3:F5 6:4:Ab5 10:1:Bb5 11:1:C6 12:4:Db6", 18: "0:3:Eb6 3:3:C6 6:4:A5:gl=Ab5 10:1:C6 11:1:D6 12:4:Eb6", 20: "0:6:F6:v=1.05 6:4:Eb6:gl=F6 10:1:C6:v=1.1 11:1:D6 12:1.8:Eb6:v=1.2:gl=D6 14:1:D6 15:1:C6", 21: "0:3:D6 3:3:C6 6:4:Bb5 10:2:Ab5 12:4:F5", 22: "0:4:F5 4:4:Ab5:gl=F5 8:4:Bb5 12:4:Db6:gl=Bb5"}
    for k, b in enumerate(range(16, 24)):
        a, z = P2[k]; end = {19: 16, 23: 12}.get(b, 16); drums(s, b, end, hats=1 if k < 4 else 2, tamb=1., cow=1 if k >= 4 else 0); comp(s, b, a, z, end, q=6 if k != 6 else 8)
        if b in top: st_(s, b, top[b], .95)
        if b in (16, 18, 20): sing(s, b, grin(F), oct=.9, low=.75); s.move(b, 6, "GRIN", strength=3); groove(s, b, 29, turn=33 if b != 18 else 36); hn(s, b, [(10, .7, "Eb4 A4 C5", .85), (11, .7, "Eb4 G4 C5", .8), (12, 1.6, "Eb4 A4 C5 F5", 1.1)]); s.move(b, 12, "HORNS_ANSWER")
        if b == 17: sing(s, b, grin(Bb), oct=.9, low=.75); s.move(b, 6, "GRIN", strength=3); groove(s, b, 34, turn=28); hn(s, b, [(10, .7, "Ab4 D5 F5", .85), (11, .7, "Ab4 C5 F5", .8), (12, 1.6, "Ab4 D5 F5 Bb5", 1.1)])
        if b == 21: sing(s, b, [(0, 2.7, nn("D5"), 1.12, {"scoop": 1.05, "scoop_t": .17}), (3, 1.8, nn("Bb4"), 1., {}), (5, .95, nn("F4"), .98, {}), (6, 3.8, nn("Ab4"), 1.08, {})], oct=.9, low=.75); s.move(b, 0, "GRIN_FALLS", strength=2); groove(s, b, 34, minor=False, turn=36); hn(s, b, [(10, .7, "Ab4 D5 F5", .85), (11, .7, "Ab4 C5 F5", .8), (12, 1.6, "Ab4 D5 F5 Bb5", 1.1)])
    # 20: the slide, sprung back; 23-24: a turn upward that did not exist in the hook, and a stop
    sx(s, 19, "0:1.8:Eb5:v=1.08 2:.95:Eb5:v=.9 3:1.8:D5:gl=Eb5 5:.95:Db5 6:2.6:C5:gl=Db5:v=1.08 10:.95:E4:v=.9 11:.95:G4:v=.92 12:1.7:Bb4 14:.95:Db5 15:.9:E5:v=1.08", low=.7); s.move(19, 0, "FACE_SLIDES", strength=2); hn(s, 19, [(8, 1.5, "E4 Bb4 Eb5", .9)]); st_(s, 19, "0:3:F6 3:3:E6:gl=F6 6:4:Eb6:gl=E6"); run(s, 19, 12, "G5 Ab5 Bb5 C6 Db6 Eb6 E6 G6")
    bs(s, 19, "0:1:Db2 1:.9:Db2:.8 2:.9:Db3:1 3:1.6:Db2 5:.9:Db2:.8 6:.9:C3:1 7:.9:C2:.9 9:.9:C2:.85 10:.9:C3:1 11:.9:C2:.9 13:.9:C2:.85 14:.9:G1:.9 15:.9:E1:.95")
    sx(s, 22, "0:2.7:F4 3:1.8:Ab4 5:.95:C5 6:1.8:Db5:v=1.1 8:2.7:G4 11:1.8:Bb4 13:.95:Db5 14:1.9:Eb5:v=1.15", oct=.9, low=.75); s.move(22, 6, "REACH", strength=2); s.move(22, 14, "REACH", strength=2); bs(s, 22, "0:1.4:Db2:1 2:.9:Db3 3:.9:Db2 5:.9:Ab1 6:1.5:F2:1.05 8:1.4:Eb2:1 10:.9:Eb3:1 11:.9:Eb2 13:.9:Bb1 14:.9:G2:1.05 15:.9:B1")
    sx(s, 23, "0:2.7:E5:v=1.15 3:1.8:Db5 5:.95:Bb4 6:2.6:G4:v=1.05 9:.95:Bb4 10:.95:Db5 11:.9:E5:v=1.15", oct=.9, low=.8); bs(s, 23, "0:1.4:C2:1 2:.9:C3 3:.9:C2 5:.9:E2 6:1.5:G2:1.05 9:.9:Bb1 10:.9:C2:1 11:.8:E2"); s.move(23, 0, "TURN", strength=2)
    hits(s, 23, "syn", lambda v, i: I.syn_tom(v, 420 - 60 * (i % 4), 130 - 14 * (i % 4)), "12:.8 12.5:.75 13:.85 14:.9 14.5:.85 15:1", 1., pan=-.1); run(s, 23, 13, "C5 E5 G5 Bb5 Db6 E6", .5, .75, .05); s.cue(s.t(23, 12), "FILL", "toms, violins; the band drops out", 2)
    # ============================================================ 25-28 SPASM: the band only hits the rhythm of the grin
    impact(s, 24, tail=43.7, v=1.1, label="SPASM: only the rhythm of the grin")
    SP = [(0, "F7", 0), (3, "Ab7", 3), (6, "B7", 6), (9, "D7", 9)]; vm = {0: "Eb4 Ab4 C5 F5", 3: "Gb4 B4 Eb5 Ab5", 6: "A4 D5 F#5 B5", 9: "C5 F5 A5 D6"}; vo = {0: "Eb4 A4 C5 F5", 3: "Gb4 C5 Eb5 Ab5", 6: "A4 Eb5 F#5 B5", 9: "C5 F#5 A5 D6"}
    SOLO = {24: "8:.95:C5 9:.95:Eb5:v=1.05 10:.95:F5:v=1.1 11:.95:Eb5 12:.95:C5 13:.95:Ab4 14:1.8:A4:gl=Ab4:v=1.15", 25: "8:.95:Eb5 9:.95:Gb5:v=1.05 10:.95:Eb5 11:.95:C5 12:.95:Ab4 13:.95:B4 14:1.8:C5:gl=B4:v=1.15", 26: "7.98:.95:F#4 9:.95:A4 10:.95:B4:v=1.05 11:.95:D5 12:1.8:Eb5:gl=D5:v=1.15 14:.95:F#5:v=1.1 15:.95:Eb5", 27: "8:.95:D5 9:.95:F5 10:.95:F#5:v=1.1 11:.95:D5"}
    for k, b in enumerate(range(24, 28)):
        r, nm, _ = SP[k]; end = 12 if b == 27 else 16; drums(s, b, end, hats=2, perc=1, tamb=1., clap=True, cow=2 if k > 1 else 1); s.chord(b, 0, nm)
        for j, (st, l) in enumerate(((0, 1.2), (3, 1.1), (5, .8), (6, 1.9))):
            root = 29 + r; iv = (0, 3, 7, 4)[j]; m = F + r + iv; m = m if m < 78 else m - 12
            sing(s, b, [(st, l, m, 1.12 if j == 3 else 1.02, {"scoop": 1.05, "scoop_t": .10} if j == 3 else {})], vel=1.05, oct=1., low=1., vn8=12 if m + 12 <= 88 else 0); hn(s, b, [(st, l, (vm if j < 3 else vo)[r], 1.05 if j != 3 else 1.2)])                 # minor, minor, minor - forced major
            bn = root + iv; bn = bn if bn < 46 else bn - 12; d = s.dur(b, st, l) * .92; s.jb(s.t(b, st), bn, d, 1.08, s.idx("sp"), glide=bn - 1 if j == 3 else None, drive=1.3); s.note("bass", s.t(b, st), bn, d, 1.); s.midi("bass", s.t(b, st), bn, d, 1.)
            hits(s, b, "syn", lambda v, i, j=j: I.syn_tom(v, 330 - 40 * j, 110 - 8 * j), f"{st}:.75", 1., pan=.0); s.move(b, st, "SPASM_HIT", strength=3 if j in (0, 3) else 2)
        if b != 27 or True: sx(s, b, SOLO[b], vel=1.02); s.move(b, 8, "SAX_BREAKS_OUT")
        w = [29 + r + x for x in (0, 12, 7, 10)]; w = [x if x < 48 else x - 12 for x in w]
        for st, m, v in ((9, w[0], .85), (10, w[1], 1.), (11, w[0], .85), (13, w[2], .85), (14, w[1], 1.), (15, w[3], .9)):
            if st < end: d = s.dur(b, st, .9) * .9; s.jb(s.t(b, st), m, d, v, s.idx("sw"), stac=m >= 41, drive=1.2); s.note("bass", s.t(b, st), m, d, v); s.midi("bass", s.t(b, st), m, d, v)
        up8 = " ".join(vo[r].split()[:3]); [chord(s, b, [(st, .55, up8, v)], I.clav, "clav", pan=.44) for st, v in ((9, .6), (10, .95), (13, .6), (14, .95)) if st < end]
    hits(s, 27, "snare", "sn_c", "12:.6 12.5:.5 13:.7 13.5:.6 14:.85 14.5:.75 15:.95 15.5:1", .9); run(s, 27, 12, "C5 E5 G5 Bb5 C6 Db6 E6 G6", .5, .8, .05); bs(s, 27, "12:1.8:C2:1.05 14:1.8:E1:1.1"); hn(s, 27, [(14, 1.6, "E4 Bb4 C5 E5", 1.1)]); s.chord(27, 12, "C7"); s.cue(s.t(27, 12), "FILL", "snare roll and violins into the last chorus", 3)
    # ============================================================ 29-32 GRIN III, and the lift into a real F major
    impact(s, 28, tail=43.7, v=1.1, label="GRIN III: everything")
    for b, ro, nm in ((28, F, "Fm7"), (29, Bb, "Bbm7")):
        z = "F7" if b == 28 else "Bb7"; drums(s, b, 16, hats=2, tamb=1., cow=1); comp(s, b, nm, z); sing(s, b, grin(ro), oct=1., low=.9); s.move(b, 6, "GRIN", strength=3); groove(s, b, 29 if b == 28 else 34, turn=33 if b == 28 else 36); st_(s, b, {28: "0:3:C6 3:3:Eb6:gl=C6 6:4:F6:gl=Eb6:v=1.05 10:2:Eb6 12:4:C6", 29: "0:3:Db6 3:3:F6:gl=Db6 6:4:D6:gl=Db6 10:2:F6 12:4:Ab5"}[b])
        hn(s, b, [(10, .7, "Eb4 A4 C5" if b == 28 else "Ab4 D5 F5", .9), (11, .7, "Eb4 G4 C5" if b == 28 else "Ab4 C5 F5", .85), (12, 1.6, "Eb4 A4 C5 F5" if b == 28 else "Ab4 D5 F5 Bb5", 1.15)]); s.move(b, 12, "HORNS_ANSWER")
    drums(s, 30, 16, hats=2, tamb=1.); comp(s, 30, "Dbmaj7", "Eb7", q=8, rh=1.1); bs(s, 30, "0:1.4:Db2:1 2:.9:Db3 3:.9:Db2 5:.9:Ab1 6:1.5:F2:1.05 8:1.4:Eb2:1 10:.9:Eb3:1 11:.9:Eb2 13:.9:Bb1 14:.9:G2:1.05 15:.9:E2")
    sx(s, 30, "0:2.7:F4:v=1.02 3:1.8:Ab4 5:.95:C5 6:1.8:F5:v=1.12 8:2.7:G4 11:1.8:Bb4 13:.95:Eb5 14:1.9:G5:v=1.12", oct=.8, low=.9, vn8=0); st_(s, 30, "0:8:Ab5:v=1. 8:8:Bb5:gl=Ab5:v=1.1"); s.cue(s.t(30), "LIFT", "D flat, E flat: something lets go", 2); s.move(30, 6, "LIFT", strength=2); s.move(30, 14, "LIFT", strength=2)
    impact(s, 31, tail=43.7, v=.9, label="THE SMILE: F major, nobody bends the third")
    drums(s, 31, 14, hats=2, tamb=1.); s.chord(31, 0, "F"); chord(s, 31, [(0, 5.5, "A3 C4 F4 A4", 1.05), (6, 5, "A3 C4 F4 G4", 1.), (12, 2, "Bb3 C4 E4 G4", .9)], I.rhodes, "rhodes", pan=-.24); s.chord(31, 12, "C7")
    sx(s, 31, "0:2.8:F4:v=1.05 3:1.8:A4:v=1.05 5:.95:C5 6:4:A4:v=1.12 10:.95:C5 11:.95:D5 12:1.8:C5:v=1.05"); s.move(31, 6, "TRUE_SMILE", strength=3); st_(s, 31, "0:3:F6 3:3:E6:gl=F6 6:4:C6:v=1.05 10:2:D6 12:2:E6:gl=D6"); hn(s, 31, [(0, 2.4, "A4 C5 F5", 1.05), (6, 3.4, "A4 C5 F5 A5", 1.1)])
    bs(s, 31, "0:1.6:F1:1.05 2:.9:F2 3:1.6:F2 5:.9:E2 6:1.8:D2:1.02 8:.9:D2 10:.9:C2:1 11:.9:A1 12:1.5:C2:1.")
    sing(s, 31, [(14, 1.9, nn("Ab4"), 1.05, {"fall": 0.})]); s.cue(s.t(31, 14), "SHADOW", "band out on beat 4; the sax remembers the minor third", 3); s.move(31, 14, "SHADOW", strength=2)
    # ============================================================ 33-34 CODA: the first bar again, almost alone; the climb; the hit
    impact(s, 32, tail=43.7, v=.8, label="CODA: the bent smile returns", strength=3)
    drums(s, 32, 16, hats=1, perc=0, ghost=0, n=5); sing(s, 32, grin(F)); s.move(32, 6, "GRIN", strength=3); groove(s, 32, 29, turn=33); comp(s, 32, "Fm7", "F7", clav=False, rh=.9); hits(s, 32, "snap", lambda v, i: I.crowd("snap", v, i, n=6), "4:.8 12:.9", 1.); hn(s, 32, [(10, .7, "Eb4 A4 C5", .85), (11, .7, "Eb4 G4 C5", .8), (12, 1.6, "Eb4 A4 C5 F5", 1.1)]); s.move(32, 12, "HORNS_ANSWER")
    drums(s, 33, 12, hats=2, tamb=1., cow=2)
    for o, r, nm in ((0, 0, "F7"), (8, 6, "B7")):
        n = [(0, 1.3, F + r, 1.02, {}), (2, .9, F + r + 3, 1., {}), (3, .9, F + r + 7, 1., {}), (4, 3.4 if o == 0 else 1.7, F + r + 4, 1.18, {"scoop": 1.05, "scoop_t": .12})]; n = n if o == 0 else n[:3] + [(3.98, 1.7, F + r + 4, 1.18, {"scoop": 1.05, "scoop_t": .10})]
        if o == 0: sing(s, 33, n, off=o, vel=1.05, oct=.95, low=.95); s.move(33, 4, "GRIN_CLIMBS", strength=3); bs(s, 33, "0:.9:F1:1 1:.9:F1:.85 2:.9:Ab1 3:.9:C2 5:.9:A1:1.05 6:.9:A2:1 7:.9:A1:.9"); s.chord(33, 0, nm)
        else: sing(s, 33, [(8, .9, nn("B4"), 1.05, {}), (9, .9, nn("D5"), 1.05, {}), (10, .9, nn("F#5"), 1.1, {}), (11, .9, nn("Eb5"), 1.15, {})], vel=1.05, oct=1.15, low=1.5, sax8=-12, vn8=0); bs(s, 33, "8:.9:B1:1 9:.9:B1:.9 10:.9:B2:1 11:.9:Eb2:1.05"); s.chord(33, 8, nm)
    chord(s, 33, [(0, 1.2, "A3 C4 Eb4", .7), (4, 2.6, "A3 C4 Eb4", 1.), (8, 1.2, "A3 Eb4 F#4", .8)], I.rhodes, "rhodes", pan=-.24); hits(s, 33, "clap", lambda v, i: I.claps(v, i, n=8), "12:1 14:1", 1.); hits(s, 33, "syn", lambda v, i: I.syn_tom(v, 420 - 60 * (i % 4), 130 - 14 * (i % 4)), "12.5:.8 13:.85 13.5:.9 14:1", 1., pan=-.1); hn(s, 33, [(14, 1.6, "E4 Bb4 C5 E5", 1.05)]); bs(s, 33, "14:1.7:E1:1.05"); s.chord(33, 14, "C7/E")
    # ============================================================ the hit: F, and the smile stays on
    t = s.final_t = s.t(NB); kicks(s, NB, (0,), 1.05, tail=65.4, bloom=.24); impact(s, NB, v=1.05, tail=43.7, label="FINAL: the third bends up and stays"); s.add("clap", I.claps(1., 99, n=8), t); s.add("snare", I.snare(1., 3), t); s.jb(t, 29, 1., 1.1, 1, drive=1.2); s.note("bass", t, 29, 1., 1.); s.midi("bass", t, 29, 1., 1.); s.chord(NB, 0, "F7")
    sing(s, NB, [(0, 9, nn("A4"), 1.3, {"scoop": 1.1, "scoop_t": .30})]); s.add("lead_oct", I.violins(nn("A5"), 1.05, 1.2, 2, glide=nn("Ab5"), glide_t=.20), t); chord(s, NB, [(0, 8.5, "F4 C5 Eb5 A5", 1.15)], I.brass, "horns"); chord(s, NB, [(0, 10, "F3 C4 Eb4", .9)], I.rhodes, "rhodes", pan=-.24); s.move(NB, 0, "FINAL_GRIN", strength=3)
    for b, n, d in ((8, "CREEP", "the slide becomes a tune; bass and clavinet crawl in unison"), (12, "WIRES", "horns call, sax answers, the floor rises"), (15, "STOP 2", "beat 4: sax alone, A flat to A"), (16, "GRIN II", "the hook, trumpets, violins, a new line on top"), (24, "SPASM", "the band hits only the rhythm of the grin; sax breaks out"), (28, "GRIN III", "everything"), (30, "LIFT", "D flat, E flat"), (31, "THE SMILE", "F major: the same notes, unforced"), (32, "CODA", "the bent grin, almost alone"), (34, "FINAL", "F7, the third bent up and held")): s.section(b, n, d)
    return s


T_ = dict(H.T_); MIX = H.MIX; TONE = H.TONE; LEAD = ["lead"]; DELAY = H.DELAY
RIDE = [(6, 0., .4), (8, .4, 0.), (16, 0., .3), (24, .3, .5), (28, .5, .9), (31, .9, .5), (32, .5, .2), (34, .2, .8)]
