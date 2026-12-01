from pathlib import Path
import re,json,shutil,hashlib,zipfile
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
base=Path(__file__).resolve().parent.parent
source=Path('C:/Users/LinJiachun/Desktop/完整版')
stage=base/'Cloudflare上传版'
stage.mkdir(exist_ok=True)
manifest=json.loads((source/'cloudinary-upload-manifest.json').read_text(encoding='utf-8-sig'))
texts={}
for p in source.iterdir():
    if p.suffix in ['.html','.css','.js'] and p.name!='cloudinary-images.js':
        s=p.read_text(encoding='utf-8-sig')
        for item in manifest: s=s.replace(item['cloudinary_url'],item['local_path'])
        s=s.replace('<link rel="preconnect" href="https://res.cloudinary.com">','')
        s=s.replace('cloudinary-images.js','image-paths.js')
        texts[p.name]=s
texts['image-paths.js']='// Assets are served alongside the website on Cloudflare Pages.\nwindow.tongguanImage = function (path) { return path; };\n'
needed=set()
for s in texts.values():
    needed.update(re.findall(r'(?:assets|images)/[^\s\"\'<>`]+?\.(?:webp|png|jpg)',s))
# Include every filename assembled dynamically by the two gallery scripts.
for group in ['poetry','birds']:
    for m in re.finditer(r'<script type="application/json" class="gallery-data">(.*?)</script>',texts['poetry.html' if group=='poetry' else 'birds.html'],re.S):
        for item in json.loads(m.group(1)):
            needed.add(f'images/{group}/'+item['source'])
            for suffix in ['vessel','detail','gold','ink','gold-aligned']:
                needed.add(f'images/{group}/extracted/{item["id"]}-{suffix}.webp')
            needed.add(f'images/{group}/refined/{item["id"]}.png')
for asset_id in re.findall(r"'([a-f0-9]{40})'",texts['script.js']):needed.add('assets/'+asset_id+'.webp')
needed={rel for rel in needed if '${' not in rel}
for rel in sorted(needed):
    assert (source/rel).is_file(), rel
    dst=stage/rel;dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(source/rel,dst)
for name,s in texts.items():
    if name.endswith('.html'):
        s=re.sub(r'(href=")([^"/]+\.css)([^" ]*")',r'\1css/\2\3',s)
        s=re.sub(r'(src=")([^"/]+\.js)([^" ]*")',r'\1js/\2\3',s)
        dest=stage/name
    elif name.endswith('.css'):
        s=re.sub(r'url\(["\']?((?:assets|images)/)',r'url("../\1',s)
        dest=stage/'css'/name
    else: dest=stage/'js'/name
    dest.parent.mkdir(exist_ok=True);dest.write_text(s,encoding='utf-8')
# Validate all local HTML and CSS resource references and internal anchors.
class Links(HTMLParser):
    def __init__(self):super().__init__();self.refs=[];self.ids=set()
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.add(a['id'])
        for key in ['src','href','srcset']:
            if a.get(key):self.refs.append(a[key])
for p in stage.glob('*.html'):
    parser=Links();parser.feed(p.read_text(encoding='utf-8'))
    for ref in parser.refs:
        u=urlsplit(ref)
        if u.scheme or u.netloc:continue
        if u.path:assert (p.parent/unquote(u.path)).is_file(),(p.name,ref)
        elif u.fragment:assert u.fragment in parser.ids,(p.name,ref)
for p in (stage/'css').glob('*.css'):
    for ref in re.findall(r'url\(["\']?([^\)"\']+)',p.read_text(encoding='utf-8')):
        assert (p.parent/ref).is_file(),(p.name,ref)
files=[p for p in stage.rglob('*') if p.is_file()]
assert len(files)<1000
assert all(p.stat().st_size<25*1024*1024 for p in files)
hashes={};duplicates=[]
for p in files:
    h=hashlib.sha256(p.read_bytes()).hexdigest()
    if h in hashes:duplicates.append([str(hashes[h].relative_to(stage)),str(p.relative_to(stage))])
    else:hashes[h]=p
report={'files':len(files),'images':len(needed),'total_bytes':sum(p.stat().st_size for p in files),'max_file_bytes':max(p.stat().st_size for p in files),'identical_files':duplicates,'all_local_references_valid':True,'removed_from_original':[str(p.relative_to(source)) for p in source.rglob('*') if p.is_file() and not (stage/p.relative_to(source)).exists()]}
(base/'Cloudflare整理报告.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
with zipfile.ZipFile(base/'Cloudflare直接上传.zip','w',zipfile.ZIP_DEFLATED) as z:
    for p in files:z.write(p,p.relative_to(stage))
print(json.dumps(report,ensure_ascii=False))
