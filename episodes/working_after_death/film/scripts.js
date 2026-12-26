// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and paints only the sets that are seen between a and b seconds
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'ji_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'wd_beats', 'wd_base', 'sc_lib', 'sc_cast', 'sc_mat', 'lp_cast', 'lp_cast2', 'lp_rods', 'wd_help', 'wd_body', 'wd_cast', 'wd_props', 'wd_world'];
const SETS = [['lf', 0, 1.99], ['tb', 1.95, 5.32], ['fd', 5.27, 15.1]];
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 15]; })();
const NEED = SETS.filter(q => { for (let i = 1; i < q.length; i += 2) if (q[i] < RANGE[1] && q[i + 1] > RANGE[0]) return true; return false; }).map(q => q[0]);
const FILM_SCRIPTS = ENGINE.concat(...NEED.map(q => q === 'fd' ? ['wd_fd', 'wd_fs'] : ['wd_' + q]), ['wd_text']);
const FILM_INITS = ['vapInit', 'matInit', 'propInit', ...NEED.map(q => q + 'Init'), 'textInit'];
