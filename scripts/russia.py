#!/usr/bin/env python3
"""Build the vector map of Muscovy and the Russian Empire in public/russia. Needs shapely.

Usage: python3 scripts/russia.py SOURCES
SOURCES holds
  cliopatria.geojson   https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  ne_10m_land.geojson  Natural Earth (public domain)

The format is that of scripts/empires.py: the land once and the realms of each period, which the viewer
cuts at the coast. Longitudes run on beyond 180 to Alaska, so that no shape is cut at the date line.
"""
import collections,gzip,json,multiprocessing,re,sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
import shapely
from shapely.affinity import translate
from realms import ZONE,share
from shapely.geometry import LineString,Point,box,shape
from shapely.ops import linemerge,polygonize,unary_union

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1])
# Year of the borders and the first and last year for which they are shown.
PERIODS=[(1465,1462,1477),(1490,1478,1509),(1530,1510,1551),(1560,1552,1583),(1598,1584,1617),(1625,1618,1638),(1645,1639,1653),(1670,1654,1688),
         (1690,1689,1720),(1725,1721,1771),(1776,1772,1782),(1796,1783,1800),(1815,1801,1827),(1835,1828,1845),(1855,1846,1857),(1865,1858,1866),(1885,1867,1904),(1914,1905,1917)]
