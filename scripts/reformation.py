#!/usr/bin/env python3
"""Build the map of the Reformation, which also feeds the switches "Protestant" and "Catholic". Needs shapely 2.1, numpy, pyproj and pyshp.

Usage: python3 scripts/reformation.py SOURCES
SOURCES is the folder "fine" that scripts/borders.py writes, with
  cliopatria.geojson    https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0), its states moved onto the borders of public/germany
  towns/                cities_borders.shp and cities_polities.csv from https://doi.org/10.5281/zenodo.13141937 (CC BY 4.0)
  ohm.geojson           OpenHistoricalMap (CC0), see scripts/ohm.py
  ne_10m_land.geojson, ne_10m_admin_1_states_provinces.geojson   Natural Earth (public domain)

Within the Holy Roman Empire the borders are those of public/germany, so run scripts/germany.py first. It writes public/reformation:
map.json with the realms of each stage, their confession by year, and the places, detail.json with the coast, and one file
for each stage with exact borders. src/confessions.js splits a stage at each change of a confession.

The tables give the public church of each realm, set by its ruler or its estates, not what everyone there believed:
1 Catholic, 2 Lutheran, 3 Reformed, 4 Church of England, 5 several side by side, 6 Orthodox, 7 Muslim rule, 0 other.
"""
import csv,json,re,sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from multiprocessing import get_context
import numpy as np
import pyproj,shapefile,shapely
from shapely.geometry import Polygon,box,shape
from shapely.ops import unary_union
import borders,ohm
from borders import parts,solid
from empires import root,source,save,at

