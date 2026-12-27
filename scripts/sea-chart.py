"""Draw the charts of the sea battles without a printed plan: python3 scripts/sea-chart.py <folder with heights>

Writes public/battles/<id>.webp and, where there is a coast, src/battles/<id>-ground.js with the hills of the 3D view.
The folder holds <id>.f32: heights in metres as 32-bit numbers, one per arc second, row by row from the north-west, cut
from Copernicus GLO-30 (https://copernicus-dem-30m.s3.amazonaws.com) for the box `ground`. Needs numpy and Pillow.
One unit of a chart is `metres`; x runs from `west`, y from `north`. Coast and hills are those of today, except where
`sea` clears later harbours and `isles` (x, y, half width, half height, metres high) puts back what they swallowed. `shoals`
are drawn on the chart and handed to the 3D view, `level` is the height of a lake, `marsh` joins scattered reeds to land, `lines` (a boom) on the chart only.
Jutland and the later steam battles cover a whole sea: `outline` takes their coast from ne_10m_land.geojson (Natural Earth, public domain) in the same
folder, `degree` gives the metres of a degree of longitude and latitude, and a net of degrees is drawn. `miles` is the length of the scale, `up` the bearing at the top of a chart that is not laid to the north.
"""
import json
import sys
from math import ceil, cos, floor, sin, radians
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

