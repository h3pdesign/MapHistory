"""Build the list of megalithic sites: python3 -I scripts/megaliths.py FOLDER

FOLDER holds these files, all open data, a copy is in /mnt/project-files/tools/megaliths:
  osm.csv         megaliths of OpenStreetMap in 34 countries of Europe, from zenodo.org/records/23685254 (ODbL)
  ireland.csv     megalithic tombs of the National Monuments Service, from zenodo.org/records/25284765 (CC BY 4.0)
  england.json    scheduled megalithic monuments of Historic England, centre of each (Open Government Licence)
  wikidata.json   items of Wikidata by class (CC0): i id, p point, en, de names, k country, t year
  search.json     more items of Wikidata, found by words, of which only EXTRA is used
  names.json      labels of the items in other languages

data/megaliths.txt adds the best known sites with texts. A site found in several sources is kept once.
The registers rarely give dates, so span() gives the usual time of each kind in each region.
Writes map.json (kinds, best known sites) and sites.json (all others) to public/megaliths. In sites.json the sites
stand by level: the first need the fewest pixels per degree, see STEPS. Coordinates are steps in 1/10000 degree.
"""
import csv
import json
import math
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
out = root / 'public/megaliths'

# Group, English and German name of each kind. The groups have the signs and colours in src/megalithMap.js.
KINDS = dict(
    dolmen=('D', 'Dolmen', 'Dolmen'), portal=('D', 'Portal tomb', 'Portalgrab'),
    boulder=('D', 'Boulder burial', 'Findlingsgrab'),
    passage=('P', 'Passage grave', 'Ganggrab'), cairn=('P', 'Chambered cairn', 'Steinhügel mit Kammer'),
    tholos=('P', 'Tholos tomb', 'Tholosgrab'), entrance=('P', 'Entrance grave', 'Eingangsgrab'),
    clava=('P', 'Clava cairn', 'Clava-Cairn'), clyde=('P', 'Clyde tomb', 'Clyde-Grab'),
    gallery=('G', 'Gallery grave', 'Galeriegrab'), court=('G', 'Court tomb', 'Hofgrab'), wedge=('G', 'Wedge tomb', 'Keilgrab'),
    giants=('G', 'Giants’ tomb', 'Gigantengrab'), cist=('G', 'Stone cist', 'Steinkiste'),
    chamber=('K', 'Megalithic tomb', 'Megalithgrab'), rock=('K', 'Underground tombs', 'Unterirdische Gräber'),
    long=('L', 'Long barrow', 'Langhügel'),
    longdys=('L', 'Long barrow or long dolmen', 'Langhügel oder Langdolmen'),
    menhir=('M', 'Standing stone (menhir)', 'Menhir'), menhirs=('M', 'Group of standing stones', 'Gruppe von Menhiren'),
    rows=('R', 'Stone rows', 'Steinreihen'),
    circle=('C', 'Stone circle', 'Steinkreis'), henge=('C', 'Henge', 'Henge'), ring=('C', 'Ring cairn', 'Ringcairn'),
    ship=('S', 'Stone ship', 'Schiffssetzung'),
    nuraghe=('N', 'Nuraghe, a stone tower', 'Nuraghe, ein Steinturm'), proto=('N', 'Protonuraghe', 'Protonuraghe'),
    talayot=('N', 'Talayot, a stone tower', 'Talayot, ein Steinturm'), taula=('N', 'Taula sanctuary', 'Taula-Heiligtum'),
    naveta=('N', 'Naveta, a ship-shaped tomb', 'Naveta, ein schiffsförmiges Grab'),
    temple=('A', 'Megalithic temple', 'Megalithtempel'), pillars=('A', 'Enclosures with stone pillars', 'Anlagen mit Steinpfeilern'),
    well=('A', 'Sacred well', 'Brunnenheiligtum'), platform=('A', 'Platforms and buildings of large stones', 'Plattformen und Bauten aus großen Steinen'),
    terrace=('A', 'Stone terraces', 'Steinterrassen'), ahu=('A', 'Ahu, a platform for statues', 'Ahu, eine Plattform für Statuen'),
    trilithon=('A', 'Trilithon, a gate of three stones', 'Trilith, ein Tor aus drei Steinen'),
    statue=('F', 'Carved stones and statues', 'Verzierte Steine und Statuen'), statmen=('F', 'Statue menhir', 'Statuenmenhir'),
    moai=('F', 'Moai', 'Moai'), deer=('F', 'Deer stone', 'Hirschstein'), vishap=('F', 'Vishap, a dragon stone', 'Wischap, ein Drachenstein'),
    sphere=('F', 'Stone spheres', 'Steinkugeln'), jars=('F', 'Stone jars', 'Steinkrüge'),
    unknown=('U', 'Megalith, kind not recorded', 'Megalith, Art nicht verzeichnet'),
)
# Tombs may change their name from source to source, standing stones too. Only sites of one family count as the same.
FAMILY = {**dict.fromkeys('DPGKL', 't'), **dict.fromkeys('MRCSF', 's'), 'N': 'n', 'A': 'a', 'U': ''}

