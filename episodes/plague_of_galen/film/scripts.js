// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and paints only the sets that are seen between a and b seconds
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'ji_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'rm_beats', 'rm_base', 'sc_lib', 'sc_cast', 'sc_mat', 'lp_cast', 'lp_cast2', 'lp_rods', 'wd_help', 'rm_body', 'rm_cast', 'rm_march'];
// ho the hook / dr the drop / gt the gate / mk the market / yr the young Roman: [prefix, from, to, from, to ...]
const SETS = [['ho', 0, 7.10], ['dr', 4.38, 7.10], ['gt', 7.02, 10.18], ['mk', 10.11, 13.27], ['yr', 13.20, 16.3]];
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 15]; })();
const NEED = SETS.filter(q => { for (let i = 1; i < q.length; i += 2) if (q[i] < RANGE[1] && q[i + 1] > RANGE[0]) return true; return false; }).map(q => q[0]);
const FILM_SCRIPTS = ENGINE.concat(...NEED.map(q => [q + '_set', q + '_shots']), ['rm_text']);
const FILM_INITS = ['vapInit', 'matInit', ...NEED.map(q => q + 'Init'), 'textInit'];
function filmInits() { return FILM_INITS; }
