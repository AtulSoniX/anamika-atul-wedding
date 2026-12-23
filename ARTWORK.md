# Artwork manifest

The original PNG paintings live in the project root. Runtime paths below are relative to `public/art/`. All artwork and fonts are served locally.

| Source | Runtime assets | Placement |
| --- | --- | --- |
| Ornate Indian Palace Doorway with Floral Garlands.png | `palace-frame.webp`, `door-left.webp`, `door-right.webp` | Registered foreground and two hinged leaves |
| Same doorway painting | `petal.webp` | Falling petals in the entrance and prayer chamber |
| Rajasthani Sunset Palace Courtyard.png | `palace-courtyard.webp` | Door reveal, countdown architecture and full courtyard view |
| Ornate Gold Wedding Monogram with Peacocks.png | `monogram.webp`, `lotus.webp`, `floral-corner.webp` | Original अ–A lettering, lotus, gallery border, parchment flowers and seal |
| Ornate Gold Monogram Wedding Emblem.png | `shrine-frame.webp` | Fixed jharokha foreground for the ceremony carousel, with the scalloped arch, pendant, carved pillars and sill |
| Same emblem | `gallery-peacock.webp` | Unused original emblem crop |
| Same emblem | `scroll-tooling.webp` | Embossed gold frieze on the two parchment handles |
| Procedural grain from the preparation script | `paper.webp` | Texture on the parchment and chamber grounds |

[Entrance preparation](scripts/prepare_art.py) exports the entrance layers, courtyard, monogram details and paper texture. [Chamber preparation](scripts/prepare_chambers.py) exports the three additional emblem crops. Both scripts use Python, NumPy and Pillow with WebP support.

## Phase 4 artwork

The gallery displays the original अ–A raster with a reveal mask, two lotus crops and petals from the doorway. The formal letter uses `invitation-parchment.webp`, a 632 × 1032 WebP crop of the ivory sheet in `royal-scroll.png`. A nine-slice border preserves the flowers around letters of different lengths. Regenerate it with the chamber preparation script. The venue and guest guide reuse the sunset courtyard, lotus and floral corners. The venue pin is a small inline drawing of a palace arch.

The prayer chamber uses the supplied Golden Ganesha Temple Shrine painting. The WebP crop frames the deity, canopy, and original lamps. The source PNG remains in the project folder. The ten ceremony scenes have paintings and thumbnails. The invitation uses named text and the existing monogram for the couple.

## Festivities paintings

Runtime portraits live in `public/art/ceremonies/`. Each has a matching `-mini.webp` thumbnail and a smaller `-phone.webp` portrait for narrow screens. [The preparation script](scripts/prepare_festivities.py) regenerates both sizes from the local originals.

| Ceremony | Supplied PNG | Runtime portrait |
| --- | --- | --- |
| Engagement | Royal Palace Engagement Rings at Sunset-1.png | engagement.webp |
| Tilak | Luxury Palace Tilak Ceremony.png | tilak.webp |
| Mehendi | Cinematic Palace Mehendi Celebration-2.png | mehendi.webp |
| Sangeet | Opulent Indian Wedding Sangeet Courtyard.png | sangeet.webp |
| Haldi | Sunset Haldi Palace Courtyard-1.png | haldi.webp |
| Baraat | Royal Palace Baraat at Sunset.png | baraat.webp |
| Wedding | Golden Palace Wedding Mandap.png | wedding.webp |
| Reception | Opulent Indian Wedding Palace Scenes-2.png | reception.webp |

Reception uses the montage’s lower-right chandelier hall, cropped to 385 × 726 pixels. The other seven portraits use their complete source paintings. The event emblems are original inline SVGs. The falling wedding petals come from the existing doorway painting.

## Invitation sharing

`public/art/wedding-preview.jpg` is a 1200 × 630 JPEG card with the existing monogram and lotus crops, Anamika & Atul, and Sunday, 31 January 2027 on royal burgundy. It contains no guest information. The guest entrance and RSVP reuse existing painted artwork, parchment and fonts.

## Royal Garden Farewell

The current source is the original `Sunset Jharokha Over Palace Gardens.png`. The responsive WebP exports in `public/art/farewell-garden*.webp` are lazy-loaded. The existing monogram and rose petal assets are reused. The preparation script accepts a root `farewell.png` when supplied. After changing the source, check the painted water and flame positions against the overlay coordinates in `src/farewell.css`.

## Jaimala and Vidaai

Dedicated jaimala.png and vidaai.png were unavailable. The Jaimala chamber uses the existing Golden Palace Wedding Mandap artwork and Vidaai uses the existing Sunset Jharokha Over Palace Gardens artwork. The festivities preparation script checks for the dedicated files before using those fallbacks.