CLASSES = dict(
    Q688292='nuraghe', Q101659='dolmen', Q164240='unknown', Q1935728='circle', Q193475='menhir', Q10521078='chamber', Q935773='circle',
    Q2330559='menhir', Q1399576='cist', Q1652352='long', Q53336805='unknown', Q585490='cairn', Q1523627='giants', Q1426772='passage',
    Q1330749='ring', Q1193753='rows', Q1428504='gallery', Q1145153='statmen', Q1234547='talayot', Q358316='chamber', Q1433492='ship',
    Q448998='wedge', Q1035294='henge', Q284279='court', Q2794629='portal', Q402996='ahu', Q1234523='naveta', Q1345069='entrance',
    Q20350='moai', Q7786697='tholos', Q695860='circle', Q55635722='tholos', Q1236830='circle', Q176824='deer', Q595817='dolmen',
    Q3228714='menhir', Q1385277='proto', Q6304550='dolmen', Q114715058='circle', Q18029159='circle', Q36378334='dolmen',
    Q21804535='menhir', Q247939='vishap', Q940097='taula', Q27902847='naveta', Q1103736='clyde', Q457879='clava', Q2055789='passage',
    Q3531146='passage', Q26268364='boulder', Q21282141='passage', Q104144750='dolmen', Q72022866='menhirs', Q1514805='dolmen')
# The most telling class first, where an item has several.
GENERAL = {'unknown', 'chamber', 'dolmen', 'menhir'}
OSM = dict(
    dolmen='dolmen', menhir='menhir', nuraghe='nuraghe', stone_circle='circle', passage_grave='passage', chamber='chamber', long_barrow='long',
    alignment='rows', stone_row='rows', cist='cist', zutarria='cist', gallery_grave='gallery', standing_stone='menhir', stone_ship='ship',
    tholos='tholos', court_tomb='court', wedge_tomb='wedge', well='well', naveta='naveta', naveform='naveta', talaiot='talayot', talayot='talayot',
    chambered_cairn='cairn', ring_cairn='ring', taula='taula', portal_tomb='portal', cromlech='circle', boulder_burial='boulder', tomb='chamber',
    monolith='menhir', stone_line='rows')
# Not megaliths, or not a site: natural stones, barrows of earth, walls, marks and buildings of other times.
SKIP = {'round_barrow', 'tumuloa', 'barrow', 'grave_field', 'cup_marks', 'cup_marked', 'celtic_cross', 'basin', 'building', 'polissoir',
        'domu_de_janas', 'houses', 'wall', 'stone', 'bigstone', 'cairn', 'necropolis'}
# Words in names that tell the kind. The first match counts.
WORDS = [(kind, re.compile(words, re.I)) for kind, words in [
    ('taula', r'\btaula\b'), ('naveta', r'\bnaveta'), ('talayot', r'\btala[iy]ot|\bclaper'), ('proto', r'proto-?nura'), ('nuraghe', r'\bnura(ghe|xi|xeddu|gico)|\bnur[àa]c'),
    ('giants', r"t(omb|umb|ob)[ae] ('e |del |de |dei |di )?(sos |is )?[gz]igant"), ('well', r'pozzo sacro|fonte sacra|tempio a pozzo'),
    ('statmen', r'statue(n|s)?[- ]?menhir|statua-?(stele|menhir)|est[aà]tua-?menh?ir'),
    ('rows', r'alignements?\b|stone rows?|alineaci|steinreihe|alinhamento|stone alignment'),
    ('circle', r'cromlech|cr[oó]mlech|harrespil|kamienny krąg|kamienne kr[ęa]gi|krąg kamienny|kr[ęa]gów kamiennych|cromele|steinkreis|stone circle|stenkreds|stenkrets|domarring|kr[ęa]gi kamienne|кромлех'),
    ('ship', r'skepp?ss|stenskepp|skibss|schiffss|stone ship|skibsætning'),
    ('gallery', r'all[ée]e?s? couvertes?|galer[ií]a cubierta|galeriegrab'), ('ring', r'ring cairn'), ('henge', r'\bhenge\b'), ('wedge', r'wedge'), ('court', r'court (tomb|cairn)'), ('portal', r'portal (tomb|dolmen)'),
    ('passage', r'passage (tomb|grave)|g[åa]nggrift|j[æe]ttestue|ganggr[aä]b|dolmen [àa] couloir|^carrowmore \d|^cairn [a-z]\d?$'),
    ('cist', r'steinkiste|h[äa]llkista|kistvaen|\bcist\b|\bcista\b|\bzista|hellekiste'),
    ('long', r'long barrow|langdysse|langh[øö]j|h[üu]nenbett|tertre'),
    ('dolmen', r'd[oóò]l?m[eé]n|\banta\b|\bantas\b|m[áa]moa|\bdysse|dös\b|quoit|cromlech|trikuharri|\barca\b|\borca\b|долмен|дольмен|casota|pierre lev[ée]e|rundysse|runddysse'),
    ('chamber', r'gro(ß|ss)steingr|megalith?gr|hunebed|h[üu]nengrab|chamber|steingrab|st[ea]nkammer|sepulcre|sepulcro|stendysse|grobow|megalithic tomb|megalithanlage|necr[oó]pole megal|s[ée]pul[ct][a-z]+ m[ée]galit'),
    ('menhir', r'men[h]?ir|standing stone|long ?stone|hinkelstein|bauta|pierre (droite|fiche|fitte|longue|plant)|peulvan|maen hir|pedra (fita|dreta|longa)|pietra fitta|perda fitta|monolith|clach|\bstone$'),
]]
# A type that stands first or last in a name. It corrects a record of another family, such as a row called menhir,
# and passage graves that are really gallery graves or giants' tombs, as OpenStreetMap often has them.
CLEAR = [(kind, re.compile(words, re.I)) for kind, words in [
    ('giants', '^' + WORDS[5][1].pattern), ('gallery', r'^all[ée]e? couverte|gallery grave$'), ('wedge', r'wedge tomb$'), ('court', r'court tomb$'),
    ('portal', r'portal tomb$|(?<!hautville.s )quoit$'), ('passage', r'^carrowmore \d|jættestue$|passage (grave|tomb)$|^ganggr[aä]b'), ('cist', r'hällkista$|stone cist$'),
    ('dolmen', r'^(dolmen|anta|mamoa|d[oó]lmen)\b|dolmen$|runddysse$'), ('chamber', r'chambered tomb$'), ('ship', r'skeppss[äa]ttning$|stone ship$|^stenskeppet'),
    ('circle', r'^(cromlech|cromeleque|crómlech)\b|^(?!.*(chamber|cairn|&| and )).*stone circle$'), ('rows', r'^alignement\b|stone rows?$'),
    ('menhir', r'^(menhirs?|menir)\b|^(?!.*(chamber|cairn|&| and )).*standing stone$|^(adam|eve)$')]]
