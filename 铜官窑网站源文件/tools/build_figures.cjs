// 人形纹复用现有展厅结构、提取与横向浏览交互。
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const sources = fs.readdirSync(path.resolve(root, '../人形纹')).filter(n => n.endsWith('.jpg')).sort();
const names = ['褐斑贴花舞蹈人物壶', '模印贴舞乐纹执壶 · 侧面一', '模印贴舞乐纹执壶 · 正面', '模印贴舞乐纹执壶 · 侧面二', '青釉褐彩贴花人物纹壶', '舞蹈人物纹壶 · 另一照片', '贴花舞乐人物纹残壶'];
const credits = ['JOHNNYC.ART', '十牛', '十牛', '十牛', '行走的海风', '蓝莲花行记', '蓝莲花行记'];
for (const dir of ['clean', 'patterns']) fs.mkdirSync(path.join(root, 'images/figures', dir), {recursive:true});
const catalog = sources.map((source, i) => {
  const id = `figure-${String(i+1).padStart(2,'0')}`;
  fs.copyFileSync(path.resolve(root, '../人形纹', source), path.join(root,'images/figures',id+'.jpg'));
  return {id, name:names[i], code:`FG-00${i+1}`, source:id+'.jpg', vessel:`images/figures/clean/${id}.png`, detail:`images/figures/${id}.jpg`, credit:'小红书 · '+credits[i], colors:[]};
});
let page = fs.readFileSync(path.join(root,'vessels.html'),'utf8')
  .replaceAll('vessel-gallery','figure-gallery').replaceAll('vs-','fg-').replaceAll('VS-','FG-')
  .replaceAll('images/vessels/','images/figures/').replaceAll('tongguan-vessels-collection','tongguan-figures-collection')
  .replaceAll('器形纹','人形纹').replaceAll('VESSEL MOTIFS','FIGURE MOTIFS')
  .replace('>05<span>', '>03<span>').replace('>形</span>', '>人</span>')
  .replace('05 人形纹展厅', '03 人形纹展厅')
  .replace('沿盘、碗轮廓观察器形，<br>再看彩绘如何在器面展开。','舞者与乐人凝于器上，<br>在衣褶与釉光中，遇见千年身影。')
  .replace('Explore the forms of bowls and dishes,<br>and the painted motifs they carry.','Dancers and musicians in ceramic relief,<br>gestures preserved through time.')
  .replace('器有其形<br>纹随器展<small>FORM AND ORNAMENT</small>','人物入瓷<br>舞乐留形<small>FIGURES THROUGH TIME</small>')
  .replace('首屏五件 · 横向滑动探索九件器物，点击提取纹样','桌面首屏五项 · 横向滑动浏览全部七张器物影像，点击提取人物纹样')
  .replace('共 9 件','共 7 项')
  .replace('背景与托架清理展示图','AI 辅助去背景展示图')
  .replace('器物展示图清理了背景与托架，局部遮挡处经补全。','器物与人物纹样经 AI 辅助去背景，细节请以原照为准。')
  .replace('从所选照片的纹饰区域取色。釉面裂纹与光影可能残留于提取结果，可对照原图。','保留原照供观察人物衣褶、釉面与残损，放大不会补绘原照细节。')
  .replace('<h5>器物色谱</h5>','')
  .replace('拖动、触控滑动或使用前后按钮浏览；键盘方向键可切换器物。名称按照片特征标注，展示编号为本站索引。','七张照片包含同一器物的不同角度，并不代表七件独立文物。拖动、触控滑动或使用前后按钮浏览；方向键切换，Enter 提取。名称依据素材标注。')
  .replace('</head>','<link rel="stylesheet" href="figures.css?v=20261201">\n</head>');
const start=page.indexOf('            <button class="artifact"');
const end=page.indexOf('            </div>',start);
const cards=catalog.map((o,i)=>`            <button class="artifact" type="button" data-artifact="${o.id}" aria-label="探索并提取${o.name}的纹饰" aria-pressed="false">
 <span class="artifact__number">0${i+1} / ${o.code}</span><span class="artifact__stage">
 <img class="artifact__body" loading="lazy" src="${o.vessel}" alt="${o.name}，AI 辅助去背景展示图">
 <img class="artifact__lit" loading="lazy" src="${o.vessel}" alt="">
 <span class="artifact__hint">发现器上人物<span>点击提取 ↗</span></span></span>
 <span class="artifact__plinth"><span>${o.name}</span><small>FIGURE MOTIF</small></span></button>`).join('\n');
page=page.slice(0,start)+cards+'\n'+page.slice(end);
page=page.replace(/<script type="application\/json" class="gallery-data">[\s\S]*?<\/script>/,`<script type="application/json" class="gallery-data">${JSON.stringify(catalog)}</script>`);
page=page.replaceAll('images/figures/clean/vessel-01.png',catalog[0].vessel).replaceAll('images/figures/vessel-01.jpg','images/figures/figure-01.jpg').replaceAll('images/figures/extracted/vessel-01-detail.webp','images/figures/figure-01.jpg').replaceAll('放射线纹盘',names[0]);
page=page.replace('<a href="#figure-gallery" aria-current="location">','<a href="vessels.html">05 器形纹展厅</a>\n            <a href="#figure-gallery" aria-current="location">');
fs.writeFileSync(path.join(root,'figures.html'),page);
fs.writeFileSync(path.join(root,'figures.css'),fs.readFileSync(path.join(root,'vessels.css'),'utf8').replaceAll('#vessel-gallery','#figure-gallery')+'\n#figure-gallery .hall-source-note { font-size:14px; }\n');
let index=fs.readFileSync(path.join(root,'index.html'),'utf8');
if(!index.includes('id="figure-gallery"')) {
 const block=page.slice(page.indexOf('    <section class="poetry-hall"'),page.lastIndexOf('    </section>')+14).replaceAll('href="index.html#','href="#');
 index=index.replace('    <section class="poetry-hall" id="vessel-gallery"',block+'\n    <section class="poetry-hall" id="vessel-gallery"');
 index=index.replace('</head>','<link rel="stylesheet" href="figures.css?v=20261201">\n</head>');
 index=index.replaceAll('href="#figure"','href="#figure-gallery"');
 index=index.replace(/(<li class="patterns__item patterns__item--figure"[^>]*>)<button[^>]*>([\s\S]*?)<\/button>/,'$1<a class="pattern-card" href="#figure-gallery">$2</a>');
 fs.writeFileSync(path.join(root,'index.html'),index);
}
for (const name of ['index.html','birds.html','poetry.html','vessels.html']) {
 const file=path.join(root,name); let html=fs.readFileSync(file,'utf8');
 html=html.replace(/(<nav class="gallery-switch"[^>]*>)([\s\S]*?)(<\/nav>)/g,(all,a,b,c)=> b.includes('03 人形纹展厅')?all:a+b+'<a href="'+(name==='index.html'?'#figure-gallery':'figures.html')+'">03 人形纹展厅</a>'+c);
 fs.writeFileSync(file,html);
}
fs.writeFileSync(path.join(root,'images/figures/catalog.json'),JSON.stringify(catalog,null,2));
console.log('Created figures.html and integrated seven figure photographs into index.html.');
