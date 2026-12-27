#!/usr/bin/env python3
"""Statues, vessels and altarpieces without their background, for the halls of the Art section.

python3 scripts/art_cut.py FOLDER [ID ...]     needs Pillow, NumPy and OpenCV

Statues and vessels (kinds o and c of data/art/hang.txt) come from FOLDER/ID.png, the pictures of public/art/works with
a transparent ground, made with the npm package @imgly/background-removal-node (model medium). Altarpieces (kind n)
stand before a plain ground, which is filled from the edges. Look at every result: where a part is lost, give the work
the kind v, which hangs the photograph instead. Works that neither way can free have their outline in OUTLINE, and doors
that were taken at a slant their corners in CORNERS. Writes public/art/cut/ID.webp for the halls and public/art/cut/large/ID.webp for
the page of the work, then run scripts/art_hang.py.
"""
import re
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from art_hang import ROOT,read

# Pale parts keep more of a soft mask, and what is left of a rock, a wall or a lamp goes: x and y in hundredths of the picture.
SOFT={'phidias-athena-parthenos':.12}
AWAY={
 'medieval-freyr-of-rallinge':['44.27,78.47 44.88,77.64 45.14,78.61 45.83,79.31 47.22,80.07 44.70,80.00','51.82,77.43 52.95,77.01 55.03,77.64 56.42,78.33 57.99,78.54 59.03,78.33 60.07,77.64 60.85,77.99 62.85,79.33 59.03,79.86 55.21,80.14 53.12,80.07 51.39,80.58 51.04,80.28 51.82,79.17'],
 'exekias-dionysus-cup':['0,90 62,90 62,100 0,100','90,20 100,20 100,80 90,80'],
 'giovanni-pulpit-of-santandrea':['0,0 20,0 20,30 21.5,42 21.5,52 0,52','20.5,21 23.4,21 23.8,23.4 21.5,24.8 20.5,24.5','70.6,17 74,17 74,21 71.5,20 70.6,19.3','69.3,52.5 71.2,52 71.2,57 68.4,57 68.4,54','81,74 100,74 100,83 86,83 81.5,79','0,95 100,95 100,100 0,100'],
 'bernini-apollo-and-daphne':['0,92.3 12,92.3 46,95 55,95 90,92.3 100,92 100,100 0,100','20,59 23.8,59 24,61.5 26.5,63 26.5,69 20,69'],
 'lysippos-farnese-hercules':['41,84 52.4,84 52.4,88 50,91.9 41,91.9'],
 'houdon-voltaire-seated':['84,75 96.5,75.3 96.5,84.3 85,84.8 84.3,80'],
 'cellini-perseus-with-the-head-of-medusa':['52.8,41 100,5 100,13.5 53,45','51,15 51,22 53,24 56.5,22.8 59.5,19 64.5,12.5 65,9 60,10'],
}
# Pedestals, rocks and pillars that the program takes for the room, drawn by hand.
ALSO={
 'cellini-perseus-with-the-head-of-medusa':['34,90 67,89.5 70,100 31,100'],
 'lysippos-farnese-hercules':['76,57 82,57 87,70 75,70','64,70 88,70 91,73 92,76.5 62,76.5','52,76.5 57,76.2 62,74.6 75,75 88,75 92,76.5 93,80 94,84 95.5,86 96,89 96.3,91.5 95.7,100 20,100 20,96.5 24,94.5 30,95 31,91.5 40,92 50,92 52,89 53,86 53,82 51.5,79'],
 'ancient-laocoon-and-his-sons':['8.6,97.6 8.6,93.6 10.8,92.2 10.8,88 12.3,86.5 12.3,83 17,82.6 17.2,80.5 24,79 25,75 29,70.5 52,72 55.5,72 55.5,82 61.2,82.3 61.2,89 87,89.5 90.6,93.6 90.4,97.6'],
 'houdon-voltaire-seated':['66,78 80,73 83,75.5 84,80 84.8,85 70,86','4.3,70.5 10,70.4 11,71.5 16,70.4 19,78.5 26,85 80,86 85,84.9 95.6,84.6 96.2,86 95.2,89.7 88,91 80,92 70,93.7 60,95 50,96 33,97.9 30,95 20,86.7 10,78.7 4.3,74.2'],
 'phidias-athena-parthenos':['8.5,47 10.5,45.4 21.7,45.5 21.5,47.4 20.2,49.5 20.2,53.5 20.3,60 21.3,75 22.3,88 25,91.2 33,88.4 36,89.5 75,90 90,88.5 94,87.5 95,91 96.2,94.6 96.4,100 9.5,100 8.5,96 9.3,94.3 12,93 11.8,91 13.4,88 12.6,75 12,60 11.3,54 10.5,50'],
 'giovanni-pulpit-of-santandrea':['13.8,80.3 24,77.5 40,76.5 60,75 78.8,77 80.5,81 85,83.8 84,85.5 79.5,88.5 77,94.2 75.8,94.7 21,94.2 16.7,86.5'],
 'michelangelo-pieta':['10.5,77 11,74.5 20,72.5 26,71 40,78 70,79 77,76 84,77.5 85.5,81 87.5,84 90,85 90,87 12,86.8 10.5,83.5','16.3,57.8 21,58.5 23,60 22,71 20.3,69 18.6,62.5','75,57.5 82,58 82.4,62 80,66 82,70 76,72'],
 'ancient-the-four-tetrarchs':['65,76 71,76 71,70 75.5,70 76.2,73 80,75.3 86.5,75.8 88.2,78.5 88,80.8 84.5,83 81,86.2 80.5,87.8 75,89.5 69.5,91 60,92.3 60,88'],
 'bernini-apollo-and-daphne':['60,87.5 77,86.5 81.5,90 80,91 60,93','14,90.7 22,90.4 50,92 84,90.5 88.2,90.8 88.2,91.6 56,94.2 52,93.8 46,94.3 12.2,91.2'],
}
# Pale marble before the dark: all that is brighter than a number, within an outline.
BRIGHT={
 'lysippos-apoxyomenos-the-scraper':(38,'0,0 100,0 100,100 0,100'),
 'bernini-apollo-and-daphne':(92,'56,8 62,5 67,3 70,3 78,7 81,10 80,13 77,14 70,20 66,21 58,19.5 58,17 54.5,14'),
}
CROP={'simone-annunciation':.965}
# Hangings on a plain ground, which goes as it does around altarpieces.
PLAIN={'medieval-the-lady-and-the-unicorn'}

