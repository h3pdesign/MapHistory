#!/usr/bin/env python3
"""Build the lands of the Hittites and their neighbours, about 1950 to 700 BCE. Needs shapely and numpy.

Usage: python3 scripts/hittites.py SOURCES
SOURCES holds ne_10m_land.geojson and ne_10m_rivers_lake_centerlines.geojson, Natural Earth (public domain).

It writes public/hittites. No open data hold these borders and no ancient text draws them. The regions below
are placed by hand after the towns, rivers and mountains that the texts and digs connect with each land, and
moved onto the rivers and ridges beside them. Every line is approximate. Neighbouring regions share their corner points.
"""
import collections,gzip,json,random,sys
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import LineString,Point,Polygon,box,shape
from shapely.ops import polygonize,substring,unary_union
from course import course

root=Path(__file__).resolve().parents[1]
WINDOW=box(19,28,50,43)
# Corner points. Those in the sea lie off the coast, where Natural Earth cuts the regions.
NODES='''
mar1 25.5,40.35; mar2 27.6,40.75; wil1 27.95,40.05; wil2 27.75,39.6; edr2 27.0,39.62; edr1 25.4,39.42
sea1 25.6,38.78; smy1 26.7,38.72; smy2 27.2,38.55; her1 28.2,38.5; her2 28.9,38.85; her3 28.6,39.35
phr1 29.65,38.9; phr2 30.2,38.45; phr3 30.15,37.95; car1 29.35,37.5; car2 28.65,37.45; mil1 27.95,37.62; mil2 27.25,37.56; mil3 26.95,37.42
sam1 25.9,37.42; mil4 26.95,36.82; mil5 28.0,36.98; mil6 28.15,37.15
luk1 27.2,36.55; luk2 28.05,36.52; luk3 28.6,36.1; luk4 30.8,36.05; pam1 30.68,36.7; pam2 30.75,37.1; pam3 30.1,37.25
bos 29.05,41.35; sak1 31.0,41.5; sak2 31.2,40.45; sak3 31.25,39.75; sak4 30.4,39.35
pal1 33.2,42.4; pal2 33.3,41.25; pal3 33.05,40.55
kas1 38.95,41.5; kas2 38.95,40.6; kas3 37.2,40.45; kas4 36.2,40.72; kas5 35.2,40.8; kas6 34.3,41.0
hat1 36.35,40.1; hat2 36.2,39.4; hat3 35.5,39.05; hat4 34.4,38.7; hat5 33.45,38.95; hat6 33.0,39.6
pit1 31.5,38.95; pit2 32.8,38.6; pit3 32.1,38.05; pit4 31.0,37.9
low1 35.0,38.2; low2 34.85,37.65; low3 34.3,37.35; low4 33.3,37.0; low5 32.4,37.4
tar1 33.95,36.65; tar2 34.15,36.15; tar3 32.3,35.9
kiz1 35.9,38.3; kiz2 36.45,38.0; kiz3 36.5,37.5; kiz4 36.42,37.05; kiz5 36.33,36.65; kiz6 35.7,36.3
upp1 38.4,40.05; upp2 38.85,39.62; upp3 38.72,39.05; upp4 37.3,39.0
azz1 40.2,39.35; azz2 41.8,39.5; azz3 42.0,40.4; azz4 40.6,40.75
mel1 37.7,38.5; mel2 37.4,38.0; mel4 38.62,38.3; mel5 38.9,37.95; mel6 38.2,37.92
isu1 39.2,38.2; isu2 40.4,38.5; isu3 40.6,39.1
kum1 38.75,37.45; kum2 38.05,37.3; kum3 37.5,37.45
gur1 37.1,37.25; sam2 36.95,36.85
kar1 38.6,37.1; kar2 38.5,36.6; kar3 37.95,36.42; kar4 37.4,36.6
ale1 37.75,35.85; ale2 37.0,35.7; ale3 36.65,35.95; ale4 36.7,36.35
muk1 36.2,35.95; muk2 35.6,35.98
uga1 36.25,35.5; uga2 36.2,35.27; uga3 35.5,35.25
nuh1 37.9,35.2; nuh2 37.2,34.92; nuh3 36.5,35.02
amu1 36.42,34.75; amu2 36.35,34.3; amu3 35.4,34.15; kad1 37.4,34.3; kad2 36.6,33.95
ast1 39.0,36.2; ast2 38.95,35.7; ast3 38.3,35.6
mit1 39.1,37.4; mit2 40.2,37.5; mit3 41.6,37.4; mit4 42.2,36.9; mit5 41.6,36.2; mit6 40.4,35.7
als1 42.0,38.35
ass1 42.7,37.3; ass2 43.9,37.2; ass3 44.6,36.3; ass4 43.95,35.2; ass5 42.9,34.9; ass6 42.4,35.6
han1 42.2,34.1; han2 40.9,34.1
bab1 45.3,34.2; bab2 47.5,32.8; bab3 48.7,30.0; bab4 46.3,30.2; bab5 44.0,31.3; bab6 42.9,32.6
can1 36.7,33.2; can2 36.1,32.2; can3 35.5,31.0; can4 34.7,30.0; can5 33.9,31.5
egy1 33.6,29.0; egy2 32.6,28.1; egy3 30.3,28.1; egy4 29.6,30.2; egy5 29.0,31.7
ura1 44.0,40.6; ura2 45.6,40.3; ura3 46.2,39.0; ura4 45.2,37.5; ura5 44.2,37.75; ura6 43.2,37.95
cyp1 32.0,34.4; cyp2 33.9,34.4; cyp3 34.9,35.75; cyp4 34.3,35.78; cyp5 32.0,35.5
ahh1 20.4,38.0; ahh2 21.2,38.95; ahh3 22.0,39.1; ahh4 22.1,39.75; ahh5 22.75,39.85; ahh6 23.6,39.4; ahh7 25.2,38.1; ahh8 25.3,37.25; ahh9 26.8,37.15; ahh10 26.8,36.65; ahh11 27.75,36.62; ahh12 28.4,36.4; ahh13 28.3,35.7; ahh14 26.5,34.7; ahh15 23.3,34.7; ahh16 21.0,36.6
'''
# Regions, each a ring of corner points.
UNITS='''
Wilusa: mar1 mar2 wil1 wil2 edr2 edr1
Seha: edr1 edr2 wil2 her3 her2 her1 smy2 smy1 sea1
Arzawa: sea1 smy1 smy2 her1 her2 phr1 phr2 phr3 car1 car2 mil6 mil1 mil2 mil3 sam1
Milawata: mil3 mil2 mil1 mil6 mil5 mil4
Lukka: mil5 mil6 car2 car1 pam3 pam2 pam1 luk4 luk3 luk2
Masa: mar2 bos sak1 sak2 sak3 sak4 phr1 her2 her3 wil2 wil1
Pala: sak1 pal1 pal2 pal3 sak2
Kaska: pal2 pal1 kas1 kas2 kas3 kas4 kas5 kas6
Hatti: pal3 pal2 kas6 kas5 kas4 hat1 hat2 hat3 hat4 hat5 hat6
West: sak3 sak2 pal3 hat6 hat5 pit2 pit1
Pitassa: phr3 phr2 phr1 sak4 sak3 pit1 pit2 pit3 pit4
Lower: pit3 pit2 hat5 hat4 low1 low2 low3 low4 low5
Pamphylia: car1 phr3 pit4 pit3 low5 tar3 luk4 pam1 pam2 pam3
Rough: low5 low4 tar1 tar2 tar3
Kizzuwatna: tar2 tar1 low4 low3 low2 low1 kiz1 kiz2 kiz3 kiz4 kiz5 kiz6
Kanesh: hat4 hat3 hat2 upp4 mel1 mel2 kiz2 kiz1 low1
Upper: hat2 hat1 kas4 kas3 upp1 upp2 upp3 upp4
Hayasa: kas3 kas2 azz4 azz3 azz2 azz1 upp2 upp1
Isuwa: upp2 azz1 isu3 isu2 isu1 mel4 upp3
Melid: upp4 upp3 mel4 mel5 mel6 mel2 mel1
Kummuh: mel2 mel6 mel5 kum1 kum2 kum3
Gurgum: kiz2 mel2 kum3 gur1 kiz4 kiz3
Samal: kiz4 gur1 sam2 kiz5
Carchemish: gur1 kum3 kum2 kar1 kar2 kar3 kar4 sam2
Aleppo: kiz5 sam2 kar4 kar3 ale1 ale2 ale3 ale4
Mukish: kiz6 kiz5 ale4 ale3 muk1 muk2
Ugarit: muk2 muk1 uga1 uga2 uga3
Nuhasse: muk1 ale3 ale2 ale1 nuh1 nuh2 nuh3 uga2 uga1
Amurru: uga3 uga2 nuh3 amu1 amu2 amu3
Kadesh: nuh3 nuh2 kad1 kad2 amu2 amu1
Astata: kar3 kar2 ast1 ast2 ast3 ale1
Mitanni: kar2 kar1 mit1 mit2 mit3 mit4 mit5 mit6 ast2 ast1
Alshe: mel4 isu1 isu2 als1 mit3 mit2 mit1 kar1 kum2 kum1 mel5
Assur: mit4 ass1 ass2 ass3 ass4 ass5 ass6 mit5
Hana: ast2 mit6 mit5 ass6 ass5 han1 han2
Babylonia: ass5 ass4 bab1 bab2 bab3 bab4 bab5 bab6 han1
Canaan: amu3 amu2 kad2 can1 can2 can3 can4 can5
Egypt: can5 can4 egy1 egy2 egy3 egy4 egy5
Urartu: azz1 azz2 azz3 ura1 ura2 ura3 ura4 ura5 ura6 als1 isu2 isu3
Cyprus: cyp1 cyp2 cyp3 cyp4 cyp5
Greece: ahh1 ahh2 ahh3 ahh4 ahh5 ahh6 ahh7 ahh8 ahh9 ahh10 ahh11 ahh12 ahh13 ahh14 ahh15 ahh16
'''
# Borders on the Euphrates follow the river itself.
RIVER=[('upp2','upp3'),('upp3','mel4'),('mel4','mel5'),('kum1','mel5'),('kum1','kum2')]
TINTS=['#c4563b','#df9f7f','#c98a35','#b9b56c','#6f9a86','#8c7fae','#b8729a','#d8c06a','#5d92ab','#8fa7c4','#a7b98d']
KEY=[[0,'Hatti','Hatti'],[1,'Vassals and allies of Hatti','Vasallen und Verbündete Hattis'],[2,'Neo-Hittite and Aramaean states','Späthethitische und aramäische Staaten'],
     [3,'Anatolian lands','Anatolische Länder'],[4,'Mitanni','Mittani'],[5,'Assyria','Assyrien'],[7,'Egypt','Ägypten']]
