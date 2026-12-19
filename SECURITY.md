# Invitation and response privacy

The Pages site and approved itinerary are public. A personalised link contains the supplied name in its query string. Anyone holding the link can read or edit it. Use a non-secret household reference such as G-042, and share personalised links directly with each recipient. WhatsApp link previews use the generic wedding metadata.

Keep the guest list, RSVP responses, exports, and any legacy data backups in restricted storage outside the public repository. Only the Google Forms responder URL and field keys belong in the build. The site does not include the spreadsheet URL or call a guest database. Disable the form's response summary for respondents. Restrict editing access on both the form and its linked spreadsheet.

The old bearer-token links and custom admin routes used the retired backend. Send new links built from the Sheets formula. Earlier RSVP records do not automatically transfer to Google Sheets. Keep private copies and reconcile any prior responses in the private sheet before relying on totals. The ignored local demo storage, if present, is retained.
