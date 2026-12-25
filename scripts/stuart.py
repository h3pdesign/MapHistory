#!/usr/bin/env python3
"""Build public/stuart/map.json and detail.json: the three kingdoms of the British civil wars. Needs shapely.

Usage: python3 scripts/stuart.py, then python3 scripts/fronts.py COUNTRIES stuart

The coasts and the border between England and Scotland are those of the year 1603 in public/britain, see scripts/britain.py.
data/fronts/stuart.txt tells who held which land, src/worldWarMap.js draws it.
"""
import json
from itertools import accumulate
from pathlib import Path
import shapely
from shapely.geometry import Polygon
from shapely.ops import unary_union

root = Path(__file__).resolve().parents[1]
STATES = [('England and Wales','England und Wales',-1.35,52.75),('Scotland','Schottland',-3.9,56.85),('Ireland','Irland',-7.75,53.2),('Isle of Man','Insel Man',-4.55,54.24)]
# Rank, longitude, latitude, name and kind as in src/warPlaces.js. t town, c castle, b battle, s siege. The events of
# data/chronology-stuart.txt mark their own places, so what they name is left out here.
PLACES = '''
0 -.12 51.507 London t
0 -3.2 55.949 Edinburgh t
0 -6.26 53.345 Dublin t
1 -3.53 50.722 Exeter t
1 -2.892 53.19 Chester t
1 -4.25 55.86 Glasgow t
1 -2.1 57.149 Aberdeen t
1 -8.47 51.898 Cork t
1 -7.32 54.996 Londonderry t
1 -4.14 50.371 Plymouth s 1643 1645
2 -2.754 52.708 Shrewsbury t
2 -2.22 52.193 Worcester t
2 -2.716 52.056 Hereford t
2 -2.938 54.895 Carlisle s 1644 1645
2 -1.313 51.06 Winchester t
2 -.54 53.23 Lincoln t
2 .121 52.205 Cambridge t
2 1.297 52.628 Norwich t
2 -1.575 54.775 Durham t
2 -3.43 56.395 Perth t
2 -3.947 56.124 Stirling c
2 -7.11 52.26 Waterford s 1649 1650
2 -9.05 53.27 Galway s 1651 1652
2 -7.94 53.424 Athlone t
2 -3.18 51.482 Cardiff t
2 -3.103 51.015 Taunton s 1644 1645
2 -1.304 53.695 Pontefract c
2 -.388 54.287 Scarborough c
2 -2.85 51.77 Raglan c
2 -4.918 51.675 Pembroke s 1648 1648
2 -1.825 52.685 Lichfield s 1643 1646
3 -1.34 52.062 Banbury c
3 -1.471 52.746 Ashby-de-la-Zouch c
3 -.78 52.89 Belvoir c
3 -1.995 51.352 Devizes c
3 -1.127 51.6 Wallingford c
3 -2.057 50.64 Corfe c
3 -2.517 50.946 Sherborne s 1645 1645
3 -3.003 51.128 Bridgwater s 1645 1645
3 -5.047 50.147 Pendennis c
3 -1.468 54.008 Knaresborough c
3 -2.017 53.963 Skipton c
3 -1.95 54.32 Bolton Castle c
3 -2.82 53.57 Lathom House s 1644 1645
3 -.17 52.63 Crowland s 1643 1645
3 -.66 53.4 Lea b 1643 1643
3 -.03 52.98 Boston t
3 -.78 51.28 Farnham Castle c
3 -.553 50.856 Arundel s 1643 1644
3 -1.75 51.23 Everleigh b 1645 1645
3 -4.11 52.86 Harlech c
3 -3.826 53.28 Conwy c
3 -4.277 53.139 Caernarfon c
3 -3.42 53.18 Denbigh c
3 -3.15 52.56 Montgomery b 1644 1644
3 -2.88 53.08 Holt c
3 -2.02 55.77 Berwick t
3 -2.7 53.76 Preston t
3 -2.6 53.39 Warrington t
3 -2.247 53.483 Manchester t
3 -1.752 53.795 Bradford t
3 -1.549 53.797 Leeds t
3 -1.498 53.683 Wakefield b 1643 1643
3 -4.57 55.94 Dumbarton c
3 -2.64 56.08 Bass Rock c
3 -2.395 57.445 Fyvie b 1644 1644
3 -5.073 56.231 Inveraray c
3 -3.845 56.767 Blair Castle c
3 -6.94 52.396 New Ross s 1649 1649
3 -7.62 52.09 Dungarvan t
3 -7.85 51.954 Youghal t
3 -8.52 51.707 Kinsale t
3 -6.79 53.555 Trim c
3 -6.4 54.003 Dundalk t
3 -7.64 54.345 Enniskillen c
3 -7.89 52.515 Cashel s 1647 1647
'''
def rings(flat,unit):
    return list(zip([x/unit for x in accumulate(flat[::2])],[y/unit for y in accumulate(flat[1::2])]))
def pack(ring,unit):
    points = [(round(x*unit),round(y*unit)) for x,y in ring]
    points = [p for i,p in enumerate(points) if not i or p!=points[i-1]]
    return [n for a,b in zip([(0,0),*points],points) for n in (b[0]-a[0],b[1]-a[1])]
def outlines(shape,unit,step,least):
    out = []
    for p in getattr(shape.simplify(step),'geoms',[shape.simplify(step)]):
        if p.geom_type=='Polygon' and p.area>=least:
            out += [pack(r.coords,unit) for r in [p.exterior,*p.interiors] if len(r.coords)>3 and Polygon(r).area>=least]
    return [r for r in out if len(r)>=8]
read = lambda name:json.loads((root/'public/britain'/name).read_text())
land = unary_union([shapely.make_valid(Polygon(rings(r,10000))) for r in read('detail.json')['land'] if len(r)>6])
realms = {r[0]:r[6] for r in next(p for p in read('map.json')['periods'] if p['years'][0]==1603)['realms']}
states,detail = [],[]
for en,de,lon,lat in STATES:
    cells = unary_union([shapely.make_valid(Polygon(rings(c,1000))) for c in realms['Man' if en=='Isle of Man' else en]])
    shape = land.intersection(cells)
    states.append([en,de,lon,lat,'-',0,outlines(shape,1000,.006,.0008)])
    detail.append(outlines(shape,10000,.0007,.00002))
places = []
for row in PLACES.strip().splitlines():
    rank,lon,lat,*rest = row.split()
    years = [int(n) for n in rest if n.isdigit()]
    name = ' '.join(rest[:len(rest)-len(years)-1])
    places.append([int(rank),float(lon),float(lat),name,name,rest[len(rest)-len(years)-1],*years])
out = root/'public/stuart'
out.mkdir(exist_ok=True)
for name,data in (('map',dict(states=states,places=places)),('detail',detail)):
    text = json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    (out/f'{name}.json').write_text(text)
    print(name,len(text)//1024,'KB')
