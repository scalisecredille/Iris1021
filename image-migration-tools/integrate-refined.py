from pathlib import Path
import re
root=Path(__file__).resolve().parent.parent/'铜官窑网站源文件'
for name in ['index.html','poetry.html','birds.html']:
    p=root/name
    s=p.read_text(encoding='utf-8')
    for group in ['birds','poetry']:
        s=s.replace(f'data-photos="images/{group}/"',f'data-photos="images/{group}/" data-refined="images/{group}/refined/"')
    s=s.replace('data-pattern-mode="gold" aria-pressed="true"','data-pattern-mode="gold" aria-pressed="false"')
    s=s.replace('<button type="button" data-pattern-mode="gold"', '<button type="button" data-pattern-mode="refined" aria-pressed="true">修饰设计版</button>\n                    <button type="button" data-pattern-mode="gold"')
    s=re.sub(r'<p class="pattern-provenance">.*?</p>', '<p class="pattern-provenance">AI-REFINED · 修饰设计版<span>基于原纹饰清理与矫正，供二次设计；非文物原貌复原。可切换原提取对照。</span></p>',s)
    s=s.replace('题字由原照片像素分离，未补写缺失笔画。','提供原照片提取与 AI 修饰设计版；设计版中的字形请对照原图使用。')
    p.write_text(s,encoding='utf-8')
css=root/'responsive.css'
with css.open('a',encoding='utf-8') as f:
    f.write('\n/* Keep the additional design/original comparison controls usable on phones. */\n.pattern-modes { flex-wrap: wrap; }\n')