TOMBS = {'giants', 'gallery', 'wedge', 'court', 'portal', 'cist'}
# Irish tradition calls tombs after Diarmuid and Gráinne or giants.
IRISH = re.compile(r"dermot|diarmuid|giant'?s? ?'?s? grave|druid'?s altar", re.I)
MODERN = re.compile(r'aotearoa|esperance|stonehenge ii|gorsedd|columcille|domus de janas|milia(re|rio)|mur[ae] megal|muraglia|specchia|schalenstein|coppell|cupules|ogham|gravf[äa]lt|h[øo]j$|светилище|скално|скали|peña sacra|insediamento|villaggio|parc arch|museum|musée|muzeum', re.I)
# Stones set up or carved in later times, other monuments, and single stones of the avenue at Avebury.
LATER = re.compile(r'modern|novodob|replica|millennium|cromlech (park|garden)|memorial|aux morts|parkplatz|sonnenuhr|slune|gedenkstein|runsten|jatulin|termas|römisch|romana'
                   r'|pomník|gallo-rom|polissoir|pictish|\(nr\.|discgolf|pyramide|erratisch|napis|findling$|rey cross|colonna|campanile|mura (pol|san)|energie|dolmen breton'
                   r'|gorsedd|antropom[óo]rfic|sepulturas (medievais|rupestres)|^(?!.*(standing stone|henge)).*symbol stone|inscribed|cross-incised (pillar|stone in)|roadside cross|boundary stone|ogham|\bciic\b|runenst|runenplatte'
                   r'|karlevi|einangst|eassie stone|orland\'s stone|maiden stone|dogton|glamis manse|bodvoc|alphabet stone|boheh|bullaun|^the deer stone$|st bridget\'s|serpent stone'
                   r'|triangulation post|cippo |^croce di|fortezza punica|torre cappana|castro de|castrej[óo]n|verraco|altar vet|bulls of guisando|templi italici|quais romains'
                   r'|pseudo-?dolmen|pseudo dolmen|pseudomenhir|pont (m[ée]galit)|jardin de merlin|холм|курган$|обсерв|валы$|гнездо|mogilica|tafone|osservatorio astr'
                   r'|grabh[üu]gel g[öo]nn|goldener ritter|neuer hinkel|grabstelen|smírčí|no es nada|sin confirmar|sassai castle|villa di sant|castillo de santa olalla'
                   r'|^stone (hole )?\d+[ab]$|transformer|(srbick|holašovick|stonehenge ostrov)', re.I)
