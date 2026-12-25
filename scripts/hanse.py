#!/usr/bin/env python3
"""Build the map of the Hanseatic League. Needs shapely and numpy.

Usage: python3 scripts/hanse.py SOURCES
SOURCES is the folder that scripts/empires.py uses, with cliopatria.geojson and ne_10m_land.geojson. With the folder
"fine" that scripts/borders.py writes, the borders in the Empire are finer.

It writes public/hanse. The member towns stand in data/hanse-towns.txt, one line each:
rank | region | name | German name | name today | German name today | position | Wikidata | Viabundus | first recorded | town since
The towns are those that Wikidata lists as Hanseatic, the years come from Viabundus 2.1 (CC BY 4.0).
Offices, trading posts and other towns stand in PLACES below, notes on the leading towns in NOTES.
"""
import json,re
from concurrent.futures import ProcessPoolExecutor
import shapely
from shapely.geometry import box,shape
from shapely.ops import unary_union
import crusades,empires
from realms import share
from empires import KNOWN,at,rings,source

WINDOW=box(-11,46,42,66)
# Year of the borders and the first and last year for which they are shown.
PERIODS=[(1160,1143,1190),(1210,1191,1226),(1241,1227,1260),(1280,1261,1298),(1310,1299,1346),(1360,1347,1385),(1398,1386,1409),(1430,1410,1453),
         (1470,1454,1477),(1500,1478,1522),(1530,1523,1555),(1560,1556,1580),(1600,1581,1628),(1645,1629,1648),(1660,1649,1669)]
# Classes: 4 Empire, 5 Scandinavia, 6 Teutonic Order and Livonia, 7 England, 8 Novgorod and Moscow, 10 Poland and Lithuania.
REALMS={'Holy Roman Empire':('Holy Roman Empire','Heiliges Römisches Reich',4),'Kingdom of Denmark':('Denmark','Dänemark',5),'Kingdom of Sweden':('Sweden','Schweden',5),
        'Old Kingdom of Norway':('Norway','Norwegen',5),'Kalmar Union':('Kalmar Union','Kalmarer Union',5),'Denmark-Norway':('Denmark and Norway','Dänemark und Norwegen',5),
        'Swedish Empire':('Sweden','Schweden',5),'Teutonic Order':('Teutonic Order','Deutscher Orden',6),'Livonian Brothers of the Sword':('Brothers of the Sword','Schwertbrüderorden',6),
        'Livonian Conference':('Livonia','Livland',6),'Kingdom of England':('England','England',7),'Angevin Empire':('Lands of the King of England','Länder des Königs von England',7),
        'Novgorod Republic':('Novgorod','Nowgorod',8),'Pskov Republic':('Pskov','Pskow',8),'Grand Principality of Moscow':('Moscow','Moskau',8),'Tsardom of Russia':('Russia','Russland',8),
        'Kingdom of Poland':('Poland','Polen',10),'Grand Duchy of Lithuania':('Lithuania','Litauen',10),'House of Jagiellon':('Poland and Lithuania','Polen und Litauen',10),
        'Polish-Lithuanian Commonwealth':('Poland-Lithuania','Polen-Litauen',10)}
NEIGHBOURS={'Kingdom of Alba':('Scotland','Schottland',0),'Kingdom of Scotland':('Scotland','Schottland',0),'Kingdom of France':('France','Frankreich',0),'Duchy of Prussia':('Duchy of Prussia','Herzogtum Preußen',0),
            'Duchy of Pomerania':('Pomerania','Pommern',0),'Netherlands':('Habsburg Netherlands','Habsburgische Niederlande',0),'Spanish Netherlands':('Spanish Netherlands','Spanische Niederlande',0),
            'Dutch Republic':('Dutch Republic','Republik der Niederlande',0),'Duchy of Burgundy':('Burgundy','Burgund',0),'Habsburg Hungary':('Habsburg Hungary','Habsburgisches Ungarn',0),'Franche-Comté':('Franche-Comté','Franche-Comté',0),'Wales':('Wales','Wales',0),'Isle of Man':('Isle of Man','Insel Man',0),'Qasim Khanate':('Qasim Khanate','Khanat Kassimow',0),'Irish Catholic Confederation':('Confederate Ireland','Konföderiertes Irland',0),
            'Poland':('Duchies of Poland','Herzogtümer Polens',0),'Golden Horde':('Golden Horde','Goldene Horde',0),
            'Mongol Empire':('Mongol Empire','Mongolenreich',0),'Rus':('Principalities of Rus','Fürstentümer der Rus',0),'Swiss Confederation':('Swiss Confederation','Eidgenossenschaft',0)}
