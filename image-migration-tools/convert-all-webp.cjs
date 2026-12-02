require('./node-compat.cjs');
const fs=require('node:fs'),path=require('node:path'),{ImagePool}=require('@squoosh/lib');
const root=path.resolve(__dirname,'../铜官窑网站源文件');
const backup=path.resolve(__dirname,'../output/webp-migration-backup-'+Date.now());
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
const files=walk(root).filter(f=>/\.(png|jpe?g|gif|bmp|tiff?|avif)$/i.test(f));
const targets=new Set();
for(const f of files){const t=f.replace(/\.[^.]+$/,'.webp');if(targets.has(t))throw Error('Conflicting source names: '+t);targets.add(t);}
function saveBackup(f){const dest=path.join(backup,path.relative(root,f));fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(f,dest);}
const pool=new ImagePool(2);
(async()=>{
 const report=[];
 for(const file of files){
  const target=file.replace(/\.[^.]+$/,'.webp');
  saveBackup(file);if(fs.existsSync(target))saveBackup(target);
  const input=pool.ingestImage(fs.readFileSync(file));const decoded=await input.decoded;
  await input.encode({webp:{quality:100,method:4,lossless:1,exact:1,alpha_quality:100}});
  const bytes=input.encodedWith.webp.binary;
  const output=pool.ingestImage(bytes);const checked=await output.decoded;
  if(decoded.bitmap.width!==checked.bitmap.width||decoded.bitmap.height!==checked.bitmap.height)throw Error('Dimension mismatch: '+file);
  const a=decoded.bitmap.data,b=checked.bitmap.data;
  if(a.length!==b.length)throw Error('Pixel length mismatch');
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])throw Error('Lossless pixel mismatch: '+file+' at '+i);
  fs.writeFileSync(target,bytes);
  report.push({source:path.relative(root,file),target:path.relative(root,target),width:decoded.bitmap.width,height:decoded.bitmap.height,bytes:bytes.length,pixelExact:true});
  console.log(report.length+'/'+files.length+' verified '+path.relative(root,target));
 }
 await pool.close();
 // Update files served to the browser; preserve external URLs and historical tool inputs.
 for(const file of walk(root).filter(f=>/\.(html|css|js|json)$/i.test(f)&&!f.includes(path.sep+'tools'+path.sep)&&!f.includes(path.sep+'assets'+path.sep))){
  const before=fs.readFileSync(file,'utf8');
  let after=before.replace(/https?:\/\/[^\s"'<>]+|\.(?:png|jpe?g)\b/gi,m=>m.startsWith('http')?m:'.webp');
  if(/\.(html|js)$/i.test(file))after=after.replace(/\bPNG\b/g,'WebP').replace(/image\/png/g,'image/webp');
  if(after!==before){saveBackup(file);fs.writeFileSync(file,after);}
 }
 // Only remove originals after every conversion passed exact pixel verification.
 for(const file of files){if(!file.startsWith(root+path.sep))throw Error('Outside root');fs.unlinkSync(file);}
 fs.writeFileSync(path.join(backup,'conversion-report.json'),JSON.stringify(report,null,2));
 console.log('DONE '+report.length+' lossless conversions. Backup: '+backup);
})().catch(async e=>{console.error(e);await pool.close();process.exitCode=1;});
