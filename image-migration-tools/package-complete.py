from pathlib import Path
import json, shutil, zipfile
workspace = Path(__file__).resolve().parent.parent
source = workspace / '铜官窑网站源文件'
stage = workspace / '完整版-交付'
stage.mkdir(exist_ok=True)
pages = ['index.html','poetry.html','birds.html']
for name in pages:
    p = source / name
    text=p.read_text(encoding='utf-8')
    if 'href="brightness.css"' not in text:
        text=text.replace('</head>', '<link rel="stylesheet" href="brightness.css">\n</head>')
        p.write_text(text,encoding='utf-8')
files=pages+['index.css','poetry-interactive.css','gallery-switch.css','brightness.css','responsive.css','script.js','poetry-interactive.js','cloudinary-images.js']
manifest=json.loads((source/'cloudinary-upload-manifest.json').read_text(encoding='utf-8'))
for name in files:
    shutil.copy2(source/name,stage/name)
for item in manifest:
    target=stage/item['local_path']
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(source/item['local_path'],target)
shutil.copy2(source/'cloudinary-upload-manifest.json',stage/'cloudinary-upload-manifest.json')
shutil.copy2(source/'assets/hero-mobile.png', stage/'assets/hero-mobile.png')
if (source/'纹饰修饰说明.md').exists():
    shutil.copy2(source/'纹饰修饰说明.md',stage/'纹饰修饰说明.md')
    shutil.copy2(source/'纹饰修饰透明PNG合集.zip',stage/'纹饰修饰透明PNG合集.zip')
for group in ['poetry','birds']:
    refined=source/'images'/group/'refined'
    if refined.exists():
        shutil.copytree(refined,stage/'images'/group/'refined',dirs_exist_ok=True)
# An offline entry uses the same WebP files; no duplicated images in the package.
offline=stage/'离线版'
offline.mkdir(exist_ok=True)
for name in files:
    text=(stage/name).read_text(encoding='utf-8')
    for item in manifest:
        text=text.replace(item['cloudinary_url'],'../'+item['local_path'])
    text=text.replace('<link rel="preconnect" href="https://res.cloudinary.com">','')
    text=text.replace('srcset="assets/hero-mobile.png"', 'srcset="../assets/hero-mobile.png"')
    text=text.replace('data-refined="images/', 'data-refined="../images/')
    (offline/name).write_text(text,encoding='utf-8')
(stage/'打开网站说明.txt').write_text('''铜官窑网站完整版 · 明亮暖金版

1. 联网版：双击本文件夹的 index.html，图片优先从 Cloudinary 加载。
2. 离线版：双击“离线版/index.html”，全部图片使用本文件夹的 WebP，断网也可浏览。
3. 对外部署：上传本文件夹的所有文件，保留 assets、images 等目录结构。
4. 修改亮度：brightness.css 集中管理背景提亮、展厅底色和器物亮度。
5. 必要资源：3 个 HTML 页面、5 个 CSS、3 个 JavaScript、102 张 WebP，以及手机首屏竖图 PNG。
6. cloudinary-upload-manifest.json 保存图片链接和校验信息。

7. responsive.css 管理响应式布局，手机首屏通过 picture 自动选择 assets/hero-mobile.png。
请保留完整目录，不能只发送 index.html。无需安装依赖，不包含转换工具。
''',encoding='utf-8-sig')
archive=workspace/'铜官窑网站完整版.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
    for p in stage.rglob('*'):
        if p.is_file(): z.write(p,Path('完整版')/p.relative_to(stage))
print(json.dumps({'files':sum(p.is_file() for p in stage.rglob('*')),'webp':len(manifest),'zip_bytes':archive.stat().st_size,'stage':str(stage)},ensure_ascii=False))
