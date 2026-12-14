#!/bin/bash
# tools/sheet.sh PAGE#hash OUT.png : render one lab page (window.ready + renderFrame) to a PNG
node -e "
const { chromium } = require('playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text())});await p.goto('file://'+require('path').resolve('${1%%#*}')+'#${1#*#}');await p.evaluate(async()=>{await window.ready;window.renderFrame(${3:-1})});await (await p.\$('canvas')).screenshot({path:'$2'});await b.close();})();"
