// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and plays only the shots seen between a and b seconds; lab/see.html#s1,s4 loads only the named parts
const AA_CORE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'aa_beats', 'aa_base', 'sc_lib', 'sc_cast', 'sc_mat', 'lp_cast', 'aa_kit', 'kp_face', 'ih_hand', 'mk_set', 'aa_fig', 'aa_moves', 'dt_moves', 'aa_move', 'dt_move', 'dt_body', 'aa_cloth', 'aa_head', 'aa_people', 'aa_hero', 'aa_bruno', 'aa_dance', 'aa_town', 'aa_mood', 'aa_cast2', 'aa_shot', 'aa_full', 'aa_text'];
const LA_CORE = AA_CORE;
// the parts of the film: name of the init function, the seconds in which it is on the screen, its own files
const AA_PARTS = [
    { n: 's1', at: [[0, 3.2], [59.5, 60.1]], f: ['aa_s1'] },
    { n: 's2', at: [[3.1, 8.1]], f: ['aa_s2'] },
    { n: 's3', at: [[8.0, 13.05]], f: ['aa_s3'] },
    { n: 's4', at: [[12.9, 19.3]], f: ['at_lib', 'data/at_an_leg', 'data/at_ht_front', 'data/at_ht_sec', 'data/at_chest_ribs', 'data/at_an_ribs', 'data/at_an_lung', 'data/at_an_lves', 'data/at_an_heart', 'data/at_an_tree', 'an_pen', 'an_leg', 'ht_set', 'an_chest', 'an_heart', 'an_lungs', 'an_deep', 'an_s4', 'f5_fall', 'f5_fig', 'aa_s5'] },
    { n: 's5', at: [[17.8, 25.1]], f: ['f5_fall', 'f5_fig', 'aa_s5'] },
    { n: 's6', at: [[25.0, 30.05]], f: ['f5_fall', 'f5_fig', 'f5_cloth', 'aa_s5', 'aa_s6'] },
    { n: 'in', at: [[26.1, 27.4]], f: ['at_lib', 'data/at_ab_belly', 'an_chest', 'an_pen', 'an_belly', 'f5_fall', 'f5_fig', 'f5_cloth', 'aa_s5', 'aa_s6'] },
    { n: 's7', at: [[29.9, 38.1]], f: ['sb_sea', 'sb_red', 'sb_foam', 'sb_lies', 'sb_act', 'sb_wet', 'sb_s7', 'sb_eye'] },
    { n: 's8', at: [[38.0, 43.9]], f: ['ch_set', 'ch_cast', 'ch_shots'] },
    { n: 's9', at: [[43.8, 50.2]], f: ['mp_map', 'mp_col', 'mp_crowd', 'mp_shots'] },
    { n: 's10', at: [[50.1, 52.45]], f: ['sb_sea', 'sb_red', 'sb_foam', 'sb_wet', 'fl_s10'] },
    { n: 'br', at: [[52.3, 56.0]], f: ['at_lib', 'data/at_bn_brain', 'an_chest', 'an_pen', 'an_brain'] },
    { n: 's11', at: [[55.9, 59.6]], f: ['aa_s11'] }];
const _hash = typeof location === 'undefined' ? '' : location.hash.slice(1), _r = /^([\d.]+),([\d.]+)$/.exec(_hash);
// film.html#a,b : only what is seen between a and b seconds;  #s4,s7 : only the named parts;  nothing: the whole film
const NEED = _r ? AA_PARTS.filter(q => q.at.some(r => r[0] < +_r[2] + 0.05 && r[1] > +_r[1] - 0.05)) : /^[a-z]\w*(,[a-z]\w*)*$/.test(_hash) ? AA_PARTS.filter(q => _hash.split(',').includes(q.n)) : AA_PARTS;
const FILM_SCRIPTS = AA_CORE.concat([...new Set(NEED.flatMap(q => q.f))]), FILM_ALL = AA_CORE.concat([...new Set(AA_PARTS.flatMap(q => q.f))]);
const FILM_INITS = ['vapInit', 'matInit', 'tnInit', 'castInit', ...NEED.map(q => q.n + 'Init'), 'textInit'];