# Lands that the source lists on their own and that belonged to a larger realm: pattern, first and last year, realm.
JOINED=[(r'Kingdom of Arles|Kingdom of Bohemia|Margraviate of Moravia|Holy Roman Empire Minor States|(Margraviate|Electorate) of Brandenburg|Electorate of (Trier|Saxony)|House of (Ascania|Wittelsbach|Luxembourg|Habsburg)|Duchy of (Bavaria|Lorraine|Luxembourg|Styria)|County of (Savoy|Holland|Brabant)|Free County of Burgundy|Patriarchate of Aquileia',1100,1700,'Holy Roman Empire'),
        (r'Duch(y|ies) of (Poland|Greater Poland|Masovia|Opole|Sandomierz|Silesia|Wrocław|Kuyavia|Kalisz|Głogów|Racibórz|Legnica|Bytom|Jawor)|Grand Duchy of Kraków',1100,1310,'Poland'),
        (r'Duchy of Masovia',1311,1700,'Kingdom of Poland'),(r'Duch(y|ies) of (Opole|Silesia|Wrocław|Głogów|Racibórz|Legnica|Bytom|Jawor)',1311,1700,'Holy Roman Empire'),
        (r'Principality of (?!Moldavia|Transylvania|Wallachia).*|Ryazan|Halych-Volhynia occupation|Kingdom of Galicia-Volhynia|Nizhny Novgorod',1100,1550,'Rus'),(r'Blue Horde',1100,1500,'Golden Horde'),(r'Brythons|Kingdom of (Gwynedd|Powys.*)',1100,1300,'Wales'),(r'Kingdom of (Mann|the Isles)|Viking settlements',1100,1350,'Old Kingdom of Norway'),(r'Jaemtland',1100,1400,'Old Kingdom of Norway'),
        (r'Norman England',1100,1153,'Kingdom of England'),(r'Norman England',1154,1200,'Angevin Empire'),(r'Commonwealth of England|Earldom of Desmond',1300,1700,'Kingdom of England'),
        (r'Angevins|Duchy of (Aquitaine|Brittany)|County of (?!Savoy|Holland|Brabant).*|Capetian House of Anjou|House of (Bourbon|Valois-Anjou)',1100,1700,'Kingdom of France')]

PAGES={'E':'https://ego-ploneui.uni-trier.de/resolveuid/3c9d9db62bec4d30b359b1e186540e6e','K':'https://www.hanse.org/en/the-medieval-hanseatic-league/die-kontore',
       'S':'https://snl.no/hansaforbundet','D':'https://lex.dk/hansest%C3%A6der','F':'https://www.fotw.info/flags/de_hansa.html','B':'https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Hanseatic_League',
       'L':'https://thehistoryoflondon.co.uk/the-german-hanse-in-london-and-the-steelyard/3','G':'https://www-archiv.fdm.uni-hamburg.de/hanselexikon/pdf/HansLex_Ende%20der%20Hanse_Grassmann.pdf',
       'N':'https://norfolkrecordofficeblog.org/2020/07/15/kings-lynns-trading-links-with-europe-kings-lynn-and-the-hansa/','R':'https://www.ldkistorija.lt/privileged-intermediaries-early-communities-of-merchants-in-lithuania/','U':'https://whc.unesco.org/en/list/59','Y':'https://www.encyclopedia.com/history/modern-europe/german-history/hanseatic-league',
       'Z':'https://urn.dsm.museum/DSA/DSA21_1998_065081_Goldammer.pdf','W':'https://www.deutsche-biographie.de/pnd139141987.html','C':'https://braunschweig.de/english/city/hanseatic.php'}
