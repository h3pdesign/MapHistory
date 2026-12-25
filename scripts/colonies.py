#!/usr/bin/env python3
"""Build the map of all European colonies in public/colonies. Needs Shapely 2.1, NumPy and pyshp.

Usage: python3 scripts/colonies.py SOURCES CELLS
SOURCES holds
  cliopatria.geojson    https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0), with the finer borders of scripts/asia.py (SOURCES/fine)
  ohm-india.geojson     from scripts/asia.py, OpenHistoricalMap (CC0)
  ne_10m_land.geojson   Natural Earth (public domain)
  ne_10m_admin_0_map_units.zip  https://naturalearth.s3.amazonaws.com/10m_cultural/ (public domain)

The map takes the British Empire from public/empire, and Spain, Portugal and the Netherlands until 1800 from
public/expansion, see PARTS. src/colonialMap.js joins them. This script adds everything else.
Lands that grew step by step follow Cliopatria for one year in each period of GROWTH. Elsewhere the borders of
today stand for the colonies that became these countries, with the years in LANDS.
In the Americas the areas come from the maps of the USA, Canada and the wars of independence. From 1831 to 1945 the independent
states of Latin America stand beside the colonies. scripts/americas.py describes both, and CELLS.
"""
import json
import sys
from pathlib import Path
import shapefile
import shapely
from shapely.geometry import Polygon,box,shape
from shapely.ops import unary_union
from americas import Americas
from colonial import build,fields,india,polities
from sealanes import way

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1])
polity,held=polities(source),india(source)
americas=Americas(source,sys.argv[2])
units={}
for r in shapefile.Reader(str(source/'ne_10m_admin_0_map_units.zip')).iterShapeRecords():
    units.setdefault(r.record['GEOUNIT'],[]).append(shapely.make_valid(shape(r.shape.__geo_interface__)))
units={name:unary_union(g) for name,g in units.items()}
def lands(names):return unary_union([units[n.strip()] for n in names.split('+')])

powers=dict(S=['#c9962a','Spain','Spanien'],P=['#2b8a78','Portugal','Portugal'],N=['#e07b28','Netherlands','Niederlande'],
    B=['#c4504a','Britain','Großbritannien'],F=['#4470b5','France','Frankreich'],G=['#5c6068','Germany','Deutschland'],
    I=['#7d9f3a','Italy','Italien'],K=['#8a5a9e','Belgium','Belgien'],D=['#b0607f','Denmark','Dänemark'],
    W=['#4c9fc0','Sweden','Schweden'],R=['#5f7f62','Russian America','Russisch-Amerika'],
    A=['#b7a888','Independent states of the Americas','Unabhängige Staaten Amerikas'],
    L=['#7a6a55','Local rulers and independent states','Einheimische Herrscher und unabhängige Staaten'])
# Folder and the letters that its powers get here. Powers without a letter are left out.
PARTS=[['expansion',dict(S='S',P='P',N='N',B='B',F='F',L='L')],['empire',dict(H='B',B='B',D='B',M='B')]]

# Power | countries of today | first year | last year. A colony counts until the end of the year before its independence.
LANDS='''
F|Martinique+Guadeloupe|1635|2026
F|Saint Lucia|1660|1762
F|Grenada|1650|1762
F|French Guiana|1664|1808
F|French Guiana|1817|2026
F|Haiti|1697|1803
F|Saint Pierre and Miquelon|1816|2026
F|Saint Martin|1648|2026
F|Saint Barthelemy|1648|1783
F|Saint Barthelemy|1878|2026
F|Reunion|1665|2026
F|Mauritius|1715|1809
F|Seychelles|1756|1813
F|Mayotte|1843|2026
F|Comoros|1886|1974
F|Djibouti|1884|1976
F|Madagascar|1895|1959
F|Algeria|1960|1961
F|Laos+Cambodia|1940|1952
F|Vietnam|1940|1953
F|Syria+Lebanon|1920|1942
F|Syria|1943|1945
F|New Caledonia|1853|2026
F|French Polynesia|1842|2026
F|Wallis and Futuna|1887|2026
F|French Southern and Antarctic Lands|1893|2026
G|Federated States of Micronesia+Palau+Northern Mariana Islands|1899|1913
G|Marshall Islands|1885|1913
G|Nauru|1888|1913
G|Samoa|1900|1913
K|Rwanda+Burundi|1916|1961
K|Democratic Republic of the Congo|1911|1959
I|Eritrea|1890|1940
I|Ethiopia|1936|1940
I|Somalia+Puntland|1905|1940
I|Somalia+Puntland|1950|1959
D|Greenland|1721|2026
D|Iceland|1415|1943
D|Faroe Islands|1415|2026
D|United States Virgin Islands|1672|1916
W|Saint Barthelemy|1784|1877
N|Suriname|1816|1974
N|Aruba+Curaçao+Caribbean Netherlands+Sint Maarten|1816|2026
S|Western Sahara|1932|1975
S|Equatorial Guinea|1932|1967
P|Angola+Mozambique|1912|1974
P|Guinea-Bissau|1912|1973
P|Cabo Verde+São Tomé and Principe|1912|1974
'''
states=[]
for row in LANDS.strip().splitlines():
    power,names,first,last=row.split('|')
    states.append((power,int(first),int(last),lands(names),True))
