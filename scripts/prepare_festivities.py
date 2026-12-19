"""Export the supplied ceremony paintings and timeline miniatures."""
from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
out = root / "public/art/ceremonies"
out.mkdir(parents=True, exist_ok=True)
paintings = {
    "engagement": "Royal Palace Engagement Rings at Sunset-1.png",
    "tilak": "Luxury Palace Tilak Ceremony.png",
    "mehendi": "Cinematic Palace Mehendi Celebration-2.png",
    "sangeet": "Opulent Indian Wedding Sangeet Courtyard.png",
    "haldi": "Sunset Haldi Palace Courtyard-1.png",
    "baraat": "Royal Palace Baraat at Sunset.png",
    "wedding": "Golden Palace Wedding Mandap.png",
    "jaimala": "jaimala.png",
    "vidaai": "vidaai.png",
    "reception": "Opulent Indian Wedding Palace Scenes-2.png",
}
for key, source in paintings.items():
    path = root / source
    if not path.exists() and key in ("jaimala", "vidaai"):
        path = root / {
            "jaimala": "Golden Palace Wedding Mandap.png",
            "vidaai": "Sunset Jharokha Over Palace Gardens.png",
        }[key]
    with Image.open(path) as original:
        artwork = original.convert("RGB")
    if key == "reception":
        artwork = artwork.crop((813, 584, 1198, 1310))
    artwork.save(out / (key + ".webp"), quality=86, method=6)
    phone = artwork.copy()
    phone.thumbnail((540, 960), Image.Resampling.LANCZOS)
    phone.save(out / (key + "-phone.webp"), quality=79, method=6)
    ImageOps.fit(artwork, (112, 144), centering=(.5, .68)).save(
        out / (key + "-mini.webp"), quality=80, method=6)
