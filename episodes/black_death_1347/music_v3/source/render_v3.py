"""
Render, mix and master THE BLACK DEATH V3 concept previews.

    python3 render_v3.py A A1_snap            lab sketch  -> ../lab/BD3_LAB_A1_snap.wav
    python3 render_v3.py A A1_snap --final    the chosen preview -> ../BLACK_DEATH_V3_A_MEDIEVAL_BOUNCE.wav (+ stems)

The mix/master chain is the V2 one (render_v2.py): active-RMS layer targets, kick-keyed sidechain, sends (room,
plate, hall, dotted-8th delay), bus clipping before the stems, linear master (EQ, mono < 120 Hz, width) + glue +
4x-oversampled look-ahead true-peak limiter computed on the full mix and applied to every stem, TPDF dither.
Previews are mastered to -13.0 LUFS integrated (the loudness of Kuru V3; Tetanus is -12.5), true peak <= -1.2 dBTP.
"""
import json
import os
import sys
import time

import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d

import concepts as CO
import v3_core as S
from engine import SR, filt, peq, shelf

HERE = os.path.dirname(os.path.abspath(__file__))
TARGET_LUFS = -13.0
CEIL_DBTP = -1.2
FINAL_NAMES = {"A": "BLACK_DEATH_V3_A_MEDIEVAL_BOUNCE", "B": "BLACK_DEATH_V3_B_DARK_FOLK_DANCE",
               "C": "BLACK_DEATH_V3_C_MEDIEVAL_EURODANCE"}

# active-RMS targets in dB (relative scale; kick = -1)
TARGET = {
    "kick": -1.0, "clap": -11.0, "cajon": -16.5, "hat": -17.0, "ohat": -17.5, "shaker": -19.0, "tamb": -19.0,
    "bongo": -13.5, "tumba": -15.0, "wood": -18.0, "darb": -14.5, "riq": -18.0, "frame": -13.0, "fcym": -25.0,
    "bass": 0.5, "boom": -12.0, "fx": -14.0,
    "lead": -4.5, "lead_lo": -15.0, "recorder": -10.0, "dulcimer": -13.5, "chops": -14.0, "harpbed": -19.0,
    "fiddle": -11.0, "organum": -12.5, "answer": -12.0, "ost": -14.0, "drone": -24.0,
    "synth": -5.0, "arp": -14.0, "harp": -15.0, "organ": -12.5,
}
CONCEPT_TARGET = {
    "A": {"bass": 1.5},
    "B": {"recorder": -7.0, "fiddle": -13.0, "riq": -20.0, "shaker": -21.0, "hat": -19.0, "ost": -13.0},
    "C": {"recorder": -12.0, "synth": -8.0, "bass": 0.5, "ohat": -19.5, "hat": -19.0, "tamb": -21.0, "arp": -13.0,
          "organ": -11.5},
}
DUCK = {"bass": 0.8, "organ": 0.35, "ost": 0.2, "chops": 0.25, "arp": 0.2, "harpbed": 0.2, "dulcimer": 0.15,
        "tumba": 0.2, "darb": 0.15, "drone": 0.45, "answer": 0.1}


def active_rms_db(x, floor=30.0):
    m = np.abs(x).max(1) if x.ndim > 1 else np.abs(x)
    if m.max() <= 0:
        return None
    env = np.sqrt(filt((x ** 2).mean(1) if x.ndim > 1 else x ** 2, "low", 20).clip(1e-14))
    sel = env > env.max() * 10 ** (-floor / 20)
    return 10 * np.log10(((x[sel] ** 2).mean()) + 1e-14)


def make_ir(sec, er=True, damp=6500, seed=7, pre=0.0, lowcut=250):
    r = np.random.default_rng(seed)
    n = int(sec * SR); t = np.arange(n) / SR; ir = np.zeros((n, 2))
    for c in range(2):
        nz = filt(r.normal(0, 1, n), "low", damp)
        ir[:, c] = nz * np.exp(-t / (sec / 6.9 * 2)) * np.minimum(1, t / 0.012)
        if er:
            for d, g in ((0.009, 0.5), (0.017, 0.35), (0.026, 0.3), (0.037, 0.22), (0.051, 0.15)):
                ir[int((d + 0.0023 * c) * SR), c] += g * 8
    ir = filt(ir, "high", lowcut)
    if pre:
        ir = np.vstack([np.zeros((int(pre * SR), 2)), ir])
    return ir / np.sqrt((ir ** 2).sum())


