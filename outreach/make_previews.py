"""Build a one-page homepage preview for every lead.

Writes p/<slug>/index.html at the repo root, so each preview is live at
<SITE_URL>/p/<slug>/ once the site deploys. Only real data from Google is
used: name, address, phone, hours, rating and reviews. Service lists are
general to the trade and the business edits them before launch.
"""
import csv, html, json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import config

ROOT = Path(__file__).resolve().parent.parent
LEADS = Path(__file__).parent / "data" / "leads.csv"
OUT = ROOT / "p"

THEMES = {
    "care": dict(
        font="Archivo+Narrow:wght@500;700", family="'Archivo Narrow', 'Arial Narrow', sans-serif",
        bg="#F4F5F8", ink="#14284B", accent="#C8102E", soft="#DCE2EE", on_accent="#FFFFFF",
        sign="pole", hero_bg="#14284B", hero_ink="#FFFFFF"),
    "food": dict(
        font="Young+Serif", family="'Young Serif', Georgia, serif",
        bg="#FBF2E3", ink="#3A2419", accent="#F2C46B", soft="#EFDFC6", on_accent="#3A2419",
        sign="board", hero_bg="#3A2419", hero_ink="#FBF2E3"),
    "trades": dict(
        font="Saira+Condensed:wght@600;800", family="'Saira Condensed', 'Arial Narrow', sans-serif",
        bg="#EDEDE8", ink="#1D1D1B", accent="#FFC20E", soft="#D9D9D2", on_accent="#1D1D1B",
        sign="plate", hero_bg="#1D1D1B", hero_ink="#EDEDE8"),
    "retail": dict(
        font="Bricolage+Grotesque:opsz,wght@12..96,500;12..96,800", family="'Bricolage Grotesque', system-ui, sans-serif",
        bg="#E9F0E6", ink="#2E4A3A", accent="#E7A3B6", soft="#D5E2D0", on_accent="#2E4A3A",
        sign="placard", hero_bg="#2E4A3A", hero_ink="#F6F9F4"),
}

LINES = {
    "barber shop": ("Clean cuts and sharp fades in {town}.", ["Haircuts", "Fades and tapers", "Beard trims", "Hot towel shaves"]),
    "hair salon": ("Color, cuts and styling in {town}.", ["Cuts and styling", "Color and highlights", "Blowouts", "Treatments"]),
    "nail salon": ("Manicures and pedicures in {town}.", ["Manicures", "Pedicures", "Gel and acrylic", "Nail art"]),
    "lash studio": ("Lash extensions and lifts in {town}.", ["Classic sets", "Volume sets", "Lash lifts", "Fills"]),
    "tattoo shop": ("Custom tattoo work in {town}.", ["Custom pieces", "Flash", "Cover-ups", "Touch-ups"]),
    "massage therapist": ("Massage therapy in {town}.", ["Swedish massage", "Deep tissue", "Sports massage", "Gift cards"]),
    "dog groomer": ("Dog grooming in {town}.", ["Full grooms", "Baths", "Nail trims", "Puppy cuts"]),
    "bakery": ("Fresh baked goods in {town}.", ["Bread", "Pastries", "Cakes to order", "Cookies"]),
    "cafe": ("Coffee and a good place to sit in {town}.", ["Espresso drinks", "Drip coffee", "Breakfast", "Pastries"]),
    "donut shop": ("Fresh donuts in {town}, every morning.", ["Donuts", "Kolaches", "Coffee", "Dozens to go"]),
    "auto repair": ("Honest auto repair in {town}.", ["Diagnostics", "Brakes", "Oil changes", "Engine repair"]),
    "plumber": ("Plumbing repair in {town} and nearby.", ["Leaks and drains", "Water heaters", "Fixtures", "Emergency calls"]),
    "electrician": ("Licensed electrical work in {town}.", ["Repairs", "Panels", "Lighting", "New wiring"]),
    "handyman": ("Home repairs done right in {town}.", ["Repairs", "Drywall", "Painting", "Assembly"]),
    "house cleaning": ("House cleaning in {town}.", ["Regular cleaning", "Deep cleans", "Move-out cleans", "Offices"]),
    "lawn care": ("Lawn care in {town}.", ["Mowing", "Leaf cleanup", "Trimming", "Seasonal care"]),
    "landscaping": ("Lawn care and landscaping in {town}.", ["Mowing", "Landscaping", "Cleanups", "Seasonal care"]),
    "tree service": ("Tree and lawn care in {town}.", ["Tree trimming", "Tree removal", "Lawn care", "Cleanups"]),
    "general contractor": ("Building and remodeling in {town}.", ["Remodeling", "Repairs", "New builds", "Free estimates"]),
    "bbq food truck": ("Smoked barbecue in {town}.", ["Brisket", "Pulled pork", "Ribs", "Catering"]),
    "liquor store": ("Beer, wine and spirits in {town}.", ["Beer", "Wine", "Spirits", "Party supplies"]),
    "roofing contractor": ("Roofing you can count on in {town}.", ["Roof repair", "Replacements", "Storm damage", "Free inspections"]),
    "florist": ("Fresh flowers in {town}.", ["Arrangements", "Weddings", "Sympathy flowers", "Delivery"]),
    "thrift store": ("Good finds in {town}.", ["Clothing", "Furniture", "Housewares", "Donations"]),
    "antique store": ("Antiques and vintage in {town}.", ["Furniture", "Collectibles", "Decor", "Estate pieces"]),
}
DEFAULT_LINES = {
    "food": ("Good food in {town}.", ["Dine in", "Takeout", "Catering", "Daily specials"]),
    "care": ("Appointments and walk-ins in {town}.", ["Services", "Appointments", "Walk-ins", "Gift cards"]),
    "trades": ("Reliable service in {town} and nearby.", ["Repairs", "Installs", "Estimates", "Service calls"]),
    "retail": ("A local shop in {town}.", ["New arrivals", "Gifts", "Local goods", "Special orders"]),
}


