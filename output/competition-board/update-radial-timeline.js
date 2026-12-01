const p=await figma.getNodeByIdAsync('4:42');
const affected=[],created=[];
const fontMap=new Map();for(const n of p.findAllWithCriteria({types:['TEXT']}))for(const s of n.getStyledTextSegments(['fontName']))fontMap.set(JSON.stringify(s.fontName),s.fontName);
for(const f of [{family:'Ma Shan Zheng',style:'Regular'},{family:'Noto Serif SC',style:'Regular'},{family:'Noto Sans SC',style:'Regular'}])fontMap.set(JSON.stringify(f),f);
await Promise.all([...fontMap.values()].map(f=>figma.loadFontAsync(f)));
for(const id of ['4:47','4:48','4:55','4:56','4:57','4:58','4:59','4:60','4:61','4:62','4:63']){const n=await figma.getNodeByIdAsync(id);if(n){affected.push(n.id,...('findAll'in n?n.findAll(()=>true).map(c=>c.id):[]));n.remove();}}
const C={gold:'#D6B47B',cream:'#ECDFC2',blue:'#14364F',bg:'#081A2C',muted:'#AEBCC6',line:'#476072'};
function rgb(h){return{r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255};}
function paint(c,o=1){return{type:'SOLID',color:rgb(c),opacity:o};}
function add(n,name,par){n.name=name;par.appendChild(n);created.push(n.id);return n;}
const wrap=add(figma.createFrame(),'历史轮盘｜环形放射时间轴',p);wrap.resize(187.5,290);wrap.fills=[];wrap.clipsContent=false;wrap.x=0;wrap.y=52.5;
function text(s,x,y,w,size=8,c=C.gold,f='Noto Sans SC',par=wrap){const n=figma.createText();n.fontName={family:f,style:'Regular'};n.fontSize=size;n.characters=s;n.fills=[paint(c)];n.lineHeight={unit:'PERCENT',value:140};n.resize(w,12);n.textAutoResize='HEIGHT';add(n,s,par);n.x=x;n.y=y;return n;}
function circle(x,y,r,fill,stroke,width=.5,name='圆环'){const n=figma.createEllipse();n.resize(r*2,r*2);n.fills=fill?[paint(fill)]:[];if(stroke){n.strokes=[paint(stroke)];n.strokeWeight=width;}add(n,name,wrap);n.x=x-r;n.y=y-r;return n;}
function path(d,fill,stroke,width=.5,name='放射线'){const n=figma.createVector();n.vectorPaths=[{windingRule:'NONZERO',data:d}];n.fills=fill?[paint(fill)]:[];if(stroke){n.strokes=[paint(stroke)];n.strokeWeight=width;}add(n,name,wrap);return n;}
const title=text('千年瓷路',0,0,110,21,C.cream,'Ma Shan Zheng');
text('SHOW · 非遗',123,10,64,8,C.muted);
const cx=93.75,cy=124;const point=(r,a)=>[cx+r*Math.cos(a*Math.PI/180),cy+r*Math.sin(a*Math.PI/180)];
const P=(r,a)=>point(r,a).map(v=>v.toFixed(3)).join(' ');
circle(cx,cy,76,C.bg,C.gold,.6,'外缘 / 金色轮廓');
for(let i=0;i<64;i++){const a=-90+i*5.625;const major=i%16===0;const middle=i%4===0;const len=major?15:middle?11:5+(i%3)*1.5;const r=76+len;path('M '+P(77,a)+' L '+P(r,a),null,C.gold,major?.7:.3,'放射刻度 '+String(i+1).padStart(2,'0'));const q=point(r,a);circle(q[0],q[1],major?2.8:middle?1.5:.7,C.gold,null,0,'时间刻度节点 '+(i+1));}
circle(cx,cy,73.5,C.gold,null,0,'外圈底色');
circle(cx,cy,72.5,C.blue,C.gold,.35,'文字环 / 深蓝');
circle(cx,cy,61,C.bg,C.gold,.5,'内圈 / 图像边界');
function wedge(a,b,ro,ri){let d='M '+P(ro,a);for(let i=1;i<=32;i++)d+=' L '+P(ro,a+(b-a)*i/32);d+=' L '+P(ri,b);for(let i=1;i<=32;i++)d+=' L '+P(ri,b-(b-a)*i/32);return d+' Z';}
const pieces=[
 {a:-88,b:-2,hash:'1beba2fca63a4928a3917fa8aa66456605f1d0f6',bg:'#173A50',name:'01 唐｜诗文器物'},
 {a:2,b:88,hash:'24af08256e623951d2e7303408efa476b723d638',bg:C.bg,name:'02 中晚唐｜海上瓷路'},
 {a:92,b:178,hash:'4ee9e251b829c7a818bda9d077b3542597d926d0',bg:'#233B42',name:'03 1998｜器物重现'},
 {a:182,b:268,hash:'acaf54155c39cf480ee3ffb21f92c0c90abe8fc5',bg:C.cream,name:'04 当代｜纹饰新生'}
];
for(const q of pieces){const d=wedge(q.a,q.b,60,22);path(d,q.bg,null,0,q.name+' / 衬底');const im=path(d,null,null,0,q.name+' / 图片');im.fills=[{type:'IMAGE',imageHash:q.hash,scaleMode:q.name.includes('海上')?'FILL':'FIT'}];}
for(const a of [-90,0,90,180])path('M '+P(22,a)+' L '+P(75,a),null,C.gold,.65,'四阶段分界');
const labels=[['唐 · 诗画入瓷',-45],['中晚唐 · 瓷行万里',45],['1998 · 海底重现',135],['当代 · 纹样新生',225]];
for(const [s,mid]of labels){const chars=[...s];const step=6.7;const reverse=mid>0&&mid<180;for(let i=0;i<chars.length;i++){const ang=reverse?mid+(chars.length-1)/2*step-i*step:mid-(chars.length-1)/2*step+i*step;const theta=(ang+(reverse?-90:90))*Math.PI/180;const xy=point(67,ang);const t=text(chars[i],0,0,8,7.5,C.cream,'Noto Serif SC');t.name='环形标题 / '+s+' / '+i;t.relativeTransform=[[Math.cos(theta),-Math.sin(theta),xy[0]-4*Math.cos(theta)+5.5*Math.sin(theta)],[Math.sin(theta),Math.cos(theta),xy[1]-4*Math.sin(theta)-5.5*Math.cos(theta)]];}}
circle(cx,cy,22,C.cream,C.gold,.7,'中心瓷盘');
for(let i=0;i<40;i++){const a=i*9;path('M '+P(16,a)+' L '+P(21,a),null,C.gold,.3,'中心细刻度 '+i);}
const ct=text('窑火\n千年',cx-14,cy-18,28,12,C.bg,'Ma Shan Zheng');ct.textAlignHorizontal='CENTER';
text('01',cx+72,cy-4,15,6,C.bg).visible=false;
const grid=add(figma.createAutoLayout('VERTICAL'),'四阶段说明｜自动布局',wrap);grid.fills=[];grid.itemSpacing=7;grid.resize(187.5,1);grid.counterAxisSizingMode='FIXED';grid.primaryAxisSizingMode='AUTO';grid.x=0;grid.y=224;
const entries=[['01  唐代','诗画入瓷 · 日常生趣'],['02  中晚唐','瓷行万里 · 海路流传'],['03  1998','黑石号沉船被发现'],['04  当代','数字提纹 · 再创作']];
for(let r=0;r<2;r++){const row=add(figma.createAutoLayout('HORIZONTAL'),'阶段说明 / '+(r+1),grid);row.fills=[];row.itemSpacing=9.5;for(let k=0;k<2;k++){const e=entries[r*2+k];const col=add(figma.createAutoLayout('VERTICAL'),e[0],row);col.fills=[];col.itemSpacing=2;col.resize(89,1);col.counterAxisSizingMode='FIXED';col.primaryAxisSizingMode='AUTO';text(e[0],0,0,89,9.5,C.gold,'Noto Serif SC',col);text(e[1],0,0,89,7.6,C.muted,'Noto Sans SC',col);}}
figma.viewport.scrollAndZoomIntoView([wrap]);
return {createdNodeIds:created,mutatedNodeIds:affected,sectionId:wrap.id,parentId:p.id,bounds:{x:wrap.x,y:wrap.y,w:wrap.width,h:wrap.height},legendBottom:grid.y+grid.height};