# rank | English | German | today's name | in German | position | kind | years | source | note in English and German
# Kinds: c one of the four great offices (Kontore), f smaller office or trading post, none for other towns.
PLACES='''0|Bruges|Brügge|||3.2247,51.2093|c|1252-1544|E|Main market of the west. The countess of Flanders granted the German merchants privileges in 1252 and 1253. The office moved to Aardenburg from 1280 to 1282.|Der wichtigste Markt im Westen. Die Gräfin von Flandern gab den deutschen Kaufleuten 1252 und 1253 Vorrechte. Von 1280 bis 1282 wich das Kontor nach Aardenburg aus.
0|Bruges|Brügge|||3.2247,51.2093||1143-1251||
0|Bruges|Brügge|||3.2247,51.2093||1545-1669||
0|London|London|||-0.0906,51.5115|c|1281-1598|E|The Steelyard on the Thames. Merchants from Cologne had a house here since the 12th century, and the German groups joined in one office in 1281. Elizabeth I closed it in 1598.|Der Stalhof an der Themse. Kölner Kaufleute besaßen hier seit dem 12. Jahrhundert ein Haus, 1281 schlossen sich die deutschen Gruppen zu einem Kontor zusammen. Elisabeth I. schloss es 1598.
0|London|London|||-0.0906,51.5115||1143-1280||
0|London|London|||-0.0906,51.5115|f|1606-1669|L|The Steelyard was returned in 1606, without its old privileges. It burnt in the Great Fire of 1666 and was sold in 1853.|Der Stalhof wurde 1606 zurückgegeben, ohne die alten Vorrechte. Er brannte 1666 im Großen Brand und wurde 1853 verkauft.
0|Bergen|Bergen|||5.3236,60.3975|c|1350-1669|U|The German Bridge, today Bryggen. Dried cod from northern Norway was traded here for grain. The office lasted until 1754.|Die Deutsche Brücke, heute Bryggen. Stockfisch aus Nordnorwegen wurde hier gegen Getreide getauscht. Das Kontor bestand bis 1754.
0|Bergen|Bergen|||5.3236,60.3975||1143-1349||
0|Novgorod|Nowgorod|Veliky Novgorod|Weliki Nowgorod|31.2810,58.5180|c|1207-1494|E|The Peterhof, a walled yard around the church of St Peter. Furs and wax were bought here. Ivan III closed it in 1494.|Der Peterhof, ein ummauerter Hof um die Kirche St. Peter. Hier kaufte man Pelze und Wachs. Iwan III. schloss ihn 1494.
0|Novgorod|Nowgorod|Veliky Novgorod|Weliki Nowgorod|31.2810,58.5180||1143-1206||
0|Novgorod|Nowgorod|Veliky Novgorod|Weliki Nowgorod|31.2810,58.5180|f|1514-1558|Y|The yard was opened again in 1514 but never regained its trade.|Der Hof wurde 1514 wieder geöffnet, gewann seinen Handel aber nicht zurück.
0|Novgorod|Nowgorod|Veliky Novgorod|Weliki Nowgorod|31.2810,58.5180||1559-1669||
0|Antwerp|Antwerpen|||4.3990,51.2300|c|1545-1585|S|The office of Bruges moved here from 1545. A great house for it was agreed in 1563, shortly before war ruined the trade. It was sold in 1862.|Das Kontor von Brügge zog ab 1545 hierher um. 1563 wurde ein großes Haus vereinbart, kurz bevor der Krieg den Handel ruinierte. Verkauft wurde es 1862.
0|Antwerp|Antwerpen|||4.3990,51.2300||1300-1544||
0|Antwerp|Antwerpen|||4.3990,51.2300||1586-1669||
2|Aardenburg||||3.4470,51.2730|f|1280-1282|S|The merchants of Bruges moved here in 1280 until their complaints were settled.|Hierher zogen die Kaufleute aus Brügge 1280, bis ihre Beschwerden geregelt waren.
1|Skanör|Skanör|||12.8500,55.4160|f|1200-1500|D|The herring fair of Scania, held each year from August to October. Each town had its own plot on the beach. Lüneburg salt preserved the fish.|Die Heringsmesse von Schonen, jedes Jahr von August bis Oktober. Jede Stadt hatte ihren eigenen Platz am Strand. Salz aus Lüneburg machte den Fisch haltbar.
2|Falsterbo||||12.8330,55.3950|f|1200-1500|D|Second place of the herring fair of Scania, beside Skanör.|Zweiter Ort der Heringsmesse von Schonen, neben Skanör.
2|Malmö||||13.0007,55.6060|f|1300-1500|F||
2|Aalborg||||9.9217,57.0480|f|1300-1500|F||
2|Oslo||||10.7630,59.9040|f|1300-1500|F||
2|Tønsberg||||10.4080,59.2670|f|1300-1500|F||
2|Narva||||28.1960,59.3770|f|1300-1500|F||
1|Kaunas|Kaunas|||23.8860,54.8970|f|1441-1525|R|An office of merchants from Danzig, active by 1440 or 1441, for wax, furs and timber from Lithuania.|Ein Kontor Danziger Kaufleute, spätestens 1440 oder 1441 tätig, für Wachs, Pelze und Holz aus Litauen.
2|Polotsk|Polozk|||28.7680,55.4860|f|1300-1500|R|A German trading office on the Daugava, in the charge of Riga.|Ein deutsches Kontor an der Düna, für das Riga zuständig war.
1|King's Lynn|King’s Lynn|||0.3940,52.7520|f|1475-1669|N|A house of the Hanse from 1475, granted after the war with England. Hanse House still stands. It was sold in 1751.|Ab 1475 ein Haus der Hanse, zugestanden nach dem Krieg mit England. Das Hanse House steht noch. Verkauft wurde es 1751.
1|King's Lynn|King’s Lynn|||0.3940,52.7520||1200-1474||
1|Boston||||-0.0240,52.9780|f|1300-1500|K|A trading post for English wool and cloth.|Eine Niederlassung für englische Wolle und Tuche.
2|Hull||||-0.3320,53.7410|f|1300-1500|F||
2|York||||-1.0820,53.9590|f|1300-1500|F||
2|Yarmouth||||1.7270,52.6070|f|1300-1500|F||
2|Ipswich||||1.1550,52.0560|f|1300-1500|F||
1|La Rochelle||||-1.1520,46.1590|f|1370-1580|K|A port for sea salt and wine from the Atlantic coast.|Ein Hafen für Meersalz und Wein von der Atlantikküste.
2|Bourgneuf||||-1.9500,47.0410||1350-1600||
2|Dordrecht||||4.6680,51.8130|f|1300-1500|F||
1|Copenhagen|Kopenhagen|||12.5780,55.6780||1254-1669||
1|Amsterdam||||4.8930,52.3730||1300-1669||
2|Helsingborg||||12.6980,56.0480||1143-1669||
2|Helsingør||||12.6150,56.0350||1425-1669||
2|Ghent|Gent|||3.7250,51.0540||1143-1669||
1|Paris||||2.35,48.8567||1143-1669||
1|Frankfurt|Frankfurt am Main|||8.6820,50.1110||1143-1669||
1|Nuremberg|Nürnberg|||11.0780,49.4540||1143-1669||
2|Leipzig||||12.3750,51.3400||1165-1669||
1|Pskov|Pskow|||28.3290,57.8220||1143-1669||
1|Smolensk||||32.0560,54.7890||1143-1669||
1|Moscow|Moskau|||37.6180,55.7520||1147-1669||
1|Vilnius|Wilna|||25.2870,54.6860||1323-1669||
1|Edinburgh||||-3.1950,55.9490||1143-1669||
2|Oostende|Ostende|||2.9200,51.2300||1267-1669||'''
# Notes on the towns of data/hanse-towns.txt, with source: German name | source | English | German
NOTES={r[0]:r[1:] for r in (l.split('|') for l in '''Lübeck|E|Head of the Hanse and host of nearly all its diets, from the first in 1356 to the last in 1669.|Haupt der Hanse und Ort fast aller Hansetage, vom ersten 1356 bis zum letzten 1669.
Hamburg|G|North Sea port of Lübeck. With Lübeck and Bremen it carried on the league after 1629.|Nordseehafen Lübecks. Mit Lübeck und Bremen führte es den Bund nach 1629 fort.
Bremen|G|With Lübeck and Hamburg it carried on the league after 1629.|Mit Lübeck und Hamburg führte es den Bund nach 1629 fort.
Köln|E|Its merchants had a royal privilege in London in 1157. Cologne was shut out from 1471 to 1476, because it did not join the war with England, and headed one of the four quarters from 1554.|Seine Kaufleute besaßen 1157 ein königliches Privileg in London. Von 1471 bis 1476 war Köln ausgeschlossen, weil es am Krieg mit England nicht teilnahm. Ab 1554 stand es an der Spitze eines der vier Quartiere.
Danzig|E|Port for grain and timber from Poland. Head of the quarter of Prussia and Livonia from 1554.|Hafen für Getreide und Holz aus Polen. Ab 1554 Haupt des Quartiers von Preußen und Livland.
Visby|D|Meeting place of the merchants who sailed to Novgorod. King Valdemar IV of Denmark took the town in 1361.|Treffpunkt der Kaufleute, die nach Nowgorod fuhren. König Waldemar IV. von Dänemark nahm die Stadt 1361 ein.
Riga|E|Founded in 1201 at the mouth of the Daugava, the way to Polotsk and Smolensk.|1201 an der Mündung der Düna gegründet, dem Weg nach Polozk und Smolensk.
Reval|K|Last harbour before Novgorod and transfer point for salt, cloth, furs and wax.|Letzter Hafen vor Nowgorod und Umschlagplatz für Salz, Tuche, Pelze und Wachs.
Lüneburg|Z|Its salt went to Lübeck by road and from 1398 through the Stecknitz Canal.|Sein Salz ging über die Straße und ab 1398 durch den Stecknitzkanal nach Lübeck.
Braunschweig|C|Its envoys came to the diets from 1356, and the last one of 1669. From 1554 it headed the Saxon quarter.|Seine Gesandten kamen ab 1356 zu den Hansetagen, auch zum letzten 1669. Ab 1554 stand es an der Spitze des sächsischen Quartiers.
Stralsund|E|Here the league made its peace with Denmark in 1370, the height of its power.|Hier schloss der Bund 1370 Frieden mit Dänemark, auf dem Höhepunkt seiner Macht.
Rostock|S|One of the Wendish towns around Lübeck, the core of the league.|Eine der wendischen Städte um Lübeck, des Kerns der Hanse.
Wismar|S|One of the Wendish towns around Lübeck, the core of the league.|Eine der wendischen Städte um Lübeck, des Kerns der Hanse.'''.splitlines())}
REGIONS={'L':('in Livonia','in Livland'),'O':('in Prussia','in Preußen'),'R':('on the Rhine and in the Duchy of Berg','am Rhein und im Bergischen Land'),'W':('on the Wendish coast and the lower Elbe','an der wendischen Küste und der Niederelbe'),
         'X':('in Lower Saxony and by the Harz','in Niedersachsen und am Harz'),'B':('in Brandenburg and the Altmark','in Brandenburg und der Altmark'),'F':('in Westphalia','in Westfalen'),'M':('in Pomerania','in Pommern'),
         'N':('in the Netherlands','in den Niederlanden'),'P':('in Silesia and Poland','in Schlesien und Polen'),'S':('in Sweden','in Schweden'),'T':('in Thuringia and Saxony','in Thüringen und Sachsen')}
