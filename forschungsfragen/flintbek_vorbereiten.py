#!/usr/bin/env python3
"""Erzeugt daten/flintbek-funde.csv für F11 aus Mischka 2020 (Zenodo 6907423, CC BY 4.0).

Aufruf: python3 flintbek_vorbereiten.py <Ordner mit den drei .txt-Dateien zu Bernstein, Keramik und Steinartefakten>
Gezählt wird je Grabanlage. Die Auswahl der 19 Anlagen und ihre Bauform folgen Mischka 2014, Abb. 6 bis 8 und 14 (Zenodo 1185286).
"""
import sys
from pathlib import Path

import pandas as pd

BAUFORM = {**dict.fromkeys(('3', '4', '37', '137', '167'), 'Langbett mit Dolmen'), **dict.fromkeys(('6', '18', '38', '53', '56', '58'), 'Dolmen'),
           **dict.fromkeys(('40', '52', '57'), 'Ganggrab'), **dict.fromkeys(('5', '7', '11', '17/171', '35'), 'nicht zugeordnet')}


def lies(name, **felder):
    """Feste Spalten: feld=(Start, Breite), gezählt ab 1 wie in den Metadaten."""
    t = pd.read_fwf(Path(sys.argv[1]) / name, colspecs=[(a - 1, a - 1 + b) for a, b in felder.values()], names=list(felder), header=None, encoding='latin1', dtype=str)
    t['la'] = t.la.str.upper().str.removeprefix('LA').str.lstrip('0').replace({'17': '17/171'})
    return t


zahl = lambda s: pd.to_numeric(s.str.replace(',', '.'), errors='coerce')
# Die Bernsteindatei hat keine führende ID, ihre Spalten beginnen 11 Zeichen früher als in den Metadaten.
b = lies('flintbek_bernstein_mischka_2011.txt', la=(9, 5), gewicht=(63, 5))
k = lies('flintbek_keramik_fb_1_mischka_2011.txt', la=(9, 5), einheit=(59, 3), gewicht=(84, 6))
s = lies('flintbek_steinartefakte_mischka_2011.txt', la=(1, 4))
t = pd.DataFrame({'bauform': BAUFORM}).rename_axis('la')
t['bernstein'], t['bernstein_g'] = b.la.value_counts(), zahl(b.gewicht).groupby(b.la).sum()
t['keramik'], t['keramik_g'] = k.la.value_counts(), zahl(k.gewicht).groupby(k.la).sum()
t['stein'] = s.la.value_counts()
t = t.fillna(0).astype({c: int for c in ('bernstein', 'keramik', 'stein')}).round(1)
t.to_csv(Path(__file__).parent / 'daten/flintbek-funde.csv')