# Pattern for the whole name in the source, English, German and class: 0 neighbour, 1 Russia, 2 autonomous or protected by Russia.
NAMES='''Russian Empire|Russian Empire|Russisches Reich|1
Tsardom of Russia|Tsardom of Russia|Zarentum Russland|1
Grand Principality of Moscow|Muscovy|Moskau|1
Novgorod Republic|Novgorod|Nowgorod|0
Pskov Republic|Pskov|Pskow|0
Principality of Tver|Tver|Twer|0
Ryazan|Ryazan|Rjasan|0
Qasim Khanate|Qasim Khanate|Khanat Kassimow|2
Khanate of Kazan|Khanate of Kazan|Khanat Kasan|0
Astrakhan Khanate|Khanate of Astrakhan|Khanat Astrachan|0
Khanate of Sibir|Khanate of Sibir|Khanat Sibir|0
Crimean Khanate|Crimean Khanate|Khanat der Krim|0
Nogai Horde|Nogais|Nogaier|0
Golden Horde|Great Horde|Große Horde|0
Don Cossacks|Don Cossacks|Donkosaken|0
Zaporozhian Cossacks|Cossack Hetmanate|Kosakenhetmanat|2
Sloboda Ukraine|Sloboda Ukraine|Sloboda-Ukraine|2
Kalmyk Khanate|Kalmyks|Kalmücken|2
Kazakh Khanate|Kazakhs|Kasachen|0
Khanate of Khiva|Khanate of Khiva|Khanat Chiwa|0
(Khanate|Emirate) of Bukhara|Bukhara|Buchara|0
Khanate of Kokand|Kokand|Kokand|0
Kingdom of Kartli-Kakheti|Kartli-Kakheti|Kartlien-Kachetien|0
Kingdom of (Georgia|Kartli|Kakheti|Imereti)|Georgia|Georgien|0
Caucasian Imamate|Imamate of Shamil|Imamat Schamils|0
Khanates of the Caucasus|Caucasian khanates|Khanate im Kaukasus|0
House of Jagiellon|Poland and Lithuania|Polen und Litauen|0
Polish-Lithuanian Commonwealth|Nalyvaiko Uprising|Poland–Lithuania|Polen-Litauen|0
Livonian Conference|Livonia|Livland|0
Teutonic Order|Teutonic Order|Deutscher Orden|0
Duchy of Courland|Courland|Kurland|2
Duchy of Prussia|Prussia|Preußen|0
Brandenburg-Prussia|Kingdom of Prussia|Prussia|Preußen|0
Kalmar Union|Kalmar Union|Kalmarer Union|0
Swedish Empire|Kingdom of Sweden|Sweden|Schweden|0
United Kingdoms of Sweden and Norway|Sweden and Norway|Schweden und Norwegen|0
Denmark-Norway|Kingdom of Norway|Norway|Norwegen|0
German Empire|German Empire|Deutsches Reich|0
Habsburg Monarchy|Austrian Empire|Austria|Österreich|0
Austria-Hungary|Austria-Hungary|Österreich-Ungarn|0
Kingdom of Hungary|Hungary|Ungarn|0
Kingdom of Bohemia|Bohemia|Böhmen|0
Ottoman Empire|Ottoman Empire|Osmanisches Reich|0
Principality of Moldavia|Moldavia|Moldau|0
Principality of Wallachia|Wallachia|Walachei|0
Principality of Transylvania|Eastern Hungarian Kingdom|Transylvania|Siebenbürgen|0
Kingdom of Romania|United Principalities of Moldavia and Wallachia|Romania|Rumänien|0
(Principality|Kingdom) of Bulgaria|Bulgaria|Bulgarien|0
(Principality|Kingdom) of Serbia|Serbia|Serbien|0
Kingdom of Greece|Greece|Griechenland|0
Timurid Empire|Timurids|Timuriden|0
Aq Qoyunlu|Aq Qoyunlu|Aq Qoyunlu|0
Qara Qoyunlu|Qara Qoyunlu|Qara Qoyunlu|0
Shirvan|Shirvan|Schirwan|0
Safavid Dynasty|Zand Dynasty|Qajar Dynasty|Persia|Persien|0
Durrani Empire|Emirate of Afghanistan|Afghanistan|Afghanistan|0
Moghulistan|Western Moghulistan|Eastern Moghulistan|Moghulistan|Mogulistan|0
Four Oirats|Oirat Confederation|Oirats|Oiraten|0
Dzungar Khanate|Dzungars|Dsungaren|0
Northern Yuan|Mongols|Mongolen|0
Tümed|Tümed Mongols|Tümed-Mongolen|0
Khalkha Mongols|Khalkha Mongols|Chalcha-Mongolen|0
Khoshut Khanate|Khoshut|Khoshut|0
Great Mongol State|Mongolia|Mongolei|0
Ming Dynasty|China (Ming)|China (Ming)|0
Later Jin Dynasty|Manchus|Mandschu|0
Qing Dynasty|China (Qing)|China (Qing)|0
Republic of China|China|China|0
Joseon|Korea|Korea|0
Ashikaga Shogunate|Warring States Japan|Tokugawa Shogunate|Empire of Japan|Japan|Japan|0
United States of America|Alaska (USA)|Alaska (USA)|0'''
def rule(line):
    *patterns,en,de,kind=re.split(r'\|(?![^(]*\))',line)
    return re.compile('|'.join(patterns)),en,de,int(kind)