SORTS={'c':['Office of the Hanse (Kontor)','Kontor der Hanse'],'f':['Trading post of the Hanse','Niederlassung der Hanse']}
UNKNOWN=('Listed among the trading posts of the Hanse. Its years are not known here.','In Listen der Niederlassungen der Hanse genannt. Die Jahre sind hier nicht bekannt.')

def prepare():
    """Cut the land for this map and give the realms their names here."""
    empires.prepare()
    empires.LAND=unary_union([shape(f['geometry']).buffer(0).intersection(box(-13,44,44,68)) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])
    crusades.WINDOW=WINDOW
    old=lambda name,year:unary_union([shapely.make_valid(shape(g)) for p,g in empires.FEATURES if p['Name']==name and p['FromYear']<=year<=p['ToYear']])
    global NOVGOROD,HUNGARY,PRUSSIA
    NOVGOROD,HUNGARY,PRUSSIA=old('Novgorod Republic',1210),old('Kingdom of Hungary',1500).buffer(.05),old('Duchy of Prussia',1600).buffer(.05)
    # Fine borders only around the Baltic and the North Sea, to keep the file small.
    crusades.rings=lambda area,within,unit,least:rings(area,.026,unit,max(least,.006))
    crusades.OWN=REALMS;crusades.PROVINCES='1115|1188|Oultrejordain|Oultrejordain|35.75,30.8'
    KNOWN.update(NEIGHBOURS)
    before=crusades.neighbour
    def neighbour(name,area,year):
        low=box(2,49.3,8,54)
        if name in('Kingdom of Spain','Iberian Union'):return [('Netherlands' if year<1580 else 'Spanish Netherlands',area.intersection(low)),('Franche-Comté',area.difference(low))]
        # Novgorod kept its own rule under the Mongols.
        if name=='Mongol Empire':return [('Novgorod Republic',area.intersection(NOVGOROD)),(name,area.difference(NOVGOROD))]
        # Lands outside the Empire: Hungary of the Habsburgs and Prussia of the Hohenzollern.
        if re.search('Habsburg',name) and year>=1500:
            rest=area.difference(low).difference(HUNGARY)
            return [('Netherlands' if year<1580 else 'Spanish Netherlands',area.intersection(low)),('Habsburg Hungary',area.intersection(HUNGARY)),('Holy Roman Empire',rest)]
        if name=='Brandenburg-Prussia':return [('Duchy of Prussia',area.intersection(PRUSSIA)),('Holy Roman Empire',area.difference(PRUSSIA))]
        # The union of 1397 joined the three kingdoms, which the source still lists on their own.
        if year in(1398,1430) and name in('Kingdom of Denmark','Kingdom of Sweden','Old Kingdom of Norway'):return [('Kalmar Union',area)]
        for pattern,first,last,realm in JOINED:
            if first<=year<=last and re.fullmatch(pattern,name):return [(realm,area)]
        return before(name,area,year)
    crusades.neighbour=neighbour

