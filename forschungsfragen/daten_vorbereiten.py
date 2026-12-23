#!/usr/bin/env python3
"""Schritt 1: offene Quelldaten auf die Eingabetabellen in daten/ reduzieren.

--katalog   Ordner mit den Regionen SJA, WES, ORK, FAL, WDE im ArchaeoScape-Format (sites, contexts, c14)
--kmr       entpackter Ordner "data" aus zenodo.org/records/14178353 (KMR-Rohdaten und Auszug)
--kurve     intcal20.14c

Quellen mit access_class ungleich "open" werden nicht übernommen. Benötigt pandas, geopandas, scipy.
"""
import argparse
import sqlite3
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd
from pyproj import Transformer
from scipy.spatial import cKDTree

from kammern import WORT, kammer

HIER = Path(__file__).parent / 'daten'
REGIONEN = ['SJA', 'WES', 'ORK', 'FAL', 'WDE']  # ALT: nur 15 offene 14C-Daten, daher nicht ausgewertet


def sweref(s):
    """Koordinaten der Fundplätze in EPSG:3006; der Katalog mischt EPSG:3006 und EPSG:4326."""
    e, n = np.empty(len(s)), np.empty(len(s))
    for code in s.epsg.unique():
        i = s.epsg.eq(code).values
        e[i], n[i] = Transformer.from_crs(int(code), 3006, always_xy=True).transform(s.x.values[i], s.y.values[i])
    return np.round(e).astype(int), np.round(n).astype(int)


def daten(katalog):
    out = []
    for r in REGIONEN:
        s, c, d, q = (pd.read_csv(katalog / r / f'{t}.csv') for t in ('sites', 'contexts', 'c14', 'sources'))
        offen = set(q[q.access_class.eq('open')].source_id)
        d = d[d.source_id.isin(offen)]
        m = d.merge(c[['context_id', 'site_id', 'context_type']], on='context_id', validate='m:1')
        m = m.merge(s[['site_id', 'label', 'site_type']], on='site_id', validate='m:1')
        out.append(m.assign(region=r)[['region', 'site_id', 'label', 'site_type', 'context_type', 'lab_code', 'age_bp', 'sigma_bp', 'material', 'source_id']])
    return pd.concat(out).sort_values(['region', 'site_id', 'lab_code'])


def graeber(katalog, kmr):
    s = pd.read_csv(katalog / 'FAL/sites.csv')
    s = s[s.source_id.eq('KMR_BILOTTI')]
    s['nr'] = s.source_record_id.str.split(':', n=1).str[1]
    g = s[s.site_type.isin(WORT)].drop_duplicates('nr')
    db = sqlite3.connect(kmr / 'raw_data/lamningar_sweden.gpkg')
    texte = {}
    for t in ('point', 'polygon', 'linestring'):
        for i in range(0, len(g), 400):
            q = g.nr.tolist()[i:i + 400]
            texte.update(db.execute(f'select lamningsnr, beskrivn from "lämningar_sverige_{t}" where lamningsnr in ({",".join("?" * len(q))})', q))
    g['text'] = g.nr.map(texte).fillna('')
    g[['laenge_m', 'breite_m', 'mindestmass']] = [kammer(*z) for z in zip(g.nr, g.text, g.site_type)]
    # Manche Einträge teilen sich eine Beschreibung; das Maß zählt dann nur einmal, beim Ganggrab zuerst.
    g = g.sort_values(['site_type', 'nr'])
    doppelt = g.text.duplicated() & g.laenge_m.notna()
    g.loc[doppelt, ['laenge_m', 'breite_m', 'mindestmass']] = [None, None, False]
    g['e'], g['n'] = sweref(g)
    return g[['site_id', 'nr', 'site_type', 'e', 'n', 'laenge_m', 'breite_m', 'mindestmass']]


def funde(katalog):
    s = pd.read_csv(katalog / 'FAL/sites.csv').set_index('site_id')
    c = pd.read_csv(katalog / 'FAL/contexts.csv').set_index('context_id')
    a = pd.read_csv(katalog / 'FAL/artifacts.csv')
    a['site_id'] = a.context_id.map(c.site_id)
    a['e'], a['n'] = sweref(s.loc[a.site_id])
    return a[['artifact_id', 'site_id', 'artifact_type', 'e', 'n']]


def vergleich(kmr, g):
    """Übrige vorgeschichtliche Denkmäler des Registers: nur Typ und Abstand zum nächsten Ganggrab."""
    box = gpd.GeoSeries.from_wkt(['POLYGON((12.9 57.8,14.4 57.8,14.4 58.65,12.9 58.65,12.9 57.8))'], crs=4326)
    m = gpd.read_file(kmr / 'derived_data/monuments_lamningar_sweden.gpkg', bbox=box)
    m = m[~m.lamningsnr.isin(g.nr) & ~m.type.isin(['Passage Grave', 'Dolmen', 'Stone Cist'])].drop_duplicates('lamningsnr')
    t = cKDTree(g[g.site_type.eq('passage_grave')][['e', 'n']])
    lage = Transformer.from_crs(m.crs, 3006, always_xy=True).transform(m.geometry.x.values, m.geometry.y.values)
    m['abstand_m'] = np.round(t.query(np.c_[lage])[0]).astype(int)
    return m[['lamningsnr', 'type', 'abstand_m']].rename(columns={'lamningsnr': 'nr', 'type': 'typ'})


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for n in ('katalog', 'kmr', 'kurve'):
        p.add_argument('--' + n, type=Path, required=True)
    a = p.parse_args()
    g = graeber(a.katalog, a.kmr)
    for name, t in {'c14': daten(a.katalog), 'graeber-falbygden': g, 'einzelfunde-falbygden': funde(a.katalog), 'vergleichsdenkmaeler-falbygden': vergleich(a.kmr, g)}.items():
        t.to_csv(HIER / f'{name}.csv', index=False, lineterminator='\n')
        print(name, len(t))
    zeilen = a.kurve.read_text(encoding='utf-8').splitlines()
    kopf = [z for z in zeilen if z.startswith('#')]
    werte = [z for z in zeilen if z.strip() and not z.startswith('#') and 2500 <= float(z.split(',')[0]) <= 7500]
    (HIER / 'intcal20-ausschnitt.14c').write_text('\n'.join(kopf + werte) + '\n', encoding='utf-8')
