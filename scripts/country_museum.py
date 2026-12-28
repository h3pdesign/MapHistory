#!/usr/bin/env python3
"""Pictures of the museum of a country's history (src/countryMuseum.js).

python3 scripts/country_museum.py COUNTRY FOLDER [NAME ...]     needs Pillow with AVIF

Reads data/country-museum-COUNTRY.txt and works as scripts/napoleon_museum.py does: only free pictures from Wikimedia Commons, kept in FOLDER.
Only paintings, prints and documents keep their background ([work]). Everything else is freed from it: [cut] and [bust], see there.
Writes public/countries/COUNTRY and src/countries/COUNTRY/pictures.json.
"""
import os,sys
from portraits import ROOT
from napoleon_museum import main

if __name__=='__main__':
    country,folder,*names=sys.argv[1:]
    main(folder,names,f'data/country-museum-{country}.txt',os.path.join(ROOT,'public/countries',country),f'src/countries/{country}/pictures.json',(1400,1100,50),(760,540,74))
