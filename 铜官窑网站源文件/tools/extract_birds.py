from pathlib import Path
import json, shutil
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
ROOT=Path(__file__).resolve().parents[1]
SRC=Path(r'C:\Users\LinJiachun\Desktop\花鸟纹')
OUT=ROOT/'images'/'birds'; (OUT/'extracted').mkdir(parents=True,exist_ok=True)
items=[
 dict(id='bird-ewer',name='花鸟纹执壶',match='_7_',size=(1080,1441),outline=[(295,227),(365,211),(570,207),(745,212),(825,227),(790,249),(757,277),(752,390),(763,554),(790,606),(851,668),(894,751),(905,894),(877,1064),(842,1221),(832,1298),(787,1323),(673,1348),(485,1350),(366,1329),(298,1307),(274,1243),(242,1120),(223,958),(218,816),(240,728),(286,659),(351,600),(365,531),(365,352),(347,284)],roi=[(251,918),(387,919),(453,868),(503,798),(594,788),(650,810),(695,867),(618,901),(661,943),(779,956),(788,1005),(699,1037),(806,1038),(839,1122),(835,1193),(750,1227),(593,1264),(394,1279),(294,1229)],threshold=105),
 dict(id='waterbird',name='水鸟纹执壶',match='大唐',size=(1080,1621),outline=[(370,620),(424,612),(636,612),(720,620),(687,641),(656,670),(649,750),(670,858),(734,909),(778,976),(793,1050),(787,1175),(763,1300),(749,1351),(713,1380),(598,1400),(478,1394),(393,1377),(350,1349),(327,1252),(302,1151),(293,1050),(307,977),(347,924),(400,881),(441,860),(433,784),(435,696),(414,656)],roi=[(347,981),(413,981),(467,1049),(487,1082),(566,1076),(622,1118),(669,1149),(716,1120),(760,1197),(730,1305),(596,1347),(387,1315),(339,1200)],threshold=68),
 dict(id='cloud-jar',name='褐绿彩云纹双耳罐',match='关于',size=(1080,1365),outline=[(337,389),(359,373),(466,363),(584,368),(650,377),(673,393),(663,425),(668,480),(710,512),(716,462),(734,455),(749,477),(749,519),(732,551),(753,630),(757,749),(745,856),(714,966),(681,1027),(607,1055),(449,1063),(347,1050),(302,1024),(274,965),(246,859),(237,739),(245,606),(259,561),(248,510),(250,478),(269,455),(282,464),(291,512),(326,488)],roi=[(291,574),(411,518),(451,461),(508,463),(570,526),(671,546),(720,686),(719,895),(675,1015),(503,1049),(342,1026),(283,942),(252,774)],threshold=100),
 dict(id='flower-bowl',name='花叶纹碗',match='_2_',size=(500,500),ellipse=(4,26,493,478),roi=[(111,124),(235,88),(330,104),(426,147),(455,281),(432,367),(363,436),(208,439),(78,379),(44,263)],threshold=130),
 dict(id='fish-bowl',name='鱼纹盘',match='_4_',size=(1080,1441),ellipse=(79,327,1029,1275),roi=[(150,716),(365,625),(433,606),(578,505),(728,584),(802,672),(852,690),(859,803),(980,801),(976,896),(911,975),(831,1086),(593,1181),(361,1178),(251,1062),(263,903),(170,841)],threshold=105),
 dict(id='leaf-bowl',name='卷草花叶纹碗',match='_5_',size=(640,427),ellipse=(136,39,506,412),roi=[(187,121),(281,94),(352,108),(429,133),(450,205),(430,308),(388,363),(293,360),(219,316),(181,236)],threshold=100)
]
sheet=Image.new('RGB',(1800,700),'#141512'); records=[]
for n,item in enumerate(items):
    f=next(f for f in SRC.glob('*.jpg') if item['match'] in f.name)
    photo=Image.open(f).convert('RGB'); photo=photo.resize(item['size'])
    name=item['id']+'.jpg'; shutil.copy2(f,OUT/name)
    mask=Image.new('L',photo.size); d=ImageDraw.Draw(mask)
    if 'ellipse' in item:d.ellipse(item['ellipse'],fill=255)
    else:d.polygon(item['outline'],fill=255)
    mask=mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7)); box=mask.getbbox()
    def canvas(im):
        im=im.crop(box); im.thumbnail((540,700),Image.Resampling.LANCZOS)
        c=Image.new('RGBA',(600,760));c.alpha_composite(im,((600-im.width)//2,740-im.height));return c
    vessel=photo.convert('RGBA');vessel.putalpha(mask);vc=canvas(vessel)
    vc.save(OUT/'extracted'/(item['id']+'-vessel.png'))
    roi=Image.new('L',photo.size);ImageDraw.Draw(roi).polygon(item['roi'],fill=255)
    gray=photo.convert('L'); lum=np.asarray(gray,dtype=float); local=np.asarray(gray.filter(ImageFilter.GaussianBlur(13)),dtype=float)
    rgb=np.asarray(photo,dtype=float);r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
    contrast=local-lum
    alpha=np.maximum((contrast-5)*23,np.where(contrast>2,(item['threshold']-lum)*12,0))
    # 保留绿色彩绘的原照片像素，兼顾宽笔触与褐色轮廓。
    green=(g-r*.87)+(b-r*.76)
    alpha=np.maximum(alpha,np.where((green>13)&(lum<180),(green-13)*10,0))
    alpha=(np.clip(alpha,0,255)*np.asarray(roi)/255).astype('uint8')
    pigment=photo.convert('RGBA');pigment.putalpha(Image.fromarray(alpha))
    tight=pigment.getbbox()
    gold=Image.new('RGBA',photo.size,(226,184,112,0));gold.putalpha(Image.fromarray(alpha))
    for kind,im in [('ink',pigment),('gold',gold)]:
        canvas(im).save(OUT/'extracted'/(item['id']+'-'+kind+'-aligned.png'))
        im.crop(tight).save(OUT/'extracted'/(item['id']+'-'+kind+'.png'))
    region=roi.getbbox();photo.crop(region).save(OUT/'extracted'/(item['id']+'-detail.jpg'),quality=95)
    colors=photo.crop(region).resize((80,80)).quantize(colors=4).convert('RGB').getcolors(6400)
    records.append(dict(id=item['id'],name=item['name'],code='BF-%03d'%(n+1),source=name,colors=['#%02x%02x%02x'%c for _,c in sorted(colors,reverse=True)[:4]]))
    vc.thumbnail((270,360));sheet.paste(vc,(n*300+15,0),vc)
    part=gold.crop(tight);part.thumbnail((270,290));sheet.paste(part,(n*300+15,395),part)
    ImageDraw.Draw(sheet).text((n*300+20,370),item['id'],fill='white')
(OUT/'extracted'/'catalog.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf-8')
sheet.save(OUT/'extracted'/'review.jpg')
print('Extracted six supplied photos.')
