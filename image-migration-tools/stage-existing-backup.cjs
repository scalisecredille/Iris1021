// Stage the contents of the existing backup, preserving its local .git metadata.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const backup='完整版整理前备份-20261008';
const git=(args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
git(['update-index','--force-remove','--',backup]);
let count=0;
function visit(dir){for(const entry of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
 if(entry.name==='.git')continue;
 const name=dir+'/'+entry.name;
 if(entry.isDirectory())visit(name);
 else if(entry.isFile()){
  const sha=git(['hash-object','-w','--path='+name,'--',name]);
  git(['update-index','--add','--cacheinfo','100644',sha,name]);count++;
 }
}}
visit(backup);console.log('Staged '+count+' backup files; original nested Git metadata preserved.');
