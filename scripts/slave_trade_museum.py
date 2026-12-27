#!/usr/bin/env python3
"""Pictures and portraits of the museum of the slave trade (src/slaveTradeMuseum.js).

python3 scripts/slave_trade_museum.py FOLDER [NAME ...]     needs Pillow with AVIF

Reads data/slave-trade-museum.txt and works like scripts/napoleon_museum.py: the pictures go to public/slavetrade and
public/slavetrade/large, their sizes, authors and licences to src/slaveTradeMuseum/pictures.json.
"""
import os,sys
import napoleon_museum
from portraits import ROOT

if __name__=='__main__':
    napoleon_museum.main(sys.argv[1],sys.argv[2:],'data/slave-trade-museum.txt',os.path.join(ROOT,'public/slavetrade'),'src/slaveTradeMuseum/pictures.json')
