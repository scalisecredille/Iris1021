from pathlib import Path
import re, shutil

root = Path(__file__).resolve().parent.parent / '铜官窑网站源文件'
backup = root.parent / '图片替换前代码备份'
backup.mkdir(exist_ok=True)
for file in root.iterdir():
    if file.suffix not in ('.html', '.css', '.js'):
        continue
    if not (backup / file.name).exists():
        shutil.copy2(file, backup / file.name)
    text = file.read_text(encoding='utf-8')
    text = re.sub(r'\.(?:png|jpe?g)\b', '.webp', text, flags=re.I)
    text = text.replace('PNG', 'WebP')
    if file.suffix == '.html':
        text = text.replace('<script src="poetry-interactive.js"', '<script src="cloudinary-images.js" defer></script>\n  <script src="poetry-interactive.js"')
    if file.name == 'poetry-interactive.js':
        replacements = [
          "layerPath + selected.id + '-' + mode + '.webp'",
          "layerPath + item.id + '-vessel.webp'",
          "photoPath + item.source",
          "layerPath + item.id + '-detail.webp'",
          "layerPath + item.id + '-gold-aligned.webp'",
          "layerPath + id + '-gold.webp'",
          "layerPath + id + '-ink.webp'",
          "layerPath + selected.id + '-detail.webp'",
        ]
        for expr in replacements:
            text = text.replace('= ' + expr + ';', '= window.tongguanImage(' + expr + ');')
    if file.name == 'script.js':
        text = text.replace('preview.src = `assets/${image}.webp`;', 'preview.src = window.tongguanImage(`assets/${image}.webp`);')
    file.write_text(text, encoding='utf-8')
(root / 'cloudinary-images.js').write_text('''// Verified Cloudinary URLs are filled after upload. Local WebP remains a fallback.
window.TONGGUAN_IMAGE_URLS = {};
window.tongguanImage = function (path) {
  return window.TONGGUAN_IMAGE_URLS[path] || path;
};
''', encoding='utf-8')
print('Updated HTML, CSS and dynamic image paths to WebP; original code backed up.')
