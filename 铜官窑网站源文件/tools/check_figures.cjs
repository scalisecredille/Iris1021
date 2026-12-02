const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
for(const name of ['figures.html','index.html']){
 const html=fs.readFileSync(path.join(root,name),'utf8');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length, name+': duplicate IDs');
 const section=html.slice(html.indexOf('<section class="poetry-hall" id="figure-gallery"'));
 const json=section.match(/<script type="application\/json" class="gallery-data">([\s\S]*?)<\/script>/);
 const catalog=JSON.parse(json[1]);assert.equal(catalog.length,7);
 for(const o of catalog){
  for(const asset of [o.vessel,o.detail,'images/figures/'+o.source,'images/figures/patterns/'+o.id+'.webp'])assert.ok(fs.existsSync(path.join(root,asset)),asset);
  assert.ok(section.includes('data-artifact="'+o.id+'"'));
 }
 for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  if(!m[1].startsWith('images/figures/'))continue;
  assert.ok(fs.existsSync(path.join(root,m[1])),m[1]);
 }
 console.log(name+': seven cards, all figure assets present, unique IDs');
}
assert.ok(fs.readFileSync(path.join(root,'figures.css'),'utf8').includes('(100% - 4 * var(--vessel-gap)) / 5'));
console.log('Desktop five-column rail verified. Browser interaction checks still require a browser.');