# Name: German name, tint. A name with @ is written without what follows it.
STATES={'Hatti':('Hatti',0),'Kanesh':('Kaneš',0),'Hattush':('Hattuš',3),'Zalpa':('Zalpa',3),'Purushanda':('Purušhanda',3),'Yamhad':('Jamhad',10),'Assur':('Assur',5),
  'Assyria':('Assyrien',5),'Mitanni':('Mittani',4),'Babylonia':('Babylonien',6),'Egypt':('Ägypten',7),'Kizzuwatna':('Kizzuwatna',3),'Kizzuwatna@v':('Kizzuwatna',1),
  'Arzawa':('Arzawa',3),'Mira':('Mira',1),'Seha River Land':('Šeha-Flussland',3),'Seha River Land@v':('Šeha-Flussland',1),'Wilusa':('Wilusa',3),'Wilusa@v':('Wilusa',1),
  'Lukka':('Lukka',3),'Lukka@v':('Lukka',1),'Kaska':('Kaskäer',3),'Hayasa-Azzi':('Hajaša-Azzi',3),'Hayasa-Azzi@v':('Hajaša-Azzi',1),'Isuwa':('Išuwa',3),'Isuwa@v':('Išuwa',1),'Alshe':('Alše',3),
  'Masa':('Maša',3),'Pala':('Pala',3),'Ahhiyawa':('Ahhijawa',8),'Alashiya':('Alašija',9),'Alashiya@v':('Alašija',1),'Ugarit':('Ugarit',9),'Ugarit@v':('Ugarit',1),'Amurru@v':('Amurru',1),'Amurru':('Amurru',9),
  'Aleppo':('Aleppo',1),'Kadesh@v':('Kadesch',1),'Kadesh':('Kadesch',9),'Nuhasse@v':('Nuhašše',1),'Astata':('Aštata',1),'Mitanni@v':('Mittani',1),'Tarhuntassa':('Tarhuntašša',1),'Tarhuntassa@n':('Tarhuntašša',2),
  'Carchemish@v':('Karkemisch',1),'Carchemish':('Karkemisch',2),'Melid':('Melid',2),'Kummuh':('Kummuh',2),'Gurgum':('Gurgum',2),"Sam'al":("Sam'al",2),'Patin':('Pattin',2),'Arpad':('Arpad',2),'Hamath':('Hamath',2),
  'Bit-Adini':('Bit-Adini',2),'Que':('Que',2),'Hilakku':('Hilakku',2),'Tabal':('Tabal',2),'Tuwana':('Tuwana',2),'Phrygia':('Phrygien',3),'Urartu':('Urartu',3)}
