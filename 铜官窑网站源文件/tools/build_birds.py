from pathlib import Path
import re,json,shutil
root=Path.cwd(); site=root/'铜官窑网站源文件'; old=root/'铜官窑网站2'
if 'id="flower-bird"' in (site/'index.html').read_text(encoding='utf-8'):
    raise SystemExit('Bird gallery already exists; edit the HTML directly instead of adding it twice.')
# 补齐原网站分散在另一文件夹中的诗词纹依赖。
shutil.copytree(old/'images'/'poetry',site/'images'/'poetry',dirs_exist_ok=True)
shutil.copy2(old/'poetry-interactive.css',site/'poetry-interactive.css')
js=(old/'poetry-interactive.js').read_text(encoding='utf-8')
js=js.replace("(() => {\n    const hall = document.querySelector('.poetry-hall');\n    if (!hall) return;", "// 两个展厅共用同一套交互；所有查询限定在各自展厅内。\ndocument.querySelectorAll('.poetry-hall').forEach(hall => {")
a=js.index('    const catalog = [');b=js.index("    const layerPath",a)
js=js[:a]+'''    const catalog = JSON.parse(hall.querySelector('.gallery-data').textContent);
    const photoPath = hall.dataset.photos;
    const storageKey = hall.dataset.collection;
'''+js[b:]
js=js.replace("'tongguan-poetry-collection'",'storageKey').replace('let selected = catalog[2];','let selected = catalog[0];')
js=js.replace('})();','});')
for a,b in [('诗文纹','纹饰'),('题字','纹饰'),('笔迹','纹饰'),('字迹','纹饰')]:js=js.replace(a,b)
(site/'poetry-interactive.js').write_text(js,encoding='utf-8')
page=(site/'index.html').read_text(encoding='utf-8')
start=page.index('    <!-- 诗词纹数字展厅')
end=page.index('    <section class="patterns"',start)
poetry=page[start:end]
poetry=re.sub(r'        <div class="hall-atmosphere".*?</div>\n','',poetry)
records=json.loads((site/'images'/'birds'/'extracted'/'catalog.json').read_text(encoding='utf-8'))
bird=poetry
# 替换展厅唯一 ID，避免弹窗、链接和标题互相干扰。
ids=re.findall(r'\bid="([^"]+)"',bird)
for ident in sorted(ids,key=len,reverse=True):bird=bird.replace('"'+ident+'"','"bf-'+ident+'"').replace('#'+ident+'"','#bf-'+ident+'"')
bird=bird.replace('bf-poetic-inscriptions','flower-bird')
first=bird.index('            <button class="artifact')
last=bird.index('            </div>\n            <p class="hall-source-note">',first)
buttons=''
for i,item in enumerate(records):
    ident=item['id']; name=item['name'];featured=' artifact--featured' if i==0 else ''
    buttons+=f'''            <button class="artifact{featured}" type="button" data-artifact="{ident}" aria-label="探索并提取{name}的纹饰" aria-pressed="false">
                <span class="artifact__number">0{i+1} / {item['code']}</span>
                <span class="artifact__stage">
                    <img class="artifact__body" src="images/birds/extracted/{ident}-vessel.png" alt="{name}，原照片去背景">
                    <img class="artifact__lit" src="images/birds/extracted/{ident}-vessel.png" alt="">
                    <img class="artifact__inscription" src="images/birds/extracted/{ident}-gold-aligned.png" alt="">
                    <span class="artifact__hint">发现器上纹饰<span>点击提取 ↗</span></span>
                </span>
                <span class="artifact__plinth"><span>{name}</span><small>BIRD & FLOWER PATTERN</small></span>
            </button>
'''
bird=bird[:first]+buttons+bird[last:]
for a,b in [('诗词纹','花鸟纹'),('诗文纹','花鸟纹'),('POETIC INSCRIPTION','BIRD & FLOWER'),('唤醒器上诗','发现器上生机'),('题字','纹饰'),('笔迹','纹饰'),('原字迹','原纹饰'),('诗意','生机'),('未补写缺失笔画','保留原有纹饰'),('不生成诗句','不重绘纹饰'),('保留缺笔与磨损','保留原纹与磨损')]:bird=bird.replace(a,b)
bird=bird.replace('唐人将诗意写入瓷器，','唐人将花鸟绘入瓷器，').replace('唐人将生机写入瓷器，','唐人将花鸟绘入瓷器，').replace('让器物成为流动的文学。','让自然在釉色之间停留。')
bird=bird.replace('Poetry written on ceramics,<br>carrying memories across a thousand years.','Birds and flowers painted on clay,<br>bringing nature into everyday life.')
bird=bird.replace('一器一诗<br>字里行间<br>是生活的风雅。','一花一鸟<br>釉色之间<br>是自然的生机。').replace('A VERSE ON A VESSEL<br>A VOICE THROUGH TIME','NATURE ON A VESSEL<br>COLOUR THROUGH TIME')
bird=bird.replace('03<span></span>','01<span></span>').replace('>诗</span>','>花</span>')
bird=bird.replace('展示编号为本站索引；后两件为同一诗文壶的不同视角。纹饰由原照片像素分离，保留原有纹饰。','展示编号为本站索引。除花鸟与花叶纹外，另展示所提供的云纹罐与鱼纹盘，名称按照片纹饰标注。')
bird=bird.replace('images/poetry/extracted/museum','images/birds/extracted/bird-ewer').replace('images/poetry/ewer-museum.jpg','images/birds/bird-ewer.jpg').replace('馆藏诗文执壶','花鸟纹执壶').replace('PT-003','BF-001')
bird=bird.replace('移动光束，寻找器物上的生机','移动光束，发现器物上的花鸟与彩绘')
bird=bird.replace('初始题字','初始纹饰')
# 顶部与底部都可往返两个展厅，不重载页面，不清空当前结果。
def configure(block,kind,data):
    isbird=kind=='birds'; ident='flower-bird' if isbird else 'poetic-inscriptions'
    block=block.replace('id="'+ident+'"','id="'+ident+'" data-photos="images/'+kind+'/" data-collection="tongguan-'+('birds' if isbird else 'poetry')+'-collection"',1)
    switch='''        <nav class="gallery-switch" aria-label="选择纹饰展厅">
            <a href="#poetic-inscriptions"%s>02 诗词纹展厅</a>
            <a href="#flower-bird"%s>01 花鸟纹展厅</a>
        </nav>
'''%('' if isbird else ' aria-current="location"',' aria-current="location"' if isbird else '')
    pos=block.index('        <nav class="hall-nav"'); block=block[:pos]+switch+block[pos:]
    block=block.replace('<footer class="hall-footer">','<footer class="hall-footer"><a href="'+('#poetic-inscriptions' if isbird else '#flower-bird')+'">'+('← 切换诗词纹' if isbird else '切换花鸟纹 →')+'</a>')
    pos=block.rfind('    </section>')
    block=block[:pos]+'        <script type="application/json" class="gallery-data">'+json.dumps(data,ensure_ascii=False)+'</script>\n'+block[pos:]
    return block