RULES=[rule(l) for l in NAMES.splitlines()]
# The first year in which Russia protects these lands, and the outline used once the source counts them as Russian.
PROTECTED={'Kingdom of Kartli-Kakheti':1783}
VASSALS={1885:[('Khanate of Khiva',1870),('Emirate of Bukhara',1866)],1914:[('Khanate of Khiva',1870),('Emirate of Bukhara',1866)]}
# Regions, shown as names only: period, English, German, position.
PROVINCES='''1776|New Russia|Neurussland|34.5,47.9
1796|Lithuania|Litauen|24.6,54.9
1796|New Russia|Neurussland|33.2,47.4
1796|Russian America|Russisch-Amerika|206.6,57.4
1815|Finland|Finnland|26,63.2
1815|Poland|Polen|20.2,51.9
1815|Bessarabia|Bessarabien|28.6,47
1815|Georgia|Georgien|44.6,41.8
1815|Russian America|Russisch-Amerika|206.6,57.4
1835|Finland|Finnland|26,63.2
1835|Poland|Polen|20.2,51.9
1835|Bessarabia|Bessarabien|28.6,47
1835|Armenia|Armenien|44.8,40.2
1855|Finland|Finnland|26,63.2
1855|Poland|Polen|20.2,51.9
1855|Bessarabia|Bessarabien|28.6,47
1855|Russian America|Russisch-Amerika|208,64.5
1865|Finland|Finnland|26,63.2
1865|Poland|Polen|20.2,51.9
1865|Amur region|Amurgebiet|130,51.5
1865|Primorye|Primorje|134.8,45
1865|Russian America|Russisch-Amerika|208,64.5
1885|Finland|Finnland|26,63.2
1885|Poland|Polen|20.2,51.9
1885|Transcaspia|Transkaspien|57.6,39.4
1885|Turkestan|Turkestan|68,43.6
1885|Amur region|Amurgebiet|130,51.5
1885|Sakhalin|Sachalin|143,51
1914|Finland|Finnland|26,63.2
1914|Poland|Polen|20.2,51.9
1914|Transcaspia|Transkaspien|57.6,39.4
1914|Turkestan|Turkestan|68,43.6
1914|Amur region|Amurgebiet|130,51.5
1914|Primorye|Primorje|134.8,45'''
# Rank, English, German, other name in English and German, position, kind (c capital, f fortress) and the
# year from which it is shown.
TOWNS='''0|Moscow|Moskau|||37.62,55.75|c|
0|St Petersburg|Sankt Petersburg|||30.32,59.94|c|1703
1|Kyiv|Kiew|||30.52,50.45||
1|Warsaw|Warschau|||21.01,52.25||
1|Kazan|Kasan|||49.11,55.8|f|
1|Tobolsk||||68.25,58.2|f|1587
1|Irkutsk||||104.28,52.29||1661
1|Yakutsk|Jakutsk|||129.73,62.03|f|1632
1|Vladivostok|Wladiwostok|||131.89,43.12|f|1860
1|Tiflis||Tbilisi||44.8,41.69||
1|Tashkent|Taschkent|||69.27,41.31||
1|Constantinople|Konstantinopel|Istanbul||28.97,41.01||
1|Beijing|Peking|||116.4,39.9||
1|Odessa||Odesa||30.73,46.48||1794
1|Sitka||New Archangel|Nowo-Archangelsk|224.67,57.05|f|1804
2|Novgorod|Nowgorod|||31.28,58.52||
2|Pskov|Pskow|||28.33,57.82|f|
2|Smolensk||||32.05,54.78|f|
2|Nizhny Novgorod|Nischni Nowgorod|||44,56.33|f|
2|Astrakhan|Astrachan|||48.03,46.35|f|1466
2|Arkhangelsk|Archangelsk|||40.52,64.54||1584
2|Riga||||24.11,56.95||
2|Reval||Tallinn||24.75,59.44||
2|Helsinki|Helsinki|Helsingfors||24.94,60.17||1550
2|Vilna|Wilna|Vilnius||25.28,54.69||
2|Minsk||||27.56,53.9||
2|Sevastopol|Sewastopol|||33.52,44.61|f|1783
2|Azov|Asow|||39.42,47.11|f|
2|Orenburg||||55.1,51.77|f|1743
2|Yekaterinburg|Jekaterinburg|||60.61,56.84||1723
2|Omsk||||73.37,54.98|f|1716
2|Tomsk||||84.95,56.49|f|1604
2|Yeniseysk|Jenisseisk|||92.17,58.45|f|1619
2|Krasnoyarsk|Krasnojarsk|||92.87,56.01|f|1628
2|Nerchinsk|Nertschinsk|||116.55,51.98|f|1654
2|Okhotsk|Ochotsk|||143.24,59.36||1647
2|Petropavlovsk|Petropawlowsk|||158.65,53.02||1740
2|Khabarovsk|Chabarowsk|||135.07,48.48||1858
2|Samarkand||||66.97,39.65||
2|Bukhara|Buchara|||64.42,39.77||
2|Khiva|Chiwa|||60.36,41.38||
2|Baku||||49.84,40.37||
2|Erivan|Eriwan|Yerevan|Jerewan|44.51,40.18|f|
2|Kars||||43.09,40.61|f|
2|Port Arthur||Lüshun||121.26,38.81|f|1898
2|Harbin||||126.63,45.76||1898
2|Kodiak||||207.6,57.79||1792
2|Königsberg||Kaliningrad||20.51,54.71|f|
2|Stockholm||||18.07,59.33||
2|Kraków|Krakau|||19.94,50.06||
2|Lemberg||Lviv|Lwiw|24.03,49.84||
2|Bucharest|Bukarest|||26.1,44.43||
2|Tehran|Teheran|||51.42,35.69||
2|Kholmogory|Cholmogory|||41.65,64.23||
3|Tver|Twer|||35.91,56.86||
3|Yaroslavl|Jaroslawl|||39.89,57.63||
3|Vologda|Wologda|||39.89,59.22||
3|Ryazan|Rjasan|||39.74,54.63||
3|Tula||||37.62,54.19|f|
3|Voronezh|Woronesch|||39.2,51.67||1586
3|Kharkiv|Charkow|||36.23,49.99||1654
3|Poltava|Poltawa|||34.55,49.59||1608
3|Simbirsk||||48.4,54.32||1648
3|Samara||||50.1,53.2||1586
3|Saratov|Saratow|||46.03,51.53||1590
3|Tsaritsyn|Zarizyn|||44.52,48.71|f|1589
3|Cherkassk|Tscherkassk|||40.04,47.29|f|1570
3|Taganrog||||38.9,47.21|f|1698
3|Kherson|Cherson|||32.62,46.64||1778
3|Nikolayev|Nikolajew|Mykolaiv||32,46.97||1789
3|Bakhchisaray|Bachtschissarai|||33.86,44.75||1532
3|Izmail|Ismajil|||28.84,45.35|f|1590
3|Narva|Narwa|||28.2,59.38|f|
3|Viborg|Wyborg|||28.73,60.71|f|
3|Solovetsky Monastery|Solowezki-Kloster|||35.71,65.02|f|
3|Kola||||33.09,68.88|f|1565
3|Solikamsk||||56.77,59.65||
3|Ufa||||55.97,54.74|f|1574
3|Tyumen|Tjumen|||65.53,57.15|f|1586
3|Berezov|Berjosow|||65.05,63.93|f|1593
3|Obdorsk||||66.6,66.53||1595
3|Mangazeya|Mangaseja|||82.27,66.69|f|1601
3|Turukhansk|Turuchansk|||87.97,65.8||1672
3|Ilimsk||||103.7,56.78|f|1630
3|Chita|Tschita|||113.5,52.03||1851
3|Kyakhta|Kjachta|||106.45,50.35||1727
3|Albazin|Albasin|||124.08,53.38|f|1665
3|Olekminsk|Oljokminsk|||120.43,60.37|f|1635
3|Verkhoyansk|Werchojansk|||133.39,67.55||1638
3|Srednekolymsk||||153.68,67.45||1644
3|Anadyrsk||||168.4,64.79|f|1649
3|Nikolayevsk|Nikolajewsk|||140.73,53.14|f|1850
3|Blagoveshchensk|Blagoweschtschensk|||127.53,50.27||1858
3|Akmolinsk||Astana||71.43,51.17|f|1830
3|Semipalatinsk||||80.25,50.41|f|1718
3|Verny|Wernyj|Almaty||76.95,43.25|f|1854
3|Kokand||||70.94,40.53||1740
3|Merv|Merw|||61.83,37.6||
3|Krasnovodsk|Krasnowodsk|||52.97,40.02||1869
3|Derbent||||48.29,42.06|f|
3|Vladikavkaz|Wladikawkas|||44.67,43.02|f|1784
3|Batum||||41.64,41.65||
3|Mukden||Shenyang||123.43,41.8||1625
3|Tsarskoye Selo|Zarskoje Selo|||30.4,59.72||1710
3|Kronstadt||||29.77,59.99|f|1704'''

