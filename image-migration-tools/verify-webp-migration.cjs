const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../铜官窑网站源文件');
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);}
const files=walk(root), missing=[];
assert.equal(files.filter(f=>/\.(png|jpe?g|gif|bmp|tiff?|avif)$/i.test(f)).length,0);
for(const f of files.filter(f=>/\.html$/.test(f))){
 const s=fs.readFileSync(f,'utf8');
 for(const m of s.matchAll(/(?:src|href)="([^"#?]+)(?:[?#][^"]*)?"/g)){
  if(/^(https?:|data:|mailto:)/.test(m[1]))continue;
  if(!fs.existsSync(path.resolve(path.dirname(f),m[1])))missing.push(path.basename(f)+': '+m[1]);
 }
 for(const m of s.matchAll(/data-photos="([^"]+)"[\s\S]*?<script type="application\/json" class="gallery-data">([\s\S]*?)<\/script>/g)){
  for(const o of JSON.parse(m[2]))for(const name of [m[1]+o.source,o.vessel,o.detail].filter(Boolean))if(!fs.existsSync(path.join(root,name)))missing.push(name);
 }
}
assert.deepEqual(missing,[]);
console.log('PASS: only WebP image assets remain; all local HTML links and gallery source paths exist. '+files.filter(f=>/\.webp$/.test(f)).length+' WebP files.');
