# Anamika & Atul · Wedding Invitation

## Review the four-page design

In the local review checkout, use `git switch minimal-four-page` for the current design, `git switch pastel-three-page` for the previous review, or `git switch --detach original-wedding-design` for the original. Run `pnpm dev` after switching. The existing GitHub Pages workflow remains manual.

Guests open the palace doors and reach the invitation, with the Ganesha image and prayer above the couple, families and date reveal. Continue to Celebrations to swipe the jharokha artwork, use the arrow buttons or pick a ceremony indicator. RSVP and venue details expand on request. The garden farewell has its own page with Replay Invitation.

A bilingual static invitation for the wedding celebration on 31 January 2027, with ten ceremonies from 29 January through 1 February in Asia/Kolkata. The invitation opens through the palace doors and continues through the prayer, wedding scroll, scratch-to-reveal countdown, festivities, RSVP, and farewell. See [Artwork](ARTWORK.md) for the original paintings and runtime assets.

## Preview locally

Use Node.js 24 and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the address Vite prints. A personalised path looks like `/?name=Sharma%20Family&nameHi=शर्मा%20परिवार&lang=hi&guestId=G-042`. Use URL encoding when generating links. The base URL alone displays “Dear Friends & Family” in English or its Hindi equivalent. Set `lang=en` or `lang=hi` to choose the initial language. A missing translated name falls back to the spelling provided. The language toggle works throughout.

## Set up RSVP and guest management

Create a Google Form, link its responses to a restricted Google Sheet, and add the name field's prefill key to the site's build settings. The [RSVP and Sheets guide](RSVP.md) has the exact questions, settings, link and WhatsApp formulas, and ceremony attendance report. The RSVP section embeds that live form and offers a direct link as a fallback. Published edits to the same form appear when guests next load the RSVP section. Keep the form editing link and spreadsheet restricted to organisers.

The public site shows the approved itinerary to anyone who opens it. Personalised URLs control the greeting and RSVP prefill. They do not authenticate the recipient. [Privacy and old invitations](SECURITY.md)

## Publish through GitHub Pages

1. When ready, create a **public** GitHub repository for the free Pages plan. Commit the source and public artwork. Keep `.local/`, `.env.local`, guest exports, and family spreadsheets outside GitHub. [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
2. In **Settings → Pages**, choose **GitHub Actions** under **Source**. Use the default GitHub address `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`.
3. In **Settings → Secrets and variables → Actions → Variables**, add `VITE_RSVP_FORM_URL`, `VITE_RSVP_NAME_ENTRY` and, if used, `VITE_RSVP_GUEST_ID_ENTRY`. These three values are part of the public build. Use the responder link, and use field keys in the format `entry.123456789`.
4. When you want to publish, open **Actions → Publish wedding invitation → Run workflow**, select your default branch and run it. The workflow is manual and uses GitHub Pages' configured repository path for assets and sharing. It uploads only `dist/`.
5. Copy the resulting Pages URL into the private sheet. Test a synthetic invitation in a private window and submit a test RSVP. Confirm the response reaches the restricted sheet before sharing real invitations.

For local RSVP setup, copy `.env.example` to `.env.local` and fill in the three RSVP settings. Restart Vite or rebuild after changes. Until the responder URL and name field are configured, the invitation shows an RSVP availability message.

## Maintain the invitation

- Edit approved copy and family details in `src/wedding.ts`. The ceremony dates, venue addresses and Maps URLs are in `src/confirmed-itinerary.ts`. Change event artwork or descriptions in `src/catalog.ts`.
- The main wedding date remains 31 January. Phere and Vidaai begin after midnight on 1 February. Times and calendar files use Asia/Kolkata. The Mehendi venue and Baraat assembly point remain unconfigured. Both supplied Maps URLs are search links pending final pin verification.
- For an approved soundtrack, place the recording in `public/audio/` and set `wedding.music` to its local path, such as `audio/wedding.mp3`. Keep the recording's licence with the project. Music controls appear when a soundtrack is configured.
- Run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`. Run `pnpm test:browser` against the built site and `pnpm test:guests` for a production build served under a simulated GitHub Pages subpath. Browser checks use installed Chrome or the executable in `CHROME_PATH`.
