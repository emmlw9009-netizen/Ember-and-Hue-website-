"""Settings for the Ember & Hue outreach pipeline."""

SENDER_NAME = "Elijah"
SENDER_EMAIL = "emberandhue22@gmail.com"
SITE_URL = "https://emberandhueapp.vercel.app"  # hosts the /p/<slug>/ previews
COMPANY_URL = "https://emberandhue.com/"  # our own website, in every email

# Required by CAN-SPAM. Nothing is sent while this is empty.
MAILING_ADDRESS = "509 Frontier Rd, Lawrence, KS"

# 60 miles around Lawrence, KS
CENTER = (38.9717, -95.2353)
RADIUS_MILES = 60

DAILY_SEND_LIMIT = 20
FOLLOW_UP_AFTER_DAYS = 4

TOWNS = [
    "Lawrence, KS", "Topeka, KS", "Kansas City, KS", "Kansas City, MO", "Overland Park, KS",
    "Olathe, KS", "Shawnee, KS", "Lenexa, KS", "Leavenworth, KS", "Lansing, KS",
    "Ottawa, KS", "Baldwin City, KS", "Eudora, KS", "De Soto, KS", "Tonganoxie, KS",
    "Basehor, KS", "Bonner Springs, KS", "Gardner, KS", "Spring Hill, KS", "Paola, KS",
    "Osawatomie, KS", "Garnett, KS", "Burlington, KS", "Emporia, KS", "Osage City, KS",
    "Carbondale, KS", "Holton, KS", "Oskaloosa, KS", "McLouth, KS", "Perry, KS",
    "Atchison, KS", "Independence, MO", "Lee's Summit, MO", "Raytown, MO", "Grandview, MO",
    "Belton, MO", "Raymore, MO", "Liberty, MO", "Gladstone, MO", "North Kansas City, MO",
    "Platte City, MO", "Parkville, MO", "Blue Springs, MO", "Harrisonville, MO",
    "St. Marys, KS", "Wamego, KS", "Louisburg, KS", "Wellsville, KS", "Pleasant Hill, MO",
]

CATEGORIES = {
    "food": ["bakery", "cafe", "restaurant", "food truck", "diner", "bbq restaurant", "donut shop", "deli", "taqueria"],
    "care": ["barber shop", "hair salon", "nail salon", "lash studio", "tattoo shop", "massage therapist", "dog groomer"],
    "trades": ["auto repair", "plumber", "electrician", "handyman", "house cleaning", "lawn care", "roofing contractor",
               "hvac contractor", "towing service", "small engine repair", "upholstery shop", "tailor"],
    "retail": ["florist", "boutique", "gift shop", "thrift store", "antique store", "pet store", "bike shop", "shoe repair"],
}
