from pathlib import Path
import re, shutil, json
root=Path.cwd()
out=root/'合并版制作'
(out/'css').mkdir(parents=True,exist_ok=True)
(out/'js').mkdir(exist_ok=True)
(out/'images'/'home').mkdir(parents=True,exist_ok=True)
source=root/'铜官窑网站源文件'
poetry=root/'铜官窑网站2'
# 仅复制网页需要的图片，不带入旧压缩包与制作工具。
for f in (source/'assets').glob('*.webp'):
    shutil.copy2(f,out/'images'/'home'/f.name)
photos=out/'images'/'poetry'
(photos/'extracted').mkdir(parents=True,exist_ok=True)
catalog=json.loads((poetry/'images'/'poetry'/'extracted'/'catalog.json').read_text(encoding='utf-8'))
for item in catalog:
    shutil.copy2(poetry/'images'/'poetry'/item['source'],photos/item['source'])
    for suffix in ['vessel.png','gold-aligned.png','ink-aligned.png','gold.png','ink.png','detail.jpg']:
        name=item['id']+'-'+suffix
        shutil.copy2(poetry/'images'/'poetry'/'extracted'/name,photos/'extracted'/name)
html=(poetry/'poetry.html').read_text(encoding='utf-8')
hall=html[html.index('    <!-- 诗词纹数字展厅'):html.index('    </main>')]
hall=hall.replace('<h1 id="inscription-title">','<h2 id="inscription-title">').replace('诗词纹</h1>','诗词纹</h2>')
hall=hall.replace('href="index.html"','href="#top"')
hall=re.sub(r'        <div class="hall-atmosphere".*?</div>\n','',hall)
css=(poetry/'poetry-interactive.css').read_text(encoding='utf-8').replace('url("assets/','url("../images/home/')
(out/'css'/'poetry.css').write_text(css,encoding='utf-8')
shutil.copy2(poetry/'poetry-interactive.js',out/'js'/'poetry.js')
cards=[
('bird','花鸟纹','847e435c0c171e6feef356123be112d73661df54','花枝、叶片与飞鸟相互呼应，展现自然之美。'),
('poetic-inscriptions','诗词纹','310fd23bd6ce5f503b23599e6a365b22d2e27dfe','文字落在器物上，留下书写的笔触与生活的诗意。'),
('figure','人物纹','f913272b7f965457126927bc05f262e140fec89e','从人物的姿态、衣饰和画面组合中观察故事。'),
('geometric','几何纹','acb7f5d82e46e3b22746afa0fcbac36224fa10cb','重复的线条与回旋的形状，构成装饰的节奏。'),
('vessel','器物纹','2735dd2f35d316ca51ec2d0f419ef556f5561979','欣赏器形与纹饰之间的配合。')]
exhibits=[('花鸟专题展厅','9e0543b3a72a604967e576e8a348e83d5467e6fe','观察花鸟纹饰在数字展厅中的呈现。'),('动物纹样图解','10f48e5e0a64f3fb1c13683b79ce612953717fc7','从动物轮廓和装饰线条中认识纹样。'),('纹样提取图解','7dea2f644cc13253919f977cb68df1aaf843ae01','从器物照片出发，观察纹样的轮廓和色彩。'),('展厅空间陈列','bb9d6415966e0b0c6fcf92502289564c8571cebf','查看展板、器物与灯光组成的陈列空间。'),('人物纹样分析','d4556a4eb4d6c186bc91519c4a4713815d2f9570','结合图解，观察人物纹样的构图细节。')]
head='''<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>铜官窑 · 纹饰数字展厅</title>
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/poetry.css">
    <script src="js/poetry.js" defer></script>
</head>
<body>
    <!-- 顶部导航：用 Flex 横向排列 -->
    <header class="site-header" id="top">
        <a class="brand" href="#top">
            <img src="images/home/b1d980959c1f47bddfdd13e23e23f85b6bb246f7.webp" alt="铜官窑标志">
            <span>铜官窑 · 纹饰数字展厅</span>
        </a>
        <nav class="site-nav" aria-label="网站导航">
            <a href="#top">首页</a>
            <a href="#poetic-inscriptions">诗词纹展厅</a>
            <a href="#patterns">五类纹饰</a>
            <a href="#exhibitions">专题展示</a>
        </nav>
    </header>
    <main>
        <!-- 首页：文字和背景图片组成一个简单模块 -->
        <section class="hero">
            <p>TONGGUAN KILN</p>
            <h1>从器物中<br>读懂铜官窑纹饰</h1>
            <p>循着花鸟、诗文与器物，走进铜官窑的纹饰世界。</p>
            <a class="link-button" href="#poetic-inscriptions">探索诗词纹 ↓</a>
        </section>
'''
body='''        <!-- 五类纹饰：卡片使用 Flex 换行排列 -->
        <section class="content" id="patterns">
            <p class="english">PATTERN GALLERY</p>
            <h2>选择你的纹饰</h2>
            <p>从不同的纹饰中，观察铜官窑的线条、色彩与故事。</p>
            <div class="card-list">
'''
for key,title,img,desc in cards:
    ident='' if key=='poetic-inscriptions' else f' id="{key}"'
    link='#poetic-inscriptions' if key=='poetic-inscriptions' else f'images/home/{img}.webp'
    body+=f'''                <article class="card"{ident}>
                    <a href="{link}"><img src="images/home/{img}.webp" alt="{title}展示图" loading="lazy"></a>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                    <a class="text-link" href="{link}">{'进入诗词纹展厅' if key=='poetic-inscriptions' else '查看展示图'} →</a>
                </article>
'''
body+='''            </div>
        </section>
        <!-- 专题展示：点击图片可直接查看大图 -->
        <section class="content special" id="exhibitions">
            <p class="english">SPECIAL EXHIBITIONS</p>
            <h2>专题展示</h2>
            <div class="card-list">
'''
for title,img,desc in exhibits:
    body+=f'''                <article class="card">
                    <a href="images/home/{img}.webp"><img src="images/home/{img}.webp" alt="{title}" loading="lazy"></a>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                </article>
'''
body+='''            </div>
        </section>
    </main>
    <footer class="site-footer">
        <img src="images/home/be3d156fb2dfe89731e4189d49645105a946ca11.webp" alt="从窑火到海洋，铜官窑连接世界" loading="lazy">
        <p>铜官窑纹饰数字展厅 · 从器物中唤醒千年诗意</p>
        <a href="#top">返回顶部 ↑</a>
    </footer>
</body>
</html>
'''
(out/'index.html').write_text(head+hall+body,encoding='utf-8')
# 单独展厅保留一个可直接进入的页面，与首页属于同一网站。
html=html.replace('href="poetry-interactive.css"','href="css/style.css">\n    <link rel="stylesheet" href="css/poetry.css"').replace('src="poetry-interactive.js"','src="js/poetry.js"')
html=re.sub(r'        <div class="hall-atmosphere".*?</div>\n','',html)
(out/'poetry.html').write_text(html,encoding='utf-8')
print('已生成合并网页：',out)
