// load order of the film (one shared scope) and the functions that paint cached pictures once.
// Each painter owns one file src/pc_<part>.js with shots registered by sh() and an optional init function <part>Init.
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'jr_cast', 'jr_mat', 'kh_hand'];
const PCSHARED = ['pc_beats', 'pc_base', 'pc_candy', 'pc_stall', 'pc_cast', 'pc_girl'];
const PCPARTS = ['pc_market', 'pc_merchant', 'pc_montage', 'pc_hook'];
const FILM_SCRIPTS = ENGINE.concat(PCSHARED, PCPARTS, ['pc_text']);
const FILM_INITS = ['vapInit', 'marketInit', 'merchantInit', 'montageInit', 'hookInit', 'textInit'];
function filmInits() { return FILM_INITS; }
