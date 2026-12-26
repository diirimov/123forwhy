// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and paints only the sets that are seen between a and b seconds: segments start faster and need less memory
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'kg_beats', 'kg_base', 'sc_lib', 'sc_cast', 'sc_mat', 'lp_cast', 'lp_cast2', 'lp_rods', 'kg_cast'];
const SETS = [['op', 0, 1.3, 3.2, 4.6, 58.1, 60], ['pc', 1.1, 2.4, 31.2, 35.0, 54.5, 58.4], ['tc', 2.1, 3.4, 40.2, 45.8], ['sq', 4.3, 8.2], ['bd', 7.9, 15.4], ['pg', 15.1, 22.5], ['bn', 22.2, 29.7], ['rd', 29.4, 31.5, 34.8, 36.9], ['th', 36.6, 40.5], ['md', 45.5, 54.8]];
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 60]; })();
const NEED = SETS.filter(q => { for (let i = 1; i < q.length; i += 2) if (q[i] < RANGE[1] && q[i + 1] > RANGE[0]) return true; return false; }).map(q => q[0]);
const FILM_SCRIPTS = ENGINE.concat(...NEED.map(q => [q + '_set', q + '_shots']), ['kg_text']);
const FILM_INITS = ['vapInit', 'matInit', 'kcInit', ...NEED.map(q => q + 'Init'), 'textInit'];
function filmInits() { return FILM_INITS; }