def slug(name, town):
    s = re.sub(r"[^a-z0-9]+", "-", f"{name} {town}".lower()).strip("-")
    return s[:60]


def e(s):
    return html.escape(str(s or ""), quote=True)


SIGN_CSS = {
    "pole": """
.sign{position:relative;padding:28px 0 28px 30px}
.sign::before{content:"";position:absolute;left:0;top:0;bottom:0;width:12px;border-radius:6px;
 background:repeating-linear-gradient(135deg,var(--accent) 0 12px,#fff 12px 24px,#2E5AAC 24px 36px,#fff 36px 48px)}
.sign h1{font-weight:700;letter-spacing:.01em;text-transform:none}""",
    "board": """
.sign{display:inline-block;padding:26px 30px 30px;border:3px solid var(--accent);border-radius:14px;
 box-shadow:inset 0 0 0 7px var(--hero-bg),inset 0 0 0 9px rgba(242,196,107,.45)}
.sign h1{font-weight:400}""",
    "plate": """
.sign{display:inline-block;background:var(--accent);color:var(--ink);padding:18px 26px 20px;
 clip-path:polygon(0 0,calc(100% - 22px) 0,100% 22px,100% 100%,22px 100%,0 calc(100% - 22px))}
.sign h1{font-weight:800;line-height:.9}""",
    "placard": """
.sign{display:inline-block;background:var(--accent);color:var(--ink);padding:24px 30px 28px;border-radius:40px 4px 40px 4px}
.sign h1{font-weight:800;letter-spacing:-.01em}""",
}


def page(lead):
    t = dict(THEMES[lead["group"]])
    if lead["group"] == "care" and lead["category"] != "barber shop":
        t = dict(THEMES["retail"])
    town = lead["town"] or "town"
    tag, services = LINES.get(lead["category"], DEFAULT_LINES[lead["group"]])
    tag = tag.format(town=town)
    hours = json.loads(lead["hours"] or "[]")
    phone = lead["phone"]
    tel = re.sub(r"[^0-9+]", "", phone)
    rating = lead["rating"]
    reviews = int(float(lead["reviews"] or 0))
    name = lead["name"]
    directions = lead["maps_url"] or "https://www.google.com/maps/search/?api=1&query=" + re.sub(r"\s+", "+", f"{name} {lead['address'] or town + ' KS'}")

    rating_html = ""
    if rating and reviews >= 3:
        stars = round(float(rating))
        rating_html = (f'<p class="rating"><span aria-hidden="true">{"★" * stars}{"☆" * (5 - stars)}</span> '
                       f'{float(rating):.1f} from {reviews} Google reviews</p>')

    hours_html = ""
    if hours:
        rows = "".join(
            f'<tr data-day="{i}"><th scope="row">{e(h.split(":", 1)[0])}</th><td>{e(h.split(":", 1)[1].strip() if ":" in h else "")}</td></tr>'
            for i, h in enumerate(hours))
        hours_html = f'<div class="block"><h2>Hours</h2><table class="hours">{rows}</table></div>'

    if lead["address"]:
        find_html = (f'<div class="find block"><h2>Find us</h2><address>{e(lead["address"].replace(", USA", ""))}</address>'
                     f'<p><a href="{e(directions)}">Open in Google Maps</a></p></div>')
    else:
        if lead["group"] == "food":
            find_html = (f'<div class="find block"><h2>Where to find us</h2><p class="area">Around {e(town)}. '
                         f'Call to find out where we are today or to book catering.</p></div>')
        else:
            find_html = (f'<div class="find block"><h2>Where we work</h2><p class="area">{e(town)} and the surrounding area. '
                         f'Call or text for a free quote.</p></div>')
    dir_btn = f'<a class="btn btn-line" href="{e(directions)}">Get directions</a>' if lead["address"] else (f'<a class="btn btn-line" href="sms:{e(tel)}">{"Text us" if lead["group"] == "food" else "Text for a quote"}</a>' if tel else "")
    call_btn = f'<a class="btn btn-main" href="tel:{e(tel)}">Call {e(phone)}</a>' if phone else ""
    services_html = "".join(f"<li>{e(s)}</li>" for s in services)
    fonts = f"https://fonts.googleapis.com/css2?family={t['font']}&family=Inter:wght@400;600&display=swap"

    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{e(name)} · {e(town)}</title>
