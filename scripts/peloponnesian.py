#!/usr/bin/env python3
"""Build the two alliances of the Peloponnesian War, 435 to 403 BCE. Needs shapely and numpy.

Usage: python3 scripts/peloponnesian.py SOURCES
SOURCES holds ne_10m_land.geojson, Natural Earth (public domain), and ne_10m_rivers_lake_centerlines.geojson.

It writes public/peloponnesian. Thucydides and Xenophon say which city stood on which side and when, but
nobody drew its borders. The regions below are placed by hand after towns, rivers and mountains and moved onto the
rivers and ridges beside them. Every line is approximate. Neighbouring regions share their corner points. Islands follow the coast.
"""
import json,sys
from pathlib import Path
import shapely
from shapely.geometry import Point,box,shape
from shapely.ops import unary_union
from hittites import pack,parts,regions,rings
from course import course
import hittites

root=Path(__file__).resolve().parents[1]
WINDOW=box(11,34,36,43.2)
FIRST,LAST=-435,-403
# Corner points. Those in the sea lie off the coast, where Natural Earth cuts the regions.
GREECE='''
oro 23.80,38.33; e1 24.3,38.15; e2 24.2,37.5; e3 23.6,37.7; meg2 23.40,37.97; ker 23.42,38.08; ele 23.33,38.17; par 23.6,38.21
aig 23.15,38.17; ger1 23.07,38.09; ger2 23.17,37.90; cor1 23.2,37.78; epi1 23.02,37.79; cor2 22.85,37.78; cor3 22.72,37.80; sik1 22.80,37.97; sik0 22.78,38.05
phl1 22.65,37.77; phl2 22.5,37.8; sik2 22.45,37.92; sik3 22.58,38.06; sik4 22.6,38.15; ach1 22.2,37.95; ach2 21.85,37.98; ach3 21.6,38.07; ach4 21.35,38.15; ach5 21.25,38.25; ach6 21.55,38.28; rio 21.78,38.32; ach7 22.2,38.32; rio2 21.92,38.355
el1 21.9,37.78; el2 21.9,37.55; el3 21.75,37.45; el4 21.65,37.36; el5 21.4,37.3; el6 21.0,37.75
arc1 22.0,37.38; arc2 22.13,37.25; arc3 22.35,37.3; arc4 22.5,37.32; arc5 22.55,37.45; arg1 22.5,37.6; arg2 22.47,37.7; mn1 22.3,37.72; mn2 22.2,37.6; mn3 22.3,37.53
thy1 22.72,37.42; thy2 22.9,37.38; lac1 23.4,36.6; lac2 22.8,36.2; lac3 21.5,36.5; epi2 22.95,37.68; epi4 22.97,37.48; akt1 23.7,37.55; akt2 23.4,37.1; akt3 23.0,37.25
pla1 23.22,38.17; pla2 23.2,38.24; pla3 23.32,38.25; boe1 22.9,38.12; boe2 22.72,38.27; boe3 22.85,38.45; boe4 22.95,38.58; boe5 23.15,38.6; boe6 23.35,38.68; boe8 23.8,38.5
pho1 22.8,38.68; pho2 22.55,38.7; pho3 22.45,38.55; pho4 22.42,38.42; pho5 22.4,38.3; pho6 22.65,38.2; loc1 23.0,38.85; loc2 22.75,38.86; loc3 22.55,38.79
wl1 22.25,38.62; wl2 22.0,38.52; wl3 21.75,38.45; aet1 22.2,38.8; aet2 21.9,38.95; aet3 21.55,38.95; aet4 21.4,38.75; aet5 21.25,38.5; aet6 21.15,38.3
aca1 21.3,39.0; aca2 21.1,39.02; aca3 20.72,38.95; aca4 20.6,38.6; aca5 21.0,38.2; amb1 21.3,39.25; amb2 20.9,39.3; amb3 20.7,39.15; amb4 20.55,39.05
epr1 21.25,39.7; epr2 20.9,40.2; epr3 20.3,40.3; epr4 19.1,40.45; epr5 19.8,39.4; ill1 20.9,40.9; ill2 20.8,43.6; ill3 17.5,43.6; ill4 19.0,41.2
mal1 22.72,38.94; mal2 22.0,39.0; the1 22.95,38.88; the2 23.35,39.05; the3 23.6,39.2; the4 23.0,39.9; the5 22.6,39.97; the6 22.3,40.05; the7 21.8,39.95
mac1 21.6,41.2; mac2 22.7,41.2; mac3 23.3,41.1; mac4 23.4,40.75; mac5 23.2,40.55; mac6 22.95,40.5; mac7 22.8,40.35; mac8 22.85,40.1
cha1 23.45,40.5; cha2 23.55,40.3; cha3 23.47,40.15; pot1 23.36,40.193; pot2 23.30,40.197; pot3 23.1,40.15; pal1 23.8,39.85; pal2 23.3,39.8; str1 23.75,40.8; str2 23.85,40.72; cha4 24.6,40.1; cha5 24.1,39.9
amp0 23.7,40.9; amp1 23.95,40.92; amp2 24.0,40.75; tc1 24.3,41.0; tc2 25.0,41.1; tc3 25.7,41.0; tc4 26.1,40.85; tc5 26.2,40.62; tc7 25,40.75; tc8 24.2,40.65
che1 26.72,40.6; che2 26.95,40.6; che3 26.75,40.4; che4 26.36,40.15; che5 26.1,40.0; che6 26.2,40.4; pro1 26.9,40.75; pro2 27.4,41.05; pro3 28.2,41.2; pro4 28.8,41.2; pro5 29.12,41.28; pro6 29.05,41.1; pro7 28.7,40.85; pro8 27.6,40.75; pro9 27.2,40.5
thr1 23.3,43.6; thr2 29.15,41.6; thr3 29.5,43.6
h1 25.9,39.9; h2 26.15,39.75; h3 26.5,39.95; h4 26.75,40.2; h5 27.3,40.25; h6 28.0,40.2; h7 28.2,40.4; h8 28.0,40.6; ch2 29.35,41.2; ch3 29.4,40.9; ch4 29.3,40.8
a2 27.05,39.62; a3 26.85,39.52; a4 26.0,39.42; ae1 27.0,39.42; ae2 27.1,39.05; ae3 27.2,38.75; ae4 27.05,38.6; ae5 26.6,38.6; ae6 26.4,39.2
io1 27.1,38.48; io2 27.2,38.3; io3 27.35,38.1; io4 27.55,37.9; io5 27.5,37.6; io6 27.55,37.4; io7 26.9,37.3; io8 26.0,38.0; io9 26.2,38.7
hk0 27.1,37.2; hk1 27.6,37.15; hk2 27.6,36.98; hk3 27.1,36.9; ca1 27.95,37.25; ca2 28.4,37.05; ca3 28.75,36.85; ca4 28.7,36.5; ca5 27.1,36.5
pe1 29.5,35.9; pe2 36.5,35.9; pe3 36.5,42.6; pe4 29.3,41.5; pe5 36.5,33.5; pe6 35,33.5
'''
SICILY='''
sm1 12.1,37.95; sm2 12.55,37.95; sm3 12.6,37.72; sm4 12.2,37.6; se1 12.9,37.75; se2 13.15,37.6; se3 13.2,37.45; se4 13.1,37.3; sg1 13.05,37.85; sg2 13.0,38.05; sg3 12.9,38.3
pn1 13.35,37.85; pn2 13.65,37.95; pn3 13.7,38.3; hi1 13.9,37.75; hi2 14.1,37.85; hi3 14.1,38.05; hi4 14.1,38.3
ak1 13.5,37.65; ak2 13.95,37.5; ak3 14.0,37.2; ak4 13.95,37.05; ak5 13.8,36.9; ge1 14.3,37.3; ge2 14.5,37.1; ge3 14.35,36.95; ge4 14.2,36.8; km1 14.65,36.95; km2 14.65,36.7; km3 14.5,36.5
sy1 14.7,37.2; sy2 15.05,37.2; sy3 15.25,37.22; sy4 15.6,37.2; sy5 15.3,36.4; le1 14.75,37.4; le2 15.1,37.4; le3 15.4,37.4; kt1 14.9,37.65; kt2 15.1,37.85; kt3 15.3,37.92; kt4 15.5,37.8
ms1 15.0,38.0; ms2 14.95,38.2; ms3 14.9,38.5; ms4 15.64,38.29; ms5 15.6,38.1
'''
ITALY='''
ms4 15.64,38.29; ms5 15.6,38.1; rh2 15.95,38.35; rh3 16.0,38.1; rh4 16.0,37.9; rh5 15.8,37.7; lk1 15.6,38.7; lk2 16.25,38.8; lk3 16.3,38.55; lk4 16.6,38.4; lk5 16.6,38.1
kr1 16.0,39.0; kr2 15.7,39.25; kr3 16.5,39.4; kr4 17.0,39.45; kr5 17.4,39.2; kr6 17.0,38.4; th1 16.3,39.65; th2 16.35,39.95; th3 16.65,40.0; th4 17,39.8
mt1 16.7,40.25; mt2 16.4,40.4; mt3 16.9,40.55; mt4 17.0,40.45; mt5 17.1,40.2; ta1 17.3,40.7; ta2 17.6,40.5; ta3 17.6,40.25
it1 14.8,39.4; it2 10.5,41; it3 10.5,43.6; it4 16.5,43.6; it5 18.8,40.6; it6 18.6,39.6
'''
# Regions of the mainland, each a ring of corner points.
GREEK_UNITS='''
Attica: oro e1 e2 e3 meg2 ker ele par
Megara: meg2 ker ele pla1 aig ger1 ger2
Corinth: ger1 ger2 cor1 epi1 cor2 cor3 sik1 sik0
Sikyon: sik0 sik1 cor3 phl1 phl2 sik2 sik3 sik4
Achaea: sik4 sik3 sik2 ach1 ach2 ach3 ach4 ach5 ach6 rio rio2 ach7
Elis: ach5 ach4 ach3 ach2 el1 el2 el3 el4 el5 el6
Arcadia: phl2 sik2 ach1 ach2 el1 el2 el3 arc1 arc2 arc3 arc4 arc5 arg1 mn3 mn2 mn1 arg2
Mantinea: arg1 arg2 mn1 mn2 mn3
Laconia: el5 el4 el3 arc1 arc2 arc3 arc4 arc5 thy1 thy2 lac1 lac2 lac3
Argos: phl2 phl1 cor3 cor2 epi2 epi4 thy2 thy1 arc5 arg1 arg2
Akte: cor2 epi1 cor1 akt1 akt2 akt3 epi4 epi2
Boeotia: oro par ele pla3 pla2 pla1 aig boe1 boe2 boe3 boe4 boe5 boe6 boe8
Plataea: ele pla3 pla2 pla1
Phocis: boe1 boe2 boe3 boe4 pho1 pho2 pho3 pho4 pho5 pho6
Locris: boe4 boe5 boe6 loc1 loc2 loc3 pho2 pho1
Naupaktos: pho5 pho4 pho3 wl1 wl2 wl3 rio rio2 ach7
Aetolia: rio wl3 wl2 wl1 aet1 aet2 aet3 aca1 aet4 aet5 aet6 ach6
Oeta: wl1 pho3 pho2 loc3 loc2 mal1 mal2 aet2 aet1
Thessaly: mal2 mal1 the1 the2 the3 the4 the5 the6 the7 epr1 amb1 aca1 aet3 aet2
Acarnania: aet6 aet5 aet4 aca1 aca2 aca3 aca4 aca5
Ambracia: aca3 aca2 aca1 amb1 amb2 amb3 amb4
Epirus: amb4 amb3 amb2 amb1 epr1 epr2 epr3 epr4 epr5
Illyria: epr4 epr3 epr2 ill1 ill2 ill3 ill4
Macedonia: the4 the5 the6 the7 epr1 epr2 ill1 mac1 mac2 mac3 mac4 mac5 mac6 mac7 mac8
Olynthus: mac6 mac5 cha1 cha2 cha3 pot1 pot2 pot3 mac7
Pallene: pot3 pot2 pot1 cha3 pal1 pal2
Akte Chalcidice: mac5 mac4 str1 str2 cha4 cha5 pal1 cha3 cha2 cha1
Amphipolis: str1 amp0 amp1 amp2 str2
Thracian coast: amp2 amp1 tc1 tc2 tc3 tc4 tc5 tc7 tc8
Chersonese: che1 che2 che3 che4 che5 che6
Byzantion: che2 che1 pro1 pro2 pro3 pro4 pro5 pro6 pro7 pro8 pro9
Thrace: mac3 mac4 str1 amp0 amp1 tc1 tc2 tc3 tc4 tc5 che6 che1 pro1 pro2 pro3 pro4 pro5 thr2 thr3 thr1
Paeonia: ill1 mac1 mac2 mac3 thr1 ill2
Hellespont: h1 h2 h3 h4 h5 h6 h7 h8 pro9 che3 che4 che5
Troad: h1 h2 h3 a2 a3 a4
Aeolis: a4 a3 ae1 ae2 ae3 ae4 ae5 ae6
Ionia: ae5 ae4 io1 io2 io3 io4 io5 io6 io7 io8 io9
Halikarnassos: hk0 hk1 hk2 hk3
Caria: io7 io6 ca1 ca2 ca3 ca4 ca5 hk3 hk2 hk1 hk0
Chalcedon: pro6 pro5 ch2 ch3 ch4
Persia: h3 h4 h5 h6 h7 h8 pro9 pro8 pro7 pro6 ch4 ch3 ch2 pe4 pe3 pe2 pe5 pe6 pe1 ca4 ca3 ca2 ca1 io6 io5 io4 io3 io2 io1 ae4 ae3 ae2 ae1 a3 a2
'''
SICILIAN_UNITS='''
Motya: sm1 sm2 sm3 sm4
Selinous: sm4 sm3 se1 se2 se3 se4
Segesta: sm1 sm2 sm3 se1 sg1 sg2 sg3
Panormos: sg3 sg2 sg1 pn1 pn2 pn3
Himera: pn3 pn2 pn1 hi1 hi2 hi3 hi4
Akragas: se4 se3 se2 ak1 ak2 ak3 ak4 ak5
Gela: ak5 ak4 ak3 ge1 ge2 ge3 ge4
Kamarina: ge4 ge3 ge2 km1 km2 km3
Syracuse: km3 km2 km1 ge2 sy1 sy2 sy3 sy4 sy5
Leontinoi: sy4 sy3 sy2 sy1 le1 le2 le3
Katane: le3 le2 le1 kt1 kt2 kt3 kt4
Messana: kt4 kt3 kt2 ms1 ms2 ms3 ms4 ms5
Sikans: sg1 se1 se2 ak1 ak2 hi1 pn1
Sikels: hi4 hi3 hi2 hi1 ak2 ak3 ge1 ge2 sy1 le1 kt1 kt2 ms1 ms2 ms3
'''
ITALIAN_UNITS='''
Rhegion: ms4 rh2 rh3 rh4 rh5 ms5
Lokroi: rh4 rh3 rh2 ms4 lk1 lk2 lk3 lk4 lk5 rh5
Kroton: lk4 lk3 lk2 kr1 kr2 kr3 kr4 kr5 kr6 lk5
Thourioi: kr4 kr3 th1 th2 th3 th4
Herakleia: th4 th3 th2 mt2 mt1 mt5
Metapontion: mt1 mt2 mt3 mt4 mt5
Taras: mt4 mt3 ta1 ta2 ta3 mt5
Italy: lk1 lk2 kr1 kr2 kr3 th1 th2 mt2 mt3 ta1 ta2 ta3 it6 it5 it4 it3 it2 it1
'''
# Islands by a point on or near each. All others belong with the nearest.
ISLANDS='''
Salamis: 23.5,37.93
Aegina: 23.5,37.73
Euboea: 23.9,38.55
Sporades: 23.47,39.17; 23.7,39.12; 23.9,39.2
Skyros: 24.55,38.87
Lemnos: 25.25,39.9; 25.0,39.5
Imbros: 25.85,40.17
Cyclades: 24.87,37.85; 25.15,37.6; 25.5,37.05; 25.2,37.07; 24.33,37.62; 24.43,37.4; 24.48,37.15; 24.7,36.97; 25.3,36.72; 25.9,36.85; 24.93,37.43; 25.38,37.45; 24.57,36.8; 24.1,37.7
Astypalaia: 26.35,36.55
Melos: 24.43,36.7
Thera: 25.43,36.4
Thasos: 24.7,40.68
Samothrace: 25.6,40.45
Tenedos: 26.05,39.82
Proconnesos: 27.6,40.62
Lesbos: 26.3,39.2
Chios: 26.05,38.4
Samos: 26.8,37.75
Ikaros: 26.15,37.6; 26.55,37.32
Kos: 27.1,36.8; 27.17,36.6; 26.97,37.0; 26.85,37.15
Rhodes: 28.0,36.2; 27.83,36.6; 27.58,36.22
Karpathos: 27.15,35.55; 26.93,35.4
Kythera: 23.0,36.25
Crete: 25,35.2
Corcyra: 19.8,39.6; 20.2,39.2
Leukas: 20.65,38.7
Kephallenia: 20.55,38.2; 20.7,38.4
Zakynthos: 20.8,37.8
Cyprus: 33.2,35.0
Laconia: 21.7,36.75; 22.95,36.5
Akte: 23.5,37.33; 23.38,37.51
Acarnania: 21.0,38.4
Epirus: 19.4,40.4
Hellespont: 27.5,40.48
Sikels: 14.95,38.48
Motya: 12.3,37.95; 12,36.8
Illyria: 17,43
Italy: 14,40.7; 12.7,42
'''
TINTS=['#0f45b8','#4f8df5','#2fb39a','#b0180e','#e2623e','#f0a076','#f2a60c','#c9c0a4','#9a7fb0','#bdb58f']
KEY=[[0,'Athens','Athen'],[1,'Cities that pay tribute to Athens','Städte, die Athen Tribut zahlen'],[2,'Allies of Athens with their own rule','Selbständige Verbündete Athens'],[6,'Revolted from Athens','Von Athen abgefallen'],
     [3,'Sparta','Sparta'],[4,'Peloponnesian League','Peloponnesischer Bund'],[5,'Other allies of Sparta','Andere Verbündete Spartas'],[7,'Neutral cities','Neutrale Städte'],[8,'Persian Empire','Persisches Reich'],[9,'Other kingdoms and peoples','Andere Reiche und Völker']]
