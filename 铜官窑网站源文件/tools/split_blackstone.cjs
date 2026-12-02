const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const file=path.join(root,'index.html');
let home=fs.readFileSync(file,'utf8');
const start=home.indexOf('    <section class="blackstone"');
const end=home.indexOf('    <section class="patterns"',start);
assert.ok(start>=0 && end>start,'Locate treasure section and its dialog before splitting');
const content=home.slice(start,end);
assert.ok(content.includes('data-treasure-dialog') && content.includes('</dialog>'));
const page=`<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>黑石号寻宝 · Black Stone Treasure Hunt</title>
<meta name="description" content="以手势或鼠标探索黑石号，发现铜官窑器物。Explore the Black Stone ship with gestures or a mouse.">
<link rel="stylesheet" href="blackstone.css">
<link rel="stylesheet" href="bilingual.css">
<link rel="stylesheet" href="blackstone-page.css">
<script src="cloudinary-images.js" defer></script>
<script src="blackstone.js" defer></script>
<script src="assets/blackstone/three.min.js" defer></script>
<script src="blackstone-3d.js" defer></script>
<script src="bilingual.js" defer></script>
</head>
<body>
<a class="treasure-skip" href="#blackstone">跳至寻宝体验<span lang="en">Skip to treasure hunt</span></a>
<header class="treasure-header">
 <a href="index.html"><span>铜官窑</span><small lang="en">Tongguan Kiln</small></a>
 <nav aria-label="页面导航 / Page navigation"><a href="index.html"><span>返回首页</span><small lang="en">Back to home</small></a><a href="index.html#patterns"><span>纹饰展厅</span><small lang="en">Motif galleries</small></a></nav>
</header>
<main>
${content}
</main>
<footer class="treasure-footer"><a href="index.html">返回首页<span lang="en">Back to home</span></a></footer>
</body>
</html>`;
fs.writeFileSync(path.join(root,'blackstone.html'),page);
home=home.slice(0,start)+home.slice(end);
for(const asset of ['blackstone.js','blackstone-3d.js','assets/blackstone/three.min.js'])home=home.replace(new RegExp('^[ \\t]*<script src="'+asset.replaceAll('.','\\.')+'" defer></script>\\r?\\n','m'),'');
home=home.replace(/^[ \t]*<link rel="stylesheet" href="blackstone.css">\r?\n/m,'');
home=home.replaceAll('href="#blackstone"','href="blackstone.html"');
fs.writeFileSync(file,home);
for(const m of page.matchAll(/(?:src|href)="([^"]+)"/g)){
 const asset=m[1].split('#')[0];if(!asset || /^https?:/.test(asset))continue;
 assert.ok(fs.existsSync(path.join(root,asset)),asset);
}
assert.ok(!home.includes('data-treasure-dialog') && !home.includes('id="blackstone"'));
assert.ok(home.includes('href="blackstone.html"'));
console.log('Treasure section and dialog moved; homepage link and all local page assets verified.');