# Lands within Indonesia of today: Dutch until the end of 1949, the west of New Guinea until 1962.
west_guinea=units['Indonesia'].intersection(box(130.8,-9.5,141.1,.5))
states+=[('N',1946,1949,units['Indonesia'].difference(units['East Timor']),True),('N',1950,1962,west_guinea,True)]
# The German north-east of New Guinea with its islands, by the line agreed with Britain in 1885 and 1886.
guinea=lands('Papua New Guinea+Bougainville').intersection(Polygon([(140.9,-5),(144,-6),(147,-8),(148,-8),(150,-7.6),(156.5,-7.2),(156.5,0),(140.9,0)]))
states.append(('G',1884,1913,guinea,True))
# Timor was divided, so the island must not go to one power as a whole.
states.append(('P',1801,1974,units['East Timor'],True))
states+=[('P',1801,1960,held('Portuguese India',1905)),('F',1816,1953,held('French Settlements in India',1905))]
dodecanese=units['Greece'].intersection(unary_union([box(26.7,35.95,28.4,37.05),box(26.2,36.45,26.7,37.5),box(26.9,35.3,27.4,36),box(26.7,37,27.1,37.4)]))
states.append(('I',1912,1946,dodecanese,True))

# Power, name in Cliopatria, area, countries that are cut out, last year, and the years taken from the source.
# Each holds until the next one.
world=box(-180,-60,180,84)
# Without Spain and Portugal and their nearest islands, which belong to HOME, and without Timor and Portuguese India.
abroad=world.difference(unary_union([box(-130,-57,-34,50),box(123,-10.5,127.5,-8),box(68,14,76,22),box(-10,36,5,44),box(-32,27.7,-13.3,40)]))
africa=box(-19,-36,52,37.6)
islands='Madagascar+Djibouti+Comoros+Mayotte+Mauritius+Seychelles+Reunion+Guinea-Bissau'
GROWTH=[
    ('F','French Africa',africa,islands,1957,[1846,1849,1856,1860,1870,1880,1885,1890,1895,1898,1900,1905,1911,1912,1916,1920,1956]),
    ('F','French Algeria',africa,'',1845,[1830,1834,1840,1842]),
    ('F','French Fifth Republic',africa,islands,1959,[1958]),
    ('F','French Indochina',box(95,5,112,25),'',1939,[1860,1866,1885,1890,1895,1905,1908]),
    ('G','German Africa',africa,'',1917,[1885,1890,1895,1905,1911,1915,1916,1917]),
    ('K','Belgian Congo',africa,'Rwanda+Burundi',1910,[1890,1895,1900]),
    ('I','Italian Africa',box(8,18,26,34),'',1942,[1912,1920,1926,1930]),
    ('I','Italian Africa',box(40.9,-2,52,12.2),'',1904,[1890,1895]),
    ('D','Danish Gold Coast',africa,'',1849,[1659,1662,1734,1744]),
    ('S','(Spanish Empire)',abroad,'',1931,[1801,1803,1805,1809,1810,1811,1812,1814,1815,1818,1820,1821,1822,1823,1825,1826,1830,1885,1898,1900,1912,1922,1924,1926]),
    ('P','(Portuguese Empire)',abroad,'',1907,[1801,1809,1811,1815,1820,1822,1836,1856,1885,1890,1895]),
    ('P','(Portuguese Empire)',abroad,'',1911,[1908]),
    ('N','Dutch East Indies',world,'East Timor',1941,[1801,1803,1805,1809,1811,1814,1822,1824,1828,1834,1846,1849,1853,1857,1860,1862,1866,1873,1890,1895,1898,1905,1908,1914]),
    ('N','Dutch Gold Coast',africa,'',1871,[1801,1853,1861]),
]
for power,name,area,out,end,years in GROWTH:
    if out:area=area.difference(lands(out).buffer(.2))
    for i,year in enumerate(years):
        last=years[i+1]-1 if i+1<len(years) else end
        states.append((power,year,last,polity(name,year).intersection(area)))