WINDOW=box(-25,33.5,46,71.5)
# First and last year of a stage and the year of its borders in Cliopatria.
STAGES=[(1517,1528,1520),(1529,1547,1530),(1548,1580,1560),(1581,1617,1600),(1618,1647,1625),(1648,1700,1660)]
# Name|German|confession, then year:confession for each change. A name without German is the same in both.
# Territories of the Empire by the names of public/germany.
EMPIRE='''Brandenburg||1 1539:2
Duchy of Prussia|Herzogtum Preußen|2
Bohemia|Böhmen|5 1627:1
Moravia|Mähren|5 1628:1
Upper Lusatia|Oberlausitz|1 1540:2
Lower Lusatia|Niederlausitz|1 1540:2
Silesia|Schlesien|1 1525:5
Austria|Österreich|1 1568:5 1625:1
Tyrol|Tirol|1
Inner Austria|Innerösterreich|1 1572:5 1600:1
Netherlands|Niederlande|1
Holland and Zeeland|Holland und Seeland|1 1573:3
Dutch Republic|Niederlande|3
Spanish Netherlands|Spanische Niederlande|1
Free County|Freigrafschaft|1
Burgundy|Burgund|1
Savoy|Savoyen|1
Saxony|Sachsen|1 1539:2
Ernestine Saxony|Ernestinisches Sachsen|1 1527:2
Saxon duchies|Sächsische Herzogtümer|2
Saxe-Weissenfels|Sachsen-Weißenfels|2
Brunswick|Braunschweig|1 1542:2 1548:1 1568:2
Lüneburg||1 1527:2
Bavaria|Bayern|1
Upper Palatinate|Oberpfalz|1 1556:2 1583:3 1625:1
Palatinate|Pfalz|1 1556:2 1561:3 1576:2 1583:3 1623:1 1649:3 1685:5
Palatinate-Neuburg|Pfalz-Neuburg|1 1542:2 1614:1
Palatinate-Sulzbach|Pfalz-Sulzbach|2 1656:5
Palatinate-Zweibrücken|Pfalz-Zweibrücken|1 1533:2 1588:3
Hesse|Hessen|1 1526:2
Hesse-Kassel|Hessen-Kassel|2 1605:3
Hesse-Darmstadt|Hessen-Darmstadt|2
Hanau||1 1543:2 1595:3
Mühlhausen||1 1557:2
Castell||1 1546:2
Strasbourg|Straßburg|1 1524:2
Moers||1 1560:3
Rothenburg||1 1544:2
Leiningen||1 1560:2
Lübeck||1 1531:2
Rhinegraviate|Rheingrafschaft|1 1545:2
Erbach||1 1544:2
Ulm||1 1531:2
Hohnstein||1 1556:2
Hohenlohe||1 1556:2
Löwenstein-Wertheim||5
Bentheim||1 1544:2 1588:3
Nuremberg|Nürnberg|1 1525:2
Minden||1 1553:2
Tecklenburg||1 1527:2 1588:3
Schaumburg and Holstein-Pinneberg|Schaumburg und Holstein-Pinneberg|1 1559:2
Schaumburg-Lippe||2
Verden||1 1568:2
Ruppin||1 1541:2
Henneberg-Schleusingen||1 1544:2
Hildesheim||1 1542:5
Cleves|Kleve|1 1533:5
Mark||1 1533:5
Berg||1 1533:5
Jülich||1 1533:5
Ravensberg||1 1542:2
Dithmarschen||1 1532:2
Oldenburg||1 1529:2
Paderborn||1 1577:5 1604:1
Cammin||1 1545:2
Osnabrück||1 1543:5
Ansbach||1 1528:2
Bayreuth||1 1528:2
East Frisia|Ostfriesland|1 1529:2
Bremen||1 1567:2
Bremen-Verden||2
Swedish Pomerania|Schwedisch-Pommern|2
Swedish Wismar|Schwedisch-Wismar|2
Magdeburg||1 1561:2
Halberstadt||1 1541:5 1591:2
Mecklenburg||1 1549:2
Pomerania|Pommern|1 1534:2
Württemberg||1 1534:2
Baden||1 1556:2
Baden-Durlach||1 1556:2
Baden-Baden||1 1556:2 1571:1
Nassau||1 1535:2 1578:3
Nassau-Saarbrücken||1 1574:2
Nassau-Weilburg||2
Waldeck||1 1526:2
Lippe||1 1538:2 1605:3
Rietberg||1 1533:2 1601:1
Schwarzburg||1 1541:2
Schwarzburg-Rudolstadt||2
Anhalt||1 1534:2 1596:3
Anhalt-Köthen||3
Anhalt-Bernburg||3
Anhalt-Dessau||3
Anhalt-Zerbst||3 1644:2
Saxe-Lauenburg|Sachsen-Lauenburg|1 1531:2
Holstein||1 1542:2
Landen van Overmaas|Lande jenseits der Maas|5
Franconian Circle|Fränkischer Kreis|1 1530:5
Westphalian Circle|Westfälischer Kreis|1 1533:5
Lower Saxon Circle|Niedersächsischer Kreis|1 1540:2
Upper Rhenish Circle|Oberrheinischer Kreis|1 1533:5
Upper Saxon Circle|Obersächsischer Kreis|1 1540:2
Swabian Circle|Schwäbischer Kreis|1 1534:5'''
# States of Cliopatria beyond the Empire: pattern|English|German|confession.
BEYOND=r'''Kingdom of England|Commonwealth of England=England|England|1 1534:4 1554:1 1559:4 1646:3 1660:4
Kingdom of Scotland=Scotland|Schottland|1 1560:3 1662:4 1690:3
Kingdom of France|House of Bourbon|County of (Foix|Nevers)|Huguenots=France|Frankreich|1
Comtat Venaissin=Avignon|Avignon|1
Principality of Orange=Orange|Orange|1 1571:5
Kingdom of (Spain|Portugal)|Iberian Union|Spanish Empire|Portuguese (Empire|Africa)|Principality of Andorra=\0|\0|1
Papal States=Papal States|Kirchenstaat|1
Republic of Florence|Grand Duchy of Tuscany=Tuscany|Toskana|1
Republic of Venice=Venice|Venedig|1
Republic of Ragusa=Ragusa|Ragusa|1
Republic of Genoa=Genoa|Genua|1
Duchy of the Archipelago=Naxos|Naxos|1
Knights Hospitaller=Knights Hospitaller|Johanniterorden|1
(Duchy|House) of Savoy=Savoy|Savoyen|1
Dutch Republic|Union of Utrecht=Dutch Republic|Niederlande|3
Duchy of (Lorraine|Milan)|Principality of Monaco|Swiss Confederation|Kingdom of Bohemia=-||1
Kalmar Union|Denmark-Norway=Denmark and Norway|Dänemark und Norwegen|1 1536:2
Kingdom of Sweden|Swedish Empire=Sweden|Schweden|1 1527:2
Teutonic Order=Prussia of the Teutonic Order|Deutschordensland Preußen|1 1525:2
Duchy of Prussia|Brandenburg-Prussia=Duchy of Prussia|Herzogtum Preußen|2
Livonian Conference=Livonia|Livland|1 1554:2
House of Jagiellon|Polish-Lithuanian Commonwealth=Poland-Lithuania|Polen-Litauen|1 1573:5 1668:1
Kingdom of Hungary=Hungary|Ungarn|1
Habsburg Monarchy|Duchy of Bavaria|Electorate of .*|Holy Roman Empire Minor States=Royal Hungary|Königliches Ungarn|1 1545:5
Eastern Hungarian Kingdom|Principality of Transylvania=Transylvania|Siebenbürgen|1 1543:5
Ottoman Empire=Ottoman Empire|Osmanisches Reich|7
Mamluk Sultanate|Shirvan|Hafsid Dynasty|Wattasid Dynasty|Zayyanid Dynasty|Saadi Sultanate|Sharifian Empire|Safavid Dynasty=||7
Crimean Khanate=Crimean Khanate|Khanat der Krim|7
(Astrakhan|Qasim) Khanate|Khanate of (Kazan|Astrakhan|Qasim|Sibir)|Nogai Horde=||7
Kalmyk Khanate=||0
Principality of Moldavia=Moldavia|Moldau|6
Principality of Wallachia=Wallachia|Walachei|6
Kingdom of (Imereti|Kakheti|Kartli)|Principality of (Guria|Mingrelia|Abkhazia)=Georgia|Georgien|6
Grand Principality of Moscow|Tsardom of Russia|Ryazan=Russia|Russland|6
Don Cossacks|Zaporozhian Cossacks|Sloboda Ukraine=||6'''
# The Swiss by the cantons of today, which Natural Earth has. Aargau and Jura are cut below.
CANTONS='''Zürich||1 1523:3
Bern||1 1528:3
Basel||1 1529:3
Schaffhausen||1 1529:3
Vaud|Waadt|1 1536:3
Genève|Genf|1 1536:3
Neuchâtel|Neuenburg|1 1530:3
Glarus||1 1528:5
Appenzell||1 1524:5
Sankt Gallen|St. Gallen|1 1525:5
Thurgau||1 1529:5
Graubünden||1 1526:5
Baden and the Free Bailiwicks|Baden und die Freien Ämter|1 1531:5
Valais|Wallis|1
Fribourg|Freiburg|1
Solothurn||1
Ticino|Tessin|1
Luzern||1
Uri||1
Schwyz||1
Unterwalden||1
Zug||1'''
SWISS={'Genève':'Geneva','Sankt Gallen':'St Gallen','Graubünden':'Three Leagues','Luzern':'Lucerne','Thurgau':'Thurgau'}
# Two halves that became Protestant and Catholic cantons in 1597, and lands ruled together, count as several.
JOINED={'Basel-Stadt':'Basel','Basel-Landschaft':'Basel','Appenzell Ausserrhoden':'Appenzell','Appenzell Innerrhoden':'Appenzell','Nidwalden':'Unterwalden','Obwalden':'Unterwalden','Lucerne':'Luzern','St. Gallen':'Sankt Gallen','Saint Gallen':'Sankt Gallen'}
# Departments of today with many Reformed churches, for the lands where the edicts of 1562 to 1598 allowed them.
HUGUENOT='Gard,Ardèche,Drôme,Lozère,Hérault,Tarn,Tarn-et-Garonne,Lot-et-Garonne,Deux-Sèvres,Charente-Maritime'.split(',')
BEARN=Polygon([(-.95,43.7),(-.3,43.62),(-.02,43.3),(-.25,43.05),(-.3,42.8),(-.8,42.9),(-.95,43.2)])