def soft(work,folder):
    p=np.array(Image.open(folder/(work+'.png')).convert('RGBA'))
    a=p[...,3].astype(np.float32)/255
    h,w=a.shape
    for shape in AWAY.get(work,[]):cv2.fillPoly(a,[points(shape,w,h).astype(np.int32)],0)
    low=SOFT.get(work,.42)
    a=np.clip((a-low)/.46,0,1)
    # The program leaves no colours where it sees the room.
    if work in BRIGHT or work in ALSO:p[...,:3]=photograph(work)
    if work in BRIGHT:
        low,shape=BRIGHT[work];area=np.zeros((h,w),np.float32);cv2.fillPoly(area,[points(shape,w,h).astype(np.int32)],1)
        a=np.maximum(a,area*np.clip((cv2.GaussianBlur(p[...,:3],(3,3),0).max(2).astype(np.float32)-low)/22,0,1))
    for shape in ALSO.get(work,[]):cv2.fillPoly(a,[points(shape,w,h).astype(np.int32)],1,cv2.LINE_AA)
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


# Outlines drawn by hand, in hundredths of width and height. The number is how far, in hundredths of the width, the edge
# may move to where the picture itself changes (GrabCut); below 1 the outline is taken as drawn.
OUTLINE={
 'ancient-boxer-at-rest':(3,'43,8 50,6 57,9 58,16 53,20 59,25 60,36 66,42 71,48 70,60 69,66 79,73 80,80 74,87 68,90 60,89 48,86 38,81 28,76 20,70 20,60 22,51 23,45 21,28 27,19 35,18 36,14'),
 'ancient-trajans-column':(.8,'45,11 47.5,10.5 49.5,14 49,18 51.5,24 55,26 55,29 51.5,31 51.6,81 55,84 56,91 60,94 56,96.5 36,94.5 38,91 38,83 42,81 42,31 38.5,28 38.5,25 43,22 44,18'),
 'medieval-bamberg-horseman':(2.5,'40.5,24 47.3,24.4 48,36 56,43 69,36 74,32 77,36 79,46 75,47 73,44 68,52 63,58 62,68 67,76 68,92 65,95 55,85 23,85 13,80 13,76 16,74 15,65 16,53 22,47 35,47 36,43 36,33'),
 'medieval-shrine-of-the-three-kings':(.6,'59,1 61.5,5 61,10 76,24 77.5,47 91.5,62 91,71 91,84.5 94,88.5 45,88.5 36,86.6 28,86.6 15,90.5 15,45 29,31.5 46,18 57,10'),
 'medieval-uta-of-naumburg':(1.5,'28,10 35,4 48,5 58,3 66,5 78,9 81,5 82,28 78,30 76,48 72,64 80,72 90,79 94,88 100,97 100,100 21,100 20,91 17,87 12,86 12,66 24,62 25,34 29,27'),
 'sluter-well-of-moses':(1,'20,5.5 76,4.5 92,27 86,31 82,40 86,55 90,70 92,77 89,88 88,91 12,91 11,83 13,75 13,55 10,48 16,42 11,34 14,27 9,30 12,20'),
 'memling-shrine-of-saint-ursula':(1,'18.5,6.5 21,7 23,14.5 80,11 83,13 85.5,9 84,6 88.5,1 93.5,6 90,10 91,18 94,19 96.5,30 97.5,48 97.5,84 99.8,86 98.5,88 78,92 0,83.5 0,81 3,81 3.5,50 6,40 9,18 11,18 12.5,27 15,20 18,18 16,12'),
 'stoss-high-altar-of-st-marys-in-krakow':(.5,'31,12 36,10.5 38,14 48,12.5 56,14 62,10.5 68,11 69,17 70,20 71,33 72,34.7 89.5,31.3 90,72.5 71.5,73 65,75 64,80.5 35,80.5 35,75.5 28,74 28,72.5 9.5,72.5 9.7,32.4 28,34.7 30,33 30,20'),
 'grunewald-isenheim-altarpiece':(.4,'36.2,4.3 63.7,4.3 63.7,12.4 79,12.6 81.3,13.3 98.2,13.4 98.2,69.8 81.5,69.8 81.5,75.5 76,78 72.7,85 72.7,90.8 27,90.8 27,85 24,78 18.7,75.5 18.7,69.8 1.9,69.8 1.9,13.4 18,13.3 19.5,12.6 36.5,12.6'),
 'canova-psyche-revived-by-cupids-kiss':(2.5,'26,6 31,14 35,25 38,31 44,28 50,31 52,20 56,8 61,0 60,12 57,27 52.5,34 54,43 56,52 54,60 66,63 74,65 80,73 80,77 95,81 90,83 90,91 84,95 60,96 50,94 30,89 23,85.5 23,80 25,76 30,68 35,57 26,49 27,42 34,36 30,22'),
 'ancient-ara-pacis':(.6,'13,27 33,20 83,1.5 92,17 98.8,34 97.3,38 97.5,79 83,94 54,90 30,98 1,90 3,87 12,82 12,73 14,68'),
 'donatello-gattamelata-on-horseback':(2,'45,8 53,14 59,9 64,10 66,18 75,17 80,20 85,19 90,25 88,27 82,23 81,29 83,33 86.5,33 87,36 89.8,39 89.6,47.6 38,47.6 38,39 42,36 42,33 42,28 47,24 45,18 40,17 42,11 46,11'),
 'giambologna-fountain-of-neptune':(2.5,'21,5 26.5,3 34,6 32,11 30,13 32,35 35,26 45,20 45,12 50,8 56,10 55,20 63,22 67,27 72,25 73,31 66,33 62,30 63,40 63,52 60,58 60,68 56,79 63,82 66,88 75,93 80,82 83,73 90,79 94,92 98,100 13,100 16,86 17,80 21,79 24,86 26,75 33,68 32,56 29,50 28,13 23,11'),
 'bernini-ecstasy-of-saint-teresa':(1.2,'35,37 36,34 38,32.5 43,31.7 46.5,32.8 47.8,34 47.5,36.5 48.5,40 49,43 49,45 52,47 55,48.5 58,49.5 59.2,51.3 63,51 64,49.5 64,47 66,44.5 70,43 74,44 77,50 78,60 84,67 80,74 74,79 66,75 62,84 57,85 48,79 40,82 32,76 28,65 35,60 34.7,47 34,44.5 29.5,46 27,44.5 15.5,42.5 18,40.7 20.5,35.5 28,34.5 31.5,39.5 34.5,39.5'),
 # Two arched paintings, without the wall or frame around them.
 'hunt-the-light-of-the-world':(0,'0,100 0,20.7 0.4278,18.09 1.704,15.52 3.806,13.05 6.699,10.7 10.33,8.525 14.64,6.558 19.56,4.833 25,3.379 30.87,2.222 37.06,1.381 43.47,0.8711 50,0.7 56.53,0.8711 62.94,1.381 69.13,2.222 75,3.379 80.44,4.833 85.36,6.558 89.67,8.525 93.3,10.7 96.19,13.05 98.3,15.52 99.57,18.09 100,20.7 100,100'),
 'titian-assumption-of-the-virgin':(0,'7.4,93.4 7.4,31 7.765,27.97 8.855,25 10.65,22.12 13.12,19.4 16.22,16.88 19.91,14.6 24.11,12.59 28.75,10.91 33.76,9.566 39.05,8.591 44.53,7.998 50.1,7.8 55.67,7.998 61.15,8.591 66.44,9.566 71.45,10.91 76.09,12.59 80.29,14.6 83.98,16.88 87.08,19.4 89.55,22.12 91.35,25 92.43,27.97 92.8,31 92.8,93.4'),
 'medieval-gero-cross':(0,'0,0 100,0 100,100 68,100 68,93.3 25,93.3 25,100 0,100'),
}
# What shows through the work: holes in the outline.
HOLES={
 'medieval-bamberg-horseman':['31,60.7 36,59.9 45,60.2 52.5,59.8 53.4,62 52.5,70 52.8,75.2 36,75.9 34.5,74 31.5,70.5 28.5,67 28,64.5','20,68 23,66 23.5,68.5 28,71 31,75 31,76.1 21,76.1 19,73 18.5,70','57,61 58.8,60.5 58.3,66 59.2,73 58.7,74.6 57,74 56.1,71 56.4,66'],
 'ancient-boxer-at-rest':['47,51.3 58.3,50.8 61.1,52.5 60.7,57.5 61.4,61.5 60.8,63.9 53,62 50.6,60.6 50,57.5 48,53.3','52.1,31 55.1,36 56,38.8 56.3,41.6 53,41.9 45.6,42 45.6,38.5 49,35.2 51.2,32'],
 'canova-psyche-revived-by-cupids-kiss':['31.4,41 34,40.7 36.8,39.3 37.9,39.7 38.7,43.5 37.5,46 36.4,47.6 35.6,51 33.5,50 30.6,48 30.4,45','41.8,46 44.2,44.6 45.7,43.4 47.6,43.3 48.3,46 46.7,50.2 45.7,52.2 43.6,49.7 43,47.5','39.8,63.5 40.4,66 41.2,69.3 36.4,71.6 31.5,75 28,77.5 26,78.3 28.2,76.4 29.5,74 32.5,71.4 36.4,66.4','90.2,82.5 100,81.5 100,90 90,88','17,78 23,80.8 23.6,84.5 17,90'],
 'grunewald-isenheim-altarpiece':['24,70 79,70 79,71.5 24,71.5'],
 'bernini-ecstasy-of-saint-teresa':['50.5,48.5 53.5,49.5 55.6,51.5 57,53.5 56.5,55 54.5,57.3 52.5,57.5 52.6,55 51.5,52'],
 'ancient-ara-pacis':['39.5,34 51,30 51.4,40.5 45.5,36.5'],
}
# What GrabCut would take for the wall.
SURE={'canova-psyche-revived-by-cupids-kiss':'60.3,.5 61.2,1 61,3 59.5,9 58.6,13.5 57.5,20 56,25 54.5,30 52,34.5 50.5,33 50.8,28 52,22 53.5,19.5 54.2,16 55.8,14 57,10 58,5 59.5,1.5'}
# Colours that belong to what is behind: red, green, blue and height (0 to 1) of every pixel.
BEHIND={
 'ancient-trajans-column':lambda r,g,b,y:b>r+60,
 'medieval-gero-cross':lambda r,g,b,y:b>r+40,
 'giambologna-fountain-of-neptune':lambda r,g,b,y:(b>r+26)&(y<.8),
 'donatello-gattamelata-on-horseback':lambda r,g,b,y:(r+g+b>420)&(y<.327),
 'memling-shrine-of-saint-ursula':lambda r,g,b,y:(b>r+14)&(y<.215),
}
# Paintings that do not fill their picture: arches, stepped altarpieces and panels with gaps. The ground is filled from the
# edges in one colour, how far it may differ from its start is the number. The frame shows behind it.
GROUND={
 'eyck-ghent-altarpiece':26,'pontormo-deposition-from-the-cross':26,'greco-the-burial-of-the-count-of-orgaz':14,'millais-ophelia':30,
 'weyden-the-descent-from-the-cross':10,
}
WHITE={'eyck-ghent-altarpiece','pontormo-deposition-from-the-cross','millais-ophelia'}
# Diptychs and triptychs: each panel gets a frame of its own. The colour of the frames, whether hinges join them, and the panels as
# left, top, right and bottom in pixels of the photograph.
PANELS={
 'rubens-the-elevation-of-the-cross':('ebony',True,(3,5,284,939),(300,5,957,939),(975,5,1276,939)),
 'goes-portinari-altarpiece':('gilt',True,(1,1,298,543),(309,1,968,543),(979,1,1279,543)),
 'bosch-the-garden-of-earthly-delights':('dark',True,(8,9,298,713),(311,9,967,713),(984,9,1273,713)),
 'durer-the-four-apostles':('dark',False,(9,4,423,1277),(465,4,906,1277)),
 'piero-federico-da-montefeltro-and-battista-sforza':('gilt',False,(1,1,242,185),(257,1,498,185)),
 'medieval-wilton-diptych':('gilt',True,(1,9,639,986),(641,9,1279,986)),
}
# Upper, side and lower moulding, and the line along the picture.
WOOD={'ebony':('#4b443f','#2b2523','#161311','#b08d4f'),'gilt':('#e3c27a','#b98d43','#8a6327','#f0d99b'),'dark':('#6d5138','#4c3624','#33241a','#d8b567')}
# Corners of doors, clockwise from the upper left: they hang straight.
CORNERS={
 # These two photographs show the frame. The first keeps it, the second is cut to the painting.
 'memling-the-last-judgment':'.1,.1 99.9,.1 99.9,99.7 .1,99.7',
 'botticelli-primavera':'1.9,2.6 98.2,2.6 98.2,97.2 1.9,97.2',
 'medieval-bronze-doors-of-hildesheim':'17,12.4 80.6,10.6 81.4,95 17,95',
 'ghiberti-gates-of-paradise':'11,5 90.5,5 91.5,94 9.5,94',
 'rude-the-departure-of-the-volunteers':'9.5,14.2 87,14.2 87,84.5 9.5,84.5',
 'ancient-mummy-portraits-of-fayum':'2,.5 98,.5 98,98.5 2,98.5',
}
def points(text,w,h):return np.array([[float(v)*n/100 for v,n in zip(xy.split(','),(w,h))] for xy in text.split()],np.float32)
def photograph(work):return np.array(Image.open(ROOT/f'public/art/works/{work}.webp').convert('RGB'))
def behind(work,p,a):
    if work in BEHIND:
        r,g,b=(p[...,k].astype(np.int32) for k in range(3))
        seen=BEHIND[work](r,g,b,np.linspace(0,1,len(p))[:,None]).astype(np.uint8)*255
        a=np.minimum(a,255-cv2.GaussianBlur(cv2.dilate(seen,np.ones((3,3))),(3,3),0))
    return a
