// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and paints only the sets that are seen between a and b seconds: segments start faster and need less memory
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'mo_beats', 'mo_base', 'mo_syrup', 'mo_flood', 'fl_pool', 'jr_cast', 'cr_cast', 'mo_cast', 'fc_cast', 'jr_mat', 'mo_props', 'jf_horse'];
const FEND = 67.0588;
// [files, init functions, from, to, from, to, ...]
const SETS = [
    [['st_set', 'st_shots', 's1_shots', 's2_shots', 's3_shots', 's15_shots'], ['stInit'], 0, 3.54, 13.6, 15.46],
    [['mc_set', 'mc_shots', 's12_shots'], ['mcInit'], 3.5, 5.32, 9.68, 11.05, 11.45, 11.93],
    [['tk_set', 'tk_shots', 's14_shots'], ['tkInit'], 5.27, 7.08, 11.89, 13.7],
    [['kd_set', 'kd_shots'], ['kdInit'], 7.03, 9.73, 11.0, 11.5],
    [['st_set', 'st_shots', 's15_shots', 'f16_shots'], ['stInit'], 15.43, 17.66],
    [['st_set', 'st_shots', 's15_shots', 'tk_set', 'f18_shots'], ['hbInit', 'f20Init'], 17.63, 21.19],
    [['st_set', 'st_shots', 's15_shots', 'f21_shots'], ['kiInit'], 21.17, 24.27],
    [['st_set', 'st_shots', 's1_shots', 's15_shots', 'tk_set', 'f18_shots', 'f23_shots'], ['f23Init'], 24.25, 28.25],
    [['st_set', 'st_shots', 's1_shots', 's15_shots', 'af_set', 'f26_shots'], ['stInit', 'afInit'], 28.22, 35.30],
    [['st_set', 'st_shots', 's1_shots', 's15_shots', 'af_set', 'f26_shots', 'f32_shots'], ['stInit', 'afInit'], 35.28, 42.36],
    [['st_set', 'st_shots', 's1_shots', 's15_shots', 'af_set', 'f32_shots', 'f37_shots'], ['stInit', 'afInit'], 42.34, 44.13],
    [['st_set', 'st_shots', 's15_shots', 'tk_set', 'f18_shots', 'f23_shots', 'f32_shots', 'f37_shots'], ['f38Init'], 44.10, 47.66],
    [['st_set', 'st_shots', 's15_shots', 'f26_shots', 'f32_shots', 'f40_shots'], ['f41Init'], 47.63, 52.95],
    [['st_shots', 's15_shots', 'f26_shots', 'f32_shots', 'f43_shots'], ['crmInit'], 52.93, 60.01],
    [['st_shots', 's15_shots', 'f26_shots', 'f32_shots', 'f47_shots'], ['f47Init'], 59.98, 65.30],
    [['st_set', 'st_shots', 's1_shots', 's15_shots', 'f47_shots'], ['stInit', 'f47Init'], 65.28, 67.1],
];
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, FEND]; })();
const NEED = SETS.filter(q => { for (let i = 2; i < q.length; i += 2) if (q[i] < RANGE[1] && q[i + 1] > RANGE[0]) return true; return false; });
const FILM_SCRIPTS = [...new Set(ENGINE.concat(...NEED.map(q => q[0]), ['mo_text']))];
const FILM_INITS = [...new Set(['vapInit', ...NEED.flatMap(q => q[1]), 'textInit'])];
function filmInits() { return FILM_INITS; }
