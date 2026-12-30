"""Sample layer: every bass, guitar, sax, string, brass, piano and drum sound is a real recording (all CC0, see ../README.md).
Pitched zones: onset trimmed, loudness levelled, pitch MEASURED (labels in these libraries are often an octave or some cents off).
Drums: velocity picks a really softer or harder stroke; neighbouring hits never repeat a take."""
import os, re, glob, functools, zlib, pickle, json, sys
import numpy as np, soundfile as sf
from numba import njit
from scipy.signal import butter as _b, sosfilt, resample_poly
from dsp import SR

HOME = os.environ.get("HMS_CACHE", os.path.expanduser("~/.cache/hms")); LIB = f"{HOME}/lib"; VC = os.environ.get("VCSL_DIR", f"{HOME}/VCSL"); VS = f"{LIB}/VSCO-2-CE"
PACK = os.environ.get("LAF_PACK", os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../previews/samples"))); CACHE = f"{HOME}/laf_cache"; XTRA = os.environ.get("LAF_XTRA", os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../samples")))
IDS = f"{VC}/Idiophones/Struck Idiophones"; MEM = f"{VC}/Membranophones/Struck Membranophones"; VD = f"{LIB}/vd/Samples"; WP = f"{LIB}/world-percussion/samples"; BP = f"{LIB}/body_percussion/Samples/body"
PC = {"c": 0, "d": 2, "e": 4, "f": 5, "g": 7, "a": 9, "b": 11}; NOTE = r"([A-Ga-g])([#b]?)(\d)"


def rng(*k): return np.random.default_rng(zlib.crc32(repr(k).encode()))


def flt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(_b(o, lo, "high", fs=SR, output="sos"), x, axis=0)
    if hi: x = sosfilt(_b(o, hi, "low", fs=SR, output="sos"), x, axis=0)
    return x