CHARTS = {
    'salamis': dict(metres=6, height=860, west=23.520, north=37.982, ground=(23.48, 37.92, 23.64, 38.00), title=['SALAMIS', 'September 480 BC'], at=(470, 806), rose=(700, 796), wind=270,
                    sea=[[(600, 395), (650, 393), (650, 460), (600, 460)], [(845, 420), (930, 440), (1010, 420), (1080, 415), (1130, 440), (1160, 520), (1110, 600), (940, 600)]]),
    'ecnomus': dict(metres=10, height=900, west=13.86, north=37.115, ground=(13.82, 37.00, 14.04, 37.16), title=['ECNOMUS', '256 BC'], at=(180, 780), rose=(1090, 780), wind=290,
                    sea=[[(618, 200), (650, 196), (700, 200), (765, 190), (778, 190), (800, 360), (600, 360)]]),
    'actium': dict(metres=10, height=860, west=20.645, north=38.985, ground=(20.60, 38.88, 20.84, 39.02), title=['ACTIUM', '2 September 31 BC'], at=(790, 190), rose=(210, 110), wind=300,
                   sea=[[(1030, 292), (1066, 292), (1066, 347), (1030, 347)], [(959, 236), (998, 236), (998, 310), (959, 310)]]),
    'lepanto': dict(metres=10, height=900, west=21.105, north=38.345, ground=(21.06, 38.22, 21.30, 38.38), title=['LEPANTO', '7 October 1571'], at=(170, 800), rose=(1090, 780), wind=270),
    'armada': dict(metres=20, height=780, west=1.765, north=51.075, ground=(1.66, 50.88, 2.22, 51.14), title=['THE SPANISH ARMADA', '7 and 8 August 1588'], at=(850, 640), rose=(1090, 110), wind=202,
                   sea=[[(255, 540), (312, 568), (308, 588), (262, 598)], [(1135, 320), (1192, 330), (1192, 374), (1150, 358)]],
                   isles=[(335, 583, 60, 18, 5), (285, 616, 50, 22, 5), (332, 635, 16, 32, 5), (250, 633, 34, 14, 5), (590, 648, 20, 12, 5)]),
    'myeongnyang': dict(metres=4, height=860, west=126.281, north=34.586, ground=(126.26, 34.54, 126.36, 34.60), title=['MYEONGNYANG', '26 October 1597'], at=(170, 760), rose=(1090, 110), wind=330),
    'june': dict(metres=6.5, height=780, title=['THE FIRST OF JUNE', '1794'], at=(1035, 684), wind=191,
                 note='Open Atlantic, 47° 48′ N, 18° 30′ W'),
    'gibraltar': dict(metres=12, height=560, title=['STRAIT OF GIBRALTAR', '12 and 13 July 1801'], at=(1000, 60), rose=(1090, 420), wind=90,
                      note='Open water west of Gibraltar'),
    'algeciras': dict(metres=5, height=900, west=-5.462, north=36.150, ground=(-5.50, 36.06, -5.33, 36.20), title=['ALGECIRAS', '6 July 1801'],
                      at=(990, 800), rose=(1090, 110), wind=300, sea=[[(313, -60), (290, 123), (293, 203), (272, 270), (274, 320), (288, 380), (298, 440), (312, 510),
                          (325, 600), (345, 680), (352, 760), (350, 850), (370, 885), (400, 905), (440, 915), (800, 930), (800, -60)]],
                      isles=[(492, 594, 24, 16, 6)], shoals=[
                          [(300, 20), (330, 60), (345, 120), (362, 180), (352, 240), (322, 290), (322, 350), (335, 420), (350, 500), (372, 560), (400, 640), (404, 720), (400, 800),
                           (420, 860), (380, 890), (345, 850), (346, 760), (338, 680), (318, 600), (305, 510), (290, 440), (280, 380), (255, 320), (250, 270), (250, 203), (270, 123)],
                          [(458, 590), (470, 566), (500, 562), (530, 574), (540, 598), (526, 626), (490, 640), (462, 624)]],
                      names=[(212, 420, 'Algeciras'), (265, 588, 'Villa Vieja'), (196, 190, 'Torre del Almirante')]),
    'finisterre': dict(metres=10, height=860, title=['CAPE FINISTERRE', '22 July 1805'], at=(160, 80), rose=(1090, 740), wind=304,
                       note='Atlantic, west of Galicia'),
    'ortegal': dict(metres=8, height=780, title=['CAPE ORTEGAL', '4 November 1805'], at=(1010, 680), wind=157,
                    note='Bay of Biscay, off north-western Spain'),
    'grandport': dict(metres=7, height=800, west=57.697, north=-20.372, ground=(57.62, -20.50, 57.90, -20.26), title=['GRAND PORT', '20 to 28 August 1810'],
                      at=(720, 70), rose=(1090, 110), wind=135, shoals=[
                          [(250, 105), (330, 120), (410, 105), (402, 180), (388, 260), (394, 340), (396, 410), (368, 500), (350, 600), (400, 690), (440, 810), (150, 810), (50, 480), (50, 200), (90, 40)],
                          [(1026, 446), (1068, 440), (1100, 412), (1160, 385), (1210, 350), (1210, 260), (1150, 285), (1070, 335), (1012, 378), (1002, 412)],
                          [(1035, 528), (1062, 570), (1040, 645), (960, 735), (860, 810), (740, 810), (850, 700), (925, 625), (985, 552)],
                          [(872, 446), (915, 446), (948, 464), (936, 486), (890, 488), (858, 468)], [(620, 384), (645, 376), (668, 390), (650, 408), (624, 404)],
                          [(456, 258), (486, 250), (512, 264), (500, 284), (468, 282)]],
                      names=[(238, 72, 'Grand Port'), (92, 520, 'Mahébourg'), (560, 716, 'Île aux Aigrettes')]),
    'sandomingo': dict(metres=12.5, height=720, west=-70.27, north=18.262, ground=(-70.40, 18.08, -69.9, 18.32), title=['SAN DOMINGO', '6 February 1806'],
                       at=(150, 640), rose=(1090, 610), wind=56, names=[(300, 300, 'Punta Catalina'), (690, 215, 'Nizao'), (955, 215, 'Punta Palenque')]),
    'lissa': dict(metres=10, height=720, west=16.10, north=43.125, ground=(16.02, 42.98, 16.32, 43.14), title=['LISSA', '13 March 1811'],
                  at=(150, 70), wind=337, names=[(420, 610, 'Island of Lissa (Vis)'), (862, 655, 'Port St George')]),
    'groix': dict(metres=10, height=860, west=-3.6345, north=47.6913, ground=(-3.70, 47.57, -3.40, 47.74), title=['GROIX', '23 June 1795'], at=(150, 90), rose=(760, 110), wind=214,
                  names=[(1080, 600, 'Île de Groix')]),
    'audierne': dict(metres=10, height=760, west=-4.5582, north=48.01, ground=(-4.64, 47.90, -4.33, 48.07), title=['BAY OF AUDIERNE', '13 and 14 January 1797'], at=(170, 640), rose=(400, 660), wind=250,
                     names=[(1000, 380, 'Plozévet'), (470, 40, 'Audierne')]),
    'toryisland': dict(metres=10, height=860, title=['TORY ISLAND', '12 October 1798'], at=(160, 80), rose=(1090, 740), wind=338,
                       note='Atlantic, off the coast of Donegal'),
    'athos': dict(metres=10, height=860, title=['ATHOS', '1 July 1807'], at=(1040, 80), rose=(1090, 740), wind=90,
                  note='Aegean Sea, between Lemnos and Mount Athos'),
    'basqueroads': dict(metres=10, height=1000, west=-1.235, north=46.04, ground=(-1.29, 45.92, -1.02, 46.08), title=['BASQUE ROADS', '11 to 13 April 1809'], at=(840, 60), rose=(620, 90), wind=315,
                        sea=[[(120, 420), (200, 420), (200, 480), (120, 480)]], shoals=[
                            [(-40, 250), (30, 250), (110, 330), (200, 420), (290, 520), (315, 580), (270, 580), (170, 500), (70, 420), (-40, 350)],
                            [(470, 555), (520, 520), (600, 600), (700, 690), (800, 750), (900, 800), (960, 850), (900, 900), (800, 960), (640, 860), (530, 700)],
                            [(640, 440), (720, 430), (860, 440), (960, 520), (1060, 620), (1130, 760), (1040, 700), (930, 600), (800, 520), (680, 490)]],
                        lines=[[(322, 398), (330, 430), (334, 470), (326, 510)]],
                        names=[(500, 262, 'Île d’Aix'), (1100, 480, 'Fouras'), (950, 925, 'Île Madame'), (150, 395, 'Boyart'), (690, 800, 'Palles'), (296, 385, 'Boom')]),
    'genoa': dict(metres=11, height=860, title=['GENOA', '13 and 14 March 1795'], at=(160, 780), rose=(1090, 110), wind=315,
                  note='Ligurian Sea, about 20 miles south-west of Genoa'),
    'cornwallis': dict(metres=11, height=820, title=['CORNWALLIS’S RETREAT', '17 June 1795'], at=(190, 90), rose=(1090, 700), wind=0,
                       note='Atlantic, south-west of Brittany'),
    'hyeres': dict(metres=12, height=820, title=['HYÈRES ISLANDS', '13 July 1795'], at=(170, 80), rose=(1090, 700), wind=0,
                   note='Mediterranean, off Cape Roux and the bay of Fréjus'),
    'maltaconvoy': dict(metres=14, height=760, west=14.50, north=35.93, ground=(14.36, 35.70, 14.76, 35.96), title=['THE MALTA CONVOY', '18 February 1800'], at=(810, 600), rose=(1090, 640), wind=135,
                        names=[(62, 210, 'Valletta'), (190, 420, 'Malta'), (345, 690, 'Marsaxlokk')]),
    'guillaumetell': dict(metres=10, height=820, title=['GUILLAUME TELL', '30 and 31 March 1800'], at=(170, 80), rose=(1090, 700), wind=180,
                          note='Between Malta and Cape Passaro in Sicily'),
    'puloaura': dict(metres=9.5, height=820, title=['PULO AURA', '14 and 15 February 1804'], at=(170, 80), rose=(1090, 700), wind=60,
                     note='South China Sea, east of the Strait of Malacca'),
    'dardanelles': dict(metres=12, height=1000, west=26.30, north=40.225, ground=(26.04, 39.94, 26.52, 40.28), title=['THE DARDANELLES', '19 February and 3 March 1807'], at=(190, 90), rose=(1080, 880), wind=202,
                        names=[(230, 420, 'Europe'), (1000, 620, 'Asia')]),
    'zealandpoint': dict(metres=8, height=900, west=11.23, north=56.04, ground=(11.18, 55.90, 11.60, 56.08), title=['ZEALAND POINT', '22 March 1808'], at=(1010, 80), rose=(1090, 300), wind=30,
                         shoals=[[(386, 440), (350, 420), (290, 350), (236, 268), (250, 250), (310, 310), (376, 386), (400, 430)]], names=[(610, 790, 'Sjællands Odde'), (262, 238, 'Reef')]),
    'vsevolod': dict(metres=14, height=900, west=23.87, north=59.455, ground=(23.80, 59.28, 24.30, 59.52), title=['THE LOSS OF THE VSEVOLOD', '26 August 1808'], at=(200, 80), rose=(170, 560), wind=68,
                     names=[(900, 640, 'Pakri'), (810, 830, 'Baltic Port')]),
    'tamatave': dict(metres=8, height=820, title=['TAMATAVE', '20 May 1811'], at=(160, 80), rose=(1090, 700), wind=135,
                     note='Indian Ocean, off Foul Point in Madagascar'),
    'pirano': dict(metres=12, height=840, west=13.40, north=45.565, ground=(13.30, 45.38, 13.75, 45.64), title=['PIRANO', '22 February 1812'], at=(170, 80), rose=(240, 700), wind=225,
                   names=[(690, 580, 'Salvore'), (1110, 400, 'Pirano')]),
    'lyngor': dict(metres=6, height=780, west=9.045, north=58.655, ground=(9.02, 58.59, 9.24, 58.68), title=['LYNGØR', '6 July 1812'], at=(1000, 640), rose=(1090, 480), wind=337,
                   names=[(230, 240, 'Norway'), (705, 385, 'Steinsøya'), (560, 630, 'Askerøya')]),
    'constellation': dict(metres=5, height=820, title=['CONSTELLATION AND INSURGENTE', '9 February 1799'], at=(230, 740), rose=(1090, 110), wind=22,
                          note='Caribbean Sea, about 15 miles east of Nevis'),
    'philadelphia': dict(metres=5, height=950, west=13.155, north=32.932, ground=(13.12, 32.86, 13.28, 32.95), title=['TRIPOLI', '16 February 1804'], at=(230, 90), rose=(170, 330), wind=45,
                         sea=[[(330, 560), (430, 440), (780, 200), (1130, 120), (1300, 500), (1140, 560), (1060, 640), (900, 690), (790, 770), (640, 790), (560, 760), (500, 700), (455, 690), (400, 640)]],
                         shoals=[[(440, 640), (500, 560), (580, 500), (600, 520), (540, 590), (470, 660)], [(640, 470), (740, 390), (770, 410), (670, 490)], [(830, 350), (930, 280), (960, 300), (860, 375)]],
                         names=[(330, 780, 'Tripoli'), (760, 860, 'Barbary')]),
    'guerriere': dict(metres=5, height=820, title=['CONSTITUTION AND GUERRIERE', '19 August 1812'], at=(960, 720), rose=(1090, 110), wind=315,
                      note='Atlantic, 41° 40′ N, 55° 48′ W'),
    'macedonian': dict(metres=6, height=820, title=['UNITED STATES AND MACEDONIAN', '25 October 1812'], at=(960, 720), rose=(130, 110), wind=157,
                       note='Atlantic, 29° N, 29° 30′ W'),
    'java': dict(metres=5, height=900, title=['CONSTITUTION AND JAVA', '29 December 1812'], at=(960, 90), rose=(1090, 740), wind=22,
                 note='Atlantic, off San Salvador in Brazil'),
    'chesapeake': dict(metres=5, height=820, title=['SHANNON AND CHESAPEAKE', '1 June 1813'], at=(960, 90), rose=(170, 660), wind=240,
                       note='Massachusetts Bay, 18 miles east of Boston light'),
    'erie': dict(metres=6, height=820, title=['LAKE ERIE', '10 September 1813'], at=(190, 80), rose=(1090, 700), wind=135,
                 note='Off Put-in-Bay, near the western end of the lake'),
    'essex': dict(metres=8, height=800, west=-71.665, north=-32.985, ground=(-71.72, -33.10, -71.52, -32.96), title=['VALPARAISO', '28 March 1814'], at=(930, 90), rose=(170, 160), wind=180,
                  sea=[[(420, 520), (560, 500), (560, 640), (480, 640), (462, 600)]], names=[(440, 740, 'Valparaíso'), (150, 640, 'Punta de los Ángeles')]),
    'buceo': dict(metres=17, height=800, west=-56.30, north=-34.855, ground=(-56.36, -35.04, -55.94, -34.80), title=['BUCEO', '14 to 17 May 1814'], at=(180, 660), rose=(1090, 680), wind=112,
                  sea=[[(330, 200), (420, 150), (520, 200), (520, 330), (480, 370), (380, 330)]], names=[(560, 440, 'Montevideo'), (215, 300, 'Cerro'), (890, 340, 'Buceo')]),
    'plattsburgh': dict(metres=6, height=950, west=-73.455, north=44.710, ground=(-73.52, 44.62, -73.31, 44.76), level=27.6, title=['PLATTSBURGH', '11 September 1814'], at=(330, 640), rose=(1090, 760), wind=45,
                        names=[(80, 300, 'Plattsburgh'), (800, 130, 'Cumberland Head'), (440, 925, 'Crab Island')]),
    'borgne': dict(metres=8, height=900, west=-89.50, north=30.155, ground=(-89.75, 30.00, -89.35, 30.25), marsh=True, title=['LAKE BORGNE', '14 December 1814'], at=(190, 90), rose=(1090, 760), wind=67,
                   isles=[(520, 690, 130, 34, 1.5), (330, 760, 90, 40, 1.5), (700, 790, 120, 26, 1.5)], names=[(830, 110, 'St Joseph Island'), (520, 740, 'Malheureux Islands')]),
    'penguin': dict(metres=10, height=860, west=-12.385, north=-37.02, ground=(-12.44, -37.14, -12.20, -36.98), title=['TRISTAN DA CUNHA', '23 March 1815'], at=(960, 80), rose=(170, 170), wind=202,
                    names=[(890, 700, 'Tristan da Cunha')]),
    'fourdays': dict(metres=6, height=950, title=['THE FOUR DAYS’ BATTLE', '11 to 14 June 1666'], at=(1010, 60), rose=(120, 110), wind=225,
                     note='North Sea, between Dunkirk and the Thames', shoals=[
                         [(398, 372), (418, 366), (428, 392), (430, 440), (426, 490), (414, 520), (400, 512), (396, 470), (394, 420)]], names=[(352, 402, 'Galloper')]),
    'beachyhead': dict(metres=8, height=900, up=67, title=['BEACHY HEAD', '10 July 1690'], at=(170, 800), rose=(1090, 110), wind=45,
                       note='English Channel, south of Beachy Head'),
    'quiberon': dict(metres=32, height=900, west=-3.02, north=47.48, ground=(-3.04, 47.20, -2.44, 47.53), title=['QUIBERON BAY', '20 November 1759'], at=(180, 780), rose=(600, 110), wind=295,
                     shoals=[[(842, 604), (872, 596), (908, 598), (930, 622), (934, 660), (918, 692), (890, 690), (862, 664), (836, 632)]],
                     names=[(255, 500, 'Hoëdic'), (120, 270, 'Houat'), (440, 520, 'Cardinals'), (985, 218, 'Dumet'), (905, 715, 'Four Bank'), (1130, 700, 'Le Croisic')]),
    'kolbergerheide': dict(metres=12, height=900, west=10.83, north=54.545, ground=(10.72, 54.40, 11.14, 54.60), title=['KOLBERGER HEIDE', '11 July 1644'], at=(170, 790), rose=(180, 120), wind=112,
                           shoals=[[(872, 330), (848, 380), (832, 450), (820, 540), (816, 620), (838, 650), (862, 610), (874, 520), (890, 420), (892, 350)]], names=[(1100, 610, 'Fehmarn')]),
    'fehmarn': dict(metres=12, height=900, west=10.98, north=54.745, ground=(10.88, 54.62, 11.28, 54.80), title=['FEHMARN', '23 October 1644'], at=(170, 780), rose=(1090, 780), wind=247, names=[(790, 60, 'Lolland')]),
    'oresund': dict(metres=18, height=1050, west=12.50, north=56.07, ground=(12.36, 55.82, 12.99, 56.14), title=['THE SOUND', '8 November 1658'], at=(1060, 520), rose=(1080, 110), wind=335,
                    names=[(330, 150, 'Kronborg'), (250, 300, 'Helsingør'), (760, 150, 'Helsingborg'), (680, 990, 'Hven')]),
    'oland': dict(metres=14, height=900, west=16.56, north=56.50, ground=(16.44, 56.34, 16.96, 56.56), title=['ÖLAND', '11 June 1676'], at=(1010, 790), rose=(1090, 110), wind=270, names=[(110, 420, 'Öland'), (150, 505, 'Hulterstad')]),
    'kogebay': dict(metres=24, height=1000, west=12.385, north=55.46, ground=(12.22, 55.17, 13.05, 55.54), title=['KØGE BAY', '11 July 1677'], at=(1000, 90), rose=(1080, 890), wind=202,
                    shoals=[[(1118, 330), (1090, 400), (1086, 470), (1106, 540), (1140, 560), (1172, 520), (1180, 440), (1160, 370)], [(182, 600), (206, 590), (224, 630), (222, 720), (200, 760), (184, 700)]],
                    names=[(80, 620, 'Stevns'), (1140, 610, 'Falsterbo Reef')]),
    'kogebay1710': dict(metres=15, height=1050, west=12.34, north=55.59, ground=(12.24, 55.40, 12.74, 55.64), title=['KØGE BAY', '4 October 1710'], at=(170, 950), rose=(1090, 940), wind=125,
                        sea=[[(450, -330), (922, -330), (922, 105), (945, 140), (820, 160), (740, 100), (600, -60)]],
                        shoals=[[(800, 60), (820, 170), (900, 260), (1000, 300), (1100, 290), (1190, 220), (1230, 120), (1200, 100), (1100, 200), (1000, 215), (930, 180), (900, 60)]], names=[(1030, 90, 'Amager')]),
    'dynekilen': dict(metres=4, height=900, west=11.162, north=59.02, ground=(11.08, 58.96, 11.32, 59.06), title=['DYNEKILEN', '8 July 1716'], at=(290, 90), rose=(1090, 780), wind=270),
    'eckernforde': dict(metres=3.5, height=900, west=9.825, north=54.484, ground=(9.78, 54.44, 9.94, 54.51), title=['ECKERNFÖRDE', '5 April 1849'], at=(890, 790), rose=(1090, 110), wind=90, names=[(170, 330, 'Eckernförde')]),
    'capes': dict(metres=24, height=900, west=-76.045, north=37.04, ground=(-76.14, 36.76, -75.74, 37.10), title=['BATTLE OF THE CHESAPEAKE', '5 September 1781'], at=(960, 80), rose=(1090, 330), wind=22,
                  shoals=[[(196, 250), (250, 232), (318, 262), (352, 318), (330, 352), (268, 340), (210, 306)]], names=[(66, 720, 'Virginia'), (262, 580, 'Cape Henry'), (272, 372, 'Middle Ground'), (90, 350, 'Lynnhaven Roads')]),
    'navarino': dict(metres=6, height=1000, west=21.6517, north=36.9577, ground=(21.60, 36.87, 21.78, 37.00), title=['NAVARINO', '20 October 1827'], at=(1000, 700), rose=(1080, 860), wind=225,
                     sea=[[(590, 790), (600, 745), (700, 745), (700, 790), (660, 800)]], names=[(130, 420, 'Sphacteria'), (640, 850, 'Navarino')]),
    'hamptonroads': dict(metres=13.5, height=985, west=-76.465, north=37.02, ground=(-76.52, 36.86, -76.22, 37.06), title=['HAMPTON ROADS', '8 and 9 March 1862'], at=(170, 850), rose=(1110, 860), wind=225,
                         sea=[[(40, 60), (60, 60), (92, 110), (88, 165), (100, 205), (126, 245), (150, 275), (176, 310), (196, 350), (212, 385), (240, 420), (270, 446), (300, 464), (345, 482), (352, 474), (372, 500), (300, 540), (40, 400)],
                              [(385, 580), (420, 580), (420, 640), (385, 640)], [(940, 130), (984, 130), (984, 176), (940, 176)], [(1045, 280), (1066, 262), (1092, 262), (1092, 320), (1045, 320)],
                              [(860, 440), (1086, 440), (1092, 585), (1060, 590), (1010, 578), (960, 552), (925, 538), (908, 548), (904, 600), (912, 700), (918, 800), (915, 900), (908, 1000), (850, 1000)],
                              [(480, 760), (780, 760), (780, 1090), (480, 1090)]],
                         isles=[(1079, 274, 11, 6, 4), (724, 1084, 14, 9, 3)], shoals=[
                             [(296, 492), (382, 493), (495, 479), (534, 448), (610, 422), (688, 375), (751, 315), (844, 252), (943, 211), (1000, 181), (990, 100), (900, 50), (800, 60), (600, 140), (440, 280), (355, 440), (330, 470)],
                             [(436, 598), (470, 582), (520, 576), (572, 583), (600, 600), (570, 616), (510, 622), (455, 616)],
                             [(-58, 420), (13, 440), (100, 480), (146, 572), (188, 618), (254, 642), (260, 677), (332, 733), (519, 728), (610, 705), (681, 637), (760, 590), (776, 640), (762, 787), (755, 900), (740, 1060), (400, 1100), (120, 960), (-58, 960)],
                             [(819, 1010), (819, 713), (825, 592), (852, 513), (904, 376), (951, 337), (1022, 300), (1120, 290), (1240, 270), (1240, 430), (1100, 440), (1090, 580), (960, 560), (905, 545), (905, 700), (912, 1010)]],
                         names=[(250, 330, 'Newport News'), (330, 512, 'Newport News Point'), (1030, 60, 'Fort Monroe'), (1138, 262, 'Rip Raps'), (980, 620, 'Sewell’s Point'), (520, 600, 'Middle Ground'), (110, 440, 'James River'), (790, 930, 'Elizabeth R.'),
                                (690, 60, 'Hampton'), (440, 860, 'Craney Island Flats'), (640, 330, 'Hampton Flats'), (1000, 510, 'Willoughby Bay')]),
    'jutland': dict(metres=245, height=1417, west=3.6, north=58.02, degree=(61200, 111300), outline=True, miles=20, title=['JUTLAND · SKAGERRAK', '31 May and 1 June 1916'], at=(180, 1290), rose=(150, 1080), wind=225,
                    note='North Sea, west of Denmark', names=[(1146, 760, 'Denmark'), (1035, 1150, 'Horns Reef'), (900, 380, 'Jutland Bank'), (1140, 1300, 'Sylt'), (150, 700, 'North Sea')]),
    'tsushima': dict(metres=290, height=1420, west=128.9, north=37.7, degree=(90300, 111000), outline=True, miles=20, title=['TSUSHIMA', '27 and 28 May 1905'], at=(960, 600), rose=(1060, 400), wind=225,
                     note='Strait of Korea and Sea of Japan', names=[(215, 1290, 'Tsushima'), (90, 700, 'Korea'), (690, 80, 'Ulleungdo'), (900, 1290, 'Japan'), (1010, 165, 'Takeshima · Liancourt Rocks'), (620, 760, 'Sea of Japan')]),
    'heligoland1864': dict(metres=30, height=1060, west=7.786, north=54.245, degree=(65400, 111200), outline=True, miles=5, title=['HELIGOLAND', '9 May 1864'], at=(560, 950), rose=(1060, 860), wind=135,
                           note='North Sea', names=[(225, 175, 'Heligoland'), (300, 780, 'North Sea')]),
    'lissa1866': dict(metres=26, height=940, west=15.865, north=43.275, degree=(81200, 111100), outline=True, miles=3, title=['LISSA', '20 July 1866'], at=(1030, 110), rose=(130, 800), wind=315,
                      note='Adriatic Sea', names=[(840, 905, 'Lissa · Vis'), (300, 640, 'Adriatic Sea')]),
    'coronel': dict(metres=150, height=1130, west=-74.95, north=-35.92, degree=(88900, 111200), outline=True, miles=10, title=['CORONEL', '1 November 1914'], at=(200, 90), rose=(140, 960), wind=170,
                    note='Pacific Ocean, off the coast of Chile', names=[(1085, 660, 'Santa María'), (1130, 420, 'Chile'), (330, 700, 'Pacific Ocean')]),
    'falklands': dict(metres=300, height=1010, west=-58.85, north=-51.4, degree=(67900, 111200), outline=True, miles=20, title=['FALKLAND ISLANDS', '8 December 1914'], at=(900, 110), rose=(1080, 420), wind=315,
                      note='South Atlantic', names=[(120, 250, 'East Falkland'), (150, 128, 'Port Stanley'), (330, 760, 'South Atlantic')]),
    'riverplate': dict(metres=640, height=760, west=-57.05, north=-33.75, degree=(91800, 111200), outline=True, miles=40, title=['RIVER PLATE', '13 to 17 December 1939'], at=(880, 560), rose=(560, 600), wind=135,
                       note='South Atlantic, off Uruguay', names=[(250, 90, 'Uruguay'), (95, 185, 'Montevideo'), (330, 245, 'Punta del Este'), (110, 330, 'Río de la Plata'), (760, 330, 'South Atlantic')]),
    'bismarck': dict(metres=1800, height=1240, west=-40, north=66, degree=(62250, 111200), outline=True, net=2.5, miles=200, title=['HUNT FOR THE BISMARCK', '24 to 27 May 1941'], at=(400, 1060), rose=(960, 420), wind=315,
                     note='North Atlantic', names=[(655, 62, 'Iceland'), (205, 62, 'Denmark Strait'), (1110, 790, 'Ireland'), (1080, 530, 'Hebrides'), (660, 560, 'North Atlantic'), (1050, 1130, 'Bay of Biscay')]),
    'midway': dict(metres=420, height=1060, west=-180.95, north=31.95, degree=(95800, 111200), outline=True, miles=50, title=['MIDWAY', '4 to 7 June 1942'], at=(180, 700), rose=(160, 890), wind=135,
                   note='Pacific Ocean, north of Midway', names=[(800, 960, 'Midway'), (520, 760, 'Pacific Ocean')]),
    'leyte': dict(metres=1010, height=1290, west=118.7, north=20.05, degree=(107730, 111200), outline=True, miles=100, title=['LEYTE GULF', '24 and 25 October 1944'], at=(1010, 420), rose=(1090, 590), wind=60,
                  note='Philippines', names=[(265, 350, 'Luzon'), (672, 880, 'Samar'), (655, 992, 'Leyte'), (240, 780, 'Mindoro'), (740, 1215, 'Mindanao'), (375, 772, 'Sibuyan Sea'), (930, 960, 'Philippine Sea'), (78, 640, 'South China Sea'), (260, 1190, 'Sulu Sea'), (440, 165, 'Cape Engaño')]),
}
K, SEA, INK = 3, (226, 226, 211), (62, 56, 46)
FONT = '/usr/share/fonts/truetype/liberation/LiberationSerif-%s.ttf'
root = Path(__file__).resolve().parent.parent