EARLY='Babylonia:Babylonia'
LATE='Egypt:Egypt Canaan; Babylonia:Babylonia; Ahhiyawa:Greece Milawata'
FREE='Kaska:Kaska; Masa:Masa; Lukka:Lukka'
SYRIA="Melid:Melid; Kummuh:Kummuh; Gurgum:Gurgum; Sam'al:Samal"
# First year, English and German button, the states with their regions. The first name in a list of regions wins.
PERIODS=[
(-1950,'Hattian towns, Assyrian traders','Hattische Städte, assyrische Händler','Hattush:Hatti; Zalpa:Kaska; Kanesh:Kanesh; Purushanda:Lower; Yamhad:Aleppo Mukish; Assur:Assur; '+EARLY),
(-1750,'Kings Pithana and Anitta','Die Könige Pithana und Anitta','Kanesh:Kanesh Hatti Kaska; Purushanda:Lower; Yamhad:Aleppo Mukish Nuhasse Astata Carchemish Ugarit; Assur:Assur; '+EARLY),
(-1650,'Old Kingdom','Altes Reich','Hatti:Hatti Kanesh Lower West Upper; Pala:Pala; Kaska:Kaska; Arzawa:Arzawa Seha; Isuwa:Isuwa; Yamhad:Aleppo Mukish Nuhasse Astata Carchemish Ugarit; Egypt:Egypt; Assur:Assur; '+EARLY),
(-1595,'Mursili I takes Babylon','Muršili I. nimmt Babylon','Hatti:Hatti Kanesh Lower West Upper Kizzuwatna Gurgum Samal Aleppo Mukish Carchemish Melid; Pala:Pala; Kaska:Kaska; Arzawa:Arzawa Seha; Isuwa:Isuwa; Egypt:Egypt; Assur:Assur; '+EARLY),
(-1560,'Lost lands, Telipinu','Verlorene Länder, Telipinu','Hatti:Hatti Kanesh Lower West Upper; Pala:Pala; Kaska:Kaska; Kizzuwatna:Kizzuwatna; Arzawa:Arzawa Seha; Isuwa:Isuwa; Mitanni:Mitanni Alshe Astata Carchemish Aleppo Mukish; Egypt:Egypt; Assur:Assur; Babylonia:Babylonia Hana'),
(-1450,'Mitanni at its height','Mittani auf der Höhe','Hatti:Hatti Kanesh Lower West Upper; Kaska:Kaska; Pala:Pala; Masa:Masa; Kizzuwatna:Kizzuwatna; Arzawa:Arzawa Seha Pitassa; Wilusa:Wilusa; Lukka:Lukka; Hayasa-Azzi:Hayasa; Isuwa:Isuwa; Mitanni:Mitanni Alshe Astata Carchemish Aleppo Mukish Ugarit Nuhasse Assur Kummuh Samal; Egypt:Egypt Canaan Amurru Kadesh; Babylonia:Babylonia; Ahhiyawa:Greece Milawata; Alashiya:Cyprus'),
(-1380,'Hattusa burned','Hattuša verbrannt','Hatti:Kanesh Upper Melid; Kaska:Kaska Hatti; Pala:Pala; Masa:Masa; Kizzuwatna:Kizzuwatna; Arzawa:Arzawa Seha Pitassa West Lower; Wilusa:Wilusa; Lukka:Lukka; Hayasa-Azzi:Hayasa; Isuwa:Isuwa; Mitanni:Mitanni Alshe Astata Carchemish Aleppo Mukish Nuhasse Assur Kummuh Samal; Ugarit:Ugarit; Amurru:Amurru; Kadesh:Kadesh; Alashiya:Cyprus; '+LATE),
(-1344,'Suppiluliuma I','Šuppiluliuma I.','Hatti:Hatti Kanesh Lower West Upper Pitassa Pamphylia Rough Kizzuwatna Melid Kummuh Gurgum Samal; Carchemish@v:Carchemish; Aleppo:Aleppo Mukish; Astata:Astata; Ugarit@v:Ugarit; Nuhasse@v:Nuhasse; Amurru@v:Amurru; Kadesh@v:Kadesh; Mitanni@v:Mitanni; Alshe:Alshe; Isuwa@v:Isuwa; Hayasa-Azzi@v:Hayasa; Kaska:Kaska; Pala:Pala; Masa:Masa; Lukka:Lukka; Arzawa:Arzawa; Seha River Land:Seha; Wilusa@v:Wilusa; Assyria:Assur; Alashiya:Cyprus; '+LATE),
(-1318,'Greatest extent','Größte Ausdehnung','Hatti:Hatti Kanesh Lower West Upper Pitassa Pamphylia Rough Kizzuwatna Melid Kummuh Gurgum Samal Pala; Carchemish@v:Carchemish; Aleppo:Aleppo Mukish; Astata:Astata; Ugarit@v:Ugarit; Nuhasse@v:Nuhasse; Amurru@v:Amurru; Kadesh@v:Kadesh; Mitanni@v:Mitanni; Alshe:Alshe; Isuwa@v:Isuwa; Hayasa-Azzi@v:Hayasa; Kaska:Kaska; Masa:Masa; Lukka@v:Lukka; Mira:Arzawa; Seha River Land@v:Seha; Wilusa@v:Wilusa; Assyria:Assur; Alashiya:Cyprus; '+LATE),
(-1264,'Peace with Egypt, Assyria grows','Friede mit Ägypten, Assyrien wächst','Hatti:Hatti Kanesh Lower West Upper Pitassa Kizzuwatna Melid Kummuh Gurgum Samal Pala; Tarhuntassa:Pamphylia Rough; Carchemish@v:Carchemish; Aleppo:Aleppo Mukish; Astata:Astata; Ugarit@v:Ugarit; Nuhasse@v:Nuhasse; Amurru@v:Amurru; Kadesh@v:Kadesh; Isuwa@v:Isuwa; Hayasa-Azzi:Hayasa; Kaska:Kaska; Masa:Masa; Lukka:Lukka; Mira:Arzawa; Seha River Land@v:Seha; Wilusa@v:Wilusa; Assyria:Assur Mitanni Alshe Hana; Alashiya:Cyprus; '+LATE),
(-1230,'Tudhaliya IV','Tudhalija IV.','Hatti:Hatti Kanesh Lower West Upper Pitassa Kizzuwatna Melid Kummuh Gurgum Samal Pala; Tarhuntassa:Pamphylia Rough; Carchemish@v:Carchemish; Aleppo:Aleppo Mukish; Astata:Astata; Ugarit@v:Ugarit; Nuhasse@v:Nuhasse; Amurru@v:Amurru; Kadesh@v:Kadesh; Hayasa-Azzi:Hayasa; Kaska:Kaska; Masa:Masa; Lukka@v:Lukka; Mira:Arzawa Milawata; Seha River Land@v:Seha; Wilusa@v:Wilusa; Assyria:Assur Mitanni Alshe Hana Isuwa; Alashiya@v:Cyprus; Egypt:Egypt Canaan; Babylonia:Babylonia; Ahhiyawa:Greece'),
(-1180,'After the collapse','Nach dem Zusammenbruch','Carchemish:Carchemish Kummuh Gurgum Melid Samal Astata; Tarhuntassa@n:Lower Rough Pamphylia; Kaska:Kaska Hatti Upper; Assyria:Assur Mitanni Alshe; Babylonia:Babylonia Hana; Egypt:Egypt'),
(-950,'Neo-Hittite kingdoms','Späthethitische Königreiche',SYRIA+'; Carchemish:Carchemish; Bit-Adini:Astata; Arpad:Aleppo; Patin:Mukish; Hamath:Nuhasse Kadesh Ugarit; Que:Kizzuwatna; Hilakku:Rough; Tabal:Kanesh; Tuwana:Lower; Phrygia:West Masa; Kaska:Kaska; Assyria:Assur; Babylonia:Babylonia; Egypt:Egypt'),
(-856,'Shalmaneser III, Urartu','Salmanassar III., Urartu',SYRIA+'; Carchemish:Carchemish; Arpad:Aleppo; Patin:Mukish; Hamath:Nuhasse Kadesh Ugarit; Que:Kizzuwatna; Hilakku:Rough; Tabal:Kanesh; Tuwana:Lower; Phrygia:West Masa Hatti Pitassa; Kaska:Kaska; Urartu:Urartu; Assyria:Assur Mitanni Alshe Astata Hana; Babylonia:Babylonia; Egypt:Egypt'),
(-738,'Tiglath-Pileser III','Tiglatpileser III.',SYRIA+'; Carchemish:Carchemish; Hamath:Nuhasse Kadesh; Que:Kizzuwatna; Hilakku:Rough; Tabal:Kanesh; Tuwana:Lower; Phrygia:West Masa Hatti Pitassa; Kaska:Kaska Upper; Urartu:Urartu Isuwa Hayasa; Assyria:Assur Mitanni Alshe Astata Hana Aleppo Mukish Ugarit Amurru; Babylonia:Babylonia; Egypt:Egypt'),
(-708,'Provinces of Assyria','Provinzen Assyriens','Hilakku:Rough; Tabal:Kanesh; Tuwana:Lower; Phrygia:West Masa Hatti Pitassa; Kaska:Kaska Upper; Urartu:Urartu Isuwa Hayasa; Assyria:Assur Mitanni Alshe Astata Hana Aleppo Mukish Ugarit Amurru Carchemish Kummuh Gurgum Samal Melid Kizzuwatna Nuhasse Kadesh Babylonia; Egypt:Egypt')]
LAST=-700
# Regions and peoples written small.
LANDS='''Upper Land|Oberes Land|37.4,39.85
Lower Land|Unteres Land|33.6,38.0
Luwians|Luwier|31.6,38.4
Hurrians|Hurriter|40.8,37.0
Pontic Mountains|Pontisches Gebirge|36.9,41.05
Taurus|Taurus|34.0,37.1
Cilicia|Kilikien|35.4,36.95
Canaan|Kanaan|35.3,32.2
Nairi lands|Nairi-Länder|42.9,38.7'''
# Rank, English name | German name if it differs | position | kind | first and last year.
TOWNS='''0|Hattusa|Hattuša|34.6153,40.0199|c
0|Carchemish|Karkemisch|38.0156,36.8294|c
0|Babylon||44.42,32.54|c
0|Memphis||31.255,29.85|c
0|Assur||43.26,35.456|c
0|Troy (Wilusa)|Troja (Wilusa)|26.239,39.9575|c|-3000|-950
0|Mycenae|Mykene|22.756,37.7308|f|-1950|-1100
1|Kanesh (Nesa)|Kaneš (Neša)|35.6353,38.8508|c|-2500|-1180
1|Aleppo||37.1625,36.1992|c
1|Kadesh|Kadesch|36.519,34.556|f
1|Ugarit||35.782,35.602|c|-2000|-1185
1|Apasa (Ephesus)|Apaša (Ephesos)|27.366,37.951|c
1|Millawanda (Miletus)|Millawanda (Milet)|27.278,37.53|c
1|Sapinuwa|Šapinuwa|35.235,40.255|c|-1600|-1200
1|Nineveh|Ninive|43.153,36.36|c
1|Pi-Ramesses|Pi-Ramesse|31.822,30.799|c|-1290|-1070
1|Tushpa|Tušpa|43.338,38.503|f|-840|-600
1|Gordion||31.99,39.65|c
1|Hamath||36.749,35.136|c
1|Melid (Arslantepe)||38.3611,38.3818|c
1|Knossos||25.163,35.298|c
2|Alaca Höyük||34.695,40.2344|c
2|Yazılıkaya||34.6326,40.0254|c|-1500|-1200
2|Sarissa (Kuşaklı)|Šarišša (Kuşaklı)|36.91,39.309|c|-1550|-1190
2|Tapikka (Maşat)||35.76,40.12|c|-1450|-1200
2|Ankuwa (Alişar)||35.261,39.606|c
2|Nerik (Oymaağaç)||35.423,41.207|c
2|Samuha (Kayalıpınar)|Šamuha (Kayalıpınar)|36.53,39.63|c|-1900|-1200
2|Purushanda (Acemhöyük)|Purušhanda (Acemhöyük)|33.84,38.41|c|-2300|-1700
2|Alalakh|Alalach|36.3846,36.2378|c|-2200|-1190
2|Emar|Emar|38.018,35.988|c|-2300|-1187
2|Tarsus||34.8956,36.914|c
2|Tuwanuwa (Tyana)||34.611,37.848|c
2|Beycesultan||29.7,38.254|c
2|Sam'al (Zincirli)||36.6785,37.1036|c|-920|-600
2|Marqas (Maraş)||36.93,37.585|c|-1000|-600
2|Samsat (Kummuh)||38.481,37.58|c|-1000|-600
2|Kunulua (Tell Tayinat)||36.3764,36.248|c|-1100|-600
2|Arpad (Tell Rifaat)||37.096,36.473|c|-950|-600
2|Harran||39.032,36.864|c
2|Washukanni?|Waššukanni?|40.071,36.8264|c|-1500|-1250
2|Enkomi||33.888,35.158|c|-1650|-1100
2|Byblos||35.6456,34.1233|c
2|Thebes|Theben|23.319,38.319|c
2|Lazpa (Lesbos)||26.55,39.1|c|-1400|-1200
3|Karatepe||36.247,37.2967|f|-730|-680
3|Eflatun Pınar||31.6744,37.8253|c|-1300|-1200
3|Karabel||27.504,38.329|c|-1250|-1200
3|Sirkeli||35.7514,37.0044|c
3|Fraktin||35.632,38.28|c|-1270|-1200
3|İvriz||34.173,37.409|c|-740|-600
3|Kızıldağ||33.09,37.36|c|-1200|-700
3|Yalburt||32.03,38.47|c|-1240|-1200
3|Tell Halaf (Guzana)||40.04,36.8265|c|-950|-600
3|Gavurkale||32.53,39.55|c|-1300|-1200
3|İnandıktepe||33.55,40.46|c|-1650|-1400
3|Hupisna (Ereğli)||34.05,37.51|c
3|Kilise Tepe||33.55,36.5|c'''