def conv(x, ir):
    return np.stack([signal.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], 1)


def dotted_delay(x, fb=0.32, reps=6):
    """Kuru's dotted-8th ping-pong echo on the lead, band-passed 400 Hz - 4.5 kHz"""
    d = int(round(S.BEAT * 0.75 * SR))
    src = filt(filt(x.mean(1), "high", 400), "low", 4500)
    y = np.zeros((len(x), 2))
    g = 1.0
    for k in range(1, reps + 1):
        g *= fb if k > 1 else 1.0
        if k * d >= len(x):
            break
        y[k * d:, k % 2] += src[:len(x) - k * d] * g
    return y


def duck_env(times, n, att=0.002, hold=0.02, rel=0.13):
    """1 at each kick (2 ms attack, 20 ms hold), exponential release; the bass is back up by the 8th offbeat"""
    env = np.zeros(n)
    L = int((att + hold + rel * 5) * SR)
    t = np.arange(L) / SR
    shape = np.where(t < att, t / att, np.where(t < att + hold, 1.0, np.exp(-(t - att - hold) / rel)))
    for tk in times:
        i = int(round((tk - att) * SR))
        if i < 0 or i >= n:
            continue
        m = min(L, n - i)
        env[i:i + m] = np.maximum(env[i:i + m], shape[:m])
    return env



def mix(T, concept, report=None):
    IR_ROOM = make_ir(1.2)
    IR_PLATE = make_ir(0.85, er=False, damp=8000, seed=9, pre=0.015)
    IR_HALL = make_ir(2.6, er=True, damp=4800, seed=11, pre=0.03, lowcut=200)
    sc = 1 - 0.62 * duck_env(S.KICKS, S.N)
    tgt = dict(TARGET); tgt.update(CONCEPT_TARGET.get(concept, {}))
    stems = {s: np.zeros((S.N, 2)) for s in S.STEMS}
    sends = {s: [np.zeros((S.N, 2)) for _ in range(4)] for s in S.STEMS}
    gains = {}
    for k, tr in T.items():
        x = tr.buf
        a = active_rms_db(x)
        if a is None:
            continue
        g = 10 ** ((tgt[k] - 6.0 - a) / 20)
        gains[k] = (round(a, 1), round(20 * np.log10(g), 1))
        x = x * g
        if k in DUCK:
            x = x * (1 - DUCK[k] + DUCK[k] * sc)[:, None]
        if k == "bass":
            x = filt(x, "high", 30)
        elif k in ("kick", "boom"):
            x = filt(x, "high", 25)
        elif k in ("tumba", "darb", "frame", "drone"):
            x = filt(x, "high", 60)
        elif k in ("chops", "ost", "organ", "lead_lo"):
            x = filt(x, "high", 170)
        else:
            x = filt(x, "high", 110)
        if k in ("shaker", "tamb", "clap", "hat", "ohat", "riq", "cajon", "fcym"):
            x = filt(x, "low", 10500)
        if k == "kick":
            x = peq(x, 200, -3.0, 1.2)
        if k in ("clap", "cajon"):
            x = filt(x, "high", 160)
        if k == "bass":
            x = peq(x, 800, -2.0, 1.2)
        if k in ("recorder", "organum"):
            x = peq(peq(x, 620, -3.0, 0.9), 2400, 2.5, 0.9)
        if k == "lead":
            x = peq(peq(x, 320, -2.0, 0.9), 2800, 1.5, 0.9)
        if k == "synth":
            x = peq(peq(x, 450, -2.0, 0.9), 3200, 1.0, 0.9)
        if k in ("organ",):
            x = peq(x, 420, -3.0, 0.9)
        if k in ("ost", "chops"):
            x = peq(x, 480, -2.5, 0.9)
        stems[tr.stem] += x
        sends[tr.stem][0] += x * tr.rev
        sends[tr.stem][1] += x * tr.plate
        sends[tr.stem][2] += x * tr.hall
        sends[tr.stem][3] += x * tr.dly
    for s, ratio in (("drums", 0.55), ("bass", 0.75)):
        pk = np.abs(stems[s]).max()
        if pk > 0:
            c = pk * ratio
            stems[s] = c * np.tanh(stems[s] / c)
    out = {}
    for s in S.STEMS:
        y = stems[s]
        if np.abs(sends[s][0]).max() > 0:
            y = y + conv(sends[s][0], IR_ROOM)
        if np.abs(sends[s][1]).max() > 0:
            y = y + conv(sends[s][1], IR_PLATE) * 0.9
        if np.abs(sends[s][2]).max() > 0:
            hall = conv(sends[s][2], IR_HALL) * 1.1
            y = y + hall * (1 - 0.35 + 0.35 * sc)[:, None]
        if np.abs(sends[s][3]).max() > 0:
            y = y + dotted_delay(sends[s][3]) * (1 - 0.4 + 0.4 * sc)[:, None]
        out[s] = y
    if report is not None:
        report["gains"] = gains
    return out


