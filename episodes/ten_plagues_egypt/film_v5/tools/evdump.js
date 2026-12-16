// dump the beat-map events: node tools/evdump.js src/beat_map.js
const fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');
const BM=new Function(src.replace("'use strict';","")+';return BM;')();
const t=e=>typeof e==='number'?e:e.t;
console.log('freezes',JSON.stringify(BM.freezes));console.log('plague',JSON.stringify(BM.plague).slice(0,800));
for(const k of ['boom','impact','duff','sagat','tabl','gliss','clap']) console.log(k, BM.events[k].map(t).map(v=>v.toFixed(3)).join(' '));
