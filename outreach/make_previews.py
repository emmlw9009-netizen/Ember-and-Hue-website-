"""Build a one-page homepage preview for every lead.

Writes p/<slug>/index.html at the repo root, so each preview is live at
<SITE_URL>/p/<slug>/ once the site deploys. Only real data from Google is
used: name, address, phone, hours, rating and reviews. Service lists are
general to the trade and the business edits them before launch.
Photos are free Unsplash stock photos (no attribution required), picked per trade.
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


IMG = "https://images.unsplash.com/photo-{}?auto=format&fit=crop&q=70&w={}"
# Hand-checked free Unsplash photos per trade: first is the hero, the rest fill the gallery.
PHOTOS = {
    "barber": ["1585747860715-2ba37e788b70", "1599351431202-1e0f0137899a", "1622286342621-4bd786c2447c", "1621605815971-fbc98d665033"],
    "salon": ["1521590832167-7bcbfaa6381f", "1562322140-8baeececf3df", "1560066984-138dadb4c035", "1522337360788-8b13dee7a37e"],
    "nails": ["1604654894610-df63bc536371", "1610992015732-2449b76344bc", "1519014816548-bf5fe059798b"],
    "bakery": ["1517433670267-08bbd4be890f", "1509440159596-0249088772ff", "1555507036-ab1f4038808a", "1486427944299-d1955d23e34d"],
    "mexican": ["1565299585323-38d6b0865b47", "1599974579688-8dbdd335c77f", "1613514785940-daed07799d9b", "1551504734-5ee1c4a1479b"],
    "foodtruck": ["1565299585323-38d6b0865b47", "1565123409695-7b5ef63a2efb", "1599974579688-8dbdd335c77f", "1613514785940-daed07799d9b"],
    "auto": ["1625047509248-ec889cbff17f", "1619642751034-765dfdf7c58e", "1487754180451-c456f719a1fc", "1486006920555-c77dcf18193c"],
    "plumbing": ["1607472586893-edb57bdc0e39", "1585704032915-c3400ca199e7", "1621905252507-b35492cc74b4"],
    "roofing": ["1632759145351-1d592919f522", "1635424710928-0544e8512eae", "1600585154340-be6161a56a0c"],
    "pet": ["1516734212186-a967f81ad0d7", "1587300003388-59208cc962cb", "1548199973-03cce0bbc87b"],
    "liquor": ["1597290282695-edc43d0e7129", "1514362545857-3bc16c4c7d1b"],
    "lawn": ["1558904541-efa843a96f01"],
    "contractor": ["1504307651254-35680f356dfd", "1503387762-592deb58ef4e"],
}
PHOTO_FOR = {
    "barber shop": "barber", "hair salon": "salon", "nail salon": "nails", "lash studio": "salon",
    "dog groomer": "pet", "bakery": "bakery", "donut shop": "bakery", "restaurant": "mexican",
    "food truck": "foodtruck", "auto repair": "auto", "towing service": "auto", "plumber": "plumbing",
    "roofing contractor": "roofing", "general contractor": "contractor", "handyman": "contractor",
    "liquor store": "liquor", "lawn care": "lawn", "landscaping": "lawn", "tree service": "lawn",
}
# Per-trade look: display face, colors. "ink" is the dark brand color, "accent" the action color.
LOOKS = {
    "barber": dict(font="Oswald:wght@500;700", family="'Oswald', 'Arial Narrow', sans-serif", ink="#13233F", accent="#C0392B", on="#FFFFFF", paper="#F3F5F8", tint="#E3E8F0"),
    "soft": dict(font="DM+Serif+Display", family="'DM Serif Display', Georgia, serif", ink="#3D2240", accent="#D9879D", on="#2A1530", paper="#FBF6F7", tint="#F2E4E8"),
    "food": dict(font="Young+Serif", family="'Young Serif', Georgia, serif", ink="#2F1D14", accent="#E9A93B", on="#2F1D14", paper="#FBF4E8", tint="#F1E3CB"),
    "trades": dict(font="Saira+Condensed:wght@600;800", family="'Saira Condensed', 'Arial Narrow', sans-serif", ink="#1F2328", accent="#F5B700", on="#1F2328", paper="#F1F1EE", tint="#E2E2DC"),
    "retail": dict(font="Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800", family="'Bricolage Grotesque', system-ui, sans-serif", ink="#3B1620", accent="#C9A45C", on="#2A0F16", paper="#F7F3EE", tint="#EBE2D6"),
}
LOOK_FOR = {"barber": "barber", "salon": "soft", "nails": "soft", "pet": "soft",
            "bakery": "food", "mexican": "food", "foodtruck": "food", "liquor": "retail"}
DESC = {
    "Haircuts": "Classic cuts, done the way you like them.", "Fades and tapers": "Clean fades, sharp lines.",
    "Beard trims": "Shape-ups and beard work.", "Hot towel shaves": "A straight-razor shave, the old way.",
    "Cuts and styling": "Cuts for every length and texture.", "Color and highlights": "Full color, balayage and touch-ups.",
    "Blowouts": "Smooth, polished, ready to go.", "Treatments": "Conditioning that keeps hair healthy.",
    "Manicures": "Clean, shaped and polished.", "Pedicures": "Relax and walk out refreshed.",
    "Gel and acrylic": "Long-lasting sets and fills.", "Nail art": "Designs from simple to bold.",
    "Full grooms": "Bath, haircut, nails and a bandana.", "Baths": "Shampoo, dry and brush-out.",
    "Nail trims": "Quick trims, no appointment fuss.", "Puppy cuts": "Gentle first grooms for little ones.",
    "Bread": "Baked fresh every morning.", "Pastries": "Sweet and savory, straight from the oven.",
    "Cakes to order": "Birthdays, weddings and everything between.", "Cookies": "By the piece or by the dozen.",
    "Diagnostics": "We find the problem before we fix it.", "Brakes": "Pads, rotors and inspections.",
    "Oil changes": "Quick service so you're back on the road.", "Engine repair": "From check-engine lights to major work.",
    "Leaks and drains": "Clogs, leaks and running toilets fixed fast.", "Water heaters": "Repairs and replacements.",
    "Fixtures": "Faucets, sinks, toilets and showers.", "Emergency calls": "When it can't wait, call us.",
    "Roof repair": "Leaks and missing shingles handled.", "Replacements": "Full tear-offs and new roofs.",
    "Storm damage": "Help with hail and wind damage.", "Free inspections": "Know where your roof stands.",
    "Beer": "Cold domestic, import and craft.", "Wine": "Everyday bottles and something special.",
    "Spirits": "Whiskey, tequila, vodka and more.", "Party supplies": "Ice, mixers and everything else.",
    "Dine in": "Pull up a chair and stay a while.", "Takeout": "Call ahead and it's ready when you are.",
    "Catering": "Feed the whole crew.", "Daily specials": "Ask what's good today.",
    "Repairs": "Fixed right the first time.", "Installs": "New equipment, installed properly.",
    "Estimates": "Straight answers on price.", "Service calls": "We come to you.",
    "Mowing": "Weekly and biweekly service.", "Leaf cleanup": "Fall cleanups done quickly.",
    "Trimming": "Edging and trimming for a clean finish.", "Seasonal care": "Spring and fall lawn care.",
    "Remodeling": "Kitchens, baths and more.", "New builds": "From plans to finished project.",
    "Free estimates": "Tell us about your project.",
    "Collision repair": "Back to pre-accident condition.", "Paint and refinishing": "Color-matched paint that disappears.",
    "Dent repair": "Dings, dents and hail damage.", "Insurance claims": "We work with your insurance company.",
    "Tires": "New tires, mounting and balancing.", "Alignments": "Straight driving, even tire wear.",
    "Towing": "Around-the-clock towing when you need it.",
}
STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.6 5.5 6 .7-4.5 4.1 1.2 5.9L10 14.8l-5.3 2.9 1.2-5.9L1.4 7.7l6-.7z"/></svg>'


def page(lead):
    town = lead["town"] or "town"
    pk = PHOTO_FOR.get(lead["category"], "")
    photos = PHOTOS.get(pk, [])
    look = LOOKS[LOOK_FOR.get(pk, "trades" if lead["group"] == "trades" else {"food": "food", "care": "soft", "retail": "retail"}.get(lead["group"], "trades"))]
    tag, services = LINES.get(lead["category"], DEFAULT_LINES[lead["group"]])
    n = lead["name"].lower()
    if lead["category"] == "auto repair":  # match services to what the shop actually is
        if "collision" in n or "body" in n:
            tag, services = "Collision repair and paint in {town}.", ["Collision repair", "Paint and refinishing", "Dent repair", "Insurance claims"]
        elif "tire" in n:
            tag, services = "Tires and auto repair in {town}.", ["Tires", "Alignments", "Brakes", "Oil changes"]
        elif "towing" in n:
            tag, services = "Auto repair and 24-hour towing in {town}.", ["Towing", "Diagnostics", "Brakes", "Engine repair"]
    tag = tag.format(town=town)
    hours = json.loads(lead["hours"] or "[]")
    phone = lead["phone"]
    tel = re.sub(r"[^0-9+]", "", phone)
    name = lead["name"].replace(" , ", ", ")
    addr = (lead["address"] or "").replace(", USA", "")
    q = re.sub(r"\s+", "+", f"{name} {addr or town + ' KS'}")
    directions = lead["maps_url"] or "https://www.google.com/maps/search/?api=1&query=" + q
    rating = float(lead["rating"] or 0)
    reviews = int(float(lead["reviews"] or 0))
    show_rating = rating >= 4 and reviews >= 5
    food = lead["group"] == "food"

    hero_bg = (f"linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,.15) 35%,rgba(0,0,0,.78) 100%),"
               f"url('{IMG.format(photos[0], 1800)}') center/cover no-repeat") if photos else look["ink"]
    stars = f'<span class="stars" aria-label="{rating:.1f} out of 5 stars">{STAR * 5}</span>'
    rating_pill = (f'<a class="pill" href="{e(directions)}">{stars}<b>{rating:.1f}</b><span>{reviews:,} Google reviews</span></a>'
                   if show_rating else "")
    call = f'<a class="btn btn-main" href="tel:{e(tel)}">Call {e(phone)}</a>' if phone else ""
    second = (f'<a class="btn btn-ghost" href="{e(directions)}">Get directions</a>' if addr
              else (f'<a class="btn btn-ghost" href="sms:{e(tel)}">{"Text us" if food else "Text for a quote"}</a>' if tel else ""))

    cards = "".join(f'<li><h3>{e(s)}</h3><p>{e(DESC.get(s, ""))}</p></li>' for s in services)
    gal = photos[1:4]
    gallery = ""
    if len(gal) >= 2:
        gallery = '<section class="gallery" aria-label="Photos"><div class="wrap grid g' + str(len(gal)) + '">' + "".join(
            f'<img src="{IMG.format(p, 900)}" alt="" loading="lazy">' for p in gal) + "</div></section>"

    proof = ""
    if show_rating:
        proof = f"""<section class="proof"><div class="wrap proof-in">
  <div class="big">{rating:.1f}</div>
  <div><div class="stars lg">{STAR * 5}</div>
  <p class="proof-line">Rated {rating:.1f} out of 5 by {reviews:,} customers on Google.</p>
  <a class="link" href="{e(directions)}">Read the reviews</a></div></div></section>"""

    hours_html = ""
    if hours:
        rows = "".join(f'<tr data-day="{i}"><th scope="row">{e(h.split(":", 1)[0])}</th><td>{e(h.split(":", 1)[1].strip() if ":" in h else "")}</td></tr>'
                       for i, h in enumerate(hours))
        hours_html = f'<h3>Hours</h3><table class="hours">{rows}</table>'
    if addr:
        where = f'<h3>Address</h3><p class="addr">{e(addr)}</p>'
        mapframe = (f'<iframe class="map" title="Map to {e(name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" '
                    f'src="https://maps.google.com/maps?q={e(q)}&amp;z=15&amp;output=embed"></iframe>')
    else:
        where = (f'<h3>{"Where to find us" if food else "Service area"}</h3><p class="addr">'
                 + (f"Around {e(town)}. Call to find out where we are today." if food else f"{e(town)} and the surrounding area.") + "</p>")
        mapframe = (f'<iframe class="map" title="Map of {e(town)}" loading="lazy" '
                    f'src="https://maps.google.com/maps?q={e(town)}+KS&amp;z=11&amp;output=embed"></iframe>')
    fonts = f"https://fonts.googleapis.com/css2?family={look['font']}&family=Inter:wght@400;500;600;700&display=swap"
    hero_class = "hero" + ("" if photos else " hero-plain")

    og_img = (IMG.format(photos[0], 1200) + "&h=630") if photos else "https://emberandhue.com/og-image.jpg"
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{e(name)} | {e(town)}, KS</title>
<meta name="description" content="{e(name)} in {e(town)}, KS. {e(tag)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ember &amp; Hue">
<meta property="og:title" content="{e(name)} | {e(town)}, KS">
<meta property="og:description" content="A website preview made for {e(name)}. {e(tag)}">
<meta property="og:url" content="https://emberandhue.com/p/{slug(lead["name"], lead["town"])}/">
<meta property="og:image" content="{og_img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Website preview for {e(name)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(name)} | {e(town)}, KS">
<meta name="twitter:image" content="{og_img}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://images.unsplash.com">
<link href="{fonts}" rel="stylesheet">
<style>
:root{{--ink:{look['ink']};--accent:{look['accent']};--on:{look['on']};--paper:{look['paper']};--tint:{look['tint']};
 --display:{look['family']};--body:'Inter',system-ui,sans-serif}}
*{{box-sizing:border-box}}
html{{scroll-behavior:smooth}}
body{{margin:0;background:var(--paper);color:var(--ink);font:400 17px/1.6 var(--body);-webkit-font-smoothing:antialiased}}
a{{color:inherit}}
img{{display:block;max-width:100%}}
:focus-visible{{outline:3px solid var(--accent);outline-offset:3px}}
.wrap{{max-width:1120px;margin:0 auto;padding:0 20px}}
h1,h2,h3{{font-family:var(--display);margin:0;line-height:1.05}}
.eh{{background:#18171C;color:#D9D7E0;font-size:13px;line-height:1.4;padding:8px 0}}
.eh .wrap{{display:flex;gap:6px 14px;justify-content:space-between;align-items:center;flex-wrap:wrap}}
.eh a{{color:#F6B042;font-weight:600;text-decoration:none}}
nav.top{{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--ink) 92%,transparent);backdrop-filter:blur(8px);color:#fff}}
nav.top .wrap{{display:flex;align-items:center;justify-content:space-between;gap:16px;height:64px}}
.brand{{font-family:var(--display);font-size:22px;letter-spacing:.01em;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.links{{display:none;gap:28px;font-size:15px;font-weight:500}}
.links a{{text-decoration:none;opacity:.85}}.links a:hover{{opacity:1}}
.navcall{{background:var(--accent);color:var(--on);text-decoration:none;font-weight:700;font-size:15px;padding:10px 16px;border-radius:999px;white-space:nowrap}}
.hero{{min-height:min(88vh,760px);background:{hero_bg};color:#fff;display:flex;align-items:flex-end}}
.hero-plain{{min-height:auto;padding-top:72px}}
.hero .wrap{{width:100%;padding-bottom:56px}}
.pill{{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(6px);
 padding:7px 14px;border-radius:999px;font-size:14px;text-decoration:none;margin-bottom:22px}}
.pill b{{font-size:15px}}
.stars{{display:inline-flex;gap:2px;color:#FFC83D}}
.stars svg{{width:15px;height:15px;fill:currentColor}}
.hero h1{{font-size:clamp(46px,9vw,104px);font-weight:700;max-width:14ch;letter-spacing:-.01em;text-wrap:balance}}
.hero .tag{{font-size:clamp(19px,2.4vw,24px);margin:18px 0 0;max-width:34ch;color:rgba(255,255,255,.9)}}
.actions{{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}}
.btn{{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:0 26px;border-radius:999px;font-weight:700;text-decoration:none;font-size:17px}}
.btn-main{{background:var(--accent);color:var(--on)}}
.btn-ghost{{border:2px solid rgba(255,255,255,.85);color:#fff}}
section{{scroll-margin-top:70px}}
.services{{padding:88px 0 72px}}
.kicker{{font-size:15px;font-weight:600;color:color-mix(in srgb,var(--ink) 65%,var(--paper));margin:0 0 10px}}
.services h2,.visit h2{{font-size:clamp(34px,5vw,54px);max-width:18ch}}
.cards{{list-style:none;margin:40px 0 0;padding:0;display:grid;gap:14px;grid-template-columns:1fr}}
.cards li{{background:#fff;border-radius:18px;padding:26px 24px;border-top:5px solid var(--accent)}}
.cards h3{{font-size:25px}}
.cards p{{margin:8px 0 0;color:color-mix(in srgb,var(--ink) 72%,#fff)}}
.gallery .grid{{display:grid;gap:12px;grid-template-columns:1fr 1fr}}
.gallery img{{width:100%;height:220px;object-fit:cover;border-radius:16px;background:var(--tint)}}
.gallery .g3 img:first-child{{grid-column:1/-1;height:300px}}
.proof{{padding:72px 0}}
.proof-in{{display:flex;align-items:center;gap:28px;flex-wrap:wrap}}
.big{{font-family:var(--display);font-size:clamp(88px,14vw,150px);line-height:.85;color:var(--ink)}}
.stars.lg svg{{width:26px;height:26px}}
.stars.lg{{color:var(--accent)}}
.proof-line{{font-size:clamp(20px,2.4vw,26px);margin:10px 0 12px;max-width:26ch;line-height:1.35}}
.link{{font-weight:700;text-underline-offset:4px}}
.visit{{background:var(--ink);color:#fff;padding:80px 0}}
.visit-in{{display:grid;gap:36px;grid-template-columns:1fr}}
.visit h3{{font-family:var(--body);font-size:14px;font-weight:600;color:rgba(255,255,255,.65);margin:28px 0 6px}}
.addr{{font-size:20px;margin:0}}
.phone{{font-family:var(--display);font-size:clamp(30px,4vw,40px);text-decoration:none;color:var(--accent)}}
.hours{{border-collapse:collapse;font-size:16px}}
.hours th{{text-align:left;font-weight:500;padding:5px 24px 5px 0;color:rgba(255,255,255,.75)}}
.hours td{{padding:5px 0}}
.hours tr.today th,.hours tr.today td{{color:var(--accent);font-weight:700}}
.map{{width:100%;height:100%;min-height:320px;border:0;border-radius:18px;background:rgba(255,255,255,.08)}}
.cta{{padding:80px 0;text-align:left}}
.cta h2{{font-size:clamp(34px,5vw,56px);max-width:16ch}}
.cta .actions .btn-ghost{{border-color:var(--ink);color:var(--ink)}}
footer{{border-top:1px solid var(--tint);padding:28px 0 110px;font-size:14px;color:color-mix(in srgb,var(--ink) 70%,var(--paper))}}
footer .wrap{{display:flex;gap:8px 24px;flex-wrap:wrap;justify-content:space-between}}
.dock{{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;gap:10px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));
 background:color-mix(in srgb,var(--paper) 94%,transparent);backdrop-filter:blur(8px);border-top:1px solid var(--tint)}}
.dock a{{flex:1;min-height:50px;font-size:16px}}
.dock .btn-ghost{{border-color:var(--ink);color:var(--ink)}}
@media(min-width:760px){{
 .links{{display:flex}}
 .cards{{grid-template-columns:1fr 1fr}}
 .gallery .grid{{grid-template-columns:repeat(3,1fr)}}
 .gallery .g3 img:first-child{{grid-column:auto;height:340px}}
 .gallery .g2{{grid-template-columns:1fr 1fr}}
 .gallery .g2 img{{height:400px}}
 .gallery img{{height:340px}}
 .visit-in{{grid-template-columns:.9fr 1.1fr;align-items:stretch}}
 .dock{{display:none}}
 footer{{padding-bottom:28px}}
}}
@media (prefers-reduced-motion:no-preference){{
 .hero h1,.hero .tag,.hero .actions,.pill{{animation:rise .8s cubic-bezier(.2,.7,.2,1) both}}
 .hero .tag{{animation-delay:.08s}}.hero .actions{{animation-delay:.16s}}
 @keyframes rise{{from{{opacity:0;transform:translateY(18px)}}to{{opacity:1;transform:none}}}}
}}
</style>
</head>
<body>
<div class="eh"><div class="wrap"><span>A free website preview made for {e(name)} by Ember &amp; Hue.</span>
<a href="mailto:{config.SENDER_EMAIL}?subject={e(name)}%20website">Make it yours</a></div></div>
<nav class="top" aria-label="Main"><div class="wrap">
 <a class="brand" href="#top">{e(name)}</a>
 <div class="links"><a href="#services">Services</a><a href="#visit">{"Visit" if addr else "Contact"}</a></div>
 {f'<a class="navcall" href="tel:{e(tel)}">Call now</a>' if tel else ""}
</div></nav>
<header class="{hero_class}" id="top"><div class="wrap">
 {rating_pill}
 <h1>{e(name)}</h1>
 <p class="tag">{e(tag)}</p>
 <div class="actions">{call}{second}</div>
</div></header>
<main>
<section class="services" id="services"><div class="wrap">
 <p class="kicker">What we do</p>
 <h2>Everything you come to {e(name)} for.</h2>
 <ul class="cards">{cards}</ul>
</div></section>
{gallery}
{proof}
<section class="visit" id="visit"><div class="wrap visit-in">
 <div>
  <h2>{"Come see us" if addr else "Get in touch"}</h2>
  {where}
  {f'<h3>Phone</h3><a class="phone" href="tel:{e(tel)}">{e(phone)}</a>' if phone else ""}
  {hours_html}
 </div>
 {mapframe}
</div></section>
<section class="cta"><div class="wrap">
 <h2>{"Hungry? Give us a call." if food else "Ready when you are."}</h2>
 <div class="actions">{call}{f'<a class="btn btn-ghost" href="{e(directions)}">Get directions</a>' if addr else ""}</div>
</div></section>
</main>
<footer><div class="wrap"><span>&copy; {e(name)}, {e(town)}, Kansas</span><span>{e(phone)}</span></div></footer>
<div class="dock">{call.replace(f"Call {e(phone)}", "Call") if call else ""}{f'<a class="btn btn-ghost" href="{e(directions)}">Directions</a>' if addr else ""}</div>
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