def sample(field, box, lon, lat):
    """Heights between the arc seconds, 0 outside."""
    w, s, e, n = box
    ny, nx = field.shape
    u, v = (lon - w) * 3600 - .5, (n - lat) * 3600 - .5
    i, j = np.clip(np.floor(u).astype(int), 0, nx - 2), np.clip(np.floor(v).astype(int), 0, ny - 2)
    a, b = np.clip(u - i, 0, 1), np.clip(v - j, 0, 1)
    z = (field[j, i] * (1 - a) + field[j, i + 1] * a) * (1 - b) + (field[j + 1, i] * (1 - a) + field[j + 1, i + 1] * a) * b
    return np.where((u < -1) | (v < -1) | (u > nx) | (v > ny), 0, z)


def blur(a, sigma):
    k = np.exp(-(np.arange(-int(3 * sigma), int(3 * sigma) + 1) / sigma) ** 2 / 2)
    for axis in (0, 1):
        a = np.apply_along_axis(lambda r: np.convolve(np.pad(r, len(k) // 2, 'edge'), k / k.sum(), 'valid'), axis, a)
    return a


def smooth(outline):
    """A closed curve through the corners, one point about every two units."""
    p, out = np.asarray(outline, 'f4'), []
    for i in range(len(p)):
        a, b, u, v = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        for t in np.linspace(0, 1, max(2, int(np.hypot(*(u - b)) / 2)), endpoint=False):
            out.append(tuple(((2 * b + (u - a) * t + (2 * a - 5 * b + 4 * u - v) * t ** 2 + (3 * b - a - 3 * u + v) * t ** 3) / 2).tolist()))
    return out


def draw(name, c, folder):
    W, H = 1200 * K, c['height'] * K
    rng = np.random.default_rng(7)
    grain = Image.fromarray(rng.integers(0, 255, (H // 24, W // 24), 'u1')).resize((W, H), Image.BICUBIC)
    shade = (np.asarray(grain, 'f4') / 255 - .5) * 7
    paper = np.asarray(SEA, 'f4') + shade[..., None]
    land = None
    if 'outline' in c:
        flat = Image.new('L', (W, H))
        spot = lambda p: ((p[0] - c['west']) * c['degree'][0] / c['metres'] * K, (c['north'] - p[1]) * c['degree'][1] / c['metres'] * K)
        for shape in json.loads((folder / 'ne_10m_land.geojson').read_text())['features']:
            g = shape['geometry']
            for rings in [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']:
                if any(-W < spot(q)[0] < 2 * W and -H < spot(q)[1] < 2 * H for q in rings[0]):
                    for k, ring in enumerate(rings):
                        ImageDraw.Draw(flat).polygon([spot(q) for q in ring], fill=0 if k else 1)
        z = np.asarray(flat, 'f4')
    elif 'west' in c:
        w, s, e, n = c['ground']
        field = np.fromfile(folder / (name + '.f32'), 'f4').reshape(round((n - s) * 3600), round((e - w) * 3600))
        ew, ns = 111320 * cos(radians(c['north'])), 110900
        place = lambda x, y: (c['west'] + x * c['metres'] / ew, c['north'] - y * c['metres'] / ns)
        cell = lambda x, y: ((place(x, y)[0] - w) * 3600, (n - place(x, y)[1]) * 3600)
        if 'level' in c:
            field = np.maximum(field - c['level'], 0)
        if c.get('marsh'):
            field = np.where(blur((field > .4).astype('f4'), 6) > .2, np.maximum(field, 1), 0).astype('f4')
        cleared = Image.new('L', field.shape[::-1])
        for outline in c.get('sea', []):
            ImageDraw.Draw(cleared).polygon([cell(*p) for p in outline], fill=1)
        field[np.asarray(cleared) > 0] = 0
        row, col = np.indices(field.shape)
        for x, y, a, b, high in c.get('isles', []):
            i, j = cell(x, y)
            r = np.hypot((col + .5 - i) / (cell(x + a, y)[0] - i), (row + .5 - j) / (cell(x, y + b)[1] - j))
            field = np.maximum(field, np.where(r < 1, high * np.sqrt(np.clip(1.15 - r, 0, 1)), 0)).astype('f4')
        x, y = np.meshgrid((np.arange(W) + .5) / K, (np.arange(H) + .5) / K)
        z = sample(field, c['ground'], *place(x, y))
    if 'west' in c:
        soft = np.asarray(Image.fromarray(np.where(z > .4, 255, 0).astype('u1')).filter(ImageFilter.GaussianBlur(3)), 'f4') / 255
        land = soft > .5
        high = blur(z, 5)
        gy, gx = np.gradient(high, c['metres'] / K)
        light = np.clip(.5 + (gx + gy) * -.9, 0, 1)
        tint = np.asarray((214, 203, 172), 'f4') + (light[..., None] - .5) * 78 + shade[..., None]
        paper = np.where(land[..., None], tint, paper)
        # Water lines along the coast, as on old charts.
        flat = Image.fromarray((land * 255).astype('u1'))
        for step, strength in ((5, .5), (11, .34), (19, .22), (29, .14)):
            wide = np.asarray(flat.filter(ImageFilter.GaussianBlur(step)), 'f4') / 255
            line = np.exp(-((wide - .12) / .035) ** 2) * strength * ~land
            paper += (np.asarray((96, 128, 134), 'f4') - paper) * line[..., None]
        small = flat.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(3))
        paper = np.where((np.asarray(small) > 90)[..., None], np.asarray(INK, 'f4'), paper)
    if 'ground' in c:
        # Hills for the 3D view on a grid that goes beyond the chart: one letter a height, finer near the shore.
        nx, ny, x0, y0, x1, y1 = 200, 110, -320, -300, 1520, c['height'] + 260
        gridx, gridy = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny))
        rough = blur(field, 1.4)
        g = sample(rough, c['ground'], *place(gridx, gridy))
        wet = sample((field > .4).astype('f4'), c['ground'], *place(gridx, gridy)) < .5
        level = np.where(wet, 0, np.clip(np.round(np.sqrt(np.maximum(g, 2) / g.max()) * 60), 2, 60)).astype(int)
        text = ''.join(chr(48 + v) if v < 44 else chr(49 + v) for v in level.ravel())
        (root / f'src/battles/{name}-ground.js').write_text(
            '// Hills beside the battle for src/seaLand.js, made by scripts/sea-chart.py from Copernicus GLO-30.\n'
            f"export default {{nx:{nx},ny:{ny},box:[{x0},{y0},{x1},{y1}],top:{g.max():.0f},data:'{text}'}}\n"
            + (f"export const shoals={json.dumps(c['shoals'], separators=(',', ':'))}\n" if 'shoals' in c else ''))
    image = Image.fromarray(np.clip(paper, 0, 255).astype('u1'))
    d = ImageDraw.Draw(image, 'RGBA')
    font = lambda style, size: ImageFont.truetype(FONT % style, round(size * K))
    for outline in c.get('shoals', []):
        # Pale patches with a dotted edge, as on old charts
        points = smooth(outline)
        d.polygon([(x * K, y * K) for x, y in points], fill=(246, 240, 214, 150))
        for x, y in points[::3]:
            d.ellipse([(x - .7) * K, (y - .7) * K, (x + .7) * K, (y + .7) * K], fill=(*INK, 170))
    for path in c.get('lines', []):
        d.line([(x * K, y * K) for x, y in path], fill=(*INK, 230), width=2 * K)
    if 'degree' in c:
        # A line every half degree, on charts of an ocean every `net` degrees
        net = c.get('net', .5)
        for k in range(-1, 20):
            east, north = ceil(c['west'] / net / 2) * net * 2 + k * net, floor(c['north'] / net / 2) * net * 2 - k * net
            for axis, at in ((0, spot((east, 0))[0]), (1, spot((0, north))[1])):
                if 9 * K < at < (W, H)[axis] - 9 * K:
                    d.line([(at, 9 * K), (at, H - 9 * K)] if axis == 0 else [(9 * K, at), (W - 9 * K, at)], fill=(*INK, 60 if k % 2 == 0 else 28), width=K)
                    if k % 2 == 0:
                        d.text((at, 22 * K) if axis == 0 else (16 * K, at - 9 * K), f'{abs(east):g}° {"W" if east < 0 else "E"}' if axis == 0 else f'{abs(north):g}° {"S" if north < 0 else "N"}', font=font('Italic', 13), fill=INK, anchor='mm' if axis == 0 else 'lm')
    # A net of lines at the eight winds from the compass rose
    rose = c.get('rose', (1090, 110))
    up = c.get('up', 0)
    for k in range(16):
        a = radians(k * 22.5 - up)
        d.line([rose[0] * K, rose[1] * K, (rose[0] + sin(a) * 1700) * K, (rose[1] - cos(a) * 1700) * K], fill=(*INK, 26 if k % 2 == 0 else 13), width=K)
    if land is not None:
        image.paste(Image.fromarray(np.clip(paper, 0, 255).astype('u1')), (0, 0), Image.fromarray((land * 255).astype('u1')))
        d = ImageDraw.Draw(image, 'RGBA')
    for k in range(16):
        a, r = radians(k * 22.5 - up), (44 if k % 4 == 0 else 32 if k % 2 == 0 else 20)
        p = lambda a, r: ((rose[0] + sin(a) * r) * K, (rose[1] - cos(a) * r) * K)
        for side in (-1, 1):
            d.polygon([p(0, 0), p(a + side * radians(11.25), r * .24), p(a, r)], fill=(*INK, 235) if side > 0 else (240, 236, 220, 255), outline=(*INK, 255))
    d.text(((rose[0] - sin(radians(up)) * 58) * K, (rose[1] - cos(radians(up)) * 58) * K), 'N', font=font('Bold', 17), fill=INK, anchor='mm')
    # The wind blows along the arrow.
    a = radians(c['wind'] + 180 - up)
    u, v, x, y = sin(a), -cos(a), rose[0] - 108, rose[1]
    d.line([(x - u * 32) * K, (y - v * 32) * K, (x + u * 26) * K, (y + v * 26) * K], fill=(*INK, 255), width=2 * K)
    d.polygon([((x + u * 36) * K, (y + v * 36) * K)] + [((x + u * 20 + s * v * 7) * K, (y + v * 20 - s * u * 7) * K) for s in (-1, 1)], fill=INK)
    d.text((x * K, (y + 52) * K), 'Wind', font=font('Italic', 13), fill=INK, anchor='mm')
    x, y = c['at']
    d.text((x * K, y * K), c['title'][0], font=font('Bold', 21), fill=INK, anchor='mm')
    d.text((x * K, (y + 21) * K), c['title'][1], font=font('Italic', 15), fill=INK, anchor='mm')
    if 'note' in c:
        d.text((x * K, (y + 39) * K), c['note'], font=font('Italic', 11), fill=INK, anchor='mm')
    # One nautical mile in ten cables
    mile, y = 1852 * c.get('miles', 1) / c['metres'], y + (52 if 'note' in c else 40)
    for k in range(10):
        d.rectangle([(x - mile / 2 + k * mile / 10) * K, y * K, (x - mile / 2 + (k + 1) * mile / 10) * K, (y + 4) * K], fill=INK if k % 2 == 0 else (240, 236, 220), outline=INK)
    d.text((x * K, (y + 13) * K), '1 nautical mile' if 'miles' not in c else f"{c['miles']} nautical miles", font=font('Italic', 11), fill=INK, anchor='mm')
    for x, y, text in c.get('names', []):
        d.text((x * K, y * K), text, font=font('Italic', 15), fill=INK, anchor='mm')
    d.rectangle([4 * K, 4 * K, W - 4 * K, H - 4 * K], outline=INK, width=2 * K)
    d.rectangle([9 * K, 9 * K, W - 9 * K, H - 9 * K], outline=INK, width=K)
    image.save(root / f'public/battles/{name}.webp', quality=82, method=6)


# A second word on the command line draws one chart only.
for name, chart in CHARTS.items():
    if len(sys.argv) < 3 or name in sys.argv[2:]:
        draw(name, chart, Path(sys.argv[1]))
