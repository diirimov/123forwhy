// lab pages: <script>window.LAB=1; window.MORE=['pc_x']</script><script src="scripts.js"></script><script src="lab/_page.js"></script>
document.write(FILM_SCRIPTS.filter(f => !PCPARTS.includes(f) && f !== 'pc_text').concat(window.MORE || []).map(f => `<script src="src/${f}.js"><\/script>`).join(''));