# Streets and rocks for climbing called after a cromlech.
STREET = re.compile(r'cromlech (close|fields?|grove|mews|boulders?)|(ffordd|dinas) cromlech', re.I)
# Stone circles of today are common in Central Europe, ancient ones rare. Of the Czech standing stones most are new.
CZECH = re.compile(r'Q(563|37|104875871|78788193|109590329|2836878)')
# Items of Wikidata that are no prehistoric megaliths, replicas, or lie in museums, and dolmens of Buyeo
# with wrong points, most of them in the sea.
DROP = set('''Q11584736 Q28456931 Q87853306 Q107020673 Q107020674 Q107020676 Q3849580 Q132533474 Q25383710 Q3532966 Q12013451 Q3396766 Q38279699
Q9087412 Q42887552 Q20499020 Q25480601 Q60316488 Q20499240 Q123313618 Q16629568 Q3499729 Q2351588 Q85759630 Q857561 Q1540841 Q2040958 Q128584446
Q28232442 Q1483240 Q65094656 Q65110274 Q805940 Q134480976
Q55730461 Q55728638 Q55728640 Q55730453 Q55730470 Q55731036 Q55732255 Q55733815 Q55735180 Q55735183
Q112044913 Q48734940 Q1917233 Q846901 Q1172984 Q20499020 Q14754 Q141674225'''.split())
# From the word search, read one by one.
EXTRA = dict(
    dolmen='''Q133277911 Q133306362 Q1479926 Q17001767 Q20687895 Q109361503 Q11409583 Q11439538 Q11491118 Q133459218 Q133459279 Q133459360 Q61090985
Q18028414 Q18028415 Q18029616 Q136791611 Q138698109 Q136791615 Q136791617 Q138698111 Q138698112 Q138698114 Q22694406 Q21206840 Q15839065 Q15109487''',
    circle='Q133306584 Q133306585 Q11577234 Q97481048 Q65535130 Q2946554 Q2946555', deer='Q133232722 Q110948953',
    temple='Q19320674 Q19364749 Q20717708 Q20925776 Q20949769 Q3514403 Q672456 Q584366',
    menhir='Q55075835 Q55075892 Q60429071 Q60847779 Q63169955 Q47109284', menhirs='Q1215326 Q85782261 Q56526129 Q63169971', statmen='Q2334158',
    unknown='Q121734278 Q12515572 Q139678958 Q106280241 Q106280243 Q106280251 Q106280253 Q106283081 Q106309189 Q97223865 Q4286593', chamber='Q28406819')
LABELS = dict(
    Q106280241='Tinggihari', Q106280243='Tegurwangi', Q106280251='Batu Jagur', Q106280253='Batu Bedil', Q106309189='Batu Gajah, Simalungun', Q97223865='Belumai',
    Q85782261='Lothagam North', Q136791615='Khamyshki', Q136791617='Khadzhokh 1')
# Where the source names the wrong country.
LAND = dict(Q134442866='PT', Q134442487='PT', Q134445049='PT', Q51076008='GB', Q124065232='GB', Q108047203='GB', Q110651552='GB', Q2721637='NO', Q1235968='NO')
CODES = {'France': 'FR', 'Spain': 'ES', 'Italy': 'IT', 'United Kingdom': 'GB', 'Germany': 'DE', 'Ireland': 'IE', 'Portugal': 'PT', 'Russia': 'RU',
         'Denmark': 'DK', 'Sweden': 'SE', 'Poland': 'PL', 'Bulgaria': 'BG', 'Netherlands': 'NL', 'Belgium': 'BE', 'Switzerland': 'CH', 'Norway': 'NO',
         'Austria': 'AT', 'Czechia': 'CZ', 'Isle of Man': 'IM', 'Slovenia': 'SI', 'Ukraine': 'UA', 'Finland': 'FI', 'Guernsey': 'GG', 'Malta': 'MT',
         'Greece': 'GR', 'Luxembourg': 'LU', 'Belarus': 'BY', 'Slovakia': 'SK', 'Croatia': 'HR', 'Jersey': 'JE', 'Bosnia and Herzegovina': 'BA',
         'Montenegro': 'ME', 'North Macedonia': 'MK', 'Estonia': 'EE'}
NORTH, ISLES = {'SE', 'NO', 'FI', 'EE'}, {'GB', 'IE', 'IM'}


family = lambda kind: FAMILY[KINDS[kind][0]]


