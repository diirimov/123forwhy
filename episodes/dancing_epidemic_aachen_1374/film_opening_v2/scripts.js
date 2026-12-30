// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and plays only the shots seen between a and b seconds; lab/see.html#s1,s4 loads only the named parts
const AA_CORE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'aa_beats', 'aa_base', 'sc_lib', 'sc_cast', 'sc_mat', 'lp_cast', 'aa_kit', 'kp_face', 'ih_hand', 'mk_set', 'aa_fig', 'aa_moves', 'aa_move', 'aa_cloth', 'aa_head', 'aa_people', 'aa_hero', 'aa_bruno', 'aa_dance', 'aa_town', 'aa_cast2', 'aa_shot', 'aa_text'];
const LA_CORE = AA_CORE;
const AA_PARTS = [['s1', [0, 3.20]], ['s2', [3.05, 15.1]], ['s3', [8.0, 15.1]]];
const _hash = typeof location === 'undefined' ? '' : location.hash.slice(1), _r = /^([\d.]+),([\d.]+)$/.exec(_hash);
const NEED = _r ? AA_PARTS.filter(q => q.slice(1).some(r => r[0] < +_r[2] + 0.05 && r[1] > +_r[1] - 0.05)).map(q => q[0]) : /^[a-z]\w(,[a-z]\w)*$/.test(_hash) ? _hash.split(',') : AA_PARTS.map(q => q[0]);
const FILM_SCRIPTS = AA_CORE.concat(NEED.map(q => 'aa_' + q)), FILM_ALL = AA_CORE.concat(AA_PARTS.map(q => 'aa_' + q[0]));
const FILM_INITS = ['vapInit', 'matInit', 'tnInit', 'castInit', ...NEED.map(q => q + 'Init'), 'textInit'];