def parts(g,kind='Polygon'):return [p for p in getattr(g,'geoms',[g]) if p.geom_type==kind and not p.is_empty]
def pack(points,unit):
    """Longitude and latitude as whole steps from the previous point."""
    out,x,y=[],0,0
    for a,b,*_ in points:
        a,b=round(a*unit),round(b*unit)
        if out and (a,b)==(x,y):continue
        out+=[a-x,b-y];x,y=a,b
    return out
def rings(g,tolerance,unit,least):
    return [pack(r.coords,unit) for p in parts(g.simplify(tolerance)) if p.area>least for r in [p.exterior,*(i for i in p.interiors if Polygon(i).area>least)]]
def natural(points,seed):
    """Bends a border a little, always in the same way, and rounds it."""
    chance=random.Random(seed)
    for part in (.1,.09,.08):
        out=[points[0]]
        for a,b in zip(points,points[1:]):
            by=chance.uniform(-part,part)
            out+=[((a[0]+b[0])/2-(b[1]-a[1])*by,(a[1]+b[1])/2+(b[0]-a[0])*by),b]
        points=out
    points=np.array(points)
    for _ in range(3):
        a,b=points[:-1],points[1:]
        points=np.vstack([points[:1],np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2)[1:-1],points[-1:]])
    return [tuple(p) for p in points]

