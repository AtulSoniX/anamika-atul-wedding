# Phase 5 · Personal invitations and RSVP

Implemented and verified locally on 8 December 2026. Personal invitations load through the same-origin Node API. The server validates a 256-bit bearer credential, applies ceremony permissions and sends a small guest projection before React mounts the palace. The browser bundle starts with empty schedule and location registries. The general entrance is disabled by default. A subset or a single ceremony retains its timeline, art, navigation and logistics. The existing courtyard, family and prayer chambers, door animation, countdown, maps, calendar and music control continue to work.

## Files and architecture

| Area | Files |
| --- | --- |
| Public experience | Updated `src/main.tsx`, `src/Chambers.tsx`, `src/Logistics.tsx`, `src/wedding.ts`, `index.html`. Added `src/GuestAccess.tsx`, `src/Rsvp.tsx`, `src/guestCopy.ts`, `src/rsvpModel.ts`, `src/rsvp.css`, `src/messages.ts`. |
| Trusted service | New `server/catalog.ts`, `schedule.ts`, `database.mjs`, `invitations.mjs`, `http.mjs`, `start.mjs`, `manage.mjs`, `fixtures.mjs`. |
| PostgreSQL | New `supabase/migrations/202612080001_invitation.sql` creates categories, guests, invitations, ceremonies, permissions, responses, attendance and rate limits. |
| Operator and hosting | New local `scripts/share-invitation.html`, `.env.example`, `vite.config.js`, `public/art/wedding-preview.jpg`. Updated package manifest/lock, ESLint, TypeScript and ignore rules. |
| Tests and captures | New `tests/invitations.test.mjs`, `tests/guest-browser.mjs`, `screenshots/phase-five/`. Updated existing logistics and browser tests to use the server-owned source and explicit fixture access. |
| Documentation | Updated README, DESIGN, AGENTS, ARTWORK, ASSETS and PROGRESS. Added DATABASE, SECURITY and RSVP guides. |

## Verification

- `pnpm run lint` and `pnpm run typecheck` passed. `pnpm test` passed all 23 data and integration tests. The same PostgreSQL migration and query paths run on PGlite for local verification. Tests cover RLS, private projections, invalid/expired/revoked/disabled invitations, per-event limits, two competing edits, retries, deadlines, rollback after an injected attendance-storage failure, rate limits, general allowlisting, WhatsApp encoding and generic metadata.
- `pnpm run build` passed strict TypeScript and Vite production bundling. Vite completed in 1.26 seconds after the type check. The browser JS is 134.35 kB gzip and CSS is 12.71 kB gzip. Vite reports its existing upstream Motion client-directive warnings.
- `pnpm run test:browser` passed the five established sizes, from 320 × 568 to 1440 × 900, plus the configured venue test. The existing UI regression suite supplies an explicit synthetic general itinerary to exercise all eight events.
- `pnpm run test:guests` exercised built assets, the actual HTTP endpoints and a fresh local SQL database. Chrome verified reception-only and Hindi selected-event invitations, a long family name, keyboard-operable controls, reduced motion, accommodation, accepted/declined/pending responses, reload, updates, error fallback and absence of horizontal overflow. A network interruption kept the draft. The operator file tool copied links and messages and produced the intended WhatsApp draft destination using a clipboard double. No message was sent.
- The browser run exposed an issue when two invitation links were opened consecutively in the same tab. The access gate now clears the previous guest view and validates the newly presented credential. The repeat run passed. The persistent synthetic demo was restarted on the final build and the one-, two- and eight-ceremony example links were reread successfully.

[Personal entrance](screenshots/phase-five/personal-entrance.jpg) · [Hindi response parchment](screenshots/phase-five/response-hi.jpg) · [Accepted response](screenshots/phase-five/accepted-response.jpg)

## Deployment status and next phase

No hosted Supabase project, production connection credentials, canonical HTTPS domain or real guest records were available. The production wire connection, hosting ingress, live social previews and physical-device WhatsApp handoff remain unverified. [DATABASE.md](DATABASE.md) covers credentials, schema setup, the restricted login and invitation issuance. [RSVP.md](RSVP.md) covers synthetic links, guest behaviour, options and deadlines. [SECURITY.md](SECURITY.md) covers forwarded links, access boundaries and operational precautions.

Deploy to a private staging environment, migrate Supabase, issue a small set of synthetic invitations, and verify revocation, import, backups, Android/iPhone sharing and RSVP edits there. A future authenticated host dashboard can then manage approved real guests. Bulk sending, reservations, payments, personalised photography and a production admin dashboard are outside this phase.

