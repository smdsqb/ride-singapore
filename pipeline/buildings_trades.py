"""Maps OSM shop/amenity tags and Overture place categories to the trades in src/build/styles.ts, and picks the real names that may be shown.
Names come from OpenStreetMap only (ODbL), exactly as mapped. Overture names stay behind: its licence for places is not cleared."""
import re, unicodedata

OSM = {
    'shop': {'clothes': 'clothes', 'furniture': 'furniture', 'supermarket': 'supermarket', 'bakery': 'bakery', 'mobile_phone': 'mobile', 'shoes': 'shoes',
             'cosmetics': 'gifts', 'jewelry': 'jewellery', 'motorcycle': 'bikes', 'interior_decoration': 'interior', 'department_store': 'clothes', 'beauty': 'salon',
             'confectionery': 'sweets', 'electronics': 'electronics', 'gift': 'gifts', 'car_repair': 'garage', 'florist': 'florist', 'butcher': 'meat', 'sports': 'sports',
             'coffee': 'cafe', 'hairdresser': 'salon', 'doityourself': 'hardware', 'computer': 'computer', 'optician': 'optician', 'general': 'kirana', 'tiles': 'tiles',
             'trade': 'hardware', 'toys': 'toys', 'convenience': 'kirana', 'variety_store': 'gifts', 'dry_cleaning': 'laundry', 'greengrocer': 'fruit', 'pet': 'pets',
             'bag': 'gifts', 'hardware': 'hardware', 'tattoo': 'salon', 'music': 'electronics', 'bicycle': 'bikes', 'chemist': 'pharmacy', 'frozen_food': 'dairy',
             'massage': 'spa', 'kitchen': 'interior', 'books': 'books', 'wine': 'wine', 'beverages': 'juice', 'photo': 'photo', 'laundry': 'laundry', 'stationery': 'books',
             'dairy': 'dairy', 'watches': 'jewellery', 'tailor': 'tailor', 'tea': 'tea', 'tyres': 'tyres', 'wholesale': 'kirana', 'pastry': 'bakery', 'farm': 'fruit',
             'grocery': 'kirana', 'art': 'gifts', 'alcohol': 'wine', 'car': 'cars', 'bathroom_furnishing': 'tiles', 'games': 'toys'},
    'amenity': {'restaurant': 'restaurant', 'fast_food': 'tiffin', 'bank': 'bank', 'atm': 'atm', 'cafe': 'cafe', 'pharmacy': 'pharmacy', 'clinic': 'clinic', 'childcare': 'preschool',
                'kindergarten': 'preschool', 'food_court': 'restaurant', 'pub': 'bar', 'bar': 'bar', 'ice_cream': 'icecream', 'dentist': 'dental', 'doctors': 'clinic',
                'veterinary': 'pets', 'internet_cafe': 'computer', 'money_transfer': 'bank', 'bureau_de_change': 'bank', 'post_office': 'courier', 'health_post': 'clinic'},
    'tourism': {'hostel': 'hostel', 'guest_house': 'hostel'},
    'office': {'courier': 'courier', 'estate_agent': 'estate', 'insurance': 'office', 'employment_agency': 'office', 'architect': 'office', 'company': 'office', 'it': 'office', 'yes': 'office'},
}
# first match wins; tested against Overture "taxonomy.primary", then "basic_category"
WORDS = [
    ('biryani', 'biryani'), ('bakery', 'bakery'), ('dessert', 'sweets'), ('candy', 'sweets'), ('ice_cream', 'icecream'), ('smoothie_juice', 'juice'), ('juice', 'juice'), ('tea_room', 'tea'), ('bubble_tea', 'tea'),
    ('coffee', 'cafe'), ('cafe', 'cafe'), ('fast_food', 'tiffin'), ('casual_eatery', 'tiffin'), ('indian_restaurant', 'biryani'), ('restaurant', 'restaurant'), ('food_truck', 'tiffin'), ('liquor', 'wine'),
    ('wine', 'wine'), ('beer', 'wine'), ('brewery', 'bar'), ('lounge', 'bar'), ('dance_club', 'bar'), ('barber', 'salon'), ('bar', 'bar'), ('grocery', 'kirana'), ('supermarket', 'supermarket'), ('convenience', 'kirana'),
    ('fruit', 'fruit'), ('vegetable', 'fruit'), ('butcher', 'meat'), ('meat', 'meat'), ('seafood', 'meat'), ('dairy', 'dairy'), ('food_and_beverage_store', 'kirana'), ('pharmacy', 'pharmacy'), ('drug', 'pharmacy'),
    ('dental', 'dental'), ('dentist', 'dental'), ('diagnostic', 'lab'), ('laborator', 'lab'), ('lab_service', 'lab'), ('eye_care', 'optician'), ('eyewear', 'optician'), ('optic', 'optician'),
    ('jewel', 'jewellery'), ('watch', 'jewellery'), ('shoe', 'shoes'), ('footwear', 'shoes'), ('saree', 'saree'), ('traditional_clothing', 'saree'), ('bridal', 'saree'), ('tailor', 'tailor'), ('sewing', 'tailor'), ('fashion_and_apparel', 'clothes'), ('clothing', 'clothes'), ('apparel', 'clothes'),
    ('mobile_phone', 'mobile'), ('phone', 'mobile'), ('computer', 'computer'), ('electronics', 'electronics'), ('appliance', 'electronics'), ('paint', 'paint'), ('tile', 'tiles'), ('bathroom', 'tiles'), ('lighting', 'lights'),
    ('furniture', 'furniture'), ('mattress', 'furniture'), ('hardware_home', 'hardware'), ('hardware', 'hardware'), ('building_supply', 'hardware'), ('interior_design', 'interior'), ('home_goods', 'interior'),
    ('kitchen', 'interior'), ('toy', 'toys'), ('book', 'books'), ('stationer', 'books'), ('sporting', 'sports'), ('flower', 'florist'), ('florist', 'florist'), ('gift', 'gifts'), ('cosmetic', 'gifts'), ('pet', 'pets'), ('veterinar', 'pets'),
    ('print', 'print'), ('photo', 'photo'), ('laundry', 'laundry'), ('dry_clean', 'laundry'), ('travel', 'travel'), ('courier', 'courier'), ('shipping', 'courier'), ('real_estate', 'estate'), ('atm', 'atm'), ('bank', 'bank'),
    ('spa', 'spa'), ('massage', 'spa'), ('beauty', 'salon'), ('hair', 'salon'), ('salon', 'salon'), ('gym', 'gym'), ('fitness', 'gym'), ('yoga', 'gym'), ('tire', 'tyres'), ('motorcycle', 'bikes'), ('bicycle', 'bikes'),
    ('auto_dealer', 'cars'), ('car_dealer', 'cars'), ('vehicle_dealer', 'cars'), ('automotive', 'garage'), ('vehicle_parts', 'garage'), ('preschool', 'preschool'), ('day_care', 'preschool'), ('tutor', 'tutor'),
    ('specialty_school', 'tutor'), ('educational_service', 'tutor'), ('clinic', 'clinic'), ('doctor', 'clinic'), ('health_care', 'clinic'), ('surgery', 'clinic'), ('reproductive', 'clinic'), ('physical_medicine', 'clinic'),
    ('lodging', 'hostel'), ('hostel', 'hostel'), ('shopping', 'clothes'), ('financial', 'office'), ('professional_service', 'office'), ('corporate', 'office'), ('design_service', 'office'), ('legal', 'office'), ('attorney', 'office'),
]
WHOLE = {'hotel', 'resort', 'hospital', 'hindu_place_of_worship', 'christian_place_of_worship', 'muslim_place_of_worship', 'shopping_mall', 'college_university', 'high_school', 'elementary_school', 'movie_theater', 'gas_station', 'fueling_station', 'warehouse_club_store', 'department_store'}
STREET = {'office', 'estate', 'hostel', 'clinic', 'travel', 'tutor', 'interior'}   # trades that are mostly upstairs: used last

