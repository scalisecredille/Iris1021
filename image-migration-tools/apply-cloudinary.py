from pathlib import Path
import json, re, shutil

tools = Path(__file__).resolve().parent
root = tools.parent / '铜官窑网站源文件'
records = json.loads((tools / 'verified-cloudinary.json').read_text(encoding='utf-8'))
assert len(records) == 102 and all(r.get('verified') for r in records), 'All 102 URLs must pass verification first'
mapping = {r['local_path']:r['cloudinary_url'] for r in records}
backup = tools.parent / 'Cloudinary替换前代码备份'
backup.mkdir(exist_ok=True)
changes = {}
for file in root.iterdir():
    if file.suffix not in ('.html','.css','.js'): continue
    if not (backup/file.name).exists(): shutil.copy2(file, backup/file.name)
    if file.name == 'cloudinary-images.js': continue
    text = file.read_text(encoding='utf-8')
    count = 0
    # Static references only. Dynamic gallery paths are resolved through the shared map.
    for local,url in mapping.items():
        count += text.count(local)
        text=text.replace(local,url)
    if file.suffix=='.html' and 'rel="preconnect"' not in text:
        text=text.replace('</head>','<link rel="preconnect" href="https://res.cloudinary.com">\n</head>')
    file.write_text(text,encoding='utf-8')
    changes[file.name]=count
script = '''// Cloudinary WebP URLs verified against the local upload files (SHA-256).
window.TONGGUAN_IMAGE_URLS = __MAP__;
window.tongguanImage = function (path) {
  return window.TONGGUAN_IMAGE_URLS[path] || path;
};

// Keep the original local WebP available when a CDN image cannot be loaded.
const localImagePaths = Object.fromEntries(Object.entries(window.TONGGUAN_IMAGE_URLS).map(([path,url]) => [url,path]));
document.addEventListener('error', function (event) {
  const image = event.target;
  if (!(image instanceof HTMLImageElement)) return;
  const fallback = localImagePaths[image.src];
  if (fallback) image.src = fallback;
}, true);
document.querySelectorAll('img[src]').forEach(function (image) {
  if (image.complete && !image.naturalWidth && localImagePaths[image.src]) {
    image.src = localImagePaths[image.src];
  }
});

// Cross-origin anchors ignore the download attribute; save the fetched image as a file.
document.addEventListener('click', async function (event) {
  const link = event.target.closest && event.target.closest('a[download]');
  if (!link || !localImagePaths[link.href]) return;
  event.preventDefault();
  if (link.dataset.downloading) return;
  const remote = link.href;
  const name = link.download;
  link.dataset.downloading = 'true';
  link.setAttribute('aria-busy', 'true');
  try {
    const response = await fetch(remote);
    if (!response.ok) throw new Error('Image download failed');
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const save = document.createElement('a');
    save.href = url;
    save.download = name;
    document.body.append(save);
    save.click();
    save.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } catch {
    const save = document.createElement('a');
    save.href = localImagePaths[remote];
    save.download = name;
    document.body.append(save);
    save.click();
    save.remove();
  } finally {
    delete link.dataset.downloading;
    link.removeAttribute('aria-busy');
  }
});
'''.replace('__MAP__',json.dumps(mapping,ensure_ascii=False,indent=2))
(root/'cloudinary-images.js').write_text(script,encoding='utf-8')
(root/'cloudinary-upload-manifest.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf-8')
(tools/'cdn-migration-report.json').write_text(json.dumps({'verified_images':len(mapping),'static_replacements':changes},ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'verified_images':len(mapping),'static_replacements':changes},ensure_ascii=False))