def main_parts(a,share=.03):
    n,labels,stats,_=cv2.connectedComponentsWithStats((a>90).astype(np.uint8))
    kept=np.isin(labels,[k for k in range(1,n) if stats[k,4]>stats[1:,4].max()*share]).astype(np.uint8)
    return a*cv2.dilate(kept,np.ones((3,3)))
def outlined(work):
    p=photograph(work);h,w=p.shape[:2]
    band,outline=OUTLINE[work]
    a=np.zeros((h,w),np.uint8)
    cv2.fillPoly(a,[points(outline,w,h).astype(np.int32)],255,cv2.LINE_AA)
    if band>=1:
        reach=round(band*w/100)
        disc=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*reach+1,)*2)
        mark=np.full((h,w),cv2.GC_BGD,np.uint8)
        mark[cv2.dilate(a,disc)>0]=cv2.GC_PR_BGD
        mark[a>0]=cv2.GC_PR_FGD
        mark[cv2.erode(a,disc)>0]=cv2.GC_FGD
        if work in SURE:cv2.fillPoly(mark,[points(SURE[work],w,h).astype(np.int32)],cv2.GC_FGD)
        for hole in HOLES.get(work,[]):cv2.fillPoly(mark,[points(hole,w,h).astype(np.int32)],cv2.GC_BGD)
        cv2.setRNGSeed(1)
        cv2.grabCut(p[...,::-1].copy(),mark,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK)
        a=np.where(mark%2==1,255,0).astype(np.uint8)
        a=main_parts(cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((3,3))))
        a=np.clip((cv2.GaussianBlur(a,(5,5),0).astype(np.float32)-90)*1.6,0,255).astype(np.uint8)
    for hole in HOLES.get(work,[]):cv2.fillPoly(a,[points(hole,w,h).astype(np.int32)],0,cv2.LINE_AA)
    return np.dstack([p,main_parts(behind(work,p,a),.004)])
