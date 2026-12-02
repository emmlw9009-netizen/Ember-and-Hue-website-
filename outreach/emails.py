"""Write the personal emails and hand out each day's batch.

  python3 outreach/emails.py batch     -> prints today's emails as JSON (first emails + due follow-ups)
  python3 outreach/emails.py sent ID [followup]  -> records a send
  python3 outreach/emails.py replied ID / optout ID / bounced ID
  python3 outreach/emails.py preview NAME  -> prints the email for one business

Nothing is handed out while config.MAILING_ADDRESS is empty (CAN-SPAM).
"""
import csv, datetime as dt, json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import config
from make_previews import slug

LEADS = Path(__file__).parent / "data" / "leads.csv"
LOG = Path(__file__).parent / "data" / "send_log.csv"
NOUN = {
    "barber shop": "barbershops", "hair salon": "salons", "nail salon": "nail salons", "cafe": "coffee shops",
    "bakery": "bakeries", "auto repair": "auto shops", "florist": "florists", "restaurant": "restaurants",
    "food truck": "food trucks", "bbq food truck": "food trucks", "landscaping": "lawn and landscaping companies",
    "lawn care": "lawn care companies", "tree service": "tree and lawn services", "general contractor": "contractors",
    "dog groomer": "groomers", "roofing contractor": "roofers", "liquor store": "liquor stores", "nail salon": "nail salons", "plumber": "plumbers", "electrician": "electricians", "handyman": "handymen",
}


def url(lead):
    return f"{config.SITE_URL.rstrip('/')}/p/{slug(lead['name'], lead['town'])}/"


def first_email(lead):
    name, town = lead["name"], lead["town"] or "your area"
    noun = NOUN.get(lead["category"], "local businesses")
    reviews = int(float(lead["reviews"] or 0))
    praise = ""
    if reviews >= 15 and float(lead["rating"] or 0) >= 4.5:
        praise = f" {float(lead['rating']):.1f} stars across {reviews} reviews is really something."
    social = (lead.get("social_url") or "").lower()
    where = " beyond the Facebook page" if "facebook" in social else ""
    subject = f"Made a website preview for {name}"
    body = f"""Hi,

I was looking at {noun} in {town} and came across {name}.{praise} I couldn't find a website for you on Google{where}, so I put together a quick homepage to show what one could look like:

{url(lead)}

It's free to look at, no strings. If you like it, we can make it yours with your own photos and details. A one-page site is $299.99 and a full site with a few pages is $499.99, and you don't pay anything until you've seen a version you're happy with. You can see more of our work at {config.COMPANY_URL}

Either way, hope business is good.

{config.SENDER_NAME}
Ember & Hue
{config.COMPANY_URL}
{config.SENDER_EMAIL}

--
{config.MAILING_ADDRESS}
If you'd rather not hear from me, just reply "no thanks" and I won't email again."""
    return subject, body


def follow_up(lead):
    subject = f"Re: Made a website preview for {lead['name']}"
    body = f"""Hi again,

Just bringing this back up in case it got buried. Here's the homepage I made for {lead['name']}:

{url(lead)}

Happy to change anything if you'd like to see a different look. Just reply here.

{config.SENDER_NAME}
Ember & Hue
{config.COMPANY_URL}

--
{config.MAILING_ADDRESS}
Reply "no thanks" and I won't email again."""
    return subject, body


def load():
    with LEADS.open() as f:
        return list(csv.DictReader(f))


def save(rows):
    with LEADS.open("w", newline="") as f:
        w = csv.DictWriter(f, list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)


def log(lead_id, what):
    new = not LOG.exists()
    with LOG.open("a", newline="") as f:
        w = csv.writer(f)
        if new:
            w.writerow(["date", "id", "event"])
        w.writerow([dt.date.today().isoformat(), lead_id, what])


def last_sent(lead_id):
    if not LOG.exists():
        return None
    days = [r["date"] for r in csv.DictReader(LOG.open()) if r["id"] == lead_id and r["event"] == "sent"]
    return dt.date.fromisoformat(days[-1]) if days else None


def batch():
    if not config.MAILING_ADDRESS.strip():
        raise SystemExit("MAILING_ADDRESS is empty in outreach/config.py. No emails until it is set.")
    rows, out = load(), []
    today = dt.date.today()
    for r in rows:  # follow-ups first
        if r["status"] == "sent" and r["email"]:
            d = last_sent(r["id"])
            if d and (today - d).days >= config.FOLLOW_UP_AFTER_DAYS:
                s, b = follow_up(r)
                out.append({"id": r["id"], "to": r["email"], "subject": s, "body": b, "kind": "followup"})
    for r in rows:
        if len(out) >= config.DAILY_SEND_LIMIT:
            break
        if r["status"] == "new" and r["email"]:
            s, b = first_email(r)
            out.append({"id": r["id"], "to": r["email"], "subject": s, "body": b, "kind": "first"})
    print(json.dumps(out[: config.DAILY_SEND_LIMIT], indent=1))


def mark(lead_id, status):
    rows = load()
    for r in rows:
        if r["id"] == lead_id:
            r["status"] = status
    save(rows)
    log(lead_id, status if status != "followed_up" else "followup")
    if status == "sent":
        pass


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "batch"
    if cmd == "batch":
        batch()
    elif cmd == "sent":
        mark(sys.argv[2], "followed_up" if len(sys.argv) > 3 else "sent")
        if len(sys.argv) <= 3:
            pass
    elif cmd in ("replied", "optout", "bounced"):
        mark(sys.argv[2], cmd)
    elif cmd == "preview":
        lead = next(r for r in load() if sys.argv[2].lower() in r["name"].lower())
        print("\n\n".join(first_email(lead)))
