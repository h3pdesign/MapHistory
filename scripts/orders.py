"""Build the map of the Christian orders: python3 -I scripts/orders.py FOLDER

FOLDER holds wikidata.json, a copy is in /mnt/project-files/tools/orders. It has all items of Wikidata (CC0) with a point that
are a kind of monastery (Q44613) or belong to a religious order (P611): p point, s number of articles, t classes, o orders,
r religions, m mother houses, k country, f founded and x closed as year and precision, l labels and d descriptions by language.

data/orders.txt describes the orders. A house gets its order from P611, else from its class, else from words in its names and
descriptions. Eastern houses without an order go by country and church. Houses without an order show only if they have a date.
data/orders-places.txt adds the best known houses with texts. Writes map.json and sites.json to public/orders, in the
form of scripts/megaliths.py. Coordinates are steps in 1/10000 degree. data/orders-ways.txt tells what sets the orders apart,
and overview.json holds it for src/ordersOverview.js with the number of houses founded in each century and in each country,
with the second figures of data/orders-habits.txt.
"""
import json
import math
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
out = root / 'public/orders'
NCE = 'https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/'

orders, item_of, words = {}, {}, []
for line in (root / 'data/orders.txt').read_text(encoding='utf-8').splitlines():
    if not line or line.startswith('#'):
        continue
    head, place, en, de, text, german, credit, url, items, *pattern = (part.strip() for part in line.split(' | '))
    key, group, year = head.split()
    name, at = place.rsplit(' ', 1)
    pattern = '|'.join(pattern).strip(' |')
    assert key not in orders and group in 'BWHAFDCMKJSOEPU' and all([en, de, text, german, credit, url]), line
    orders[key] = dict(group=group, year=int(year), place=name, at=[float(v) for v in at.split(',')], names=[en, de], text=[text, german, url if url.startswith('https') else NCE + url])
    for q in items.replace('-', '').split():
        assert q not in item_of, q
        item_of[q] = key
    if pattern:
        words.append((key, re.compile(pattern, re.I)))
index = {key: n for n, key in enumerate(orders)}

