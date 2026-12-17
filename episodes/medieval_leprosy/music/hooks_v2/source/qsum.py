import json, sys
v = sys.argv[1]
r = json.load(open(f'../qa_report_{v}.json'))[v]
for k in ['lufs','true_peak_dbtp','short_term_lufs_min_max','first_second_lufs_momentary','kick_bloom_ms_to_-12dB','bass_offbeat_vs_kick_db','mid_space_frac(<-9dB)','bass_distinct_per_bar','octaves_db','share_2k_5k_db','share_5k_10k_db','share_above_11k_db','grit_median_worst_db','mono_foldown_loss_lu','side_to_mid_db','phone_proxy_stem_rms_db','lead_pitch_vs_score','stem_rms_per_bar_db','profile16_db']:
    print(k, r.get(k))
print('clicks', {k: v for k, v in r.get('stem_clicks', {}).items()})
