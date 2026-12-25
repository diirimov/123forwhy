// load order of the film (one shared scope). Engine modules are frozen copies from LEPROSY; cb_* belongs to this film
const ENGINE = ['core', 'stage', 'k2_base', 'bd5_hands', 'gz_face', 'gs_hand3', 'gz_lock', 'jf_base', 'jf_flesh', 'jf_head', 'ds_face', 'jf_body', 'ds_cast', 'jf_act', 'cb_beats', 'cb_base', 'sc_lib', 'sc_cast', 'sc_mat', 'lp_cast', 'gt_set'];
const FILM_SCRIPTS = ENGINE.concat(['cb_rig', 'cb_doc', 'cb_yard', 'cb_rig2', 'cb_shots', 'cb_set2', 'cb_shots2', 'cb_set3', 'cb_shots3', 'cb_text', 'cb_text2']);
function filmInits() { return ['vapInit', 'matInit', 'cbYardInit', 'cbTextInit']; }
