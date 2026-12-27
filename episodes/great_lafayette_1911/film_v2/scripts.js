// load order of the film (one shared scope) and the functions that paint cached pictures once
const LA_CORE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'la_beats', 'la_base', 'sy_head', 'sy_dress', 'sy_cast', 'sy_hall', 'sy_corr', 'sy_dine', 'sy_dance', 'sy_hands', 'bm_fire', 'bm_fire2', 'la_cast'];
const LA_SETS = ['th_set', 'au_set', 'bu_set', 'hd_set', 'li_set', 'bs_set', 'ru_set', 'id_set', 'th_set2', 'au_set2', 'bu_set2', 'hd_set2'], LA_SHOTS = ['th_shots', 'au_shots', 'bu_shots', 'hd_shots', 'la_shots', 'li_shots', 'bs_shots', 'ru_shots', 'id_shots', 'th_shots2', 'au_shots2', 'bu_shots2', 'hd_shots2', 'la_shots2'];
const V2 = ['li3', 'bu3', 'au3', 'bs3', 'ru3', 'id3', 'lw3', 'rb3', 'dr3', 'th3', 'la3'];                                  // the new pictures after 15 s, one file per painter
const LA_PARTS = LA_SETS.concat(LA_SHOTS, ['v2_cut'], V2, ['v2_fill', 'la_text']);
const FILM_SCRIPTS = LA_CORE.concat(LA_PARTS);
const FILM_INITS = ['vapInit', 'thInit', 'auInit', 'buInit', 'hdInit', 'liInit', 'bsInit', 'ruInit', 'idInit', 'laInit', ...V2.map(f => f + 'Init'), 'textInit'];
if (typeof window !== 'undefined') { window.LA_CORE = LA_CORE; window.LA_SETS = LA_SETS; }
