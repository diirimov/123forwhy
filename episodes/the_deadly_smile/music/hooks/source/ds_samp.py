"""THE DEADLY SMILE: the disco band's recordings, registered on top of dd_samp's banks (same loader: onset trimmed, pitch
MEASURED and retuned, levels matched, round robins). All CC0: VCSL, VSCO-2 CE, Virtuosity Drums, Karoryfer basses."""
import dd_samp as D
from dd_samp import *          # noqa: F401,F403
from dd_samp import VC, VS, EX
AE = f"{VC}/Aerophones"; ZI = f"{VC}/Chordophones/Zithers"; VD = f"{EX}/virtuosity_drums/Samples"; ST = f"{VS}/Strings"; WW = f"{VS}/Woodwinds"; BR = f"{VS}/Brass"
R = r"_([A-G])(#?)(\d)_"
D.BANKS.update({
    # strings
    "vn_sp": (f"{ST}/Violin Section/Spic/*_v2_*.wav", R, .14, .30, .7, (.03, .25)), "vn_sus": (f"{ST}/Violin Section/susVib/*_v2.wav", R, .8, .45, 2.8, (.3, 1.2)), "vn_tr": (f"{ST}/Violin Section/Trem/*_v2.wav", R, .8, .4, 2.6, (.3, 1.2)),
    "va_sp": (f"{ST}/Viola Section/spic/*_v2_*.wav", R, .14, .30, .7, (.03, .25)), "va_sus": (f"{ST}/Viola Section/susvib/*_v2_*.wav", R, .8, .45, 2.8, (.3, 1.2)),
    "vc_sp": (f"{ST}/Cello Section/spic/*_v2_*.wav", R, .16, .30, .8, (.03, .3)), "vc_sus": (f"{ST}/Cello Section/susvib/*_v3_*.wav", R, .8, .45, 2.8, (.3, 1.2)),
    "sv_sus": (f"{ST}/Solo Violin/Arco Vib/*_f.wav", R, .6, .35, 2.4, (.3, 1.2)), "sv_sp": (f"{ST}/Solo Violin/spic/*_v2_*.wav", R, .12, .3, .5, (.03, .2)),
    # keys
    "hpsi": (f"{ZI}/Harpsichord, French/Sustains/*.wav", R, .2, .10, 1.4, (.05, .5)), "hpsi_i": (f"{ZI}/Harpsichord, Italian/Sustains/stop1/*.wav", R, .2, .10, 1.4, (.05, .5)),
    "clav": (f"{VC}/Electrophones/TX81Z/Clavisynth/*_vl2.wav", R, .15, .08, .9, (.04, .35)), "rhodes": (f"{EX}/jlearman.jRhodes3d/jRhodes3d-mono/*_4.flac", r"__([A-G])(#?)(\d)_4", .2, .08, 1.6, (.05, .5)),
    # reeds and pipes
    "ob_st": (f"{WW}/Oboe/Stacc/*_v2_*.wav", R, .12, .15, .5, (.03, .2)), "ob_sus": (f"{WW}/Oboe/Vib/*_v3_*.wav", R, .5, .3, 1.8, (.25, 1.)), "cl_st": (f"{WW}/Clarinet/stac/*_v2_*.wav", R, .12, .15, .5, (.03, .2)), "cl_sus": (f"{WW}/Clarinet/susLong/*_v2_*.wav", R, .6, .3, 2., (.25, 1.)),
    "bn_st": (f"{WW}/Bassoon/stac/*_v2_*.wav", R, .14, .15, .5, (.03, .25)), "sax_st": (f"{AE}/Reed Aerophones/Tenor Saxophone/Staccato/*_vl2_*.wav", R, .12, .15, .5, (.03, .2)), "sax_nv": (f"{AE}/Reed Aerophones/Tenor Saxophone/Non-Vibrato/*_vl3_*.wav", R, .4, .2, 1.8, (.15, .8)), "sax_vb": (f"{AE}/Reed Aerophones/Tenor Saxophone/Vibrato/*.wav", R, .5, .25, 2., (.2, 1.)),
    "sxo_nv": (f"{AE}/Reed Aerophones/Saxello/Non-Vibrato/*_vl3_*.wav", R, .4, .2, 1.8, (.15, .8)), "sxo_st": (f"{AE}/Reed Aerophones/Saxello/Staccato/*_vl2_*.wav", R, .12, .15, .5, (.03, .2)),
    # brass
    "tp_st": (f"{BR}/Trumpet/stac/*_v3_*.wav", R, .12, .15, .5, (.03, .2)), "tp_sus": (f"{BR}/Trumpet/sus/*_v3_*.wav", R, .4, .25, 1.4, (.2, .9)), "tb_st": (f"{BR}/Tenor Trombone/stac/*_v3_*.wav", R, .14, .15, .5, (.03, .22)), "tb_sus": (f"{BR}/Tenor Trombone/sus/*_v3_*.wav", R, .4, .25, 1.4, (.2, .9)),
    # plucked
    "stick": (f"{VC}/Chordophones/Composite Chordophones/Strumstick/Finger/*_vl3_*.wav", R, .15, .10, .8, (.04, .35)), "xylo": (f"{VS}/Percussion/Xylo/*.wav", R, .1, .10, .5, (.01, .12)),
    # a real Jazz Bass
    "jb": (f"{EX}/karoryfer.growlybass/sustain/*_ff_*.wav", r"/([a-g])(b?)(\d)_ff", .2, .10, 1.0, (.06, .5)), "jb_f": (f"{EX}/karoryfer.growlybass/sustain/*_f_*.wav", r"/([a-g])(b?)(\d)_f_", .2, .10, 1.0, (.06, .5)), "jb_st": (f"{EX}/karoryfer.growlybass/staccato/*.wav", r"/([a-g])(b?)(\d)_stac", .12, .10, .5, (.03, .25)),
})
OH = f"{VD}/oh"; SM = f"{VD}/snaremic"; PCL = f"{VD}/perc/close"
D.KIT.update({
    "k_real": ([f"{VD}/kickmic/kick/kickmic_kick_snoff_vl{i}_*.flac" for i in (2, 3, 4)], .35, 35), "sn_c": ([f"{SM}/snare/snaremic_snare_center_vl{i}.flac" for i in (8, 9, 10)] + [f"{SM}/snare/snaremic_snare_center_vl2[0-4].flac"], .26, 110), "sn_g": ([f"{SM}/snare/snaremic_snare_center_vl{i}.flac" for i in ("[2-6]",)], .14, 180), "sn_rim": ([f"{SM}/snare/snaremic_snare_rimshot_vl*.flac"], .26, 130), "xst": ([f"{SM}/snare/snaremic_snare_crossstick_vl1*.flac"], .12, 250),
    "hh_c": ([f"{OH}/hh/oh_hh_closed_vl{i}_*.flac" for i in (1, 2, 3)], .10, 2500), "hh_o": ([f"{OH}/hh/oh_hh_half_vl{i}_*.flac" for i in (2, 3)] , .30, 2500), "hh_oo": ([f"{OH}/hh/oh_hh_open_vl{i}_*.flac" for i in (2, 3)], .45, 2300), "hh_p": ([f"{OH}/hh/oh_hh_pedal_vl{i}_*.flac" for i in (2, 3)], .12, 2500),
    "cr": ([f"{OH}/crash/oh_crash_crash_vl2_*.flac", f"{OH}/crash/oh_crash_crash_vl3_*.flac"], 2.0, 400), "tom_l": ([f"{VD}/kickmic/ltom/kickmic_ltom_center_vl{i}.flac" for i in (6, 9, 11)], .45, 55), "tom_h": ([f"{VD}/kickmic/htom/kickmic_htom_center_vl{i}.flac" for i in (6, 9, 11)], .40, 70),
    "vslap": ([f"{PCL}/vibraslap/*_1_70_*.wav", f"{PCL}/vibraslap/*_71_127_*.wav"], .9, 400), "cga": ([f"{PCL}/conga/Conga_22_HitN_{i}_*.wav" for i in ("1_50", "51_100", "101_127")], .35, 70), "cga_m": ([f"{PCL}/conga/Conga_17_*.wav"], .15, 90), "tba": ([f"{PCL}/tumba/Tumba_24_HitN_{i}_*.wav" for i in ("41_70", "71_100", "101_127")], .4, 55),
    "bg_h": ([f"{PCL}/bongoh/*_v{i}_*.wav" for i in (1, 2, 3)], .2, 150), "bg_l": ([f"{PCL}/bongol/*_v{i}_*.wav" for i in (1, 2, 3)], .25, 100), "cow": ([f"{PCL}/cowbell/*_v{i}_*.wav" for i in (1, 2, 3)], .22, 300), "tb1": ([f"{D.IDS}/Tambourine 1/Tamb1_Hit_v*.wav"], .20, 1200), "tb2": ([f"{D.IDS}/Tambourine 2/Tamb2_Hit_v*.wav"], .20, 1200), "tb_sh": ([f"{D.IDS}/Tambourine 1/Tamb1_Shake_*.wav", f"{D.IDS}/Tambourine 2/Tamb2_Shake_*.wav"], .14, 1500),
    "tri": ([f"{PCL}/triangle/Triangle1_Hit_v*.wav"], .5, 1500), "sleigh": ([f"{PCL}/sleighbells/*.wav"], .25, 1500),
})
NEW_B = "vn_sp vn_sus vn_tr va_sp va_sus vc_sp vc_sus sv_sus sv_sp hpsi hpsi_i clav rhodes ob_st ob_sus cl_st cl_sus bn_st sax_st sax_nv sax_vb sxo_nv sxo_st tp_st tp_sus tb_st tb_sus stick xylo jb jb_f jb_st".split()
NEW_K = "k_real sn_c sn_g sn_rim xst hh_c hh_o hh_oo hh_p cr tom_l tom_h vslap cga cga_m tba bg_h bg_l cow tb1 tb2 tb_sh tri sleigh".split()


def _chk(z):
    k, n = z
    try:
        if k == "b": off, q = D.bank(n); return f"{n:7s} off {off:+3d} n {len(q):3d} {q[0][0]:.1f}..{q[-1][0]:.1f} | " + " ".join("%.1f" % a[0] for a in q[:30])
        q = D.takes(n); return f"{n:7s} layers {[len(a) for a in q]} len {len(q[-1][0])/48000:.2f}"
    except Exception as e: return f"{n:7s} FAIL {e}"


if __name__ == "__main__":
    from multiprocessing import Pool
    with Pool(4) as P:
        for r in P.imap(_chk, [("b", n) for n in NEW_B] + [("k", n) for n in NEW_K]): print(r)