# ---------------------------------------------------------------------------- master (linear per stem)
def master_eq(x):
    x = filt(x, "high", 27)
    x = peq(x, 38, -1.5, 1.0)                # below the kick's G1 tail
    x = shelf(x, 95, 1.5, high=False)
    x = peq(x, 230, -1.0, 0.9)               # low-mid mud of kick + tumba + lute bodies
    x = peq(x, 3000, 1.0, 0.8)               # presence: recorder and gurdy read on a phone
    x = shelf(x, 11000, -0.5)
    for f, g, q in CONCEPT_EQ.get(_CUR[0], []):    # per-concept tonal match to the Kuru/Tetanus average
        x = shelf(x, f, g, high=False) if q == "ls" else peq(x, f, g, q)
    return x


# measured with lab_qa.py (band deviation vs the KURU V2/V3 + TETANUS average): A had too little 30-60 Hz and
# too much 500-1000 Hz, B and C a +4..+6 dB bump at 1-2 kHz (recorder/synth body) and too much 4-8 kHz
CONCEPT_EQ = {"A": [(60, 1.5, "ls"), (700, -2.0, 0.9), (1500, -0.8, 1.0)],
              "B": [(60, 1.2, "ls"), (1400, -2.0, 0.9), (5500, -1.2, 0.8)],
              "C": [(1400, -2.5, 0.9), (5500, -1.5, 0.8)]}
_CUR = [None]


def mono_low(x, fc=120):
    m = (x[:, 0] + x[:, 1]) / 2; s = (x[:, 0] - x[:, 1]) / 2
    s = filt(s, "high", fc, order=4)
    return np.stack([m + s, m - s], 1)


def width(x, amt=1.18):
    m = (x[:, 0] + x[:, 1]) / 2; s = (x[:, 0] - x[:, 1]) / 2
    s = s + filt(s, "high", 300) * (amt - 1)
    return np.stack([m + s, m - s], 1)


def lin_chain(x):
    return width(mono_low(master_eq(x)))


def glue_gain(x, thr_db=-16, ratio=2.0, att=0.012, rel=0.16):
    lvl = np.sqrt(filt((x ** 2).mean(axis=1), "low", 12).clip(1e-12))
    g = 10 ** (-np.maximum(0, 20 * np.log10(lvl) - thr_db) * (1 - 1 / ratio) / 20)
    out = np.empty_like(g); prev = 1.0
    aa, ar = np.exp(-64 / (att * SR)), np.exp(-64 / (rel * SR))
    for i in range(0, len(g), 64):
        tgt = g[i:i + 64].min(); c = aa if tgt < prev else ar
        prev = c * prev + (1 - c) * tgt; out[i:i + 64] = prev
    return out


def limiter_gain(x, ceil, look=0.0025, rel=0.07):
    pad = np.vstack([x, np.zeros((256, 2))])
    up = signal.resample_poly(pad, 4, 1, axis=0)
    pk = np.abs(up).max(axis=1)[: len(x) * 4].reshape(-1, 4).max(axis=1)
    w = int(look * SR)
    pk = maximum_filter1d(pk, size=2 * w + 1)
    g = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    out = np.empty_like(g); prev = 1.0; ar = np.exp(-1 / (rel * SR))
    for i in range(len(g)):
        v = g[i]; prev = v if v < prev else ar * prev + (1 - ar) * v; out[i] = prev
    # smooth the attack so the gain never clicks, but never exceed the instantaneous need
    sm = np.convolve(out, np.hanning(2 * w + 1) / np.hanning(2 * w + 1).sum(), mode="same")
    return np.minimum(sm, g)


def lufs(x):
    import pyloudnorm as pyln
    return pyln.Meter(SR).integrated_loudness(x)


