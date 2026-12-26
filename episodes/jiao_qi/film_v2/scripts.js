// load order of the film (one shared scope) and the functions that paint cached pictures once.
// film.html#a,b loads and paints only the sets that are seen between a and b seconds
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'ji_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'ji_beats', 'ji_base', 'sc_lib', 'sc_cast', 'sc_mat', 'lp_cast', 'lp_cast2', 'lp_rods', 'ji_cast', 'ji_cast2', 'ji_leg', 'ji_base2', 'at_lib'];
const SETS = [['cu', 0, 1.36, 9.38, 10.32], ['st', 1.32, 3.60, 5.35, 8.08], ['an', 3.56, 5.39, 12.07, 13.90], ['rm', 8.04, 12.11, 13.86, 15.70],
    // full film (FILM_PLAN_FULL.md): bt(n) = n * 60 / 134
    ['lo', 14.98, 19.72], ['fa', 19.68, 25.99], ['sw', 25.95, 32.26], ['hr', 32.22, 36.29, 37.59, 38.53, 41.17, 42.11, 44.76, 45.69], ['he', 36.25, 37.63, 38.49, 41.21, 42.07, 44.80, 45.65, 46.59], ['de', 46.36, 51.96], ['mo', 51.92, 60.1],
    // V2: new pictures that take the place of old ones (same times)
    ['na', 3.56, 5.39, 12.07, 13.90], ['hb', 36.25, 37.63, 38.49, 39.42, 43.41, 44.80], ['ht', 39.38, 41.21, 42.07, 43.45, 45.65, 46.59]];
// V2: the anatomical plates (src/data/at_*.js) a set paints from
const PLATES = { na: ['na_body', 'na_foot', 'na_chest'], hb: ['hb_ch_back', 'hb_ch_front', 'hb_ch_gut', 'hb_low_back', 'hb_low_dia', 'hb_low_front', 'hb_low_lung', 'hb_low_lungf', 'hb_low_org', 'hb_lung', 'hb_s_armL_bone', 'hb_s_armL_mus', 'hb_s_armL_skin', 'hb_s_armR_bone', 'hb_s_armR_mus', 'hb_s_armR_skin', 'hb_s_brain', 'hb_s_gut', 'hb_s_legL_bone', 'hb_s_legL_mus', 'hb_s_legL_skin', 'hb_s_legR_bone', 'hb_s_legR_mus', 'hb_s_legR_skin', 'hb_s_lung', 'hb_s_nerv', 'hb_s_org', 'hb_s_trunk_bone', 'hb_s_trunk_mus', 'hb_s_trunk_skin', 'hb_s_ves', 'chest_ribs', 'chest_air', 'chest_pv', 'chest_org', 'chest_nerv', 'heart'], ht: ['ht_front', 'ht_apex', 'ht_sec', 'chest_ribs'], mo: ['front_mus', 'front_skel', 'front_ves', 'front_org', 'front_brain', 'front_nerv', 'mo_open', 'mo_ecor', 'mo_skel', 'mo_skull', 'mo_cage', 'mo_leg', 'mo_legv', 'mo_rays'] };
const EXTRA = { mo: ['mo2_man', 'mo2_shots', 'mo2_leg'] };          // more files of a set, after its shots
// what a set borrows from another one: its set file is loaded and painted too
const BORROW = { lo: ['rm'], hr: ['rm'], de: ['rm'], he: ['an'], sw: ['an', 'rm'], fa: ['st'], mo: ['an', 'cu', 'he', 'ht'], na: ['an'], hb: ['an', 'he'], ht: ['an', 'he'] };
const RANGE = (() => { const m = /#([\d.]+),([\d.]+)/.exec(typeof location === 'undefined' ? '' : location.hash); return m ? [+m[1], +m[2]] : [0, 60]; })();
const NEED0 = SETS.filter(q => { for (let i = 1; i < q.length; i += 2) if (q[i] < RANGE[1] && q[i + 1] > RANGE[0]) return true; return false; }).map(q => q[0]);
const NEED = SETS.map(q => q[0]).filter(p => NEED0.includes(p) || NEED0.some(q => (BORROW[q] || []).includes(p)));
const FILM_SCRIPTS = ENGINE.concat([...new Set(NEED.flatMap(q => PLATES[q] || []))].map(n => 'data/at_' + n), ...NEED.map(q => [q + '_set', q + '_shots', ...(EXTRA[q] || [])]), ['ji_text']);
const FILM_INITS = ['vapInit', 'matInit', 'jiInit', 'jlInit', ...NEED.map(q => q + 'Init'), 'textInit'];
function filmInits() { return FILM_INITS; }
