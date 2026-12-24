// THE DEADLY SMILE · the wardrobe of 1978. Colours: Leo rust and brown, Nora teal (the one cool colour in a warm studio), the hospital white and green.
'use strict';
const FL = { flare: 1, boot: '#4a2c1a', booth: '#9a6438', bootd: '#1a0e08' };
Object.assign(JO, {
    leo: Object.assign({}, FL, { c: '#a8522a', hi: '#e08a4c', dk: '#451a10', pl: '#5a2414', pl2: '#f2b45c', kind: 'plaid', br: null, vest: ['#5a4028', '#8e6a42', '#24170e'], tr: '#5c4a36', trh: '#957a56', trd: '#241b13', under: '#f0dcc0', roll: 1, belt: '#2c1a10' }),
    leoGown: Object.assign({}, FL, { c: '#a9c4c6', hi: '#e2f0ee', dk: '#4c6a72', kind: 'plain', br: null, tr: '#a9c4c6', trh: '#e2f0ee', trd: '#4c6a72', under: '#d6a27a', roll: 1, belt: '#8fb0b4' }),
    nora: Object.assign({}, FL, { c: '#1f7a78', hi: '#5cc0b4', dk: '#0a3238', kind: 'knit', br: null, tr: '#c48a34', trh: '#f0c46c', trd: '#5a3610', under: '#1f7a78', roll: 0, belt: '#5a3218', boot: '#7a3a20', booth: '#b86a3c', bootd: '#2a120a' }),
    okafor: Object.assign({}, FL, { c: '#54707a', hi: '#8cacb4', dk: '#20323a', kind: 'plain', slv: { c: '#dfe6e4', hi: '#ffffff', dk: '#7e8f94', kind: 'plain' }, br: null, vest: ['#e4eae8', '#ffffff', '#8c9ca0'], tr: '#3a3c46', trh: '#666a78', trd: '#16171c', under: '#e8e0d0', roll: 0 }),
    nurse: Object.assign({}, FL, { c: '#cfe0e6', hi: '#ffffff', dk: '#6c8896', kind: 'plain', br: null, tr: '#cfe0e6', trh: '#ffffff', trd: '#6c8896', under: '#f4f8f8', roll: 1, belt: '#8fb4c4', boot: '#e8ecec', booth: '#ffffff', bootd: '#8a969c' }),
    girl: Object.assign({}, FL, { c: '#e8b440', hi: '#ffe08a', dk: '#7a4a10', kind: 'plain', br: null, tr: '#e8b440', trh: '#ffe08a', trd: '#7a4a10', under: '#fff4dc', roll: 1, belt: '#c8802c', boot: '#8a2c24', booth: '#c85a44', bootd: '#2c0c0a' }),
    boy: Object.assign({}, FL, { c: '#3c6c94', hi: '#7cb0d4', dk: '#142c44', pl: '#e8dcc0', pl2: '#c84c34', kind: 'plaid', br: null, tr: '#7a5a38', trh: '#b08a5c', trd: '#30210f', under: '#f0e8d8', roll: 1 }),
    dancerM: Object.assign({}, FL, { c: '#e9e2d2', hi: '#ffffff', dk: '#8a7c70', kind: 'plain', br: null, vest: ['#e8e0d0', '#ffffff', '#9a8c7c'], slv: { c: '#ece5d6', hi: '#ffffff', dk: '#8e8072', kind: 'plain' }, tr: '#ece5d6', trh: '#ffffff', trd: '#8a7c70', under: '#77472e', roll: 0, boot: '#d8d0c0', booth: '#ffffff', bootd: '#6a5c50', belt: '#c8963c' }),
    dancerF: Object.assign({}, FL, { c: '#b02c5c', hi: '#f47ca0', dk: '#480c28', kind: 'knit', br: null, tr: '#b02c5c', trh: '#f47ca0', trd: '#480c28', under: '#c79468', roll: 0, belt: '#e8b84c', boot: '#d8b050', booth: '#ffe8a0', bootd: '#6a4a14' }),
    father: Object.assign({}, FL, { c: '#d8c49c', hi: '#fff0cc', dk: '#6c5838', pl: '#b06a34', pl2: '#5a7a4c', kind: 'plaid', br: null, vest: ['#6a5230', '#a48450', '#2a1f10'], tr: '#6a5230', trh: '#a48450', trd: '#2a1f10', under: '#f4ead4', roll: 0 }),
    mother: Object.assign({}, FL, { c: '#5a8a4c', hi: '#a4cc84', dk: '#223c1c', kind: 'plain', br: null, tr: '#e4d4b0', trh: '#fff6dc', trd: '#8a7650', under: '#f0dcc4', roll: 1, belt: '#8a4c24' }),
});
const DSK = { girl: { k: 0.70, hsK: 1.42 }, boy: { k: 0.76, hsK: 1.34 }, nora: { k: 0.95, hsK: 1.03, bulk: 0.86 }, dancerF: { k: 0.95, hsK: 1.03, bulk: 0.86 }, mother: { k: 0.94, hsK: 1.03, bulk: 0.88 }, nurse: { k: 0.93, hsK: 1.03, bulk: 0.86 }, okafor: { k: 0.95, hsK: 1.03, bulk: 0.94 }, father: { k: 1.02 }, leo: { k: 1.0 }, dancerM: { k: 1.0 } };
// one call for every person: dsFig(ctx, cam, {id, x, z, yaw, pose, face, ...}, t)
function dsFig(ctx, cam, F, t) { return jfFig(ctx, cam, Object.assign({}, DSK[F.id] || {}, F), t); }
