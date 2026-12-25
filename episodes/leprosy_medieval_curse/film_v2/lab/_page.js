// lab pages: set window.MORE = ['br_set', ...] (and window.LAB = 1 for a page with its own renderFrame) before loading this; loads the engine, the beats, the base and the cast
document.write('<script src="scripts.js"><\/script>'); document.write('<script>document.write(ENGINE.concat(window.MORE||[]).map(f=>`<script src="src/${f}.js"><\\/script>`).join(""))<\/script>');
