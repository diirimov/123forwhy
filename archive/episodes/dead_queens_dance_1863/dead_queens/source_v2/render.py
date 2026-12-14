"""
THE DEAD QUEEN'S DANCE V2 -- mix, master, stems, beat & accent map.

  python3 render.py [outdir]          (default ..)     DQ2_REUSE=1 reuses the composed tracks (mix-only pass)

Mix follows the Dancing Plague chain: per-track level + kick sidechain + high-pass, room and plate sends per stem,
then the master EQ that was matched to the Dancing Plague reference, glue compression, soft clip, true-peak limiter.
Loop: the score runs 36 bars (64.962 s) + 4 s of tail; the tail is folded back onto the top before mastering,
so the file is exactly one loop long and its end flows into its start.
"""
import os, sys, json, csv, pickle
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d

import engine as E
from engine import SR, filt, peq, shelf
import score as S

HERE = os.path.dirname(os.path.abspath(__file__))
NAME = "THE_DEAD_QUEENS_DANCE_V2"
TARGET = -14.0
CEIL = 10 ** (-1.6 / 20)

LEVELS = {"kick": 1.85, "clap": 2.2, "tabor": 2.0, "tom": 0.8, "cym": 1.2,
          "riq": 3.0, "shaker": 2.6, "frame": 2.2, "wood": 2.2,
          "stomp": 1.6, "crowdclap": 1.6,
          "bass": 3.3, "sub": 2.6,
          "lute": 0.42, "chop": 0.22,
          "strings": 4.0, "fiddle": 2.9, "fiddle2": 2.4, "drone": 2.4,
          "recorder": 5.0, "flute": 1.4, "shawm": 2.8,
          "bell": 1.9, "organ": 3.5,
          "fx": 1.0, "boom": 1.3}
DUCK = {"bass": 0.8, "sub": 0.75, "chop": 0.45, "drone": 0.5, "lute": 0.2, "strings": 0.35, "organ": 0.35,
        "fiddle2": 0.12, "shawm": 0.1}
STEMS = sorted(set(v[3] for v in S.SPEC.values()))


def make_ir(sec, er=True, damp=6500, seed=7):
    r = np.random.default_rng(seed)
    n = int(sec * SR); t = np.arange(n) / SR; ir = np.zeros((n, 2))
    for c in range(2):
        nz = filt(r.normal(0, 1, n), "low", damp)
        ir[:, c] = nz * np.exp(-t / (sec / 6.9 * 2)) * np.minimum(1, t / 0.01)
        if er:
            for d, g in ((0.009, 0.5), (0.017, 0.35), (0.026, 0.3), (0.037, 0.22)):
                ir[int((d + 0.0023 * c) * SR), c] += g * 8
    ir = filt(ir, "high", 250)
    return ir / np.sqrt((ir ** 2).sum())


def sidechain(T):
    ke = filt(np.abs(T["kick"].buf[:, 0]), "low", 25); ke /= ke.max() + 1e-9
    return 1 - 0.6 * np.clip(ke * 2.5, 0, 1)


def channel(k, tr, sc):
    x = tr.buf * LEVELS[k]
    if k in DUCK:
        x = x * (1 - DUCK[k] + DUCK[k] * sc)[:, None]
    if k in ("bass", "sub"):
        x = filt(x, "high", 30)
    elif k not in ("kick", "tom", "boom", "stomp"):
        x = filt(x, "high", 55 if k in ("drone", "frame", "bell", "organ", "strings") else 100)
    if k == "recorder":
        x = peq(x, 2600, 1.5, 1.0)              # presence so the hook reads on phones
        x = peq(x, 5500, -1.5, 1.0)
    if k == "bass":                               # phone-speaker harmonics (from V1's QA)
        drv = np.tanh(filt(x, "low", 400) * 6.0)
        x = x + filt(filt(drv, "high", 250), "low", 1500) * 0.12
    if k in ("fiddle", "fiddle2", "strings"):
        x = filt(x, "low", 9000)
    return x