def regions(river,corners=NODES,rings=UNITS,banks=RIVER):
    nodes={name:tuple(map(float,at.split(','))) for name,at in (n.split() for l in corners.strip().splitlines() for n in l.split('; '))}
    # The corners on the river move to its bank.
    for name in {n for pair in banks for n in pair}:nodes[name]=river.interpolate(river.project(Point(nodes[name]))).coords[0]
    units={name:ring.split() for name,ring in (l.split(': ') for l in rings.strip().splitlines())}
    ways=collections.defaultdict(set)
    for ring in units.values():
        for a,b in zip(ring,ring[1:]+ring[:1]):ways[a].add(b);ways[b].add(a)
    along={frozenset(p) for p in banks}
    # A corner where only two borders meet is a bend, unless the river starts there.
    fixed={n for n,to in ways.items() if len(to)>2 or any(frozenset((n,t)) in along for t in to)}
    for ring in units.values():
        if not fixed&set(ring):fixed.add(ring[0])
    lines,done=[],set()
    for start in sorted(fixed):
        for step in sorted(ways[start]):
            if frozenset((start,step)) in done:continue
            chain=[start,step];done.add(frozenset(chain))
            while chain[-1] not in fixed:
                chain.append(next(n for n in ways[chain[-1]] if n!=chain[-2]));done.add(frozenset(chain[-2:]))
            if len(chain)==2 and frozenset(chain) in along:
                a,b=(river.project(Point(nodes[n])) for n in chain)
                lines.append(LineString([nodes[start],*substring(river,a,b).coords[1:-1],nodes[step]]))
            else:lines.append(LineString(natural([nodes[n] for n in chain],start+step)))
    faces=list(polygonize(unary_union(lines)))
    out={}
    for name,ring in units.items():
        raw=Polygon([nodes[n] for n in ring])
        assert raw.is_valid,name
        inside=[f for f in faces if f.intersection(raw).area>f.area*.5]
        assert inside,name
        out[name]=unary_union(inside)
        assert .8<out[name].area/raw.area<1.25,(name,out[name].area/raw.area)
    return out

