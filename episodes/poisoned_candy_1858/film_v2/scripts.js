// load order of the film (one shared scope) and the functions that paint cached pictures once.
// Each painter owns one file src/pc_<part>.js with shots registered by sh() and an optional init function <part>Init.
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'jr_cast', 'jr_mat', 'kh_hand'];
const PCSHARED = ['pc_beats', 'pc_base', 'pc_candy', 'pc_stall', 'pc_cast', 'pc_girl', 'pc_xray'];
const PCPARTS = ['pc_market', 'pc_merchant', 'pc_supplier', 'pc_seller', 'pc_montage', 'pc_hook', 'pc_end'];
const FILM_SCRIPTS = ENGINE.concat(PCSHARED, PCPARTS, ['pc_text']);
const FILM_INITS = ['vapInit', 'marketInit', 'merchantInit', 'sellerInit', 'montageInit', 'hookInit', 'endInit', 'textInit'];
function filmInits() { return FILM_INITS; }
