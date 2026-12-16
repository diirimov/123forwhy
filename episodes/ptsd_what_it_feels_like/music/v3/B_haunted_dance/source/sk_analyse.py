"""Analyse the candidate sketches with the study's analyser (groove fingerprint)."""
import sys, json, glob, os
import analyse as A
import score as S
HERE = os.path.dirname(os.path.abspath(__file__))
for cid in (1, 2, 3):
    c = S.CANDS[cid]
    p = glob.glob(os.path.join(HERE, "..", "sketches", f"SKETCH_{cid}_*.wav"))[0]
    r = A.analyse(c["name"], p, c["bpm"], 0.0, 4, c["swing"])
    keep = {k: r[k] for k in ("name", "lufs", "kick_bloom_ms_to_-12dB", "bass_offbeat_vs_kick_db",
                              "bass_distinct_per_bar", "bass_octave_jumps_per_bar", "bass_8ths_first_bars",
                              "side_to_mid_db", "mid_space_frac(<-9dB)", "mid_step_std_db")}
    keep["oct_2k_4k_8k"] = [r["octaves_db"][k] for k in (2000, 4000, 8000)]
    keep["oct_all"] = r["octaves_db"]
    keep["sub16"] = r["profile16_db"]["sub"]
    keep["high16"] = r["profile16_db"]["high"]
    print(json.dumps(keep))