def steps(text):
    first,*later=text.split()
    return [int(first),*(list(map(int,p.split(':'))) for p in later)]
@lru_cache(None)
def natural(name):return json.load(open(source/f'{name}.geojson'))['features']
def table(text):return {en:(de or en,steps(kinds)) for en,de,kinds in (l.split('|') for l in text.splitlines())}
def towns():
    """The land around each town, and its ruler in 1525."""
    turn=pyproj.Transformer.from_crs(32632,4326,always_xy=True).transform
    near={str(s.record[0]):shapely.make_valid(shapely.transform(shape(s.shape.__geo_interface__),lambda p:np.stack(turn(*p.T),1))) for s in shapefile.Reader(str(source/'towns/cities_borders.shp')).shapeRecords()}
    import gzip
    with gzip.open(source/'towns/cities_polities.csv.gz','rt') as file:return [(near[r['city_id']],r['sterr_id'] or r['terr_id']) for r in csv.DictReader(file) if r['year']=='1525' and r['city_id'] in near]

def stage(job):
    first,last,year=job
    land=unary_union([shape(f['geometry']).buffer(0)&WINDOW for f in natural('ne_10m_land')])
    states=natural('ne_10m_admin_1_states_provinces')
    def lands(country,*names):return unary_union([shape(f['geometry']).buffer(0) for f in states if f['properties']['adm0_a3']==country and (not names or f['properties']['name'] in names)])
    known,rows,kinds=table(EMPIRE),[],{}
    GERMAN={r[4]:r[5] for r in json.loads((root/'public/germany/map.json').read_text())['rows'] if r[0]<=year<=r[1]}
    def add(en,de,kind,area,above=False):
        """Areas of one name become one. What is added first stays, unless above is set."""
        area=solid(area)
        if area.is_empty:return
        kinds[en]=(de,kind)
        if above:
            for r in rows:r[1]=solid(r[1]-area)
        rows.append([en,area])
    german=next(r for (a,b),r in borders.territories().items() if a<=year<=b)
    empire=solid(unary_union([a for _,_,a in german]))
    small=set()
    for name,status,area in german:
        if name=='Swiss Confederation' or name=='Bern' and year<1700:continue
        if name=='Free State of the Three Leagues':continue
        de,kind=known.get(name,(GERMAN.get(name,name),None))
        if kind is None:
            # Lands without a name are what the sources leave between the others.
            kind=[5] if status in 'mc' and not name else [1]
            if name:small.add(name)
            else:name=de=''
        add(name or f'~{kind[0]}',de,kind,area)
    if small:print(year,'Catholic without a line in the table:',', '.join(sorted(small)))
    part=lambda en,area,base:area&unary_union([a for n,a in rows if n==base])
    def cut(en,area,base):
        piece=part(en,area,base)
        if not piece.is_empty:add(en,*known[en],piece,True)
    if first<1548:
        # Before 1547 Saxony is divided by the rulers of its towns: the elector or the duke.
        ernestine=unary_union([a for a,code in TOWNS if code=='W2890'])
        cut('Ernestine Saxony',ernestine.buffer(.02).buffer(-.04).buffer(.02),'Saxony')
    if first>=1581:
        old=lambda n:unary_union([solid(r[5]) for r in OHM if r[3]==n and r[0]<=1770<r[1]])
        cut('Hesse-Kassel',old('Hesse-Kassel'),'Hesse')
        cut('Hesse-Darmstadt',old('Hesse-Darmstadt'),'Hesse')
    cut('Tyrol',lands('AUT','Tirol','Vorarlberg')|lands('ITA','Bozen','Trento'),'Austria')
    cut('Inner Austria',lands('AUT','Steiermark','Kärnten')|lands('SVN')|lands('ITA','Gorizia','Trieste','Udine')|box(13.3,44.7,15.2,45.6),'Austria')
    if first<1581:cut('Holland and Zeeland',lands('NLD','Noord-Holland','Zuid-Holland','Zeeland'),'Netherlands')
    # The Swiss with their allies.
    cantons=defaultdict(list)
    for f in states:
        if f['properties']['adm0_a3']=='CHE':cantons[JOINED.get(f['properties']['name'],f['properties']['name'])].append(shape(f['geometry']).buffer(0))
    cantons={n:unary_union(a) for n,a in cantons.items()}
    aargau=cantons.pop('Aargau');fricktal=aargau&Polygon([(7.6,47.45),(7.95,47.44),(8.1,47.49),(8.24,47.53),(8.24,47.7),(7.6,47.7)])
    shared=(aargau-fricktal)&Polygon([(8.24,47.7),(8.215,47.45),(8.2,47.36),(8.27,47.28),(8.33,47.1),(8.6,47.1),(8.6,47.7)])
    jura=cantons.pop('Jura',Polygon())
    cantons['Bern']=cantons['Bern']|(aargau-fricktal-shared);cantons['Baden and the Free Bailiwicks']=shared
    for name,(de,kind) in table(CANTONS).items():
        if name not in cantons:raise SystemExit(f'No canton {name}: {sorted(cantons)}')
        add(SWISS.get(name,name),de,kind,cantons[name],True)
    add('Basel (bishopric)','Bistum Basel',[1],jura,True);add('Further Austria','Vorderösterreich',[1],fricktal,True)
    # The rest of Europe.
    rules=[]
    for line in BEYOND.splitlines():
        pattern,rest=line.split('=');en,de,kind=rest.split('|');rules.append((re.compile(pattern),en,de,steps(kind)))
    done=solid(unary_union([a for _,a in rows])|empire)
    shapely.prepare(done)
    for f in natural('cliopatria'):
        p=f['properties']
        if p['Type']!='POLITY' or p['Name'][0]=='(' or not p['FromYear']<=year<=p['ToYear']:continue
        area=solid(shapely.make_valid(shape(f['geometry']))&WINDOW)
        if area.is_empty:continue
        rest=solid(area-done)
        # Strips along the Empire are only the difference between two sources.
        rest=unary_union([q for q in parts(rest) if q.area>.02 and not q.buffer(-.04).is_empty])
        if rest.is_empty:continue
        rule=next((r for r in rules if r[0].fullmatch(p['Name'])),None)
        if not rule:raise SystemExit(f'No rule for {p["Name"]}, {year}')
        _,en,de,kind=rule
        # Remains of lands that are drawn above.
        if en=='-':continue
        if en=='\\0':
            en={'Kingdom of Portugal':'Portugal','Portuguese Empire':'Portugal','Portuguese Africa':'','Principality of Andorra':''}.get(p['Name'],'Spain')
            if p['Name']=='Iberian Union':en='Spain and Portugal'
            de={'Spain':'Spanien','Spain and Portugal':'Spanien und Portugal'}.get(en,en)
        if en=='Royal Hungary':
            # What is left of Habsburg lands farther west lies between the borders of the two sources.
            add('~1','',[1],rest&box(-25,30,15,72));rest-=box(-25,30,15,72)
        add(en or f'~{kind[0]}',de,kind,rest)
    ireland=land&box(-11,51.2,-5.35,55.5)
    add('Ireland','Irland',[1,[1537,5]],ireland-lands('GBR','Argyll and Bute'),True)
    france=unary_union([a for n,a in rows if n=='France'])
    # Without a name, because France is written beside it.
    if last>=1562:add('~huguenots','',[1,[1562,5],[1685,1]],lands('FRA',*HUGUENOT)&france,True)
    add('Béarn','Béarn',[1,[1570,3],[1620,5],[1685,1]],BEARN&france,True)
    hungary=[a for n,a in rows if n=='Royal Hungary']
    if hungary:add('Croatia','Kroatien',[1],unary_union(hungary)&lands('HRV'),True)
    if year>=1600:
        poland=unary_union([a for n,a in rows if n=='Poland-Lithuania'])
        baltic=(lands('LVA')|lands('EST'))&poland&box(20,55,26.6,60)
        add('Livonia and Courland','Livland und Kurland',[2],baltic,True)
    areas=defaultdict(list)
    for name,area in rows:areas[name].append(area)
    areas={n:solid(unary_union(a)) for n,a in areas.items()}
    areas={n:a for n,a in areas.items() if a.area>.0004}
    # One net without gaps, so that neighbours share their lines. Realms reach a little into the sea, and the viewer cuts them at the coast.
    net=borders.seamless(areas,WINDOW)
    coarse,exact=borders.thinner(net,.08),borders.thinner(net,.006)
    realms,fine=[],[]
    for name in sorted(net,key=lambda n:-net[n].area):
        if name not in coarse:continue
        rings=borders.packed(coarse[name],1000,.008)
        if not rings:continue
        big=max(parts(net[name]&land),key=lambda q:q.area,default=None) if name[0]!='~' else None
        x,y=shapely.maximum_inscribed_circle(big,.05).coords[0] if big else (0,0)
        de,kind=kinds[name]
        realms.append(['' if name[0]=='~' else name,'' if name[0]=='~' or de==name else de,round(x,2),round(y,2),kind[0] if len(kind)==1 else kind,0,rings])
        fine.append(borders.packed(exact[name],1000,.0006))
    arcs,refs=borders.cut([r for realm in fine for r in realm]);refs=iter(refs)
    save('reformation',str(year),dict(lines=arcs,realms=[[next(refs) for _ in realm] for realm in fine]))
    return dict(year=year,first=first,last=last,realms=realms,provinces=[])