def span(kind, land, lon, lat):
    """The usual time of a kind in its region, None where it is not known well enough."""
    france = land in {'FR', 'JE', 'GG'}
    iberia = land in {'ES', 'PT'}
    middle = land in {'DE', 'CH', 'BE', 'LU', 'CZ', 'NL', 'AT'}
    if land in {'KR', 'KP', 'JP', 'CN'}:
        return (-1000, -300) if kind in ('dolmen', 'chamber') else (-2500, -300) if kind == 'circle' and land == 'JP' else None
    if land == 'JO':
        return (-3600, -3000) if kind == 'dolmen' else None
    if land == 'RU':
        return (-3250, -1250) if kind == 'dolmen' and lat < 46 else (-1200, -600) if kind == 'deer' else None
    if kind in ('dolmen', 'chamber', 'portal') and (land in {'BG', 'GR'} or land == 'TR' and lon < 28):
        return (-1200, -600)
    if land == 'MT':
        return (-3800, -2500) if kind == 'temple' else (-2500, -1500) if kind == 'dolmen' else None
    if land == 'CL':
        return (1000, 1600)
    if not (france or iberia or middle or land in NORTH | ISLES | {'DK', 'PL', 'IT'}):
        return None
    if kind == 'dolmen':
        return ((-4300, -2500) if france else (-3800, -3200) if land in ISLES else (-3450, -2850) if land == 'NL' else (-4200, -2500) if iberia
                else (-3000, -1500) if land == 'IT' else (-3650, -3200) if land in {'DE', 'DK', 'SE', 'PL'} else None)
    if kind in ('passage', 'cairn', 'clyde', 'entrance', 'tholos', 'clava'):
        if kind == 'tholos' and iberia:
            return -3200, -2000
        if kind == 'clava':
            return -2000, -900
        return ((-4500, -3000) if france else (-3700, -2900) if land == 'IE' else (-3800, -2500) if land in ISLES else (-4000, -2500) if iberia
                else (-3450, -2850) if land == 'NL' else (-3300, -2900) if land in {'DK', 'SE', 'DE', 'PL', 'NO'} else None)
    if kind == 'chamber':
        return ((-3450, -2850) if land == 'NL' else (-3500, -1700) if land == 'SE' else (-3650, -2800) if land in {'DE', 'DK', 'PL'}
                else (-4000, -2000) if land in ISLES else (-4300, -2000) if france or iberia else None)
    if kind == 'gallery':
        return (-3500, -2800) if land == 'DE' else (-2300, -1700) if land in NORTH else (-3200, -2000) if france or land == 'BE' else None
    if kind == 'cist':
        return (-2500, -1500) if land in ISLES else (-2300, -1700) if land in NORTH | {'DK'} else (-3500, -1700)
    if kind == 'longdys':
        return (-4000, -3200) if land == 'DK' else (-3650, -3200)
    if kind == 'long':
        return ((-3800, -3400) if land in ISLES else (-4300, -3500) if land == 'PL' else (-4500, -3700) if france
                else (-3650, -3200))
    if kind in ('menhir', 'menhirs'):
        return ((-4500, -2000) if france else (-3000, -1000) if land in ISLES else (-5500, -2500) if iberia else (-3500, -1500) if land == 'IT'
                else (-500, 1050) if land in NORTH | {'DK'} else (-3500, -1800))
    if kind == 'rows':
        return (-4600, -2800) if france else (-2500, -1000) if land in ISLES else None
    if kind == 'circle':
        if land in ISLES:
            return -3200, -900
        if land in NORTH | {'DK'}:
            return -500, 600
        if land == 'PL':
            return 70, 250
        if land == 'FR' and lat < 44 or land == 'ES' and lat > 42.3 and lon < 3:
            return -1200, -1
        return (-3300, -2000) if france else (-5500, -3000) if iberia else None
    fixed = dict(portal=(-3800, -3200), court=(-3800, -3500), wedge=(-2500, -2000), giants=(-1800, -1200), ring=(-2200, -1500), henge=(-3000, -2000),
                 ship=(-1000, 1000), nuraghe=(-1800, -900), proto=(-1900, -1500), well=(-1300, -900), talayot=(-1000, -123), taula=(-500, -123),
                 naveta=(-1600, -750), boulder=(-1500, -800))
    if kind == 'statmen':
        return (-3300, -2200) if france else (-3400, -2000) if land == 'IT' else (-3300, -1500)
    return fixed.get(kind)


def named(kind, name, land=''):
    """The kind that the name tells, where the record gives none or only a general one."""
    # In Britain and Ireland a cromlech is a dolmen, elsewhere a circle.
    name = re.sub('cromlech', 'dolmen', name, flags=re.I) if land in ISLES else name
    for found, words in CLEAR:
        if words.search(name) and (family(found) != family(kind) if kind != 'unknown' else found == 'menhir') or found in TOMBS and kind == 'passage' and words.search(name):
            # A row of menhirs stays a row.
            return kind if (kind, found) == ('rows', 'menhir') else found
    if land in {'IN', 'KR'} and kind in ('cist', 'chamber') and 'dolmen' in name.lower():
        return 'dolmen'
    if kind not in GENERAL:
        return kind
    for found, words in WORDS:
        if words.search(name):
            # A general word adds nothing to a kind that is known, and Breton or Welsh names of dolmens hold many words.
            return found if kind == 'unknown' or found not in GENERAL | {'circle', 'long'} else kind
    return 'chamber' if kind == 'unknown' and (IRISH.search(name) and land == 'IE') else kind


def tidy(name):
    name = re.sub(r'\s+', ' ', name or '').strip(' :;,')
    name = re.sub(r'^Category:', '', name)
    name = name if len(name) <= 70 else re.sub(r'[\s,:;(&-]+\S*$', '', name[:70]) + '…'
    return '' if re.fullmatch(r'(dolmen|menhir|megalith|nuraghe|дольмен|долмен|stone circle|standing stones?|allée couverte|cromlech|tumulus|ruin[es]*|domarring|dysse|cist|\?)', name, re.I) else name


sites = []


