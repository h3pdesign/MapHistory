#!/usr/bin/env python3
"""Erzeugt daten/bauaufwand-kiel.csv für F7 und F8 aus Laabs und Wunderlich 2025 (Zenodo 11357874, CC BY 4.0).

Aufruf: python3 kiel_vorbereiten.py <Pfad zu data/data_derived/work.csv aus supplementary_material.zip>
Gebiete werden hier nach den Koordinaten zugewiesen, die Koordinaten selbst nicht übernommen.
"""
import sys
from pathlib import Path

import pandas as pd

d = pd.read_csv(sys.argv[1])
m = d.grave_type_I.eq('megalith')
gebiete = {
    'Westmecklenburg': m & d.X.between(10.9, 12.5) & d.Y.between(53.3, 54.0),
    'Elbe-Weser-Dreieck': m & d.X.between(8.4, 10.3) & d.Y.between(53.0, 54.0),
    'Rügen': m & d.X.between(13.05, 13.8) & d.Y.between(54.2, 54.75),
    # Halbinsel nördlich von 54,8° N ohne Fünen
    'Jütland': ~m & d.X.between(8, 11) & d.Y.ge(54.8) & ~(d.X.ge(9.8) & d.Y.lt(55.65)),
}
d['region'] = 'übrige'
for name, maske in gebiete.items():
    d.loc[maske, 'region'] = name
d['periode'] = d.stu_fine.map({'SG': 'Einzelgrabkultur', 'Per. I': 'Periode I', 'Per. II': 'Periode II', 'Per. II-III': 'Periode II-III', 'Per. III': 'Periode III'})
d.loc[m, 'periode'] = None
d['typ'] = d.grave_type_II.map({'small_dolmen': 'Urdolmen', 'extended_dolmen': 'erweiterter Dolmen', 'great_dolmen': 'Großdolmen', 'passage_grave': 'Ganggrab',
                                'dolmen': 'Dolmen ohne nähere Angabe', 'burial_mound': 'Grabhügel'})
d = d[m | d.periode.notna()].rename(columns=dict(
    ID_grave='id', site_name='name', barrow_identification='kennung', barrow_volume='huegel_m3', work_expenditure_no_barrow='aufwand_ohne_huegel_ph',
    work_expenditure_ph='aufwand_ph', dating_start='beginn_bce', dating_end='ende_bce', reference='beleg'))
d['aufwand_ph'] = d.aufwand_ph.round(1)
d['name'], d['kennung'] = d['name'].str.strip(), d.kennung.str.strip()
d[['id', 'name', 'kennung', 'typ', 'region', 'periode', 'beginn_bce', 'ende_bce', 'huegel_m3', 'aufwand_ohne_huegel_ph', 'aufwand_ph', 'beleg']].to_csv(
    Path(__file__).parent / 'daten/bauaufwand-kiel.csv', index=False)
