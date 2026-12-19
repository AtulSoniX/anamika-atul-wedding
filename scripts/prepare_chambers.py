"""Cut the architectural surround, peacock and scroll tooling from the original emblem."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
out = root / 'public/art'
art = Image.open(root / 'Ornate Gold Monogram Wedding Emblem.png').convert('RGBA')
art = art.resize((800, 800), Image.Resampling.LANCZOS)
key = np.clip((np.asarray(art, dtype=float)[:, :, 1] - 21) / 45, 0, 1)

def ornament(name, polygon, crop):
    shape = Image.new('L', art.size)
    ImageDraw.Draw(shape).polygon(polygon, fill=255)
    if name == 'shrine-frame':
        crown = shape.crop((400, 0, 800, 130)).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        shape.paste(crown, (0, 0))
    result = art.copy()
    result.putalpha(Image.fromarray((np.asarray(shape) * key).astype('uint8')))
    result.crop(crop).save(out / (name + '.webp'), quality=91, method=6)

# Retain the scalloped surround, suspended canopy and lower gold plinth.
ornament('shrine-frame', [(0,0),(799,0),(799,799),(0,799),(0,0),(399,0),
    (399,10),(327,54),(302,86),(251,105),(208,146),(151,162),(121,209),
    (83,242),(62,295),(36,322),(33,365),(52,395),(50,465),(38,474),
    (38,675),(55,703),(54,731),(746,731),(742,699),(762,675),(762,474),
    (747,459),(749,390),(766,369),(763,328),(736,293),(722,243),(673,209),
    (645,164),(593,147),(546,104),(502,103),(487,74),(435,51),
    (446,127),(355,127),(355,96),(381,58),(396,41),(399,10),(399,0)], (0,0,800,800))
ornament('gallery-peacock',[(57,581),(72,546),(88,510),(106,481),(131,465),
    (117,441),(123,419),(152,413),(168,425),(165,442),(151,447),(169,468),
    (169,496),(152,523),(160,535),(174,540),(172,551),(118,561),
    (110,592),(85,620),(70,606)], (54,406,178,622))
art.crop((65,751,735,796)).save(out / 'scroll-tooling.webp',quality=91,method=6)

# Preserve the painted flowers and ivory sheet inside the scroll's two original handles.
scroll = Image.open(root / 'royal-scroll.png').convert('RGB')
scroll.crop((118, 144, 908, 1434)).resize((632,1032), Image.Resampling.LANCZOS).save(
    out / 'invitation-parchment.webp', quality=84, method=6)

# Reuse the original garden painting when a separate farewell source is unavailable.
farewell = root / 'farewell.png'
if not farewell.exists():
    farewell = root / 'Sunset Jharokha Over Palace Gardens.png'
garden = Image.open(farewell).convert('RGB')
for width, suffix in [(540, '-small'), (900, '')]:
    height = round(garden.height * width / garden.width)
    garden.resize((width, height), Image.Resampling.LANCZOS).save(
        out / f'farewell-garden{suffix}.webp', quality=78, method=6)

# Frame the deity and original temple canopy, leaving out the empty foreground.
with Image.open(root / 'Golden Ganesha Temple Shrine.png') as original:
    shrine = original.crop((0, 0, original.width, round(original.height * .635))).convert('RGB')
    shrine.resize((680, 768), Image.Resampling.LANCZOS).save(
        out / 'ganesha-shrine.webp', quality=84, method=6)