def read(p):
    x, sr = sf.read(p, always_2d=True); x = x.mean(1)
    if sr != SR: g = np.gcd(sr, SR); x = resample_poly(x, SR // g, sr // g)
    return x


def loud(x, a=0., b=.2):
    y = flt(x[int(a * SR): int(b * SR)], 60); y = y + .8 * flt(y, 1500); w = int(.04 * SR)
    return float(np.sqrt(np.convolve(y ** 2, np.ones(w) / w, "valid").max())) if len(y) > w else float(np.sqrt(np.mean(y ** 2)) + 1e-9)


def f0_near(x, m, a=.05, b=.45, w=.9):
    s = x[int(a * SR): int(b * SR)]
    if len(s) < 4000: s = x[:12000]
    s = s * np.hanning(len(s)); S = np.abs(np.fft.rfft(s, 1 << 18)); hz = SR / (1 << 18); c = np.arange(m - w, m + w, .01); f = 440 * 2 ** ((c - 69) / 12)
    sc = sum(np.interp(f * h, np.arange(len(S)) * hz, S) / h ** .6 for h in range(1, 7)); return float(c[int(np.argmax(sc))])


@njit(cache=True)
def interp(x, pos):
    n = len(x); out = np.zeros(len(pos))
    for i in range(len(pos)):
        p = pos[i]; k = int(p); f = p - k
        if k < 1 or k + 2 >= n: continue
        a, b, c, d = x[k - 1], x[k], x[k + 1], x[k + 2]
        out[i] = b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
    return out


G = f"{LIB}/karoryfer.growlybass"; B2 = f"{LIB}/karoryfer.black-and-blue-basses/Samples"; EM = f"{LIB}/karoryfer.emilyguitar"; WS = f"{LIB}/karoryfer.weresax/Samples/alto"; DB = f"{LIB}/dsmolken.double-bass"; KC = f"{LIB}/karoryfer-bigcat.cello/Samples"; ZI = f"{VC}/Chordophones/Zithers"
# name: (glob, regex, loudness window, onset threshold, seconds kept, pitch window)
BANKS = {
    "jbass": (f"{G}/sustain/*_ff_rr*.wav", rf"/{NOTE}_ff", .25, .10, 1.5, (.06, .5)), "jbass_f": (f"{G}/sustain/*_f_rr*.wav", rf"/{NOTE}_f_", .25, .10, 1.5, (.06, .5)), "jbass_st": (f"{G}/staccato/*_rr*.wav", rf"/{NOTE}_stac", .15, .10, .5, (.03, .25)),
    "pick": (f"{B2}/babyblue/reg/*_ff_rr[123].wav", rf"_{NOTE}_ff", .25, .10, 1.2, (.06, .5)), "finger": (f"{B2}/darkblack/reg/*_f_rr[123].wav", rf"_{NOTE}_f_", .25, .10, 1.5, (.06, .5)),
    "upright": (f"{DB}/pizz/pizz_*_f*.wav", rf"_{NOTE}_f", .3, .08, 1.2, (.05, .45)),
    "gtr": (f"{EM}/notes/*_f_rr*.wav", rf"/{NOTE}_f_", .2, .10, .9, (.05, .45)), "gtr_m": (f"{EM}/notes/*_mf_rr*.wav", rf"/{NOTE}_mf", .2, .10, .9, (.05, .45)),
    "sax": (f"{WS}/*_f_rr*_cnd.wav", rf"/{NOTE}_f_", .6, .25, 3.0, (.15, .9)), "sax_g": (f"{WS}/*_f_rr*_dnm.wav", rf"/{NOTE}_f_", .6, .25, 3.0, (.15, .9)),
    "violin": (f"{VS}/Strings/Solo Violin/Arco Vib/*_f.wav", rf"_{NOTE}_f", .8, .30, 3.0, (.2, 1.0)),
    "vn_su": (f"{VS}/Strings/Violin Section/susVib/*_v2.wav", rf"_{NOTE}_v", .8, .30, 2.6, (.3, 1.2)), "vn_sp": (f"{VS}/Strings/Violin Section/Spic/*_v2_*.wav", rf"_{NOTE}_v", .16, .35, .6, (.02, .25)), "vn_tr": (f"{VS}/Strings/Violin Section/Trem/*_v2.wav", rf"_{NOTE}_v", .8, .30, 2.4, (.3, 1.2)),
    "va_su": (f"{VS}/Strings/Viola Section/susvib/*_v2_*.wav", rf"_{NOTE}_v", .8, .30, 2.6, (.3, 1.2)), "va_sp": (f"{VS}/Strings/Viola Section/spic/*_v2_*.wav", rf"_{NOTE}_v", .16, .35, .6, (.02, .25)), "vc_sp": (f"{VS}/Strings/Cello Section/spic/*_v2_*.wav", rf"_{NOTE}_v", .16, .35, .7, (.02, .3)),
    "tpt": (f"{VS}/Brass/Trumpet/stac/*_v3_*.wav", rf"_{NOTE}_v", .14, .25, .5, (.02, .15)), "tpt_s": (f"{VS}/Brass/Trumpet/susvib/*_v2_*.wav", rf"_{NOTE}_v", .4, .25, 1.6, (.1, .6)),
    "tbn": (f"{VS}/Brass/Tenor Trombone/stac/*_v4_*.wav", rf"_{NOTE}_v", .14, .25, .6, (.02, .15)), "tbn_s": (f"{VS}/Brass/Tenor Trombone/sus/*_v2_*.wav", rf"_{NOTE}_v", .4, .25, 1.6, (.1, .6)),
    "organ": (f"{VC}/Aerophones/Edge-blown Aerophones/Pipe Organ/Loud/Rode_Man3Open_*.wav", rf"_{NOTE}", .5, .20, 2.0, (.2, 1.0)),
    "piano": (f"{VC}/Chordophones/Zithers/Grand Piano, Steinway B/NoSus/JHPiano_NoSus_Close_*_vl4_rr1.wav", rf"_{NOTE}_vl", .2, .08, 1.6, (.04, .5)), "piano_m": (f"{VC}/Chordophones/Zithers/Grand Piano, Steinway B/NoSus/JHPiano_NoSus_Close_*_vl3_rr1.wav", rf"_{NOTE}_vl", .2, .08, 1.6, (.04, .5)),
    "flute": (f"{VS}/Woodwinds/Flute/stac/*_v2_*.wav", rf"_{NOTE}_v", .15, .12, .8, (.03, .2)), "flute_s": (f"{VS}/Woodwinds/Flute/expvib/*.wav", rf"_{NOTE}_v", .8, .3, 2.0, (.4, 1.2)),
    "harpsi": (f"{VC}/Chordophones/Zithers/Harpsichord, French/Sustains/*.wav", rf"_{NOTE}", .15, .08, 1.2, (.04, .4)), "wglass": (f"{VC}/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/*.wav", rf"_{NOTE}_Slow", 2.0, .3, 2.9, (.8, 2.0)),
    # added for THE PEOPLE WHO SAW TINY HUMANS
    "kpno": (f"{VC}/Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl2_rr1_*.wav", rf"_{NOTE}\.wav", .2, .08, 1.8, (.04, .5)),
    "harm": (f"{VC}/Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Normal/*.wav", rf"_{NOTE}\.wav", .5, .20, 2.4, (.15, .9)), "harm_v": (f"{VC}/Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Vib/*.wav", rf"_{NOTE}\.wav", .8, .20, 2.6, (.2, 1.2)), "harm_a": (f"{VC}/Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Accented/*.wav", rf"_{NOTE}\.wav", .4, .20, 1.6, (.1, .7)),
    "clavi": (f"{VC}/Electrophones/TX81Z/Clavisynth/*_vl3.wav", rf"_{NOTE}_vl", .15, .10, .8, (.03, .3)), "fmp": (f"{VC}/Electrophones/TX81Z/FM Piano/*_vl2.wav", rf"_{NOTE}_vl", .3, .10, 2.4, (.05, .5)), "fmp_h": (f"{VC}/Electrophones/TX81Z/FM Piano/*_vl3.wav", rf"_{NOTE}_vl", .3, .10, 2.0, (.05, .5)),
    "chime": (f"{IDS}/Hand Chimes/*.wav", rf"_{NOTE}_r", .3, .10, 1.8, (.05, .6)), "glock": (f"{IDS}/Glockenspiel/glock_medium_*.wav", rf"_{NOTE}_0", .15, .10, 1.2, (.03, .4)), "vibe": (f"{IDS}/Vibraphone/Soft Mallets/*_v2_*.wav", rf"_{NOTE}_v", .3, .10, 2.4, (.05, .7)), "vibe_b": (f"{IDS}/Vibraphone/Bowed/*.wav", rf"_{NOTE}_rr", 1.2, .25, 3.2, (.5, 1.6)),
    "vsolo_sp": (f"{VS}/Strings/Solo Violin/spic/*_v2_*.wav", rf"_{NOTE}_v", .16, .30, .6, (.02, .25)), "vn_pz": (f"{VS}/Strings/Violin Section/Pizz/*_v2_*.wav", rf"_{NOTE}_v", .15, .15, .7, (.02, .3)), "vc_su": (f"{VS}/Strings/Cello Section/susvib/*_v3_*.wav", rf"_{NOTE}_v", .8, .30, 2.6, (.3, 1.2)), "cb_sp": (f"{VS}/Strings/Solo Contrabass/Spic/*_v[13]_*.wav", rf"_{NOTE}_v", .18, .30, .7, (.03, .3)), "va_tr": (f"{VS}/Strings/Viola Section/trem/*_v2*.wav", rf"_{NOTE}_v", .8, .30, 2.4, (.3, 1.2)),
    "flute_v": (f"{VS}/Woodwinds/Flute/susvib/*.wav", rf"_{NOTE}_v", .8, .25, 2.4, (.3, 1.2)), "bsn": (f"{VS}/Woodwinds/Bassoon/vib/*_v2_*.wav", rf"_{NOTE}_v", .6, .25, 1.8, (.2, .9)), "bsn_st": (f"{VS}/Woodwinds/Bassoon/stac/*_v2_*.wav", rf"_{NOTE}_v", .14, .20, .5, (.02, .15)), "clar": (f"{VS}/Woodwinds/Clarinet/susLong/*_v2_*.wav", rf"_{NOTE}_v", .6, .25, 2.2, (.2, 1.0)), "tpt_h": (f"{VS}/Brass/Trumpet/harmonM-sus/*_v3_*.wav", rf"_{NOTE}_v", .5, .25, 1.8, (.15, .8)),
    # added for SYPHILIS - THE GREAT IMITATOR
    "kc_st": (f"{KC}/staccato/*_f_*.wav", rf"/{NOTE}_f_", .16, .22, .55, (.03, .28)), "kc_su": (f"{KC}/sus/*_f_*.wav", rf"/{NOTE}_f_", .8, .25, 3.0, (.25, 1.2)), "kc_mf": (f"{KC}/sus/*_mf_*.wav", rf"/{NOTE}_mf_", .8, .25, 3.0, (.25, 1.2)), "kc_pz": (f"{KC}/pizzcato/*.wav", rf"/{NOTE}_\d", .2, .10, 1.2, (.04, .4)),
    "hpsi": (f"{ZI}/Harpsichord, French/Sustains/*.wav", rf"_{NOTE}_", .15, .08, 1.4, (.04, .4)), "hpsi_i": (f"{ZI}/Harpsichord, Italian/Sustains/stop1/*.wav", rf"_{NOTE}_", .15, .08, 1.4, (.04, .4)), "hpsi_u": (f"{ZI}/Harpsichord, Unk/Sustains/*Main*.wav", rf"_{NOTE}_", .15, .08, 1.4, (.04, .4)), "hpsi_l": (f"{ZI}/Harpsichord, English/Sustains/Lute/*.wav", rf"_{NOTE}_", .12, .08, .8, (.03, .3)), "hpsi_f": (f"{ZI}/Harpsichord, Flemish/Sustains/Low/*.wav", rf"_{NOTE}_", .15, .08, 1.4, (.04, .4)),
    "harp": (f"{VC}/Chordophones/Composite Chordophones/Concert Harp/KSHarp_*_f*.wav", rf"_{NOTE}_f", .2, .08, 1.6, (.04, .5)), "psalt": (f"{ZI}/Psaltery, Bowed and Plucked/**/*luck*.wav", rf"_{NOTE}_", .2, .08, 1.2, (.04, .4)),
    "va_pz": (f"{VS}/Strings/Viola Section/pizz/*_v2_*.wav", rf"_{NOTE}_v", .15, .15, .7, (.02, .3)), "vc_pz": (f"{VS}/Strings/Cello Section/pizzT/*_v2_*.wav", rf"_{NOTE}_v", .15, .15, .9, (.03, .35)), "cb_pz": (f"{VS}/Strings/Solo Contrabass/Pizz/*_v3_*.wav", rf"_{NOTE}_v", .2, .12, 1.0, (.04, .4)), "vsolo_pz": (f"{VS}/Strings/Solo Violin/Pizz/*_f_*.wav", rf"_{NOTE}_f", .12, .15, .6, (.02, .25)),
    # added for LEPROSY - THE MEDIEVAL CURSE: a lyre, a tagelharpa, a zither, a portative organ, a psaltery and a choir
    "lyre": (f"{LIB}/lyre/Samples/nail/*.wav", rf"_{NOTE}_nail", .2, .08, 1.6, (.04, .5)), "lyre_f": (f"{LIB}/lyre/Samples/finger/*.wav", rf"_{NOTE}_finger", .2, .08, 1.6, (.04, .5)), "lyre_m": (f"{LIB}/lyre/Samples/muted_nail/*.wav", rf"_{NOTE}_", .10, .08, .5, (.02, .2)),
    "tagel": (f"{LIB}/horsepulse/Samples/f/*.wav", rf"/{NOTE}_f_", .2, .10, 1.4, (.05, .5)), "tagel_n": (f"{LIB}/horsepulse/Samples/nail/*.wav", rf"/{NOTE}_nail", .2, .10, 1.4, (.05, .5)),
    "zith": (f"{LIB}/zither/Samples/mel/*.flac", rf"_{NOTE}_mel", .2, .08, 1.6, (.04, .5)), "zith_d": (f"{LIB}/zither/Samples/down/*.flac", rf"_{NOTE}_down", .2, .08, 1.6, (.05, .5)), "zith_u": (f"{LIB}/zither/Samples/up/*.flac", rf"_{NOTE}_up", .2, .08, 1.6, (.05, .5)),
    "ren8": (f"{VC}/Aerophones/Edge-blown Aerophones/Renaissance Organ/8'/*.wav", rf"_{NOTE}_rr", .5, .20, 2.0, (.2, 1.0)), "ren4": (f"{VC}/Aerophones/Edge-blown Aerophones/Renaissance Organ/4'/*.wav", rf"_{NOTE}_rr", .5, .20, 2.0, (.2, 1.0)), "renf": (f"{VC}/Aerophones/Edge-blown Aerophones/Renaissance Organ/Full/*.wav", rf"_{NOTE}_rr", .5, .20, 2.0, (.2, 1.0)),
    "psal_b": (f"{ZI}/Psaltery, Bowed and Plucked/LongBow/*.wav", rf"_{NOTE}_", .8, .25, 3.0, (.3, 1.2)), "psal_s": (f"{ZI}/Psaltery, Bowed and Plucked/Spiccato/*.wav", rf"_{NOTE}_", .2, .20, 1.0, (.03, .4)), "psal_p": (f"{ZI}/Psaltery, Bowed and Plucked/Pluck/*.wav", rf"_{NOTE}_", .2, .08, 1.4, (.04, .4)),
    **{f"ch{p.lower()}_{v}{'' if d == 'f' else d}": (f"{LIB}/choir_s/x{p}/samples/{p}/{p}_{v}_{d}_*.wav", r"_([A-G])(s?)(\d)\.wav", .35, .25, 2.2, (.2, 1.0)) for p in "SATB" for v in ("ah", "oh", "oo", "eh") for d in ("f", "mf")},
    # the royal choir of the drop: the same recordings as ch*_ah under names of their own (the approved band keeps its small pack), at two strengths
    **{f"roy{p.lower()}_{d}": (f"{LIB}/choir_s/x{p}/samples/{p}/{p}_ah_{d}_*.wav", r"_([A-G])(s?)(\d)\.wav", .35, .25, 2.2, (.2, 1.0)) for p in "SATB" for d in ("f", "mf")},
    # added for the full AACHEN: the women on a darker "oh"
    **{f"roy{p.lower()}o_{d}": (f"{LIB}/choir_s/x{p}/samples/{p}/{p}_oh_{d}_*.wav", r"_([A-G])(s?)(\d)\.wav", .35, .25, 2.2, (.2, 1.0)) for p in "SA" for d in ("f", "mf")},
    "rec_b": (f"{VC}/Aerophones/Edge-blown Aerophones/Baroque Bass Recorder/SusVib/*.wav", rf"_{NOTE}", .6, .25, 2.2, (.2, 1.0)),
    "rec_t": (f"{VC}/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/*.wav", rf"_{NOTE}", .6, .25, 2.2, (.2, 1.0)), "rec_a": (f"{VC}/Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/SusVib/*.wav", rf"_{NOTE}", .6, .25, 2.2, (.2, 1.0)), "rec_ts": (f"{VC}/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/Staccato/*.wav", rf"_{NOTE}", .14, .2, .5, (.02, .2)), "rec_as": (f"{VC}/Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/Staccato/*.wav", rf"_{NOTE}", .14, .2, .5, (.02, .2)),
    "strum": (f"{VC}/Chordophones/Composite Chordophones/Strumstick/Finger/*.wav", rf"_{NOTE}", .2, .08, 1.4, (.04, .4)), "fharp": (f"{VC}/Chordophones/Composite Chordophones/Folk Harp/*.wav", rf"_{NOTE}", .2, .08, 1.6, (.04, .5)),
    "erhu": (f"{LIB}/erhu/**/*.wav", rf"_{NOTE}", .8, .25, 2.6, (.2, 1.0)), "oboe": (f"{VS}/Woodwinds/Oboe/Sus/*.wav", rf"_{NOTE}_", .6, .25, 2.2, (.2, 1.0)), "organ_q": (f"{VC}/Aerophones/Edge-blown Aerophones/Pipe Organ/Quiet/*.wav", rf"_{NOTE}", .5, .20, 2.0, (.2, 1.0)),
    "sopr": (f"{VC}/Aerophones/Reed Aerophones/Saxello/Vibrato/*.wav", rf"_{NOTE}", .5, .25, 2.2, (.15, .9)), "sopr_s": (f"{VC}/Aerophones/Reed Aerophones/Saxello/Staccato/*.wav", rf"_{NOTE}", .14, .2, .5, (.02, .2)),
    # added for JIAO QI: a real guzheng, a dan tranh (its Vietnamese sister), an erhu
    "gz": (f"{LIB}/guzheng/guzheng-*.flac", r"guzheng-(\d+)-v", .2, .06, 2.2, (.05, .5)), "dt": (f"{ZI}/Dan Tranh/Normal/*_f_*.wav", rf"/{NOTE}_f_", .2, .06, 2.2, (.05, .5)), "dt_ff": (f"{ZI}/Dan Tranh/Normal/*_ff_*.wav", rf"/{NOTE}_ff_", .2, .06, 2.2, (.05, .5)), "dt_v": (f"{ZI}/Dan Tranh/Vibrato/*_ff_*.wav", rf"/{NOTE}_vib", .2, .06, 2.4, (.05, .5)), "dt_tr": (f"{ZI}/Dan Tranh/Tremolo/*.wav", rf"/{NOTE}_Trem", .5, .06, 2.4, (.05, .8)),
    "erhu_su": (f"{LIB}/erhu/Samples/sus/*.wav", rf"_{NOTE}_sus", .8, .25, 3.2, (.2, 1.0)), "erhu_st": (f"{LIB}/erhu/Samples/stac/*.wav", rf"_{NOTE}_stac", .16, .2, .6, (.03, .25)), "erhu_ta": (f"{LIB}/erhu/Samples/st/*.wav", rf"_{NOTE}_st", .8, .25, 3.2, (.2, 1.0)),
    "erhu_g": (f"{LIB}/erhu/Samples/s[ut]*/*.wav", rf"_{NOTE}_(?:sus|st)_", .8, .25, 3.2, (.2, 1.0)),
    # added for THE GREAT LAFAYETTE
    "acc": (f"{LIB}/accordion/Button Accordion HN *.flac", r"HN ([A-G])(#?)(\d)\.flac", .4, .20, 2.4, (.15, .9)), "tuba": (f"{VS}/Brass/Tuba/stac/*_v2_*.wav", rf"_{NOTE}_", .16, .25, .6, (.03, .25)), "ped": (f"{VC}/Aerophones/Edge-blown Aerophones/Pipe Organ/Loud Pedal/*.wav", rf"_{NOTE}\.", .5, .20, 2.4, (.2, 1.0)), "ts_st": (f"{VC}/Aerophones/Reed Aerophones/Tenor Saxophone/Staccato/*.wav", rf"_{NOTE}", .14, .2, .5, (.03, .2)), "ts_vb": (f"{VC}/Aerophones/Reed Aerophones/Tenor Saxophone/Vibrato/*.wav", rf"_{NOTE}", .5, .25, 2.2, (.15, .9)), "yam": (f"{ZI}/Upright Piano, Yamaha/Sustains/*.wav", rf"_{NOTE}", .2, .08, 1.8, (.04, .5)), "kaw": (f"{ZI}/Grand Piano, Kawai/Sustains/*.wav", rf"_{NOTE}", .2, .08, 1.8, (.04, .5)), "tpt_m": (f"{VS}/Brass/Trumpet/straightM-sus/*_v3_*.wav", rf"_{NOTE}_", .4, .25, 1.6, (.1, .6)),
    "nbell": (f"{IDS}/Hand Bells, Nepalese/*.wav", rf"XX{NOTE}", .4, .08, 2.6, (.1, .8)),
    "clar_st": (f"{VS}/Woodwinds/Clarinet/stac/*_v2_*.wav", rf"_{NOTE}_v", .14, .2, .5, (.02, .15)), "horn_st": (f"{VS}/Brass/F Horn/stac/*_v2_*.wav", rf"_{NOTE}_v", .14, .25, .6, (.02, .2)), "horn_mu": (f"{VS}/Brass/F Horn/mute/*_v2_*.wav", rf"_{NOTE}_v", .4, .25, 1.6, (.1, .6)), "picc": (f"{VS}/Woodwinds/Piccolo/Stac/*.wav", rf"_{NOTE}_", .12, .2, .5, (.02, .15)), "tube": (f"{IDS}/Tubular Bells 1/*.wav", rf"_{NOTE}_", .4, .08, 2.6, (.1, .8)), "vsolo_tr": (f"{VS}/Strings/Solo Violin/Trem/*.wav", rf"_{NOTE}_", .8, .3, 2.4, (.3, 1.2)),
}




def _packed(d, kind, name):
    q = f"{d}/{kind}_{name}"
    if not os.path.exists(q + ".json"): return None
    I = json.load(open(q + ".json")); x, _ = sf.read(q + ".flac"); x = x * I["scale"]
    return [(m, x[o:o + n]) for m, o, n in I["zones"]] if kind == "bank" else [[x[o:o + n] for o, n in l] for l in I["layers"]]


def _disk(kind, name, spec, make):
    """the recordings of the approved previews (by path) plus ../samples, where the full piece keeps what it needs beyond them; of every recording the longer copy counts"""
    a, b = _packed(PACK, kind, name), _packed(XTRA, kind, name)
    if a and b: return [(m, max(x, y, key=len)) for (m, x), (_, y) in zip(a, b)] if kind == "bank" else [[max(x, y, key=len) for x, y in zip(l, k)] for l, k in zip(a, b)]
    if a or b: return a or b
    os.makedirs(CACHE, exist_ok=True); p = f"{CACHE}/{kind}_{name}_{zlib.crc32(repr((9 if name[:2] in ("gz", "dt") else 8 if name.startswith("roy") else 7, spec)).encode()):08x}.pkl"
    if os.path.exists(p): return pickle.load(open(p, "rb"))
    out = make()
    with open(f"{p}.{os.getpid()}", "wb") as f: pickle.dump(out, f)
    os.replace(f"{p}.{os.getpid()}", p); return out


FIX = {"violin": ((76.3, 76.2), (75.99, 76.2), (83.80, 83.95))}        # vibrato fooled the meter: read again with pyin over the whole note


@functools.lru_cache(maxsize=None)
def bank(name): return [(next((q for p, q in FIX.get(name, ()) if abs(p - m) < .06), m), x) for m, x in _disk("bank", name, BANKS[name], lambda: _bank(name))]


def cloud(x, n):
    """the pitch of a choir is the centre of a cloud of voices: energy-weighted centre of the band around every harmonic (the single-voice meter f0_near was fooled by vibrato, by up to 90 cents)"""
    x = x[int(.3 * SR): int(2.2 * SR)]; X = np.abs(np.fft.rfft(x * np.hanning(len(x)), 1 << 19)) ** 2; fr = np.arange(len(X)) * SR / (1 << 19); c, w = [], []
    for h in range(1, 9): f0 = 440 * 2 ** ((n - 69) / 12) * h; s = (fr > f0 * 2 ** (-1 / 12)) & (fr < f0 * 2 ** (1 / 12)); e = X[s]; c.append(12 * np.log2((fr[s] * e).sum() / e.sum() / f0)); w.append(e.sum())
    return n + .5 * float(np.average(c, weights=w)) + .5 * float(np.median(c))


def _bank(name):
    pat, rx, lw, thr, keep, (pa, pb) = BANKS[name]; raw = []
    for p in sorted(glob.glob(pat, recursive=True)):
        m = re.search(rx, p)
        if not m: continue
        lab = int(m.group(1)) if m.group(1).isdigit() else 12 * (int(m.group(3)) + 1) + PC[m.group(1).lower()] + {"#": 1, "b": -1, "s": 1, "": 0}[m.group(2)]; x = read(p); e = np.sqrt(np.convolve(x ** 2, np.ones(96) / 96, "same")); pk = e[: int(1.2 * SR)].max(); i = int(np.argmax(e > thr * pk))
        x = x[max(i - int(.0015 * SR), 0):][: int((keep + .6) * SR)].copy(); k = min(len(x), 48); x[:k] *= np.linspace(0, 1, k); raw.append((lab, x))
    if name == "erhu_g": E_ = lambda x, a: np.sqrt((x[int(a * SR): int((a + .08) * SR)] ** 2).mean() + 1e-15); raw = [(l, x) for l, x in raw if len(x) > 1.5 * SR and min(E_(x, a) for a in (.3, .6, .9, 1.2)) > .22 * max(E_(x, a) for a in (.1, .3, .6))]                 # only strokes that really last
    if not raw: raise RuntimeError(f"empty bank {name}: {pat}")
    if name.startswith("roy"): return sorted(((cloud(x, lab), x / (loud(x, 0, lw) + 1e-9) * .1) for lab, x in raw), key=lambda z: round(z[0], 2))
    votes = {-12: 0., 0: 0., 12: 0.}
    for lab, x in raw[:: max(1, len(raw) // 16)]:
        s = x[int(pa * SR): int(pa * SR) + 12000]; S = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 17)); fr = np.arange(len(S)) * SR / (1 << 17); best = {}
        for o in votes:
            f = 440 * 2 ** ((lab + o - 69) / 12); w = lambda q: max(np.interp(q * r, fr, S) for r in (.98, .985, .99, .995, 1, 1.005, 1.01, 1.015, 1.02)); best[o] = sum(w(f * h) for h in (1, 3, 5)) + .5 * w(2 * f) - sum(w(f * (h + .5)) for h in (0, 1, 2))
        votes[max(best, key=best.get)] += 1
    off = max(votes, key=votes.get); out = [(f0_near(x, lab + off, pa, pb), x / (loud(x, 0, lw) + 1e-9) * .1) for lab, x in raw]; out.sort(key=lambda z: round(z[0], 2)); return [z for z in out if clean(*z)] if name.startswith(("gz", "dt")) else out


def clean(m, x, least=.80):
    """is it a string? share of the sound that lies on the overtones of its note. Two takes of the guzheng (G5, D6) are mostly noise and made the whole lead grind"""
    y = x[int(.02 * SR): int(.42 * SR)]; X = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 17)) ** 2; ff = np.arange(len(X)) * SR / (1 << 17); f0 = 440 * 2 ** ((m - 69) / 12); h = np.zeros(len(X), bool)
    for k in range(1, 40): h |= np.abs(ff - k * f0) < max(18, .012 * k * f0)
    return X[h & (ff > 60)].sum() / X[ff > 60].sum() > least