early=polity('German Africa',1885)
states+=[('G',1884,1884,early.intersection(box(-1,-30,20,14))),('K',1885,1889,polity('Belgian Congo',1890))]
# The Americas, but for the islands and coasts in LANDS.
states+=americas.states('F','F')+americas.states('R','R')+americas.states('W','D',1638,1654,without=[a for f,l,s,a in americas.usa if s=='D' and f!=1638])
states+=[('F',first,min(last,1762),area,True) for state,pale,first,last,area in americas.canada if state[4]==1 and first<1763]
mexico=americas.countries['MEX']
states+=americas.states('S','P',1801)+[('S',1801,1820,mexico,True),('S',1831,1898,americas.countries['CUB'].union(americas.countries['PRI']),True)]
states+=americas.bolivars('S','S',1801)+americas.bolivars('P','L',1801)
states+=[('A',1821,1830,mexico,True)]+americas.states('A','M')+americas.bolivars('A','RGVQPBCUYOZA')+americas.latin(polity,'A')
states.append(('A',1902,1945,americas.countries['CUB'],True))

# The powers themselves, in their borders of today. src/colonialMap.js leaves them out of the view of all maps.
HOME='''
F|France|1415|2026
S|Spain|1801|2026
P|Portugal+Azores+Madeira|1801|2026
N|Netherlands|1801|2026
K|Flemish Region+Walloon Region+Brussels Capital Region|1830|2026
G|Germany|1871|2026
I|Italy|1861|2026
D|Denmark|1415|2026
W|Sweden|1523|2026
'''
home=[]
for row in HOME.strip().splitlines():
    power,names,first,last=row.split('|')
    home.append((power,int(first),int(last),lands(names),True))

data=root/'data'
earlier={p[3]:p for p in json.loads((root/'public/expansion/map.json').read_text())['posts']}
posts=[]
for line in (data/'colonies-posts.txt').read_text().splitlines():
    if line.startswith('='):
        name,owners=line[1:].split('|')
        rank,lon,lat,en,de,kind,_=earlier[name]
        line=f'{rank}|{en}|{de}|{lon},{lat}|{kind}|{owners}'
    posts.append(line)
lanes=[]
for *head,line in fields((data/'colonies-lanes.txt').read_text(),7):
    stops=[tuple(map(float,p.split(','))) for p in line.split()]
    course=[stops[0]]
    for a,b in zip(stops,stops[1:]):course+=[*way(a,b),b]
    lanes.append('|'.join([*head,' '.join(f'{x:.2f},{y:.2f}' for x,y in course)]))
journeys='''F cartier cartier-2 baret laperouse durville
R bering'''
buttons=[p for p in powers if p not in 'LA']
folder='colonies'
build(source,folder,[1415,2026],powers,buttons,home,'','','','',.03,.003)
file=root/'public'/folder/'map.json'
close=file.with_name('detail.json')
own,own_close=(dict(home=d['shapes'],homeArcs=d['arcs']) for d in (json.loads(f.read_text()) for f in (file,close)))
build(source,folder,[1415,2026],powers,buttons,states,(data/'colonies-names.txt').read_text(),'\n'.join(posts),'\n'.join(lanes),journeys,.03,.003)
result=json.loads(file.read_text())
result.update(own,parts=PARTS)
file.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
close.write_text(json.dumps(dict(json.loads(close.read_text()),**own_close),separators=(',',':'))+'\n')
