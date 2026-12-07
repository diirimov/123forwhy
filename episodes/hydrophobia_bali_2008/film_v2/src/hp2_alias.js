// ============================================================================
// HYDROPHOBIA V2 — event aliases: the Dead Queen dance/crowd library (mg_dance, motion, rig) reads DP-engine layer
// names; map them onto this soundtrack's gamelan layers so every dancer and listener moves to the real music.
// ============================================================================
'use strict';
(() => {
    const E = BM.events, al = (to, ...from) => { if (E[to]) return; const L = []; from.forEach(f => (E[f] || []).forEach(e => L.push(e))); L.sort((a, b) => a.t - b.t); E[to] = L; };
    al('beat', 'kick'); al('frame', 'kick'); al('shk', 'kotekan'); al('riq', 'kempli'); al('bell', 'gong', 'kempur', 'plunk');
    al('acc_drop', 'angsel'); al('acc_twist', 'angsel'); al('acc_hit', 'crash'); al('acc_answer', 'drop_answer');
    al('mel', 'melody'); al('reed', 'melody'); al('ping', 'drop_melody'); al('lute', 'rindik'); al('tabor', 'kendang_dug');
    al('doum', 'jegog'); al('tom', 'kendang_doum'); al('wood', 'klentong');
})();