def places():
    out=[]
    text=root/'data/reformation-places.txt'
    for row in text.read_text().splitlines() if text.exists() else ():
        if not row or row[0]=='#':continue
        rank,names,where,kind,years,page,en,de=row.split('|')
        name,_,german=names.partition('~');first,last=map(int,years.split('-'));lon,lat=at(where)
        assert kind in SORTS and page.startswith('https://') and en and de,row
        out.append([int(rank),lon,lat,name,german,'','',MARKS.get(kind,''),first,last,[[],['',0,0,''],SORTS[kind],[en,de,page]]])
    return sorted(out,key=lambda r:r[0])
# Kinds of places and the sign of each in src/empireMap.js.
SORTS={'c':['Centre of the Reformation','Zentrum der Reformation'],'r':['Town of the Reformation','Stadt der Reformation'],'k':['Centre of the Catholic reform','Zentrum der katholischen Reform'],'e':['Refuge or free church','Zuflucht oder Freikirche'],'m':['Both confessions','Beide Konfessionen']}
MARKS={'c':'c','k':'f','e':'p'}

if __name__=='__main__':
    listed=places()
    if sys.argv[2:]!=['places']:
        borders.REGION,TOWNS,OHM=WINDOW,towns(),ohm.load(source)
        for name in('cliopatria','ne_10m_land','ne_10m_admin_1_states_provinces'):natural(name)
        with ProcessPoolExecutor(4,mp_context=get_context('fork')) as pool:done=list(pool.map(stage,STAGES))
        land=unary_union([shape(f['geometry']).buffer(0)&WINDOW for f in natural('ne_10m_land')])
        from empires import rings
        save('reformation','detail',dict(land=rings(land,.003,10000,.00005)))
        data=dict(land=rings(land,.03,1000,.003),unit=1000,periods=done)
        shapes,numbers=[],{}
        for r in (r for p in done for r in p['realms']):
            for i,ring in enumerate(r[6]):
                key=tuple(ring)
                if key not in numbers:numbers[key]=len(shapes);shapes.append(ring)
                r[6][i]=numbers[key]
        data['shapes']=shapes
    else:data=json.loads((root/'public/reformation/map.json').read_text())
    save('reformation','map',dict(data,places=listed))
