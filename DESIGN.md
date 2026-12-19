# Royal Burgundy Palace

The visual composition follows the shape of the supplied 941 × 1672 paintings. On portrait screens the inscription sits inside the doorway, with the gold arch framing the names. On a wide screen the names remain centered on the full-width artwork. The courtyard announcement leaves the fountain exposed. Scroll to Explore leads into Ganesh Vandana. The festivities and optional guest chambers lead to a final full-height view of the courtyard painting.

## Lettering and colour

Allura sets the English names. Cormorant Garamond sets the date and display labels. Lora sets the prose and Noto Serif Devanagari sets the Hindi copy. The palette combines royal burgundy #510F24, bridal red #8E2430, antique gold #C6A15B and warm ivory #FFF5E3. The gold initials, lotus, and botanical corner come from the supplied peacock monogram. A colour mask removes the burgundy ground around the letters.

## Registered artwork layers

All entrance coordinates use source-image pixels, measured from the upper-left corner. The hand-traced cubic path in [the preparation script](scripts/prepare_art.py) follows the scalloped wood below the arch and the outer stiles down to the threshold. The alpha mask is rasterized at four times source resolution and downsampled for smooth edges.

| Layer | Registration | Use |
| --- | --- | --- |
| Courtyard | Full canvas | Recedes behind the doors, then fills the scene |
| Left leaf | Crop from (128, 310) to (472, 1502) | Turns inward about x ≈ 138 |
| Right leaf | Crop from (472, 310) to (819, 1502) | Turns inward about x ≈ 805 |
| Palace frame | Full canvas with transparent doorway | Preserves the pillars, carved surround, garlands, threshold and lanterns |

The floor lanterns overlap the door leaves. They have their own traced outlines in the fixed foreground. Nearby wood supplies the small areas originally hidden behind them. These hidden pixels are a reconstruction from the same artwork. All other visible wood comes directly from its original position.

## Opening cue

| Elapsed time | Action |
| --- | --- |
| 0–0.36 s | Entrance lettering fades and lantern light gives way to the courtyard |
| 0.17–2.39 s | Leaves rotate to opposite 84° angles under a shared perspective |
| 0.38–2.03 s | The registered doorway and courtyard ease back together until the whole painting fits in the viewport |
| 2.19–2.79 s | The doorway foreground dissolves over the same courtyard image |
| 3.00 s | The announcement takes focus and its lines appear in sequence |

The reduced-motion path uses a 0.32-second dissolve and suppresses the door rotation, camera movement and falling petals. Replay briefly restores the complete closed image before starting the opening cue again.

## The four chambers

The prayer chamber frames the supplied Ganesha painting and adds a soft glow over its lamps. The Sanskrit invocation and complete Vakratunda Mahakaya verse appear in both language modes, followed by the meaning in the selected language.

Warm ivory distinguishes the wedding gallery from the prayer chamber. The inscription shows the names and family lines in the selected language. The parents appear directly below each name.

The invitation scroll reserves its full height before the guest reaches it. Its upper gold handle stays fixed as its lower handle travels down the sheet in step with the parchment reveal. The selected letter occupies one centered column on desktop and phone.

The countdown returns to the sunset courtyard in deeper burgundy tones. The same gold-handled parchment carries a patterned foil seal over the date. Touch or pointer strokes erase it, and clearing 30% reveals the date and starts the four-number countdown. A keyboard-accessible button provides the same reveal. Reduced motion presents the lettering and scroll fully open, with static lamps and shrine.

## Royal festivities

The ivory timeline uses a gold connector and miniatures cropped from each actual ceremony painting. With a mouse or keyboard, the larger picture beside the timeline follows the selected entry. Selecting a title takes the guest to the full-size chamber and moves keyboard focus there.

Wide screens pair the portrait painting with an inscription in a burgundy field. On phones, the painting fills the chamber and a dark lower edge gives the lettering contrast. Each ceremony has its own accent and emblem. Baraat uses the sunset procession painting with a gently swaying ceremonial parasol. Animation runs only in visible event sections. Reduced-motion mode keeps the emblems still and moves directly to the chosen ceremony.

## Family, venue and guest chambers

The courtyard inscription reveals the names and closing line in sequence above the fountain. The separate gallery brings two lotus motifs towards the masked original monogram. Golden strokes and a brief petal fall complete the reveal. The main invitation date is revealed on the gold scratch panel in the next countdown chamber. The courtyard uses a focal crop at wide ratios. English names retain Allura and Hindi uses the established Devanagari typeface.

The family letter uses the floral parchment from the supplied scroll painting. Its sides extend with the letter and optional relatives. Two family inscriptions wrap into a single column on phones. In the optional guest chambers, a carved-arch location pin or lotus introduces an ivory sheet against the courtyard. A guest can jump directly here from the itinerary. Addresses and map controls remain stationary and selectable. Embedded maps mount on request. Reduced-motion mode gives immediate access to the same information.

## Personal invitation and reply

The entrance places the guest name from the URL above the couple's names. English and Hindi names can be supplied independently. The generic greeting welcomes friends and family, and the layout wraps long names on phones.

The RSVP section uses the painted floral parchment, lotus and antique-gold divider. The RSVP parchment frames the live Google Form with the guest name prefilled. The bilingual Open RSVP Form button opens the same form directly. The farewell centers Replay Invitation beneath the garden scene. The original monogram supplies the generic social preview.

## Full-width entrance

The entrance fills the viewport at desktop and mobile sizes. The couple’s names are centered on the door seam. The portrait artwork is cropped at wide ratios. The registered arch and hinges stay fixed while the door leaves rotate. One courtyard painting stays in place behind the moving door leaves. The entrance frame dissolves near the end of the swing. On wide displays the courtyard and garden farewell fill the viewport with focal crops. Reduced motion uses a short dissolve.
