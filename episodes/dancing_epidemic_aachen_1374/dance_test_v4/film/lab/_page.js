// lab pages: <script>window.MORE=['th_set','th_shots']; /* window.LAB = 1 for a page with its own renderFrame */</script><script src="scripts.js"></script><script src="lab/_page.js"></script>
document.write(LA_CORE.concat(window.MORE || []).map(f => `<script src="src/${f}.js"><\/script>`).join(''));