def parts(g,kind='Polygon'):return [p for p in getattr(g,'geoms',[g]) if p.geom_type==kind and not p.is_empty]
def pack(points,unit):
    """Longitude and latitude as whole steps from the previous point."""
    out,x,y=[],0,0
    for a,b,*_ in points:
        a,b=round(a*unit),round(b*unit)
        if out and (a,b)==(x,y):continue
        out+=[a-x,b-y];x,y=a,b
    return out
EUROPE=box(14,42,40,58)
def thinner(area):
    """The outline with .03 degrees of tolerance between Poland and Kharkiv, where rivers show up close, and .11 elsewhere."""
    def thin(ring):
        line=LineString(ring.coords)
        near,far=line.intersection(EUROPE).simplify(.03),line.difference(EUROPE).simplify(.11)
        whole=linemerge([*parts(near,'LineString'),*parts(far,'LineString')])
        return shapely.make_valid(shapely.Polygon(whole if whole.geom_type=='LineString' and whole.is_closed and len(whole.coords)>3 else ring.simplify(.02)))
    return unary_union([thin(p.exterior).difference(unary_union([thin(h) for h in p.interiors if shapely.Polygon(h).area>.03])) for p in parts(area) if p.area>.03])
def rings(g,tolerance,unit,least):
    # Long straight edges get points in between, because the globe joins two points by a straight line.
    return [pack(r.segmentize(2).coords,unit) for p in parts(g.simplify(tolerance)) if p.area>least for r in [p.exterior,*(i for i in p.interiors if shapely.Polygon(i).area>least)]]
