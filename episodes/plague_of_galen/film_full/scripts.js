// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and paints only the sets that are seen between a and b seconds
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'ji_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'rm_beats', 'rm_base', 'sc_lib', 'sc_cast', 'sc_mat', 'lp_cast', 'lp_cast2', 'lp_rods', 'wd_help', 'rm_body', 'rm_cast', 'rm_luc', 'rm_march'];
// ho the hook / dr the drop / gt the gate / mk the market / yr the workshop / fv the fever in the workshop / bd the bedroom / wk weakness / d9 day nine / bk the black rash / an the airways / dt day ten / ga Galen / rc recovery / ct the city / fn the end: [prefix, from, to, from, to ...]
const SETS = [['ho', 0, 7.10, 57.3, 60.1], ['dr', 4.38, 7.10, 53.78, 55.2], ['gt', 7.02, 10.18], ['mk', 10.11, 13.27, 52.90, 53.87], ['yr', 13.20, 17.70], ['fv', 14.50, 17.70], ['bd', 17.60, 27.40, 30.40, 32.69, 37.02, 52.99], ['wk', 19.38, 22.98], ['d9', 22.90, 27.40], ['bk', 27.31, 32.69], ['an', 32.60, 37.10], ['dt', 37.02, 42.40], ['ga', 42.31, 46.81, 55.99, 57.40], ['rc', 46.72, 52.10], ['ct', 52.02, 56.07], ['fn', 57.30, 60.1]];
const EXTRA = { an: ['at_lib', 'data/at_an_sec', 'data/at_an_brain', 'data/at_an_back', 'data/at_an_mus', 'data/at_an_lung', 'data/at_an_tree', 'data/at_an_lves', 'data/at_an_heart', 'data/at_an_ribs', 'data/at_an_room'] };                                              // more files a set needs, loaded before it
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 60]; })();
const NEED = SETS.filter(q => { for (let i = 1; i < q.length; i += 2) if (q[i] < RANGE[1] && q[i + 1] > RANGE[0]) return true; return false; }).map(q => q[0]);
const FILM_SCRIPTS = ENGINE.concat(...NEED.map(q => [...(EXTRA[q] || []), q + '_set', q + '_shots']), ['rm_text']);
const FILM_INITS = ['vapInit', 'matInit', ...NEED.map(q => q + 'Init'), 'textInit'];
function filmInits() { return FILM_INITS; }