<meta name="description" content="{e(name)} in {e(town)}. {e(tag)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="{fonts}" rel="stylesheet">
<style>
:root{{--bg:{t['bg']};--ink:{t['ink']};--accent:{t['accent']};--soft:{t['soft']};--on-accent:{t['on_accent']};
 --hero-bg:{t['hero_bg']};--hero-ink:{t['hero_ink']};--display:{t['family']};--body:'Inter',system-ui,sans-serif}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--bg);color:var(--ink);font:400 17px/1.6 var(--body);-webkit-font-smoothing:antialiased}}
a{{color:inherit}}
:focus-visible{{outline:3px solid var(--accent);outline-offset:3px}}
.wrap{{max-width:980px;margin:0 auto;padding:0 20px}}
.eh{{background:#2B2A33;color:#ECEBF0;font-size:13px;line-height:1.4;padding:8px 0}}
.eh .wrap{{display:flex;gap:12px;justify-content:space-between;align-items:center;flex-wrap:wrap}}
.eh a{{color:#F6B042;text-decoration:none;font-weight:600}}
.hero{{background:var(--hero-bg);color:var(--hero-ink);padding:56px 0 64px}}
h1,h2{{font-family:var(--display);margin:0}}
.sign h1{{font-size:clamp(44px,11vw,92px);line-height:.95}}
{SIGN_CSS[t['sign']]}
.tag{{font-size:clamp(19px,2.6vw,23px);margin:26px 0 0;max-width:30ch;opacity:.92}}
.rating{{margin:14px 0 0;font-size:15px;opacity:.85}}
.rating span{{color:var(--accent);letter-spacing:2px;margin-right:6px}}
.actions{{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}}
.btn{{display:inline-flex;align-items:center;min-height:50px;padding:0 24px;border-radius:999px;font-weight:600;text-decoration:none;font-size:16px}}
.btn-main{{background:var(--accent);color:var(--on-accent)}}
.btn-line{{border:2px solid currentColor}}
main{{padding:56px 0 72px}}
.grid{{display:grid;gap:44px;grid-template-columns:1fr}}
@media(min-width:760px){{.grid{{grid-template-columns:1.1fr .9fr}}}}
h2{{font-size:30px;margin-bottom:16px}}
.services{{list-style:none;margin:0;padding:0}}
.services li{{padding:14px 0;border-bottom:2px solid var(--soft);font-size:19px}}
.hours{{border-collapse:collapse;width:100%;font-size:16px}}
.hours th{{text-align:left;font-weight:600;padding:8px 16px 8px 0;white-space:nowrap}}
.hours td{{padding:8px 0}}
.hours tr.today{{background:var(--soft);box-shadow:-10px 0 0 var(--soft)}}
.find{{margin-top:36px}}
.find address{{font-style:normal;font-size:18px}}
.find p{{margin:10px 0 0}}
.area{{font-size:19px;max-width:32ch}}
footer{{border-top:2px solid var(--soft);padding:28px 0 40px;font-size:15px}}
footer .wrap{{display:flex;gap:10px 24px;flex-wrap:wrap;justify-content:space-between}}
@media (prefers-reduced-motion:no-preference){{.sign{{animation:rise .7s cubic-bezier(.2,.7,.2,1) both}}
@keyframes rise{{from{{opacity:0;transform:translateY(14px)}}to{{opacity:1;transform:none}}}}}}
</style>
</head>
<body>
<div class="eh"><div class="wrap"><span>A free homepage preview made for {e(name)} by Ember &amp; Hue.</span>
<a href="mailto:{config.SENDER_EMAIL}?subject={e(name)}%20website">Make it yours</a></div></div>
<header class="hero">
 <div class="wrap">
  <div class="sign"><h1>{e(name)}</h1></div>
  <p class="tag">{e(tag)}</p>
  {rating_html}
  <div class="actions">{call_btn}{dir_btn}</div>
 </div>
</header>
<main>
 <div class="wrap grid">
  <div class="block"><h2>What we do</h2><ul class="services">{services_html}</ul></div>
  <div>
   {hours_html}
   {find_html}
  </div>
 </div>
</main>
<footer><div class="wrap"><span>{e(name)}</span><span>{e(phone)}</span></div></footer>
<script>
(function(){{var d=(new Date().getDay()+6)%7;var r=document.querySelector('.hours tr[data-day="'+d+'"]');if(r)r.className='today';}})();
</script>
</body>
</html>
"""


def main():
    with LEADS.open() as f:
        leads = list(csv.DictReader(f))
    for lead in leads:
        s = slug(lead["name"], lead["town"])
        d = OUT / s
        d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(page(lead))
    print(f"Wrote {len(leads)} previews to {OUT}")


if __name__ == "__main__":
    main()
