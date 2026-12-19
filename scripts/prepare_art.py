"""Regenerate invitation layers from the four supplied PNGs. Requires Pillow and NumPy."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/art'
OUT.mkdir(exist_ok=True, parents=True)
def original(pattern):
    return Image.open(next(ROOT.glob(pattern))).convert('RGB')
def export(image, name, quality=89):
    image.save(OUT / (name + '.webp'), quality=quality, method=6)

entrance = original('*Doorway*.png')
W, H = entrance.size
assert (W, H) == (941, 1672)
# Cubics follow the edge of the wood inside the shadow cast by the carved arch.
# Points are in the original 941 x 1672 image. Fourfold sampling smooths curves.
def shape(start, commands):
    points = [np.array(start)]
    for cmd in commands:
        if len(cmd) == 2:
            points.append(np.array(cmd))
        else:
            a = points[-1]
            b, c, d = np.array(cmd).reshape(3, 2)
            for t in np.linspace(0, 1, 41)[1:]:
                points.append((1-t)**3*a + 3*(1-t)**2*t*b + 3*(1-t)*t*t*c + t**3*d)
    mask = Image.new('L', (W*4, H*4))
    ImageDraw.Draw(mask).polygon([tuple(p*4) for p in points], fill=255)
    return mask.resize((W,H), Image.Resampling.LANCZOS)

aperture = shape((472,316), [
    (466,329,446,340,421,346), (388,345,368,361,360,383),
    (322,378,291,398,280,427), (243,425,216,455,210,497),
    (170,509,143,565,157,618), (137,637,131,672,140,706),
    (135,1498),(472,1498),(809,1498),(803,706),
    (814,675,811,640,785,619),(798,569,774,519,735,498),
    (728,454,701,430,667,427),(656,401,627,378,587,383),
    (576,358,554,347,524,346),(502,338,482,326,472,316)])
left_lamp = shape((147,1384),[(151,1384,152,1394,151,1398),
    (155,1406),(172,1416,176,1423,176,1427),(182,1429),(183,1433),
    (178,1436),(179,1487),(183,1491),(180,1495),(168,1498),
    (174,1501),(175,1509),(108,1509),(108,1428),
    (116,1425),(124,1417,133,1411,140,1406),(142,1398),(143,1388)])
right_lamp = shape((796,1385),[(799,1387),(800,1399),(803,1407),
    (815,1412,823,1420,823,1426),(832,1429),(830,1509),(760,1509),
    (764,1499),(758,1495),(756,1490),(761,1486),(762,1435),
    (755,1432),(756,1429),(764,1427),(766,1417,779,1411,788,1406),
    (791,1397),(793,1390)])
alpha = np.asarray(aperture).copy()
occlusion = np.maximum(np.asarray(left_lamp),np.asarray(right_lamp))
visible = np.minimum(alpha,255-occlusion)
frame = entrance.convert('RGBA')
frame.putalpha(Image.fromarray(255-visible))
export(frame,'palace-frame',92)
# Extend nearby carved wood behind the tiny portions hidden by the floor lanterns.
# The original lantern pixels remain entirely in the stationary foreground.
wood = entrance.copy()
for box, shift in [((110,1380,185,1500),78),((754,1380,834,1500),-81)]:
    a,b,c,d=box
    wood.paste(entrance.crop((a+shift,b,c+shift,d)), box, Image.fromarray(occlusion).crop(box))
for side, bounds in [('left',(128,310,472,1502)),('right',(472,310,819,1502))]:
    layer=wood.convert('RGBA')
    layer.putalpha(aperture)
    export(layer.crop(bounds),'door-'+side,94)
export(original('*Courtyard*.png'),'palace-courtyard',90)

# Isolate the gold letterforms and lotus from the peacock monogram by colour.
art = original('*with Peacocks.png').resize((800,800),Image.Resampling.LANCZOS)
def gold_crop(box, polygon, name):
    im = art.crop(box).convert('RGBA')
    pix=np.array(im).astype(float)
    mask=Image.new('L', art.size)
    ImageDraw.Draw(mask).polygon(polygon,fill=255)
    key=np.clip((pix[:,:,1]-24)/45,0,1)
    im.putalpha(Image.fromarray((key*np.array(mask.crop(box))).astype('uint8')))
    export(im,name,95)
gold_crop((155,197,617,568), [(155,381),(169,352),(199,333),(223,321),(238,311),(225,287),(225,255),(247,225),(333,209),(342,228),(389,197),(431,203),(452,234),(489,213),(512,207),(556,343),(593,327),(583,357),(612,384),(585,383),(589,459),(616,471),(580,489),(535,463),(493,479),(451,548),(400,567),(326,547),(292,486),(216,476),(161,446)], 'monogram')
gold_crop((0,0,210,137),[(0,0),(210,0),(153,27),(115,41),(88,76),(52,119),(0,137)],'floral-corner')
gold_crop((323,475,480,568),[(324,487),(353,493),(371,476),(388,490),(400,473),(414,492),(434,482),(440,495),(479,492),(467,517),(449,536),(400,567),(358,544),(339,524)],'lotus')
# A petal lifted from the original entrance floor.
petal=entrance.crop((272,1535,295,1547)).convert('RGBA')
p=np.asarray(petal).astype(float)
petal.putalpha(Image.fromarray((255*np.clip((p[:,:,0]-2*p[:,:,1]-8)/65,0,1)).astype('uint8')))
export(petal,'petal')

# A tile of lightly varied pigment for the burgundy inscription ground.
rng = np.random.default_rng(2027)
grain = np.clip(rng.normal(105,34,(176,176)),0,255).astype('uint8')
paper = Image.new('RGBA',(176,176),(220,149,135))
paper.putalpha(Image.fromarray(grain // 5))
paper.save(OUT / 'paper.webp', lossless=True)
