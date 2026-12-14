"""
Groove lab: four different grooves + hooks (4 bars each at 126 BPM), rendered and measured.
    python3 lab.py <outdir>
"""
import sys, os, json
import numpy as np
import soundfile as sf
import librosa
import dsp as D
from dsp import SR
import ritual as R
import engine as E

BPM = 126.0
BEAT = 60 / BPM; S16 = BEAT / 4; BAR = 4 * BEAT
A1, C2, D2, E2, G1, F1, E1 = 33, 36, 38, 40, 31, 29, 28
NB = 4


def T(bar, s, swing=0.0):
    w = np.floor(s); fr = s - w
    if swing and int(w) % 2 == 1:
        s = w + (swing - 0.5) * 2 + fr * (1 - (swing - 0.5) * 2)
    return bar * BAR + s * S16


NAMES = ["kick", "bass", "lead", "perc", "rattle", "accent", "fx"]


class Lab:
    def __init__(self, nb=NB, seed=5):
        self.S = E.Song(nb * BAR + 1.5, NAMES, seed=seed)
        self.lead_on, self.bass_on, self.acc = [], [], []

    def kick(self, bar, s, v=1.0, w=1.0):
        self.S.add("kick", R.tribal_kick(v, weight=w), T(bar, s)); self.S.kicks.append(T(bar, s))

    def bass(self, bar, s, m, l, v=1.0, swing=0.0, **kw):
        self.S.add("bass", R.rubber_bass(m, l * S16, v, **kw), T(bar, s, swing)); self.bass_on.append(bar * 16 + s)


# ------------------------------------------------------------------------ G1 jaw-harp bounce
def g1(L, nb=NB, swing=0.57):
    HOOK_A = [(0, 3, 8, {}), (3, 3, 6, {}), (6, 2, 7, {}), (10, 1, 8, {}), (11, 1, 9, {"pluck": False}),
              (12, 4, 10, {"choke": True})]
    HOOK_B = [(0, 2, 12, {"sweep_from": 8}), (2, 1, 11, {"pluck": False}), (3, 3, 10, {}), (6, 2, 8, {"choke": True}),
              (10, 1, 6, {}), (11, 1, 7, {"pluck": False}), (12, 2, 6, {}), (14, 2, 4, {"choke": True})]
    ev = []
    for b in range(nb):
        ph = HOOK_A if b % 2 == 0 else HOOK_B
        for (s, l, h, o) in ph:
            if b == 3 and s >= 12:
                continue
            ev.append((T(b, s, swing), l * S16, h, o)); L.lead_on.append(b * 16 + s)
        heavy = (0, 8)
        for s in (0, 4, 8, 12):
            if b == 3 and s == 12:
                continue            # the pause
            L.kick(b, s, 1.0 if s in heavy else 0.62, 1.0 if s in heavy else 0.55)
        for s in (6, 14):
            if not (b == 3 and s == 14):
                L.S.add("accent", R.clack(0.9), T(b, s, swing), 1.0, 0.25); L.acc.append(b * 16 + s)
        if b % 2 == 1:
            L.S.add("accent", R.snap(1.0), T(b, 12), 1.0, -0.2)
        # bass: bounces into the gaps of the jaw harp
        for (s, m, l, kw) in ((2, A1, 2, {}), (5, A1, 1, {"boing": 4}), (9, E2, 1, {}), (14, G1, 2, {"slide_to": A1})):
            if b == 3 and s >= 12:
                continue
            L.bass(b, s, m, l, 1.0, swing, **kw)
        toms = [(3, 120, "mute", .7), (7, 180, "open", .8), (10, 260, "slap", .7), (11, 120, "mute", .5), (15, 180, "open", .6)] \
            if b % 2 == 0 else [(3, 120, "mute", .7), (6, 260, "slap", .5), (7, 180, "open", .8), (13, 120, "open", .6)]
        for s, f, k, v in toms:
            L.S.add("perc", R.tom(f, v, k), T(b, s, swing) + L.S.human(0.003), 1.0, 0.35 if f > 150 else -0.35)
        for s in range(16):
            if b == 3 and s >= 12:
                continue
            L.S.add("rattle", R.rattle(0.95 if s % 4 == 2 else (0.55 if s % 2 else 0.35), seed=b * 16 + s),
                    T(b, s, swing) + L.S.human(0.002), 1.0, -0.4)
    # the pause answer: one jaw-harp 'boing' sweep up in the silence, then the downbeat hits
    ev.append((T(3, 12), 4 * S16, 12, {"sweep_from": 3, "sweep_t": 0.32}))
    L.S.add("lead", R.jaw_harp(ev, nb * BAR), 0.0)
    L.S.add("fx", R.sub_drop(0.8), nb * BAR)


# ------------------------------------------------------------------------ G2 temple-block shuffle
def g2(L, nb=NB, swing=0.62):
    A4, C5, D5, E5, G5, A5 = 69, 72, 74, 76, 79, 81
    HOOK = [[(0, A5), (3, G5), (4, E5), (7, D5), (8, E5), (10, A4), (11, C5)],
            [(0, A5), (3, G5), (4, E5), (7, D5), (8, C5), (9, D5), (10, A4)]]
    for b in range(nb):
        for s, m in HOOK[b % 2]:
            L.S.add("lead", R.temple_block(m, 1.0), T(b, s, swing), 1.0, 0.1); L.lead_on.append(b * 16 + s)
        for s, v in ((0, 1.0), (7, 0.7), (10, 0.9)):
            L.kick(b, s, v)
        L.S.add("accent", R.snap(1.0), T(b, 4), 1.0, 0.0); L.S.add("accent", R.snap(0.9), T(b, 12), 1.0, 0.0)
        for s, m, l in ((2, A1, 2), (6, C2, 1), (13, E2, 2), (15, G1, 1)):
            L.bass(b, s, m, l, 1.0, swing)
        for s in range(0, 16, 2):
            L.S.add("rattle", R.rattle(0.9 if s % 4 == 2 else 0.5, seed=s), T(b, s + 1, swing), 1.0, 0.3)


