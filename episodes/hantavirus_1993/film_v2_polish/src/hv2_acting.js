// ============================================================================
// HANTAVIRUS V2 · acting: keyframed full-body performances on the hbFig rig, timed to the soundtrack.
// ============================================================================
'use strict';
const HB_AIR = { jaw: 0.6, fearMouth: 1, fearBrow: 1, browIn: 1, browUp: 0.5, open: 1.15, wide: 0.5, neck: 1, flare: 1, nostril: 1, sweat: 0.9, cyan: 0.3, tear: 0.3, strain: 0.3 };
const HB_GASP = Object.assign({}, HB_AIR, { jaw: 0.85, squint: 0.8, open: 1, wide: 0, pitch: -0.2 });
const HB_SPENT = Object.assign({}, HB_AIR, { jaw: 0.45, open: 0.8, wide: 0, browUp: 0.2, lookY: 0.4, tear: 0.6, stream: 0.4 });
// The collapse on the lakebed (hook, 2.95 - 5.29 s). Kicks 2.647 3.088 3.529 3.971 4.412 4.853 5.294; claps 3.971 4.853.
//  2.95 the stride breaks; 3.03 the near knee buckles; 3.088 (kick) both knees hit the clay; 3.09-3.4 the torso pitches
//  forward on its momentum, the far hand shoots out; 3.45 the palm slams the ground (braced, the elbow locks);
//  3.97 (clap) the back heaves; 4.41 (kick) he plants a foot and tries to rise, face up, mouth wide for air;
//  4.85 (clap) the breath fails and he folds back down onto the knee, lower than before; 5.2 head hangs.
function hvCollapseKeys(base = 0) {
    const G = 300, GY = -36;   // the braced hand lands this far ahead of the hips (ground coordinates)
    return [
        [base + 2.90, { sp: 0.22, ch: 0.06, nk: 0.05, turn: 0.42, lN: { th: 0.34, kn: 0.32, fa: -0.05 }, lF: { th: -0.42, kn: 0.85, fa: 0.5 }, aN: { toC: [34, -60], curl: 0.75, wr: -0.5 }, aF: { sh: -0.5, el: 0.7, curl: 0.4 }, ex: HB_AIR }],
        [base + 3.02, { sp: 0.3, ch: 0.1, nk: 0.1, turn: 0.42, lN: { th: 0.42, kn: 1.15, fa: 0.1 }, lF: { th: -0.1, kn: 1.05, fa: 0.9 }, aN: { toC: [34, -60], curl: 0.8, wr: -0.5 }, aF: { sh: -0.1, el: 0.6, curl: 0.3 }, ex: HB_AIR }, 'in'],
        [base + 3.088, { sp: 0.42, ch: 0.16, nk: 0.32, turn: 0.42, lN: { th: 0.18, kn: 1.72, fa: 1.45 }, lF: { th: 0.02, kn: 1.66, fa: 1.5 }, aN: { toC: [34, -60], curl: 0.85, wr: -0.5 }, aF: { sh: 0.3, el: 0.5, curl: 0.25 }, ex: HB_GASP }, 'in'],
        [base + 3.25, { sp: 0.78, ch: 0.2, nk: 0.18, turn: 0.42, lN: { th: 0.34, kn: 1.85, fa: 1.5 }, lF: { th: 0.22, kn: 1.8, fa: 1.55 }, aN: { toC: [34, -60], curl: 0.85, wr: -0.5 }, aF: { sh: 0.62, el: 0.45, curl: 0.2, spread: 0.25 }, ex: HB_GASP }, 'out'],
        [base + 3.45, { sp: 1.12, ch: 0.12, nk: 0.3, turn: 0.42, lN: { th: 0.42, kn: 1.9, fa: 1.5 }, lF: { th: 0.3, kn: 1.86, fa: 1.55 }, aN: { toC: [34, -60], curl: 0.88, wr: -0.5 }, aF: { to: [G, GY], bend: -1, curl: 0.1, spread: 0.35, back: true }, ex: HB_AIR }, 'in'],
        [base + 3.75, { sp: 1.1, ch: 0.24, nk: 0.42, turn: 0.42, lN: { th: 0.4, kn: 1.9, fa: 1.5 }, lF: { th: 0.28, kn: 1.86, fa: 1.55 }, aN: { toC: [34, -60], curl: 0.88, wr: -0.5 }, aF: { to: [G, GY], bend: -1, curl: 0.25, spread: 0.3 }, ex: HB_SPENT }],
        [base + 3.971, { sp: 1.0, ch: 0.45, nk: 0.5, turn: 0.42, ex: Object.assign({}, HB_GASP, { shoulders: 1 }), lN: { th: 0.38, kn: 1.9, fa: 1.5 }, lF: { th: 0.26, kn: 1.86, fa: 1.55 }, aN: { toC: [34, -60], curl: 0.9, wr: -0.5 }, aF: { to: [G, GY], bend: -1, curl: 0.3, spread: 0.3 } }, 'hit'],
        [base + 4.25, { sp: 1.08, ch: 0.28, nk: 0.45, turn: 0.42, ex: HB_SPENT, lN: { th: 0.4, kn: 1.9, fa: 1.5 }, lF: { th: 0.28, kn: 1.86, fa: 1.55 }, aN: { toC: [34, -60], curl: 0.88, wr: -0.5 }, aF: { to: [G, GY], bend: -1, curl: 0.3, spread: 0.3 } }],
        [base + 4.412, { sp: 0.42, ch: 0.05, nk: -0.38, turn: 0.42, ex: Object.assign({}, HB_AIR, { jaw: 0.9, pitch: -0.3, lookY: -0.4 }), lN: { th: 1.05, kn: 1.95, fa: 0 }, lF: { th: 0.05, kn: 1.75, fa: 1.5 }, aN: { toC: [30, -70], curl: 0.88 }, aF: { to: [G - 40, GY], bend: -1, curl: 0.2, spread: 0.3 } }, 'out'],
        [base + 4.7, { sp: 0.36, ch: 0.02, nk: -0.42, turn: 0.42, ex: Object.assign({}, HB_AIR, { jaw: 0.95, pitch: -0.32, lookY: -0.45, tear: 0.6 }), lN: { th: 1.1, kn: 2.0, fa: 0 }, lF: { th: 0.0, kn: 1.72, fa: 1.5 }, aN: { toC: [30, -70], curl: 0.9 }, aF: { to: [G - 40, GY], bend: -1, curl: 0.2, spread: 0.3 } }],
        [base + 4.853, { sp: 1.18, ch: 0.38, nk: 0.6, turn: 0.42, ex: Object.assign({}, HB_GASP, { shoulders: 1, tear: 0.7 }), lN: { th: 0.45, kn: 1.95, fa: 1.5 }, lF: { th: 0.34, kn: 1.9, fa: 1.55 }, aN: { toC: [34, -60], curl: 0.92, wr: -0.5 }, aF: { to: [G - 60, GY], bend: -1, curl: 0.4, spread: 0.2 } }, 'in'],
        [base + 5.3, { sp: 1.2, ch: 0.3, nk: 0.65, turn: 0.42, ex: HB_SPENT, lN: { th: 0.47, kn: 1.95, fa: 1.5 }, lF: { th: 0.36, kn: 1.9, fa: 1.55 }, aN: { toC: [34, -60], curl: 0.9, wr: -0.5 }, aF: { to: [G - 60, GY], bend: -1, curl: 0.4, spread: 0.2 } }],
    ];
}
function hvCollapse(t) { const p = hbKeys(t, hvCollapseKeys()); if (t > 3.088) { const b = hbSettle(t, 3.088, 22, 9); p.lift = (p.lift || 0) - 0; p.nk += 0.12 * (1 - b); } return p; }
