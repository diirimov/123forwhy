// load order of the film (one shared scope) and the functions that paint cached pictures once
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'sc_beats', 'sc_base', 'sc_lib', 'sc_cast', 'sc_mat', 'sc_more', 'bi_cast', 'bi_bird'];
const SETS = ['rf_set', 'mk_set', 'vl_set', 'hh_set', 'ph_set', 'wn_set', 'bi_town', 'bi_world'];
const FILM_SCRIPTS = ENGINE.concat(SETS, ['bi_a', 'bi_b', 'bi_c', 'bi_d', 'bi_text']);
const FILM_INITS = ['vapInit', 'matInit', 'biBirdInit', 'rfInit', 'mkInit', 'vlInit', 'hhInit', 'biWorldInit', 'textInit'];
// which painted sets a stretch of the film needs (seconds): film.html#a,b paints only those. Filled in by the shot files: need(a, b, 'fnA fnB')
const FILM_SETS = []; const need = (a, b, s) => FILM_SETS.push([a, b, s]);
function filmInits() { const h = (location.hash || '').slice(1).split(',').map(Number); if (h.length < 2 || !(h[1] > h[0])) return FILM_INITS; const N = new Set(['vapInit', 'matInit', 'biBirdInit']); for (const [a, b, s] of FILM_SETS) if (h[0] < b && h[1] > a - 0.02) s.split(' ').forEach(f => N.add(f)); N.add('textInit'); return FILM_INITS.filter(f => N.has(f)); }
