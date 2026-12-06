"""
Hook lab, round 2: the call-and-ECHO idea. The lead plays a short rhythmic call on beats 1-2; the
bass answers with the SAME rhythm two octaves down on beats 3-4. Three voicings are compared.
"""
import sys, os, json
import numpy as np
import soundfile as sf
import dsp as D
from dsp import SR
import synths as Y
import engine as E
from engine import t_of, S16, BAR
from hooks import drum_bed, rough_mix, score, NAMES, NB

F2, G2, Ab2, Bb2, C3, Db3, Eb3, E2, F3 = 41, 43, 44, 46, 48, 49, 51, 40, 53
F5, G5, Ab5, Bb5, C6, Db6, E5, Eb5, C5 = 77, 79, 80, 82, 84, 85, 76, 75, 72

RH = [0, 2, 3, 5, 6]                   # the motif's rhythm:  na . na NA- na NA-
LEN = [1, 1, 2, 1, 2]
CALLS = [[F5, F5, Ab5, G5, F5], [C6, C6, Db6, C6, Ab5], [F5, F5, Ab5, G5, F5], [Ab5, Ab5, G5, F5, E5]]
ECHO = [[F2, F2, Ab2, G2, F2], [F2, F2, E2, F2, Ab2], [F2, F2, Ab2, G2, F2], [F2, F2, C3, Db3, C3]]


def call(S, bar, k, fn, vel=1.0):
    out = []
    for i, (s, l) in enumerate(zip(RH, LEN)):
        m = CALLS[k % 4][i]
        d = l * S16 * 0.9
        if fn == "sync":
            x = Y.sync_lead(m, d, vel, r0=3.6, r1=1.8)
            x = x + 0.5 * Y.sync_lead(m - 12, d, vel, r0=2.4, r1=1.3, detune=12)
        elif fn == "ks":
            x = Y.ks_pluck(m, d + 0.25, vel, seed=bar * 16 + s, fold_drive=1.9)
            x = x[:len(x)] + 0.45 * np.pad(Y.sync_lead(m, d, vel, r0=2.8, r1=1.5), (0, max(0, len(x) - int((d + 0.04) * SR))))[:len(x)]
        S.add("lead", x, t_of(bar, s), 1.0, 0.0)
        out.append((bar * 16 + s, m))
    return out


def echo_pd(S, bar, k, vel=1.0):
    out = []
    for i, (s, l) in enumerate(zip(RH, LEN)):
        m = ECHO[k % 4][i]
        S.add("bass", Y.pd_bass(m, l * S16 * 0.9, vel, res0=8.5, res1=1.5), t_of(bar, s + 8), 1.0, 0.0)
        out.append(bar * 16 + s + 8)
    return out


def echo_acid(S, bar, k, notes_acc):
    for i, (s, l) in enumerate(zip(RH, LEN)):
        m = ECHO[k % 4][i] + 12
        notes_acc.append((t_of(bar, s + 8), l * S16 * 0.85, m, i in (2, 4), i == 3))
    return [bar * 16 + s + 8 for s in RH]


def sub_under(S, bar, k):
    """a short sub+PD pulse on the 'and' of 2 keeps the bounce while the lead calls"""
    S.add("bass", Y.pd_bass(F2, S16 * 1.6, 0.75, res0=4, res1=1.2), t_of(bar, 6) if False else t_of(bar, 7), 1.0, 0.0)
    return [bar * 16 + 7]


def cand(kind):
    def f(S):
        notes, bn, acc = [], [], []
        for b in range(NB):
            k = b % 4
            notes += call(S, b, k, "ks" if kind != "sync" else "sync")
            if kind == "acid":
                bn += echo_acid(S, b, k, acc)
            else:
                bn += echo_pd(S, b, k)
            bn += sub_under(S, b, k)
        if acc:
            S.add("bass", Y.acid(acc, NB * BAR, 1.0, cutoff=420, env_amt=2600, res=3.4), 0.0, 1.0, 0.0)
        return notes, bn
    return f


CANDS = {"R2a_echo_sync": cand("sync"), "R2b_echo_pluck": cand("pd"), "R2c_echo_acid": cand("acid")}

if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for name, fn in CANDS.items():
        D.reseed(7)
        S = E.Song(NB * BAR + 1.0, NAMES)
        drum_bed(S, NB)
        notes, bn = fn(S)
        y, gr, parts = rough_mix(S)
        sf.write(os.path.join(out, name + ".wav"), y, SR, subtype="PCM_24")
        sc = score(name, y, parts, notes, bn)
        # audibility of the lead in the mix (lead stem vs whole mix, 500 Hz - 5 kHz)
        L = D.bp(parts["lead"].mean(1), 1500, 0.5); M = D.bp(y.mean(1), 1500, 0.5)
        sc["lead_vs_mix_mid_db"] = round(float(10 * np.log10(np.mean(L ** 2) / np.mean(M ** 2))), 1)
        print(json.dumps(sc))
