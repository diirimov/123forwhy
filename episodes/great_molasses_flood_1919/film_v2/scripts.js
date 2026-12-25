// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and paints only the sets that are seen between a and b seconds: segments start faster and need less memory
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'mo_beats', 'mo_base', 'mo_syrup', 'mo_flood', 'jr_cast', 'cr_cast', 'mo_cast', 'jr_mat', 'mo_props', 'jf_horse'];
const SETS = [['st', 0, 3.54, 13.6, 15.2], ['mc', 3.5, 5.32, 9.68, 11.05, 11.45, 11.93], ['tk', 5.27, 7.08, 11.89, 13.7], ['kd', 7.03, 9.73, 11.0, 11.5]];
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 15]; })();
const NEED = SETS.filter(q => { for (let i = 1; i < q.length; i += 2) if (q[i] < RANGE[1] && q[i + 1] > RANGE[0]) return true; return false; }).map(q => q[0]);
const FILM_SCRIPTS = ENGINE.concat(...NEED.map(q => [q + '_set', q + '_shots'].concat(q === 'st' ? ['s1_shots', 's2_shots', 's3_shots', 's15_shots'] : q === 'tk' ? ['s14_shots'] : q === 'mc' ? ['s12_shots'] : [])), ['mo_text']);
const FILM_INITS = ['vapInit', ...NEED.map(q => q + 'Init'), 'textInit'];
function filmInits() { return FILM_INITS; }
