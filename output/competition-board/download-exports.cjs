const fs=require('fs');
const urls=JSON.parse(fs.readFileSync('output/competition-board/export-urls-v2.json'));
(async()=>{for(const e of urls){const r=await fetch(e.url);if(!r.ok)throw new Error(String(r.status));const bytes=Buffer.from(await r.arrayBuffer());fs.writeFileSync('output/competition-board/'+e.filename,bytes);console.log(e.format+' '+bytes.length);}})();
