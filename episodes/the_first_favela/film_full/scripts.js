// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and paints only the sets that are seen between a and b seconds: segments start faster and need less memory
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'fb_beats', 'ff_base', 'gc_cast', 'ff_cast', 'fc_cast', 'ff_dance'];
// the opening (locked, its files are copies of ../film): lj the rooftop, the same face / hl the hill through time / pt the port / gw the pay window / tp the paper, the first post
// the rest: bd they build / wr the war / lf life on the hill / kt the kite, the string / ct the city comes / gr the hill grows / sp the name spreads / rf the rooftop today
const SETS = [['lj', 0, 1.9, 3.6, 4.7], ['hl', 1.8, 3.75, 11.9, 13.9], ['pt', 4.55, 8.35], ['gw', 8.25, 11.1], ['tp', 11.0, 12.05, 13.8, 15.75],
    ['bd', 15.65, 19.42], ['wr', 19.35, 26.80], ['lf', 26.74, 30.49], ['kt', 30.43, 34.18, 56.28, 60.03], ['ct', 34.12, 41.57], ['gr', 41.51, 48.95], ['sp', 48.89, 56.34], ['rf', 59.97, 66.5]];
const ALSO = { ct: ['hl_set', 'pt_set'], rf: ['lj_set'], gr: ['hl_set'], sp: ['hl_set'], kt: ['lj_set', 'hl_set'] };          // sets of the opening that a later place builds on (loaded before it, their Init runs too)
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 66.5]; })();
const NEED = SETS.filter(q => { for (let i = 1; i < q.length; i += 2) if (q[i] < RANGE[1] && q[i + 1] > RANGE[0]) return true; return false; }).map(q => q[0]);
const PLACES = [...new Set([].concat(...NEED.map(q => (ALSO[q] || []).concat([q + '_set', q + '_shots']))))];
const FILM_SCRIPTS = ENGINE.concat(PLACES, ['ff_text', 'fc_text']);
const FILM_INITS = ['vapInit', ...new Set(PLACES.map(q => q.split('_')[0] + 'Init')), 'textInit'];
function filmInits() { return FILM_INITS; }