def at(text):return tuple(map(float,text.split(',')))
def smooth(line):
    if line.length < .015 * len(line.coords) or ZONE.contains(line): return line  # already fine, see borders.py
    points=np.array(line.simplify(.14).coords)
    for _ in range(2):
        if len(points)<3:break
        a,b=points[:-1],points[1:]
        points=np.vstack([points[:1],np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2)[1:-1],points[-1:]])
    return LineString(points)
def around(g):
    """The whole shape with its American part east of 180 degrees."""
    g=shapely.make_valid(g)
    return unary_union([g.intersection(box(13,33,180,83.5)),translate(g.intersection(box(-180,33,-127,83.5)),360)])

FEATURES=LAND=None
def prepare():
    global FEATURES,LAND
    FEATURES=[(f['properties'],f['geometry']) for f in json.load(open(source/'cliopatria.geojson'))['features']
              if f['properties']['Type']=='POLITY' and f['properties']['ToYear']>=1460 and f['properties']['FromYear']<1918 and f['properties']['Name'][0]!='(']
    # In America only Alaska is drawn, as wide as Russia held it in 1865.
    alaska=around(outline('Russian Empire',1865)).intersection(box(187,50,233,75)).buffer(.3)
    land=unary_union([around(shape(f['geometry']).buffer(0)) for f in json.load(open(source/'ne_10m_land.geojson'))['features']]).buffer(.0005,quad_segs=1)
    LAND=unary_union([land.intersection(box(14,34,192.5,82.5)),land.intersection(alaska)])
def outline(name,year):
    return unary_union([shape(g).buffer(0) for p,g in FEATURES if p['Name']==name and p['FromYear']<=year<=p['ToYear']])

