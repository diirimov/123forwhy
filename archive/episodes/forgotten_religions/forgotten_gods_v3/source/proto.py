"""
FORGOTTEN GODS V3 -- 'Dark Ritual Bounce' 15-second hook prototype (8 bars, 126 BPM, A).
    python3 proto.py <outdir>

The lead CHARACTER is a jaw harp (mouth harp): a buzzing reed whose melody lives in the natural
harmonic series of A (the 7th harmonic is a 'wrong', flat G -> ancient and a little unsettling).
Wooden temple blocks answer it in its gaps; bronze gong-chimes mark the big accents (gods appear).

Bar map (16th steps, swing 57 % on the off-16ths):
  1  hook A    bronze + sub hit at 0.000; heavy kick on 1 & 3, light on 2 & 4; clacks on the 'and' of 2 & 4
  2  hook B    the jaw 'talks' high (harmonics 12-11-10); hand drums enter
  3  hook A    seed rattles; temple blocks answer 'tok-tok'
  4  hook B -> FREEZE on beat 4: everything stops, one jaw 'boing' sweeps up alone
  5  DROP-IN   bronze + sub; the kick goes BROKEN-TRIBAL (1, 2a, 3&, 4); bass doubles; jaw an octave of harmonics higher
  6  hook B    temple-block run 'ta-ka-ta-ka' answers
  7  STOP-TIME the whole band hits only WITH the jaw on 1, 1a, 2& ... then the groove snaps back on beat 3
  8  hook B -> tom triplet fill -> final bronze hit on the next downbeat
"""
import sys, os, json
import numpy as np
import soundfile as sf
import dsp as D
from dsp import SR
import ritual as R
import engine as E

BPM = 126.0
BEAT = 60 / BPM; S16 = BEAT / 4; BAR = 4 * BEAT
SW = 0.57
NB = 8
END = NB * BAR + 0.75
A1, E2, G1, C2, D2 = 33, 40, 31, 36, 38
OUT = "FORGOTTEN_GODS_V3_HOOK.wav"


def T(bar, s, swing=True):
    w = np.floor(s); fr = s - w
    if swing and int(w) % 2 == 1:
        s = w + (SW - 0.5) * 2 + fr * (1 - (SW - 0.5) * 2)
    return bar * BAR + s * S16


# hook phrases: (step, len, harmonic, opts)
HOOK_A = [(0, 3, 8, {}), (3, 3, 6, {}), (6, 2, 7, {"choke": True}), (10, 1, 8, {}), (11, 1, 9, {"pluck": False}),
          (12, 3, 10, {"choke": True})]
HOOK_B = [(0, 2, 12, {"sweep_from": 8, "sweep_t": 0.05}), (2, 1, 11, {"pluck": False}), (3, 3, 10, {}),
          (6, 2, 8, {"choke": True}), (10, 1, 6, {}), (11, 1, 7, {"pluck": False}), (12, 2, 6, {}),
          (14, 2, 4, {"choke": True})]
HOOK_A_HI = [(0, 3, 12, {"sweep_from": 6, "sweep_t": 0.06}), (3, 3, 10, {}), (6, 2, 11, {"choke": True}),
             (10, 1, 12, {}), (11, 1, 14, {"pluck": False}), (12, 3, 16, {"choke": True})]

NAMES = ["kick", "bass", "lead", "wood", "bronze", "tom", "rattle", "clack", "fx", "sub"]
CUES = []
EVENTS = {}


def ev(k, t):
    EVENTS.setdefault(k, []).append(round(float(t), 4))


def cue(bar, s, text):
    CUES.append(dict(time=round(T(bar, s, False), 4), bar=bar + 1, step=s, text=text))


