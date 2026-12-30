// load order (one shared scope). Shared 2D figure engine first, then PELLAGRA (pe_*). A later 62 s film adds its own pe_<part>.js files to PE_PARTS and their init functions
const PE_CORE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'pe_beats', 'pe_base', 'jr_cast', 'cr_cast', 'mo_cast', 'jr_mat', 'sy_head', 'sy_dress', 'sy_cast', 'sy_hands', 'la_cast', 'au_hair', 'ih_cast', 'ih_hand', 'pe_cast', 'pe_cast2', 'pe_skin', 'pe_neck', 'pe_hold', 'pe_arm', 'pe_move', 'pe_step', 'pe_land', 'pe_horse', 'pe_town', 'pe_inside', 'pe_derm', 'pe_organ'];
const LA_CORE = PE_CORE;
const PE_PARTS = ['pe_open', 'pe_dance', 'pe_outbreak', 'pe_woman', 'pe_house', 'pe_fear', 'pe_orphan', 'pe_table', 'pe_diet', 'pe_reveal', 'pe_final'];
const FILM_SCRIPTS = PE_CORE.concat(PE_PARTS, ['pe_text']);
const FILM_INITS = ['vapInit', 'landInit', 'townInit', 'textInit'];