def zones(name, midi, zone=0.):
    zs = bank(name); tg = midi + zone; d = min(abs(z[0] - tg) for z in zs); return [z for z in zs if abs(z[0] - tg) < d + .35]


def play(name, midi, dur, vel=.9, idx=0, rel=.05, bend=None, start=0., att=0., zone=0., tilt=True, frm=None, glide=.07):
    """bend: [(s, semitones)]; frm: slide in from this midi note over `glide` s"""
    c = zones(name, midi, zone); z_ = c[idx % len(c)]; m0, x = z_; USED.setdefault(("bank", name), set()).add(next(i for i, q in enumerate(bank(name)) if q is z_)); n = int((dur + rel) * SR); t = np.arange(n) / SR; p = np.full(n, float(midi) - m0)
    if frm is not None: s = np.clip(t / glide, 0, 1); p += (frm - midi) * (1 - s * s * (3 - 2 * s))
    if bend: p += np.interp(t, [b[0] for b in bend], [b[1] for b in bend])
    pos = 1 + start * SR + np.cumsum(2 ** (p / 12)) - 2 ** (p[0] / 12); zi = next(i for i, q in enumerate(bank(name)) if q is z_); NEED[(name, zi)] = max(NEED.get((name, zi), 0), int(pos.max()) + 8); y = interp(x, pos); SHORT.append((name, float(midi), round((pos.max() - len(x)) / SR, 3))) if pos.max() + 2 > len(x) else None; k = int(dur * SR); y[k:] *= np.cos(np.linspace(0, np.pi / 2, n - k)) ** 2
    if att: y *= np.clip(t / att, 0, 1) ** .7
    if tilt and vel < .85: y = .5 * y + .5 * flt(y, hi=1200 + 6000 * vel, o=1)
    return y * vel


