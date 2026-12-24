// load order of the film (one shared scope) and the functions that paint cached pictures once
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'sc_beats', 'sc_base', 'sc_lib', 'sc_cast', 'sc_mat'];
const FILM_SCRIPTS = ENGINE.concat(['op_set', 'op_shots', 'rf_set', 'rf_shots', 'mk_set', 'mk_shots', 'hh_set', 'hh_shots', 'sc_text']);
const FILM_INITS = ['vapInit', 'matInit', 'opInit', 'rfInit', 'mkInit', 'hhInit', 'textInit'];
// which painted sets a stretch of the film needs (seconds): film.html#a,b paints only those
const FILM_SETS = [[0, 6.1765, 'opInit'], [6.1765, 8.8235, 'rfInit'], [8.8235, 11.9118, 'mkInit'], [11.9118, 15.0, 'hhInit']];
function filmInits() { const h = (location.hash || '').slice(1).split(',').map(Number); if (h.length < 2 || !(h[1] > h[0])) return FILM_INITS; const N = new Set(['vapInit', 'matInit']); for (const [a, b, s] of FILM_SETS) if (h[0] < b && h[1] > a - 0.02) s.split(' ').forEach(f => N.add(f)); N.add('textInit'); return [...N]; }
