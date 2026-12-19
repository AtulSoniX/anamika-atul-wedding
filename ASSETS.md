# Wedding invitation assets

[ARTWORK.md](ARTWORK.md) maps the source paintings to their runtime assets and describes the entrance masks and crops. Original PNGs are in the project root. The published site uses the optimised assets in `public/art/` and the local [font licences](public/licenses/).

The workspace has 15 original PNGs. Verification decoded 17 primary runtime artworks: the palace frame, courtyard, monogram, Ganesha shrine, parchment, scroll tooling and farewell garden, along with the ten ceremony paintings. Both hinged door layers, the ceremony thumbnails, mobile variants and the [generic link preview](public/art/wedding-preview.jpg) were also checked. Jaimala and Vidaai retain their existing artwork fallbacks. Screenshots in this repo use synthetic fixtures.

Ceremony artwork loads lazily. Phones up to 600 CSS pixels wide use WebP derivatives capped at 540 × 960 pixels. Across all ten ceremony scenes the portrait payload is about 1.22 MB on phones, compared with 3.57 MB for the higher-resolution desktop derivatives.
