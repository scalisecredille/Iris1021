const fs=require('fs'),path=require('path');
const root=path.resolve('铜官窑网站源文件');
const results=JSON.parse(fs.readFileSync('output/cloudinary-check/results.json'));
const verified=results.filter(r=>r.match);
const old=JSON.parse(fs.readFileSync(path.join(root,'cloudinary-upload-manifest.json')));
const map=Object.fromEntries(verified.map(r=>[r.local_path,r.url]));
const substitutions=new Map(Object.entries(map));
for(const r of old)if(map[r.local_path])substitutions.set(r.cloudinary_url,map[r.local_path]);
const backup=path.resolve('output/cloudinary-link-backup-'+Date.now());fs.mkdirSync(backup,{recursive:true});
const changed=[];
for(const name of fs.readdirSync(root)){
 if(!/\.(html|css|js)$/.test(name)||name==='cloudinary-images.js')continue;
 const file=path.join(root,name),before=fs.readFileSync(file,'utf8');let after=before;
 // Match a whole quoted URL/path, preserving relative resource identifiers and filenames.
 for(const [from,to] of [...substitutions].sort((a,b)=>b[0].length-a[0].length)){
  after=after.split('"'+from+'"').join('"'+to+'"').split("'"+from+"'").join("'"+to+"'").split('('+from+')').join('('+to+')');
 }
 if(after!==before){fs.copyFileSync(file,path.join(backup,name));fs.writeFileSync(file,after);changed.push(name);}
}
const helper=path.join(root,'cloudinary-images.js');const original=fs.readFileSync(helper,'utf8');
const start=original.indexOf('{'),end=original.indexOf('\n};')+2;
const existing=JSON.parse(original.slice(start,end));Object.assign(existing,map);
fs.copyFileSync(helper,path.join(backup,'cloudinary-images.js'));
fs.writeFileSync(helper,original.slice(0,start)+JSON.stringify(existing,null,2)+original.slice(end));
const report={cloud_name:'mwzwfisz',verified_count:verified.length,total:results.length,changed_files:[...changed,'cloudinary-images.js'],backup,verified,pending:results.filter(r=>!r.match)};
fs.writeFileSync(path.join(root,'cloudinary-mwzwfisz-report.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({verified:verified.length,pending:report.pending.length,changed:report.changed_files,backup},null,2));