vd = lambda mic, dr, art, vls, rr="": [f"{VD}/{mic}/{dr}/{mic}_{dr}_{art}_vl{i}{rr}.flac" for i in vls]
def near(mic, dr, art, groups): return [[f"{VD}/{mic}/{dr}/{mic}_{dr}_{art}_vl{i}.flac" for i in g] for g in groups]
pc = lambda n, v: [f"{VD}/perc/mid/*/*{n}{q}*" for q in v]
KIT = {  # name: ([velocity layers, soft -> hard: a glob or a list of files], seconds kept, high-pass)
    "kick_r": ([f"{VD}/kickmic/kick/kickmic_kick_snoff_vl{i}_rr*.flac" for i in (3, 4)], .30, 35),
    "sn": (near("snaremic", "snare", "center", [(8, 9, 10, 11), (18, 19, 20, 21), (30, 31, 32, 33)]), .30, 110), "sn_o": (near("oh", "snare", "center", [(8, 9, 10, 11), (18, 19, 20, 21), (30, 31, 32, 33)]), .35, 180),
    "sn_g": (near("snaremic", "snare", "center", [(1, 2, 3, 4), (5, 6, 7, 8)]), .14, 160), "sn_rim": (near("snaremic", "snare", "rimshot", [(7, 8, 9), (10, 11, 12)]), .30, 110), "cross": (near("snaremic", "snare", "crossstick", [(5, 6, 7, 8), (11, 12, 13, 14)]), .12, 250),
    "timb_h": (near("oh", "snareoff", "stickshot2", [(3, 4, 5), (9, 10, 11, 12)]), .35, 200), "timb_l": (near("oh", "snareoff", "center", [(4, 5, 6), (9, 10, 11, 12)]), .40, 130),
    "hh_c": ([f"{VD}/oh/hh/oh_hh_closed_vl{i}_rr*.flac" for i in (1, 2, 3, 4)], .10, 2500), "hh_h": ([f"{VD}/oh/hh/oh_hh_half_vl{i}_rr*.flac" for i in (2, 3, 4)], .4, 2500), "hh_o": ([f"{VD}/oh/hh/oh_hh_open_vl{i}_rr*.flac" for i in (2, 3)], .5, 2500),
    "crash": ([f"{VD}/oh/crash/oh_crash_crash_vl{i}_rr*.flac" for i in (2, 3)] , 2.4, 400), "ride": ([f"{VD}/oh/ride/oh_ride_*.flac"], .6, 900),
    "tom_l": (near("snaremic", "ltom", "center", [(7, 8, 9), (13, 14, 15, 16)]), .5, 55), "tom_h": (near("snaremic", "htom", "center", [(6, 7, 8), (13, 14, 15, 16)]), .45, 70),
    "conga": (pc("Conga_22_HitN_", ("1_50", "51_100", "101_127")), .4, 70), "conga_m": (pc("Conga_17_HitHM1_", ("1_70", "71_127")), .2, 90), "tumba": (pc("Tumba_24_HitN_", ("41_70", "71_100", "101_127")), .45, 60),
    "bongo_h": (pc("BongoH_Hit1_", ("v1", "v2", "v3")), .22, 150), "bongo_l": (pc("BongoL_Hit1_", ("v1", "v2", "v3")), .28, 110), "cow": (pc("Cowbell1_Normal_", ("v1", "v2", "v3")), .28, 250), "vibslap": (pc("Vibraslap1_1_Hit_", ("71_127",)), 1.1, 500), "whistle": ([f"{VD}/perc/mid/Mid_BallWhistle_Short*"], .4, 900),
    "tamb": ([f"{IDS}/Tambourine 1/Tamb1_Hit_v*_rr1_Mid.wav"], .18, 1200), "cab": ([f"{IDS}/Cabasa/Cabasa1_Hit_*.wav"], .11, 1800), "egg": ([f"{WP}/EggShaker/fast_*.flac"], .11, 1500), "maraca": ([f"{WP}/Maracas/01_*.flac"], .12, 1500), "guiro": ([f"{VS}/VSCO 1 Percussion/varWood/guiro_short*.wav"], .22, 500),
    "clap_g": ([f"{BP}/handclap_vl1_*.wav", f"{BP}/handclap_vl2_*.wav"], .20, 350), "clap_w0": ([f"{IDS}/Claps/Clap_rr*.wav"], .22, 350), "clap_1": ([f"{IDS}/Claps/SoloClap_vl*.wav"], .15, 300), "snap": ([f"{BP}/snap_[lr]_*.wav"], .16, 500), "stomp": ([f"{BP}/stomp_[lr]_vl2_*.wav"], .30, 70),
    "chuck": ([f"{EM}/noises/muted[123]_rr*.wav"], .12, 180), "chuck2": ([f"{EM}/noises/muted[45]_rr*.wav"], .10, 250), "timp": ([f"{VS}/Percussion/Timpani/Timpani2_Hit_v{i}_*.wav" for i in (3, 4)], .9, 45), "wood": ([f"{IDS}/Woodblock/wood_click_[mp]*.wav", f"{IDS}/Woodblock/wood_click_f*.wav"], .14, 300), "claves": ([f"{IDS}/Claves/Claves[12]_Hit_v[23]*.wav"], .16, 600), "ratch": ([f"{IDS}/Ratchet/Ratchet2_Slow*.wav"], .9, 500), "slap": ([f"{IDS}/Slapstick/slapstick_rr*.wav"], .22, 250), "clap_t": ([f"{IDS}/Claps/SoloClap_vl[1234].wav"], .12, 500), "fcym": ([f"{IDS}/Finger Cymbals/*.wav"], 1.2, 1200), "vibslap2": ([f"{VD}/perc/mid/*/*Vibraslap1_1_Hit_71_127*"], 1.0, 500), "flex": ([f"{IDS}/Flexatone/flexatone1.wav", f"{IDS}/Flexatone/flexatone_long.wav"], 1.6, 300),
    # added for LEPROSY
    "rope": ([f"{MEM}/Snare Drum, Rope Tension/Hi/*_vl{i}_*.wav" for i in (1, 2, 3, 4)], .30, 110), "rope_l": ([f"{MEM}/Snare Drum, Rope Tension/Low/*_vl{i}_*.wav" for i in (1, 2, 3, 4)], .35, 80),
    "frame": ([f"{MEM}/Frame Drum/HDrumL_Hit_v{i}*.wav" for i in (2, 3)], .55, 45), "frame_m": ([f"{MEM}/Frame Drum/HDrumL_HitMuted_v{i}*.wav" for i in (2, 3)], .25, 60), "frame_s": ([f"{MEM}/Frame Drum/HDrumS_Hit_v{i}*.wav" for i in (2, 3)], .40, 70), "frame_sm": ([f"{MEM}/Frame Drum/HDrumS_HitMuted_v{i}*.wav" for i in (2, 3)], .2, 90),
    "hbell": ([f"{IDS}/Hand Bells, Nepalese/HB_*.wav"], 1.6, 400), "sleigh": ([f"{IDS}/Sleigh Bells/*it*.wav"], .30, 1500), "shaker_l": ([f"{IDS}/Shaker, Large/*.wav"], .14, 1200), "shaker_s": ([f"{IDS}/Shaker, Small/*.wav"], .12, 1500),
    "tambf": ([f"{IDS}/Tambourine 3 - Legacy/*.wav"], .25, 1200),
    # added for SYPHILIS
    "glass": ([f"{XTRA}/impactGlass_light_*.wav"], .5, 900), "glass_m": ([f"{XTRA}/impactGlass_medium_*.wav"], .5, 700), "tri": ([f"{IDS}/Triangles/Triangle1_Hit_v*_Mid.wav"], .9, 1500), "tri_m": ([f"{IDS}/Triangles/Triangle1_HitM_*_Mid.wav"], .16, 1500), "belltree": ([f"{IDS}/Bell Tree/Stroke/*.wav"], 1.8, 1500),
    "dar_d": ([f"{MEM}/Darbuka/Darbuka_1_hit_vl{i}*.wav" for i in (1, 2)], .35, 60), "dar_t": ([f"{MEM}/Darbuka/Darbuka_2_hit_vl{i}*.wav" for i in (1, 2)], .2, 200), "dar_k": ([f"{MEM}/Darbuka/Darbuka_3_hit_vl{i}*.wav" for i in (1, 2)], .2, 250), "caj_l": ([f"{IDS}/Cajon/Cajon_hit1_{v}_*.wav" for v in ("mp", "f", "fff")], .35, 55), "caj_h": ([f"{IDS}/Cajon/Cajon_hit2_{v}_*.wav" for v in ("mp", "f", "fff")], .22, 180),
    "heel": ([f"{BP}/heel_[lr]_vl1_*.wav", f"{BP}/heel_[lr]_vl2_*.wav"], .20, 90), "boot": ([f"{BP}/chestside_[lr]_vl1_*.wav", f"{BP}/chestside_[lr]_vl2_*.wav"], .18, 160), "stomp2": ([f"{BP}/stomp_[lr]_vl2_*.wav"], .35, 45),
    # added for JIAO QI
    "gong": ([f"{IDS}/Gong 1/gong_mf.wav", f"{IDS}/Gong 1/gong_f.wav"], 3.0, 60), "gong2": ([f"{IDS}/Gong 1/gong_2_f.wav"], 2.0, 60), "bo": ([f"{IDS}/Clash Cymbals 1/cymbal_crash1_short*.wav"], .5, 300), "bo_l": ([f"{IDS}/Clash Cymbals 2/cymbal_crash2_f1.wav", f"{IDS}/Clash Cymbals 2/cymbal_crash2_fff*.wav"], 1.6, 300),
    "tang": ([f"{MEM}/Bass Drum 2/bassdrum_hit_mf*.wav", f"{MEM}/Bass Drum 2/bassdrum_hit_f*.wav"], .7, 40), "tang_t": ([f"{MEM}/Tom 1/Mallet/*_v2_*.wav", f"{MEM}/Tom 1/Mallet/*_v4_*.wav"], .5, 60), "log_h": ([f"{IDS}/Slit Drum/LogDrumHi*.wav"], .3, 120), "log_l": ([f"{IDS}/Slit Drum/LogDrumLo*.wav"], .4, 80), "wood_f": ([f"{IDS}/Woodblock/wood_click_f*.wav"], .14, 300),
    "tamb2": ([f"{IDS}/Tambourine 2/Tamb2_Hit_v*_Mid.wav"], .22, 1800), "claps": ([f"{IDS}/Claps/Clap_rr*.wav"], .22, 350), "gran": ([f"{MEM}/Bass Drum 1/*.wav"], .9, 30), "fan": ([f"{IDS}/Slapstick/slapstick_quiet*.wav"], .12, 700), "swell": ([f"{VS}/Percussion/susCymb1-cresc-Short_v1.wav"], 3.0, 400), "piatti": ([f"{IDS}/Clash Cymbals 1/*.wav"], 2.0, 300),
}


