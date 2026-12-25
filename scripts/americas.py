"""Shared borders of the Americas for the maps of the overseas empires: scripts/expansion.py, empire.py and colonies.py.

What the maps of the USA, of Canada and of the South American wars of independence show is read from public/usa, public/canada and
public/bolivar, so that all maps agree. Rough outlines elsewhere follow the catchments of scripts/catchments.py.
States of Latin America from 1831 on: the countries of today, except where Cliopatria differs by more than about 30 kilometres.
There too the edge follows the catchments.
"""
import functools
import json
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import Polygon,box,shape
from shapely.ops import unary_union
from natural import Natural

root=Path(__file__).resolve().parents[1]
# The catchments end at 61 degrees north. Hawaii and the like lie outside.
KNOWN=box(-135,-56.5,-34,61)

def solid(g,least=0):return unary_union([p for p in shapely.get_parts(g) if p.geom_type=='Polygon' and p.area>least])
def even(rings):
    """The area of rings in which holes are rings of their own."""
    area=Polygon()
    for r in sorted((shapely.make_valid(Polygon(r)) for r in rings if len(r)>3),key=lambda r:-r.area):area=area.symmetric_difference(r)
    return solid(area)
def course(steps):return np.cumsum(np.array(steps).reshape(-1,2),axis=0)/10000
def joined(arcs,refs):
    return np.concatenate([course(arcs[r]) if r>=0 else course(arcs[~r])[::-1] for r in refs])

class Americas:
    def __init__(self,source,cells):
        self.source,self.natural=source,Natural(cells)
        world=json.load(open(source/'ne_10m_admin_0_countries.geojson'))['features']
        self.countries={f['properties']['ADM0_A3']:solid(shapely.make_valid(shape(f['geometry'])).intersection(box(-180,-57,-28,84))) for f in world}
        self.countries={k:g for k,g in self.countries.items() if not g.is_empty}
        self.countries['CUB']=self.countries['CUB'].union(self.countries.pop('USG',Polygon()))
        self.north=self.countries['USA']
        self.others={k:g for k,g in self.countries.items() if k!='USA'}
        self.ground=shapely.union_all(list(self.countries.values()),grid_size=1e-7)
    def dry(self,area):
        """Without the strip of sea that the files of the close views carry."""
        return solid(area.intersection(self.ground),1e-5)
    @functools.cached_property
    def usa(self):
        data,rows=(json.loads((root/'public/usa'/f'{f}.json').read_text()) for f in ('detail','map'))
        units=[self.dry(even([course(r) for r in rings]).intersection(box(-180,15,-60,75))) for rings in data['areas']]
        return [(first,last,status,unary_union([units[u] for u in held])) for first,last,status,held,*_ in rows['rows']]
    def states(self,power,statuses,first=0,last=9999,without=()):
        """Rows for build() from the map of the USA."""
        spans={}
        for a,b,status,area in self.usa:
            if status in statuses and max(a,first)<=min(b,last) and not area.is_empty and not any(area.equals(w) for w in without):spans.setdefault((max(a,first),min(b,last)),[]).append(area)
        return [(power,a,b,unary_union(g),True) for (a,b),g in spans.items()]
    def map(self,folder):
        """Tint, whether pale, first and last year and area of the shapes of a map drawn by src/realmsMap.js."""
        close,far=(json.loads((root/'public'/folder/f'{f}.json').read_text()) for f in ('detail','map'))
        return [(far['states'][state],pale,first,last,self.dry(even([joined(close['arcs'],r) for r in rings]))) for state,pale,rings,first,last in close['shapes']]
    @functools.cached_property
    def canada(self):return [(*s,solid(g.difference(self.north),1e-5)) for *s,g in self.map('canada')]
    @functools.cached_property
    def bolivar(self):
        tints=[k[0] for k in OWNERS.split()]
        return [(tints[state[4]],pale,first,last,g) for state,pale,first,last,g in self.map('bolivar')]
    def bolivars(self,power,letters,first=1776,last=1830,within=None):
        return [(power,max(a,first),min(b,last),g if within is None else g.intersection(within),True) for letter,pale,a,b,g in self.bolivar if letter in letters and max(a,first)<=min(b,last)]
    def follow(self,area,within=None):
        """A rough outline moved onto the catchments and off the lands of others."""
        inside,outside=area.intersection(KNOWN),area.difference(KNOWN)
        if inside.is_empty:return area
        # Small islands are smaller than a catchment.
        found=[g for g in shapely.get_parts(inside) if g.area<.3]
        big=solid(inside,.3)
        if not big.is_empty:found.append(self.natural(big))
        area=unary_union([*found,outside])
        return area if within is None else area.intersection(within)
    def latin(self,polity,power,last=1945):
        """Independent states of Latin America from 1831: rows for build(). polity comes from polities() in colonial.py."""
        rows=[]
        home={k:self.countries[k] for k in HOME.split()}
        for i,(since,year) in enumerate(STAGES):
            until=STAGES[i+1][0]-1 if i+1<len(STAGES) else last
            held={k:unary_union([polity(n,year) for n in names.split('+')]).buffer(0) for k,names in OLD.items()}
            held={k:g for k,g in held.items() if not g.is_empty}
            allied='PER+BOL' in held
            now=dict.fromkeys(held)
            for k in held:now[k]=[]
            for land,area in home.items():
                near=box(*area.bounds).buffer(1)
                own=[k for k in held if land in k.split('+')]
                left=area
                for k,g in held.items():
                    if k in own:continue
                    moved=self.thick(area.intersection(g),area)
                    if moved.is_empty:continue
                    now[k].append(moved);left=left.difference(moved)
                # Land that no state held yet.
                loose=[p for p in shapely.get_parts(left) if p.bounds[3]<-41.5 and p.area<8 and not any(p.intersection(g).area>.3*p.area for g in held.values())]
                left=left.difference(unary_union(loose))
                empty=self.thick(left.difference(unary_union([g.intersection(near) for g in held.values()]).buffer(.02)),area)
                left=left.difference(empty)
                # Scraps between a moved border and the old one go with the land beside them.
                for p in shapely.get_parts(left):
                    beside=[k for k in now if k not in own and any(g.dwithin(p,1e-6) for g in now[k])] if p.area<.3 else []
                    if beside:now[beside[0]].append(p);left=left.difference(p)
                if own:now[own[0]].append(left)
            rows+=[(power,since,until,solid(unary_union(g),1e-4),True) for k,g in now.items() if g]
        return rows
    def thick(self,part,country):
        """What remains of a difference without the strips that come from rough lines."""
        core=solid(part.buffer(-WIDE,quad_segs=2),.02)
        if core.is_empty:return core
        wide=core.buffer(WIDE*1.15,quad_segs=2).intersection(part.buffer(.02))
        return solid(self.natural(solid(wide,.05)).intersection(country),.05) if solid(wide,.05).area else Polygon()