def add(kind, lon, lat, name, land, ref, qid=''):
    assert kind in KINDS and -180 <= lon <= 180 and -90 <= lat <= 90, (kind, lon, lat, name)
    sites.append(dict(kind=kind, lon=lon, lat=lat, name=tidy(name), land=land, ref=ref, qid=qid))


for r in csv.DictReader((source / 'osm.csv').open(encoding='utf-8')):
    tag, name, land = r['mt'].lower().strip(), r['name'], CODES[r['country']]
    if land == 'BG' and re.search(r'Dolmeni|Menhirleri', name):
        land = 'TR'
    # The Crimea: cist graves of the Tauri, much later than the dolmens of the Caucasus.
    if land == 'RU' and float(r['lon']) < 36.6 and float(r['lat']) < 46.3:
        land = 'UA'
    if tag in SKIP or LATER.search(name) or tag not in OSM and (MODERN.search(name) or STREET.search(name)):
        continue
    kind = named(OSM.get(tag, 'unknown'), name, land)
    if land in {'CZ', 'AT', 'SI'} or kind in ('circle', 'rows', 'unknown') and (land in {'DE', 'CH', 'BE', 'BA'} and not re.search('steintanz|cromlech|megalith|alignement', name, re.I)
            or land == 'PL' and float(r['lat']) < 53):
        continue
    # Natural rocks with a cult story carry the tag too, mostly in the Balkans.
    if kind == 'well' and land != 'IT':
        continue
    if kind == 'unknown' and (land in {'BG', 'MK', 'ME', 'HR', 'SI', 'SK', 'BA', 'RU', 'BY'} or not name):
        continue
    what, number = r['osm'].split('/')
    add(kind, float(r['lon']), float(r['lat']), name, land, what[0] + number, r['wikidata'])

IRISH_KINDS = {'wedge tomb': 'wedge', 'court tomb': 'court', 'passage tomb': 'passage', 'portal tomb': 'portal', 'unclassified': 'chamber'}
for r in csv.DictReader((source / 'ireland.csv').open(encoding='utf-8')):
    kind = IRISH_KINDS.get(r['monument_class'].split(' - ')[-1], 'unknown')
    add(kind, float(r['lon']), float(r['lat']), r['townland'].title(), 'IE', 's' + r['smr_id'])

ENGLISH = [(k, re.compile(w, re.I)) for k, w in [
    ('portal', 'portal dolmen'), ('entrance', 'entrance grave'), ('rows', 'stone (row|alignment)'), ('circle', 'stone circle'), ('ring', 'ring cairn'),
    ('long', r'long barrow|long cairn'), ('henge', r'\bhenges?\b'), ('chamber', 'megalithic tomb|chambered tomb|burial chamber|(?<!hautville.s )quoit'), ('cist', r'\bcist\b'),
    ('menhirs', 'stone setting'), ('menhir', 'standing stone(?!s? (farm|camp))|longstone|long stone|menhir|monolith')]]
# Many names tell where a barrow lies: 300m south of the Merry Maidens stone circle. That is not its kind.
WHERE = re.compile(r'(\b\d[\d.,]*\s?(yds|km|m)\b[^,]*?|\b(north|south|east|west)[\w-]*|\b[NSEW]{1,3}|\b(centred|near|adjacent)) (of|to|from) (the )?.*?(?=,| and | including |$)', re.I)
for item in json.loads((source / 'england.json').read_text(encoding='utf-8')):
    a, at = item['attributes'], item['centroid']
    kind = next((k for k, words in ENGLISH if words.search(WHERE.sub('', a['Name']))), None)
    if kind and not (kind == 'cist' and re.search('Roman|Iron Age', a['Name'])):
        add(kind, at['x'], at['y'], a['Name'], 'GB', 'h' + str(a['ListEntry']))

labels = json.loads((source / 'names.json').read_text(encoding='utf-8'))
items = {}
classes = json.loads((source / 'wikidata.json').read_text(encoding='utf-8'))
for q, rows in classes.items():
    if q in CLASSES:
        for r in rows:
            items.setdefault(r['i'], (r, []))[1].append(CLASSES[q])
chosen = {q: kind for kind, ids in EXTRA.items() for q in ids.split()}
for rows in json.loads((source / 'search.json').read_text(encoding='utf-8')).values():
    for r in rows:
        if r['i'] in chosen:
            items[r['i']] = r, [chosen[r['i']]]
