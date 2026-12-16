"""Run the study's groove fingerprint (analyse_study.analyse) on our renders.
usage: python3 analyse_om.py WAV BPM SWING START_S NBARS [label]"""
import sys, json
from analyse_study import analyse
p, bpm, sw, st, nb = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5])
r = analyse(sys.argv[6] if len(sys.argv) > 6 else p, p, bpm, st, nb, sw)
keys = ["lufs", "kick_bloom_ms_to_-12dB", "bass_offbeat_vs_kick_db", "bass_distinct_per_bar", "bass_changes_per_bar",
        "bass_octave_jumps_per_bar", "side_to_mid_db", "mid_space_frac(<-9dB)", "mid_step_std_db", "crest_db"]
print(r["name"]); print({k: r[k] for k in keys})
print("oct", r["octaves_db"]); print("sub16", r["profile16_db"]["sub"]); print("high16", r["profile16_db"]["high"])
print("bass8", r["bass_8ths_first_bars"])