WIDE=.28
OWNERS='S R G V Q P B C U Y O L Z E A K'
HOME='MEX GTM SLV HND NIC CRI PAN COL VEN ECU PER BOL CHL ARG PRY URY BRA HTI DOM'
# First year on the map and the year taken from the source.
STAGES=[(1831,1834),(1836,1838),(1840,1843),(1846,1850),(1853,1857),(1861,1863),(1868,1869),(1870,1875),(1877,1878),(1880,1882),(1885,1890),(1905,1910),(1928,1930),(1936,1940)]
# Countries of today and the names of their states in Cliopatria.
OLD={
    'MEX':'Federated Republic of Mexico+Centralist Republic of Mexico+Second Federal Republic of Mexico+Second Mexican Empire+Mexico',
    'GTM+SLV+HND+NIC+CRI':'United Provinces of Central America','GTM':'Guatemala+Los Altos','SLV':'Republic of El Salvador','HND':'Honduras','NIC':'Republic of Nicaragua','CRI':'Republic of Costa Rica','PAN':'Republic of Panama',
    'COL':'Republic of New Granada+Granadine Confederation+United States of Colombia+Republic of Colombia','VEN':'Venezuela','ECU':'Republic of Ecuador',
    'PER':'Republic of Peru','BOL':'Bolivia','PER+BOL':'Peru-Bolivian Confederation','CHL':'Republic of Chile',
    'ARG':'Río de la Plata+Argentine Confederation+Argentine Republic+State of Buenos Aires','PRY':'Paraguay','URY':'Oriental Republic of Uruguay',
    'BRA':'Empire of Brazil+Brazilian Republic+Unitary State of Brazil+Riograndense Republic','HTI':'Republic of Haiti+Second Empire of Haiti','DOM':'Dominican Republic'}