def save(name,data):
    out=root/'public/hittites';out.mkdir(exist_ok=True)
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/(name+'.json')).write_text(text+'\n')
    print(name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')

if __name__=='__main__':
    load=lambda name:json.load(open(Path(sys.argv[1])/name))['features']
    land=unary_union([shape(f['geometry']).buffer(0).intersection(WINDOW) for f in load('ne_10m_land.geojson')])
    # Thrace and Gallipoli lie beyond the straits.
    land=land.difference(Polygon([(25.9,40.02),(26.17,40.03),(26.36,40.12),(26.42,40.21),(26.75,40.41),(27.3,40.72),(28.9,40.95),(29.03,41.05),(29.15,41.3),(29.0,42),(25.5,42)]))
    streams=[shape(f['geometry']) for f in load('ne_10m_rivers_lake_centerlines.geojson') if f['properties'].get('name') in ('Euphrates','Firat')]
    river=max(parts(shapely.line_merge(unary_union(streams).intersection(box(38,36,39.5,40))),'LineString'),key=lambda l:l.length)
    spots=[Point(*map(float,l.split('|')[3].split(','))) for l in TOWNS.splitlines()]
    units=course(sys.argv[1],regions(river),WINDOW.bounds,.9,24,spots)
    names=list(STATES);states=[];places={};found=[]
    for i,(first,_,_,text) in enumerate(PERIODS):
        last=PERIODS[i+1][0]-1 if i+1<len(PERIODS) else LAST
        given=[(name,tuple(sorted(lands.split()))) for name,lands in (s.split(':') for s in text.split('; '))]
        every=[l for _,lands in given for l in lands]
        assert len(every)==len(set(every)),(first,[l for l in every if every.count(l)>1])
        for name,lands in given:
            old=next((f for f in found if f[:2]==[name,lands] and f[3]==first-1),None)
            if old:old[3]=last
            else:found.append([name,lands,first,last])
    # The same name lies elsewhere when its lands change, so each extent is a state of its own.
    shapes={False:[],True:[]}
    for name,lands,first,last in found:
        key=(name,lands)
        area=unary_union([units[l] for l in lands]).buffer(1e-7)
        near=area.intersection(land)
        if key not in places:
            whole=max(parts(near),key=lambda p:p.area)
            spot=shapely.maximum_inscribed_circle(whole.simplify(.02),tolerance=.05).coords[0]
            if name=='Hatti':spot=(34.3,39.45) if 'Hatti' in lands else spot
            if name=='Egypt':spot=(31.1,30.3)
            places[key]=len(states)
            states.append([name.split('@')[0],STATES[name][0],round(spot[0],2),round(spot[1],2),STATES[name][1]])
        for fine in shapes:
            shapes[fine].append([places[key],0,rings(near,.0012,10000,.00002) if fine else rings(near,.008,1000,.0008),first,last])
    towns=[]
    for line in TOWNS.splitlines():
        rank,en,de,where,kind,*time=line.split('|')
        towns.append([int(rank),*map(float,where.split(',')),en,de or en,kind,*map(int,time)])
    towns.sort(key=lambda t:t[0])
    save('map',dict(tints=TINTS,own=4,key=KEY,periods=[[f,en,de] for f,en,de,_ in PERIODS],states=states,shapes=shapes[False],
        lands=[[en,de,*map(float,at.split(','))] for en,de,at in (l.split('|') for l in LANDS.splitlines())],places=towns))
    save('detail',dict(shapes=shapes[True]))
