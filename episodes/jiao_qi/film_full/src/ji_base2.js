// ============================================================================
// JIAO QI · full film: the light of the new places (same form as LIGHT / LT / GRADE in ji_base.js)
//   dawn    the rice fields in morning mist: low pale-gold sun from the right, cool blue-green air
//   clinic  the physician's room by day: daylight through a paper window from the left, a charcoal brazier glowing low on the right
//   low     his room deep in the night: the oil lamp nearly out, more moon, deeper shadow (follows `lamp`)
//   page    a manuscript under a lamp: warm, golden, dark at the edges
//   modern  the body as science draws it today: deep blue-black ground, warm gold life, teal edges (follows `inner`)
// ============================================================================
'use strict';
Object.assign(LIGHT, {
    dawn: mkL('#46566a', [820, 700, 1100, '#ffdca8', 0.98], [240, 420, 1200, '#a4c8d0', 0.70], [[-5, 3, '#ffe8bc', 0.60, 1.0], [5, 2, '#b4dce0', 0.36, 1.1]]),
    clinic: mkL('#463c3a', [260, 560, 1150, '#ffe8c4', 1.0], [900, 1250, 800, '#ff9c5c', 0.50], [[5, 3, '#fff0d0', 0.54, 1.0], [-5, 1, '#ffb070', 0.32, 1.1]]),
    low: mkL('#28243a', [760, 960, 820, '#ffae5a', 0.94], [200, 480, 960, '#6c9cb0', 0.56], [[-5, 2, '#ffc47c', 0.50, 1.0], [5, 2, '#8cc0d0', 0.40, 1.2]]),
    page: mkL('#3a2c26', [700, 760, 1000, '#ffc87e', 1.0], [260, 1300, 900, '#c88a50', 0.40], [[-5, 2, '#ffd898', 0.46, 1.0], [5, 2, '#a0785a', 0.30, 1.1]]),
    modern: mkL('#1c2840', [620, 760, 980, '#ffd6a0', 0.84], [260, 1300, 1000, '#4a9cb4', 0.52], [[5, -2, '#ffe0b0', 0.42, 1.0], [-5, 3, '#78c8dc', 0.40, 1.2]]),
});
Object.assign(LT, { dawn: { x: 0.45, rim: '#ffe4b4', rimK: 1.0, amb: '#1a2830', sh: 1.2, glint: '#fff0d4' }, clinic: { x: -0.45, rim: '#ffeccc', rimK: 0.95, amb: '#1c1614', sh: 1.25, glint: '#fff4dc' }, low: { x: 0.45, rim: '#ffbe74', rimK: 0.95, amb: '#0c0e18', sh: 1.4, glint: '#ffd89a' }, page: { x: 0.4, rim: '#ffd494', rimK: 0.9, amb: '#1a100a', sh: 1.3 }, modern: { x: 0.4, rim: '#ffdca8', rimK: 0.9, amb: '#080e1c', sh: 1.4 } });
Object.assign(GRADE, { dawn: ['rgba(110,150,160,0.22)', 'rgba(220,180,120,0.12)', 'rgba(30,40,44,0.30)'], clinic: ['rgba(120,110,90,0.16)', 'rgba(210,150,90,0.12)', 'rgba(36,14,12,0.34)'], low: ['rgba(50,92,120,0.24)', 'rgba(190,104,52,0.12)', 'rgba(20,8,24,0.38)'], page: ['rgba(120,80,40,0.18)', 'rgba(210,140,70,0.12)', 'rgba(30,10,6,0.36)'], modern: ['rgba(50,110,150,0.20)', 'rgba(210,140,90,0.10)', 'rgba(6,16,44,0.34)'] });
