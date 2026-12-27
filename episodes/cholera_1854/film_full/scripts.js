// load order (one shared scope) and the functions that paint cached pictures once
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'ch_beats', 'ch_base', 'jr_cast', 'jr_mat', 'ch_cast'];
const FILM_SCRIPTS = ENGINE.concat(['at_lib', 'data/at_ht_front', 'data/at_ht_sec', 'data/at_chest_ribs', 'data/snow_map', 'cr_set', 'ht_set', 'cf_base', 'ch_lib', 'ch_street', 'wf_water', 'ch_hook', 'ch2_sick', 'ch2_hook', 'ch_pump', 'ch2_pump', 'ch_drink', 'ch2_drink', 'ch_micro', 'ch2_micro', 'cf_gut', 'cf_play', 'ji_leg', 'cf_sick', 'cf_leg', 'ht_beat', 'cf_body', 'cf_city', 'cf_snow', 'cf_well', 'cf_ely', 'ch_text']);
const FILM_INITS = ['vapInit', 'crInit', 'chStreetInit', 'chSickInit', 'chPumpInit', 'chDrinkInit', 'chMicroInit', 'chTextInit'];
function filmInits() { return FILM_INITS; }