# Lands whose houses are mostly Buddhist, Hindu or Jain. There a house needs a sign that it is Christian.
ASIA = set('TH JP CN MN BT NP MM LA KH LK VN KR KP IN TW SG MY HK MO ID BD PK AF'.split())
OTHER = re.compile(r'\b(buddh\w*|gompa|gönpa|tibet\w*|datsan|khurul|wat|lamas\w*|shinto|jain\w*|matha|mutt|vihara|zen|hindu\w*|sufi\w*|tekke|zawiya|dargah|khanqah|dzong|stupa|taois\w*|daois\w*|ramakrishna|hare krishna|swami\w*|vedant\w*|ashram|sikh\w*|bahá|pagan|essen\w*|qumran|mosque|moschee|kagyu\w*|nyingma\w*|gelug\w*|sakya\w*|shambhala|theravad\w*|дацан\w*|хурул\w*|буддий\w*)\b|buddhis|bouddh|budist|будди', re.I)
OTHERS = set('Q427287 Q2567370 Q844619 Q386952 Q3042249 Q1559394 Q65156015 Q54074585 Q11464904 Q11464930 Q11547366 Q2069741 Q12371212 Q4450083 Q3482038 Q19323827 Q25497947 Q13017798 Q48911265 Q11694733 Q845945 Q5393308 Q10729920 Q131908135'.split())
BUDDHIST = set('Q748 Q319218 Q848771 Q471187 Q650035 Q550182 Q815628 Q912221 Q906685 Q639625 Q588362 Q7970362 Q737235 Q132265 Q784270'.split())
CHRISTIAN = re.compile(r'christ|cathol|kathol|orthodox|\bsaint|\bst\.? |\bsan |\bsanta |notre|our lady|abbey|priory|friary|convent|cross|church|kirche|syria|syro|carmel|trappist', re.I)
# What makes an item a house of an order. Others with an order, such as parish churches or schools, stay out.
HOUSE = re.compile(r'monast|monach|kl[oò]ster|kloost|klášter|kláštor|klasztor|kolostor|abb|abt|priory|prior|prieur|convent|konvent|couvent|charterhouse|kartause|certosa|chartreuse|cartuja|friar|nunner|cloister|stift|command|komm?ende|kommende|commander|preceptor|encomienda|hermitage|ermit|eremit|einsied|hospice|carmel|monts?ir|mosteiro|opactwo|przeorat|samostan|manast|mănăst|монаст|манаст|μον[ήη]|lavra|пустын|скит|\bskete|reduction|reducc|redução|mission\b|misi[óo]n\b|ordensburg|motherhouse|mutterhaus|jesuit(en)?(kolleg| college| residence)|college of the soc|colegio|proposto|propst|béguinage|begijnhof|beginenhof|abad[ií]a|abadia|badia|convento|vank|deir|dayr', re.I)
# Parts, finds and registers of a house, and houses of another kind.
PART = re.compile(r'^cultural heritage|\bD-\d-|church of the former|^former .* church$|klosterkirche|abbey church|stiftskirche|abbatiale|klosterbibliothek|abbot.s palace|\bgate\b|torhaus|barn\b|scheune|zehnt|friedhof|cemetery|mill\b|mühle|klosterhof$|stadthof|wirtschaftshof|grange\b|railway|station|street|straße \d|gaststätte|richterhaus|außenanlagen|rathaus|herrenhaus|hotel|parador|bodendenkmal|untertägige|pfarrhaus|\bgart(en|s)\b|garden|brauerei|brewery|museum$|^route |archdeaconry|diocese|bistum|library|gutshof|weingut|\bdistrict\b|municipality|\bforest\b|school in|gymnasium|auberge de|cathedral|kathedrale|dom zu', re.I)
# Classes of Wikidata for monasteries, abbeys, convents and the like.
MONASTERY = set('''Q44613 Q668130 Q140768574 Q708751 Q817056 Q824786 Q780618 Q160742 Q2249216 Q1701174 Q1746003 Q2750108 Q11784935 Q15823107 Q9134984 Q6021560
Q12724218 Q1243067 Q1257742 Q1496106 Q1591234 Q1128397 Q56216478 Q91315817 Q76529788 Q56315868 Q18648725 Q20672229 Q24305436 Q19765902
Q15823129 Q106435710 Q98489726 Q96744603 Q109658711 Q98807406 Q97824060 Q96019931 Q91325574 Q96371565 Q109670594 Q116214645 Q113339929
Q132289901 Q123143398 Q2582322 Q2681175 Q2841526 Q4403733 Q941784 Q7452874 Q11694688 Q12150725 Q4726489 Q5136625 Q6021568 Q56315920
Q102459342 Q89335587 Q96352472 Q96353874 Q96354572 Q96376715 Q16189818 Q97579590 Q94483283 Q109670141 Q112964238 Q113015217 Q113015169
Q113015230 Q132296770 Q132348839 Q132349025 Q132349069 Q132349128 Q132349243 Q132349350 Q132471315 Q132472010 Q134612376 Q137822063
Q138313683'''.split())
SKIP = set('Q132291220 Q98446075 Q21584825'.split())
RUSSIAN = set('RU UA BY MD RO BG RS GR CY ME MK GE XK'.split())
ORIENTAL = dict(ET='ethiopian', ER='ethiopian', EG='coptic', SD='coptic', AM='armenian', AZ='armenian')
WEST = set('FR DE IT ES PT GB IE NL BE LU CH AT CZ PL HU SK SI HR DK NO SE FI EE LV LT MT IS LI SM AD MC VA JE GG IM US CA MX AU NZ BR AR CL PE BO CO EC VE PY UY PH GT CU PR DO NI HN SV CR PA ZA'.split())
# Items with a wrong kind or point, found while checking.
DROP = set(''.split())
CLEAR = {}


def order_of(q, r):
    text = ' ; '.join([*r['l'].values(), *r['d'].values()])
    if q in CLEAR:
        return CLEAR[q]
    if set(r.get('t', [])) & (OTHERS | SKIP) or set(r.get('r', [])) & BUDDHIST:
        return None
    known = [item_of[o] for o in r.get('o', []) if o in item_of] + [item_of[t] for t in r.get('t', []) if t in item_of]
    told = next((key for key, pattern in words if pattern.search(text)), None)
    land = r.get('k', '')
    if known:
        # The most telling order first: a Cistercian house of the strict observance is Trappist.
        return min(known, key=lambda k: (k in ('canons', 'orthodox', 'thirdorder', 'benedictines'), index[k]))
    if OTHER.search(text):
        return None
    if land in ASIA and not told and not CHRISTIAN.search(text):
        return None
    if told:
        return told
    # Orders of their own in Wikidata that are too small for a text of their own.
    if r.get('o') and land not in ASIA:
        return 'unknown'
    if land in ORIENTAL and not re.search('greek|griechisch|catholic|sinai', text, re.I):
        return ORIENTAL[land]
    if re.search(r'\b(armen|vank)', text, re.I) and land in {'TR', 'IR', 'GE'}:
        return 'armenian'
    if land in {'SY', 'IQ', 'TR'} and re.search(r'\bmor |\bmar |deir|dayr|dair|syr|rabban', text, re.I):
        return 'syriac'
    if land in RUSSIAN | {'TR', 'AL', 'IL', 'PS', 'JO', 'SY', 'BA'}:
        return 'orthodox'
    if land in WEST or land in ASIA or CHRISTIAN.search(text):
        return 'unknown'
    return None


