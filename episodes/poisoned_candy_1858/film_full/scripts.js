// load order of the film (one shared scope) and the functions that paint cached pictures once.
// All code is always loaded; the inits (heavy pictures, shot tables) run only for the stretch of film asked for: film.html#from,to in seconds.
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'jr_cast', 'jr_mat', 'kh_hand'];
const PCSHARED = ['pc_beats', 'pc_base', 'pc_candy', 'pc_stall', 'pc_cast', 'pc_girl', 'pc_xray'];
const PCPARTS_ALL = ['pc_market', 'pc_merchant', 'pc_supplier', 'pc_seller', 'pc_body', 'pc_montage', 'pc_hook', 'pc_end'];
const FSPARTS = ['fs_cast', 'fs_home', 'fs_morning', 'fs_outbreak', 'fs_outbreak2', 'fs_store', 'fs_body', 'fs_night', 'pc_reopen'];
const PCPARTS = PCPARTS_ALL.concat(FSPARTS);
const FILM_SCRIPTS = ENGINE.concat(PCSHARED, PCPARTS, ['pc_text']);
// init function -> the seconds of film it is needed for
const FILM_INITS = [['vapInit', 0, 60], ['marketInit', 0, 7.2], ['merchantInit', 0, 60], ['sellerInit', 0, 60], ['montageInit', 10.4, 13.4], ['hookInit', 0, 60], ['endInit', 13, 15.2], ['homeInit', 14.9, 19.9], ['reopenInit', 19.7, 60], ['morningInit', 21, 53],
    ['outbreakInit', 26.3, 31.8], ['outbreak2Init', 26.3, 29.7], ['storeInit', 31.6, 39], ['bodyInit', 38.7, 46], ['nightInit', 45.8, 56.6], ['textInit', 0, 60]];
function filmInits() { const h = (typeof location !== 'undefined' && location.hash.length > 2) ? location.hash.slice(1).split(',').map(Number) : null; return FILM_INITS.filter(([, a, b]) => !h || !(h[0] >= b || h[1] <= a)).map(q => q[0]); }
