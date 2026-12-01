const fs=require('fs');const e=JSON.parse(fs.readFileSync('output/competition-board/page2-export.json'));
(async()=>{const r=await fetch(e.url);if(!r.ok)throw new Error(String(r.status));const bytes=Buffer.from(await r.arrayBuffer());fs.writeFileSync('output/competition-board/铜官纹饰_第二页_网站交付_A3.pdf',bytes);console.log('PDF saved: '+bytes.length);})();
