"""THE WEREWOLF MEDICINE: sample layer (THE DANCING DEAD's dd_samp.py with this episode's banks). Every pitched and percussive sound that can be a real recording is one (all CC0 or
public domain, see ../../samples/README.md). Pitched zones: onset trimmed to the strike, loudness levelled, pitch
MEASURED and retuned (labels in these libraries are often an octave or some cents off). Drums: the velocity picks a
real softer or harder stroke, and neighbouring hits never repeat a take, so a pattern sounds played, not triggered."""
import os, re, glob, functools, zlib
import numpy as np, soundfile as sf
from numba import njit
from scipy.signal import butter as _b, sosfilt, resample_poly
from dsp import SR

HOME = os.environ.get("HMS_CACHE", os.path.expanduser("~/.cache/hms"))
VC = os.environ.get("VCSL_DIR", "/home/user/sgossner/vcsl"); VS = os.environ.get("VSCO2_DIR", "/home/user/sgossner/vsco-2-ce"); GT = os.environ.get("SPANISH_GUITAR_DIR", "/home/user/freepats/spanish-classical-guitar"); EX = f"{HOME}/ext"
IDS = f"{VC}/Idiophones/Struck Idiophones"; IDP = f"{VC}/Idiophones/Plucked Idiophones"; MEM = f"{VC}/Membranophones/Struck Membranophones"
SMP = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../samples"))
PC = {"c": 0, "d": 2, "e": 4, "f": 5, "g": 7, "a": 9, "b": 11}
USED = set()                                                        # every file actually read (written to the manifest)


def rng(*k): return np.random.default_rng(zlib.crc32(repr(k).encode()))


def flt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(_b(o, lo, "high", fs=SR, output="sos"), x, axis=0)
    if hi: x = sosfilt(_b(o, hi, "low", fs=SR, output="sos"), x, axis=0)
    return x


