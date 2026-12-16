// ============================================================================
// ALZHEIMER'S V2 · expression tests (lab/az_expr.html#mom, #dtr, #young). Each cell is a candidate face for a story
// beat; the chosen ones become the keys of the acting tracks in az_shots_v2.js.
// ============================================================================
'use strict';
const AZ_EXPR_TESTS = {
    mom: { title: 'MOM · expression tests', P: AZ_MOM, Lt: AZ_LT.day, cells: [
        { name: 'resting', ex: { open: 0.88, browUp: 0.1, smile: 0.05, yaw: 0.12, lookX: 0.1 } },
        { name: 'gentle confusion', ex: { browIn: 0.3, browUp: 0.3, browAsym: 0.3, open: 0.9, openL: 0.93, openR: 0.85, squint: 0.06, smile: 0.03, asym: 0.15, jaw: 0.03, roll: 0.07, yaw: 0.15, lookX: 0.25 } },
        { name: 'unfamiliar: who are you?', ex: { browUp: 0.24, browIn: 0.16, browAsym: 0.12, open: 0.93, lookX: 0.5, lookY: 0.02, yaw: 0.2, roll: 0.04, press: 0.04, asym: 0.08 } },
        { name: 'polite, uncertain smile', ex: { shut: 1, smile: 0.36, cheek: 0.12, asym: 0.3, browUp: 0.26, browIn: 0.22, open: 0.87, lookX: 0.42, yaw: 0.17, roll: 0.05 } },
        { name: 'dreamy: remembering', ex: { shut: 1, smile: 0.32, cheek: 0.16, open: 0.76, browUp: 0.2, lookY: -0.16, lookX: -0.22, squint: 0.1, roll: -0.05, yaw: -0.06 } },
        { name: 'vulnerable', ex: { browIn: 0.48, browUp: 0.46, browAsym: 0.15, open: 0.92, press: 0.1, tear: 0.2, lookX: 0.35, lookY: 0.06, yaw: 0.14, roll: 0.03 } },
    ] },
    dtr: { title: 'DAUGHTER · expression tests', P: AZ_DTR, Lt: AZ_LT.dayL, cells: [
        { name: 'affection', ex: { shut: 1, smile: 0.4, cheek: 0.32, squint: 0.2, open: 0.88, browUp: 0.16, browIn: 0.08, roll: -0.06, yaw: -0.16, lookX: -0.45 } },
        { name: 'hope', ex: { shut: 1, smile: 0.3, cheek: 0.16, browUp: 0.34, browIn: 0.2, open: 0.95, yaw: -0.16, lookX: -0.45, roll: -0.03 } },
        { name: 'concern', ex: { browIn: 0.45, browUp: 0.34, browAsym: -0.12, open: 0.93, press: 0.1, smile: 0.06, yaw: -0.16, lookX: -0.45, roll: -0.03 } },
        { name: 'the smile falters', ex: { shut: 1, smile: 0.22, cheek: 0.1, asym: 0.18, browIn: 0.42, browUp: 0.4, open: 0.9, press: 0.08, yaw: -0.15, lookX: -0.42, roll: -0.04 } },
        { name: 'restrained sadness', ex: { browIn: 0.55, browUp: 0.5, press: 0.24, smile: 0.1, asym: 0.12, open: 0.88, tear: 0.35, lookX: -0.4, lookY: 0.12, yaw: -0.14, pitch: 0.04, roll: -0.04 } },
        { name: 'holding back tears', ex: { browIn: 0.65, browUp: 0.55, press: 0.34, frown: 0.08, open: 0.85, tear: 0.55, lookX: -0.3, lookY: 0.26, yaw: -0.12, pitch: 0.06, roll: -0.03 } },
    ] },
    young: { title: 'YOUNG MOM + HIM · the dance', P: AZ_YOUNG, Lt: AZ_LT.goldL, bg: '#b88a5a', cells: [
        { name: 'joy (eyes up at him)', ex: { smile: 0.5, cheek: 0.42, squint: 0.22, open: 0.9, browUp: 0.2, lookX: -0.5, lookY: -0.18, yaw: -0.18, roll: -0.06, jaw: 0.02 } },
        { name: 'laugh, soft', ex: { smile: 0.62, cheek: 0.55, squint: 0.35, open: 0.84, browUp: 0.16, jaw: 0.08, lookX: -0.4, lookY: -0.1, yaw: -0.2, roll: -0.08 } },
        { name: 'in love (calm)', ex: { shut: 1, smile: 0.42, cheek: 0.26, squint: 0.15, open: 0.82, browUp: 0.24, lookX: -0.5, lookY: -0.2, yaw: -0.2, roll: -0.05 } },
        { name: 'turning to us', ex: { smile: 0.45, cheek: 0.38, squint: 0.2, open: 0.9, browUp: 0.18, lookX: 0.05, lookY: -0.04, yaw: -0.05, roll: -0.03 } },
    ] },
    him: { title: 'HIM · the dance', P: AZ_HIM, Lt: AZ_LT.gold, bg: '#b88a5a', cells: [
        { name: 'tender', ex: { shut: 1, smile: 0.42, cheek: 0.3, squint: 0.18, open: 0.86, browUp: 0.14, lookX: 0.5, lookY: 0.12, yaw: 0.2, roll: 0.05 } },
        { name: 'grin', ex: { smile: 0.55, cheek: 0.48, squint: 0.3, open: 0.84, browUp: 0.2, jaw: 0.04, lookX: 0.45, lookY: 0.1, yaw: 0.22, roll: 0.06 } },
    ] },
};
