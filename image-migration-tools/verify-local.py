from pathlib import Path
import json, re
from PIL import Image
root = Path(__file__).resolve().parent.parent / '铜官窑网站源文件'
errors = []
checked = set()
for file in root.iterdir():
    if file.suffix not in ('.html', '.css', '.js'): continue
    text = file.read_text(encoding='utf-8')
    if re.search(r'\.(?:jpg|jpeg|png)\b', text, re.I): errors.append(f'{file.name}: legacy image reference')
    checked.update(re.findall(r'(?:assets|images)/[\w/(). -]+\.webp', text))
    if file.suffix == '.html':
        for prefix, body in re.findall(r'data-photos="([^"]+)"[\s\S]*?<script type="application/json" class="gallery-data">(.*?)</script>', text):
            for item in json.loads(body):
                checked.add(prefix + item['source'])
                for suffix in ['vessel','gold','ink','gold-aligned','detail']:
                    checked.add(prefix + 'extracted/' + item['id'] + '-' + suffix + '.webp')
for rel in sorted(checked):
    try:
        with Image.open(root / rel) as img:
            img.load()
            if img.format != 'WEBP': errors.append(rel + ': wrong format')
    except Exception as e: errors.append(rel + ': ' + str(e))
result = {'unique_references_checked':len(checked), 'errors':errors}
(Path(__file__).parent/'local-validation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(result, ensure_ascii=False))
raise SystemExit(bool(errors))