# Region: English and German name on the map, empty where its town names it or many cities share it. Then the tint from the
# first year on, and each year from which it changes. The passages are in docs/historical-maps.md.
STATES='''
Attica|Athens|Athen|0
Salamis|||0
Aegina|||1 -431:0 -405:5
Euboea|||1 -411:6 -404:5
Sporades|||1 -404:5
Skyros|||0 -404:5
Lemnos|||0 -404:5
Imbros|||0 -404:5
Cyclades|||1 -404:5
Astypalaia|||1 -404:5
Melos|||7 -416:0 -405:5
Thera|Thera|Thera|7 -430:1 -404:5
Thasos|||1 -411:6 -407:1 -404:5
Samothrace|||1 -404:5
Tenedos|||1 -405:5
Proconnesos|||1 -405:5
Lesbos|Lesbos|Lesbos|2 -428:6 -427:1 -405:5
Chios|||2 -412:6 -404:5
Samos|||1 -412:2 -404:5
Ikaros|||1 -404:5
Kos|||1 -404:5
Rhodes|Rhodes|Rhodos|1 -411:6 -404:5
Karpathos|||1 -404:5
Kythera|||3 -424:1 -404:3
Crete|Crete|Kreta|7
Corcyra|||7 -433:2 -404:7
Leukas|||5
Kephallenia|Cephallenia|Kephallenia|7 -431:2 -404:7
Zakynthos|||2 -404:7
Cyprus|Cyprus|Zypern|8
Megara|||4
Corinth|||4
Sikyon|||4
Achaea|Achaea|Achaia|7 -417:4
Elis|Elis|Elis|4 -420:2 -417:7
Arcadia|Arcadia|Arkadien|4
Mantinea|||4 -420:2 -417:4
Laconia|Sparta|Sparta|3
Argos|||7 -420:2 -404:7
Akte|||4
Boeotia|Boeotia|Böotien|5
Plataea|||2 -427:5
Phocis|Phocis|Phokis|5
Locris|Locris|Lokris|5
Naupaktos|||2 -404:5
Aetolia|Aetolia|Ätolien|9
Oeta|||9 -426:5
Thessaly|Thessaly|Thessalien|2 -412:7
Acarnania|Acarnania|Akarnanien|2 -404:7
Ambracia|||5
Epirus|Epirus|Epirus|9
Illyria|Illyrians|Illyrer|9
Macedonia|Macedonia|Makedonien|9
Olynthus|||1 -432:6 -404:7
Pallene|||1 -404:5
Akte Chalcidice|||1 -424:6 -404:7
Amphipolis|||1 -424:6 -404:7
Thracian coast|||1 -411:6 -407:1 -404:5
Chersonese|||1 -404:5
Byzantion|||1 -411:6 -408:1 -405:5
Thrace|Odrysian Thrace|Odrysisches Thrakien|9 -431:2 -424:9
Paeonia|Paeonians|Paionier|9
Hellespont|||1 -411:6 -410:1 -405:5
Troad|||1 -411:6 -404:8
Aeolis|||1 -412:6 -404:8
Ionia|||1 -412:6 -404:8
Halikarnassos|||1 -404:8
Caria|||1 -412:6 -404:8
Chalcedon|||1 -411:6 -408:1 -405:5
Persia|Persian Empire|Persisches Reich|8
Syracuse|Syracuse|Syrakus|7 -431:5
Motya|||9
Panormos|Carthage|Karthago|9
Selinous|||7 -431:5 -409:9
Segesta|||7 -415:2 -412:7 -409:9
Himera|||7 -431:5 -409:9
Akragas|||7 -431:5 -424:7 -406:9
Gela|||7 -431:5 -405:9
Kamarina|||7 -427:2 -424:7 -413:5 -405:9
Leontinoi|||7 -433:2 -422:5
Katane|||7 -427:2 -424:7 -415:2 -412:7
Messana|||7 -427:5 -424:7
Sikans|Sicans|Sikaner|9
Sikels|Sicels|Sikeler|9 -427:2 -424:9 -415:2 -412:9
Rhegion|||7 -433:2 -424:7
Lokroi|||7 -431:5
Kroton|||7
Thourioi|||7 -413:2 -412:5
Herakleia|||7
Metapontion|||7 -413:2 -412:7
Taras|||7 -415:5
Italy|Italic peoples|Italische Völker|9
'''
PERIODS=[(-435,'Before the war','Vor dem Krieg'),(-432,'The war begins','Der Krieg beginnt'),(-428,'Lesbos revolts, war in the west','Lesbos fällt ab, Krieg im Westen'),
(-424,'Brasidas in the north','Brasidas im Norden'),(-421,'Peace of Nicias','Nikiasfrieden'),(-420,'Athens allied with Argos','Athen im Bund mit Argos'),(-417,'After Mantinea, Melos','Nach Mantineia, Melos'),
(-415,'Expedition to Sicily','Sizilische Expedition'),(-412,'Ionia revolts','Ionien fällt ab'),(-410,'Athens recovers','Athen erholt sich'),(-405,'Aegospotami','Aigospotamoi'),(-404,'Athens surrenders','Athen kapituliert')]
LANDS='''Attica|Attika|23.85,37.98
Laconia|Lakonien|22.6,36.95
Messenia|Messenien|21.95,37.15
Euboea|Euböa|23.95,38.52
Chalcidice|Chalkidike|23.62,40.42
Cyclades|Kykladen|25.2,37.25
Hellespont|Hellespont|27.1,40.2
Ionia|Ionien|27.15,38.12
Aeolis|Äolien|26.98,38.95
Caria|Karien|27.95,37.05
Chersonese|Chersones|26.45,40.3
Troad|Troas|26.4,39.65
Propontis|Propontis|28.2,40.75
Lydia|Lydien|28.2,38.6
Phrygia|Phrygien|30.3,39.0
Lycia|Lykien|29.8,36.6
Bithynia|Bithynien|30.4,40.6
Sicily|Sizilien|14.35,37.62
Phoenician Sicily|Phönizisches Sizilien|13.2,38.05'''
# Rank, English name | German name if it differs | position | kind | first and last year.
TOWNS='''0|Athens|Athen|23.7266,37.9715|c
0|Sparta||22.4255,37.0822|c
0|Syracuse|Syrakus|15.2948,37.0612|c
0|Corinth|Korinth|22.8786,37.9056|c
0|Thebes|Theben|23.318,38.32|c
1|Argos||22.72,37.632|c
1|Megara||23.344,37.996|c
1|Corcyra|Korkyra|19.92,39.605|c
1|Naupactus|Naupaktos|21.8313,38.3937|c
1|Pylos||21.6599,36.952|f|-425|-409
1|Decelea|Dekeleia|23.8,38.13|f|-413|-404
1|Amphipolis||23.8416,40.8218|c
1|Potidaea|Poteidaia|23.33,40.193|c
1|Olynthus|Olynth|23.354,40.296|c
1|Plataea|Plataiai|23.2735,38.2211|c|-435|-427
1|Mytilene||26.555,39.107|c
1|Chios||26.137,38.37|c
1|Samos||26.943,37.69|c
1|Miletus|Milet|27.278,37.53|c
1|Ephesus|Ephesos|27.341,37.941|c
1|Byzantium|Byzantion|28.984,41.012|c
1|Abydos||26.4113,40.1942|c
1|Sardis|Sardes|28.04,38.488|c
1|Delos||25.267,37.4|c
1|Delphi||22.5012,38.4823|c
1|Olympia||21.63,37.638|c
1|Melos||24.42,36.74|c
1|Mantinea|Mantineia|22.3926,37.6174|c
1|Thasos||24.715,40.779|c
1|Rhodes|Rhodos|28.2276,36.4431|c|-408|-403
1|Catana|Katane|15.087,37.503|c
1|Rhegium|Rhegion|15.6439,38.1093|c
1|Acragas|Akragas|13.592,37.291|c
1|Tarentum|Tarent|17.233,40.4738|c
2|Piraeus|Piräus|23.6465,37.943|c
2|Tegea||22.4207,37.4553|c
2|Elis||21.3744,37.8913|c
2|Sicyon|Sikyon|22.7122,37.9838|c
2|Epidaurus|Epidauros|23.1602,37.6335|c
2|Troezen|Troizen|23.3485,37.5031|c
2|Patrae|Patrai|21.7385,38.2433|c
2|Methone||21.7044,36.8143|c
2|Gytheum|Gytheion|22.5626,36.7601|c
2|Cythera|Kythera|22.995,36.258|c
2|Aegina|Ägina|23.424,37.75|c
2|Chalcis|Chalkis|23.6219,38.4571|c
2|Eretria||23.7947,38.3969|c
2|Carystus|Karystos|24.42,38.017|c
2|Tanagra||23.5865,38.3093|c
2|Delium|Delion|23.6614,38.3462|c
2|Oropus|Oropos|23.79,38.322|c
2|Heraclea in Trachis|Herakleia Trachinia|22.44,38.795|c|-426|-403
2|Ambracia|Ambrakia|20.985,39.16|c
2|Leucas|Leukas|20.7131,38.8073|c
2|Anactorium|Anaktorion|20.8435,38.9209|c
2|Stratus|Stratos|21.3195,38.6717|c
2|Epidamnus|Epidamnos|19.45,41.31|c
2|Same||20.645,38.252|c
2|Zacynthus|Zakynthos|20.898,37.79|c
2|Pharsalus|Pharsalos|22.3879,39.2885|c
2|Larissa||22.421,39.6349|c
2|Pella||22.5182,40.7544|c
2|Torone||23.9,39.98|c
2|Scione|Skione|23.575,39.939|c
2|Mende||23.42,39.965|c
2|Acanthus|Akanthos|23.88,40.393|c
2|Stagirus|Stageiros|23.795,40.592|c
2|Eion||23.885,40.785|c
2|Abdera||24.9743,40.9328|c
2|Aenus|Ainos|26.0857,40.7249|c
2|Sestos||26.3893,40.2134|c
2|Elaeus|Elaius|26.215,40.052|c
2|Lampsacus|Lampsakos|26.69,40.345|c
2|Cyzicus|Kyzikos|27.8732,40.3856|c
2|Perinthus|Perinthos|27.953,40.971|c
2|Selymbria||28.2477,41.0785|c
2|Chalcedon|Chalkedon|29.03,40.985|c
2|Methymna||26.17,39.367|c
2|Eresus|Eresos|25.935,39.135|c
2|Cyme|Kyme|26.9383,38.7602|c
2|Phocaea|Phokaia|26.755,38.668|c
2|Clazomenae|Klazomenai|26.77,38.36|c
2|Erythrae|Erythrai|26.48,38.383|c
2|Notium|Notion|27.197,37.993|c
2|Iasus|Iasos|27.585,37.278|c
2|Halicarnassus|Halikarnassos|27.4222,37.0394|c
2|Cnidus|Knidos|27.375,36.687|c
2|Lindus|Lindos|28.088,36.0915|c
2|Camirus|Kameiros|27.921,36.337|c
2|Cos|Kos|26.98,36.75|c
2|Cnossus|Knossos|25.163,35.298|c
2|Gortyn||24.9469,35.0621|c
2|Messana||15.5566,38.1923|c
2|Naxos||15.273,37.823|c
2|Leontini|Leontinoi|14.997,37.283|c
2|Megara Hyblaea||15.182,37.204|f
2|Camarina|Kamarina|14.4483,36.8719|c
2|Gela||14.25,37.066|c
2|Selinus|Selinunt|12.8262,37.5853|c
2|Segesta||12.8362,37.9403|c
2|Himera||13.8223,37.9698|c
2|Motya||12.468,37.868|c
2|Panormus|Panormos|13.3524,38.1112|c
2|Locri|Lokroi|16.235,38.214|c
2|Croton|Kroton|17.1265,39.0795|c
2|Thurii|Thurioi|16.4925,39.7195|c
2|Metapontum|Metapont|16.8246,40.3834|c
3|Lepreum|Lepreon|21.725,37.44|c
3|Sphacteria|Sphakteria|21.665,36.93|f|-425|-425
3|Coronea|Koroneia|22.9571,38.3912|c
3|Sybota||20.24,39.4|f
3|Olpae|Olpai|21.13,38.93|f
3|Sollium|Sollion|20.8,38.8|c
3|Chrysopolis||29.015,41.025|f|-410|-405'''

