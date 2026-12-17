"""MEDIEVAL LEPROSY -- QA (copied from the Lake Nyos hooks build; names, tempi and stem lists adapted) for the hook previews (I cannot listen; these measurements stand in for the ear).

usage: python3 qa.py [1 2 3] [--refs]      (stems must have been rendered with render.py X --stems)

Per preview:
  * loudness (integrated, short-term 3 s min/max), true peak, LRA proxy, mono fold-down loss
  * groove fingerprint (analyse.py, shared with the PTSD V3 study): kick bloom, sub "bounce" (bass on the
    off-16ths vs the beat), melodic-band space, bass movement, octave balance
  * phone-speaker proxy: 300 Hz high-pass + 8 kHz low-pass; level of each stem through it (does the bass still
    read? does the lead stay on top?)
  * harshness: 2-5 kHz and 5-10 kHz shares; grit (house grit_check) on the mix and per stem
  * clicks: second-derivative spikes above 6 kHz per stem
  * per-bar RMS of each melodic stem (catches level jumps between notes/zones)
  * lead pitch vs score (pYIN on the flute / sax / guitar stems, median cents)
--refs adds the same fingerprint for Kuru V3, Tetanus, Possessed Nuns and Dancing Plague (scratchpad copies).
"""
import os, sys, json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
import librosa
from scipy.signal import butter, sosfiltfilt, sosfilt
import analyse as AN
import grit_check as G

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, ".."))
SR = 48000
NAMES = {"1": "LEPROSY_HOOK_1_MEDIEVAL_BOUNCE", "2": "LEPROSY_HOOK_2_DARK_FOLK_CLUB", "3": "LEPROSY_HOOK_3_CURSED_FESTIVAL"}
INFO = {"1": (132.0, 0.58), "2": (136.0, 0.5), "3": (130.0, 0.62)}
REF = os.environ.get("LN_REF", "/tmp/claude-0/s/076734882488/scratchpad/ref")


def bp(x, lo, hi):
    if lo is None:
        sos = butter(4, hi, "lowpass", fs=SR, output="sos")
    elif hi is None:
        sos = butter(4, lo, "highpass", fs=SR, output="sos")
    else:
        sos = butter(4, [lo, hi], "bandpass", fs=SR, output="sos")
    return sosfiltfilt(sos, x, axis=0)


def short_term(x, win=3.0, hop=0.5):
    m = pyln.Meter(SR)
    out = []
    for t in np.arange(0, len(x) / SR - win + 1e-9, hop):
        seg = x[int(t * SR):int((t + win) * SR)]
        out.append(m.integrated_loudness(seg))
    return out


def rms_db(x):
    return float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12))


