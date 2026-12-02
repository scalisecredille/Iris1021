require('./node-compat.cjs');
const fs=require('fs'),path=require('path'),{ImagePool}=require('@squoosh/lib');
const root=path.resolve('铜官窑网站源文件'), dest=path.join(root,'images/poetry/clean');fs.mkdirSync(dest,{recursive:true});
const inputs={'heart-one':'exec-64acd86b-57c0-40f0-9def-dfb0eb1b67b3.png',museum:'exec-3fdc2b68-2917-4f75-8627-59583f2a0868.png',broken:'exec-c32c05d5-c316-4c71-b61d-dfc702ca3c7a.png'};
const pool=new ImagePool(1);
(async()=>{for(const [id,name] of Object.entries(inputs)){
const image=pool.ingestImage(fs.readFileSync(path.join('C:/Users/LinJiachun/.codex/generated_images/01a23059-5e18-7ba0-92ff-d85ce587bbb1',name)));
const decoded=await image.decoded;let clear=0;for(let i=3;i<decoded.bitmap.data.length;i+=4)if(decoded.bitmap.data[i]===0)clear++;
if(!clear)throw Error('Missing transparency');
await image.encode({webp:{lossless:1,quality:100,method:4,exact:1,alpha_quality:100}});
fs.writeFileSync(path.join(dest,id+'-v2.webp'),image.encodedWith.webp.binary);console.log(id,decoded.bitmap.width,decoded.bitmap.height,'transparent pixels',clear);
}
await pool.close();
const backup=path.resolve('output/poetry-clean-backup-'+Date.now());fs.mkdirSync(backup,{recursive:true});
for(const name of fs.readdirSync(root).filter(n=>/\.(html|js|css)$/.test(n))){const f=path.join(root,name);let before=fs.readFileSync(f,'utf8'),after=before;
for(const id of Object.keys(inputs)){
 const local='images/poetry/clean/'+id+'-v2.webp';
 after=after.replaceAll('https://res.cloudinary.com/mwzwfisz/image/upload/'+id+'-vessel.webp',local).replaceAll('https://res.cloudinary.com/cnyrn2ex/image/upload/tg20260924--images--poetry--extracted--'+id+'-vessel.webp',local);
 // Keep map keys used by dynamic gallery selection; map their values to the new asset.
 if(name!=='cloudinary-images.js')after=after.replaceAll('images/poetry/extracted/'+id+'-vessel.webp',local);
}
if(before!==after){fs.copyFileSync(f,path.join(backup,name));fs.writeFileSync(f,after);console.log('Updated',name);}}
fs.writeFileSync(path.join(dest,'editing-notes.txt'),'Built-in image_gen background-extraction edits. Prompt: Remove exterior background patches and halos; preserve ceramic silhouette, original inscriptions, glaze, lighting and composition. Original photos retained for reference. AI edited display copies; not pixel-identical archival reproductions.\n');
})().catch(e=>{console.error(e);process.exitCode=1;pool.close();});