def table(text):return [l.split(': ') for l in text.strip().splitlines()]
def save(name,data):
    out=root/'public/peloponnesian';out.mkdir(exist_ok=True)
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/(name+'.json')).write_text(text+'\n')
    print(name,len(text)//1024,'KB')

if __name__=='__main__':
    features=json.load(open(Path(sys.argv[1])/'ne_10m_land.geojson'))['features']
    land=[p for f in features for p in parts(shape(f['geometry']).buffer(0).intersection(WINDOW))]
    at=lambda x,y:next(p for p in land if p.contains(Point(x,y)))
    europe,asia,sicily,italy=at(22,40),at(29,39),at(14.3,37.6),at(16.3,40.7)
    units={}
    towns=[Point(*map(float,l.split('|')[3].split(','))) for l in TOWNS.splitlines()]
    for corners,ring,ground in ((GREECE,GREEK_UNITS,[europe,asia]),(SICILY,SICILIAN_UNITS,[sicily]),(ITALY,ITALIAN_UNITS,[italy])):
        ground=unary_union(ground)
        for name,area in course(sys.argv[1],regions(None,corners,ring,[]),None,.45,9,towns).items():
            near=area.buffer(1e-7).intersection(ground)
            assert not near.is_empty,name
            units[name]=[near]
    spots=[(name,Point(*map(float,p.split(',')))) for name,line in table(ISLANDS) for p in line.split('; ')]
    for p in land:
        if any(p is s for s in (europe,asia,sicily,italy)):continue
        units.setdefault(min(spots,key=lambda s:p.distance(s[1]))[0],[]).append(p)
    states,shapes=[],{False:[],True:[]}
    seen=set()
    for line in STATES.strip().splitlines():
        unit,en,de,tints=line.split('|')
        seen.add(unit)
        area=unary_union(units[unit])
        whole=max(parts(area),key=lambda p:p.area)
        spot=shapely.maximum_inscribed_circle(whole.simplify(.01),tolerance=.02).coords[0]
        first,*later=tints.split()
        turns=[(FIRST,int(first)),*((int(y),int(t)) for y,t in (c.split(':') for c in later))]
        assert turns==sorted(turns),line
        lines={fine:rings(area,.0008,10000,.000005) if fine else rings(area,.004,1000,.0001) for fine in shapes}
        for i,(year,tint) in enumerate(turns):
            last=turns[i+1][0]-1 if i+1<len(turns) else LAST
            for fine in shapes:shapes[fine].append([len(states),0,lines[fine],year,last])
            states.append([en,de,round(spot[0],2),round(spot[1],2),tint])
    assert seen==set(units),seen^set(units)
    towns=[]
    for line in TOWNS.splitlines():
        rank,en,de,where,kind,*time=line.split('|')
        towns.append([int(rank),*map(float,where.split(',')),en,de or en,kind,*map(int,time)])
    towns.sort(key=lambda t:t[0])
    save('map',dict(tints=TINTS,own=7,usual=-431,key=KEY,periods=[list(p) for p in PERIODS],states=states,shapes=shapes[False],
        lands=[[en,de,*map(float,p.split(','))] for en,de,p in (l.split('|') for l in LANDS.splitlines())],places=towns))
    save('detail',dict(shapes=shapes[True]))
