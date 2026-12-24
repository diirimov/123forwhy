// load order of the film (one shared scope) and the functions that paint cached pictures once
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'lp_beats', 'lp_base', 'sc_lib', 'sc_cast', 'sc_mat', 'lp_cast'];
const FILM_SCRIPTS = ENGINE.concat(['ct_set', 'ct_shots', 'op_set', 'op_shots', 'gt_set', 'gt_shots', 'mk_set', 'mk_shots', 'nv_set', 'nv_shots', 'lp_text']);
const FILM_INITS = ['vapInit', 'matInit', 'ctInit', 'opInit', 'gtInit', 'mkInit', 'nvInit', 'textInit'];
function filmInits() { return FILM_INITS; }
