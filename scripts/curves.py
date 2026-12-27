"""Rounds the corners of the voyages for expeditions.py. src/curve.js does the same for the other routes.

The line passes through every place and arrives and leaves in the direction halfway between both legs.
Legs without a turn stay great circles. Where a curve would take a ship over land, or a traveller on land
into the sea, it flattens until it no longer does.
"""
import json
from pathlib import Path
import numpy as np
import shapely

import coast

ROOT = Path(__file__).resolve().parents[1]
STEPS = np.array([0,.02,.05,.09,.15,.23,.32,.41,.5,.59,.68,.77,.85,.91,.95,.98,1])
TURN = np.radians(8)
LONG = np.radians(4)
BEND = .25
# Detour over land, in degrees, that is lost in the thickness of a line.
SLACK = .02

shapes = json.loads((ROOT/'public/land.json').read_text())['geometries']
land = shapely.unary_union([shapely.make_valid(shapely.geometry.shape(g)) for g in shapes])
parts = shapely.get_parts(land)
tree = shapely.STRtree(parts)

def vector(point):
    lon,lat = np.radians(point)
    return np.array([np.cos(lat)*np.cos(lon),np.cos(lat)*np.sin(lon),np.sin(lat)])

def unit(v):
    return v/np.linalg.norm(v)

def degrees(v):
    return np.degrees(np.column_stack([np.arctan2(v[:,1],v[:,0]),np.arcsin(np.clip(v[:,2],-1,1))]))

def angle(a,b):
    return np.arctan2(np.linalg.norm(np.cross(a,b)),a@b)

def arcs(points,steps=8):
    """The great circles between points, as close points."""
    t = np.linspace(0,1,steps+1)[:-1,None]
    line = np.concatenate([a+(b-a)*t for a,b in zip(points,points[1:])]+[points[-1:]])
    return degrees(line/np.linalg.norm(line,axis=1)[:,None])

def ashore(points):
    """Length on land of a line of close points, in degrees of longitude and latitude."""
    total = 0
    for piece in np.split(points,np.flatnonzero(np.abs(np.diff(points[:,0]))>180)+1):
        if len(piece)<2:continue
        line = shapely.LineString(piece)
        total += sum(line.intersection(parts[i]).length for i in tree.query(line,'intersects'))
    return total

def bend(a,start,h,end,k,b):
    """The points of a curve from a to b that leaves by h along start and arrives by k along end."""
    p,q = a+start*h,b-end*k
    t = STEPS[:,None]
    s = 1-t
    line = s**3*a+3*s*s*t*p+3*s*t*t*q+t**3*b
    line /= np.linalg.norm(line,axis=1)[:,None]
    ways = s*s*(p-a)+2*s*t*(q-p)+t*t*(b-q)
    kept,heading = [a],ways[0]
    for at,way in zip(line[1:-1],ways[1:-1]):
        if angle(heading,way)<TURN and angle(kept[-1],at)<LONG:continue
        kept.append(at)
        heading = way
    return np.array([*kept,b])

def rounded(points,modes):
    """The places between each point and the next. points are pairs of longitude and latitude."""
    v = [vector(p) for p in points]
    n = len(v)
    long = [angle(v[i],v[i+1]) for i in range(n-1)]
    # Both sides of the date line are the same place.
    real = [i for i in range(n-1) if long[i]>1e-7]
    ahead = lambda a,b: unit(b-a*(a@b))
    leaving = {i:ahead(v[i],v[i+1]) for i in real}
    coming = {i:-ahead(v[i+1],v[i]) for i in real}
    ways = {}
    for k,i in enumerate(real):
        if k:
            a,b = coming[real[k-1]],leaving[i]
            # A way straight back turns to the right.
            way = unit(a+b) if np.linalg.norm(a+b)>.02 else np.cross(a,v[i])
            ways[real[k-1],1] = ways[i,0] = way
        else:
            ways[i,0] = leaving[i]
    ways[real[-1],1] = coming[real[-1]]
    between = [[] for _ in range(n-1)]
    for i in real:
        a,b,length = v[i],v[i+1],long[i]
        start,end = ways[i,0],ways[i,1]
        turns = angle(leaving[i],start),angle(coming[i],end)
        if max(turns)<np.radians(1):continue
        reach = lambda turn:min(length/3,BEND*length/max(.01,np.sin(turn) if turn<np.pi/2 else 1))
        h,k = reach(turns[0]),reach(turns[1])
        if modes[i]!='air':
            wet = modes[i] in ('sea','port')
            straight = arcs(bend(a,leaving[i],length/3,coming[i],length/3,b))
            size = np.hypot(*np.diff(straight,axis=0).T)
            size = size[size<180].sum()
            wrong = lambda p:coast.dry(np.column_stack([np.unwrap(p[:,0],period=360),p[:,1]])) if wet else np.hypot(*np.diff(p,axis=0).T).sum()-ashore(p)
            limit = wrong(straight)+(0 if wet else min(SLACK,.05*size))
            bad = lambda h,k:wrong(arcs(bend(a,start,h,end,k,b)))>limit
            # Flatten first the end that causes it, then both. At the end only the corner itself is rounded.
            for _ in range(12):
                if not bad(h,k):break
                if not bad(h/2,k):h /= 2
                elif not bad(h,k/2):k /= 2
                else:h,k = h/2,k/2
        between[i] = bend(a,start,h,end,k,b)[1:-1]
    return [[[round(float(x),3) for x in p] for p in degrees(np.array(leg))] if len(leg) else [] for leg in between]
