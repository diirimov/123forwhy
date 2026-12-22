// gs_main.js sorts the shots and lays the captions as soon as the fonts are in. On a loaded machine that can happen before the V2 scripts have run,
// and then the new shots sit unsorted at the end of the table and the wrong picture is drawn. Loaded last: do both again once everything is here.
window.ready = window.ready.then(() => { SHOTS.sort((a, b) => a.a - b.a); CAPS.length = 0; gsCaptions(); });
