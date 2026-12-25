// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and paints only the sets that are seen between a and b seconds: segments start faster and need less memory
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'lp_beats', 'lp_base', 'sc_lib', 'sc_cast', 'sc_mat', 'lp_cast', 'lp_cast2', 'lp_rods'];
const SETS = [['ct', 1.2, 3.9, 14.2, 15.8], ['op', 0, 2.8, 14.2, 15.8], ['gt', 3.7, 7.7], ['mk', 7.5, 10.4], ['nv', 10.2, 14.4, 15.6, 18.0, 50.0, 53.9], ['sk', 15.6, 18.0], ['ws', 17.8, 21.6], ['hn', 21.4, 27.0], ['pd', 26.8, 34.2], ['st', 33.9, 39.5], ['ch', 39.3, 44.9], ['lz', 44.6, 50.3], ['nw', 50.0, 53.9], ['md', 53.6, 60]];
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 60]; })();
const NEED = SETS.filter(q => { for (let i = 1; i < q.length; i += 2) if (q[i] < RANGE[1] && q[i + 1] > RANGE[0]) return true; return false; }).map(q => q[0]);
const FILM_SCRIPTS = ENGINE.concat(...NEED.map(q => [q + '_set', q + '_shots']), ['lp_text', 'lp_text2']);
const FILM_INITS = ['vapInit', 'matInit', ...NEED.map(q => q + 'Init'), 'textInit'];
function filmInits() { return FILM_INITS; }
