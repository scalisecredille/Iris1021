"""Local, deterministic photo masks. No generated/retyped inscriptions.
Run from the website directory using Python with Pillow and NumPy.
The silhouette and inscription regions were traced against the supplied photos.
"""
from pathlib import Path
from collections import deque
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'images' / 'poetry'
OUT = SRC / 'extracted'
OUT.mkdir(exist_ok=True)

ITEMS = [
    dict(id='broken', file='ewer-broken.jpg', name='残口诗文壶', code='PT-001',
         outline=[(283,278),(344,276),(391,229),(560,228),(700,242),(703,345),(685,455),(665,535),(681,589),(751,624),(805,696),(847,786),(857,938),(834,1081),(793,1220),(784,1311),(738,1358),(616,1382),(405,1380),(267,1347),(238,1312),(222,1218),(180,1060),(155,922),(158,799),(184,707),(231,638),(282,591),(301,519),(295,392)],
         roi=[(268,790),(715,790),(755,1285),(660,1338),(295,1314)], threshold=84),
    dict(id='bowl', file='bowl.png', name='诗文碗', code='PT-002',
         ellipse=(239,120,723,604), roi=[(361,209),(592,197),(625,496),(374,511)], threshold=92),
    dict(id='museum', file='ewer-museum.jpg', name='馆藏诗文执壶', code='PT-003',
         outline=[(284,214),(328,202),(455,187),(663,186),(784,199),(838,214),(817,233),(782,250),(767,304),(765,435),(773,484),(838,551),(890,631),(920,731),(925,867),(910,1013),(866,1184),(825,1274),(758,1306),(617,1334),(449,1338),(321,1307),(270,1273),(260,1215),(230,1121),(207,979),(203,829),(218,708),(249,610),(292,541),(340,506),(362,481),(377,405),(376,299),(362,257),(314,240)],
         roi=[(285,654),(455,650),(494,716),(632,726),(705,662),(805,668),(810,1010),(773,1200),(619,1250),(310,1240)], threshold=58),
    dict(id='heart-one', file='ewer-view-two.jpg', name='方寸心诗文壶 · 侧视', code='PT-004',
         outline=[(423,100),(474,91),(584,91),(656,98),(646,112),(617,129),(603,167),(602,223),(616,265),(650,299),(681,342),(696,396),(694,450),(677,508),(663,546),(641,558),(570,569),(482,566),(423,554),(410,534),(395,484),(386,431),(390,374),(410,319),(439,278),(461,252),(470,217),(469,165),(453,125)],
         roi=[(438,352),(646,340),(669,519),(622,550),(435,541)], threshold=105),
    dict(id='heart-two', file='ewer-view-three.jpg', name='方寸心诗文壶 · 正视', code='PT-005',
         outline=[(438,133),(469,134),(517,143),(589,148),(628,148),(625,161),(602,174),(596,215),(600,267),(627,288),(657,331),(673,389),(672,449),(655,507),(642,553),(615,569),(558,577),(481,571),(447,558),(430,529),(411,476),(399,419),(402,365),(420,319),(450,285),(464,261),(468,215),(458,165)],
         roi=[(430,328),(635,330),(654,501),(620,558),(458,548)], threshold=106),
]

def region(size, points=None, ellipse=None):
    mask = Image.new('L', size)
    draw = ImageDraw.Draw(mask)
    if ellipse:
        draw.ellipse(ellipse, fill=255)
    else:
        draw.polygon(points, fill=255)
    return mask.filter(ImageFilter.GaussianBlur(.65))

def remove_specks(mask, minimum=9):
    pixels = mask > 30
    seen = np.zeros(pixels.shape, dtype=bool)
    h, w = pixels.shape
    for y, x in zip(*np.where(pixels)):
        if seen[y, x]:
            continue
        seen[y, x] = True
        stack = [(y, x)]
        group = []
        while stack:
            yy, xx = stack.pop()
            group.append((yy, xx))
            for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
                ny, nx = yy+dy, xx+dx
                if 0 <= ny < h and 0 <= nx < w and pixels[ny,nx] and not seen[ny,nx]:
                    seen[ny,nx] = True
                    stack.append((ny,nx))
        if len(group) < minimum:
            for yy, xx in group:
                mask[yy,xx] = 0
    return mask

def on_canvas(image, box, canvas=(600,760)):
    crop = image.crop(box)
    crop.thumbnail((540,700), Image.Resampling.LANCZOS)
    result = Image.new('RGBA', canvas)
    result.alpha_composite(crop, ((canvas[0]-crop.width)//2, canvas[1]-crop.height-20))
    return result

records = []
sheet = Image.new('RGB', (1500,750), '#171512')
draw = ImageDraw.Draw(sheet)
for index, item in enumerate(ITEMS):
    photo = Image.open(SRC / item['file']).convert('RGB')
    silhouette = region(photo.size, item.get('outline'), item.get('ellipse')).filter(ImageFilter.MinFilter(5))
    vessel = photo.convert('RGBA')
    vessel.putalpha(silhouette)
    box = silhouette.getbbox()
    vessel_canvas = on_canvas(vessel, box)
    vessel_canvas.save(OUT / (item['id']+'-vessel.png'))

    # Detect dark pigment against locally varying glaze brightness.
    gray = photo.convert('L')
    lum = np.asarray(gray, dtype=float)
    local = np.asarray(gray.filter(ImageFilter.GaussianBlur(9)), dtype=float)
    contrast = local-lum
    alpha = np.maximum((contrast-6)*20, np.where(contrast>4,(item['threshold']-lum)*13,0))
    alpha = np.clip(alpha,0,255)
    roi = np.asarray(region(photo.size, item['roi']), dtype=float)/255
    alpha = remove_specks((alpha*roi).astype('uint8'))
    pigment = photo.convert('RGBA')
    pigment.putalpha(Image.fromarray(alpha))
    pigment_canvas = on_canvas(pigment, box)
    pigment_canvas.save(OUT / (item['id']+'-ink-aligned.png'))
    tight = pigment.crop(pigment.getbbox())
    tight.save(OUT / (item['id']+'-ink.png'))

    # Gold display tint uses precisely the same original-pixel alpha mask.
    gold = Image.new('RGBA', photo.size, (226,184,112,0))
    gold.putalpha(Image.fromarray(alpha))
    on_canvas(gold, box).save(OUT / (item['id']+'-gold-aligned.png'))
    gold.crop(pigment.getbbox()).save(OUT / (item['id']+'-gold.png'))
    # Authentic cropped pixels for the digital magnifier.
    px = item['roi']
    detail_box = (min(x for x,y in px),min(y for x,y in px),max(x for x,y in px),max(y for x,y in px))
    photo.crop(detail_box).save(OUT / (item['id']+'-detail.jpg'), quality=95)
    colors = photo.crop(detail_box).resize((80,80)).quantize(colors=4).convert('RGB')
    swatches = sorted(colors.getcolors(6400), reverse=True)[:4]
    records.append(dict(id=item['id'], name=item['name'], code=item['code'], source=item['file'],
                        colors=['#%02x%02x%02x'%c for count,c in swatches]))
    thumb=vessel_canvas.copy();thumb.thumbnail((280,365));sheet.paste(thumb,(index*300,20),thumb)
    thumb=gold.crop(pigment.getbbox());thumb.thumbnail((260,300));sheet.paste(thumb,(index*300+20,410),thumb)
    draw.text((index*300+20,385),item['id'],fill='white')
sheet.save(OUT / 'mask-review.jpg')
(OUT/'catalog.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf-8')
print('Extracted',len(records),'vessels with matching original-pixel inscription layers.')