@functools.lru_cache(maxsize=None)
def takes(name): return _disk("kit", name, KIT[name], lambda: _takes(name))


def _takes(name):
    pats, L, hp = KIT[name]; lay = []
    for pat in pats:
        out = []
        for p in (pat if isinstance(pat, list) else sorted(glob.glob(pat))):
            x = flt(read(p), hp); e = np.maximum.accumulate(np.abs(x)[: int(.6 * SR)]); i = int(np.argmax(e > .22 * (e[-1] + 1e-12))); x = x[max(i - int(.0012 * SR), 0):][: int(L * SR)].copy(); k = min(len(x), 40); x[:k] *= np.linspace(0, 1, k); k = min(len(x) // 2, int(.03 * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; out.append(x / (loud(x, 0, .12) + 1e-9) * .1)
        if out: lay.append(out)
    if not lay: raise RuntimeError(f"no takes for {name}: {pats}")
    return lay


SHORT = []                                                            # notes that ran out of recording: (bank, midi, missing seconds)
NEED = {}                                                             # (bank, index) -> how far into the recording the scores ever read
USED = {}                                                             # (kind, name) -> indices of the recordings really played
_rr = {}
def reset(): _rr.clear()


def drum(name, vel=1., pitch=0., length=None, decay=None, idx=None):
    lay = takes(name); j_ = min(int(np.clip(vel, 0, .999) * len(lay)), len(lay) - 1); L = lay[j_]
    if idx is None: idx = _rr.get(name, 0); _rr[name] = idx + 1
    k_ = (idx * (3 if len(L) % 3 else 1)) % len(L); x = L[k_]; assert len(x), f"take {k_} of {name} is not in the samples folder"; USED.setdefault(("kit", name), set()).add(sum(len(q) for q in lay[:j_]) + k_)
    if pitch: n = int((len(x) - 4) / 2 ** (pitch / 12)); x = interp(x, 1 + np.arange(n) * 2 ** (pitch / 12))
    if length and length * SR < len(x): x = x[: int(length * SR)].copy(); k = int(min(.02, length / 3) * SR); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    if decay: x = x * np.exp(-np.arange(len(x)) / (decay * SR))
    return x * vel


def pack(previews):
    """writes to ../samples what was really played and is not already in the approved previews' samples (24-bit FLAC + index; recordings that are not needed keep their place in the index with length 0)"""
    out = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../samples")); os.makedirs(out, exist_ok=True); none = np.zeros(0); total = 0
    for (kind, name), ix in sorted(USED.items()):
        o = bank(name) if kind == "bank" else takes(name); w = [x for _, x in o] if kind == "bank" else [x for l in o for x in l]; have = _packed(previews, kind, name); h = [0] * len(w) if not have else [len(x) for _, x in have] if kind == "bank" else [len(x) for l in have for x in l]
        w = [(x[: NEED.get((name, i), len(x))] if kind == "bank" else x) if i in ix else none for i, x in enumerate(w)]; w = [x if len(x) > h[i] else none for i, x in enumerate(w)]
        if not any(len(x) for x in w): continue
        sc = float(max(np.abs(x).max() for x in w if len(x)) / .95); pos = np.concatenate([[0], np.cumsum([len(x) for x in w])]).astype(int); I = dict(scale=sc)
        if kind == "bank": I["zones"] = [[m, int(pos[i]), len(w[i])] for i, (m, _) in enumerate(o)]
        else:
            k = 0; I["layers"] = []
            for l in o: I["layers"].append([[int(pos[k + i]), len(w[k + i])] for i in range(len(l))]); k += len(l)
        sf.write(f"{out}/{kind}_{name}.flac", np.concatenate(w) / sc, SR, subtype="PCM_24"); json.dump(I, open(f"{out}/{kind}_{name}.json", "w")); total += os.path.getsize(f"{out}/{kind}_{name}.flac")
    print("packed: %.1f MB" % (total / 1e6))


if __name__ == "__main__":
    for n in sys.argv[1:]:
        try:
            if n in KIT: print(n, [[round(len(x) / SR, 2) for x in l][:6] for l in takes(n)]); continue
            z = bank(n); print(f"{n:9s} n {len(z):3d} range {z[0][0]:.2f}..{z[-1][0]:.2f} cents-off max {max(abs(a[0]-round(a[0])) for a in z)*100:.0f} len {np.mean([len(a[1]) for a in z])/SR:.2f}s ", " ".join("%.1f" % a[0] for a in z[::max(1, len(z) // 14)]))
        except Exception as e: print("!!", n, repr(e)[:200])
