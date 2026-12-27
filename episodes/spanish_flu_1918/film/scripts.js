// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and paints only the sets that are seen between a and b seconds
const FL_CORE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'fl_beats', 'fl_base', 'jr_cast', 'cr_cast', 'mo_cast', 'jr_mat', 'sy_head', 'sy_dress', 'sy_cast', 'sy_hall', 'sy_corr', 'sy_hands', 'fl_march', 'fl_cast'];
const FL_SETS = [['br', 0, 5.8], ['cl', 0, 5.8], ['pa', 5.2, 12.3], ['cr', 7.0, 12.3], ['ou', 11.9, 13.4], ['ho', 13.0, 15.2]];          // prefix, from, to (seconds) in which its pictures are needed
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 15]; })();
const NEED = FL_SETS.filter(q => q[1] < RANGE[1] && q[2] > RANGE[0]).map(q => q[0]);
const FILM_SCRIPTS = FL_CORE.concat(...NEED.map(q => [q + '_set', q + '_shots']), ['fl_text']);
const FILM_INITS = ['vapInit', ...NEED.map(q => q + 'Init'), 'textInit'];
const LA_CORE = FL_CORE;                                               // name used by lab/_page.js
