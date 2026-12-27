// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and paints only the sets that are seen between a and b seconds
const FL_CORE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'fl_beats', 'fl_base', 'jr_cast', 'cr_cast', 'mo_cast', 'jr_mat', 'sy_head', 'sy_dress', 'sy_cast', 'sy_hall', 'sy_corr', 'sy_hands', 'fl_march', 'fl_cast'];
const FL_SETS = [['br', [0, 5.8], [55.9, 60.1]], ['cl', [0, 5.8], [18.9, 23.6], [33.9, 43.4]], ['pt', [18.9, 23.6], [33.9, 43.4]], ['pa', [5.2, 12.0], [18.9, 20.9], [44.4, 49.8]], ['cr', [7.0, 12.3], [44.4, 52.2]], ['ou', [11.9, 13.4]], ['ho', [13.0, 19.1], [20.6, 23.6], [35.6, 44.7], [48.0, 50.5]], ['lu', [22.8, 27.1]], ['al', [26.7, 34.2]], ['wa', [47.9, 52.3]], ['ce', [51.9, 56.2]]];          // prefix, stretches (seconds) in which its pictures are needed
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 60]; })();
const NEED = FL_SETS.filter(q => q.slice(1).some(r => r[0] < RANGE[1] && r[1] > RANGE[0])).map(q => q[0]);
const FL_DATA = { wa: ['data/wa_land'] };
const FILM_SCRIPTS = FL_CORE.concat(...NEED.map(q => [...(FL_DATA[q] || []), q + '_set', q + '_shots']), ['fl_text']);
const FILM_INITS = ['vapInit', ...NEED.map(q => q + 'Init'), 'textInit'];
const LA_CORE = FL_CORE;                                               // name used by lab/_page.js
