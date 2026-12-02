const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const root=path.resolve('铜官窑网站源文件'),out=path.resolve('output/cloudinary-check');fs.mkdirSync(out,{recursive:true});
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);}
const files=walk(root).filter(f=>/\.webp$/i.test(f));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const groups=Object.groupBy(files,f=>path.basename(f));
const results=[];let index=0;
async function worker(){while(index<Object.keys(groups).length){const name=Object.keys(groups)[index++]; const url='https://res.cloudinary.com/mwzwfisz/image/upload/'+encodeURIComponent(name);const target=path.join(out,name);let status='';try{status=await new Promise(resolve=>require('child_process').execFile('curl.exe',['-sS','-L','--max-time','45','-w','%{http_code}','-o',target,url],(err,stdout)=>resolve(err?'error':stdout)));}catch{}const remoteHash=status==='200'?hash(fs.readFileSync(target)):null;for(const f of groups[name])results.push({local_path:path.relative(root,f).replaceAll('\\','/'),url,status,match:remoteHash===hash(fs.readFileSync(f)),remote_sha256:remoteHash,sha256:hash(fs.readFileSync(f))});}}
Promise.all(Array.from({length:8},worker)).then(()=>{fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({total:results.length,matched:results.filter(r=>r.match).length,unmatched:results.filter(r=>!r.match)},null,2));});
