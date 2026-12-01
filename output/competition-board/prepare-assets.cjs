const fs = require('node:fs');
const path = require('node:path');
const sharp = require('C:/Users/LinJiachun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const root = process.cwd();
const out = path.join(root,'output/competition-board');
fs.mkdirSync(out,{recursive:true});
const items = [
 ['hero','C:/Users/LinJiachun/.codex/generated_images/01a19d1d-951f-7532-a1c8-def615a01da4/exec-a5688f7e-b718-4465-9595-12fa80950990.png',1672,false],
 ['night','黑石号视觉示意/低饱和无字分层版/01-夜航首页/00-完整无字图.png',1100,false],
 ['hall','end work/assets/dfc9826ac709879b1686ab74ef9c5ec762ea6c22.webp',1000,false],
 ['poetry','end work/images/poetry/extracted/heart-one-vessel.webp',600,true],
 ['poetry2','end work/images/poetry/extracted/broken-vessel.webp',500,true],
 ['birdvessel','end work/images/birds/extracted/bird-ewer-vessel.webp',600,true],
 ['bird','end work/images/birds/refined/bird-ewer.png',650,true],
 ['flower','end work/images/birds/refined/flower-bowl.png',400,true],
 ['fish','end work/images/birds/refined/fish-bowl.png',400,true],
 ['poem','end work/images/poetry/refined/heart-one.png',400,true]
];
(async()=>{
 const manifest=[];
 for(const [id,src,width,alpha] of items){
  let p=sharp(path.isAbsolute(src)?src:path.join(root,src));
  if(alpha)p=p.trim({threshold:15});
  p=p.resize({width,withoutEnlargement:true});
  const dest=path.join(out,id+(alpha?'.png':'.jpg'));
  await (alpha?p.png():p.jpeg({quality:92})).toFile(dest);
  const meta=await sharp(dest).metadata();
  manifest.push({id,file:dest,width:meta.width,height:meta.height,source:src});
 }
 fs.copyFileSync(items[0][1],path.join(out,'展馆概念原图.png'));
 fs.writeFileSync(path.join(out,'assets.json'),JSON.stringify(manifest,null,2));
 console.log(JSON.stringify(manifest.map(({id,width,height})=>({id,width,height}))));
})();
