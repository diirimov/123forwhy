// ============================================================================
// THE TEN PLAGUES OF EGYPT · V4 cast for the quality test. New Egyptian people (none of the channel's earlier faces):
//   Hemet   a young mother of a house in the town (frogs): round face, malachite lids, a long bob wig with a gold
//           fillet, red sash; silhouette marker: the wig's long side locks and the red sash
//   Nakht   an old herdsman (livestock): shaved greying head, white stubble, deep umber skin, a worn kilt; posture:
//           a bent back, big work-worn hands; marker: the herding staff and the bald head
//   Tiy     his granddaughter (livestock): a child's short bob, a pale shift, holds a black goat
//   Ipy, Nebet, Baki  the storm family (hail): a broad cropped-haired father with a striped cloak, a mother, a boy
//           with the sidelock of youth
//   Pharaoh the house Pharaoh (striped nemes, uraeus, royal beard), here in a royal kilt with apron, collar,
//           armlets; Takhat the queen (long wig, gold fillet, broad collar); the firstborn prince (sidelock, collar)
// Personas follow tt_face.js (w, jawW, chin, eyeS, noseW, lipT, age, neck, iris, seed) with the eg_cast.js hair
// (nemes, bob, crop, lock, shaved) and the V4 attire fields (attire, linen, sash, border, belt, apron, collar...).
// ============================================================================
'use strict';
const C4 = {
    hemet: { name: 'Hemet', eg: true, skin: EG_SKIN.sand, hair: 'bob', hairCol: '#120c0a', female: true, w: 0.93, jawW: 0.86, chin: 0.98, eyeS: 1.1, noseW: 0.92, lipT: 1.1,
        age: 0.18, neck: 0.88, iris: '#4a2a12', seed: 401, kohl: 1, lid: '#2f7a5a', fillet: EG_GOLD, earring: EG_GOLD, bobLen: 1.35,
        attire: 'sheath', linen: '#efe6d2', sash: '#a8322a', border: '#1f6a8a', collar: true, collarRows: 3, collarCols: [EG_TURQ, EG_GOLD, EG_CARN], bracelet: EG_TURQ },
    nakht: { name: 'Nakht', eg: true, skin: EG_SKIN.umber, hair: 'shaved', hairCol: '#2a2420', female: false, w: 1.02, jawW: 1.04, chin: 1.04, eyeS: 0.9, noseW: 1.16, lipT: 0.84,
        age: 0.72, neck: 1.02, iris: '#2e1c10', seed: 411, kohl: 0.35, stubble: 0.55, grey: 0.75, browW: 1.3, attire: 'kilt', linen: '#d9cbab', belt: '#8a6a44', kiltLen: 0.86, build: 0.98 },
    tiy: { name: 'Tiy', eg: true, skin: EG_SKIN.honey, hair: 'bob', hairCol: '#140e0c', female: true, child: true, w: 0.98, jawW: 0.82, chin: 0.84, eyeS: 1.18, noseW: 0.84, lipT: 0.95,
        age: 0, neck: 0.8, iris: '#3a2412', seed: 421, kohl: 0.5, lid: null, bobLen: 0.75, attire: 'sheath', linen: '#ece0c6', sash: '#c8902a' },
    ipy: { name: 'Ipy', eg: true, skin: EG_SKIN.bronze, hair: 'crop', hairCol: '#120c0a', female: false, w: 1.0, jawW: 1.1, chin: 1.08, eyeS: 0.98, noseW: 1.08, lipT: 0.95,
        age: 0.3, neck: 1.12, iris: '#3e2410', browW: 1.3, seed: 431, kohl: 0.6, stubble: 0.3, attire: 'kilt', linen: '#e6dabc', belt: '#5a3a22', build: 1.06 },
    nebet: { name: 'Nebet', eg: true, skin: EG_SKIN.honey, hair: 'bob', hairCol: '#0e0a0a', female: true, w: 0.95, jawW: 0.88, chin: 1.0, eyeS: 1.06, noseW: 0.96, lipT: 1.05,
        age: 0.24, neck: 0.9, iris: '#3a2210', seed: 441, kohl: 1, lid: '#1f4a8a', bobLen: 1.1, attire: 'sheath', linen: '#e8dcc0', border: '#a8322a', collar: true, collarRows: 2, collarCols: [EG_CARN, EG_GOLD] },
    baki: { name: 'Baki', eg: true, skin: EG_SKIN.bronze, hair: 'lock', hairCol: '#120c0a', female: false, child: true, w: 0.98, jawW: 0.82, chin: 0.84, eyeS: 1.18, noseW: 0.84, lipT: 0.95,
        age: 0, neck: 0.78, iris: '#3a2412', seed: 451, kohl: 0.5, attire: 'kilt', linen: '#efe6d2', kiltLen: 0.7 },
    pharaoh: Object.assign({}, EG_PERS.pharaoh, { attire: 'kilt', linen: '#f2ecdc', belt: EG_GOLD, apron: '#e9d9a8', collar: true, collarRows: 6, armlet: true, bracelet: EG_GOLD, kiltLen: 0.9, build: 1.02 }),
    takhat: { name: 'Takhat', eg: true, skin: EG_SKIN.honey, hair: 'bob', hairCol: '#0c0808', female: true, w: 0.91, jawW: 0.84, chin: 1.0, eyeS: 1.04, noseW: 0.92, lipT: 1.12,
        age: 0.26, neck: 0.9, iris: '#3a2010', seed: 461, kohl: 1, lid: '#1f3f94', fillet: EG_GOLD, earring: EG_GOLD, bobLen: 1.6,
        attire: 'sheath', linen: '#f4eee0', border: EG_GOLD, collar: true, collarRows: 5, bracelet: EG_GOLD },
    prince: { name: 'the firstborn', eg: true, skin: EG_SKIN.royal, hair: 'lock', hairCol: '#120c0a', female: false, child: true, w: 0.98, jawW: 0.84, chin: 0.86, eyeS: 1.14, noseW: 0.86, lipT: 0.95,
        age: 0, neck: 0.8, iris: '#3a2210', seed: 471, kohl: 0.7, attire: 'kilt', linen: '#f4eee0', collar: true, collarRows: 3 },
};
// a palace servant for the tenth plague (bowed in the background of the royal bedchamber)
C4.servant = { name: 'a servant', eg: true, skin: EG_SKIN.umber, hair: 'shaved', hairCol: '#2a2420', female: false, w: 1.0, jawW: 1.0, chin: 1.0, eyeS: 0.95, noseW: 1.1, lipT: 0.9,
    age: 0.4, neck: 1.0, iris: '#2a1a10', seed: 491, kohl: 0.6, attire: 'kilt', linen: '#ece4d0' };
C4.maid = { name: 'a maid', eg: true, skin: EG_SKIN.sand, hair: 'bob', hairCol: '#120c0a', female: true, w: 0.94, jawW: 0.9, chin: 0.96, eyeS: 1.02, noseW: 1.0, lipT: 1.0,
    age: 0.35, neck: 0.9, iris: '#3a2412', seed: 497, kohl: 0.8, lid: '#2f6a5a', bobLen: 1.0, attire: 'sheath', linen: '#e6dcc4' };
