Paste everything below into a Claude Code session in the Claude desktop app on your computer, with Chrome logged into Facebook and the Claude in Chrome extension on.

---

Find business emails for the Ember and Hue HQ lead list, using my logged-in Chrome.

The leads are in the database of the Claude artifact "Ember and Hue HQ": https://claude.ai/artifact/RmEZxFrkusJ1p2ZXSRZrnm, collection `leads`. Use the ArtifactData tool to read and update it. Each lead has name, cat, town, addr, phone, social (a Facebook URL if known), notes (may contain a Facebook link), email, emailed.

For every lead where `email` is empty and `emailed` is not true, best-rated first (rating × number of reviews):
1. In Chrome, open the business's Facebook page: use the `social` URL or the Facebook link in `notes`. If neither exists, search Facebook for the name and town.
2. Make sure it's the right business: the name and town (or phone or address) must match the HQ lead. If you're not sure, skip it.
3. Read the email from the page's Intro or About section. Copy it exactly. Never guess or build an email.
4. Update that lead in the HQ with `email` set to the address, and add to `notes` the line "Email from Facebook page: <page URL>". Also set `social` to the page URL if it was empty. Pin the write to the version you read.
5. If the page has no email, add the line "No email on Facebook page (<URL>)" to notes so nobody checks it again.
6. Go at a human pace, one page at a time, with a few seconds between pages.

Don't email anyone. Only fill in the HQ. Don't use Composio. When you're done, tell me how many emails you found and list the businesses that have one.
