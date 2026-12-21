// ============================================================================
// THE MAD HATTERS · V3 cast additions: the grown daughter (the same honey-auburn hair, brown eyes, freckles and the
// green of her childhood dress), and the hatter's later stages used from 25 s on.
// ============================================================================
'use strict';
const MH_DA = Object.assign(mhGirl(), { name: 'daughterAdult', child: false, girl: false, hair: 'bunFringe', ribbon: '#c8202c', w: 0.98, jawW: 0.86, chin: 0.86, eyeS: 1.24, eyeTilt: -0.1,
    noseW: 0.82, noseLong: 0.22, lipT: 0.98, age: 0.12, neck: 0.95, freckles: 0.55, smoothFace: 0.75, outfit: 'dress', collar: '#4e6a4a', redHat: 0, seed: 233, victorian: true, colors: { dress: '#4e6a4a', apron: '#e6dcc6', trim: '#f2ead8' } });
const MH_H2 = mhHatter(2);
// stage 4, years later: the hair and moustache gone grey, deeper lines, thinner face
const MH_H4 = mhHatter(4, { hairCol: '#9a9088', grey: 1, age: 0.85, stubble: 0.45 });
