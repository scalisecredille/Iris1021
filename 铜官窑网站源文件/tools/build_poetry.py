"""Build static HTML from the local, verified photo catalog."""
from pathlib import Path
import json
ROOT = Path(__file__).resolve().parents[1]
items = json.loads((ROOT/'images/poetry/extracted/catalog.json').read_text(encoding='utf-8'))
cards = ''
for index, item in enumerate(items):
    ident = item['id']
    featured = ' artifact--featured' if ident == 'museum' else ''
    cards += f'''
            <button class="artifact{featured}" type="button" data-artifact="{ident}" aria-label="探索并提取{item['name']}的题字" aria-pressed="false">
                <span class="artifact__number">0{index+1} / {item['code']}</span>
                <span class="artifact__stage">
                    <img class="artifact__body" src="images/poetry/extracted/{ident}-vessel.png" alt="{item['name']}，原照片去背景">
                    <img class="artifact__lit" src="images/poetry/extracted/{ident}-vessel.png" alt="">
                    <img class="artifact__inscription" src="images/poetry/extracted/{ident}-gold-aligned.png" alt="">
                    <span class="artifact__hint">发现诗文纹<span>点击提取 ↗</span></span>
                </span>
                <span class="artifact__plinth"><span>{item['name']}</span><small>POETIC INSCRIPTION</small></span>
            </button>'''