def mix(T):
    IR_ROOM = make_ir(1.3)
    IR_PLATE = np.vstack([np.zeros((int(0.015 * SR), 2)), make_ir(1.1, er=False, damp=8000, seed=9)])
    sc = sidechain(T)
    stems = {s: np.zeros_like(T["kick"].buf) for s in STEMS}
    sends = {s: [np.zeros_like(T["kick"].buf), np.zeros_like(T["kick"].buf)] for s in STEMS}
    for k, tr in T.items():
        if not np.any(tr.buf):
            continue
        x = channel(k, tr, sc)
        stems[tr.stem] += x
        sends[tr.stem][0] += x * tr.rev
        sends[tr.stem][1] += x * tr.plate
    out = {}
    for s in STEMS:
        wet = np.stack([signal.fftconvolve(sends[s][0][:, c], IR_ROOM[:, c])[: len(stems[s])] for c in range(2)], 1)
        wet2 = np.stack([signal.fftconvolve(sends[s][1][:, c], IR_PLATE[:, c])[: len(stems[s])] for c in range(2)], 1)
        out[s] = stems[s] + wet + wet2 * 0.9
    return out


SECTION_DB = {"hook": 1.5, "groove": 0.0, "drop_1": 0.0, "waltz": 0.8, "drop_2": 0.2, "climax": 1.3, "final": 0.8}


def automation(n):
    g = np.zeros(n)
    for b, nm, _ in S.SECTIONS:
        g[int(S.tt(b) * SR):] = SECTION_DB.get(nm, 0.0)
    k = int(0.05 * SR)
    g = np.convolve(np.pad(g, (k, k), mode="edge"), np.ones(2 * k) / (2 * k), mode="same")[k:-k]
    return (10 ** (g / 20))[:, None]


def fold(x):
    """wrap everything after the loop point back onto the start (seamless loop), then cut to one loop"""
    L = int(round(S.LOOP * SR))
    y = x[:L].copy()
    tail = x[L:]
    m = min(len(tail), L)
    y[:m] += tail[:m]
    return y


# ============================================================================ master (Dancing Plague chain)
def master_eq(x):
    x = filt(x, "high", 28)
    x = shelf(x, 110, 2.0, high=False)
    x = peq(x, 36, -2.0, 1.0)
    x = peq(x, 85, 2.0, 1.0)
    x = peq(x, 190, 1.0, 0.9)
    x = peq(x, 330, -3.0, 0.8)
    x = peq(x, 650, -1.0, 1.0)
    x = peq(x, 1700, 1.5, 0.7)
    x = peq(x, 2500, 1.5, 0.6)
    x = shelf(x, 4000, 0.5)
    x = shelf(x, 10000, -1.5)
    return x


def glue(x, thr_db=-15, ratio=2.0, att=0.012, rel=0.15):
    lvl = np.sqrt(filt((x ** 2).mean(axis=1), "low", 12).clip(1e-12))
    g = 10 ** (-np.maximum(0, 20 * np.log10(lvl) - thr_db) * (1 - 1 / ratio) / 20)
    out = np.empty_like(g); prev = 1.0
    aa, ar = np.exp(-64 / (att * SR)), np.exp(-64 / (rel * SR))
    for i in range(0, len(g), 64):
        tgt = g[i:i + 64].min(); c = aa if tgt < prev else ar
        prev = c * prev + (1 - c) * tgt; out[i:i + 64] = prev
    return x * out[:, None]


def limiter(x, ceil=CEIL, rel=0.06):
    up = signal.resample_poly(x, 4, 1, axis=0)
    pk = np.abs(up).max(axis=1)[: len(x) * 4].reshape(-1, 4).max(axis=1)
    pk = maximum_filter1d(pk, size=2 * int(0.003 * SR) + 1)
    g = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    out = np.empty_like(g); prev = 1.0; ar = np.exp(-1 / (rel * SR))
    for i in range(len(g)):
        v = g[i]; prev = v if v < prev else ar * prev + (1 - ar) * v; out[i] = prev
    return x * np.minimum(filt(out, "low", 400), g)[:, None]


def mono_bass(x, f=120):
    lo = filt(filt(x, "low", f), "low", f)
    m = lo.mean(axis=1, keepdims=True)
    return x - lo + np.repeat(m, 2, axis=1)


