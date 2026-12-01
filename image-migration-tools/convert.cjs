const fs = require('node:fs');
const path = require('node:path');
const { ImagePool } = require('@squoosh/lib');
const root = path.resolve(__dirname, '../铜官窑网站源文件');
const out = path.resolve(__dirname, '../webp-cloudinary-upload');
fs.mkdirSync(out, { recursive: true });
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir,e.name)) : [path.join(dir,e.name)]);
}
const originals = walk(root).filter(f => /\.(jpe?g|png)$/i.test(f));
const pool = new ImagePool(2);
(async () => {
  const records = [];
  for (const file of originals) {
    const rel = path.relative(root,file).replaceAll('\\','/');
    const target = file.replace(/\.(jpe?g|png)$/i, '.webp');
    const img = pool.ingestImage(fs.readFileSync(file));
    const decoded = await img.decoded;
    const transparent = /\.png$/i.test(file);
    await img.encode({webp:{quality:88,method:4,lossless:transparent?1:0,exact:1,alpha_quality:100}});
    fs.writeFileSync(target,img.encodedWith.webp.binary);
    records.push({source:rel,local_path:path.relative(root,target).replaceAll('\\','/'),original_bytes:fs.statSync(file).size,bytes:fs.statSync(target).size,width:decoded.bitmap.width,height:decoded.bitmap.height,encoder:'@squoosh/lib 0.5.3',lossless:transparent});
    console.log(`${records.length}/${originals.length} ${rel} -> ${fs.statSync(target).size}`);
  }
  await pool.close();
  const files=walk(root).filter(f=>/\.webp$/i.test(f)&&! / \(\d+\)\.webp$/i.test(f));
  const manifest=files.map(file=>{
    const rel=path.relative(root,file).replaceAll('\\','/');
    const uploadName='tg20260924--'+rel.replaceAll('/','--');
    const staged=path.join(out,uploadName);
    fs.copyFileSync(file,staged);
    return {local_path:rel,upload_name:uploadName,upload_path:staged,bytes:fs.statSync(file).size,cloudinary_url:null};
  });
  fs.writeFileSync(path.join(__dirname,'conversion-report.json'),JSON.stringify(records,null,2));
  fs.writeFileSync(path.join(__dirname,'upload-manifest.json'),JSON.stringify(manifest,null,2));
  console.log(`DONE ${records.length} conversions; ${manifest.length} WebP assets staged`);
})().catch(err=>{console.error(err);process.exit(1)});