# Sources of data/hanse-years.txt: L the lexicon of the Hansischer Geschichtsverein under the initial of the town or the letter that follows,
# S13 to S15 Walther Stein, Die Hansestädte, Hansische Geschichtsblätter 1913 to 1915, H the inscriptions of Hamelin.
def reference(code,town):
    if code[0]=='L':return 'https://www.hansischergeschichtsverein.de/lexikon?buchstabe='+(code[1:] or town[0])
    if code[0]=='S':return f'https://www.hansischergeschichtsverein.de/file/hgbll19{code[1:]}_volltext_low.pdf'
    return 'https://www.inschriften.net/hameln/einleitung/2-die-hamelner-inschriften-im-zusammenhang-von-stifts-und-stadtgeschichte.html'
def membership():
    rows=(line.split('|') for line in (crusades.root/'data/hanse-years.txt').read_text().splitlines() if line[0]!='#')
    return {de:(kind,int(first or 0),int(last or 0),sources.split(),note) for de,kind,first,last,sources,*note in rows}
UNPROVEN=('Modern lists count it among the towns of the Hanse. No evidence of it was found here.','Moderne Listen zählen es zu den Städten der Hanse. Ein Beleg dafür wurde hier nicht gefunden.')
def span(text):return [int(y) for y in text.split('-')]
def places():
    out=[];known=membership()
    for row in PLACES.splitlines():
        rank,en,de,later,anders,where,kind,years,*rest=row.split('|')
        page,*note=rest+['']*(3-len(rest));lon,lat=at(where)
        base=[int(rank),lon,lat,en,de,later,anders,kind,*span(years)]
        if kind:
            texts=note if note[0] else UNKNOWN
            base.append([[],['',0,0,''],SORTS[kind],[*texts,PAGES[page]]])
        out.append(base)
    for row in (crusades.root/'data/hanse-towns.txt').read_text().splitlines():
        rank,region,en,de,later,anders,where,item,node,first,town=row.split('|')
        lon,lat=at(where);place=[int(rank),lon,lat,en,de,later,anders]
        dates=[]
        if first:dates.append(['m',int(first),9,0,'v'+node])
        if town:dates.append(['r',int(town),9,0,'v'+node])
        state,start,last,sources,note=known.pop(de)
        # Without a first year the towns show from 1280, when the towns took over from the merchants, without a last one to 1629.
        begin=start or max(1280,int(town or 0));end=last or 1629
        source,*general=NOTES.get(de,('','',''))
        spoken=[' '.join(filter(None,[general[g],UNPROVEN[g] if state=='n' else note[g]])) for g in (0,1)]
        pages=([PAGES[source]] if source else [])+[reference(code,de) for code in sources] or [item]
        def card(sort):return [dates,['',0,0,''],sort,[*spoken,pages[0]],*([pages[1:]] if pages[1:] else [])]
        born=int(first or town or 1143);here=REGIONS[region]
        about={'m':['Hanseatic town '+here[0],'Hansestadt '+here[1]],'b':['Small town attached to a Hanseatic town, '+here[0],'Beistadt einer Hansestadt '+here[1]]}.get(state,['Town '+here[0]+', membership in the Hanse not proven','Stadt '+here[1]+', Zugehörigkeit zur Hanse nicht belegt'])
        if born<begin-1 and int(rank)<3:out.append([*place,'',max(1143,born),begin-1,card(['Town','Stadt'])])
        out.append([*place,'p',begin,end,card(about)])
        if end<1669 and int(rank)<3:out.append([*place,'',end+1,1669,card(['Former Hanseatic town','Ehemalige Hansestadt'] if state=='m' else ['Town','Stadt'])])
    assert not known,known.keys()
    return sorted(out,key=lambda r:r[0])

def save(name,data):
    out=crusades.root/'public/hanse';out.mkdir(exist_ok=True)
    (out/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    print(name,(out/(name+'.json')).stat().st_size//1024,'KB')

if __name__=='__main__':
    listed=places()
    with ProcessPoolExecutor(4,initializer=prepare) as pool:done=list(pool.map(crusades.period,PERIODS))
    prepare()
    land=empires.LAND.intersection(WINDOW)
    save('map',dict(land=rings(land,.02,1000,.0015),**share(done),places=listed))
    save('detail',dict(land=rings(land,.0012,10000,.00001)))