def build():
    S = E.Song(END + 1.0, NAMES, seed=126)
    jaw = []

    def kick(b, s, heavy=True, sw=False):
        S.add("kick", R.tribal_kick(1.0 if heavy else 0.6, weight=1.0 if heavy else 0.55), T(b, s, sw))
        S.kicks.append(T(b, s, sw)); ev("kick_heavy" if heavy else "kick_light", T(b, s, sw))

    def bass(b, s, m, l, v=1.0, **kw):
        S.add("bass", R.rubber_bass(m, l * S16, v, **kw), T(b, s)); ev("bass", T(b, s))

    def clack(b, s, v=0.9):
        S.add("clack", R.clack(v), T(b, s), 1.0, 0.25); ev("clack", T(b, s))

    def snap(b, s, v=1.0):
        S.add("clack", R.snap(v), T(b, s), 1.0, -0.2); ev("snap", T(b, s))

    def hook(b, ph, upto=16):
        for (s, l, h, o) in ph:
            if s < upto:
                jaw.append((T(b, s), l * S16, h, o)); ev("jaw", T(b, s))

    def toms(b, pat, v=1.0):
        for s, f, k, vv in pat:
            S.add("tom", R.tom(f, vv * v, k), T(b, s) + S.human(0.003), 1.0, 0.35 if f > 150 else -0.35)
            ev("tom", T(b, s))

    def rattles(b, upto=16, frm=0, v=1.0):
        for s in range(frm, upto):
            S.add("rattle", R.rattle(v * (0.95 if s % 4 == 2 else (0.55 if s % 2 else 0.33)), seed=b * 16 + s),
                  T(b, s) + S.human(0.002), 1.0, -0.4)

    def blocks(b, notes, v=1.0):
        for s, m in notes:
            S.add("wood", R.temple_block(m, v), T(b, s), 1.0, 0.4 if m > 76 else -0.1); ev("block", T(b, s))

    def god(b, s=0, v=1.0, m=57):
        t = T(b, s, False)
        S.add("bronze", R.bronze(m, 2.2, v), t, 1.0, -0.15)
        S.add("bronze", R.bronze(m + 12, 1.6, v * 0.6, sag=-50), t, 1.0, 0.3)
        S.add("sub", R.sub_drop(v), t)
        ev("god_hit", t)

    TOMS_A = [(3, 120, "mute", .7), (7, 180, "open", .8), (10, 260, "slap", .7), (11, 120, "mute", .5), (15, 180, "open", .6)]
    TOMS_B = [(3, 120, "mute", .7), (6, 260, "slap", .5), (7, 180, "open", .8), (13, 120, "open", .6)]
    BOUNCE = [(2, A1, 2, {}), (5, A1, 1, {"boing": 4}), (9, E2, 1, {}), (14, G1, 2, {"slide_to": A1})]

    # ---------------------------------------------------------------- bar 1
    god(0, 0, 1.0)
    cue(0, 0, "GOD HIT at 0.000: bronze gong-chime + sub; the jaw harp speaks (hook A)")
    hook(0, HOOK_A)
    for s in (0, 4, 8, 12):
        kick(0, s, s in (0, 8))
    clack(0, 6); clack(0, 14)
    for s, m, l, kw in BOUNCE:
        bass(0, s, m, l, **kw)
    cue(0, 8, "heavy kick on 3 (heavy/light alternation: 1 & 3 heavy, 2 & 4 light)")
    # ---------------------------------------------------------------- bar 2
    hook(1, HOOK_B)
    for s in (0, 4, 8, 12):
        kick(1, s, s in (0, 8))
    clack(1, 6); clack(1, 14); snap(1, 12)
    for s, m, l, kw in BOUNCE:
        bass(1, s, m, l, **kw)
    toms(1, TOMS_B)
    cue(1, 0, "the jaw 'talks' high (12-11-10 harmonics): face change; hand drums enter")
    cue(1, 12, "finger-snap on 4")
    # ---------------------------------------------------------------- bar 3
    hook(2, HOOK_A)
    for s in (0, 4, 8, 12):
        kick(2, s, s in (0, 8))
    clack(2, 6); clack(2, 14)
    for s, m, l, kw in BOUNCE:
        bass(2, s, m, l, **kw)
    toms(2, TOMS_A); rattles(2)
    blocks(2, [(8, 81), (9, 76)])
    cue(2, 0, "seed rattles start (swung 16ths)")
    cue(2, 8, "temple blocks answer: 'tok-tok'")
    # ---------------------------------------------------------------- bar 4 -> FREEZE
    hook(3, HOOK_B, upto=12)
    for s in (0, 4, 8):
        kick(3, s, s in (0, 8))
    clack(3, 6)
    for s, m, l, kw in BOUNCE[:3]:
        bass(3, s, m, l, **kw)
    toms(3, [t for t in TOMS_B if t[0] < 12]); rattles(3, upto=12)
    jaw.append((T(3, 12, False), 2 * S16, 8, {"sweep_from": 3, "sweep_t": 0.16, "v": 1.4}))      # 'bo-'
    jaw.append((T(3, 14, False), 2 * S16, 16, {"sweep_from": 8, "sweep_t": 0.2, "v": 1.6}))       # '-OING'
    ev("boing", T(3, 14, False))
    ev("freeze", T(3, 12)); ev("boing", T(3, 12))
    cue(3, 12, "FREEZE: the band stops dead; the jaw harp alone goes 'bo-OING' (sudden expression / zoom)")
    # ---------------------------------------------------------------- bar 5: drop-in, broken tribal kick
    god(4, 0, 1.0, m=52)
    cue(4, 0, "DROP-IN: bronze + sub; the kick turns BROKEN-TRIBAL (1, 2a, 3&, 4), bass doubles, jaw jumps higher")
    hook(4, HOOK_A_HI)
    for s, h in ((0, True), (7, False), (10, True), (12, False)):
        kick(4, s, h, sw=True)
    snap(4, 4); snap(4, 12); clack(4, 14)
    for s, m, l, kw in ((2, A1, 1, {}), (3, A1 + 12, 1, {"boing": 3}), (6, A1, 1, {}), (9, E2, 1, {}), (11, A1, 1, {}),
                        (14, G1, 2, {"slide_to": A1})):
        bass(4, s, m, l, **kw)
    toms(4, [(1, 120, "mute", .6), (3, 180, "open", .8), (5, 260, "slap", .6), (8, 120, "open", .9), (11, 180, "open", .7),
             (13, 260, "slap", .7), (15, 120, "mute", .6)])
    rattles(4)
    # ---------------------------------------------------------------- bar 6
    hook(5, HOOK_B)
    for s, h in ((0, True), (7, False), (10, True), (12, False)):
        kick(5, s, h, sw=True)
    snap(5, 4); snap(5, 12)
    for s, m, l, kw in ((2, A1, 1, {}), (3, A1 + 12, 1, {"boing": 3}), (6, A1, 1, {}), (9, E2, 1, {}), (11, A1, 1, {})):
        bass(5, s, m, l, **kw)
    toms(5, [(1, 120, "mute", .6), (3, 180, "open", .8), (8, 120, "open", .9), (11, 180, "open", .7)])
    rattles(5)
    blocks(5, [(12, 84), (13, 81), (14, 76), (15, 72)], 1.0)
    cue(5, 12, "temple-block run 'ta-ka-ta-ka' answers the jaw (melodic response: comic/uncanny move)")
    # ---------------------------------------------------------------- bar 7: STOP-TIME unison hits
    god(6, 0, 0.75, m=57)
    cue(6, 0, "STOP-TIME: the whole band hits only together with the jaw (1, 1a, 2&) -- synchronized poses")
    for s in (0, 3, 6):
        kick(6, s, True)
        S.add("tom", R.tom(120, 0.9, "open"), T(6, s), 1.0, -0.3)
        S.add("clack", R.clack(1.0), T(6, s), 1.0, 0.25)
        bass(6, s, A1 if s != 3 else E2, 2 if s < 6 else 1)
        ev("stop_hit", T(6, s))
    hook(6, HOOK_A)
    for s in (8, 12):
        kick(6, s, s == 8)
    clack(6, 14)
    for s, m, l, kw in BOUNCE[2:]:
        bass(6, s, m, l, **kw)
    rattles(6, frm=8)
    toms(6, [(10, 260, "slap", .7), (11, 120, "mute", .5), (15, 180, "open", .6)])
    cue(6, 8, "groove snaps back on beat 3")
    # ---------------------------------------------------------------- bar 8: hook B + triplet tom fill
    hook(7, HOOK_B, upto=8)
    for s in (0, 4):
        kick(7, s, s == 0)
    clack(7, 6)
    for s, m, l, kw in BOUNCE[:2]:
        bass(7, s, m, l, **kw)
    rattles(7, upto=8)
    for j in range(6):            # 8th-note triplets over beats 3-4: an 'off-grid' fill that lands on the one
        t = T(7, 8, False) + j * (2 * BEAT / 6)
        f = [260, 220, 180, 150, 120, 100][j]
        S.add("tom", R.tom(f, 0.75 + 0.05 * j, "open"), t, 1.0, (-0.4, 0.4)[j % 2])
    ev("triplet_fill", T(7, 8, False))
    blocks(7, [(9, 81), (11, 76)], 0.7)
    cue(7, 8, "TRIPLET tom fill (against the straight beat) -> lands on the next downbeat")
    # ---------------------------------------------------------------- final hit (bar 9, beat 1)
    ft = NB * BAR
    god(NB, 0, 1.0)
    kick(NB, 0, True)
    S.add("bass", R.rubber_bass(A1, 0.5, 1.0, boing=12, boing_t=0.06), ft)
    jaw.append((ft, 0.6, 8, {"sweep_from": 16, "sweep_t": 0.12}))
    S.add("tom", R.tom(100, 1.0, "open"), ft, 1.0, 0.0)
    cue(NB, 0, "FINAL HIT: bronze + kick + sub, the jaw 'boing' falls from harmonic 16 to 8")

    S.add("lead", R.jaw_harp(sorted(jaw, key=lambda q: q[0]), END + 0.5, f0=110.0, q=24.0), 0.0)
    # freeze: silence everything except the jaw + its reverb during bar 4 beat 4
    a, b = int(T(3, 12, False) * SR), int(T(4, 0, False) * SR)
    for tr in ("kick", "bass", "wood", "tom", "rattle", "clack", "sub"):
        g = np.ones(S.N); g[a:b] = 0
        from scipy.ndimage import uniform_filter1d
        S.T[tr] *= uniform_filter1d(g, int(0.004 * SR))[:, None]
    return S