def period(job):
    year,first,last=job
    found=collections.defaultdict(list)
    # Realms reach beyond the land shown, so that its edge is not drawn as a border.
    near=LAND.simplify(.1).buffer(1.1,quad_segs=1)
    def add(name,area):
        area=area.intersection(near)
        if area.is_empty:return
        en,de,kind=next(((en,de,kind) for pattern,en,de,kind in RULES if pattern.fullmatch(name)),(name,'',9))
        if year>=PROTECTED.get(name,9999):kind=2
        if name=='Zaporozhian Cossacks' and year>1770:en,de='Zaporozhian Cossacks','Saporoger Kosaken'
        found[en,de,kind].append(area)
    for p,g in FEATURES:
        if p['FromYear']<=year<=p['ToYear']:
            area=around(shape(g))
            # The source leaves out Chukotka beyond 180 degrees. It goes with the land west of it.
            if area.contains(Point(178,67)):area=area.union(box(179.5,64,190.3,72.5))
            add(p['Name'],area)
    for name,when in VASSALS.get(year,[]):
        en,de,kind=next((en,de,2) for pattern,en,de,_ in RULES if pattern.fullmatch(name))
        found[en,de,kind].append(around(outline(name,when)))
    areas,used=[],None
    for label,shapes in sorted(found.items(),key=lambda s:sum(a.area for a in s[1])):
        area=unary_union([s.buffer(.004) for s in shapes]).buffer(0)
        if used:area=area.difference(used)
        used=unary_union([used,area]) if used else area
        areas.append([label,area])
    # Carry each area out to sea and over the strip of land the general coast of the source leaves free.
    open_=unary_union([near.difference(LAND),LAND.boundary.simplify(.05).buffer(.16,quad_segs=1)]).difference(used)
    for entry in areas:
        gain=entry[1].buffer(.4,quad_segs=2).intersection(open_)
        open_=open_.difference(gain)
        entry[1]=entry[1].union(gain).buffer(.003,quad_segs=1).buffer(-.003,quad_segs=1)
    # Round the borders, which the source draws as steps of its grid.
    net=unary_union([a.boundary for _,a in areas])
    arcs=[smooth(l).simplify(.012) for l in parts(linemerge(net),'LineString')]
    owners=[a for _,a in areas];shapely.prepare(owners)
    cells=[[] for _ in areas]
    for cell in polygonize(unary_union(arcs)):
        inside=cell.representative_point()
        owner=next((i for i,a in enumerate(owners) if a.contains(inside)),None)
        if owner is not None and cell.area>.004:cells[owner].append(cell)
    tint,done,rows=[],[],[]
    for (label,_),c in zip(areas,cells):
        if not c:continue
        area=unary_union(c)
        close=area.buffer(.08)
        taken=collections.Counter(t for t,a in done if a.intersects(close))
        shade=min(range(3),key=lambda t:taken[t]);done.append((shade,area))
        en,de,kind=label
        shown=max(parts(area.intersection(LAND)),key=lambda p:p.area,default=None)
        if shown is None:continue
        if kind==9 or shown.area<(.3 if kind else .9):en=de=''
        # The middle of the widest place keeps the name on land. Russia is named in the west of Siberia.
        spot=shapely.maximum_inscribed_circle(shown.simplify(.05),tolerance=.1).coords[0]
        if kind==1 and year>1630:spot=(75,61.5)
        rows.append([en,de,round(spot[0],2),round(spot[1],2),0 if kind==9 else kind,shade,rings(thinner(area),0,1000,.03)])
    rows.sort(key=lambda r:r[4])
    names=[[en,de,*at(where)] for y,en,de,where in (l.split('|') for l in PROVINCES.splitlines()) if int(y)==year]
    print(year,len(rows),'realms, without a name:',', '.join(sorted(l[0] for l,_ in areas if l[2]==9)),flush=True)
    return dict(year=year,first=first,last=last,realms=rows,provinces=names)

def save(name,data):
    out=root/'public/russia';out.mkdir(exist_ok=True)
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/(name+'.json')).write_text(text+'\n')
    print(name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')

if __name__=='__main__':
    prepare()
    # The workers share what was read.
    with ProcessPoolExecutor(4,mp_context=multiprocessing.get_context('fork')) as pool:done=list(pool.map(period,PERIODS))
    towns=[]
    for row in TOWNS.splitlines():
        rank,en,de,other,anders,where,kind,since=row.split('|')
        towns.append([int(rank),*at(where),en,de,other,anders,kind,*([int(since)] if since else [])])
    save('map',dict(land=rings(LAND,.04,1000,.006),**share(done),places=towns))
    save('detail',dict(land=rings(LAND,.003,10000,.0002)))
