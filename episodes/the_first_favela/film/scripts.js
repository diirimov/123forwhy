// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and paints only the sets that are seen between a and b seconds: segments start faster and need less memory
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'ff_beats', 'ff_base', 'gc_cast', 'ff_cast', 'ff_dance'];
// lj the rooftop, the same face / hl the hill through time / pt the port / gw the pay window / tp the paper, the first post
const SETS = [['lj', 0, 1.9, 3.6, 4.7], ['hl', 1.8, 3.75, 11.9, 13.9], ['pt', 4.55, 8.35], ['gw', 8.25, 11.1], ['tp', 11.0, 12.05, 13.8, 15.1]];
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 15]; })();
const NEED = SETS.filter(q => { for (let i = 1; i < q.length; i += 2) if (q[i] < RANGE[1] && q[i + 1] > RANGE[0]) return true; return false; }).map(q => q[0]);
const FILM_SCRIPTS = ENGINE.concat(...NEED.map(q => [q + '_set', q + '_shots']), ['ff_text']);
const FILM_INITS = ['vapInit', ...NEED.map(q => q + 'Init'), 'textInit'];
function filmInits() { return FILM_INITS; }
