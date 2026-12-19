# Google Forms and private guest tracking

## Create and connect the form

1. Create a form in Google Forms. Add the questions below in this order. Keep the additional guest count, ceremony choices, accommodation and blessings optional so someone declining can skip them.
2. Under **Settings**, leave email collection, **Limit to 1 response**, and **View results summary** off if guests should respond without a Google account and keep responses private. In **Responses**, choose the option to link the form to a new or existing spreadsheet. Keep that spreadsheet's general access **Restricted** and grant access only to organisers. Keep the form's editor access restricted separately. [Google Forms response settings](https://support.google.com/docs/answer/2839588?hl=en) · [Connect a response spreadsheet](https://support.google.com/docs/answer/2917686?hl=en)
3. Use the form's **More → Pre-fill form** option. Enter a sample name and reference, then select **Get link**. In that URL, the key beside each test answer is its field ID, for example `entry.123456789`. Copy the full `https://docs.google.com/forms/d/e/…/viewform` responder URL and the two keys. [Google Forms prefill instructions](https://support.google.com/docs/answer/2839588?hl=en)
4. Publish the **form** with the responder access you want. Set `VITE_RSVP_FORM_URL` and `VITE_RSVP_NAME_ENTRY` as described in the README. Set `VITE_RSVP_GUEST_ID_ENTRY` if you use the reference column. The site passes the guest name in the currently selected language and the reference, when supplied. Open a test link, complete a test RSVP and check its row in Sheets.


The RSVP section embeds the live responder form with the guest's selected name prefilled. **Open RSVP Form** opens the same prefilled link directly if the embed is blocked. Publish edits to the same Google Form and guests will get them the next time it loads. Changing the form URL or replacing prefill fields requires updating the corresponding site variables and rebuilding. Responses go directly to Google Forms and the sheet linked under **Responses**. [Google Forms embedding](https://support.google.com/docs/answer/2839588?hl=en#zippy=%2Cembed-a-form-on-a-website-or-blog) · [Google Forms response destinations](https://support.google.com/docs/answer/2917686?hl=en)

| Order | Question | Type and exact options used by the report |
| --- | --- | --- |
| 1 | Guest or family name / अतिथि या परिवार का नाम | Required short answer |
| 2 | Will you attend? / क्या आप शामिल होंगे? | Required multiple choice. `Yes / हाँ`, `No / नहीं` |
| 3 | Invitation reference / आमंत्रण संदर्भ | Short answer. Optional, especially for generic links |
| 4 | How many guests will attend with you, excluding yourself? / आपके अलावा कितने अतिथि शामिल होंगे? | Optional short answer. Enter `0` if attending alone. Leave blank if declining |
| 5 | Ceremonies attending / जिन समारोहों में आप आएँगे | Checkboxes. Use the exact options below |
| 6 | Accommodation request / ठहरने का अनुरोध | Multiple choice. `Yes / हाँ`, `No / नहीं` |
| 7 | Wishes and blessings / शुभकामनाएँ एवं आशीर्वाद | Paragraph |

Use these eight exact checkbox labels. If the existing form offers **Sangeet / संगीत संध्या** or **Mehendi / मेहंदी**, remove those choices from the existing **Ceremonies attending** question and publish the edits. Keep the same question and response sheet to preserve prior RSVPs. The slash belongs inside each label and the options themselves contain no commas.

```
Engagement / सगाई
Tilak / तिलक समारोह
Haldi / हल्दी
Baraat / भव्य बारात आगमन
Jaimala / जयमाला
Reception / स्वागत समारोह
Wedding / Phere / शुभ विवाह / फेरे
Vidaai / विदाई
```

## Generate links and WhatsApp messages in Sheets

Create a **Setup** tab and put the Pages URL in `B1`, including its final slash. Create a **Guests** tab with the following columns. Keep this tab private and assign one unique reference per household, such as `G-042`. Use letters, digits, hyphens or underscores.

| A | B | C | D | E | F |
| --- | --- | --- | --- | --- | --- |
| Invitation reference | Name (English) | Name (Hindi) | Language (`en` or `hi`) | Invitation link | WhatsApp message |

In **Guests!E2**, paste and fill down.

```excel
=IF(OR(A2="",Setup!$B$1=""),"",REGEXREPLACE(TRIM(Setup!$B$1),"/+$","")&"/?name="&ENCODEURL(B2)&"&nameHi="&ENCODEURL(C2)&"&lang="&IF(D2="hi","hi","en")&"&guestId="&ENCODEURL(A2))
```

In **Guests!F2**, paste and fill down. Open the link, choose the recipient and review the personalised message before sending.

```excel
=IF(E2="","",HYPERLINK("https://wa.me/?text="&ENCODEURL(IF(D2="hi","प्रिय "&IF(C2<>"",C2,IF(B2<>"",B2,"मित्रों एवं परिवारजनों"))&","&CHAR(10)&CHAR(10)&"आप सपरिवार अनामिका और अतुल के विवाह उत्सव में 31 जनवरी 2027 को सादर आमंत्रित हैं।", "Dear "&IF(B2<>"",B2,IF(C2<>"",C2,"Friends & Family"))&","&CHAR(10)&CHAR(10)&"Please join us to celebrate Anamika and Atul’s wedding on 31 January 2027.")&CHAR(10)&CHAR(10)&E2),IF(D2="hi","व्हाट्सऐप खोलें","Open WhatsApp")))
```

The WhatsApp formula encodes the whole message, including the already encoded invitation URL. This keeps spaces, Hindi text, plus signs and ampersands intact. Send the test message to yourself once the site is published over HTTPS. In WhatsApp on your phone, tap the invitation, switch languages, and open RSVP. Verify that the generic card shows the couple, monogram and date, and that the name in Google Forms matches the selected language. [WhatsApp click to chat](https://faq.whatsapp.com/5913398998672934/?locale=en_US)

## Ceremony-wise attendance

Keep the raw response tab named **Form responses 1** in submission order. The formulas assume columns A–E are Timestamp, Guest or family name, Will you attend, Invitation reference, and the additional guest count. They find the remaining columns by their headers so a leftover Children column in a previously linked sheet does not affect reporting. If the form collects email or you reorder the first four questions, update the references below.

Create a **Latest** tab with these eight headers in order: Timestamp, Guest or family name, Will you attend, Invitation reference, Additional guests, Ceremonies attending, Accommodation request, and Wishes and blessings. In `A2`, paste and fill down in column A. The formula uses the last response for each registered reference and fills across through column H. Review responses with blank or unknown references in the raw tab. Record their correct reference if the submission matches a registered household. [Google Sheets XLOOKUP](https://support.google.com/docs/answer/12405947?hl=en-GB)

```excel
=IF(Guests!A2="","",LET(headers,'Form responses 1'!$A$1:$Z$1,raw,'Form responses 1'!$A$2:$Z$2000,columns,CHOOSECOLS(raw,1,2,3,4,MATCH("How many guests will attend with you*",headers,0),MATCH("Ceremonies attending*",headers,0),MATCH("Accommodation request*",headers,0),MATCH("Wishes and blessings*",headers,0)),XLOOKUP(Guests!A2,'Form responses 1'!$D$2:$D$2000,columns,"",0,-1)))
```

Create a **Ceremony totals** tab. Paste the eight active checkbox labels into `A2:A9`. Remove the two paused ceremonies from the current totals tab if it already exists. Use **Respondents**, **Additional guests**, and **Total** in `B1:D1`. Paste these into row 2 and fill down. The formulas match a complete comma-delimited option and count only the latest accepting response. Adjust row 2000 consistently if needed.

| Cell | Formula |
| --- | --- |
| B2 | `=SUMPRODUCT(--(Latest!$C$2:$C$2000="Yes / हाँ"),--ISNUMBER(SEARCH(", "&$A2&", ",", "&Latest!$F$2:$F$2000&", ")))` |
| C2 | `=SUMPRODUCT(--(Latest!$C$2:$C$2000="Yes / हाँ"),--ISNUMBER(SEARCH(", "&$A2&", ",", "&Latest!$F$2:$F$2000&", ")),IFERROR(VALUE(REGEXEXTRACT(TRIM(Latest!$E$2:$E$2000&""),"^[0-9]+$")),0))` |
| D2 | `=B2+C2` |

Each selected ceremony counts the person replying plus their additional guests. Review any accepting responses with a blank or invalid guest count before using the totals for catering. Filter **Latest** column G for accommodation requests and read blessings from column H.