def mix(S):
    k = S.kicks
    ch = {
        "kick":   E.chain(S.T["kick"], hp=30, eq=[(55, 1.5, 1.0), (350, -2.5, 1.0), (2500, 1.0, 1.0)]) * D.db(-1.0),
        "sub":    E.chain(S.T["sub"], hp=28, lp=200) * D.db(-6),
        "bass":   E.pump(E.chain(S.T["bass"], hp=30, eq=[(110, 1.5, 1.0), (500, -1.5, 1.0)], comp=(-16, 3.0, 0.003, 0.08)),
                         k, -5) * D.db(0.5),
        "lead":   E.chain(S.T["lead"], hp=140, eq=[(400, -2.0, 1.0), (720, -3.0, 0.9), (1800, 1.5, 1.0), (4000, 3.0, 1.0), (8000, 2.0, 1.0)],
                          comp=(-18, 3.0, 0.003, 0.1)) * D.db(10.0),
        "wood":   E.chain(S.T["wood"], hp=250, comp=(-20, 2.5, 0.001, 0.06)) * D.db(0),
        "bronze": E.chain(S.T["bronze"], hp=150, eq=[(3000, -2.0, 1.0)]) * D.db(-5),
        "tom":    E.chain(S.T["tom"], hp=70, eq=[(140, 1.5, 1.0), (2500, 1.5, 1.0)], comp=(-20, 3.0, 0.002, 0.08)) * D.db(0),
        "rattle": E.chain(S.T["rattle"], hp=3500, width=1.4) * D.db(8),
        "clack":  E.chain(S.T["clack"], hp=400, eq=[(2000, 1.5, 1.0), (6000, 2.0, 1.0)]) * D.db(2),
        "fx":     S.T["fx"] * D.db(-8),
    }
    temple = D.make_ir(2.2, predelay=0.03, damp_hi=5500, damp_lo=180, size=1.6, seed=77)    # stone temple
    room = D.make_ir(0.5, predelay=0.005, damp_hi=8000, size=0.4, seed=78)
    send_t = ch["lead"] * 0.16 + ch["bronze"] * 0.5 + ch["wood"] * 0.3 + ch["clack"] * 0.15
    send_r = ch["tom"] * 0.3 + ch["clack"] * 0.3 + ch["rattle"] * 0.2
    wet = E.pump(D.convolve_st(D.hp(send_t, 220), temple) * 0.4, k, -5) + D.convolve_st(D.hp(send_r, 200), room) * 0.5
    dly = D.delay(D.hp(ch["lead"] * 0.12, 500), 3 * S16, fb=0.3, mix=1.0, lpf=4500, hpf=600, n_rep=4) - D.hp(ch["lead"] * 0.12, 500)
    full = sum(ch.values()) + wet + E.pump(dly * 0.6, k, -4)
    y, gr = E.master(full, -10.0, -1.2)
    n = int(END * SR)
    y = y[:n]
    kf = int(0.35 * SR)
    y[-kf:] *= (np.cos(np.linspace(0, np.pi / 2, kf)) ** 2)[:, None]
    return y, gr, ch


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else ".."
    os.makedirs(out, exist_ok=True)
    D.reseed(126)
    S = build()
    y, gr, ch = mix(S)
    lu, tp = D.lufs(y), D.true_peak_db(y)
    print(f"LUFS {lu:.2f}  TP {tp:.2f}  GR {gr:.2f}  len {len(y) / SR:.2f}s")
    r = np.random.default_rng(1)
    sf.write(os.path.join(out, OUT), y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, SR, subtype="PCM_24")
    if "--stems" in sys.argv:
        os.makedirs(os.path.join(out, "stems"), exist_ok=True)
        for k_, v in ch.items():
            sf.write(os.path.join(out, "stems", k_ + ".wav"), v[:len(y)], SR, subtype="PCM_24")
    json.dump(dict(title="FORGOTTEN GODS V3 -- hook prototype", bpm=BPM, swing_16ths=SW, key="A (jaw harp harmonic series)",
                   duration_seconds=round(len(y) / SR, 3), bar_seconds=round(BAR, 5), loudness_lufs=round(lu, 2),
                   true_peak_dbtp=round(tp, 2), cues=CUES, events={k_: sorted(set(v)) for k_, v in EVENTS.items()}),
              open(os.path.join(out, "FORGOTTEN_GODS_V3_HOOK_CUES.json"), "w"), indent=1)
