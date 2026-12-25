#!/usr/bin/env python3
"""Build the map of the British expansion overseas in public/empire. Needs Shapely 2.1 and pyshp.

Usage: python3 scripts/empire.py SOURCES CELLS
SOURCES holds
  cliopatria.geojson    https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  ne_10m_land.geojson   Natural Earth (public domain)
  ne_10m_admin_0_map_units.zip  https://naturalearth.s3.amazonaws.com/10m_cultural/ (public domain)

North America follows the maps of the USA and Canada, see scripts/americas.py, which also describes CELLS. India, Burma,
and Australia grew step by step and follow Cliopatria for one year in each period of GROWTH. Elsewhere the borders of today stand for the colonies that became these countries,
with the years in LANDS. Africa since 1800 comes from public/africastates, so run africastates.py first. Princely states count as part of British India.
"""
import sys
from pathlib import Path
import shapefile
import shapely
from shapely.geometry import Polygon,box,shape
from shapely.ops import unary_union
from americas import Americas
from colonial import africa,build,polities

source=Path(sys.argv[1])
americas=Americas(source,sys.argv[2])
polity=polities(source)
def empire(year):return polity('(Kingdom of England)' if year<1707 else '(British Empire)',year)
units={}
for r in shapefile.Reader(str(source/'ne_10m_admin_0_map_units.zip')).iterShapeRecords():
    units.setdefault(r.record['GEOUNIT'],[]).append(shapely.make_valid(shape(r.shape.__geo_interface__)))
units={name:unary_union(g) for name,g in units.items()}
def lands(names):return unary_union([units[n.strip()] for n in names.split('+')])

powers=dict(H=['#8c2f3a','Britain and Ireland','Großbritannien und Irland'],C=['#3f6ea8','Scotland','Schottland'],
    B=['#c0504d','Colonies and British India','Kolonien und Britisch-Indien'],D=['#d9904a','Dominions','Dominions'],
    M=['#b0789c','Protectorates, mandates and occupied lands','Protektorate, Mandate und besetzte Gebiete'],L=['#7a6a55','Other rulers and independent states','Andere Herrscher und unabhängige Staaten'])

# Power | countries of today | first year | last year. Dominions end when their parliaments became fully independent.
LANDS='''
H|England+Wales|1497|2026
C|Scotland|1497|1706
H|Scotland|1707|2026
H|Ireland|1541|1921
H|Northern Ireland|1541|2026
D|Ireland|1922|1936
B|Bermuda|1612|2026
B|Saint Kitts and Nevis|1624|1982
B|Barbados|1627|1965
B|Antigua|1632|1980
B|Barbuda|1685|1980
B|Montserrat|1632|2026
B|Anguilla|1650|2026
B|The Bahamas|1670|1972
B|Cayman Islands|1670|2026
B|Turks and Caicos Islands|1766|2026
B|British Virgin Islands|1672|2026
B|Jamaica|1655|1961
B|Dominica|1763|1977
B|Saint Vincent and the Grenadines|1763|1978
B|Grenada|1763|1973
B|Trinidad and Tobago|1797|1961
B|Saint Lucia|1814|1978
B|Guyana|1814|1965
B|Belize|1862|1980
B|Falkland Islands|1833|2026
B|South Georgia and the Islands|1908|2026
B|Saint Helena|1659|2026
B|Pitcairn Islands|1838|2026
D|Canada|1870|1930
B|British Indian Ocean Territory|1814|2026
B|Malta|1800|1963
B|Cyprus+Northern Cyprus+Cyprus No Mans Area|1878|1959
B|Akrotiri Sovereign Base Area+Dhekelia Sovereign Base Area|1960|2026
M|Israel+Gaza+West Bank|1920|1947
M|Jordan|1921|1945
M|Iraq+Iraqi Kurdistan|1920|1931
M|Kuwait|1899|1960
M|Bahrain|1861|1970
M|Qatar|1916|1970
M|United Arab Emirates|1892|1970
M|Maldives|1887|1964
B|Sri Lanka|1815|1947
B|Myanmar|1886|1947
B|Singapore|1819|1962
M|Brunei|1888|1983
B|Hong Kong S.A.R.|1898|1996
D|Australia|1901|1941
B|Australia|1890|1900
B|Norfolk Island|1788|1900
B|New Zealand|1860|1906
D|New Zealand|1907|1946
B|Fiji|1874|1969
M|Tonga|1900|1969
M|Solomon Islands|1893|1977
M|Vanuatu|1906|1979
B|Kiribati|1892|1978
B|Tuvalu|1892|1977
'''
states=[]
for row in LANDS.strip().splitlines():
    power,names,first,last=row.split('|')
    states.append((power,int(first),int(last),lands(names),True))
