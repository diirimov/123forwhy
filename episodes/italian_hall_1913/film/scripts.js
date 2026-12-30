// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b plays the whole table but loads only the parts whose shots are seen between a and b seconds; lab/see.html#op,hl loads only the named parts
const IH_CORE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'ih_beats', 'ih_base', 'jr_cast', 'cr_cast', 'mo_cast', 'jr_mat', 'sy_head', 'sy_dress', 'sy_cast', 'sy_hall', 'sy_corr', 'sy_dance', 'sy_hands', 'la_cast', 'au_set', 'au_set2', 'ih_cast', 'ih_hand', 'ih_props', 'ih_hall', 'ih_crowd'];
const LA_CORE = IH_CORE;                                               // name used by lab/_page.js
// one file per painter: src/<part>_shots.js, init function <part>Init; [part, seconds in which it is seen ...]
const IH_PARTS = [['op', [0, 3.81], [23.2, 25.1]], ['st', [3.79, 6.45]], ['hl', [6.44, 9.1], [16.15, 16.6], [17.03, 18.36]], ['gf', [9.09, 12.85], [15.27, 16.16], [16.59, 17.04], [18.79, 19.69]], ['mt', [12.84, 15.28], [18.35, 18.81]], ['sc', [19.68, 23.22]]];
const _hash = typeof location === 'undefined' ? '' : location.hash.slice(1), _r = /^([\d.]+),([\d.]+)$/.exec(_hash);
const NEED = _r ? IH_PARTS.filter(q => q.slice(1).some(r => r[0] < +_r[2] + 0.05 && r[1] > +_r[1] - 0.05)).map(q => q[0]) : /^[a-z]{2}(,[a-z]{2})*$/.test(_hash) ? _hash.split(',') : IH_PARTS.map(q => q[0]);
const FILM_SCRIPTS = IH_CORE.concat(NEED.map(q => q + '_shots'), ['ih_text']);
const FILM_INITS = ['vapInit', ...NEED.map(q => q + 'Init'), 'textInit'];