def true_peak_db(x):
    up = signal.resample_poly(x, 4, 1, axis=0)
    return 20 * np.log10(np.abs(up).max() + 1e-12)



def master(stems):
    proc = {s: lin_chain(x) for s, x in stems.items()}
    full = sum(proc.values())
    pre = 0.5 / np.abs(full).max()
    full = full * pre
    gg = glue_gain(full)
    ceil = 10 ** (CEIL_DBTP / 20) * 0.985
    drive = 10 ** ((TARGET_LUFS - lufs(full * gg[:, None])) / 20)
    for _ in range(4):
        y = full * gg[:, None] * drive
        lg = limiter_gain(y, ceil)
        lv = lufs(y * lg[:, None])
        drive *= 10 ** ((TARGET_LUFS - lv) / 20)
    y = full * gg[:, None] * drive
    lg = limiter_gain(y, ceil)
    gain = gg * lg * drive * pre
    gr = -20 * np.log10(lg)
    fade = np.ones(S.N); nf = int(0.45 * SR)
    fade[-nf:] = np.cos(np.linspace(0, np.pi / 2, nf)) ** 2
    fi = int(0.002 * SR); fade[:fi] = np.linspace(0, 1, fi)
    gain = gain * fade
    out = {s: x * gain[:, None] for s, x in proc.items()}
    body = gr[int(0.01 * SR): int((S.DURATION - 0.6) * SR)]
    return out, {"pre": pre, "drive": drive, "glue_min_db": float(20 * np.log10(gg.min())),
                 "limiter_max_gr_db": float(body.max()), "limiter_gt1db_pct": float((body > 1).mean() * 100)}


def render(concept, variant, final=False, seconds=12.0):
    t0 = time.time()
    _CUR[0] = concept
    T = CO.BUILDERS[concept](variant, seconds)
    rep = {}
    stems = mix(T, concept, rep)
    mst, info = master(stems)
    out = sum(mst.values())
    rng = np.random.default_rng(90)
    lsb = 1 / (2 ** 23)
    dith = (rng.uniform(-0.5, 0.5, out.shape) + rng.uniform(-0.5, 0.5, out.shape)) * lsb
    out_d = np.clip(out + dith, -1, 1 - lsb)
    lu = lufs(out_d); tp = true_peak_db(out_d)
    root = os.path.join(HERE, "..")
    if final:
        name = FINAL_NAMES[concept]
        path = os.path.join(root, name + ".wav")
        os.makedirs(os.path.join(root, "stems", concept), exist_ok=True)
        for s, x in mst.items():
            sf.write(os.path.join(root, "stems", concept, f"{name}_STEM_{S.STEMS.index(s) + 1:02d}_{s.upper()}.wav"),
                     x, SR, subtype="PCM_24")
        rec = dict(name=name, concept=concept, variant=variant, bpm=S.BPM, swing=S.SWING, duration=S.DURATION,
                   lufs=round(lu, 2), true_peak_dbtp=round(tp, 2), master=info, layer_gains=rep["gains"],
                   sections=[dict(bar=b + 1, name=n, time=round(t, 4)) for b, n, t in S.SECTIONS],
                   chords={str(b + 1): c for b, c in sorted(S.CHORDS.items())},
                   events=S.EVENTS, midi=[list(m) for m in S.MIDI_NOTES], stems=S.STEMS)
        os.makedirs(os.path.join(root, "work"), exist_ok=True)
        json.dump(rec, open(os.path.join(root, "work", f"score_{concept}.json"), "w"), indent=0, default=float)
    else:
        os.makedirs(os.path.join(root, "lab"), exist_ok=True)
        path = os.path.join(root, "lab", f"BD3_LAB_{variant}.wav")
    sf.write(path, out_d, SR, subtype="PCM_24")
    print(f"{concept} {variant}: LUFS {lu:.2f}  TP {tp:.2f} dBTP  glue {info['glue_min_db']:.1f} dB  "
          f"limiter max {info['limiter_max_gr_db']:.1f} dB (>1 dB {info['limiter_gt1db_pct']:.0f} %)  "
          f"{time.time() - t0:.0f} s -> {os.path.relpath(path, root)}")
    return path, rep, mst, out_d


if __name__ == "__main__":
    a = sys.argv[1:]
    final = "--final" in a
    a = [x for x in a if not x.startswith("--")]
    concept = a[0]
    variants = a[1:] or CO.VARIANTS[concept]
    for v in variants:
        render(concept, v, final=final)
