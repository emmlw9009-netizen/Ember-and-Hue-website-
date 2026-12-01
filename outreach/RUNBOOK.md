# Outreach runbook

How each round of outreach runs. Claude follows these steps every time.

## 1. Pick the next 20
- Source of truth for leads: the **Ember and Hue HQ** board (Leads Tracker), artifact
  https://claude.ai/artifact/RmEZxFrkusJ1p2ZXSRZrnm, collection `leads`.
- Read every lead with the ArtifactData tool. Skip any lead where `emailed` is true.
- Also skip anyone in `outreach/data/leads.csv` with a status other than `new`, and anyone
  already in the Gmail Sent folder of emberandhue22@gmail.com.
- Rank the rest by rating, then review count. Take the top 20 that have an email.
  Leads without an email go on the call list. The team can type emails straight into the HQ's Email column.

## 2. Build previews
- Add the 20 to `outreach/data/leads.csv` (store the HQ doc id in `id`).
- `python3 outreach/make_previews.py`, check a few on a phone-size screenshot,
  then commit and push to `main` so they go live at emberandhueapp.vercel.app/p/<slug>/.

## 3. Send (only when the user says go)
- `python3 outreach/emails.py batch` prints the emails. Send each one with the Gmail
  connector from emberandhue22@gmail.com. Then run `python3 outreach/emails.py sent <id>` for each.

## 4. Log in the HQ, every time
For every email sent, update that lead in the HQ `leads` collection (one batch write):
- `emailed: true`, `emailedBy: "E"` (Elijah), `emailedAt: <send time in ms>`
- `email`: the address used
- `notes`: "Emailed a website preview: <preview link>"
If the business isn't in the HQ yet, create it with the same fields the HQ's "Add business"
form uses (name, cat, phone, email, rating, reviews, mi, addr, town, maps, social, flag,
notes, the four stamp fields with By/At, who).

## Rules
- Never email a business twice. Follow-ups only after 4 days, and only on the user's go.
- Every email carries the mailing address and the "reply no thanks" opt-out.
- If someone replies "no thanks", set their status to `optout` and note it in the HQ.
- Don't use Composio.
