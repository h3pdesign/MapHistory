#!/usr/bin/env python3
"""Photographs, paintings and posters of the museum of the World Wars (src/worldWars.js).

python3 scripts/worldwars_museum.py FOLDER [NAME ...]     needs Pillow with AVIF

Works like napoleon_museum.py, with data/worldwars-museum.txt, public/worldwars/museum and src/worldWars/pictures.json.
The large files are a little smaller, since most of the photographs are grainy and there are many of them.
"""
import os,sys
from napoleon_museum import main
from portraits import ROOT

if __name__=='__main__':main(sys.argv[1],sys.argv[2:],'data/worldwars-museum.txt',os.path.join(ROOT,'public/worldwars/museum'),'src/worldWars/pictures.json',(1400,1100,44),(760,540,70))