# Weights for units nobody mapped (guess: general mix on Madhapur main roads and lanes)
MAIN = {'mobile': 8, 'pharmacy': 6, 'tiffin': 9, 'biryani': 7, 'clothes': 8, 'electronics': 4, 'bakery': 5, 'juice': 5, 'salon': 5, 'restaurant': 5, 'cafe': 4, 'optician': 2, 'jewellery': 2, 'bank': 3, 'atm': 4, 'furniture': 3,
        'tea': 5, 'saree': 3, 'shoes': 2, 'lab': 2, 'print': 3, 'travel': 3, 'estate': 3, 'supermarket': 2, 'sweets': 3, 'gym': 1, 'tiles': 2, 'lights': 1, 'wine': 1, 'closed': 10}
LANE = {'kirana': 14, 'tiffin': 9, 'tea': 7, 'salon': 7, 'laundry': 5, 'tailor': 5, 'print': 5, 'mobile': 5, 'pharmacy': 4, 'fruit': 4, 'meat': 4, 'dairy': 3, 'hardware': 4, 'estate': 4, 'hostel': 5, 'garage': 3, 'juice': 3, 'bakery': 2,
        'gifts': 2, 'clinic': 2, 'computer': 2, 'closed': 16}


def of_osm(t):
    for k, m in OSM.items():
        if t.get(k) in m:
            return m[t[k]]
    return None