pc=json.loads((site/'images'/'poetry'/'extracted'/'catalog.json').read_text(encoding='utf-8'))
poetry=configure(poetry,'poetry',pc);bird=configure(bird,'birds',records)
page=page[:start]+poetry+'\n'+bird+page[end:]
page=page.replace('href="#bird"','href="#flower-bird"')
# 花鸟卡片由原弹窗按钮改为展厅入口，原版首屏视觉保持。
page=re.sub(r'<button class="pattern-card" type="button" data-detail="bird">(.*?)</button>',r'<a class="pattern-card" href="#flower-bird">\1</a>',page,flags=re.S)
page=page.replace('</head>','  <link rel="stylesheet" href="gallery-switch.css">\n</head>')
(site/'index.html').write_text(page,encoding='utf-8')
for name,block in [('poetry',poetry),('birds',bird)]:
    block=block.replace('href="#poetic-inscriptions"','href="index.html#poetic-inscriptions"').replace('href="#flower-bird"','href="index.html#flower-bird"')
    doc='<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>'+('花鸟纹' if name=='birds' else '诗词纹')+'数字展厅 · 铜官窑</title>\n<link rel="stylesheet" href="poetry-interactive.css">\n<link rel="stylesheet" href="gallery-switch.css">\n<script src="poetry-interactive.js" defer></script>\n</head>\n<body class="poetry-body"><main>\n'+block+'\n</main></body></html>'
    (site/(name+'.html')).write_text(doc,encoding='utf-8')
print('Updated source index.html, shared gallery script and two gallery pages.')

