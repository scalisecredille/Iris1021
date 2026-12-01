const page=figma.currentPage,ids=[],mut=[];
const C={bg:'#081A2C',panel:'#0D263D',blue:'#14364F',gold:'#D6B47B',cream:'#F4E9D4',muted:'#AEBCC6',line:'#476072',green:'#79B8A4',ink:'#463723'};
const H={night:'24af08256e623951d2e7303408efa476b723d638',hall:'b201e19fee8ff6b63a23966357fb438b7d5e5286',poetry:'1beba2fca63a4928a3917fa8aa66456605f1d0f6',poetry2:'3deba0497c68bb76b4d62a8c561dc13861e9d794',birdvessel:'4ee9e251b829c7a818bda9d077b3542597d926d0',bird:'acaf54155c39cf480ee3ffb21f92c0c90abe8fc5',flower:'e0a069e992587ff84f534ba1cc64e29cdbf82178',fish:'1f56298245d41bb929ee722cfac22f7eea1b354d',poem:'68acf362ae711c364bdd591321a6626e24a03499',deck:'e0b9444dac02f7f5144cd88e0b36decad4f1f8a4',hold:'333de68c0abb4611187747f5ff655a28dca65192',inspect:'ca47de73d3d896fab7782a8944e96196c04314f6',ship:'e2e344f130dddc0a0e00e16c1c814b237590618e'};
const F={brush:{family:'Ma Shan Zheng',style:'Regular'},serif:{family:'Noto Serif SC',style:'Regular'},sans:{family:'Noto Sans SC',style:'Regular'},medium:{family:'Noto Sans SC',style:'Medium'}};
await Promise.all(Object.values(F).map(f=>figma.loadFontAsync(f)));
function color(h){return {r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255};}
function fill(c,o=1){return {type:'SOLID',color:color(c),opacity:o};}
function track(n,p,name){ids.push(n.id);p.appendChild(n);n.name=name;return n;}
function frame(p,name,x,y,w,h,c){const n=track(figma.createFrame(),p,name);n.resize(w,h);n.fills=c?[fill(c)]:[];n.x=x;n.y=y;n.clipsContent=false;return n;}
function rect(p,name,x,y,w,h,c,stroke,rad=0){const n=track(figma.createRectangle(),p,name);n.resize(w,h);n.fills=c?[fill(c)]:[];if(stroke){n.strokes=[fill(stroke)];n.strokeWeight=.7;}n.cornerRadius=rad;n.x=x;n.y=y;return n;}
function tx(p,s,x,y,w,sz=9,c=C.cream,f='sans'){const n=figma.createText();n.fontName=F[f];n.characters=s;n.fontSize=sz;n.lineHeight={unit:'PERCENT',value:145};n.fills=[fill(c)];n.resize(w,12);n.textAutoResize='HEIGHT';track(n,p,s.replace(/\n/g,' / ').slice(0,70));n.x=x;n.y=y;return n;}
function ln(p,x,y,x2,y2,c=C.line,sw=.5,dash){const n=track(figma.createVector(),p,'连线');n.vectorPaths=[{windingRule:'NONE',data:`M ${x} ${y} L ${x2} ${y2}`}];n.fills=[];n.strokes=[fill(c)];n.strokeWeight=sw;if(dash)n.dashPattern=dash;return n;}
function ell(p,name,x,y,w,h,c,stroke,sw=.7){const n=track(figma.createEllipse(),p,name);n.resize(w,h);n.fills=c?[fill(c)]:[];if(stroke){n.strokes=[fill(stroke)];n.strokeWeight=sw;}n.x=x;n.y=y;return n;}
function img(p,id,x,y,w,h,mode='FIT'){const n=rect(p,'素材 / '+id,x,y,w,h);n.fills=[{type:'IMAGE',imageHash:H[id],scaleMode:mode}];return n;}
function svg(p,name,x,y,w,h,body){const n=figma.createNodeFromSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`);track(n,p,name);ids.push(...n.findAll(()=>true).map(n=>n.id));n.x=x;n.y=y;return n;}
function vstack(p,name,x,y,w,gap=5){const n=track(figma.createAutoLayout('VERTICAL'),p,name);n.fills=[];n.itemSpacing=gap;n.resize(w,1);n.counterAxisSizingMode='FIXED';n.primaryAxisSizingMode='AUTO';n.x=x;n.y=y;return n;}
function button(p,s,x,y,w,sz=17,solid=false){rect(p,'按钮 / '+s,x,y,w,38,solid?C.gold:C.bg,C.gold,3);tx(p,s,x+12,y+6,w-24,sz,solid?C.bg:C.gold,'medium');}
function head(p,num,cn,en,x,y,w){tx(p,num,x,y+3,22,8,C.gold);tx(p,cn,x+23,y,w-23,18,C.gold,'brush');tx(p,en,x+23,y+27,w-23,7,C.muted);ln(p,x,y+43,x+w,y+43,C.line);}
function hand(p,x,y,size=48,type='open',c=C.cream){let d=type==='pinch'?'M13 44L11 32Q8 23 11 21Q14 19 18 29L21 32L25 25L18 18Q15 14 18 11Q21 9 25 14L30 19L34 17Q39 17 42 22L44 35Q44 42 39 47L17 47Z':type==='fist'?'M12 42L10 26Q9 20 15 20L17 21L17 16Q19 12 23 16Q25 10 29 15Q33 12 36 17Q41 15 43 20L44 33Q44 41 38 46L17 46Z':'M15 46L7 29Q5 25 8 23Q11 21 15 28L18 31L16 11Q16 7 20 7Q23 7 23 11L25 26L25 6Q25 2 29 3Q32 3 32 7L32 26L35 10Q36 6 39 8Q42 9 41 13L39 28L43 18Q45 15 48 18Q49 19 47 24L43 40Q42 45 36 49L19 49Z';
const n=svg(p,'手势 / '+type,x,y,54,54,`<path d="${d}" fill="${c}" fill-opacity=".12" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>`);n.rescale(size/54);return n;}
function cursor(p,x,y,size=32){const n=svg(p,'交互指针',x,y,40,50,`<path d="M7 2L9 37L18 29L25 44L32 40L24 25L36 24Z" fill="${C.cream}" stroke="${C.bg}" stroke-width="2"/>`);n.rescale(size/40);return n;}
function hotspot(p,x,y,n){ell(p,'热点外环',x-25,y-25,50,50,null,C.gold,1.5);ell(p,'热点内环',x-17,y-17,34,34,C.bg,C.gold,1);tx(p,n,x-9,y-13,24,18,C.gold);}
function navbar(p,label='铜官窑'){rect(p,'导航背景',0,0,720,52,C.bg).opacity=.92;tx(p,label,25,12,245,21,C.gold,'serif');tx(p,'探索  /  纹样  /  收藏',456,18,245,14,C.cream);}
function screen(parent,name,x,y,w,mode){const s=frame(parent,name,x,y,720,430,C.bg);s.clipsContent=true;
if(['explore','tutorial','discovery','rotate','night','complete','home'].includes(mode)){const key={explore:'hold',tutorial:'deck',discovery:'inspect',rotate:'inspect',night:'night',complete:'night',home:'hall'}[mode];img(s,key,0,0,720,430,'FILL');rect(s,'深蓝氛围遮罩',0,0,720,430,C.bg).opacity=mode==='tutorial'?.56:mode==='home'?.32:.20;}
navbar(s,mode==='explore'||mode==='night'?'黑石号 · 一船星火':'铜 官 窑');
if(mode==='explore'){
tx(s,'船舱寻宝',27,73,340,44,C.cream,'brush');tx(s,'移动手掌，寻找发光的线索',30,135,380,18,C.cream);button(s,'已发现 01 / 03',502,72,190,16);
hotspot(s,280,254,'01');hotspot(s,480,224,'02');hotspot(s,580,318,'03');hand(s,332,236,75,'fist');ln(s,348,237,300,254,C.gold,1.5,[5,4]);
rect(s,'操作栏',25,367,670,43,C.bg,C.line,4).opacity=.91;tx(s,'张掌移动    /    握拳解锁    /    双掌缩放',43,378,570,17,C.gold);tx(s,'−   ＋',628,375,70,20,C.cream);
}else if(mode==='extract'){
rect(s,'纹样工作区',0,52,720,378,'#E9DFC9');tx(s,'纹样提取',26,69,340,38,C.ink,'brush');tx(s,'从器物到纹饰，让传统被重新使用。',27,128,620,17,C.ink);
img(s,'birdvessel',60,171,170,212);ln(s,303,170,303,365,'#B9A985',1,[4,5]);tx(s,'→',266,249,45,30,C.ink);img(s,'bird',370,168,236,169);
tx(s,'01 / 原始器物',71,386,215,15,C.ink);tx(s,'修饰版  /  原提取',379,341,280,16,C.ink);button(s,'＋ 收藏',362,377,142,16,true);button(s,'下载 PNG ↓',518,377,171,16);cursor(s,480,359,39);
}else if(mode==='tutorial'){
rect(s,'手势准备面板',86,82,548,312,C.bg,C.gold,8).opacity=.95;tx(s,'选择你的探索方式',118,100,495,33,C.gold,'brush');tx(s,'开启手势，或使用鼠标继续探索',118,151,495,16,C.muted);
['open','fist','pinch'].forEach((m,i)=>{hand(s,146+i*153,201,61,m);tx(s,['张掌 · 移动','握拳 · 解锁','捏合 · 旋转'][i],121+i*153,273,150,17,C.cream);});button(s,'开启手势探索',120,331,222,18,true);button(s,'使用鼠标',362,331,222,18);
}else if(mode==='discovery'){
img(s,'poetry2',135,88,182,288);rect(s,'发现信息面板',390,89,292,294,C.bg,C.gold,4).opacity=.96;tx(s,'发现一件器物',416,112,241,32,C.gold,'brush');tx(s,'残口诗文壶',417,179,241,23,C.cream,'serif');tx(s,'器物示意\n循着题字，读懂千年日常。',417,225,240,17,C.muted);button(s,'进入鉴赏 →',416,320,236,18,true);hotspot(s,197,252,'✓');
}else if(mode==='rotate'){
img(s,'poetry',139,87,185,282);ell(s,'旋转指引',91,326,280,36,null,C.gold,2);tx(s,'↶  120°  ↷',153,363,231,21,C.gold);hand(s,303,232,55,'pinch');
rect(s,'器物信息',438,81,254,319,C.bg,C.line,5).opacity=.95;tx(s,'器物鉴赏',461,99,213,32,C.gold,'brush');tx(s,'原图 / 3D概念',462,157,210,16,C.muted);tx(s,'诗文执壶',462,210,210,25,C.cream,'serif');tx(s,'捏合并横移\n观察器形与纹饰细节',462,262,205,17,C.cream);button(s,'继续探索 →',461,342,204,17);
}else if(mode==='collection'){
tx(s,'我的纹样收藏',28,76,660,41,C.gold,'brush');tx(s,'将发现留存，让灵感生长。',30,139,640,18,C.muted);
['bird','flower','poem'].forEach((id,i)=>{rect(s,'收藏卡片 / '+id,29+i*230,187,210,163,'#E9DFC9',C.gold,3);img(s,id,49+i*230,200,170,120);tx(s,['花鸟纹','团花纹','诗词纹'][i],48+i*230,323,170,17,C.ink);});button(s,'继续探索',31,370,201,17);button(s,'下载所选纹样 ↓',441,370,248,17,true);
}else if(mode==='home'){
tx(s,'铜官纹饰',31,118,650,86,C.cream,'brush');tx(s,'一窑千年，纹以新生。',35,242,620,27,C.gold,'serif');button(s,'进入数字展厅 →',36,333,272,21,true);
}else if(mode==='night'){
tx(s,'黑石号夜航',31,111,650,67,C.cream,'brush');tx(s,'借一束微光，找回一船故事。',35,215,620,22,C.gold,'serif');button(s,'启航寻宝 →',36,327,226,21,true);
}else if(mode==='birds'||mode==='poetry'){
const isBird=mode==='birds';tx(s,isBird?'花鸟纹':'诗词纹',31,75,650,53,C.gold,'brush');tx(s,isBird?'一笔生灵，万物有声。':'一器一诗，字里有光。',34,149,630,20,C.muted);
const items=isBird?['birdvessel','poetry2','poetry']:['poetry2','poetry','poem'];items.forEach((id,i)=>{img(s,id,51+i*220,192,158,181);ell(s,'器物展台',33+i*220,359,195,20,C.blue,C.gold,1);tx(s,'0'+(i+1)+' / 点击提取',64+i*220,393,186,16,C.gold);});
}else if(mode==='complete'){
rect(s,'完成信息衬底',35,80,650,313,C.bg).opacity=.76;tx(s,'航海图鉴',62,93,610,47,C.gold,'brush');tx(s,'三件器物，串起一段瓷路记忆。',65,160,610,19,C.cream);
['poetry2','poetry','birdvessel'].forEach((id,i)=>{img(s,id,94+i*200,205,119,124);ell(s,'发现进度',144+i*200,346,15,15,C.gold);});ln(s,152,354,552,354,C.gold,2);tx(s,'已集齐 03 / 03',256,376,244,18,C.gold);
}
s.rescale(w/720);for(const t of s.findAllWithCriteria({types:['TEXT']}))t.textAutoResize='HEIGHT';return s;}
function monitor(p,x,y,w,mode){const m=frame(p,'桌面展示 / '+mode,x,y,w,w*.68);rect(m,'金属外框',0,0,w,w/1.674+13,'#142332',C.line,7);rect(m,'内屏框',4,4,w-8,(w-8)/1.674+5,'#030A12',null,4);const ss=screen(m,'可编辑网页 / '+mode,7,7,w-14,mode);rect(m,'显示器底沿',0,ss.height+9,w,12,'#1A3043',C.line,2);ell(m,'指示灯',w/2-1,ss.height+14,2,2,C.gold);svg(m,'显示器支架',w/2-28,ss.height+21,56,26,`<path d="M20 0H36L40 18L55 23H1L16 18Z" fill="#18364C" stroke="${C.line}" stroke-width=".6"/>`);return m;}
const b=frame(page,'02｜循纹入境 · 网站交付｜A3 297×420mm',0,1300,841.89,1190.55,C.bg);b.clipsContent=true;
tx(b,'华灿奖 · 非遗新生 / 铜官窑数字网站',32,20,530,9,C.cream);tx(b,'02 / WEBSITE DELIVERY',640,21,170,8,C.gold);ln(b,32,44,810,44,C.gold);
tx(b,'循纹入境',28,62,286,52,C.cream,'brush');tx(b,'铜官纹饰 · 网站体验与交付',34,139,300,13,C.gold,'serif');tx(b,'EXPLORE · EXTRACT · RECREATE',35,165,300,7.5,C.muted);
const intro=vstack(b,'项目介绍',325,62,255,7);tx(intro,'选题介绍 / TOPIC INTRODUCTION',0,0,255,9,C.gold,'medium');tx(intro,'以“发现—鉴赏—提取—收藏”为体验主线，把铜官窑文化转化为可参与的网站旅程。手势寻宝激发探索，纹样展示连接理解与再创作。',0,0,255,10,C.cream);
ln(b,603,66,603,169,C.line);
tx(b,'色彩设定 / COLOR SETTINGS',622,63,188,8.5,C.gold);[C.bg,C.blue,C.gold,C.cream,C.green].forEach((c,i)=>{ell(b,'色板 '+c,622+i*39,88,27,27,c,C.line);});tx(b,'深海蓝 · 古金 · 瓷白',622,126,188,9,C.cream);tx(b,'暗色承载叙事，暖金提示交互。',622,146,188,8,C.muted);
head(b,'01','界面元素设定','UI ELEMENTS / INTERACTION LANGUAGE',32,197,350);head(b,'02','图形元素与素材','GRAPHIC ASSETS / PATTERN LIBRARY',415,197,395);
const ui=frame(b,'界面规范与操作符号',32,253,350,97);
['展','纹','寻','藏'].forEach((c,i)=>{ell(ui,'导航图标 / '+c,i*47,0,31,31,i===0?C.gold:C.blue,C.gold);const t=tx(ui,c,i*47+5,3,21,17,i===0?C.bg:C.gold,'brush');t.textAlignHorizontal='CENTER';tx(ui,['展厅','纹样','寻宝','收藏'][i],i*47+5,37,40,7.5,C.muted);});
rect(ui,'主按钮',204,0,143,28,C.gold,null,2);tx(ui,'开启探索  ↗',219,5,120,10,C.bg,'medium');rect(ui,'次级按钮',204,37,143,26,null,C.gold,2);tx(ui,'＋ 收藏纹样',219,42,120,9,C.gold);
hand(ui,0,64,24,'open',C.gold);tx(ui,'张掌移动',28,68,65,8,C.cream);hand(ui,108,64,24,'fist',C.gold);tx(ui,'握拳解锁',136,68,65,8,C.cream);hand(ui,216,64,24,'pinch',C.gold);tx(ui,'捏合旋转',244,68,85,8,C.cream);
const assets=frame(b,'图形素材展示',415,251,395,102);
img(assets,'poetry2',3,0,47,81);img(assets,'poetry',61,0,47,81);img(assets,'birdvessel',119,0,47,81);ln(assets,181,0,181,88,C.line);
[['bird',195,0,87,52],['flower',301,0,67,52],['fish',202,58,51,38],['poem',276,57,48,39]].forEach(([id,x,y,w,h])=>{rect(assets,'素材底 '+id,x-3,y-2,w+6,h+4,C.cream,null,2);img(assets,id,x,y,w,h);});tx(assets,'器物原图',21,87,150,7.5,C.muted);tx(assets,'提取纹样 · 透明图层',195,99,200,7.5,C.muted);
ln(b,32,367,810,367,C.gold);
tx(b,'03',32,383,22,8,C.gold);tx(b,'交互功能设计',55,377,320,22,C.gold,'brush');tx(b,'从发现一件器物，到拥有一枚纹样',473,386,337,10,C.muted,'serif');
monitor(b,32,420,374,'explore');monitor(b,436,420,374,'extract');
tx(b,'01  手势寻宝 · 让探索发生',32,681,374,13,C.gold,'serif');tx(b,'张掌移动船体，靠近热点后握拳解锁；\n支持鼠标拖动与点击，保持连续探索。',32,704,374,9,C.muted);
tx(b,'02  纹样提取 · 让文化可用',436,681,374,13,C.gold,'serif');tx(b,'从原始器物进入纹样面板，对照原提取与修饰版；\n收藏灵感，并下载透明纹样用于再创作。',436,704,374,9,C.muted);
tx(b,'操作与反馈 / INTERACTION STATES',32,751,580,8,C.gold);ln(b,281,758,810,758,C.line);
const stateModes=['tutorial','discovery','rotate','collection'];const stateTitles=['手势准备','发现反馈','器物鉴赏','纹样收藏'];const stateCaptions=['选择手势或鼠标模式','解锁器物，进入观察','捏合旋转，查看细节','切换纹样，收藏下载'];
stateModes.forEach((mode,i)=>{const x=32+i*200;rect(b,'状态屏幕边框 '+mode,x,774,178,108,null,C.line,3);screen(b,'交互状态 / '+stateTitles[i],x+2,776,174,mode);tx(b,'0'+(i+1)+'  '+stateTitles[i],x,889,178,10,C.cream,'serif');tx(b,stateCaptions[i],x,908,178,8,C.muted);});
ln(b,32,937,810,937,C.gold);tx(b,'04',32,951,22,8,C.gold);tx(b,'核心页面与状态总览',55,944,390,20,C.gold,'brush');tx(b,'CORE PAGES & STATES',638,954,172,7,C.muted);
const overModes=['home','birds','poetry','extract','collection','night','tutorial','explore','rotate','complete'];const overTitles=['首页 / 沉浸入口','花鸟纹 / 器物展示','诗词纹 / 光束寻纹','纹样提取 / 对照下载','我的收藏 / 灵感留存','夜航首页 / 启航','手势准备 / 操作引导','船舱寻宝 / 热点探索','器物鉴赏 / 旋转观察','航海图鉴 / 收集反馈'];
overModes.forEach((m,i)=>{const x=32+(i%5)*158.75,y=978+Math.floor(i/5)*96;rect(b,'总览边框 '+m,x,y,143,82,null,C.line);screen(b,'核心页面 '+String(i+1).padStart(2,'0')+' / '+overTitles[i],x+4.5,y+1,134,m);tx(b,String(i+1).padStart(2,'0')+'  '+overTitles[i],x,y+84,151,6.9,C.muted);});
ln(b,32,1174,810,1174,C.line);tx(b,'界面设计展示 · 船体及3D器物为概念复原',32,1180,550,6.2,C.muted);tx(b,'A3 · 297 × 420 mm / 02',656,1180,154,6.2,C.gold);
// Keep imported artwork available for later replacement.
const lib=frame(page,'第二页素材｜场景与独立船体',950,1320,800,630,C.bg);
for(const [i,id]of ['29:3','29:4','29:2','29:5'].entries()){const n=await figma.getNodeByIdAsync(id);lib.appendChild(n);n.name=['手势准备背景','船舱场景','鉴赏背景','透明船体'][i];n.resize(370,250);n.x=20+(i%2)*390;n.y=20+Math.floor(i/2)*295;n.fills=n.fills.map(p=>p.type==='IMAGE'?{...p,scaleMode:'FIT'}:p);mut.push(n.id);}
b.exportSettings=[{format:'PDF',suffix:'_A3'},{format:'PNG',constraint:{type:'WIDTH',value:3508},suffix:'_300dpi'}];
figma.viewport.scrollAndZoomIntoView([b]);
return{createdNodeIds:ids,mutatedNodeIds:mut,boardId:b.id,assetLibraryId:lib.id,width:b.width,height:b.height,textLayers:b.findAllWithCriteria({types:['TEXT']}).length,totalLayers:b.findAll(()=>true).length};
