#!/usr/bin/env python3
"""Paintings, prints and maps of the museum of the Enlightenment (src/enlightenmentMuseum.js).

python3 scripts/enlightenment_museum.py FOLDER [NAME ...]     needs Pillow with AVIF

Reads data/enlightenment-museum.txt and works like scripts/napoleon_museum.py: the pictures go to public/aufklaerung and
public/aufklaerung/large, their sizes, authors and licences to src/enlightenmentMuseum/pictures.json.
"""
import os,sys
import napoleon_museum
from portraits import ROOT

if __name__=='__main__':
    napoleon_museum.main(sys.argv[1],sys.argv[2:],'data/enlightenment-museum.txt',os.path.join(ROOT,'public/aufklaerung'),'src/enlightenmentMuseum/pictures.json')
