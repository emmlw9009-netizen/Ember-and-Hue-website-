"""Find businesses within RADIUS_MILES of CENTER that have no real website.

Uses the Google Places API (New). The API key is sent by the environment's
network secret for places.googleapis.com (header X-Goog-Api-Key), or from the
GOOGLE_PLACES_API_KEY environment variable when run elsewhere.

Writes outreach/data/leads.csv. Safe to re-run: existing rows (and any emails
already filled in) are kept, new businesses are appended.
"""
import csv, json, math, os, sys, time, urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import config

DATA = Path(__file__).parent / "data"
LEADS = DATA / "leads.csv"
FIELDS = ["id", "name", "group", "category", "address", "town", "phone", "rating", "reviews",
          "hours", "maps_url", "social_url", "lat", "lng", "miles", "email", "status"]
SOCIAL = ("facebook.com", "instagram.com", "booksy.com", "vagaro.com", "square.site", "yelp.com",
          "linktr.ee", "schedulicity.com", "styleseat.com", "nextdoor.com", "google.com")
MASK = ",".join("places." + f for f in [
    "id", "displayName", "formattedAddress", "websiteUri", "nationalPhoneNumber", "rating",
    "userRatingCount", "businessStatus", "primaryType", "regularOpeningHours", "googleMapsUri", "location",
]) + ",nextPageToken"


def miles(a, b):
    r = 3958.8
    p1, p2 = math.radians(a[0]), math.radians(b[0])
    dp, dl = p2 - p1, math.radians(b[1] - a[1])
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))


def search(query, token=None):
    body = {"textQuery": query, "pageSize": 20}
    if token:
        body["pageToken"] = token
    headers = {"Content-Type": "application/json", "X-Goog-FieldMask": MASK}
    key = os.environ.get("GOOGLE_PLACES_API_KEY")
    headers["X-Goog-Api-Key"] = key or "set-by-proxy"
    req = urllib.request.Request("https://places.googleapis.com/v1/places:searchText",
                                 data=json.dumps(body).encode(), headers=headers)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 503):
                time.sleep(2 ** attempt * 2)
                continue
            raise SystemExit(f"Places API error {e.code}: {e.read().decode()[:300]}")
    return {}


def load():
    if not LEADS.exists():
        return {}
    with LEADS.open() as f:
        return {r["id"]: r for r in csv.DictReader(f)}


def save(rows):
    DATA.mkdir(exist_ok=True)
    with LEADS.open("w", newline="") as f:
        w = csv.DictWriter(f, FIELDS)
        w.writeheader()
        w.writerows(sorted(rows.values(), key=lambda r: float(r["miles"] or 0)))


def main(towns=None, groups=None):
    rows = load()
    towns = towns or config.TOWNS
    added = 0
    for town in towns:
        for group, cats in config.CATEGORIES.items():
            if groups and group not in groups:
                continue
            for cat in cats:
                token = None
                for _page in range(3):
                    res = search(f"{cat} in {town}", token)
                    for p in res.get("places", []):
                        if p.get("businessStatus", "OPERATIONAL") != "OPERATIONAL" or p["id"] in rows:
                            continue
                        site = (p.get("websiteUri") or "").lower()
                        if site and not any(s in site for s in SOCIAL):
                            continue  # already has a real website
                        loc = p.get("location", {})
                        d = miles(config.CENTER, (loc.get("latitude", 0), loc.get("longitude", 0)))
                        if d > config.RADIUS_MILES:
                            continue
                        addr = p.get("formattedAddress", "")
                        parts = [s.strip() for s in addr.split(",")]
                        rows[p["id"]] = {
                            "id": p["id"], "name": p["displayName"]["text"], "group": group,
                            "category": cat, "address": addr,
                            "town": parts[-3] if len(parts) >= 3 else town.split(",")[0],
                            "phone": p.get("nationalPhoneNumber", ""), "rating": p.get("rating", ""),
                            "reviews": p.get("userRatingCount", 0),
                            "hours": json.dumps((p.get("regularOpeningHours") or {}).get("weekdayDescriptions", [])),
                            "maps_url": p.get("googleMapsUri", ""), "social_url": p.get("websiteUri", ""),
                            "lat": loc.get("latitude", ""), "lng": loc.get("longitude", ""),
                            "miles": round(d, 1), "email": "", "status": "new",
                        }
                        added += 1
                    token = res.get("nextPageToken")
                    if not token:
                        break
                    time.sleep(2)
                time.sleep(0.3)
            save(rows)
        print(f"{town}: {len(rows)} leads total", flush=True)
    save(rows)
    print(f"Added {added}. Total {len(rows)} -> {LEADS}")


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("--towns", nargs="*")
    ap.add_argument("--groups", nargs="*", choices=list(config.CATEGORIES))
    a = ap.parse_args()
    main(a.towns, a.groups)
