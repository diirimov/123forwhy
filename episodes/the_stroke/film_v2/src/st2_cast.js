// ============================================================================
// THE STROKE V2 · cast changes. The female lead is now David's WIFE (late 40s), developed from V1's design (the dark
// curls, the warm brown eyes, the freckles and the mustard knit stay; she is older: softer jaw, fine lines, a few grey
// strands, a thin gold chain). David is unchanged (DAVID in st_cast.js) apart from the V2 body (st2_body.js).
// ============================================================================
'use strict';
const WIFE = Object.assign({}, MAYA, { name: 'Maya', age: 0.36, w: 0.93, jawW: 0.9, chin: 1.0, eyeS: 1.08, lipT: 1.04, neck: 0.9,
    freckles: 0.3, grey: 0.18, necklace: true, earring: true, seed: 211, knit: '#c08a2c', collar: '#c08a2c', sleeve: '#c08a2c', bodyW: 1.0 });
const DAVID2 = Object.assign({}, DAVID, { knit: '#4a6276', bodyW: 1.0 });
// expressions added for V2 (the wife's arc: joy -> confusion -> fear -> urgency -> exhaustion -> relief)
const ST2_EX = {
    laughBig: { smile: 1, cheek: 1, jaw: 0.42, squint: 0.6, browUp: 0.3 },
    // the asymmetric smile: he is still smiling, but his right side (screen left) no longer follows
    halfSmile: { smile: 0.75, cheek: 0.55, jaw: 0.14, squint: 0.3, droop: 0.95, dSide: -1, browUp: 0.1 },
    confused: { browIn: 0.55, browUp: 0.5, smile: 0.12, press: 0.1, jaw: 0.04 },
    fearW: { browIn: 1, browUp: 0.9, wide: 0.6, open: 1.15, jaw: 0.1, press: 0.15, flare: 0.25 },
    urgent: { browIn: 0.95, browUp: 0.55, wide: 0.35, jaw: 0.16, press: 0.0, flare: 0.35 },
    tired: { browIn: 0.35, browUp: 0.35, open: 0.8, squint: 0.1, press: 0.25, lookY: 0.12, pallor: 0.25 },
    // he tries to speak: the droop plus effort in the brows, the jaw working
    struggle: { droop: 1, dSide: -1, browIn: 0.75, browUp: 0.65, wide: 0.2, jaw: 0.1, press: 0.1, flare: 0.25 },
    moved: { smile: 0.55, cheek: 0.55, browUp: 0.55, browIn: 0.4, tear: 0.7, squint: 0.25, jaw: 0.06 },
    proud: { smile: 0.5, cheek: 0.45, browUp: 0.2, droop: 0.28, dSide: -1, squint: 0.15 },
};
