// lab pages: window.MORE = ['wd_fd', ...] (window.LAB = 1 for a page with its own renderFrame) before loading this
document.write('<script src="scripts.js"><\/script>'); document.write('<script>document.write(ENGINE.concat(window.MORE||[]).map(f=>`<script src="src/${f}.js"><\\/script>`).join(""))<\/script>');
