from pathlib import Path
import json, shutil, zipfile
from PIL import Image
workspace=Path(__file__).resolve().parent.parent
source=workspace/'铜官窑网站源文件'
rows=json.loads((workspace/'image-migration-tools/refined-generated.json').read_text(encoding='utf-8-sig'))
for item in rows:
    target=source/'images'/item['group']/'refined'/(item['name']+'.png')
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(item['path'],target)
    with Image.open(target) as im:
        assert im.mode=='RGBA' and im.getchannel('A').getextrema()[0]==0
        print(item['name'], im.size, 'RGBA verified')
with zipfile.ZipFile(source/'纹饰修饰透明PNG合集.zip','w',zipfile.ZIP_DEFLATED) as z:
    for p in source.glob('images/*/refined/*.png'):
        z.write(p,p.relative_to(source/'images'))
    z.write(source/'纹饰修饰说明.md','纹饰修饰说明.md')
