// load order of the film (one shared scope) and the functions that paint cached pictures once. film.html#a,b loads only the sets seen between a and b seconds
const bt3 = n => n * 60 / 136;
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'px_beats', 'px_base', 'sc_lib', 'sc_cast', 'sc_mat', 'lp_cast', 'lp_cast2', 'kc_cast', 'px_cast', 'px_move', 'px_fx', 'wl_head', 'wl_cloth', 'wl_fig', 'wl_run', 'wl_acts', 'lib/sq_set', 'lib/st_set', 'lib/hn_set', 'lib/sk_set'];
const SETS = [['ey', 0, bt3(3)], ['rm', bt3(6), bt3(10), bt3(14), bt3(16)], ['hd', bt3(10), bt3(15), bt3(24), 15], ['vl', bt3(3), bt3(6), bt3(16), bt3(30)], ['ru', bt3(16), bt3(30)], ['co', bt3(24), bt3(30)], ['mi', bt3(30), 15]];
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 15]; })();
const NEED = SETS.filter(q => { for (let i = 1; i < q.length; i += 2) if (q[i] < RANGE[1] && q[i + 1] > RANGE[0]) return true; return false; }).map(q => q[0]);
const FILM_SCRIPTS = ENGINE.concat(...NEED.map(q => [q + '_set', q + '_shots']), ['px_text']);
const FILM_INITS = ['vapInit', 'matInit', ...NEED.map(q => q + 'Init'), 'textInit'];
function filmInits() { return FILM_INITS; }
