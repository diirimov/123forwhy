// load order of the film (one shared scope) and the functions that paint cached pictures once
const LA_CORE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'la_beats', 'la_base', 'sy_head', 'sy_dress', 'sy_cast', 'sy_hall', 'sy_corr', 'sy_dine', 'sy_dance', 'sy_hands', 'bm_fire', 'bm_fire2', 'la_cast'];
const LA_PARTS = ['th_set', 'th_shots', 'au_set', 'au_shots', 'bu_set', 'bu_shots', 'hd_set', 'hd_shots', 'la_shots', 'la_text'];
const FILM_SCRIPTS = LA_CORE.concat(LA_PARTS);
const FILM_INITS = ['vapInit', 'thInit', 'auInit', 'buInit', 'hdInit', 'laInit', 'textInit'];
if (typeof window !== 'undefined') window.LA_CORE = LA_CORE;
