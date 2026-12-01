const fs=require('fs'),path=require('path');
const sharp=require('C:/Users/LinJiachun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const base='黑石号视觉示意/低饱和无字分层版';
const items=[['deck',base+'/02-手势教学/01-补全背景层.png'],['hold',base+'/03-船舱寻宝/00-完整无字图.png'],['inspect',base+'/05-文物3D鉴赏/01-补全背景层.png'],['ship',base+'/01-夜航首页/02-透明主体层.png']];
(async()=>{const out=[];for(const [id,src]of items){const alpha=id==='ship';let im=sharp(src);if(alpha)im=im.trim({threshold:10});im=im.resize({width:1400,withoutEnlargement:true});const file='output/competition-board/p2-'+id+(alpha?'.png':'.jpg');await(alpha?im.png():im.jpeg({quality:93})).toFile(file);out.push({id,file,source:src});}fs.writeFileSync('output/competition-board/p2-assets.json',JSON.stringify(out,null,2));console.log(out);})();