# ------------------------------------------------------------------------ G3 bronze stop-start
def g3(L, nb=NB):
    A4, C5, D5, E5, F5, G5 = 69, 72, 74, 76, 77, 79
    PH = [(0, E5, 0.9), (3, F5, 0.7), (6, E5, 0.6), (8, C5, 0.9), (11, D5, 0.7), (14, A4, 1.0)]
    for b in range(nb):
        stop = (b % 2 == 1)
        for s, m, l in PH:
            if stop and s >= 12:
                continue
            L.S.add("lead", R.bronze(m, l * 1.3), T(b, s), 1.0, 0.0); L.lead_on.append(b * 16 + s)
        for s in (0, 4, 8, 12):
            if stop and s == 12:
                continue
            L.kick(b, s, 1.0)
        for s, m in ((3, A1), (11, A1)):
            L.bass(b, s, m, 1, 1.0)
        for s in (2, 6, 10, 14):
            if stop and s >= 12:
                continue
            L.S.add("perc", R.tom(240, 0.6, "slap"), T(b, s), 1.0, 0.3)


# ------------------------------------------------------------------------ G4 berimbau ritual (half-time)
def g4(L, nb=NB, swing=0.55):
    for b in range(nb):
        for s, m, p, v in ((0, 45, 0, 1.0), (2, 45, 0, 0.5), (3, 45, 0, 0.5), (4, 47, 1, 1.0), (8, 45, 0, 0.9),
                           (10, 45, 0, 0.5), (11, 45, 0, 0.5), (12, 45, 1, 1.0)):
            L.S.add("lead", R.berimbau(m, 0.35, v, press=p), T(b, s, swing), 1.0, 0.0); L.lead_on.append(b * 16 + s)
        L.kick(b, 0, 1.0); L.kick(b, 8, 1.0); L.kick(b, 14, 0.5)
        L.S.add("accent", R.clack(1.0), T(b, 8), 1.0, 0.0)
        for s in (6, 14):
            L.bass(b, s, A1, 2, 1.0, swing)
        for s in range(16):
            L.S.add("rattle", R.rattle(0.8 if s % 2 else 0.4, seed=s), T(b, s, swing), 1.0, -0.3)


CANDS = {"G1_jaw_bounce": g1, "G2_block_shuffle": g2, "G3_bronze_stopstart": g3, "G4_berimbau_halftime": g4}


def mixdown(L):
    S = L.S
    k = S.kicks
    p = {
        "kick": E.chain(S.T["kick"], hp=30, eq=[(55, 1.5, 1.0), (350, -2.0, 1.0)]),
        "bass": E.pump(E.chain(S.T["bass"], hp=30, comp=(-16, 3.0, 0.003, 0.08)), k, -5) * D.db(-2),
        "lead": E.chain(S.T["lead"], hp=150, comp=(-18, 3.0, 0.003, 0.1), eq=[(2500, 2.0, 1.0)]) * D.db(0),
        "perc": E.chain(S.T["perc"], hp=80) * D.db(-5),
        "rattle": E.chain(S.T["rattle"], hp=3000) * D.db(-9),
        "accent": E.chain(S.T["accent"], hp=300) * D.db(-4),
        "fx": S.T["fx"] * D.db(-6),
    }
    ir = D.make_ir(1.1, predelay=0.012, damp_hi=7000, size=0.7, seed=9)
    wet = D.convolve_st(D.hp(p["lead"] * 0.22 + p["accent"] * 0.25 + p["perc"] * 0.15, 250), ir) * 0.45
    y, gr = E.master(sum(p.values()) + wet, -10.0, -1.2)
    return y, p


def measure(name, y, L):
    m = y.mean(1)
    r = librosa.resample(m, orig_sr=SR, target_sr=22050)
    o = librosa.onset.onset_strength(y=r, sr=22050)
    tempo, beats = librosa.beat.beat_track(onset_envelope=o, sr=22050)
    on = o[beats].mean(); off = np.delete(o, beats).mean()
    pc = float(np.mean(librosa.beat.plp(onset_envelope=o, sr=22050)))
    ls = set(p % 32 for p in L.lead_on); bs = set(p % 32 for p in L.bass_on)
    inter = len(ls ^ bs) / max(1, len(ls | bs))
    bsync = float(np.mean([p % 4 != 0 for p in L.bass_on])) if L.bass_on else 0
    lsync = float(np.mean([p % 4 != 0 for p in L.lead_on])) if L.lead_on else 0
    return dict(name=name, accent_contrast=round(float(on / off), 2), onset_cv=round(float(o.std() / o.mean()), 2),
                pulse=round(pc, 3), bass_sync=round(bsync, 2), lead_sync=round(lsync, 2), interplay=round(inter, 2),
                lead_events_per_bar=round(len(L.lead_on) / NB, 1))


if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    res = []
    for name, fn in CANDS.items():
        D.reseed(3)
        L = Lab()
        fn(L)
        y, p = mixdown(L)
        sf.write(os.path.join(out, name + ".wav"), y, SR, subtype="PCM_24")
        sc = measure(name, y, L); res.append(sc); print(json.dumps(sc))
    json.dump(res, open(os.path.join(out, "scores.json"), "w"), indent=1)