# Phase 4 · Announcement, families and guest logistics

Implemented 8 December 2026. The public invitation contains the confirmed couple, wedding date, four parents and eight illustrated ceremonies. The announcement and family letter use the requested wording in the selected language. The original monogram appears between two lotus motifs, and the painted parchment surrounds the formal invitation. The countdown still reveals by scratching or keyboard activation. A keyboard regression found at 320 px was corrected by focusing the revealed date during the React commit.

## What guests can use

The festivities index leads to the event chambers and, when configured, directly to the venue and guest-assistance chambers. Each event can use a shared venue or its own local overrides. The Baraat separates the assembly point, destination and optional procession route. The venue sheet supports a guest-requested map, directions, external pin, confirmed clipboard feedback, native sharing and WhatsApp fallback. Accommodation, travel, parking and approved contacts render independently. Calendar downloads and Google Calendar templates require a valid confirmed start date and time.

## Updated project structure and files

| Files | Change |
| --- | --- |
| `src/wedding.ts`, `src/main.tsx`, `index.html` | Confirmed family data, central configuration, feature switches, announcement, parallax and initial image loading |
| `src/Chambers.tsx`, `src/chambers.css` | Original monogram reveal, family introduction inside the existing scroll, countdown focus correction and removal of portrait slots |
| `src/Festivities.tsx`, `src/ceremonySchedule.ts` | Ceremony information, Baraat, venue shortcuts, ordering, date validation, timed calendar downloads and Google templates |
| New `src/Logistics.tsx`, `src/locations.ts`, `src/logisticsTypes.ts`, `src/logisticsCopy.ts`, `src/logistics.css` | Reusable guest chambers, typed registry and route helpers, bilingual controls and royal parchment styling |
| `scripts/prepare_chambers.py`, new `public/art/invitation-parchment.webp` | Responsive nine-slice floral parchment cropped from the supplied invitation painting |
| `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, new `eslint.config.js` | Local linting, strict checks, native Node tests and browser regression commands |
| New `tests/logistics.test.mjs`, `tests/browser.mjs` | Pure-data tests, production browser checks, isolated test-only configured venues |
| `README.md`, `DESIGN.md`, `AGENTS.md`, `ARTWORK.md`, `PROGRESS.md`, new `ASSETS.md` | Configuration guide, design decisions, artwork manifest, contributor workflow and results |
| `screenshots/phase-four/`, `dist/` | Phone captures and regenerated production build |

## Data to supply

Enter approved venue names and full postal addresses in each language, verified Google Maps pins or coordinates, ceremony dates and times, Baraat assembly/departure/arrival and route, hotel and travel arrangements, parking details and authorized public contacts. Additional relatives and family hometowns are optional. [The configuration guide](README.md#venue-and-guest-configuration) lists the fields. All eight ceremony images are present, including the revised Mehendi and Haldi. The reception illustration is the existing lower-resolution crop. A licensed soundtrack is optional and has not been supplied.

## Verification

Development dependencies were installed with pnpm. The painted parchment was cropped with Pillow. Verification used Node 24, local Google Chrome, `pnpm run lint`, `pnpm run typecheck`, `pnpm test`, `pnpm run build` and `pnpm run test:browser`.

- ESLint and strict TypeScript passed. All 11 automated data tests passed. Coverage includes invalid dates, sorted same-day ceremonies, hidden events, venue overrides, invalid external URLs, contact consent, internationalized addresses, optional ends and the prior UTC day for a Kolkata start just after midnight.
- Vite 7.3.8 built the static site in 1.32 seconds after TypeScript checking. The main JavaScript bundle measured 130.08 kB gzip, and CSS measured 11.74 kB gzip. Rollup logged ignored upstream Motion “use client” directives during bundling.
- The production browser checks cover the entrance button, door transforms, static frame, complete courtyard painting, announcement focus, silent music control, prayer, monogram, scroll, physical scratch or keyboard date reveal, all eight paintings and ceremony effects, keyboard timeline, language switching, replay and horizontal bounds. Ceremony artwork and embedded maps were absent from the closed entrance requests.
- The populated browser check injects synthetic venues and contacts in memory on a separate local development instance. It verifies a shared ceremony location, approved and withheld contacts, separate Baraat destinations and waypoints, bilingual travel and family details, a real .ics download and Google template, clipboard success and failure, native-share and WhatsApp fallback, and a loaded or stalled embedded map. Its test doubles keep Google Maps, the clipboard, the OS share sheet and telephony isolated.
- Live wedding pins, an actual OS share sheet, calendar application imports and physical iOS/Android WhatsApp browsers still require on-device verification. Cross-origin map providers can display an internal error document without notifying the parent page. Direct location and directions links remain available throughout.

The final production run passed at all five sizes. There were no page exceptions or HTTP errors in these production runs.

| Viewport | Initial language | Motion | Ceremony sections verified |
| --- | --- | --- | --- |
| 320 × 568 | Hindi | Reduced | 8 of 8 |
| 390 × 844 | English | Full | 8 of 8 |
| 430 × 932 | English | Reduced | 8 of 8 |
| 768 × 1024 | Hindi | Reduced | 8 of 8 |
| 1440 × 900 | English | Full | 8 of 8 |

[Courtyard announcement](screenshots/phase-four/announcement-en.jpg) · [Family letter](screenshots/phase-four/family-en.jpg) · [Hindi monogram gallery](screenshots/phase-four/monogram-hi.jpg) · [Baraat](screenshots/phase-four/baraat-en.jpg) · [Venue with test data](screenshots/phase-four/fixture-venue-en.jpg)

**Next phase.** Gather the confirmed itinerary and approved public logistics, populate the central registry, then verify each real destination, calendar import and share handoff on an iPhone and an Android phone before distributing the invitation.

# Phase 3 · Royal wedding festivities

Completed 7 December 2026. The countdown now leads to an eight-stop illustrated timeline. Baraat follows Haldi and precedes the wedding in the configured sequence. Each event has its own full-height chamber, a ceremony emblem, and a route back to the timeline. Reception uses the lower-right hall in the supplied montage.

## Verification

The production build passed TypeScript checks and Vite bundling. Headless Chrome tested the files from `dist/` with the normal palace entrance as the starting point.

| Viewport | Language at capture | Motion | Result |
| --- | --- | --- | --- |
| 1440 × 900 | English | Full | All eight chambers passed |
| 390 × 844 | Hindi | Full | All eight chambers passed |
| 320 × 568 | Hindi | Reduced | All eight chambers passed with static emblems |

- Both full-motion runs checked 3D door rotation, courtyard arrival and replay. No ceremony images were requested at the closed entrance.
- At each timeline stop, keyboard selection reached the correct chamber, transferred focus, loaded its image and preserved horizontal bounds. Back-to-timeline and next-event links worked. Both language selections displayed all eight expected titles.
- The wedding download contained an all-day start of 31 January 2027, its translated summary and no invented location. Undated ceremonies omitted the download action.
- A temporary ninth ceremony tested venue, address, dress code and invitation in both languages, a correctly encoded Google Maps destination, and an actual timed file download. The test time of 16:30 in Kolkata exported as 11:00 UTC. The fixture ran only in the test browser.
- Schedule checks covered dated slots, same-day time order and a midnight-adjacent Kolkata event converting to the previous UTC date. Calendar checks covered UTF-8 line folding, newlines, punctuation and both languages.
- Offscreen chambers had no active animations after navigation settled. The 95th percentile frame interval across 112 sampled intervals per viewport was 16.7 ms on desktop and phone, and 16.8 ms in reduced motion. These are short samples from local headless Chrome with emulated viewports. Production runs reported no page exceptions or HTTP errors.

Only the wedding date is confirmed. Ceremony times, venues and addresses await configuration. The source paintings and lower-resolution reception crop are listed in [the artwork manifest](ARTWORK.md). The current public event list can later be replaced with a guest-authorized list.

[Desktop chamber previews](screenshots/festivities-desktop.webp) · [Phone chamber previews](screenshots/festivities-phone.webp)

# Phase 2 implementation and verification

Completed 4 December 2026. The local app now opens through the existing hinged doors, reveals the courtyard, and leads guests through four additional chambers.

| Chamber | Delivered |
| --- | --- |
| Ganesh Vandana | Sanskrit invocation and verse, translated blessing, a masked gold shrine, three illuminated diyas, floral petals and slow scroll-linked motion |
| Wedding gallery | English and Hindi names, Sunday wedding date, supplied monogram, floral surround and two configurable illustration niches |
| Formal invitation | Bilingual invitation with date, configurable family names, ivory paper, floral tooling, seal and vertically unrolling gold handles |
| Countdown | Localized days, hours, minutes and seconds to the beginning of 31 January in Kolkata, with a completed state at zero |

The unobstructed courtyard painting and replay control follow the countdown. The entrance and courtyard reveal retain their date-free inscriptions. A sticky language control serves all four chambers. [Artwork status and replacement instructions](ARTWORK.md) cover the three missing illustrations. The gallery now includes both sets of parents in English and Hindi. The exact wedding time is pending.

## Browser verification

Headless Chrome opened the production build through the normal Open Invitation control. The test used a fixed clock for repeatable countdown checks. No page exceptions or HTTP error responses were observed during the three production runs.

| Viewport | Browser time zone | Motion | Result |
| --- | --- | --- | --- |
| 1440 × 900 | America/New_York | Full | Passed |
| 390 × 844 | Asia/Kolkata | Full | Passed |
| 320 × 568 | Pacific/Honolulu | Reduced | Passed |

- Keyboard activation opened the invitation. Both leaves acquired 3D transforms while the palace frame held its horizontal position. Reduced motion reached the courtyard through the short transition with zero leaf rotation.
- Scroll to Explore brought focus to the prayer chamber. The Sanskrit lines matched the supplied text, the gallery displayed the wedding date, and both versions of the invitation included it.
- The scroll handle was measured between the top and bottom of the parchment during entry, then the complete letter was visible. The reduced-motion run displayed the open letter.
- Each chamber stayed within the viewport width, and each visible illustration loaded. The browser requested none of the three new artwork files while the entrance was closed.
- English and Hindi produced the expected countdown labels, digits and letter order. At 15:25:54 UTC on 29 January 2027 the clock showed 1 day, 3 hours, 4 minutes and 6 seconds. Advancing the clock one second updated the seconds digit. At 18:30 UTC on 30 January the display reached zero in all three time zones.
- The music control displayed its silent-state message. The final courtyard link and replay completed another entrance cycle.
- An additional development-browser run at 844 × 390 injected temporary configuration values in memory. All three image slots rendered with their supplied alternative text. Entering one family's names produced the two matching language attributions. A configured 10:30 Kolkata time reached zero at 05:00 UTC. The selected language persisted after reload.

`pnpm run build` passed TypeScript checking and Vite production bundling. The browser runs covered Chrome desktop rendering and emulated viewport sizes.

[Desktop chamber previews](screenshots/phase-two-desktop.webp) · [Phone chamber previews](screenshots/phase-two-mobile.webp)

## Phase 6 — Wedding office and content publishing

The Node service provides a separate private office at /admin, with email-based hosted authentication and a loopback-only synthetic demo. The office supports side-scoped guest management, CSV/XLSX import, permission presets, token rotation, guest previews, manual sharing status, RSVP correction, accommodation allocation, attendance reports and draft/published invitation content. Additive migrations retain invitations and responses. Padma resort is configured for the wedding. The supplied map is a sharing link; the embed field remains blank.

Verification covers the production build, lint, TypeScript, the PGlite integration suite and local Chrome workflows. Hosted Supabase authentication, TOTP enrollment and mail delivery require staging configuration. See [ADMIN.md](ADMIN.md) for bootstrap steps and [CONTENT_MANAGEMENT.md](CONTENT_MANAGEMENT.md) for publishing and recovery.

Final local results for Phase 6

- Lint, TypeScript and the Vite production build passed. Vite flagged the lazy Excel parser chunk for size.
- All 24 Node tests passed. The office integration covers scoped roles, imports, RSVP validation and correction, allocations, link rotation, private draft preview, publication and revision restore.
- Chrome passed the office navigation and sign-in/out flow, CSV and XLSX imports, duplicate skipping and manual RSVP persistence.
- The private guest browser suite and five-viewport invitation suite passed. The latter includes both full-motion and reduced-motion paths, venue and map actions, Baraat logistics and calendar downloads.
- Synthetic captures are in screenshots/phase-six.

## Phase 7 — Royal Garden Farewell

- The farewell now centers Replay Invitation above the existing music control. The guest-facing invitation sharing action and its fallbacks were removed.

- Added a final garden chamber with the original sunset jharokha painting, the glowing अ–A monogram, localized farewell and date, and Replay Invitation. The garden's reflecting water and painted diya positions drive the light effects. Rose petals and a few drifting gold motes use the existing visual palette. Off-screen ambient animations pause, and reduced motion keeps the composition static.
- The two lazy WebP paintings are about 90 KB and 193 KB. The closed entrance requests neither. The existing palace animation, guest RSVP, venue details, calendar controls and dashboard remain available.
- A single optional same-origin audio element loops after the guest opens the doors or enables music. The controls share mute state and replay leaves the player mounted. No approved recording or separate farewell.png was supplied. The current backdrop uses the original Sunset Jharokha Over Palace Gardens.png, and production uses the existing silent soundtrack state.
- Lint, TypeScript, Vite build, and 24 Node tests passed. Chrome passed the invitation suite at 320, 390, 430, 768 and 1440 pixels, the synthetic guest RSVP and share suite, and the real browser playback path with an isolated silent WAV fixture. Native share payloads were checked with browser stubs. The build still reports the existing Excel-import chunk size advisory.

[Mobile farewell](screenshots/phase-seven/farewell-390.png) · [Desktop farewell](screenshots/phase-seven/farewell-1440.png)

## Confirmed itinerary — 29 January to 1 February 2027

The date-grouped itinerary now has ten ceremonies, with matching RSVP and admin permission IDs. The main celebration date remains 31 January. Phere begins 1 February at 01:00 Kolkata time and Vidaai begins at 04:00. Reception and Jaimala share the 20:00 start on 31 January. The calendar output represents each event independently.

Skysun Hotel and Padma Resort have bilingual addresses and editable Maps search links flagged for final location verification. The Mehendi venue and Baraat assembly point are unconfigured. Jaimala and Vidaai use original palace artwork fallbacks until their dedicated PNGs are supplied.

The additive schedule migration was applied on the local demo. Three synthetic links were checked before and after migration, including a saved RSVP. Their RSVP data and ceremony permissions matched. Existing invitations need an explicit grant to see the two additional ceremonies. Hosted deployments must apply the migration with the configured database owner.

Verification passed for lint, TypeScript, the production build, 26 Node tests, the private guest RSVP flow, the dashboard and imports, and the Chrome invitation at five viewport sizes. The dashboard attendance report shows Wedding / Phere, Jaimala, and Vidaai. The existing Excel-parser chunk-size build advisory remains.

## Full-width entrance refinement

Removed the split desktop composition. The original entrance now fills the scene, with the names and opening control centered on the door seam. The arch stays registered during the hinge rotations, and the courtyard is visible through the growing gap before the landscaping dissolves into the full painting.

Chrome verified full-width artwork, centered names, stationary frame geometry, live door transforms, replay, and courtyard focus. The invitation passed at five viewport sizes, including reduced motion, and the final wide blend was checked at 1440 × 900. The guest RSVP regression suite, lint, typecheck, build, and all 26 automated tests passed.

[Closed entrance](screenshots/phase-four/full-width-entrance.jpg) · [Mid-swing](screenshots/phase-four/full-width-opening.jpg) · [Courtyard](screenshots/phase-four/full-width-courtyard.jpg)

## Desktop courtyard and farewell

The courtyard and farewell now fill the desktop viewport with focal crops from the original portrait paintings. During the door swing, the single courtyard image keeps the same size and position. The entrance frame dissolves near the end of the swing and is removed before the announcement appears. The phone layout and reduced-motion reveal passed browser checks.

The production build, lint, TypeScript, all 26 automated tests, the guest RSVP suite, and the invitation suite at five viewport sizes passed. Browser assertions cover desktop artwork coverage, stable courtyard geometry during the handoff, and removal of the entrance layers.

## Static GitHub Pages release preparation

The current invitation is a static Vite build. The Pages workflow runs on manual dispatch. The former database, API, and office source and packages were removed. The ignored local demo storage was retained. Guest names come from the invitation URL, the approved ten-ceremony itinerary is public, and RSVP opens Google Forms with the guest name and optional invitation reference. Private Sheets setup, link generation, WhatsApp messages and attendance formulas are documented in RSVP.md.

Lint, TypeScript, all 15 automated tests, and the production build passed. Chrome verified the invitation at five viewport sizes, including the door and scroll animations, countdown, Hindi and English, and reduced motion. Music controls were exercised with a local silent WAV. The subpath browser test verified encoded names, Google Forms prefill using a fixture, and generic share links. All 17 primary runtime artworks and all 15 source PNGs decoded. The mobile ceremony portrait payload is 66% smaller in total.

No deployment was run. The real form URL and field keys, restricted response sheet, and GitHub repository setup remain to be supplied. The supplied Google Maps search URLs and Kolkata itinerary were checked in tests. A live Forms submission, final map pins, and Sheets totals with real replies remain unverified.

## WhatsApp invitation handoff

The private Sheets formulas create a URL-encoded link and a WhatsApp message containing that link. The bilingual invitation keeps names and references through language changes and opens prefilled Google Forms in the current browser tab. The generic preview card has the monogram, couple names, and wedding date. Static metadata supplies the public image URL without guest details.

The local mobile-profile Chrome check covers spaces, Hindi text, apostrophes, ampersands, plus and hash signs, and a literal percent escape. It verifies same-tab RSVP, back navigation, generic sharing, and the GitHub Pages subpath. A test on the WhatsApp phone app and a live Google Form remain pending public hosting and real form configuration.