missing = set(chosen) - set(items)
assert not missing, missing
for q, (r, kinds) in items.items():
    at = re.fullmatch(r'Point\(([-\d.E]+) ([-\d.E]+)\)', r['p'])
    if q in DROP or not at:
        continue
    lon, lat = map(float, at.groups())
    known = labels.get(q, {})
    name = LABELS.get(q) or r.get('en') or r.get('de') or next((known[l] for l in 'mul sv da fr es it pt ca eu nl pl'.split() if l in known), '') or next(iter(known.values()), '')
    land = LAND.get(q) or r.get('k', '')
    kind = min(kinds, key=lambda k: (k in GENERAL, k == 'unknown'))
    began = re.match(r'(-?\d+)', r.get('t') or '')
    if (began and int(began[1]) > 1500 and kind != 'moai') or MODERN.search(name) or LATER.search(name) or not (-180 <= lon <= 180 and -90 <= lat <= 90):
        continue
    if land == 'CZ' and not CZECH.match(q) or land in {'AT', 'US'} or land == 'DE' and kind == 'circle' and lat < 52:
        continue
    # The ships of Hjarnø lie 5 km off here, OpenStreetMap has them.
    if kind == 'ship' and lon == 10:
        continue
    # Painted tombs of the Etruscans.
    if land == 'IT' and CLASSES['Q358316'] == kind:
        continue
    if kind == 'moai' and not lon < -100:
        continue
    # Swedish registers mean a stone chamber tomb, Bulgarian ones mostly natural rocks.
    kind = 'chamber' if kind == 'unknown' and land == 'SE' else named(kind, name, land)
    if kind == 'unknown' and land in {'BG', 'MK', 'SK'}:
        continue
    add(kind, lon, lat, name, land, q, q)

# Best known sites.
places = {}
for file in sorted((root / 'data').glob('history-places*.txt')):
    for line in file.read_text(encoding='utf-8').splitlines():
        key, x, y, name = line.split(' ', 3)
        places[key] = float(x), float(y), name
events = {}
for file in [*sorted((root / 'data').glob('chronology*.txt')), root / 'data/history.txt']:
    for line in file.read_text(encoding='utf-8').splitlines():
        if line and not line.startswith('#'):
            head, en, de, note, detail, *_, url = line.split('|')
            events[en] = [note, detail, url, int(head.split()[0].strip('~')), en, de]
texts = {}
for line in (root / 'data/sites.txt').read_text(encoding='utf-8').splitlines():
    if line and not line.startswith('#'):
        _, name, *rest = line.split('|')
        texts[name] = rest
best = []
for line in (root / 'data/megaliths.txt').read_text(encoding='utf-8').splitlines():
    if not line or line.startswith('#'):
        continue
    head, *text = line.split('|')
    kind, first, last, *where = head.split(' ', 3)
    if text[0][0] == '=':
        lon, lat, name = places[where[0]]
        text = events[text[0][1:]]
    else:
        lon, lat, name = where[0].split(' ', 2)
        if text[0][0] == '@':
            _, url, en, de = texts[text[0][1:]]
        else:
            url, en, de = text
        text = [en, de, url]
    en, de = name.split('~')[0], name.split('~')[-1]
    best.append(dict(kind=kind, lon=float(lon), lat=float(lat), first=int(first), last=int(last), names=[en, de], text=text))

# One site for each place. The best known come first, then the sources in the order above.
metres = lambda a, b: math.hypot((a['lon'] - b['lon']) * math.cos(math.radians(a['lat'])), a['lat'] - b['lat']) * 111195
plain = lambda s: re.sub(r'\W|dolmen|menhir|nuraghe|standing|stone|circle|the|de|la|le|du|di|d', '', s.lower())
grid = defaultdict(list)
cell = lambda s: (round(s['lon'] * 50), round(s['lat'] * 50))
near = lambda s: [o for x in (-1, 0, 1) for y in (-1, 0, 1) for o in grid[cell(s)[0] + x, cell(s)[1] + y]]
SOURCE = lambda s: s['ref'][0] if s['ref'][0] in 'shQ' else 'o'
kept, seen, dropped = [], {}, Counter()

shared = {q for q, n in Counter(s['qid'] for s in sites if SOURCE(s) == 'o').items() if q and n > 1}


def same(a, b):
    f, g = FAMILY[KINDS[a['kind']][0]], FAMILY[KINDS[b['kind']][0]]
    far, one = metres(a, b), SOURCE(a) == SOURCE(b)
    x, y = sorted((plain(a['name']), plain(b['name'])), key=len)
    # The same name on the same spot. Registers of Sweden, Denmark and Ireland use one name for many graves.
    if far < 30 and len(x) > 3 and x == y and f == g and not (one and (SOURCE(a) != 'Q' or a['land'] in {'DK', 'SE'})):
        return True
    if a['qid'] and b['qid'] and a['qid'] != b['qid'] and not {a['qid'], b['qid']} & shared:
        return False
    if one:
        return a['kind'] == b['kind'] and far < 8 or SOURCE(a) == 's' and far < 30 and 'chamber' in {a['kind'], b['kind']}
    # An official register knows better than a volunteer which kind stands there.
    if far < 15 and {'s', 'h'} & {SOURCE(a), SOURCE(b)}:
        return True
    if f and g and f != g:
        return False
    # Registers give the centre of an area. Towers and the graves of the Swedish register rarely lie so close together.
    kinds = {a['kind'], b['kind']}
    if far < (150 if {'s', 'h'} & {SOURCE(a), SOURCE(b)} or kinds == {'nuraghe'} or 'chamber' in kinds and a['land'] == 'SE' else 75):
        return True
    return len(x) > 3 and (x == y and far < 1500 or len(x) > 5 and x in y and re.findall(r'\d', x) == re.findall(r'\d', y) and far < 400)