section = '''    <!-- 诗词纹数字展厅：Flex 主布局，独立 PNG 题字层与原生 JavaScript 交互 -->
    <section class="poetry-hall" id="poetic-inscriptions" lang="zh-CN" aria-labelledby="inscription-title">
        <div class="hall-atmosphere" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <nav class="hall-nav" aria-label="诗词纹展厅导航">
            <a class="hall-brand" href="index.html"><span class="hall-brand__seal">诗</span><span>铜 官 窑<small>TONGGUAN KILN</small></span></a>
            <div class="hall-nav__links">
                <a href="#poetry-explore">探索 <span>EXPLORE</span></a>
                <a href="#poetry-extraction">纹样 <span>PATTERNS</span></a>
                <button type="button" data-open-collection>收藏 <span>COLLECTION · <b data-collection-count>0</b></span></button>
            </div>
        </nav>

        <header class="hall-intro">
            <div class="hall-intro__number">03<span></span></div>
            <div class="hall-intro__copy">
                <h2 id="inscription-title">诗词纹</h2>
                <p class="hall-eyebrow">POETIC INSCRIPTION</p>
                <p class="hall-intro__description">唐人将诗意写入瓷器，<br>让器物成为流动的文学。</p>
                <p class="hall-intro__english">Poetry written on ceramics,<br>carrying memories across a thousand years.</p>
            </div>
            <p class="hall-motto">一器一诗<br>字里行间<br>是生活的风雅。<small>A VERSE ON A VESSEL<br>A VOICE THROUGH TIME</small></p>
        </header>

        <div class="hall-explore" id="poetry-explore">
            <p class="hall-explore__instruction"><span class="hall-light-dot"></span>移动光束，寻找器物上的诗意 <span>/ HOVER TO DISCOVER · CLICK TO EXTRACT</span></p>
            <div class="hall-artifacts">'''+cards+'''
            </div>
            <p class="hall-source-note">展示编号为本站索引；后两件为同一诗文壶的不同视角。题字由原照片像素分离，未补写缺失笔画。</p>
        </div>

        <section class="extraction" id="poetry-extraction" aria-labelledby="extraction-title">
            <div class="extraction__guide">
                <p class="hall-eyebrow">THE DIGITAL ARCHIVE</p>
                <h3 id="extraction-title">唤醒器上诗</h3>
                <p class="extraction__subtitle">PATTERN EXTRACTION</p>
                <ol class="extraction__steps">
                    <li class="is-current" data-step="explore">01 <span>探索器物</span></li>
                    <li data-step="discover">02 <span>发现笔迹</span></li>
                    <li data-step="extract">03 <span>提取纹样</span></li>
                    <li data-step="detail">04 <span>细节观察</span></li>
                    <li data-step="save">05 <span>收藏纹样</span></li>
                </ol>
                <p class="extraction__status" role="status" aria-live="polite">将鼠标移到器物上，或用 Tab 选中后按 Enter。</p>
            </div>

            <div class="extraction__object">
                <span class="archive-code" data-selected-code>PT-003</span>
                <img data-selected-vessel src="images/poetry/extracted/museum-vessel.png" alt="馆藏诗文执壶">
                <h4 data-selected-name>馆藏诗文执壶</h4>
                <a class="hall-text-link" data-source-link href="images/poetry/ewer-museum.jpg">查看原始照片 ↗</a>
            </div>

            <div class="extraction__pattern">
                <div class="pattern-controls" aria-label="题字显示方式">
                    <button type="button" data-pattern-mode="gold" aria-pressed="true">金色显纹</button>
                    <button type="button" data-pattern-mode="ink" aria-pressed="false">原色笔迹</button>
                </div>
                <div class="pattern-scan" data-pattern-scan>
                    <span class="pattern-scan__corner pattern-scan__corner--tl"></span>
                    <span class="pattern-scan__corner pattern-scan__corner--br"></span>
                    <p class="pattern-scan__empty">等待唤醒<span>选择上方器物，提取真实题字</span></p>
                    <img data-extracted-pattern alt="所选器物的透明题字纹样" hidden>
                    <span class="pattern-scan__line" aria-hidden="true"></span>
                </div>
                <p class="pattern-provenance">PHOTO-DERIVED · 原像素分离<span>保留缺笔与磨损，不生成诗句</span></p>
                <div class="archive-actions">
                    <button class="archive-action" type="button" data-save-pattern disabled><span>＋ 收藏纹样</span><small>SAVE PATTERN</small></button>
                    <a class="archive-action" data-download hidden download><span>↓ 下载透明纹样</span><small>TRANSPARENT PNG</small></a>
                </div>
            </div>

            <div class="extraction__detail">
                <h4>高清纹样展示 <span>↗</span></h4>
                <p class="hall-eyebrow">PATTERN DETAILS</p>
                <button class="detail-photo" type="button" data-open-detail aria-label="放大查看原照片中的笔触和釉面">
                    <img data-detail-photo src="images/poetry/extracted/museum-detail.jpg" alt="馆藏诗文执壶题字局部原图">
                    <span>＋ 数字放大镜</span>
                </button>
                <div class="detail-labels"><span>笔触 / BRUSHWORK</span><span>釉面 / GLAZE</span></div>
                <h5>器物色谱</h5>
                <div class="color-swatches" data-color-swatches></div>
                <p class="hall-source-note">从所选照片的题字区域取色。釉面裂纹与光影可能残留于提取结果，可对照原图。</p>
            </div>
        </section>

        <footer class="hall-footer"><a href="index.html">← 返回首页</a><p>从器物中，唤醒千年诗意。</p><button type="button" data-open-collection>我的纹样档案 ↗</button></footer>
        <noscript><p>请开启 JavaScript 以使用光束、题字提取和收藏功能。仍可点击“查看原始照片”浏览素材。</p></noscript>

        <dialog class="hall-dialog" data-detail-dialog aria-labelledby="microscope-title">
            <div class="hall-dialog__header"><div><p class="hall-eyebrow">DIGITAL MICROSCOPE</p><h3 id="microscope-title">笔触与釉面 · 原像素观察</h3></div><button type="button" data-close-dialog aria-label="关闭放大镜">×</button></div>
            <label class="microscope-control">放大倍率 <input type="range" min="1" max="4" step="0.25" value="1" data-zoom><output data-zoom-value>1×</output></label>
            <div class="microscope-view"><img data-zoom-image src="images/poetry/extracted/museum-detail.jpg" alt="原始题字区域，可滚动查看放大细节"></div>
            <p class="hall-source-note">放大原始照片，不以 AI 补绘细节。放大后可滚动观察。</p>
        </dialog>
        <dialog class="hall-dialog" data-collection-dialog aria-labelledby="collection-title">
            <div class="hall-dialog__header"><div><p class="hall-eyebrow">YOUR PERSONAL ARCHIVE</p><h3 id="collection-title">我的纹样档案</h3></div><button type="button" data-close-dialog aria-label="关闭收藏">×</button></div>
            <p class="hall-source-note">收藏保存在当前浏览器中；也可以下载透明 PNG 留存。</p>
            <div class="collection-list" data-collection-list></div>
        </dialog>
    </section>
'''
standalone = '''<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="从铜官窑真实器物照片中探索、提取与收藏诗文纹样。">
    <title>诗词纹数字展厅 · 铜官窑</title>
    <link rel="stylesheet" href="poetry-interactive.css">
    <script src="poetry-interactive.js" defer></script>
</head>
<body class="poetry-body">
    <main>
'''+section.replace('<h2 id="inscription-title">诗词纹</h2>','<h1 id="inscription-title">诗词纹</h1>')+'''    </main>
</body>
</html>
'''
(ROOT/'poetry.html').write_text(standalone,encoding='utf-8')
p=ROOT/'index.html'
text=p.read_text(encoding='utf-8')
marker = '    <!-- 诗词纹数字展厅：' if '    <!-- 诗词纹数字展厅：' in text else '    <!-- 诗词纹专题：'
start=text.index(marker)
end=text.index('    <section class="patterns"',start)
text=text[:start]+section+text[end:]
text=text.replace('<link rel="stylesheet" href="poetry.css">','<link rel="stylesheet" href="poetry-interactive.css">\n  <script src="poetry-interactive.js" defer></script>')
p.write_text(text,encoding='utf-8')
print('Rebuilt standalone page and homepage section.')