def tidy(name):
    name = re.sub(r'\s+', ' ', name or '').strip(' :;,')
    name = name[:1].upper() + name[1:]
    return name if len(name) <= 70 else re.sub(r'[\s,:;(&-]+\S*$', '', name[:70]) + '…'


def names(r):
    found = {k: v for k, v in r['l'].items() if v}
    local = next((found[k] for k in ('mul', 'fr', 'it', 'es', 'pt', 'ca', 'nl', 'pl', 'cs', 'de', 'ru', 'el') if k in found), '')
    en, de = found.get('en') or local, found.get('de') or found.get('en') or local
    return [tidy(en), tidy(de)]


def when(value):
    """Year and precision, as in the records of scripts/places.py. 7 is a century, 8 a decade."""
    if not value:
        return None
    year, precision = value
    if precision == 7:
        return (year if year % 100 else year) or 1, 7
    return (year, min(precision, 9)) if year else None


def first_year(date):
    # A century counts from its middle.
    year, precision = date
    return ((year - 1) // 100) * 100 + 50 if precision == 7 else year


def country(r):
    # Wikidata gives most Dutch houses the Kingdom of the Netherlands, which has no code of its own there.
    lon, lat = r['p']
    return r.get('k') or ('NL' if 3.3 < lon < 7.2 and 50.75 < lat < 53.6 else '')


houses, why = [], Counter()
for q, r in json.loads((source / 'wikidata.json').read_text(encoding='utf-8')).items():
    text = ' ; '.join([*r['l'].values(), *r['d'].values()])
    name = names(r)
    if q in DROP or not name[0]:
        why['no name'] += 1
        continue
    if not HOUSE.search(text) or PART.search(' ; '.join(r['l'].values())) or re.search('Untertägige|Bodendenkmal|archaeological remains', text):
        why['no house'] += 1
        continue
    # An item needs a class of its own as a monastery, or an order and a name that tells of a house.
    if not set(r.get('t', [])) & MONASTERY and not (r.get('o') and HOUSE.search(' ; '.join(r['l'].values()))):
        why['no monastery'] += 1
        continue
    key = order_of(q, r)
    if not key:
        why['not Christian or unclear'] += 1
        continue
    began, ended = when(r.get('f')), when(r.get('x'))
    if began and not 200 <= began[0] <= 2026:
        began = None
    if key == 'unknown' and not began:
        why['neither order nor date'] += 1
        continue
    start = orders[key]['year']
    # A house that is older than its order joined it later. Without a date it shows once the order exists.
    first = max(start, first_year(began)) if began else start
    if key in ('coptic', 'armenian', 'syriac', 'orthodox', 'unknown', 'benedictines', 'ethiopian') and began:
        first = first_year(began)
    last = first_year(ended) if ended else 0
    if last <= first:
        last = 0
        ended = None
    houses.append(dict(q=q, key=key, lon=r['p'][0], lat=r['p'][1], names=name, land=country(r), began=began, ended=ended, first=first, last=last, s=r['s'], m=r.get('m', [])))

# Best known houses.
places = {}
for file in sorted((root / 'data').glob('history-places*.txt')):
    for line in file.read_text(encoding='utf-8').splitlines():
        key, x, y, name = line.split(' ', 3)
        places[key] = float(x), float(y), name
events, rough = {}, set()
for file in [*sorted((root / 'data').glob('chronology*.txt')), root / 'data/history.txt']:
    for line in file.read_text(encoding='utf-8').splitlines():
        if line and not line.startswith('#'):
            head, en, de, note, detail, *_, url = line.split('|')
            events[en] = [note, detail, url, int(head.split()[0].strip('~')), en, de]
            if head[0] == '~':
                rough.add((en, events[en][3]))
best = []
file = root / 'data/orders-places.txt'
for line in file.read_text(encoding='utf-8').splitlines() if file.exists() else []:
    if not line or line.startswith('#'):
        continue
    head, *text = line.split('|')
    key, first, last, *where = head.split(' ', 3)
    if re.match(r'-?[\d.]+ -?[\d.]+ ', where[0]):
        lon, lat, name = where[0].split(' ', 2)
    else:
        lon, lat, name = places[where[0]]
    about = False
    if text[0][0] == '=':
        about = (text[0][1:], int(first)) in rough
        text = events[text[0][1:]]
    else:
        url, en, de = text
        text = [en, de, url]
    best.append(dict(key=key, lon=float(lon), lat=float(lat), first=int(first), last=int(last), names=[name.split('~')[0], name.split('~')[-1]], text=text, about=int(about)))
    assert key in orders, line

metres = lambda a, b: math.hypot((a['lon'] - b['lon']) * math.cos(math.radians(a['lat'])), a['lat'] - b['lat']) * 111195
grid = defaultdict(list)
cell = lambda s: (round(s['lon'] * 50), round(s['lat'] * 50))
near = lambda s: [o for x in (-1, 0, 1) for y in (-1, 0, 1) for o in grid[cell(s)[0] + x, cell(s)[1] + y]]
# One house for each place and order: the item with a date and the most articles stays.
houses.sort(key=lambda s: (s['key'] == 'unknown', not s['began'], -s['s'], s['q']))
kept = []
for s in houses:
    known = next((b for b in best if metres(s, b) < 700 and (b['key'] == s['key'] or orders[b['key']]['group'] == orders[s['key']]['group'] or s['key'] == 'unknown')), None)
    if known:
        known.setdefault('q', []).append(s['q'])
        why['best known'] += 1
        continue
    if any(metres(s, o) < 200 and (o['key'] == s['key'] or s['key'] == 'unknown') for o in near(s)):
        why['twice'] += 1
        continue
    kept.append(s)
    grid[cell(s)].append(s)

STEPS = [0, 4, 8, 16, 32, 64, 128, 256, 512, 1024]
used = [set() for _ in STEPS]


def level(s):
    # From how many pixels per degree each house shows. A cell of about 13 pixels holds one.
    flat = math.cos(math.radians(s['lat']))
    key = lambda n: (round(s['lon'] * flat * max(STEPS[n], 2.5) / 13), round(s['lat'] * max(STEPS[n], 2.5) / 13))
    n = next((n for n in range(len(STEPS)) if key(n) not in used[n]), len(STEPS))
    for m in range(n, len(STEPS)):
        used[m].add(key(m))
    return n


for b in best:
    level(b)
kept.sort(key=lambda s: (s['key'] == 'unknown', -min(12, s['s']), not s['began'], s['q']))
for s in kept:
    s['level'] = level(s)
kept.sort(key=lambda s: (s['level'], s['lon'] // 5, s['lat'], s['lon']))
lands = sorted({s['land'] for s in kept})
rows = dict(steps=STEPS, counts=[0] * (len(STEPS) + 1), lands=lands, at=[], kind=[], land=[], first=[], last=[], date=[], name=[], ref=[])
x = y = 0
for s in kept:
    rows['counts'][s['level']] += 1
    lon, lat = round(s['lon'] * 1e4), round(s['lat'] * 1e4)
    rows['at'] += [lon - x, lat - y]
    x, y = lon, lat
    rows['kind'].append(index[s['key']])
    rows['land'].append(lands.index(s['land']))
    rows['first'].append(s['first'])
    rows['last'].append(s['last'])
    # Year and precision of foundation and end, 0 where not known.
    rows['date'].append([*(s['began'] or (0,)), *(s['ended'] or ())] if s['ended'] else [*s['began']] if s['began'] else 0)
    rows['name'].append(s['names'][0] if s['names'][0] == s['names'][1] else s['names'])
    rows['ref'].append(int(s['q'][1:]))
best.sort(key=lambda b: b['first'])
# Mother and daughter houses, as places in the list. The best known houses follow the others.
number = {s['q']: n for n, s in enumerate(kept)} | {q: len(kept) + n for n, b in enumerate(best) for q in b.get('q', [])}
mothers = {s['q']: s['m'] for s in houses if s['q'] in number}
rows['pairs'] = [n for q, found in mothers.items() for m in found if m in number and number[m] != number[q] for n in (number[m], number[q])]
total = Counter(s['key'] for s in kept + best)
out.mkdir(exist_ok=True)
for name, data in dict(
        map=dict(total=len(kept) + len(best), dated=sum(bool(s['began']) for s in kept) + len(best), closed=sum(bool(s['last']) for s in kept),
                 orders=[[o['group'], *o['names'], o['year'], o['place'], *o['at'], total[k], o['text']] for k, o in orders.items()],
                 best=[[index[b['key']], b['first'], b['last'], b['lon'], b['lat'], *b['names'], b['text'], b['about']] for b in best]),
        sites=rows).items():
    (out / (name + '.json')).write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')

# What sets the orders apart.
WORKS = {
    'T': ('Tuker and Malleson, Handbook to Christian and Ecclesiastical Rome III, 1900', 'p3handbooktochri00tukeuoft'),
    'M': ('Steele, Monasteries and Religious Houses of Great Britain and Ireland, 1903', 'monasteriesrelig00dale'),
    'V': ('Steele, The Convents of Great Britain, 1902', 'theconventsofgre00steeuoft'),
    'U': ('Currier, History of Religious Orders, 1896', 'historyofreligio00currrich'),
}
VOLUMES = {2: 'catholicencyclop02herbuoft', 3: 'catholicencyclop03herbuoft', 4: 'catholicencyclop04herbuoft', 6: 'catholicencyclop06herbuoft', 7: 'catholicencyclop07herbuoft', 9: 'catholic-encyclopedia-volum-9',
           10: 'catholicencyclop10herbuoft', 12: 'catholicencyclop12herbuoft', 13: 'catholic-encyclopedia-volum-13', 14: 'catholicencyclop14herbuoft', 15: 'catholicencyclop15herbuoft'}


def work(code, key):
    if not code:
        return None
    if code == 'N':
        return 0
    if code == 'X':
        return ['Catholic Encyclopedia: Conceptionists', 'https://www.newadvent.org/cathen/04190c.htm']
    if code == 'Y':
        return ['New Catholic Encyclopedia: Religious Habit', NCE + 'religious-habit']
    if code[0] == 'A' and code[1:].isdigit():
        return ['Victoria and Albert Museum', 'https://collections.vam.ac.uk/item/O' + code[1:]]
    if ' https://' in code:
        return code.rsplit(' ', 1)
    name, item = WORKS[code] if code in WORKS else (f'Catholic Encyclopedia, volume {code[1:]}', VOLUMES[int(code[1:])])
    return [name, 'https://archive.org/details/' + item]


century = lambda year: (year - 1) // 100 + 1
spread, lands_of = defaultdict(Counter), defaultdict(Counter)
for s in kept:
    lands_of[s['key']][s['land']] += 1
    if s['began']:
        spread[s['key']][century(first_year(s['began']))] += 1
for b in best:
    spread[b['key']][century(b['first'])] += 1
# The second figure of an order: its name, the habit, the habit in words and the source.
seconds = {}
for line in (root / 'data/orders-habits.txt').read_text(encoding='utf-8').splitlines():
    if line and not line.startswith('#'):
        key, name, german, habit, words, kleid, code = [part.strip() for part in line.split('|')]
        assert key in orders and key not in seconds and habit and words and kleid, line
        seconds[key] = [[name, german], habit, [words, kleid], work(code, key)]
ways = {}
for line in (root / 'data/orders-ways.txt').read_text(encoding='utf-8').splitlines():
    if not line or line.startswith('#'):
        continue
    parts = [part.strip() for part in line.split('|')]
    key, older, founder, german, end, rule, life, who, habit, words, kleid, code, size, gross, *_ = parts + [''] * 14
    assert key in orders and key not in ways and rule in 'BAFCSO' and set(life.split()) <= set('chpkntmr') and who in ('m', 'w', 'mw'), line
    assert bool(words) == bool(code) and bool(size) == bool(gross) and (words or not habit), line
    # The year for the end of the bar, and what is said of the end: 0 exists today, 1 a year, 2 a century, 3 not known here.
    ended = [0, 0] if end == '-' else [0, 3] if end == '?' else [int(end[1:]) * 100 - 10, 2] if end[0] == 'c' else [int(end), 1]
    ways[key] = [key, [[index[k.lstrip('~')], int(k[0] == '~')] for k in older.split()], [founder, german], ended, rule, life.replace(' ', ''), who, habit,
                 [words, kleid] if words else 0, work(code, key), [size, gross] if size else 0,
                 sorted(spread[key].items()), [[k, n] for k, n in lands_of[key].most_common(6) if k], seconds.get(key, 0)]
assert set(ways) == set(orders) - {'unknown'}, set(orders) ^ set(ways)
(out / 'overview.json').write_text(json.dumps([ways[k] for k in orders if k in ways], ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
if __name__ == '__main__':
    print(len(kept), 'kept', len(best), 'best known', dict(why))
    print('levels', rows['counts'], 'pairs', len(rows['pairs']) // 2)
    print('orders', dict(total.most_common()))
    print('lands', dict(Counter(s['land'] for s in kept).most_common(50)))