# In OpenStreetMap the tombs of a group often share its item in Wikidata: they stay apart, only the item itself is left out.
# A far match is a wrong link.
for s in sites:
    twin = next((b for b in best if metres(s, b) < 250 and FAMILY[KINDS[s['kind']][0]] in ('', FAMILY[KINDS[b['kind']][0]])), None)
    old = twin or s['qid'] in seen and metres(s, seen[s['qid']]) < (10000 if SOURCE(s) == 'Q' else 100) and seen[s['qid']] or next((o for o in near(s) if same(o, s)), None)
    if old:
        dropped[SOURCE(s)] += 1
        if old is not twin:
            # The more telling kind and any name survive.
            if (old['kind'] == 'unknown' or old['kind'] in GENERAL and s['kind'] not in GENERAL
                    or SOURCE(s) in 'sh' and s['kind'] not in GENERAL and family(old['kind']) != family(s['kind'])):
                old['kind'] = s['kind']
            old['name'] = old['name'] or s['name']
            old['qid'] = old['qid'] or s['qid']
        continue
    kept.append(s)
    grid[cell(s)].append(s)
    if s['qid']:
        seen[s['qid']] = s

# Sites without a country and without neighbours are single claims, such as rocks in America.
# The others take that of the nearest site.
coarse = defaultdict(list)
for s in kept:
    if s['land']:
        coarse[round(s['lon']), round(s['lat'])].append(s)
for s in kept:
    if not s['land']:
        around = [o for x in (-1, 0, 1) for y in (-1, 0, 1) for o in coarse[round(s['lon']) + x, round(s['lat']) + y]]
        s['land'] = min(around, key=lambda o: metres(s, o))['land'] if around else ''
kept = [s for s in kept if s['land']]
for s in kept:
    # Danish and German lists count dolmens in a long mound as long barrows.
    if s['kind'] == 'long' and s['land'] in {'DK', 'DE', 'SE'}:
        s['kind'] = 'longdys'

# From how many pixels per degree each level shows. A cell of about 13 pixels holds one site.
STEPS = [0, 4, 8, 16, 32, 64, 128, 256, 512, 1024]
used = [set() for _ in STEPS]


def level(s):
    flat = math.cos(math.radians(s['lat']))
    for n, step in enumerate(STEPS):
        side = 13 / max(step, 2.5)
        key = round(s['lon'] * flat / side), round(s['lat'] / side)
        if key not in used[n]:
            for m in range(n, len(STEPS)):
                side = 13 / max(STEPS[m], 2.5)
                used[m].add((round(s['lon'] * flat / side), round(s['lat'] / side)))
            return n
    return len(STEPS)


for b in best:
    level(b)
# Sites with an article in many languages and a name are the better known.
kept.sort(key=lambda s: (s['kind'] == 'unknown', not s['name'], -min(4, len(labels.get(s['qid'], {}))), s['ref']))
for s in kept:
    s['level'] = level(s)
kept.sort(key=lambda s: (s['level'], s['lon'] // 5, s['lat'], s['lon']))

kinds, index = [], {}


def kind_of(kind, time):
    key = kind, time
    if key not in index:
        index[key] = len(kinds)
        kinds.append([*KINDS[kind], *(time or (0, 0))])
    return index[key]


lands = sorted({s['land'] for s in kept})
rows = dict(steps=STEPS, counts=[0] * (len(STEPS) + 1), lands=lands, at=[], kind=[], land=[], name=[], ref=[])
x = y = 0
for s in kept:
    rows['counts'][s['level']] += 1
    lon, lat = round(s['lon'] * 1e4), round(s['lat'] * 1e4)
    rows['at'] += [lon - x, lat - y]
    x, y = lon, lat
    rows['kind'].append(kind_of(s['kind'], span(s['kind'], s['land'], s['lon'], s['lat'])))
    rows['land'].append(lands.index(s['land']))
    rows['name'].append(s['name'])
    rows['ref'].append(s['ref'])
best.sort(key=lambda b: b['first'])
out.mkdir(exist_ok=True)
for file, data in dict(
        map=dict(total=len(kept) + len(best), kinds=kinds, best=[[*KINDS[b['kind']], b['first'], b['last'], b['lon'], b['lat'], *b['names'], b['text']] for b in best]),
        sites=rows).items():
    (out / (file + '.json')).write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
print(len(sites), 'read', len(kept), 'kept', len(best), 'best known', dict(dropped))
print('levels', rows['counts'])
print('groups', dict(Counter(KINDS[s['kind']][0] for s in kept).most_common()))
print('kinds', dict(Counter(s['kind'] for s in kept).most_common()))
print('lands', dict(Counter(s['land'] for s in kept).most_common()))
print('undated', sum(span(s['kind'], s['land'], s['lon'], s['lat']) is None for s in kept))