def grounded(work):
    p=photograph(work);h,w=p.shape[:2]
    mask,near=np.zeros((h+2,w+2),np.uint8),(GROUND[work],)*3
    edge=p[0].astype(np.int32),p[-1].astype(np.int32)
    ground=p[0,0].astype(np.int32) if work not in WHITE else np.array([255]*3)
    for y,row in zip((0,h-1),edge):
        for x in range(0,w,2):
            if not mask[y+1,x+1] and np.abs(row[x]-ground).max()<=GROUND[work]:cv2.floodFill(p.copy(),mask,(x,y),0,near,near,4|255<<8|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE)
    a=cv2.GaussianBlur(255-cv2.dilate(mask[1:-1,1:-1],np.ones((3,3))),(3,3),0)
    return np.dstack([p,a])
def framed(work):
    wood,hinged,*boxes=PANELS[work]
    p=photograph(work);h=max(b[3]-b[1] for b in boxes);w=sum(b[2]-b[0] for b in boxes)
    # Drawn larger where the photograph is small, so that the mouldings stay sharp.
    k=max(1,round(1200/w));H=h*k;f=round(k*min(h,w)*.034);gap=round(f*(.16 if hinged else 1.1))
    top,side,low,line=(np.array([int(c[i:i+2],16) for i in (1,3,5)],np.float32) for c in WOOD[wood])
    out=np.zeros((H+2*f,w*k+2*f*len(boxes)+gap*(len(boxes)-1),4),np.uint8);x=0
    # The moulding from outside in: a round edge, a hollow and a bead.
    profile=np.interp(np.linspace(0,1,f),[0,.07,.2,.34,.42,.6,.78,.84,.9,1],[.45,1.02,1.22,1,.74,.86,1.08,1.16,.7,.6])
    for left,upper,right,lower in boxes:
        W=(right-left)*k;panel=cv2.resize(p[upper:lower,left:right],(W,H),interpolation=cv2.INTER_CUBIC)
        yy,xx=np.mgrid[:H+2*f,:W+2*f];ends=np.minimum(yy,H+2*f-1-yy);sides=np.minimum(xx,W+2*f-1-xx);deep=np.minimum(np.minimum(sides,ends),f-1)
        tone=np.where((sides<ends)[...,None],side,np.where((yy<H/2)[...,None],top,low))*profile[deep][...,None]
        tone[deep>=f-max(2,f//9)]=line
        # The picture lies a little deeper than its frame.
        tone[f:-f,f:-f]=panel*(.62+.38*np.clip(np.minimum(yy-f,xx-f)/(f*.5),0,1)[f:-f,f:-f])[...,None]
        out[:,x:x+W+2*f]=np.dstack([np.clip(tone,0,255),np.full(tone.shape[:2],255)]);x+=W+2*f+gap
        if hinged and right!=boxes[-1][2]:
            for y in (round(len(out)*.16),round(len(out)*.84)):
                a,q=x-gap//2,max(2,f//5);out[y-f:y+f,a-q:a+q]=[*(line*.42),255];out[y-f:y+f,a-q//3:a+q//3]=[*(line*.8),255]
    return out
def straight(work):
    p=photograph(work);h,w=p.shape[:2]
    c=points(CORNERS[work],w,h)
    W=round((np.linalg.norm(c[1]-c[0])+np.linalg.norm(c[2]-c[3]))/2)
    H=round((np.linalg.norm(c[3]-c[0])+np.linalg.norm(c[2]-c[1]))/2)
    p=cv2.warpPerspective(p,cv2.getPerspectiveTransform(c,np.float32([[0,0],[W,0],[W,H],[0,H]])),(W,H),flags=cv2.INTER_CUBIC)
    return np.dstack([p,np.full((H,W),255,np.uint8)])
def freed(work,kind,folder):
    if work in CORNERS:return straight(work)
    if work in OUTLINE:return outlined(work)
    if work in GROUND:return grounded(work)
    if work in PANELS:return framed(work)
    if work in PLAIN or kind=='n' and not (folder/(work+'.png')).exists():return filled(work)
    p=soft(work,folder)
    p[...,3]=main_parts(behind(work,p[...,:3],p[...,3]),.004) if work in BEHIND else p[...,3]
    return p

if __name__=='__main__':
    if len(sys.argv)<2:sys.exit(__doc__)
    out=ROOT/'public/art/cut'
    (out/'large').mkdir(parents=True,exist_ok=True)
    chosen=[x for hall in read() for x in hall['w'] if x['k'] in 'ocn' or x['id'] in {*CORNERS,*PLAIN,*GROUND,*OUTLINE,*PANELS}]
    # Those shown as models have their picture from scripts/art-model-pictures.mjs.
    models=set(re.findall(r"^  '([a-z0-9-]+)':",(ROOT/'src/artModels.js').read_text(),re.M))
    for x in chosen:
        if x['id'] in models:continue
        if len(sys.argv)>2 and x['id'] not in sys.argv[2:]:continue
        picture=Image.fromarray(freed(x['id'],x['k'],Path(sys.argv[1])))
        picture=picture.crop(picture.getchannel('A').point(lambda v:255*(v>40)).getbbox())
        for path,size,quality in (out/'large',(1200,1100),74),(out,(640,520),76):
            picture.thumbnail(size,1)
            picture.save(path/(x['id']+'.webp'),quality=quality,alpha_quality=80,method=6)
    names={x['id'] for x in chosen}|models
    for old in [*out.glob('*.webp'),*out.glob('large/*.webp')]:
        if old.stem not in names:old.unlink()
    print(len(names),'works,',sum(f.stat().st_size for f in out.rglob('*.webp'))//1000,'KB')