def of_overture(p):
    tx = (p.get('taxonomy') or {}).get('primary') or ''
    bc = p.get('basic_category') or ''
    if bc in WHOLE:
        return None
    for s in (tx, bc):
        for w, t in WORDS:
            if w in s:
                return t
    return None


# ---------------------------------------------------------------- real names, OpenStreetMap only
# Left out, node by node: nothing is corrected by guess. A name is replaced only where the node itself carries the right one.
TYPO = {5405054117, 5405054241, 5405054245, 5515637840, 5942734591, 5966837987, 6261439688, 6295709107, 5405059617, 7021303634, 7025820659, 7025820877, 7248877411, 10171328863, 13531355141, 14022778123, 14492709796, 5263372621, 1642224750}
FROM_NODE = {6257480988: 'name:en'}                          # "Oak Wook Interio": its own name:en says Oak Wood Interio
TYPO_WORDS = re.compile(r'Transpotation|Developement', re.I)
ADVERT = re.compile(r'\| Book a service|With Placement|Interior Designer in Hyderabad|delivery in hyderabad|^Seo Development|Guest Wifi|^ValueLine - |^Leo Packers and Movers Hyderabad', re.I)      # a slogan for search engines, not a board
MERGED = re.compile(r'^(Allahabad|Andhra|Syndicate|Lakshmi Vilas|Laxmi Vilas) Bank|^Oriental Bank Of Commerce|^SBH ', re.I)      # merged into other banks 2017 to 2020: the board has changed since
WRONG_TRADE = {5405055354, 5405055428, 7025820863, 5942781126}      # Masti Sports Bar as sports shop, a surgery as cosmetics shop, a spa as cafe, a salon academy as cosmetics shop
PERSON = re.compile(r'^Dr\.? ?B\. ?Srinivas$|^B\. Bicha Reddy$')                                 # only a person's name, no business named
DEAD = re.compile(r'disused|abandoned|demolished|removed|was:|closed', re.I)
UPSTAIRS = {'office', 'hostel'}                              # no front of their own unless mapped on level 0
FILLER = {'the', 'and', 'restaurant', 'hotel', 'cafe', 'shop', 'store', 'stores', 'supermarket', 'super', 'market', 'mart', 'ltd', 'pvt', 'private', 'limited', 'hyderabad', 'hitech', 'hitec', 'city', 'chai', 'atm', 'showroom', 'mobiles', 'studio'}


FOOD = {'tiffin', 'biryani', 'restaurant', 'cafe', 'bakery', 'sweets', 'juice', 'icecream', 'tea', 'bar'}


def same(a, b): return a == b or a in FOOD and b in FOOD


def words(n):
    w = re.findall(r'[a-z0-9]+', unicodedata.normalize('NFKD', n).encode('ascii', 'ignore').decode().lower().replace("'", ''))
    return frozenset(x for x in w if x not in FILLER) or frozenset(w)


def named(e):
    """((trade, name, te, level), None) of an OSM node whose real name may be shown, or (None, reason)."""
    t = e['tags']; n = ' '.join(t[FROM_NODE[e['id']]].split()) if e['id'] in FROM_NODE else ' '.join(t['name'].split())
    if any(DEAD.search(k) or k == 'end_date' for k in t) or t.get('opening_hours') in ('off', 'closed') or t.get('shop') == 'vacant': return None, 'closed'
    tr = of_osm(t)
    if not tr: return None, 'not a shop: ' + ('worship' if t.get('amenity') == 'place_of_worship' else 'hospital, school, hotel, fuel, cinema and other')
    if t.get('source') == 'OpenDataTelangana' and t.get('amenity') == 'childcare': return None, 'childcare centre mapped under the name of its quarter'
    if e['id'] in TYPO or TYPO_WORDS.search(n): return None, 'looks like a typing error'
    if ADVERT.search(n): return None, 'advertising text instead of a name'
    if MERGED.search(n): return None, 'bank merged since'
    if PERSON.search(n): return None, 'only a person named'
    if e['id'] in WRONG_TRADE: return None, 'name and trade contradict each other'
    c = t.get('cuisine', '').lower()
    if tr == 'tiffin' and (t.get('brand') or re.search('burger|pizza|chicken|sandwich|american|mexican|chinese|donut|juice|kebab', c)): tr = 'juice' if 'juice' in c else 'restaurant'       # a tiffin room is South Indian
    if re.search(r'\bkirana\b', n, re.I): tr = 'kirana'       # some are tagged department_store or greengrocer
    te = t.get('name:te', '').strip()
    return (tr, n, te if re.search('[\u0c00-\u0c7f]', te) else None, t.get('level')), None