def stereo_width(x, amt=1.2):
    m = (x[:, 0] + x[:, 1]) / 2; s = (x[:, 0] - x[:, 1]) / 2
    s = filt(s, "high", 160) * amt
    return np.stack([m + s, m - s], 1)


WRAP = 3.0  # seconds of the loop's end processed ahead of its start, so filters/compressor/limiter are already settled


def circular(fn):
    """run fn on [end of loop | loop] and keep the loop: the file's first sample continues its last (seamless loop)"""
    def run(x, *a):
        k = int(WRAP * SR)
        return fn(np.concatenate([x[-k:], x]), *a)[k:]
    return run


@circular
def linear_part(x, pre):
    return stereo_width(mono_bass(master_eq(x) * pre))


@circular
def master(x, pre, drive):
    x = stereo_width(mono_bass(master_eq(x) * pre))
    x = glue(x)
    x = np.tanh(x * 1.3) / np.tanh(1.3)
    return limiter(x * drive)


def lufs(x):
    import pyloudnorm as pyln
    return pyln.Meter(SR).integrated_loudness(x)


def true_peak(x):
    return 20 * np.log10(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max())


# ============================================================================ maps
def write_maps(out, lu, tp, stem_info):
    beats = []
    sec_bars = [b for b, _, _ in S.SECTIONS] + [S.NBARS]
    for b in range(S.NBARS * 4):
        t = b * S.BEAT
        bar = b // 4
        sec = [nm for (sb, nm, _) in S.SECTIONS if sb <= bar][-1]
        beats.append(dict(i=b, t=round(t, 4), bar=bar + 1, beat=b % 4 + 1, downbeat=b % 4 == 0, section=sec,
                          frame30=int(round(t * 30)), frame60=int(round(t * 60))))
    secs = [dict(name=nm, bars=f"{b + 1}-{e}", start=round(S.tt(b), 3), end=round(S.tt(e), 3), description=d)
            for (b, nm, d), e in zip(S.SECTIONS, sec_bars[1:])]
    evs = sorted(set(S.ACCENTS))
    js = dict(
        title="THE DEAD QUEEN'S DANCE (V2: the cursed ballroom)", file=NAME + ".wav", bpm=S.BPM,
        key="E minor (Phrygian F, D# leading tone); climax bars 26-32 in F minor", time_signature="4/4",
        sample_rate=SR, bit_depth=24, channels=2, duration_s=round(S.LOOP, 4), bars=S.NBARS,
        beat_s=round(S.BEAT, 6), bar_s=round(S.BAR, 6), first_downbeat_s=0.0, loop_point_s=round(S.LOOP, 4),
        swing="off-16ths land at 52 % of the 8th; beats and 8ths are exactly on the grid",
        loudness_lufs=round(lu, 2), true_peak_dbtp=round(tp, 2),
        notes=("Beat i is at i * 60/133 s. Bar n starts at (n-1) * 1.804511 s. The file is exactly 36 bars: its end "
               "flows into its start (the last bar's ring-out is folded onto the opening), so it loops seamlessly. "
               "Accent strength 3 = biggest sync points."),
        sections=secs,
        accents=[dict(t=t, kind=k, label=l, strength=s, frame60=int(round(t * 60))) for t, k, l, s in evs],
        kicks=sorted(set(S.KICKS)),
        lead_notes=[dict(t=t, midi=m, instrument=i) for t, m, i in sorted(S.LEAD_NOTES)],
        beats=beats, stems=stem_info)
    base = os.path.join(out, "THE_DEAD_QUEENS_DANCE_V2_BEATMAP")
    json.dump(js, open(base + ".json", "w"), indent=1)
    with open(base + "_beats.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["beat_index", "time_s", "bar", "beat", "downbeat", "section", "frame30", "frame60"])
        for b in beats:
            w.writerow([b["i"], f"{b['t']:.4f}", b["bar"], b["beat"], int(b["downbeat"]), b["section"], b["frame30"], b["frame60"]])
    L = [f"# {js['title']}: beat & accent map", "",
         f"**{S.BPM:.0f} BPM**, {js['key']}, 4/4. Beat = {S.BEAT:.6f} s, bar = {S.BAR:.6f} s, {S.NBARS} bars = "
         f"**{S.LOOP:.3f} s** (seamless loop). Master {lu:.1f} LUFS integrated, {tp:.1f} dBTP.", "",
         "Beat *i* is at *i* × 60/133 s (first downbeat 0.000 s). Every beat is in `_beats.csv` and the JSON, with "
         "every kick and every lead-melody note.", "",
         "## Sections", "", "| Section | Bars | Start (s) | End (s) | What happens |", "|---|---|---|---|---|"]
    for s in secs:
        L.append(f"| {s['name']} | {s['bars']} | {s['start']:.3f} | {s['end']:.3f} | {s['description']} |")
    L += ["", "## Accents (strength 2-3)", "", "| Time (s) | Frame @60 | Kind | Accent |", "|---|---|---|---|"]
    for e in js["accents"]:
        if e["strength"] >= 2:
            L.append(f"| {e['t']:.3f} | {e['frame60']} | {e['kind']} | {e['label']} |")
    L += ["", "## Stems", "", f"Post-fader with their reverbs, through the master's EQ, at the master's gain, before its "
          f"compressor and limiter, with one common trim ({stem_info['_common_trim_db']} dB). Summed, they rebuild the master.", ""]
    for k, v in stem_info.items():
        if not k.startswith("_"):
            L.append(f"- `DQD2_{k}.wav`: {', '.join(v['tracks'])} (peak {v['peak_dbfs']} dBFS)")
    open(base + ".md", "w").write("\n".join(L) + "\n")


# ============================================================================ main
def main():
    out = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, ".."))
    cache = "/tmp/dq_cache/dq2_tracks.pkl"
    if os.environ.get("DQ2_REUSE") and os.path.exists(cache):
        T, S.SECTIONS[:], S.ACCENTS[:], S.KICKS[:], S.LEAD_NOTES[:] = pickle.load(open(cache, "rb"))
    else:
        print("composing ...")
        T = S.build()
        pickle.dump((T, S.SECTIONS, S.ACCENTS, S.KICKS, S.LEAD_NOTES), open(cache, "wb"), protocol=4)
    print("mixing ...")
    stems = {k: fold(v) for k, v in mix(T).items()}
    auto = automation(len(next(iter(stems.values()))))
    stems = {k: v * auto for k, v in stems.items()}
    full = sum(stems.values())
    pre = 0.5 / np.abs(master_eq(full)).max()
    drive = 1.0
    for _ in range(8):
        y = master(full, pre, drive)
        lu = lufs(y)
        drive *= 10 ** ((TARGET - lu) / 20)
        if abs(TARGET - lu) < 0.03:
            break
    final = master(full, pre, drive)
    lu, tp = lufs(final), true_peak(final)
    print(f"  {len(final) / SR:.3f} s  {lu:.2f} LUFS  {tp:.2f} dBTP  (drive {20 * np.log10(drive):+.1f} dB)")
    sf.write(os.path.join(out, NAME + ".wav"), final.astype(np.float32), SR, subtype="PCM_24")
    stem_info = {"_common_trim_db": 0.0}
    if not os.environ.get("DQ2_NOSTEMS"):
        sd = os.path.join(out, "stems_v2"); os.makedirs(sd, exist_ok=True)
        St = {k: linear_part(v, pre) * drive for k, v in stems.items() if np.any(v)}
        pk = max(np.abs(v).max() for v in St.values())
        trim = min(1.0, 10 ** (-1.0 / 20) / pk)
        stem_info["_common_trim_db"] = round(20 * np.log10(trim), 2)
        for k, v in St.items():
            v = v * trim
            sf.write(os.path.join(sd, f"DQD2_{k}.wav"), v.astype(np.float32), SR, subtype="PCM_24")
            stem_info[k] = dict(tracks=[t for t, sp in S.SPEC.items() if sp[3] == k],
                                peak_dbfs=round(float(20 * np.log10(np.abs(v).max())), 2))
    write_maps(out, lu, tp, stem_info)
    print("wrote", os.path.join(out, NAME + ".wav"))


if __name__ == "__main__":
    main()
