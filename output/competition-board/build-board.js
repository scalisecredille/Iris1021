const page=figma.currentPage;
page.name='01｜A3参赛展板';
const sourceNodes=page.children.map(n=>n.id);
const ids=[];const changed=[page.id];
const C={bg:'#081A2C',panel:'#0D263D',blue:'#14364F',gold:'#D6B47B',light:'#F4E9D4',muted:'#AEBCC6',line:'#476072',red:'#D7806D',green:'#79B8A4'};
const H={hero:'c6a2e75599d8eb1ac543d488fe7c7b610051d202',night:'24af08256e623951d2e7303408efa476b723d638',hall:'b201e19fee8ff6b63a23966357fb438b7d5e5286',poetry:'1beba2fca63a4928a3917fa8aa66456605f1d0f6',poetry2:'3deba0497c68bb76b4d62a8c561dc13861e9d794',birdvessel:'4ee9e251b829c7a818bda9d077b3542597d926d0',bird:'acaf54155c39cf480ee3ffb21f92c0c90abe8fc5',flower:'e0a069e992587ff84f534ba1cc64e29cdbf82178',fish:'1f56298245d41bb929ee722cfac22f7eea1b354d',poem:'68acf362ae711c364bdd591321a6626e24a03499'};
const fonts={brush:{family:'Ma Shan Zheng',style:'Regular'},serif:{family:'Noto Serif SC',style:'Regular'},sans:{family:'Noto Sans SC',style:'Regular'},bold:{family:'Noto Sans SC',style:'Medium'}};
await Promise.all(Object.values(fonts).map(f=>figma.loadFontAsync(f)));
function rgb(h){return {r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255};}
function paint(h,opacity=1){return {type:'SOLID',color:rgb(h),opacity};}
function track(n){ids.push(n.id);return n;}
function frame(p,name,x,y,w,h,fill){const n=track(figma.createFrame());n.name=name;n.resize(w,h);n.fills=fill?[paint(fill)]:[];n.clipsContent=false;p.appendChild(n);n.x=x;n.y=y;return n;}
function rect(p,name,x,y,w,h,fill,stroke){const n=track(figma.createRectangle());n.name=name;n.resize(w,h);n.fills=fill?[paint(fill)]:[];if(stroke){n.strokes=[paint(stroke)];n.strokeWeight=1;}p.appendChild(n);n.x=x;n.y=y;return n;}
function text(p,str,x,y,w,size=20,color=C.light,font='sans'){const n=track(figma.createText());n.name=str.replace(/\n/g,' / ').slice(0,65);n.fontName=fonts[font];n.fontSize=size;n.lineHeight={unit:'PERCENT',value:145};n.characters=str;n.fills=[paint(color)];n.textAutoResize='HEIGHT';n.resize(w,Math.max(size*1.45,1));p.appendChild(n);n.x=x;n.y=y;return n;}
function line(p,x1,y1,x2,y2,color=C.line,width=1){const n=track(figma.createVector());n.name='线条';n.vectorPaths=[{windingRule:'NONE',data:`M ${x1} ${y1} L ${x2} ${y2}`}];n.fills=[];n.strokes=[paint(color)];n.strokeWeight=width;p.appendChild(n);return n;}
function circle(p,x,y,w,h,color,stroke){const n=track(figma.createEllipse());n.name='圆 / 纹饰与空间';n.resize(w,h);n.fills=color?[paint(color)]:[];if(stroke){n.strokes=[paint(stroke)];n.strokeWeight=1;}p.appendChild(n);n.x=x;n.y=y;return n;}
function img(p,id,x,y,w,h,mode='FIT'){const n=rect(p,'图像 / '+id,x,y,w,h);n.fills=[{type:'IMAGE',imageHash:H[id],scaleMode:mode}];return n;}
function stack(p,name,x,y,w,gap=8){const n=track(figma.createAutoLayout('VERTICAL'));n.name=name;n.fills=[];n.itemSpacing=gap;n.resize(w,1);n.primaryAxisSizingMode='AUTO';n.counterAxisSizingMode='FIXED';p.appendChild(n);n.x=x;n.y=y;return n;}
function st(p,str,size=20,color=C.light,font='sans'){return text(p,str,0,0,p.width,size,color,font);}
function heading(p,num,cn,en,x,y,w){text(p,num,x,y+3,38,16,C.gold,'sans');text(p,cn,x+42,y,w-42,34,C.gold,'brush');text(p,en,x+44,y+52,w-44,13,C.muted);line(p,x,y+83,x+w,y+83,C.line);}
function svg(p,name,x,y,w,h,body){const n=track(figma.createNodeFromSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`));n.name=name;p.appendChild(n);n.x=x;n.y=y;for(const c of n.findAll(()=>true))ids.push(c.id);return n;}
function tag(p,str,x,y,w){rect(p,'标签底',x,y,w,32,C.bg,C.line);text(p,str,x+10,y+3,w-20,15,C.gold);}
const board=frame(page,'铜官纹饰｜A3 297×420mm｜可编辑展板',0,0,1683.78,2381.10,C.bg);
board.clipsContent=true;
const hero=frame(board,'01｜主视觉 · 数字展馆概念',0,0,1683.78,820);
img(hero,'hero',0,0,1683.78,820,'FILL');
const shade=rect(hero,'左侧文字可读性渐变',0,0,1683.78,820);
shade.fills=[{type:'GRADIENT_LINEAR',gradientTransform:[[1,0,0],[0,1,0]],gradientStops:[{position:0,color:{...rgb(C.bg),a:.91}},{position:.52,color:{...rgb(C.bg),a:.1}},{position:1,color:{...rgb(C.bg),a:0}}]}];
const bottom=rect(hero,'底部渐隐',0,650,1683.78,170);
bottom.fills=[{type:'GRADIENT_LINEAR',gradientTransform:[[0,1,0],[-1,0,1]],gradientStops:[{position:0,color:{...rgb(C.bg),a:0}},{position:1,color:{...rgb(C.bg),a:1}}]}];
text(hero,'华灿奖 · 非定向赛道 / 非遗新生',64,43,600,20,C.light);
text(hero,'DIGITAL HERITAGE / WEB EXPERIENCE',1115,46,505,15,C.gold);
line(hero,64,91,1620,91,C.gold);
text(hero,'铜官纹饰',55,148,750,148,C.light,'brush');
text(hero,'一窑千年，纹以新生。',69,352,650,35,C.gold,'serif');
text(hero,'基于铜官窑博物馆数字化设计',69,421,610,23,C.light);
text(hero,'TONGGUAN KILN\nPATTERNS REBORN',70,489,520,27,C.gold,'serif');
text(hero,'让纹饰可见，让文化可触。\n以网站为入口，连接器物、诗文与当代创作。',70,611,620,21,C.light);
tag(hero,'01  沉浸观展',70,723,170);tag(hero,'02  互动提纹',253,723,170);tag(hero,'03  数字新生',436,723,170);
text(hero,'数字展馆空间概念 / AI辅助效果表现',1203,765,420,16,C.light);
const intro=frame(board,'02｜项目定位与视觉语言',64,852,1556,164);
text(intro,'从器物到数字体验',0,0,460,43,C.gold,'brush');
text(intro,'把“观看文物”转化为“主动发现”。',0,65,435,22,C.light,'serif');
text(intro,'文化内容 × 交互设计 × 纹样再创作',0,108,435,18,C.muted);
line(intro,470,4,470,140,C.line);
const rationale=stack(intro,'设计概述',500,2,590,12);
st(rationale,'设计概述 / DESIGN CONCEPT',17,C.gold,'bold');
st(rationale,'围绕花鸟纹、诗词纹与海上瓷路，构建沉浸式数字展厅。通过光束寻纹、图案提取、收藏与寻宝叙事，让传统纹饰成为可理解、可操作、可再创作的文化资源。',20,C.light);
line(intro,1125,4,1125,140,C.line);
text(intro,'视觉语言 / VISUAL SYSTEM',1161,2,380,17,C.gold);
const cols=[C.bg,C.blue,C.gold,C.light];
cols.forEach((c,i)=>{rect(intro,'色板 '+c,1161+i*92,44,76,38,c,C.line);text(intro,c,1161+i*92,91,90,13,C.muted);});
text(intro,'深海蓝 · 古金 · 瓷白',1161,119,360,18,C.light);
line(board,64,1037,1620,1037,C.gold);
const left=frame(board,'03｜历史与策略',64,1070,375,910);
heading(left,'01','历史分析','HISTORICAL CONTEXT',0,0,375);
text(left,'SHOW 非遗',0,105,365,43,C.light,'brush');
svg(left,'斜向历史轴',0,172,375,360,`<path d="M30 326 L110 217 L184 123 L268 16" fill="none" stroke="${C.gold}" stroke-width="2"/><path d="M3 340 L88 223 L169 113 L251 0 L284 0 L194 126 L120 229 L39 340Z" fill="${C.blue}"/>${[[37,310],[117,206],[193,106],[266,18]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="${C.gold}"/>`).join('')}`);
text(left,'当代 · 纹样新生',51,454,300,20,C.gold,'serif');
text(left,'数字提取与再创作',67,487,275,17,C.muted);
text(left,'1998 · 海底重现',131,346,240,20,C.gold,'serif');
text(left,'黑石号沉船被发现',147,379,225,17,C.muted);
text(left,'中晚唐 · 瓷行万里',204,239,170,19,C.gold,'serif');
text(left,'器物走向海上贸易',217,300,155,16,C.muted);
text(left,'唐 · 诗画入瓷',7,164,241,22,C.gold,'serif');
text(left,'花鸟与诗文，记录生活意趣',7,202,238,17,C.muted);
const hist=stack(left,'历史说明',0,548,375,8);
st(hist,'纹饰，是跨越时间的生活语言。',22,C.light,'serif');
st(hist,'长沙窑以诗文、花鸟等装饰呈现唐人的审美与日常。海上贸易使器物远行，今天的数字设计则让文化内容再次流动。',19,C.muted);
heading(left,'02','设计策略','DESIGN STRATEGY',0,707,375);
const goals=[['看得见','光影引导 / 沉浸展厅'],['读得懂','原器对照 / 纹饰释义'],['用得上','提取收藏 / 创作延展']];
goals.forEach((a,i)=>{circle(left,0,815+i*76,39,39,C.blue,C.gold);text(left,String(i+1).padStart(2,'0'),7,822+i*76,30,14,C.gold);text(left,a[0],57,809+i*76,130,24,C.light,'serif');text(left,a[1],57,848+i*76,310,17,C.muted);});
const mid=frame(board,'04｜网站设计与交互界面',474,1070,728,1000);
heading(mid,'03','网站设计','WEBSITE / INTERFACE DESIGN',0,0,728);
const ui=frame(mid,'界面01｜诗词纹展厅 · 可编辑文字与器物',0,111,728,425,'#07131F');ui.clipsContent=true;ui.strokes=[paint(C.line)];
img(ui,'hall',0,0,728,425,'FILL').opacity=.16;
text(ui,'铜 官 窑',25,17,170,20,C.gold,'serif');text(ui,'探索   /   纹样   /   收藏',450,22,250,12,C.light);
line(ui,25,60,703,60,C.line);
text(ui,'诗词纹',29,82,230,53,C.gold,'brush');text(ui,'POETIC INSCRIPTIONS',30,163,240,13,C.muted);
text(ui,'一器一诗\n字里行间\n是生活的风雅。',30,221,200,20,C.light,'serif');
img(ui,'poetry2',292,95,165,229);img(ui,'poetry',500,92,150,232);
circle(ui,270,310,205,25,C.blue,C.gold);circle(ui,480,310,205,25,C.blue,C.gold);
text(ui,'01 / 残口诗文壶',298,351,184,14,C.light);text(ui,'02 / 方寸心诗文壶',500,351,205,14,C.light);
tag(ui,'移动光束 · 点击提取 ↗',30,370,232);
text(mid,'01  光束寻纹：发现器物上的诗意',0,551,728,19,C.light,'serif');
const ui2=frame(mid,'界面02｜黑石号夜航 · 可编辑界面概念',0,600,350,224,'#0B1620');ui2.clipsContent=true;ui2.strokes=[paint(C.line)];
img(ui2,'night',0,0,350,224,'FILL');
rect(ui2,'文字衬底',0,0,350,224,C.bg).opacity=.25;
text(ui2,'黑石号夜航',19,20,308,33,C.light,'brush');text(ui2,'沿瓷路，寻回一船星光',20,74,220,14,C.light);
tag(ui2,'开启探索  ↗',20,173,135);
const ui3=frame(mid,'界面03｜纹样资料库 · 可编辑界面概念',378,600,350,224,'#EFE4CE');ui3.clipsContent=true;
text(ui3,'纹样资料库',18,15,300,29,'#3A2D21','brush');text(ui3,'花鸟 · 诗词 · 几何',19,65,300,13,'#615242');
img(ui3,'bird',22,99,130,93);img(ui3,'flower',194,99,124,93);line(ui3,173,100,173,190,'#B2A080');
text(mid,'02  航线叙事 / 寻宝交互',0,840,350,18,C.light,'serif');text(mid,'03  图案索引 / 分类收藏',378,840,350,18,C.light,'serif');
text(mid,'交互路径 / 从“看见”到“拥有”',0,901,728,22,C.gold,'serif');
const journey=track(figma.createAutoLayout('HORIZONTAL'));journey.name='交互步骤｜自动布局';journey.fills=[];journey.itemSpacing=12;mid.appendChild(journey);journey.x=0;journey.y=951;
['进入展厅','光束寻纹','点击提取','收藏创作'].forEach((s,i)=>{const f=track(figma.createAutoLayout('VERTICAL'));f.name=s;f.paddingTop=13;f.paddingBottom=13;f.paddingLeft=12;f.paddingRight=12;f.itemSpacing=5;f.fills=[paint(C.panel)];f.strokes=[paint(C.line)];f.resize(173,90);f.primaryAxisSizingMode='AUTO';f.counterAxisSizingMode='FIXED';journey.appendChild(f);text(f,'0'+(i+1),0,0,145,14,C.gold);text(f,s,0,0,145,21,C.light,'serif');});
const right=frame(board,'05｜概念空间与系统分析',1235,1070,385,1040);
heading(right,'04','爆炸分析','EXPLODED AXONOMETRIC',0,0,385);
function axono(p,x,y,w,h,variant){let b='';const cx=w*.5,sy=42;for(let k=0;k<3;k++){let yy=sy+k*65;b+=`<path d="M${cx} ${yy} L${w-12} ${yy+34} L${cx} ${yy+72} L12 ${yy+34}Z" fill="${k===1?C.blue:C.bg}" stroke="${C.gold}" stroke-width="1.1"/>`;for(let j=0;j<6;j++){let xx=35+j*21;b+=`<path d="M${xx} ${yy+26} l47 22" stroke="${C.line}" stroke-width=".7"/>`;}if(k===1)b+=`<ellipse cx="${cx}" cy="${yy+34}" rx="43" ry="18" fill="none" stroke="${C.gold}"/>`;}
for(const xx of [12,cx,w-12])b+=`<path d="M${xx} ${sy+36} V${sy+206}" stroke="${C.line}" stroke-dasharray="4 5"/>`;
if(variant===2)b+=`<path d="M35 174 L76 152 L126 176 L155 162" stroke="${C.green}" fill="none" stroke-width="3"/>`;
return svg(p,'轴测分层 / '+variant,x,y,w,h,b);}
axono(right,0,107,180,263,1);axono(right,205,107,180,263,2);
text(right,'01  展馆空间层',0,389,190,18,C.gold,'serif');text(right,'02  网站内容层',205,389,180,18,C.gold,'serif');
text(right,'光环境 / 显示 / 展台',0,428,187,15,C.muted);text(right,'叙事 / 纹样 / 交互',205,428,180,15,C.muted);
heading(right,'05','平面与剖面','PLAN / SECTION CONCEPT',0,494,385);
svg(right,'概念平面图｜原生矢量',0,606,385,223,`<g fill="none" stroke="${C.gold}" stroke-width="1.3"><rect x="14" y="16" width="352" height="176"/><rect x="22" y="24" width="336" height="160"/><circle cx="193" cy="104" r="58"/><circle cx="193" cy="104" r="42"/><circle cx="193" cy="104" r="21"/><path d="M22 71H119M22 136H119M263 71H358M263 136H358M80 24V70M80 137V184M306 24V70M306 136V184M179 184V192M205 184V192"/><path d="M44 38h51v21H44zM44 150h51v21H44zM290 38h51v21H290zM290 150h51v21H290z"/></g><g stroke="${C.line}" stroke-width="1"><path d="M0 9H382M0 207H382M6 0V219M376 0V219M181 0v200" stroke-dasharray="3 4"/></g><path d="M192 191V164C95 161 95 43 193 43C290 43 290 166 242 167" stroke="${C.red}" stroke-width="2" fill="none"/><path d="M192 104L191 43L330 43" fill="none" stroke="${C.green}" stroke-width="2"/>`);
text(right,'中心展台 · 环形探索 · 主题展墙',0,842,385,17,C.light);
svg(right,'概念剖面图｜原生矢量',0,886,385,95,`<g stroke="${C.gold}" stroke-width="1.3" fill="none"><path d="M14 80H372M22 80V10H364V80M29 18H357M48 18V65M342 18V65M120 80V63H264V80M151 62V43H233V62"/><path d="M92 28Q193 0 294 28M101 43Q193 15 285 43M110 59Q193 31 276 59"/></g><path d="M193 0V94M5 86H382" stroke="${C.line}" stroke-dasharray="4 3"/>`);
text(right,'数字展馆概念示意 / 非实测建筑图',0,997,385,15,C.muted);
line(board,64,2156,1620,2156,C.gold);
const lower=frame(board,'06｜纹饰新生与流线总结',64,2180,1556,125);
text(lower,'纹饰新生',0,0,195,39,C.gold,'brush');text(lower,'PATTERN REBIRTH',0,58,195,13,C.muted);
img(lower,'birdvessel',213,0,65,110);text(lower,'原器',230,112,60,15,C.muted);
text(lower,'→',302,31,50,28,C.gold);img(lower,'bird',350,6,125,92);text(lower,'纹样提取',374,112,110,15,C.muted);
text(lower,'→',491,31,50,28,C.gold);rect(lower,'衍生卡片底',547,0,155,110,'#EBDFC6');img(lower,'bird',564,7,118,87);text(lower,'创作延展',579,112,110,15,C.muted);
line(lower,741,3,741,127,C.line);
text(lower,'功能分区',782,0,190,26,C.gold,'brush');text(lower,'Functional partition',782,44,220,13,C.muted);
[['展厅',C.gold],['纹样',C.green],['工坊',C.red]].forEach(([s,c],i)=>{rect(lower,'功能色块 '+s,782+i*84,77,72,29,C.panel,c);text(lower,s,795+i*84,79,52,16,c);});
text(lower,'流线分析',1080,0,190,26,C.gold,'brush');text(lower,'Streamline analysis',1080,44,220,13,C.muted);
line(lower,1080,86,1534,86,C.red,2);line(lower,1080,115,1534,115,C.green,2);
text(lower,'观展 → 寻纹 → 提取 → 收藏',1080,63,460,16,C.light);text(lower,'启航 → 线索 → 解锁 → 图鉴',1080,116,460,16,C.light);
line(board,64,2332,1620,2332,C.line);
text(board,'铜官窑数字网站设计  /  TONGGUAN KILN DIGITAL EXPERIENCE',64,2344,900,14,C.muted);
text(board,'A3 · 297 × 420 mm     /     01',1260,2344,360,14,C.gold);
// Keep source artwork independent and named outside the printable board.
const lib=frame(page,'素材库｜原始图像，可替换复用',1900,0,1500,1800,C.bg);
for(let i=0;i<sourceNodes.length;i++){const n=await figma.getNodeByIdAsync(sourceNodes[i]);if(n&&'fills'in n){const hash=n.fills.find(p=>p.type==='IMAGE')?.imageHash;const key=Object.keys(H).find(k=>H[k]===hash)||'image';lib.appendChild(n);n.name='素材 / '+key;n.resize(430,300);n.x=30+(i%3)*490;n.y=40+Math.floor(i/3)*410;n.fills=n.fills.map(p=>p.type==='IMAGE'?{...p,scaleMode:'FIT'}:p);changed.push(n.id);}}
// Exact print dimensions: Figma PDF maps one canvas unit to one point.
board.rescale(.5);
board.exportSettings=[{format:'PNG',constraint:{type:'WIDTH',value:3508},suffix:'_300dpi'}];
figma.viewport.scrollAndZoomIntoView([board]);
return {createdNodeIds:ids,mutatedNodeIds:changed,boardId:board.id,assetLibraryId:lib.id,width:board.width,height:board.height,textLayers:board.findAllWithCriteria({types:['TEXT']}).length,totalLayers:board.findAll(()=>true).length};
