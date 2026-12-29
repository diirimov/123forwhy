// load order of the film (one shared scope) and the functions that paint cached pictures once. film.html#a,b loads only the sets seen between a and b seconds
const bt3 = n => n * 60 / 136;
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'px_beats', 'px_base', 'sc_lib', 'sc_cast', 'sc_mat', 'lp_cast', 'lp_cast2', 'kc_cast', 'px_cast', 'px_move', 'fl_cast', 'px_fx', 'ru_fx', 'lib/mk_set', 'wx_set', 'wl_head', 'wl_cloth', 'wl_fig', 'wl_run', 'wl_walk', 'wl_acts', 'lib/sq_set', 'lib/st_set', 'lib/hn_set', 'lib/sk_set', 'lib/pd_set', 'vl_set'];
const SETS = [['ey', 0, bt3(3)], ['wv', bt3(3), bt3(6)], ['wr', bt3(6), bt3(16)], ['wd', bt3(10), bt3(14)], ['ws', bt3(16), bt3(30)], ['mi', bt3(30), bt3(48)], ['rx', bt3(34), bt3(48)], ['ws', bt3(48), bt3(64)], ['ag', bt3(48), bt3(64)], ['wr', bt3(64), bt3(80)], ['dk', bt3(64), bt3(80)], ['mw', bt3(80), bt3(96)], ['wr', bt3(96), bt3(112)], ['wv', bt3(96), bt3(112)], ['ws', bt3(96), bt3(112)], ['av', bt3(96), bt3(112)], ['wv', bt3(112), bt3(125)], ['ss', bt3(112), bt3(125)], ['wv', bt3(125), bt3(129)], ['nt', bt3(125), 60], ['ey', bt3(129), 60]];
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 60]; })();
const NEED = [...new Set(SETS.filter(q => q[1] < RANGE[1] && q[2] > RANGE[0]).map(q => q[0]))];
const FILM_SCRIPTS = ENGINE.concat(...NEED.map(q => [q + '_set', q + '_shots']), ['px_text']);
const FILM_INITS = ['vapInit', 'matInit', ...NEED.map(q => q + 'Init'), 'textInit'];
function filmInits() { return FILM_INITS; }