def read(p):
    USED.add(os.path.realpath(p)); x, sr = sf.read(p, always_2d=True); x = x.mean(1)
    if sr != SR: g = np.gcd(sr, SR); x = resample_poly(x, SR // g, sr // g)
    return x


def loud(x, a=0., b=.2):
    """max 40 ms RMS with a gentle presence weighting inside [a, b] seconds"""
    y = flt(x[int(a * SR): int(b * SR)], 90); y = y + .8 * flt(y, 1500); w = int(.04 * SR)
    return float(np.sqrt(np.convolve(y ** 2, np.ones(w) / w, "valid").max())) if len(y) > w else float(np.sqrt(np.mean(y ** 2)) + 1e-9)


def f0_near(x, m, a=.05, b=.45, w=.9):
    """harmonic-sum pitch within +-w semitones of midi m"""
    s = x[int(a * SR): int(b * SR)]
    if len(s) < 4000: s = x[:12000]
    s = s * np.hanning(len(s)); S = np.abs(np.fft.rfft(s, 1 << 18)); hz = SR / (1 << 18); c = np.arange(m - w, m + w, .01); f = 440 * 2 ** ((c - 69) / 12)
    sc = sum(np.interp(f * h, np.arange(len(S)) * hz, S) / h ** .6 for h in range(1, 7)); return float(c[int(np.argmax(sc))]), float(sc.max())


@njit(cache=True)
def interp(x, pos):
    n = len(x); out = np.zeros(len(pos))
    for i in range(len(pos)):
        p = pos[i]; k = int(p); f = p - k
        if k < 1 or k + 2 >= n: continue
        a, b, c, d = x[k - 1], x[k], x[k + 1], x[k + 2]
        out[i] = b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
    return out


# name: (glob, regex note/acc/octave, loudness window, onset threshold, seconds kept, pitch window)
BANKS = {
    "mar_s": (f"{IDS}/Marimba/*_soft_01.wav", r"_([A-G])(#?)(\d)_soft", .15, .10, 0.9, (.03, .30)),
    "mar_m": (f"{IDS}/Marimba/*_med_01.wav", r"_([A-G])(#?)(\d)_med", .15, .10, 0.9, (.03, .30)),
    "mar_l": (f"{IDS}/Marimba/*_loud_01.wav", r"_([A-G])(#?)(\d)_loud", .15, .10, 0.9, (.03, .30)),
    "bal_h": (f"{IDS}/Balafon/Hard Mallet/*_vl3_*.wav", r"_([A-G])(#?)(\d)_vl", .12, .10, 1.2, (.03, .25)),
    "bal_m": (f"{IDS}/Balafon/Hard Mallet/*_vl2_*.wav", r"_([A-G])(#?)(\d)_vl", .12, .10, 1.2, (.03, .25)),
    "bal_s": (f"{IDS}/Balafon/Soft Mallet/*_vl2_*.wav", r"_([A-G])(#?)(\d)_vl", .12, .10, 1.2, (.03, .25)),
    "kal_t": (f"{IDP}/Kalimba, Tanzania/*.wav", r"_([A-G])(#?)(\d)_k", .15, .08, 0.9, (.03, .35)),
    "kal_k": (f"{IDP}/Kalimba, Kenya/*.wav", r"_([A-G])(#?)(\d)_k", .15, .08, 0.9, (.03, .35)),
    "nyunga": (f"{IDP}/Nyunga Nyunga, Mozambique, Low F/*.wav", r"_([A-G])(#?)(\d)_k", .15, .08, 0.7, (.03, .35)),
    "mbira": (f"{IDP}/Mbira dzaVadzimu Nyamaropa, Zimbabwe, Low B/*.wav", r"_([A-G])(#?)(\d)_\d", .15, .08, 0.7, (.03, .35)),
    "vibe": (f"{IDS}/Vibraphone/Soft Mallets/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .2, .08, 3.0, (.1, .6)),
    "vibe_h": (f"{IDS}/Vibraphone/Hard Mallets/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .2, .08, 1.4, (.1, .6)),
    "vibe_b": (f"{IDS}/Vibraphone/Bowed/*.wav", r"_([A-G])(#?)(\d)_rr", 2.5, .25, 2.6, (.8, 2.0)),
    "wglass": (f"{VC}/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/*.wav", r"_([A-G])(#?)(\d)_Slow", 2.0, .3, 2.9, (.8, 2.0)),
    "steel": (f"{EX}/jlearman.SteelDrum/flac/SteelDrum_*_3.flac", r"__?([A-G])([#b]?)(\d)_3", .2, .08, 1.2, (.05, .4)),
    "gtr": (f"{EX}/karoryfer.emilyguitar/notes/*_mf_rr*.wav", r"/([a-g])(b?)(\d)_mf", .2, .10, 0.5, (.05, .45)),
    "gtr_p": (f"{EX}/karoryfer.emilyguitar/notes/*_mp_rr*.wav", r"/([a-g])(b?)(\d)_mp", .2, .10, 0.2, (.05, .45)),
    "upright": (f"{EX}/dsmolken.double-bass/pizz/pizz_*_f*.wav", r"_([a-g])(b?)(\d)_f", .3, .08, 0.6, (.05, .45)),
    "pizz": (f"{VS}/Strings/Violin Section/Pizz/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .12, .18, .8, (.02, .3)),
    "pizz_v": (f"{VS}/Strings/Viola Section/pizz/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .12, .18, .8, (.02, .3)),
    "vc_spic": (f"{VS}/Strings/Cello Section/spic/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .16, .35, .8, (.02, .3)),
    # --- added for THE WEREWOLF MEDICINE
    "gtr_n": (f"{GT}/samples/*.flac", r"/([A-G])(#?)(\d)\.flac", .25, .10, 1.4, (.05, .5)),
    "glock": (f"{IDS}/Glockenspiel/glock_medium_*.wav", r"_([A-G])(#?)(\d)_01", .15, .10, 1.2, (.03, .30)),
    "xylo": (f"{IDS}/Xylophone/Medium Mallets/*.wav", r"_([A-G])(#?)(\d)_", .10, .10, .5, (.01, .15)),
    "chime": (f"{IDS}/Hand Chimes/*.wav", r"_([A-G])(#?)(\d)_r", .30, .10, 1.6, (.05, .5)),
    "harp": (f"{VC}/Chordophones/Composite Chordophones/Concert Harp/KSHarp_*_f1.wav", r"_([A-G])(#?)(\d)_f", .15, .10, 1.4, (.03, .4)),
    "clavi": (f"{VC}/Electrophones/TX81Z/Clavisynth/*_vl2.wav", r"_([A-G])(#?)(\d)_vl", .15, .10, .8, (.03, .4)),
    "fmp": (f"{VC}/Electrophones/TX81Z/FM Piano/*_vl2.wav", r"_([A-G])(#?)(\d)_vl", .15, .10, 1.4, (.03, .4)),
    "vn_sp": (f"{VS}/Strings/Violin Section/Spic/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .16, .35, .6, (.02, .25)),
    "va_sp": (f"{VS}/Strings/Viola Section/spic/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .16, .35, .6, (.02, .25)),
    "vn_tr": (f"{VS}/Strings/Violin Section/Trem/*_v2.wav", r"_([A-G])(#?)(\d)_v", .8, .30, 2.4, (.3, 1.2)),
    "vn_su": (f"{VS}/Strings/Violin Section/susVib/*_v2.wav", r"_([A-G])(#?)(\d)_v", .8, .30, 2.4, (.3, 1.2)),
    "tpt": (f"{VS}/Brass/Trumpet/stac/*_v3_*.wav", r"_([A-G])(#?)(\d)_v", .14, .25, .5, (.02, .15)),
    "tpt_s": (f"{VS}/Brass/Trumpet/susvib/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .4, .25, 1.6, (.1, .6)),
    "tbn": (f"{VS}/Brass/Tenor Trombone/stac/*_v4_*.wav", r"_([A-G])(#?)(\d)_v", .14, .25, .5, (.02, .15)),
    "cl": (f"{VS}/Woodwinds/Clarinet/stac/*_v3_*.wav", r"_([A-G])(#?)(\d)_v", .14, .20, .5, (.02, .15)),
    "flute": (f"{VS}/Woodwinds/Flute/stac/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .15, .12, .8, (.03, .2)),
    "flute_s": (f"{VS}/Woodwinds/Flute/susNV/*.wav", r"_([A-G])(#?)(\d)_v", .8, .3, 1.3, (.4, 1.2)),
    "recorder": (f"{VC}/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/Sustain/*.wav", r"_([A-G])(#?)(\d)", .6, .3, 3.0, (.3, .9)),
    "voc": (f"{EX}/legato_vocal_tutorial/Samples/vowel_short/a/*.wav", r"_a_([a-g])(b?)(\d)_short", .2, .12, .5, (.04, .22)),
    "voc_s": (f"{EX}/legato_vocal_tutorial/Samples/vowel_sustain/a/*.wav", r"_a_([a-g])(b?)(\d)\.", 1.5, .3, 2.5, (.5, 1.5)),
}


PACK = f"{SMP}/pack"; PACK2 = os.environ.get("PACK2", ""); NAMES = set()


def _disk(kind, name, spec, make):
    """where a bank comes from: 1. ../../samples/pack (the exact trimmed recordings of this project, lossless, in the repository);
    2. the measured cache; 3. the public libraries (setup_samples.sh), measured now"""
    import pickle, json
    NAMES.add((kind, name)); q = f"{PACK}/{kind}_{name}"
    if PACK2 and not os.path.exists(q + ".flac"): q = f"{PACK2}/{kind}_{name}"
    if os.path.exists(q + ".flac"):
        I = json.load(open(q + ".json")); x, _ = sf.read(q + ".flac"); x = x * I["scale"]; USED.update(I["files"])
        if kind == "bank": return I["octave"], [(m, x[o:o + n]) for m, o, n in I["zones"]]
        return [[x[o:o + n] for o, n in l] for l in I["layers"]]
    d = f"{HOME}/wm_cache"; os.makedirs(d, exist_ok=True); p = f"{d}/{kind}_{re.sub('[^a-z0-9]', '_', name)}_{zlib.crc32(repr((3, spec)).encode()):08x}.pkl"
    if os.path.exists(p):
        with open(p, "rb") as f: files, out = pickle.load(f)
        USED.update(files); return out
    a = set(USED); USED.clear(); out = make(); files = set(USED); USED.update(a)
    with open(f"{p}.{os.getpid()}", "wb") as f: pickle.dump((files, out), f)
    os.replace(f"{p}.{os.getpid()}", p); return out


def pack(names):
    """writes the banks in `names` to ../../samples/pack as 24-bit FLAC + an index (pitch, offsets, source files). Banks that came
    from the second pack directory are copied byte for byte"""
    import json, pickle, shutil
    os.makedirs(PACK, exist_ok=True)
    for kind, name in sorted(names):
        d = f"{PACK}/{kind}_{name}"
        if os.path.exists(d + ".flac"): continue
        if PACK2 and os.path.exists(f"{PACK2}/{kind}_{name}.flac"): [shutil.copyfile(f"{PACK2}/{kind}_{name}{e}", d + e) for e in (".flac", ".json")]; continue
        o = bank(name) if kind == "bank" else takes(name); w = [x for _, x in o[1]] if kind == "bank" else [x for l in o for x in l]; sc = float(max(np.abs(x).max() for x in w) / .95); pos = np.concatenate([[0], np.cumsum([len(x) for x in w])]).astype(int)
        spec = (BANKS.get(name) or HI[name]) if kind == "bank" else KIT[name]; c = f"{HOME}/wm_cache/{kind}_{re.sub('[^a-z0-9]', '_', name)}_{zlib.crc32(repr((3, spec)).encode()):08x}.pkl"; roots = ((VC, "VCSL"), (VS, "VSCO-2-CE"), (GT, "spanish-classical-guitar")); files = []
        for u in pickle.load(open(c, "rb"))[0]:
            for r, n in roots:
                if u.startswith(os.path.realpath(r)): files.append(n + u[len(os.path.realpath(r)):])
        I = dict(scale=sc, files=sorted(files))
        if kind == "bank": I.update(octave=o[0], zones=[[m, int(pos[i]), len(x)] for i, (m, x) in enumerate(o[1])])
        else:
            k = 0; L = []
            for l in o: L.append([[int(pos[k + i]), len(x)] for i, x in enumerate(l)]); k += len(l)
            I["layers"] = L
        sf.write(d + ".flac", np.concatenate(w) / sc, SR, subtype="PCM_24"); json.dump(I, open(d + ".json", "w"))


@functools.lru_cache(maxsize=None)
def bank(name): return _disk("bank", name, BANKS.get(name) or HI[name], lambda: _bank(name))


HI = {"voc_hi": ("voc", 55.8), "voc_s_hi": ("voc_s", 55.8)}      # the singer above his recorded top note (B flat 3), up to E flat 4


def _shift(x, semis):
    """Rubber Band R3 with the formants kept: the note rises, the man's throat stays the same size"""
    import subprocess, tempfile
    with tempfile.TemporaryDirectory() as d:
        sf.write(f"{d}/a.wav", x / (np.abs(x).max() + 1e-9) * .8, SR, subtype="FLOAT"); subprocess.run(["rubberband", "-3", "-F", "-q", "-p", f"{semis:.3f}", f"{d}/a.wav", f"{d}/b.wav"], check=True, capture_output=True); y, _ = sf.read(f"{d}/b.wav")
    return y


def _bank(name):
    """[(measured midi, wave)] sorted by pitch"""
    if name in HI:
        src, lo = HI[name]; out = []; top = [z for z in bank(src)[1] if z[0] >= lo]
        for tg in range(59, 64):
            for i, (m, x) in enumerate(top[:: 1 if name == "voc_hi" else 1][-6:]): y = _shift(x[: int(2.5 * SR)], tg - m); y[:48] *= np.linspace(0, 1, 48); out.append((float(tg), y / (loud(y, 0, .2 if name == "voc_hi" else 1.5) + 1e-9) * .1))
        return 0, out
    pat, rx, lw, thr, keep, (pa, pb) = BANKS[name]; raw = []
    for p in sorted(glob.glob(pat)):
        m = re.search(rx, p)
        if not m: continue
        lab = 12 * (int(m.group(3)) + 1) + PC[m.group(1).lower()] + {"#": 1, "b": -1, "": 0}[m.group(2)]
        x = read(p); e = np.sqrt(np.convolve(x ** 2, np.ones(96) / 96, "same")); pk = e[: int(1.2 * SR)].max(); i = int(np.argmax(e > thr * pk))
        x = x[max(i - int(.0015 * SR), 0):][: int((keep + .6) * SR)].copy(); k = min(len(x), 48); x[:k] *= np.linspace(0, 1, k); raw.append((lab, x))
    if not raw: raise RuntimeError(f"empty bank {name}: {pat}")
    votes = {-12: 0., 0: 0., 12: 0.}
    for lab, x in raw[:: max(1, len(raw) // 14)]:
        s = x[int(pa * SR): int(pa * SR) + 12000]; S = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 17)); fr = np.arange(len(S)) * SR / (1 << 17); best = {}
        for o in votes:
            f = 440 * 2 ** ((lab + o - 69) / 12); w = lambda q: max(np.interp(q * r, fr, S) for r in (.98, .985, .99, .995, 1, 1.005, 1.01, 1.015, 1.02))
            best[o] = sum(w(f * h) for h in (1, 3, 5)) + .5 * w(2 * f) - sum(w(f * (h + .5)) for h in (0, 1, 2))
        votes[max(best, key=best.get)] += 1
    off = max(votes, key=votes.get); out = []
    for lab, x in raw: out.append((f0_near(x, lab + off, pa, pb)[0], x / (loud(x, 0, lw) + 1e-9) * .1))
    out.sort(key=lambda z: round(z[0], 2)); return off, out


def play(name, midi, dur, vel=.9, idx=0, rel=.05, scoop=0., scoop_t=.05, fall=0., fall_t=.10, bend=None, start=0., att=0., tilt=True, zone=0.):
    """bend: [(seconds, semitones)]; zone: take the recording from this many semitones away (another throat, another bar)"""
    zs = bank(name)[1]; tg = midi + zone; d = min(abs(z[0] - tg) for z in zs); c = [z for z in zs if abs(z[0] - tg) < d + .35]; m0, x = c[idx % len(c)]
    n = int((dur + rel) * SR); t = np.arange(n) / SR; p = np.full(n, float(midi) - m0)
    if scoop: p -= scoop * np.exp(-t / (scoop_t / 2.5))
    if bend: p += np.interp(t, [b[0] for b in bend], [b[1] for b in bend])
    if fall: p -= fall * np.clip((t - (dur - fall_t)) / (fall_t + rel), 0, 1) ** 1.5
    y = interp(x, 1 + start * SR + np.cumsum(2 ** (p / 12)) - 2 ** (p[0] / 12)); k = int(dur * SR); y[k:] *= np.cos(np.linspace(0, np.pi / 2, n - k)) ** 2
    if att: y *= np.clip(t / att, 0, 1) ** .7
    if tilt and vel < .85: y = .5 * y + .5 * flt(y, hi=1200 + 6000 * vel, o=1)
    return y * vel


# ---------------------------------------------------------------------------------------------------- drums
BOB = f"{EX}/karoryfer.gogodze-phu-vol-i/Samples/bobobo"; SW = f"{EX}/karoryfer.swirly-drums/Samples"; WP = f"{EX}/world-percussion/samples"; BP = f"{EX}/body_percussion/Samples/body"
v4 = lambda s: [f"{BOB}/bobobo_{s}_vl{i}_rr*.wav" for i in (1, 2, 3, 4)]
KIT = {  # name: ([one glob per velocity layer, soft -> hard], seconds kept, high-pass)
    "bob_bass": (v4("bass"), .5, 45), "bob_ten": (v4("tenor_l"), .4, 60), "bob_ten_m": (v4("tenor_l2"), .25, 60), "bob_hi": (v4("tenor_s"), .4, 60), "bob_hi_m": (v4("tenor_s2"), .2, 60),
    "bob_mid": (v4("treble_l"), .4, 60), "bob_mid_m": (v4("treble_l2"), .25, 60), "bob_slap": (v4("treble_s2"), .2, 60), "bob_tre": (v4("treble_s"), .4, 60),
    "conga": ([f"{MEM}/Conga/Conga_HitN_v{i}_*.wav" for i in (1, 2, 3)], .4, 60), "conga_m": ([f"{MEM}/Conga/Conga_HitFM_v{i}_*.wav" for i in (1, 2)], .2, 60),
    "quinto": ([f"{MEM}/Conga/Quinto_HitN_v{i}_*.wav" for i in (1, 2, 3)], .4, 60), "tumba": ([f"{MEM}/Conga/Tumba_HitN_v{i}_*.wav" for i in (2, 3, 4)], .45, 50),
    "djembe": ([f"{SW}/djembe/djembe_vl{i}_rr*.wav" for i in (2, 3, 4, 5, 8, 9, 10)], .35, 60), "darbuka": ([f"{SW}/darbouka/darbouka_vl{i}_rr*.wav" for i in (2, 4, 6, 8, 10)], .3, 90),
    "frame": ([f"{MEM}/Frame Drum/HDrumL_Hit_v{i}_*.wav" for i in (2, 3)], .5, 40), "frame_m": ([f"{MEM}/Frame Drum/HDrumL_HitMuted_v{i}_*.wav" for i in (2, 3)], .25, 45),
    "giant": ([f"{VS}/VSCO 1 Percussion/drums/other/ethnic/giant/sticks/*_{d}_*.wav" for d in ("mf", "f", "ff")], .4, 45),
    "tom": ([f"{SW}/tom_floor/*vl{i}*.wav" for i in (4, 6, 8)], .5, 45), "cajon": ([f"{IDS}/Cajon/Cajon_hit1_{d}_*.wav" for d in ("mp", "f", "fff")], .3, 50), "cajon_s": ([f"{IDS}/Cajon/Cajon_hit3_{d}_*.wav" for d in ("p", "mp", "f")], .25, 90),
    "log_hi": ([f"{IDS}/Slit Drum/LogDrumHi_MedM_v{i}_*.wav" for i in (1, 2, 3)], .4, 60), "log_lo": ([f"{IDS}/Slit Drum/LogDrumLo_MedM_v{i}_*.wav" for i in (1, 2, 3)], .4, 60),
    "slit": ([f"{VS}/VSCO 1 Percussion/varWood/log_drum/slitdrum0_{d}_*.wav" for d in ("mp", "ff")], .25, 90), "slit2": ([f"{VS}/VSCO 1 Percussion/varWood/log_drum/slitdrum2_{d}_*.wav" for d in ("mp", "ff")], .25, 90),
    "clave": ([f"{IDS}/Claves/Claves1_Hit_v{i}_*.wav" for i in (1, 2, 3)], .15, 400), "wood": ([f"{IDS}/Woodblock/wood_click_{d}*.wav" for d in ("pp", "mp", "f_")], .15, 300),
    "ago_hi": ([f"{IDS}/Agogo Bells/Agogo_High_v{i}_*.wav" for i in (1, 2, 3)], .35, 500), "ago_lo": ([f"{IDS}/Agogo Bells/Agogo_Low_v{i}_*.wav" for i in (1, 2)], .4, 400), "cowbell": ([f"{IDS}/Cowbells/Cowbell1_Muted_v{i}_*.wav" for i in (2, 3)], .2, 300),
    "shk_d": ([f"{IDS}/Shaker, Small/Mid_ShakerLowFaster_Down_*.wav"], .12, 1500), "shk_u": ([f"{IDS}/Shaker, Small/Mid_ShakerLowFaster_Up_*.wav", f"{IDS}/Shaker, Small/Mid_ShakerHighFaster_Up_*.wav"], .10, 1500),
    "egg": ([f"{WP}/EggShaker/fast_*.flac"], .11, 1500), "maraca": ([f"{WP}/Maracas/01_*.flac"], .12, 1200), "cabasa": ([f"{IDS}/Cabasa/Cabasa1_Hit_*.wav"], .12, 1500), "shekere": ([f"{IDS}/Shaker, Large/LShaker_Hit_*.wav"], .20, 900),
    "tamb": ([f"{IDS}/Tambourine 1/Tamb1_Hit_v*_rr1_Mid.wav"], .22, 900),
    "clap1": ([f"{IDS}/Claps/SoloClap_vl*.wav"], .15, 250), "clapb": ([f"{BP}/handclap_vl1_*.wav", f"{BP}/handclap_vl2_*.wav"], .22, 250), "clapw": ([f"{WP}/HandClap/*.flac"], .2, 250),
    "snap": ([f"{BP}/snap_[lr]_*.wav"], .16, 500), "stomp": ([f"{BP}/stomp_l_vl1_*.wav", f"{BP}/stomp_[lr]_vl2_*.wav"], .30, 70), "chest": ([f"{BP}/chestthump_l_vl2_*.wav"], .2, 90), "thigh": ([f"{BP}/bellycenter_[lr]_vl2_*.wav"], .15, 200),
    "hat_o": ([f"{SW}/hat_open/*vl{i}_*.wav" for i in (5, 7)], .35, 2500), "hat_c": ([f"{SW}/hat_closed/*vl{i}_*.wav" for i in (4, 7)], .10, 2500), "ride": ([f"{SW}/ride/*vl6_*.wav"], .5, 1500),
    "snare": ([f"{MEM}/Snare Drum, Modern 1/Snare2_HitSN_v{i}_*.wav" for i in (1, 2, 3)], .25, 150), "crash": ([f"{IDS}/Clash Cymbals 1/cymbal_crash1_mf*.wav"], 2.2, 500),
    # --- added for THE WEREWOLF MEDICINE
    "hh_c": ([f"{IDS}/Hi-Hat Cymbal/HiHat_HitC_v{i}_*.wav" for i in (1, 2, 3, 4)], .09, 3500), "hh_o": ([f"{IDS}/Hi-Hat Cymbal/HiHat_HitO_*.wav"], .45, 2500),
    "cj_lo": ([f"{IDS}/Cajon/Cajon_hit1_{d}_*.wav" for d in ("mp", "f", "fff")], .28, 60), "cj_hi": ([f"{IDS}/Cajon/Cajon_hit3_{d}_*.wav" for d in ("p", "mp", "f")], .20, 120),
    "bongo_h": ([f"{MEM}/Bongos/BongoH_Hit1_v{i}_*.wav" for i in (1, 2, 3)], .25, 120), "bongo_l": ([f"{MEM}/Bongos/BongoL_Hit1_v{i}_*.wav" for i in (1, 2, 3)], .3, 90),
    "timp": ([f"{VS}/Percussion/Timpani/Timpani2_Hit_v{i}_*.wav" for i in (3, 4)], .9, 45), "vibslap": ([f"{VS}/VSCO 1 Percussion/varWood/vibraslap*.wav"], 1.0, 500), "guiro": ([f"{VS}/VSCO 1 Percussion/varWood/guiro_short*.wav"], .22, 500),
    "castw": ([f"{IDS}/Woodblock/wood_click_{d}*.wav" for d in ("pp", "mp", "f_")], .09, 600), "tri": ([f"{IDS}/Triangles/Triangle1_HitFM_v1_*.wav", f"{IDS}/Triangles/Triangle1_hitFM_v2_*.wav"], .2, 1500), "tri_o": ([f"{IDS}/Triangles/Triangle1_Hit_v1_*.wav"], .9, 1500),
    "tambs": ([f"{IDS}/Tambourine 1/Tamb1_Hit_v*_rr1_Mid.wav"], .14, 2200), "shk_hi": ([f"{IDS}/Shaker, Small/Mid_ShakerHighFaster_*.wav"], .11, 2500), "sus": ([f"{IDS}/Suspended Cymbal 1/susCymb1_hit_f1.wav"], 1.6, 700), "crash2": ([f"{IDS}/Clash Cymbals 1/cymbal_crash1_mf*.wav"], 1.8, 700),
    "beater": ([f"{SW}/marching_kick/*vl8_*beater.wav"], .2, 300),
}


@functools.lru_cache(maxsize=None)
def takes(name): return _disk("kit", name, KIT[name], lambda: _takes(name))


def _takes(name):
    pats, L, hp = KIT[name]; lay = []
    for pat in pats:
        out = []
        for p in sorted(glob.glob(pat)):
            x = flt(read(p), hp); e = np.abs(x); e = np.maximum.accumulate(e[: int(.6 * SR)]); pk = e[-1] + 1e-12; i = int(np.argmax(e > .22 * pk)); x = x[max(i - int(.0012 * SR), 0):][: int(L * SR)].copy(); k = min(len(x), 40); x[:k] *= np.linspace(0, 1, k)
            k = min(len(x) // 2, int(.03 * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; out.append(x / (loud(x, 0, .12) + 1e-9) * .1)
        if out: lay.append(out)
    if not lay: raise RuntimeError(f"no takes for {name}: {pats}")
    return lay


_rr = {}


def reset(): _rr.clear()


def drum(name, vel=1., idx=None, pitch=0., length=None, decay=None, bend=None):
    """vel 0..1 chooses the recorded stroke strength AND scales it. bend: [(s, semitones)] (hand pressure on the skin)"""
    lay = takes(name); L = lay[min(int(np.clip(vel, 0, .999) * len(lay)), len(lay) - 1)]
    if idx is None: idx = _rr.get(name, 0); _rr[name] = idx + 1
    x = L[(idx * (3 if len(L) % 3 else 1)) % len(L)]
    if pitch or bend:
        n = int((len(x) - 4) / 2 ** ((pitch + min([b[1] for b in bend] if bend else [0]) if bend else pitch) / 12)); t = np.arange(n) / SR; p = np.full(n, float(pitch))
        if bend: p += np.interp(t, [b[0] for b in bend], [b[1] for b in bend])
        x = interp(x, 1 + np.cumsum(2 ** (p / 12)) - 2 ** (p[0] / 12))
    if length and length * SR < len(x): x = x[: int(length * SR)].copy(); k = int(min(.02, length / 3) * SR); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    if decay: x = x * np.exp(-np.arange(len(x)) / (decay * SR))
    return x * vel


def tame(x, c):
    """rounds the needle-sharp first millisecond (4x oversampled) so the body can be mixed loud"""
    u = resample_poly(x, 4, 1); u = c * np.tanh(u / c); return resample_poly(u, 1, 4)[: len(x)]


def put(out, y, o=0, g=1.):
    o = max(int(o), 0); m = min(len(y), len(out) - o)
    if m > 0: out[o:o + m] += g * y[:m]
    return out


if __name__ == "__main__":
    import sys
    for n in sys.argv[1:]:
        if n in KIT: print(n, [[round(len(x) / SR, 2) for x in l] for l in takes(n)]); continue
        off, z = bank(n); print(f"{n:9s} off {off:+3d} n {len(z):3d} range {z[0][0]:.2f}..{z[-1][0]:.2f} cents-off max {max(abs(a[0]-round(a[0])) for a in z)*100:.0f} len {np.mean([len(a[1]) for a in z])/SR:.2f}s  zones", " ".join("%.1f" % a[0] for a in z[:40]))