def qa(v):
    p = os.path.join(OUT, NAMES[v] + ".wav")
    x, sr = sf.read(p, always_2d=True)
    assert sr == SR
    bpm, sw = INFO[v]
    m = pyln.Meter(SR)
    r = {"file": os.path.basename(p), "duration_s": round(len(x) / SR, 3), "channels": x.shape[1],
         "lufs": round(m.integrated_loudness(x), 2)}
    from song import true_peak
    r["true_peak_dbtp"] = round(true_peak(x), 2)
    st = short_term(x)
    r["short_term_lufs_min_max"] = [round(min(st), 1), round(max(st), 1)]
    mono = x.mean(1, keepdims=True).repeat(2, 1)
    r["mono_foldown_loss_lu"] = round(m.integrated_loudness(mono) - r["lufs"], 2)
    r["first_second_lufs_momentary"] = round(pyln.Meter(SR, block_size=0.4).integrated_loudness(x[:int(0.8 * SR)]), 1)
    # groove fingerprint over the first 8 bars
    nb = 8
    fp = AN.analyse(v, p, bpm, 0.0, nb, sw)
    for k in ("kick_bloom_ms_to_-12dB", "bass_offbeat_vs_kick_db", "mid_space_frac(<-9dB)", "mid_step_std_db",
              "bass_distinct_per_bar", "bass_octave_jumps_per_bar", "side_to_mid_db", "octaves_db", "crest_db",
              "onsets_per_bar", "profile16_db"):
        r[k] = fp[k]
    # harshness shares
    mm = x.mean(1)
    tot = np.mean(mm ** 2)
    r["share_2k_5k_db"] = round(10 * np.log10(np.mean(bp(mm, 2000, 5000) ** 2) / tot), 1)
    r["share_5k_10k_db"] = round(10 * np.log10(np.mean(bp(mm, 5000, 10000) ** 2) / tot), 1)
    r["share_above_11k_db"] = round(10 * np.log10(np.mean(bp(mm, 11000, None) ** 2) / tot), 1)
    # grit
    gm = G.windows(x.mean(1), SR)
    r["grit_median_worst_db"] = [round(float(np.median(gm)), 1), round(float(np.max(gm)), 1)]
    # stems
    d = os.path.join(OUT, "stems", v)
    if os.path.isdir(d):
        phone, clicks, grit, perbar = {}, {}, {}, {}
        bar = 4 * 60 / bpm
        hs = butter(4, 6000, btype="high", fs=SR, output="sos")
        for f in sorted(os.listdir(d)):
            k = f[:-4]
            y, _ = sf.read(os.path.join(d, f), always_2d=True)
            ym = y.mean(1)
            if np.max(np.abs(ym)) < 1e-6:
                continue
            ph = bp(ym, 300, 8000)
            phone[k] = round(rms_db(ph), 1)
            h = sosfilt(hs, ym)
            spk = np.abs(np.diff(h, 2))
            loc = np.convolve(spk, np.ones(2400) / 2400, mode="same")
            c = np.where(spk > 25 * (loc + 1e-5))[0]
            ts = np.unique((c / SR).round(2))
            if len(ts):
                clicks[k] = ts[:8].tolist()
            gw = G.windows(ym, SR)
            if len(gw):
                grit[k] = round(float(np.median(gw)), 1)
            if k in ("flute", "fiddle", "lead", "strum", "psal", "harp", "strings", "gurdy", "bass", "kick"):
                vals = []
                for b in range(nb):
                    seg = ym[int(b * bar * SR):int((b + 1) * bar * SR)]
                    vals.append(round(rms_db(seg), 1))
                perbar[k] = vals
        r["phone_proxy_stem_rms_db"] = dict(sorted(phone.items(), key=lambda kv: -kv[1]))
        r["stem_clicks"] = clicks
        r["stem_grit_median_db"] = grit
        r["stem_rms_per_bar_db"] = perbar
        # pitch check of the sustained leads against the cue sheet
        cues = json.load(open(os.path.join(OUT, "cues", f"{v.upper()}_CUES.json")))
        pc = {}
        for k in ("flute", "fiddle", "lead", "strum", "flute_hi"):
            fpth = os.path.join(d, k + ".wav")
            if not os.path.exists(fpth):
                continue
            y = sf.read(fpth)[0].mean(1)
            devs = []
            for nt in cues["notes"]:
                if nt["track"] != k or nt["dur"] < 0.1:
                    continue
                a, b = int((nt["t"] + 0.04) * SR), int((nt["t"] + min(nt["dur"], 0.5) - 0.01) * SR)
                if b - a < 2048:
                    continue
                f0, vf, _ = librosa.pyin(y[a:b], fmin=60, fmax=2400, sr=SR, frame_length=2048, hop_length=256)
                f0 = f0[~np.isnan(f0)]
                if len(f0) < 3:
                    continue
                cents = 1200 * np.log2(np.median(f0) / librosa.midi_to_hz(nt["midi"]))
                cents = (cents + 600) % 1200 - 600            # octave-agnostic
                devs.append(cents)
            if devs:
                pc[k] = dict(n=len(devs), median_cents=round(float(np.median(devs)), 1),
                             p90_abs_cents=round(float(np.percentile(np.abs(devs), 90)), 1))
        r["lead_pitch_vs_score"] = pc
    return r


def refs():
    jobs = [("KURU V3 groove", f"{REF}/KURU_JUNGLE_DANCE_V3.wav", 140.0, 4 * 4 * 60 / 140, 8, 0.535),
            ("TETANUS groove", f"{REF}/TETANUS_MUSIC_ONLY.wav", 136.0, 2 * 4 * 60 / 136, 6, 0.5),
            ("POSSESSED NUNS", f"{REF}/THE_POSSESSED_NUNS_FINAL.wav", 132.0, 8 * 4 * 60 / 132, 8, 0.53),
            ("DANCING PLAGUE drop", f"{REF}/DANCING_PLAGUE_1518_EXTENDED.wav", 128.5, 52.30, 8, 0.52)]
    out = []
    for name, p, bpm, s, nb, sw in jobs:
        if not os.path.exists(p):
            continue
        fp = AN.analyse(name, p, bpm, s, nb, sw)
        out.append({k: fp[k] for k in ("name", "lufs", "kick_bloom_ms_to_-12dB", "bass_offbeat_vs_kick_db",
                                        "mid_space_frac(<-9dB)", "side_to_mid_db", "octaves_db", "crest_db")})
    return out


if __name__ == "__main__":
    a = [s for s in sys.argv[1:] if not s.startswith("--")] or ["1", "2", "3"]
    res = {v: qa(v) for v in a if os.path.exists(os.path.join(OUT, NAMES[v] + ".wav"))}
    if "--refs" in sys.argv:
        res["refs"] = refs()
    s = json.dumps(res, indent=1)
    print(s)
    open(os.path.join(OUT, "qa_report" + ("" if len(a) == 3 else "_" + "".join(a)) + ".json"), "w").write(s)
