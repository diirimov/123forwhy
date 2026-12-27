// load order (one shared scope) and the functions that paint the cached pictures once. film.html#a,b loads only what is seen between a and b seconds
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'nd_beats', 'ff_base', 'gc_cast', 'ff_cast', 'nd_head', 'nd_sculpt', 'nd_cast', 'nd_brush'];
const SETS = [['nd', 0, 15]];
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 15]; })();
const NEED = SETS.filter(q => { for (let i = 1; i < q.length; i += 2) if (q[i] < RANGE[1] && q[i + 1] > RANGE[0]) return true; return false; }).map(q => q[0]);
const PLACES = [].concat(...NEED.map(q => [q + '_set', q + '_help', q + '_act', q + '_brain', q + '_shots_a', q + '_shots_b', q + '_shots_c', q + '_shots_d']));
const FILM_SCRIPTS = ENGINE.concat(PLACES, ['nd_text']);
const FILM_INITS = ['vapInit', ...NEED.map(q => q + 'Init'), 'textInit'];
function filmInits() { return FILM_INITS; }
