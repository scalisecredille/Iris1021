const fs=require('fs');
const urls=JSON.parse(fs.readFileSync('output/competition-board/p2-upload-urls.json'));
const assets=JSON.parse(fs.readFileSync('output/competition-board/p2-assets.json'));
(async()=>{const results=await Promise.all(assets.map(async(a,i)=>{const r=await fetch(urls.uploads[i].submitUrl,{method:'POST',headers:{'Content-Type':a.file.endsWith('.png')?'image/png':'image/jpeg'},body:fs.readFileSync(a.file)});return{id:a.id,status:r.status,data:await r.json()};}));fs.writeFileSync('output/competition-board/p2-upload-results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));})();