def part(name,area):return units[name].intersection(area)
sarawak,peninsula=part('Malaysia',box(109,.5,120,8)),part('Malaysia',box(99,1,104.7,7))
aden=polity('(British Empire)',1957).intersection(box(42.5,12,53.3,19.5))
islands=polity('(British Empire)',1840).intersection(box(19.3,36,21,39.95))
java=part('Indonesia',box(105,-8.9,114.7,-5.7))
states+=[('M',1888,1962,sarawak,True),('M',1909,1956,peninsula,True),('M',1873,1966,aden),
    ('M',1815,1863,islands),('B',1811,1815,java,True),('B',1967,1967,aden.intersection(box(44.7,12.5,45.3,13)))]

# Area, countries that it is cut to (empty for all), last year, and the years taken from the source.
# Each holds until the next one.
GROWTH=[
    (box(60,8,102,37.6),'India+Pakistan+Bangladesh+Myanmar',1885,[1757,1763,1775,1783,1792,1799,1805,1820,1828,1842,1846,1849,1853,1857,1864]),
    (box(60,8,97.5,37.6),'India+Pakistan+Bangladesh',1946,[1886,1900]),
    (box(79.4,5.5,82.2,10),'Sri Lanka',1814,[1796]),
    (box(16,-35,33.2,-22),'South Africa',1799,[1796]),
    (box(112,-44,154,-10),'Australia',1889,[1788,1803,1815,1825,1834,1840,1848,1853,1860,1864,1880]),
    (box(166,-48,179,-34),'New Zealand',1859,[1840,1848,1856]),
    (box(99,1,104.7,7),'Malaysia',1908,[1788,1800,1825,1880,1890,1900]),
    (box(-89.5,15.8,-87.5,18.6),'Belize',1861,[1670,1763,1788,1800,1840]),
    (box(140.5,-12,156,-1),'Papua New Guinea',1905,[1885,1890]),
]
for area,names,end,years in GROWTH:
    cut=lands(names).intersection(area)
    for i,year in enumerate(years):
        last=years[i+1]-1 if i+1<len(years) else end
        area=empire(year).intersection(cut)
        states.append(('B',year,last,americas.follow(area,cut) if names=='Belize' else area))

# Africa since 1800, by africastates.py.
PROTECTED='Egypt|Sultanate of Egypt|Anglo-Egyptian|Tripolitania|British Togoland|British Cameroons|Eritrea|British Somaliland|Somalia|Uganda|German East Africa|Tanganyika|Zanzibar|British Central Africa|Nyasaland|Bechuanaland|Swaziland'.split('|')
states+=[('D' if name=='Union of South Africa' else 'M' if name.startswith(tuple(PROTECTED)) else 'B',first,last,area,close) for tint,name,first,last,area,close in africa() if tint=='B']
# The Rock of Gibraltar up to the frontier on the isthmus.
rock=box(-5.375,36.09,-5.325,36.1555)
states.append(('B',1704,2026,rock.intersection(units['Gibraltar']),rock))

# The USA before their independence, then what became Canada. Tints of its map: 0 provinces, 2 colonies, 3 lands of the
# Hudson's Bay Company. Newfoundland stayed apart until 1949.
states+=americas.states('B','eBQ')
for state,pale,first,last,area in americas.canada:
    if state[4] in (2,3) and first<=1869 and not state[0].startswith('Oregon'):states.append(('B',first,min(last,1869),area,True))
    if state[4]==0 and first<=1869:states.append(('D',first,min(last,1869),area,True))
    if state[0]=='Newfoundland' and state[4]==2 and last>=1907:
        states+=[(p,max(a,first),min(b,last),area,True) for p,a,b in (('D',1907,1933),('B',1934,1948)) if max(a,first)<=min(b,last)]

names=(Path(__file__).resolve().parents[1]/'data/empire-names.txt').read_text()
posts=(Path(__file__).resolve().parents[1]/'data/empire-posts.txt').read_text()
lanes=(Path(__file__).resolve().parents[1]/'data/empire-lanes.txt').read_text()
journeys='H cabot willoughby frobisher drake hudson endeavour resolution discovery bounty bounty-launch mackenzie park bungaree darwin franklin livingstone rae wallace burke'
build(source,'empire',[1497,2026],powers,['B','D','M'],states,names,posts,lanes,journeys,.03,.004)
