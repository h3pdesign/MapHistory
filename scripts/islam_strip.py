#!/usr/bin/env python3
"""The bowl that is read word by word in the museum of the Islamic world (src/countries/islam/bowl.js).

python3 scripts/islam_strip.py FOLDER     FOLDER holds bowl.jpg from scripts/islam_cut.py

Writes public/countries/islam/bowl-above.webp, the bowl filling a square, and reading.webp, its rim unrolled so that the first word stands at the right.
"""
import os,sys
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage

OUT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'public/countries/islam')
picture=Image.open(sys.argv[1]+'/bowl.jpg').convert('RGB')
# Centre and radius of the rim in parts of the width; the strip begins at this angle and runs against the clock.
size=picture.size[0];x0,y0,rim=.513*size,.495*size,.357*size
WIDE,HIGH,START=3600,440,-103.8
angle=np.radians(START-np.arange(WIDE)/WIDE*360);r=np.linspace(.52,1,HIGH)[:,None]*rim
pixels=np.asarray(picture).astype(float);rows,columns=y0+r*np.sin(angle),x0+r*np.cos(angle)
strip=np.stack([ndimage.map_coordinates(pixels[...,c],[rows,columns],order=1,mode='nearest') for c in range(3)],-1)
Image.fromarray(strip.astype('uint8')).resize((2400,293),Image.LANCZOS).save(OUT+'/reading.webp',quality=72,method=6)
above=picture.crop([round(v) for v in (x0-rim,y0-rim,x0+rim,y0+rim)]).resize((1000,1000),Image.LANCZOS)
mask=Image.new('L',(2000,2000));ImageDraw.Draw(mask).ellipse((6,6,1994,1994),fill=255)
above.putalpha(mask.resize((1000,1000),Image.LANCZOS));above.save(OUT+'/bowl-above.webp',quality=76,method=6)
