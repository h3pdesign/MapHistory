#!/usr/bin/env python3
"""Statues, vessels and altarpieces without their background, for the halls of the Art section.

python3 scripts/art_cut.py FOLDER [ID ...]     needs Pillow, NumPy and OpenCV

Statues and vessels (kinds o and c of data/art/hang.txt) come from FOLDER/ID.png, the pictures of public/art/works with
a transparent ground, made with the npm package @imgly/background-removal-node (model medium). Altarpieces (kind n)
stand before a plain ground, which is filled from the edges. Look at every result: where a part is lost, give the work
the kind v, which hangs the photograph instead. Writes public/art/cut/ID.webp, then run scripts/art_hang.py.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from art_hang import ROOT,read

# Pale parts keep more of a soft mask, and what is left of a rock or pedestal goes: x and y as shares of the picture.
SOFT={'phidias-athena-parthenos':.12}
AWAY={'exekias-dionysus-cup':[[(0,.9),(.62,.9),(.62,1),(0,1)],[(.9,.2),(1,.2),(1,.8),(.9,.8)]]}
CROP={'simone-annunciation':.965}

def soft(work,folder):
    p=np.array(Image.open(folder/(work+'.png')).convert('RGBA'))
    a=p[...,3].astype(np.float32)/255
    h,w=a.shape
    for shape in AWAY.get(work,[]):cv2.fillPoly(a,[np.array([(x*w,y*h) for x,y in shape],np.int32)],0)
    low=SOFT.get(work,.42)
    a=np.clip((a-low)/.46,0,1)
    # Specks and pieces of the room are smaller than the work.
    n,labels,stats,_=cv2.connectedComponentsWithStats((a>.5).astype(np.uint8))
    kept=np.isin(labels,[k for k in range(1,n) if stats[k,4]>stats[1:,4].max()*.03])
    p[...,3]=(a*cv2.dilate(kept.astype(np.uint8),np.ones((5,5)))*255).round()
    return p
def filled(work):
    p=np.array(Image.open(ROOT/f'public/art/works/{work}.webp').convert('RGB'))
    p=p[:round(len(p)*CROP.get(work,1))]
    h,w=p.shape[:2]
    mask=np.zeros((h+2,w+2),np.uint8)
    for x,y in (1,1),(w-2,1),(w//3,1),(2*w//3,1),(1,h//5),(w-2,h//5):
        if not mask[y+1,x+1]:cv2.floodFill(p.copy(),mask,(x,y),0,(6,)*3,(6,)*3,4|255<<8|cv2.FLOODFILL_MASK_ONLY)
    a=cv2.GaussianBlur(cv2.erode(255-mask[1:-1,1:-1],np.ones((3,3))),(3,3),0)
    return np.dstack([p,a])

if __name__=='__main__':
    if len(sys.argv)<2:sys.exit(__doc__)
    out=ROOT/'public/art/cut'
    out.mkdir(exist_ok=True)
    chosen=[x for hall in read() for x in hall['w'] if x['k'] in 'ocn']
    for x in chosen:
        if len(sys.argv)>2 and x['id'] not in sys.argv[2:]:continue
        picture=Image.fromarray(filled(x['id']) if x['k']=='n' else soft(x['id'],Path(sys.argv[1])))
        picture=picture.crop(picture.getchannel('A').point(lambda v:255*(v>40)).getbbox())
        picture.thumbnail((640,520),1)
        picture.save(out/(x['id']+'.webp'),quality=76,alpha_quality=80,method=6)
    names={x['id'] for x in chosen}
    for old in out.iterdir():
        if old.stem not in names:old.unlink()
    print(len(names),'works,',sum(f.stat().st_size for f in out.iterdir())//1000,'KB')
