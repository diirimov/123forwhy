// load order of the film (one shared scope) and the functions that paint cached pictures once
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'jr_beats', 'jr_base', 'jr_cast', 'jr_mat'];
const FILM_SCRIPTS = ENGINE.concat(['jr_street', 'jr_open', 'br_set', 'br_shots', 'pp_set', 'pp_shots', 'pn_set', 'pn_shots', 'fe_set', 'fe_shots', 'ms_set', 'ms_shots', 'wt_set', 'wt_shots', 'wi_set', 'wi_shots', 'iq_set', 'iq_shots', 'fv_set', 'fv_shots', 'cr_set', 'cr_shots', 'jr_end', 'jr_text']);
const FILM_INITS = ['vapInit', 'streetInit', 'openInit', 'brInit', 'ppInit', 'pnInit', 'feInit', 'msInit', 'wtInit', 'wiInit', 'iqInit', 'fvInit', 'crInit', 'endInit', 'textInit'];
