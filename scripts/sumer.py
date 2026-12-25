#!/usr/bin/env python3
"""Build the lands, the old Gulf coast, old rivers and further sites of Mesopotamia, 3300 to 539 BCE, in public/sumer.
Needs NumPy, SciPy, scikit-image, Pillow, rasterio and Shapely.

Usage: python3 scripts/sumer.py LAND RIVERS TILES ANE AWMC
  LAND    ne_10m_land.geojson and RIVERS ne_10m_rivers_lake_centerlines.geojson from Natural Earth (public domain)
  TILES   Terrain Tiles of zoom 7 as X-Y.png for 28.5-55 E and 23-42 N, https://registry.opendata.aws/terrain-tiles/
  ANE     folder with ANE.kmz and "ANE Waters.kmz", unpacked as a/doc.kml and w/doc.kml: O. Pedersén, ANE Site
          Placemarks for Google Earth, https://doi.org/10.5281/zenodo.6384045 (CC BY 4.0)
  AWMC    a clone of https://github.com/AWMC/geodata (ODbL), for the canals

No open data hold the borders of these states and no ancient text draws them. What is known is which towns a king
held. So every town of UNITS gets the land from which it is nearest on foot: hills, desert and large rivers count as
extra distance, and each town reaches only so far. A state is the land of its towns, as listed in PERIODS. A + behind
the name of a state adds the steppe around, which only large kingdoms claimed. Run scripts/mesopotamia.py first.
"""
import collections,json,math,re,sys,unicodedata,xml.etree.ElementTree as ET
from pathlib import Path
import numpy as np
import shapely
from PIL import Image
from rasterio.features import rasterize,shapes
from rasterio.transform import from_origin
from scipy import ndimage as nd
from shapely.geometry import LineString,Point,Polygon,box,shape
from shapely.ops import unary_union
from skimage.graph import MCP_Geometric

landfile,riverfile,tiles,ane,awmc=map(Path,sys.argv[1:6])
root=Path(__file__).resolve().parents[1]
W,S,E,N,STEP=28.8,23.6,54.8,41.4,.01
# Town: longitude,latitude and how far its land reaches, in kilometres over easy ground.
UNITS='''Ur 46.10,30.96 45; Eridu 45.996,30.817 30; Uruk 45.64,31.32 48; Larsa 45.86,31.285 35; Badtibira 46.004,31.382 25; Umma 45.87,31.66 32; Zabalam 45.875,31.745 25
Girsu 46.178,31.56 35; Lagash 46.41,31.41 32; Nigin 46.49,31.37 30; Guabba 46.75,31.3 30; Adab 45.624,31.951 32; Shuruppak 45.51,31.778 30; Nippur 45.234,32.127 38; Isin 45.269,31.885 38; Kisurra 45.48,31.838 25
Mashkan 45.24,32.4 34; Irisagrig 45.55,32.42 40; Marad 44.783,32.095 42; Dilbat 44.466,32.296 35; Borsippa 44.342,32.392 35; Babylon 44.42,32.54 35; Kish 44.6,32.55 35; Kutha 44.613,32.76 32; Jemdet 44.78,32.72 32
Sippar 44.255,33.06 38; Akkad 44.70,33.17 38; Malgium 45.05,32.95 40; Kurigalzu 44.2,33.355 38; Rapiqum 43.65,33.4 45; Eshnunna 44.728,33.484 42; Tutub 44.56,33.35 28; Meturan 45.06,34.2 50; Der 45.93,33.12 60; Marsh 47.2,31.2 55; Sealand 47.0,30.75 45
Hit 42.83,33.64 45; Ana 41.98,34.47 45; Haradum 41.587,34.461 40; Mari 40.889,34.55 48; Terqa 40.568,34.923 45; Katlimmu 40.74,35.642 48; Tuttul 39.047,35.958 48; Emar 38.1,36.0 42; Barsip 38.12,36.674 35; Carchemish 38.016,36.83 35; Samsat 38.481,37.58 40; Melid 38.361,38.382 50
Assur 43.26,35.456 48; Nineveh 43.153,36.36 50; Kalhu 43.33,36.1 35; Arbela 44.009,36.191 48; Arrapha 44.396,35.47 55; Shusharra 44.95,36.2 40; Hatra 42.72,35.59 45; Karana 42.3,36.3 45; Dohuk 43.0,36.95 45
Leilan 41.505,36.957 42; Nasibina 41.215,37.07 30; Urkesh 40.997,37.057 32; Nagar 41.058,36.667 38; Nabada 40.58,36.74 35; Guzana 40.04,36.827 40; Chuera 39.5,36.645 38; Harran 39.031,36.863 45; Mardin 40.7,37.35 35; Tushhan 40.79,37.79 45; Amida 40.23,37.92 45; Shubria 41.4,38.3 50
Aleppo 37.163,36.199 45; Ebla 36.8,35.8 40; Hamath 36.749,35.136 42; Qatna 36.866,34.835 42; Alalakh 36.385,36.238 35; Ugarit 35.782,35.602 35; Simirra 35.95,34.65 35; Damascus 36.3,33.51 55; Tadmor 38.268,34.551 50; Tyre 35.2,33.27 32; Sidon 35.4,33.6 30; Byblos 35.65,34.12 30
Megiddo 35.18,32.58 35; Samaria 35.19,32.28 30; Judah 35.23,31.78 28; Judah2 35.1,31.5 28; Philistia 34.55,31.65 32; Ammon 35.93,31.95 30; Moab 35.75,31.45 30; Edom 35.55,30.7 40; Negev 34.4,30.9 50
Samal 36.68,37.1 30; Gurgum 36.93,37.585 40; Que 35.35,37.0 50; Hilakku 33.95,36.45 45; Tabal 35.6,38.6 75; Tilgarimmu 37.0,38.35 45; Urartu 43.34,38.5 85; Urartu2 44.6,39.3 85; Alzi 39.6,38.55 60
Musasir 44.6,36.75 40; Hasanlu 45.46,37.0 50; Mannea 46.4,36.5 60; Lullubum 45.5,35.55 50; Simurrum 45.55,34.9 45; Gutium 46.4,34.4 50; Harhar 47.43,34.39 55; Ecbatana 48.517,34.805 80; Zikirtu 47.3,37.4 70
Susa 48.25,32.19 55; Untash 48.522,32.008 38; Huhnur 49.6,31.35 60; Awan 47.5,33.2 60; Shimashki 48.9,33.3 75; Izeh 50.0,31.95 55; Anshan 52.41,30.01 105; Liyan 50.9,28.95 60; Ulai 48.4,31.2 50
Delta 31.0,31.0 95; Delta2 32.0,30.8 60; Memphis 31.25,29.85 40; Faiyum 30.8,29.3 40; Hermopolis 30.8,27.8 45; Asyut 31.2,27.1 40; Abydos 31.95,26.2 40; Thebes 32.65,25.7 40; Aswan 32.9,24.4 45; Sinai 33.6,31.0 40
Steppe 41.9,35.6 60; Tharthar 43.05,34.6 60
Kition 33.63,34.92 60; Paphos 32.42,34.76 60; Soloi 32.9,35.1 60; Tayma 38.55,27.63 60; Dumah 39.87,29.81 60; Dedan 37.95,26.63 50'''
# Groups of towns, for the lists below.
SOUTH='Ur Eridu Uruk Larsa Badtibira Umma Zabalam Girsu Lagash Nigin Guabba Adab Shuruppak Nippur Isin Kisurra Mashkan Irisagrig'
NORTH='Marad Dilbat Borsippa Babylon Kish Kutha Jemdet Sippar Akkad Malgium Kurigalzu'
DIYALA='Eshnunna Tutub Meturan'
JAZIRA='Leilan Nasibina Urkesh Nagar Nabada Guzana Chuera'
EUPHRATES='Haradum Mari Terqa Katlimmu Tuttul'
CORE='Assur Nineveh Kalhu Arbela Karana Hatra Dohuk'
WEST='Emar Barsip Carchemish Samsat'
SYRIA='Aleppo Ebla Hamath Qatna Alalakh Ugarit Simirra Damascus Tadmor'
LEVANT='Tyre Sidon Byblos Megiddo Samaria Judah Judah2 Philistia Ammon Moab Edom'
EGYPT='Delta Delta2 Memphis Faiyum Hermopolis Asyut Abydos Thebes Aswan'
ELAM='Susa Untash Ulai Huhnur Izeh Awan Shimashki Anshan Liyan'
# First year, English and German button, and the states with their towns. A ~ marks land that only obeyed or paid.
PERIODS=[
(-3300,'Uruk and the first cities','Uruk und die ersten Städte',f'Uruk culture:{SOUTH} {NORTH} {DIYALA}; Susiana:Susa Untash; Nagar:Nagar Nabada; Uruk settlements:Emar Tuttul Barsip'),
(-2900,'Early city-states','Frühe Stadtstaaten','Kish:Kish Babylon Borsippa Dilbat Kutha Jemdet Sippar Marad; Nippur:Nippur Isin; Shuruppak:Shuruppak Kisurra; Adab:Adab; Umma:Umma Zabalam; Lagash:Girsu Lagash Nigin Guabba; Uruk:Uruk Larsa Badtibira; Ur:Ur Eridu; Eshnunna:Eshnunna Tutub; Akshak:Akkad; Mari:Mari Terqa; Nagar:Nagar Nabada; Urkesh:Urkesh; Assur:Assur; Nineveh:Nineveh Kalhu; Elam:Susa Untash'),
(-2500,'City-states at war','Stadtstaaten im Krieg','Kish:Kish Babylon Borsippa Dilbat Kutha Jemdet Sippar Marad; Akshak:Akkad; Nippur:Nippur; Isin:Isin; Shuruppak:Shuruppak Kisurra; Adab:Adab; Umma:Umma Zabalam; Lagash:Girsu Lagash Nigin Guabba; Uruk:Uruk Larsa Badtibira; Ur:Ur Eridu; Eshnunna:Eshnunna Tutub; Der:Der; Mari:Mari Terqa Haradum Katlimmu; Tuttul:Tuttul; Nagar:Nagar Nabada Leilan; Urkesh:Urkesh; Harran:Harran Chuera; Assur:Assur; Nineveh:Nineveh Kalhu; Ebla:Ebla Aleppo Hamath Carchemish Emar Alalakh; Elam:Susa Untash Awan'),
(-2345,'Lugalzagesi of Uruk','Lugalzagesi von Uruk','Uruk:Uruk Larsa Ur Eridu Umma Zabalam Adab Shuruppak Kisurra Nippur Isin Badtibira Lagash Nigin; Lagash:Girsu Guabba; Kish:Kish Babylon Borsippa Dilbat Kutha Jemdet Sippar Marad; Akshak:Akkad; Eshnunna:Eshnunna Tutub; Der:Der; Mari:Mari Terqa Haradum Katlimmu; Tuttul:Tuttul; Nagar:Nagar Nabada Leilan; Urkesh:Urkesh; Harran:Harran Chuera; Assur:Assur; Nineveh:Nineveh Kalhu; Ebla:Ebla Aleppo Hamath Carchemish Emar Alalakh; Elam:Susa Untash Awan'),
(-2334,'Sargon founds Akkad','Sargon gründet Akkad',f'Akkad:{SOUTH} {NORTH} {DIYALA} Der Rapiqum; Akkad~:Mari Terqa Haradum Hit Ana Tuttul Susa Untash; Nagar:Nagar Nabada Leilan; Urkesh:Urkesh; Harran:Harran Chuera; Assur:Assur; Nineveh:Nineveh Kalhu; Ebla:Ebla Aleppo Hamath Carchemish Emar Alalakh; Awan:Awan; Lullubum:Lullubum; Gutium:Gutium'),
(-2254,'Naram-Sin, height of Akkad','Naram-Sin, Höhepunkt Akkads',f'Akkad+:{SOUTH} {NORTH} {DIYALA} Der Rapiqum Hit Ana Haradum Mari Terqa Katlimmu Tuttul Nagar Nabada Leilan Chuera Assur Nineveh Kalhu Arbela Arrapha Karana Hatra Susa Untash Ulai; Akkad~:Simurrum Shusharra; Urkesh:Urkesh; Harran:Harran; Awan:Awan; Lullubum:Lullubum; Gutium:Gutium; Shimashki:Shimashki'),
(-2192,'Gutians, Gudea of Lagash','Gutäer, Gudea von Lagasch','Akkad:Akkad Tutub Eshnunna Kutha Jemdet Sippar Kish; Gutium:Gutium Simurrum; Gutium~:Adab Umma Zabalam Irisagrig; Lagash:Girsu Lagash Nigin Guabba Badtibira; Uruk:Uruk Larsa; Ur:Ur Eridu; Elam:Susa Untash Awan; Mari:Mari Terqa Haradum; Urkesh:Urkesh Nagar Nabada Leilan; Assur:Assur; Nineveh:Nineveh Kalhu; Lullubum:Lullubum; Shimashki:Shimashki; Anshan:Anshan'),
(-2112,'Ur-Namma, Third Dynasty of Ur','Ur-Namma, Dritte Dynastie von Ur',f'Ur:{SOUTH} {NORTH} {DIYALA}; Elam:Susa Untash Awan; Der:Der; Mari:Mari Terqa Haradum; Urkesh:Urkesh Nagar Nabada Leilan; Simurrum:Simurrum; Assur:Assur; Nineveh:Nineveh Kalhu; Lullubum:Lullubum; Gutium:Gutium; Shimashki:Shimashki; Anshan:Anshan'),
(-2060,'Shulgi, height of the state of Ur','Schulgi, Höhepunkt des Reichs von Ur',f'Ur:{SOUTH} {NORTH} {DIYALA} Der Susa Untash Rapiqum; Ur~:Assur Kalhu Arbela Arrapha Shusharra Simurrum Awan Huhnur; Mari:Mari Terqa Haradum; Urkesh:Urkesh Nagar Nabada Leilan; Nineveh:Nineveh; Lullubum:Lullubum; Shimashki:Shimashki; Anshan:Anshan'),
(-2017,'Isin follows Ur','Isin folgt auf Ur',f'Isin:{SOUTH} Marad Dilbat Borsippa Babylon Kish Kutha Jemdet Sippar; Eshnunna:Eshnunna Tutub Akkad; Der:Der Malgium; Meturan:Meturan; Mari:Mari Terqa Haradum; Assur:Assur Kalhu; Nineveh:Nineveh; Arrapha:Arrapha; Simurrum:Simurrum; Elam:Susa Untash Awan Shimashki Huhnur; Anshan:Anshan; Urkesh:Urkesh Nagar Nabada'),
(-1932,'Larsa against Isin','Larsa gegen Isin','Larsa:Larsa Ur Eridu Badtibira Girsu Lagash Nigin Guabba Umma Zabalam; Isin:Isin Nippur Kisurra Shuruppak Adab Marad; Uruk:Uruk; Mashkan-shapir:Mashkan Irisagrig; Kish:Kish Kutha Jemdet; Babylon:Babylon Borsippa Dilbat; Sippar:Sippar; Malgium:Malgium; Eshnunna:Eshnunna Tutub Akkad Meturan; Der:Der; Mari:Mari Terqa; Assur:Assur Kalhu; Nineveh:Nineveh; Arrapha:Arrapha; Simurrum:Simurrum; Elam:Susa Untash Awan Shimashki Huhnur Anshan; Yamhad:Aleppo Emar'),
(-1880,'First kings of Babylon','Erste Könige von Babylon','Babylon:Babylon Kish Borsippa Dilbat Sippar Kutha Jemdet Marad; Larsa:Larsa Ur Eridu Badtibira Girsu Lagash Nigin Guabba Umma Zabalam Adab Mashkan Irisagrig Nippur; Isin:Isin Kisurra Shuruppak; Uruk:Uruk; Malgium:Malgium; Eshnunna:Eshnunna Tutub Akkad Meturan Rapiqum Kurigalzu; Der:Der; Mari:Mari Terqa Katlimmu Haradum Tuttul; Assur:Assur Kalhu; Nineveh:Nineveh; Arrapha:Arrapha; Elam:Susa Untash Awan Shimashki Huhnur Anshan; Yamhad:Aleppo Emar Ebla Alalakh; Qatna:Qatna Hamath'),
(-1793,'Shamshi-Adad, Rim-Sin, Hammurabi','Schamschi-Adad, Rim-Sin, Hammurabi',f'Upper Mesopotamia+:{CORE} Shusharra Arrapha {JAZIRA} {EUPHRATES}; Eshnunna:Eshnunna Tutub Akkad Meturan Rapiqum Kurigalzu; Babylon:Babylon Kish Borsippa Dilbat Sippar Kutha Jemdet Marad; Larsa:{SOUTH}; Malgium:Malgium; Der:Der; Elam:{ELAM}; Yamhad:Aleppo Emar Ebla Alalakh Carchemish Ugarit; Qatna:Qatna Hamath Tadmor'),
(-1775,'Zimri-Lim of Mari','Zimri-Lim von Mari',f'Mari:Mari Terqa Haradum Katlimmu Tuttul Ana; Mari~:Nagar Nabada Guzana Leilan; Assur:Assur Kalhu Nineveh; Andarig:Karana Hatra; Eshnunna:Eshnunna Tutub Akkad Meturan Rapiqum Kurigalzu; Babylon:Babylon Kish Borsippa Dilbat Sippar Kutha Jemdet Marad; Larsa:{SOUTH}; Malgium:Malgium; Der:Der; Elam:{ELAM}; Yamhad:Aleppo Emar Ebla Alalakh Ugarit; Carchemish:Carchemish; Qatna:Qatna Hamath Tadmor'),
(-1759,'Empire of Hammurabi','Reich Hammurabis',f'Babylon+:{SOUTH} {NORTH} {DIYALA} Rapiqum Hit Ana Haradum Mari Terqa; Babylon~:Assur Kalhu Nineveh; Der:Der; Elam:{ELAM}; Yamhad:Aleppo Emar Ebla Alalakh Tuttul Ugarit; Carchemish:Carchemish; Qatna:Qatna Hamath Tadmor'),
(-1732,'Sealand and Hana break away','Meerland und Hana fallen ab',f'Babylon:{NORTH} Rapiqum Hit Haradum; Sealand:{SOUTH} Marsh Sealand; Hana:Mari Terqa Katlimmu; Eshnunna:Eshnunna Tutub Meturan; Assur:Assur Kalhu; Nineveh:Nineveh; Elam:{ELAM}; Yamhad:Aleppo Emar Ebla Alalakh Tuttul Ugarit Barsip; Carchemish:Carchemish; Qatna:Qatna Hamath Tadmor'),
(-1595,'Kassites and Mitanni appear','Kassiten und Mittani treten auf',f'Babylonia:{NORTH} {DIYALA} Rapiqum Hit; Sealand:{SOUTH} Marsh Sealand; Hana:Mari Terqa Haradum; Mitanni:{JAZIRA} Harran Katlimmu; Assur:Assur Kalhu; Nineveh:Nineveh; Arrapha:Arrapha; Elam:{ELAM}'),
(-1475,'Kassite Babylonia and Mitanni','Kassitisches Babylonien und Mittani',f'Babylonia+:{SOUTH} {NORTH} {DIYALA} Der Rapiqum Hit Ana Haradum Marsh Sealand; Mitanni+:{JAZIRA} Harran Mardin Tushhan Katlimmu Terqa Mari Tuttul {WEST} Aleppo Alalakh Ebla {CORE} Arrapha; Elam+:{ELAM}'),
(-1353,'Assyria rises again','Assyrien steigt wieder auf',f'Assyria:{CORE} Arrapha; Babylonia+:{SOUTH} {NORTH} {DIYALA} Der Rapiqum Hit Ana Haradum Marsh Sealand; Mitanni@:{JAZIRA} Harran Mardin Tushhan Katlimmu; Hatti:{WEST} Aleppo Alalakh Tuttul Ugarit; Elam+:{ELAM}'),
(-1263,'Assyria takes Mitanni','Assyrien nimmt Mittani ein',f'Assyria+:{CORE} Arrapha {JAZIRA} Harran Mardin Tushhan Katlimmu; Babylonia+:{SOUTH} {NORTH} {DIYALA} Der Rapiqum Hit Ana Haradum Marsh Sealand; Hatti:{WEST} Aleppo Alalakh Tuttul Ugarit; Elam+:{ELAM}'),
(-1225,'Tukulti-Ninurta I in Babylon','Tukulti-Ninurta I. in Babylon',f'Assyria+:{CORE} Arrapha {JAZIRA} Harran Mardin Tushhan Amida Katlimmu Terqa Mari; Assyria~:{SOUTH} {NORTH} {DIYALA} Rapiqum Hit Ana Haradum Marsh Sealand; Hatti:{WEST} Aleppo Alalakh Tuttul Ugarit; Elam+:{ELAM} Der'),
(-1192,'Last Kassites, attack of Elam','Letzte Kassiten, Angriff Elams',f'Assyria:{CORE} Arrapha Leilan Nasibina Nagar Nabada Katlimmu; Babylonia+:{SOUTH} {NORTH} {DIYALA} Rapiqum Hit Ana Haradum Marsh Sealand; Elam+:{ELAM} Der'),
(-1112,'Tiglath-pileser I','Tiglatpileser I.',f'Assyria+:{CORE} Arrapha {JAZIRA} Harran Mardin Tushhan Katlimmu; Suhu:Ana Haradum Mari; Babylonia+:{SOUTH} {NORTH} {DIYALA} Der Rapiqum Hit Marsh Sealand; Elam+:{ELAM}'),
(-1050,'Aramaeans take the land','Aramäer nehmen das Land','Assyria:Assur Nineveh Kalhu Arbela Dohuk; Temanitu:Nasibina Leilan Urkesh; Bit-Bahiani:Guzana Nabada; Bit-Adini:Barsip Harran; Bit-Zamani:Amida Tushhan; Laqe:Terqa Katlimmu Mari; Suhu:Ana Haradum Hit; '+f'Babylonia:{NORTH} {DIYALA} Der Rapiqum Nippur Isin Mashkan Irisagrig Adab Shuruppak Kisurra Uruk Larsa Ur Eridu Umma Zabalam; Chaldeans:Marsh Sealand Guabba Lagash Nigin Girsu Badtibira; Elam:Susa Untash Ulai Awan Huhnur'),
(-883,'Ashurnasirpal II','Assurnasirpal II.','Assyria+:'+f'{CORE} Leilan Nasibina Urkesh Nagar Nabada Guzana Mardin Tushhan Katlimmu Arrapha; Assyria~:Terqa Mari Amida Shusharra; Suhu:Ana Haradum Hit; Bit-Adini:Barsip Harran Tuttul; Babylonia:{NORTH} {DIYALA} Der Rapiqum Nippur Isin Mashkan Irisagrig Adab Shuruppak Kisurra Uruk Larsa Ur Eridu Umma Zabalam; Chaldeans:Marsh Sealand Guabba Lagash Nigin Girsu Badtibira; Urartu:Urartu; Elam:{ELAM}'),
(-855,'Shalmaneser III to the Euphrates','Salmanassar III. bis zum Euphrat','Assyria+:'+f'{CORE} {JAZIRA} Harran Barsip Emar Tuttul Mardin Tushhan Amida Katlimmu Arrapha Terqa Mari Shusharra; Suhu:Ana Haradum Hit; Babylonia:{NORTH} {DIYALA} Der Rapiqum Nippur Isin Mashkan Irisagrig Adab Shuruppak Kisurra Uruk Larsa Ur Eridu Umma Zabalam; Chaldeans:Marsh Sealand Guabba Lagash Nigin Girsu Badtibira; Urartu:Urartu Urartu2; Mannea:Mannea Hasanlu; Elam:{ELAM}'),
(-738,'Tiglath-pileser III','Tiglatpileser III.','Assyria+:'+f'{CORE} {JAZIRA} Harran Barsip Emar Tuttul Mardin Tushhan Amida Katlimmu Arrapha Terqa Mari Shusharra Dohuk Ana Haradum Meturan Simurrum Lullubum Aleppo Alalakh Ebla Ugarit Simirra Damascus Megiddo; Assyria~:{SOUTH} {NORTH} Eshnunna Tutub Der Rapiqum Hit Marsh Sealand Hamath Qatna Carchemish Samsat Samal Gurgum Melid Que Byblos Sidon Tyre Samaria Judah Judah2 Philistia Ammon Moab Edom; Urartu:Urartu Urartu2 Alzi Shubria Musasir; Mannea:Mannea Hasanlu; Medes:Ecbatana Harhar; Elam:{ELAM}'),
(-716,'Sargon II and Sennacherib','Sargon II. und Sanherib','Assyria+:'+f'{CORE} {JAZIRA} {WEST} Harran Tuttul Mardin Tushhan Amida Katlimmu Arrapha Terqa Mari Shusharra Ana Haradum Meturan Simurrum Lullubum Harhar Aleppo Alalakh Ebla Hamath Qatna Ugarit Simirra Damascus Megiddo Samaria Samal Gurgum Melid Que Tilgarimmu {SOUTH} {NORTH} Eshnunna Tutub Der Rapiqum Hit Marsh Sealand Philistia; Assyria~:Byblos Sidon Tyre Judah Judah2 Ammon Moab Edom Kition Paphos Soloi Tadmor; Urartu:Urartu Urartu2 Alzi Shubria Musasir; Mannea:Mannea Hasanlu; Medes:Ecbatana; Elam:{ELAM}'),
(-671,'Esarhaddon takes Egypt','Asarhaddon nimmt Ägypten ein','Assyria+:'+f'{CORE} {JAZIRA} {WEST} Harran Tuttul Mardin Tushhan Amida Shubria Katlimmu Arrapha Terqa Mari Shusharra Ana Haradum Meturan Simurrum Lullubum Harhar Aleppo Alalakh Ebla Hamath Qatna Ugarit Simirra Damascus Tadmor Megiddo Samaria Samal Gurgum Que {SOUTH} {NORTH} Eshnunna Tutub Der Rapiqum Hit Marsh Sealand Philistia Sidon; Assyria~:Byblos Tyre Judah Judah2 Ammon Moab Edom Negev Sinai Kition Paphos Soloi {EGYPT}; Urartu:Urartu Urartu2 Alzi Musasir; Mannea:Mannea Hasanlu; Medes:Ecbatana; Elam@:{ELAM}'),
(-655,'Ashurbanipal, war with Elam','Assurbanipal, Krieg mit Elam','Assyria+:'+f'{CORE} {JAZIRA} {WEST} Harran Tuttul Mardin Tushhan Amida Shubria Katlimmu Arrapha Terqa Mari Shusharra Ana Haradum Meturan Simurrum Lullubum Aleppo Alalakh Ebla Hamath Qatna Ugarit Simirra Damascus Tadmor Megiddo Samaria Samal Gurgum Que {SOUTH} {NORTH} Eshnunna Tutub Der Rapiqum Hit Marsh Sealand Philistia Sidon; Assyria~:Byblos Tyre Judah Judah2 Ammon Moab Edom Kition Paphos Soloi; Egypt:{EGYPT}; Urartu:Urartu Urartu2 Alzi Musasir; Mannea:Mannea Hasanlu; Medes:Ecbatana Harhar; Elam@:{ELAM}'),
(-626,'Nabopolassar rises in Babylon','Nabopolassar erhebt sich in Babylon','Assyria+:'+f'{CORE} {JAZIRA} {WEST} Harran Tuttul Mardin Tushhan Amida Katlimmu Arrapha Terqa Mari Shusharra Aleppo Alalakh Ebla Hamath Qatna Ugarit Simirra Damascus Tadmor Samal Gurgum; Babylonia+:{SOUTH} {NORTH} {DIYALA} Der Rapiqum Hit Ana Haradum Marsh Sealand; Egypt:{EGYPT}; Urartu:Urartu Urartu2 Alzi Musasir Shubria; Medes:Ecbatana Harhar Mannea Hasanlu Lullubum Simurrum Gutium; Elam@:Susa Untash Ulai Huhnur Izeh Awan Shimashki'),
(-612,'End of Assyria','Ende Assyriens',f'Assyria:Harran Chuera; Babylonia+:{SOUTH} {NORTH} {DIYALA} Der Rapiqum Hit Ana Haradum Mari Terqa Katlimmu Marsh Sealand {CORE} Arrapha Leilan Nasibina Urkesh Nagar Nabada Guzana Mardin; Egypt:{EGYPT}; Egypt~:{LEVANT} Simirra Damascus Hamath Qatna Ebla Aleppo Alalakh Ugarit Carchemish Emar Barsip; Urartu:Urartu Urartu2 Alzi Musasir Shubria; Medes:Ecbatana Harhar Mannea Hasanlu Lullubum Simurrum Gutium Shusharra Shimashki; Elam@:Susa Untash Ulai Huhnur Izeh Awan'),
(-604,'Nebuchadnezzar II','Nebukadnezar II.',f'Babylonia+:{SOUTH} {NORTH} {DIYALA} Der Rapiqum Hit Ana {EUPHRATES} Marsh Sealand {CORE} Arrapha {JAZIRA} Harran Mardin {WEST} {SYRIA} {LEVANT} Samal Gurgum Que Negev; Egypt:{EGYPT}; Medes:Ecbatana Harhar Mannea Hasanlu Lullubum Simurrum Gutium Shusharra Shimashki Urartu Urartu2 Alzi Musasir Shubria Zikirtu Tushhan Amida; Elam@:Susa Untash Ulai Huhnur Izeh Awan'),
(-552,'Nabonidus in Arabia','Nabonid in Arabien',f'Babylonia+:{SOUTH} {NORTH} {DIYALA} Der Rapiqum Hit Ana {EUPHRATES} Marsh Sealand {CORE} Arrapha {JAZIRA} Harran Mardin {WEST} {SYRIA} {LEVANT} Samal Gurgum Que Negev; Babylonia~:Tayma Dumah Dedan; Egypt:{EGYPT}; Medes:Ecbatana Harhar Mannea Hasanlu Lullubum Simurrum Gutium Shusharra Shimashki Urartu Urartu2 Alzi Musasir Shubria Zikirtu Tushhan Amida; Persians:Susa Untash Ulai Huhnur Izeh Awan Anshan Liyan')]
LAST,USUAL=-539,-2254
TINTS=['#c4563b','#d99a3f','#a8a04c','#6f8fae','#b77a93','#c56a35','#4f7f8c','#a8432f','#8c7fae','#a98a5a','#b9b08a','#9aa7a0']
OWN=11
KEY=[[5,'Akkad and Ur','Akkad und Ur'],[6,'Babylon','Babylon'],[7,'Assyria','Assyrien'],[8,'Mitanni','Mittani'],[9,'Elam','Elam'],[0,'City-states in several colours','Stadtstaaten in mehreren Farben']]
# German name and colour. Neighbouring city-states differ, and 11 marks lands that belong to other maps.
STATES={'Uruk culture':('Uruk-Kultur',1),'Uruk settlements':('Siedlungen der Uruk-Kultur',1),'Susiana':('Susiana',9),'Kish':('Kisch',3),'Akshak':('Akschak',1),'Nippur':('Nippur',10),'Isin':('Isin',4),
  'Shuruppak':('Schuruppak',2),'Adab':('Adab',3),'Umma':('Umma',1),'Lagash':('Lagasch',2),'Uruk':('Uruk',0),'Ur':('Ur',4),'Ur@':('Ur',5),'Eshnunna':('Eschnunna',2),'Der':('Der',10),'Mari':('Mari',1),'Tuttul':('Tuttul',2),
  'Nagar':('Nagar',4),'Urkesh':('Urkesch',2),'Harran':('Harran',10),'Assur':('Assur',7),'Nineveh':('Ninive',3),'Ebla':('Ebla',0),'Elam':('Elam',9),'Elam@':('Elam',11),'Awan':('Awan',9),'Akkad':('Akkad',5),
  'Lullubum':('Lullubum',10),'Gutium':('Gutium',3),'Shimashki':('Schimaschki',1),'Anshan':('Anschan',2),'Simurrum':('Simurrum',4),'Meturan':('Me-Turan',10),'Arrapha':('Arrapcha',4),'Larsa':('Larsa',3),
  'Mashkan-shapir':('Maschkan-schapir',2),'Babylon':('Babylon',6),'Sippar':('Sippar',1),'Malgium':('Malgium',1),'Yamhad':('Jamhad',10),'Qatna':('Qatna',4),'Upper Mesopotamia':('Obermesopotamien',7),
  'Andarig':('Andarig',4),'Carchemish':('Karkemisch',2),'Sealand':('Meerland',2),'Hana':('Hana',1),'Babylonia':('Babylonien',6),'Mitanni':('Mittani',8),'Mitanni@':('Mittani',11),'Assyria':('Assyrien',7),'Hatti':('Hatti',11),
  'Suhu':('Suchu',1),'Temanitu':('Temanitu',3),'Bit-Bahiani':('Bit-Bachiani',4),'Bit-Adini':('Bit-Adini',11),'Bit-Zamani':('Bit-Zamani',2),'Laqe':('Laqe',10),'Chaldeans':('Chaldäer',4),'Urartu':('Urartu',11),
  'Mannea':('Mannäer',11),'Medes':('Meder',11),'Egypt':('Ägypten',11),'Persians':('Perser',11)}
# Seats of the kings: town, longitude, latitude, first and last year. The town is one of scripts/mesopotamia.py.
SEATS='''Uruk|-3300|-2900;Uruk|-2345|-2335;Akkad?|-2334|-2154;Ur|-2112|-2004;Isin|-2017|-1794;Larsa|-1932|-1763;Babylon|-1880|-1595;Babylon|-1475|-1400;Babylon|-1225|-1155;Babylon|-1125|-539;Dur-Kurigalzu|-1400|-1225
Shubat-Enlil|-1793|-1776;Mari|-2500|-2300;Mari|-1810|-1761;Eshnunna|-2017|-1762;Assur|-2017|-880;Kalhu|-879|-707;Dur-Sharrukin|-706|-705;Nineveh|-704|-612;Harran|-612|-609;Susa|-2900|-540;Lagash|-2500|-2350;Girsu|-2192|-2113
Kish|-2900|-2335;Ur|-2500|-2346;Umma|-2500|-2346;Ebla|-2500|-2300;Urkesh|-2334|-2000;Washukanni?|-1475|-1264;Terqa|-1732|-1500;Halab|-1850|-1600;Qatna|-1850|-1550;Carchemish|-1775|-717'''
# Sites that belong to a part of the time only: name|first year|last year, open where nothing stands.
SPANS='''Göbekli Tepe||-8000;Nevalı Çori||-7500;Jarmo||-4500;Shanidar Cave||-7000;Tell Sabi Abyad||-1180;Yarim Tepe||-4500;Tell es-Sawwan||-5000
Tell Hassuna||-5000;Tell Mureybet||-7000;Tell Abu Hureyra||-5500;Qermez Dere||-7500;Choga Mami||-4500;Tell Arpachiyah||-4500
Habuba Kabira|-3500|-3100;Jebel Aruda|-3500|-3100;Tell Kannâs|-3500|-3100;Jemdet Nasr|-3500|-2700;Tell Agrab|-3000|-2300
Puzrish-Dagan|-2074|-2000;Garshana|-2060|-2020;Shaduppum|-2350|-1700;Nerebtum|-2000|-1700;Haradum|-1800|-1550;Dur-Kurigalzu|-1400|-500;Dur-Untash|-1275|-640
Kabnak|-1500|-1200;Kar-Tukulti-Ninurta|-1233|-600;Dur-Sharrukin|-717|-600;Imgur-Enlil|-880|-600;Jerwan|-703|-600;Khinis|-703|-600;Hadatu|-900|-600;Ziwiye|-850|-550
Kar-Assurnazirpal|-880|-600;Dur-Bel-Harran-belu-usur|-780|-600;Tang-i Var Rock Relief|-706|;Ecbatana|-700|;Behistun|-521|;Seleucia|-305|;Charax Spasinou|-324|;Dura-Europos|-303|
Failaka|-2000|;Ctesiphon|-150|;Hatra|-200|;Zeugma|-300|;Seleukeia epi tou Zeugmatos|-300|;Nemrut Dağ|-62|;Arsameia pros Nymphaio|-250|;Vologesias|50|;Circesium|290|
Hurmizd Ardashir|224|;Shad Shapur|224|;Basra|636|;Medain|224|;Zenobia|270|;Sergiopolis|-100|;Adur Gushnasp|200|;Apamea|-300|;Edessa|-303|;Sostrate|-300|;Wasit|702|;Ukhaidir|775|;Samarra|836|;Sammara|836|;Veh Ardashir|230|;Neardea|-200|;Daskara|400|;Artemita?|-150|'''

def parts(g,kind='Polygon'):return [g] if g.geom_type==kind and not g.is_empty else [p for x in getattr(g,'geoms',[]) for p in parts(x,kind)]
def pack(points,unit):
    """Longitude and latitude as whole steps from the previous point."""
    out,x,y=[],0,0
    for a,b,*_ in points:
        a,b=round(a*unit),round(b*unit)
        if out and (a,b)==(x,y):continue
        out+=[a-x,b-y];x,y=a,b
    return out

# The ground: height, land, the plain and large rivers on a grid.
nx,ny=round((E-W)/STEP),round((N-S)/STEP)
grid=from_origin(W,N,STEP,STEP)
lon,lat=W+(np.arange(nx)+.5)*STEP,N-(np.arange(ny)+.5)*STEP
def burn(shapes_):return rasterize([(s,1) for s in shapes_ if not s.is_empty],(ny,nx),transform=grid,all_touched=True).astype(bool)
size=256*128
px,py=(lon+180)/360*size-.5,(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*size-.5
x0,y0,x1,y1=(int(v//256) for v in(px[0],py[0],px[-1],py[-1]))
def height(x,y):
    a=np.asarray(Image.open(tiles/f'{x}-{y}.png').convert('RGB'),np.float32)
    return a[...,0]*256+a[...,1]+a[...,2]/256-32768
z=np.block([[height(x,y) for x in range(x0,x1+1)] for y in range(y0,y1+1)])
z=nd.map_coordinates(z,np.meshgrid(py-y0*256,px-x0*256,indexing='ij'),order=1)
near=box(W-1,S-1,E+1,N+1)
def features(file):return [(f['properties'],shape(f['geometry'])) for f in json.load(open(file))['features'] if f['geometry']]
land=unary_union([s.buffer(0).intersection(near) for _,s in features(landfile) if s.intersects(near)])
ground=burn(parts(land))
wide=[s for p,s in features(riverfile) if s.intersects(near) and p.get('name') in('Euphrates','Firat','Tigris','Dicle','Nile','Diyala','Great Zab','Little Zab','Karkheh','Karun','Al Khabur')]
river=burn(wide)
flood=[]
for ring in json.load(open(root/'public/mesopotamia/map.json'))['flood']:
    p=np.cumsum(np.array(ring).reshape(-1,2),0)/1000
    if len(p)>3:flood.append(Polygon(p).buffer(0))
# The Nile Delta is a plain too.
plain=burn(flood)|burn([s.buffer(.08) for s in wide]+[Polygon([(31.2,30),(29.9,31.2),(31.1,31.7),(32.4,31.1)])])
km=111.2*STEP
slope=np.hypot(*np.gradient(z,km*1000,km*1000*np.cos(np.radians(33))))
water=nd.distance_transform_edt(~(plain|river))*km
# South of the line of rain-fed fields every kilometre away from the water counts more.
dry=np.clip((35.9-lat[:,None]+np.clip((lon[None]-41)*.25,-1,.4))/.9,0,1)*(z<900)
# The hills along the Mediterranean get rain.
dry[(lon[None]<36.9)&(lat[:,None]>31.1)&(lon[None]>34.3)]*=.15
cost=1+np.minimum(1.6,(slope/.06)**1.3)+dry*np.clip(water/9,0,3.2)+river*7
cost[~ground&~nd.binary_dilation(ground,iterations=11)]=60
units,reach=[],[]
where={}
for name,at,far in (u.split() for u in UNITS.replace('\n','; ').split('; ')):
    where[name]=tuple(map(float,at.split(',')));units.append(name);reach.append(float(far))
best=np.full((ny,nx),np.inf,np.float32);label=np.zeros((ny,nx),np.int32)
for i,name in enumerate(units):
    x,y=where[name];c,r=int((x-W)/STEP),int((N-y)/STEP);pad=int(reach[i]*2.7/km)
    t,l=max(0,r-pad),max(0,c-pad)
    window=cost[t:r+pad,l:c+pad]
    walk=MCP_Geometric(window,sampling=(km,km*math.cos(math.radians(y))))
    found,_=walk.find_costs([(r-t,c-l)])
    found=found/reach[i]
    b=best[t:r+pad,l:c+pad];closer=(found<b)&(found<2.4)
    b[closer]=found[closer];label[t:r+pad,l:c+pad][closer]=i+1
label[best>1]+=len(units)*(label[best>1]>0)
# Each town keeps one piece, without crumbs.
def settle(label):
    out=np.zeros_like(label);score=nd.gaussian_filter((label==0).astype(np.float32),3.2)
    for v,around in enumerate(nd.find_objects(label),1):
        if not around:continue
        rows,cols=around
        rows,cols=slice(max(0,rows.start-14),rows.stop+14),slice(max(0,cols.start-14),cols.stop+14)
        soft=nd.gaussian_filter((label[rows,cols]==v).astype(np.float32),3.2)
        more=soft>score[rows,cols];score[rows,cols][more]=soft[more];out[rows,cols][more]=v
    return out
label=settle(label)
crumbs=np.zeros(label.shape,bool)
for v,around in [(0,(slice(None),slice(None))),*enumerate(nd.find_objects(label),1)]:
    if not around:continue
    pieces,count=nd.label(label[around]==v)
    if count<2:continue
    sizes=np.bincount(pieces.ravel());sizes[0]=0
    small=(sizes<(400 if v==0 else 250))&(np.arange(len(sizes))>0);small[np.argmax(sizes)]=False
    crumbs[around]|=small[pieces]
_,at=nd.distance_transform_edt(crumbs,return_indices=True)
label=label[tuple(at)]
print('land',round((label>0).mean(),3))

def arcs(label):
    """Lines between neighbouring lands, each once, with the lands on both sides."""
    h,w=label.shape;padded=np.pad(label,1)
    steps=collections.defaultdict(list)
    # Edges as pairs of corners, the land on the left first.
    for (r,c) in np.argwhere(padded[:,:-1]!=padded[:,1:]):steps[tuple(sorted((padded[r,c],padded[r,c+1])))].append(((r-1,c),(r,c)))
    for (r,c) in np.argwhere(padded[:-1]!=padded[1:]):steps[tuple(sorted((padded[r,c],padded[r+1,c])))].append(((r,c-1),(r,c)))
    ends=collections.Counter(p for lines in steps.values() for e in lines for p in e)
    pairs=collections.defaultdict(set)
    for k,lines in steps.items():
        for e in lines:
            for p in e:pairs[p].add(k)
    nodes={p for p,n in ends.items() if n>2 or len(pairs[p])>1}
    out=[]
    for sides,lines in steps.items():
        links=collections.defaultdict(list)
        for a,b in lines:links[a].append(b);links[b].append(a)
        used=set()
        def follow(a,b):
            way=[a,b];used.add(frozenset((a,b)))
            while way[-1] not in nodes and way[-1]!=way[0]:
                step=next((q for q in links[way[-1]] if frozenset((way[-1],q)) not in used),None)
                if step is None:break
                used.add(frozenset((way[-1],step)));way.append(step)
            return way
        for a in [p for p in links if p in nodes]:
            for b in links[a]:
                if frozenset((a,b)) not in used:out.append((sides,follow(a,b)))
        for a in links:
            for b in links[a]:
                if frozenset((a,b)) not in used:out.append((sides,follow(a,b)))
    return out
def bend(way):
    p=np.array(way,float)[:,::-1]
    closed=way[0]==way[-1]
    if closed and len(p)>12:
        q=nd.gaussian_filter1d(p[:-1],3,axis=0,mode='wrap');q=np.vstack([q,q[:1]])
    elif len(p)>4:
        # Mirrored at the ends, so that these stay where they are.
        k=min(12,len(p)-1);q=np.vstack([2*p[0]-p[k:0:-1],p,2*p[-1]-p[-2:-k-2:-1]])
        q=nd.gaussian_filter1d(q,3,axis=0)[k:k+len(p)];q[0],q[-1]=p[0],p[-1]
    else:q=p
    return LineString(np.stack([W+q[:,0]*STEP,N-q[:,1]*STEP],1))
def rings_of(members,lines):
    """Closed rings of numbers of lines around the lands in members, ~n for a line backwards."""
    at=collections.defaultdict(list)
    for n,(sides,way) in enumerate(lines):
        if (sides[0] in members)!=(sides[1] in members):at[way[0]].append(n);at[way[-1]].append(~n)
    used,out=set(),[]
    for p in list(at):
        for n in at[p]:
            if (n if n>=0 else ~n) in used:continue
            ring,here=[],p;m=n
            while True:
                k=m if m>=0 else ~m;used.add(k);ring.append(m)
                here=lines[k][1][-1] if m>=0 else lines[k][1][0]
                if here==p:break
                m=next(q for q in at[here] if (q if q>=0 else ~q) not in used)
            out.append(ring)
    return out

own={name:i+1 for i,name in enumerate(units)}
found=[]
for i,(first,_,_,text) in enumerate(PERIODS):
    last=PERIODS[i+1][0]-1 if i+1<len(PERIODS) else LAST
    taken=collections.Counter()
    for entry in text.split('; '):
        name,towns=entry.split(':');towns=sorted(set(towns.split()));taken.update(towns)
        plus,pale=name.endswith('+'),name.endswith('~');name=name.rstrip('+~')
        if plus and 'Assur' in towns:towns+=[t for t,by in (('Steppe','Katlimmu'),('Tharthar','Akkad')) if by in towns]
        # Neighbours on the edge of the map and lands that paid tribute are drawn as far as they may have reached.
        plus|=pale or STATES[name][1]==11 or name=='Elam' and first>-2000
        members=frozenset([own[t] for t in towns]+[own[t]+len(units) for t in towns if plus])
        if name=='Ur' and len(towns)>9:name='Ur@'
        if name=='Ur' and pale:name='Ur@'
        assert name in STATES,name
        before=next((f for f in found if f[:3]==[name,pale,members] and f[4]==first-1),None)
        if before:before[4]=last
        else:found.append([name,pale,members,first,last])
    assert not [t for t,n in taken.items() if n>1],(first,[t for t,n in taken.items() if n>1])
files={}
for fine in(False,True):
    coast=ground if not fine else ground|nd.binary_dilation(ground,iterations=9)
    lands=np.where(coast,label,0)
    # Only what some state holds.
    held=np.isin(lands,list({m for f in found for m in f[2]}));lands=np.where(held,lands,0)
    lines=arcs(lands)
    unit=10000 if fine else 1000
    packed=[]
    for sides,way in lines:
        line=bend(way);line=line.simplify(.0025 if fine else .009)
        if way[0]==way[-1] and len(line.coords)<4:line=bend(way)
        points=[(round(x*unit),round(y*unit)) for x,y in line.coords]
        packed.append([v for p,q in zip([(0,0)]+points,points) for v in(q[0]-p[0],q[1]-p[1])])
    states,shapes_,places=[],[],{}
    present=set(np.unique(lands).tolist());around=nd.find_objects(lands)
    for name,pale,members,first,last in found:
        rings=rings_of(members&present,lines)
        key=(name,pale,members)
        if key not in places:
            places[key]=len(states)
            # The name stands where the largest piece is widest.
            boxes=[around[m-1] for m in members&present]
            top,left=(min(b[i].start for b in boxes) for i in(0,1));low,right=(max(b[i].stop for b in boxes) for i in(0,1))
            mask=np.isin(lands[top:low:2,left:right:2],list(members))
            pieces,_=nd.label(mask)
            inside=nd.distance_transform_edt(np.pad(pieces==1+np.argmax(np.bincount(pieces.ravel())[1:]),1))[1:-1,1:-1]
            r,c=np.unravel_index(np.argmax(inside),inside.shape);r,c=top+2*r,left+2*c
            states.append(['' if pale else name.split('@')[0],'' if pale else STATES[name][0],round(float(lon[c]),2),round(float(lat[r]),2),STATES[name][1]])
        shapes_.append([places[key],int(pale),rings,first,last])
    files[fine]=dict(arcs=packed,shapes=shapes_)
    if not fine:files['states']=states
    print('lines',len(lines),'shapes',len(shapes_))

# The old head of the Gulf and the marshes, after P. Sanlaville (Paléorient 15, 1989), L. Giosan and R. Goodman (2025), L. Forti and
# others (2022) and V. Heyvaert and C. Baeteman (2007). They differ by tens of kilometres, so each outline is a sketch.
EAST=[(48.95,30.3),(49.6,30.0),(50.1,29.9),(49.6,29.3),(48.6,29.2),(48.0,29.55)]
GULF=[(-1e4,-3001,[(47.75,30.0),(47.35,30.3),(46.9,30.5),(46.5,30.68),(46.35,30.86),(46.42,31.05),(46.62,31.18),(46.8,31.38),(46.98,31.6),(47.2,31.72),(47.42,31.62),(47.6,31.35),(47.9,31.12),(48.25,31.02),(48.6,30.85),(48.9,30.62)]+EAST),
      (-3000,-2001,[(47.8,29.98),(47.45,30.25),(47.0,30.48),(46.68,30.68),(46.62,30.86),(46.8,31.0),(47.0,31.2),(47.22,31.3),(47.45,31.16),(47.68,30.98),(47.95,30.9),(48.3,30.86),(48.65,30.68),(48.9,30.5)]+EAST),
      (-2000,-540,[(47.9,29.95),(47.75,30.12),(47.72,30.32),(47.9,30.46),(48.1,30.5),(48.3,30.6),(48.6,30.55),(48.85,30.42)]+EAST)]
MARSH=[(-1e4,-3001,[(46.1,30.72),(46.05,30.86),(46.2,31.08),(46.42,31.28),(46.6,31.5),(46.85,31.75),(47.15,31.88),(47.5,31.8),(47.72,31.45),(48.0,31.22),(48.4,31.1),(48.75,30.85),(48.9,30.5),(47.6,30.2),(46.8,30.45)]),
       (-3000,-2001,[(46.25,30.78),(46.3,30.95),(46.5,31.12),(46.72,31.3),(46.92,31.55),(47.2,31.72),(47.5,31.6),(47.72,31.3),(48.0,31.1),(48.4,30.98),(48.8,30.7),(48.9,30.4),(47.4,30.15),(46.7,30.55)]),
       (-2000,-540,[(46.4,30.8),(46.6,31.02),(46.95,31.25),(47.15,31.5),(47.4,31.55),(47.65,31.3),(47.9,31.05),(48.3,30.8),(48.6,30.6),(48.3,30.35),(47.8,30.2),(47.4,30.5),(46.9,30.62)])]
def round_off(points):
    p=np.array(points)
    for _ in range(3):
        q=np.roll(p,-1,0);p=np.stack([p*.75+q*.25,p*.25+q*.75],1).reshape(-1,2)
    return np.vstack([p,p[:1]])
def water_ring(points):
    """The part of a sketch that is not sea today, plus a little of the sea, so that no seam shows."""
    s=Polygon(round_off(points)).buffer(0)
    return [pack(p.exterior.coords,1000) for p in parts(s.simplify(.004))]
gulf=[[first,last,*water_ring(points)] for first,last,points in GULF]
marsh=[[first,last,*water_ring(points)] for first,last,points in MARSH]

def unpack(ring):return np.cumsum(np.array(ring).reshape(-1,2),0)/1000
# Old rivers. The waters that O. Pedersén traced on satellite images come first. Where he has none, the courses follow
# P. Steinkeller, Zeitschrift für Assyriologie 91 (2001), from city to city. Each has the first and last year shown.
K='{http://www.opengis.net/kml/2.2}'
def marks(file):
    def walk(node,path):
        for c in node:
            if c.tag==K+'Folder':yield from walk(c,path+[c.findtext(K+'name') or ''])
            elif c.tag==K+'Document':yield from walk(c,path)
            elif c.tag==K+'Placemark':
                for text in c.iter(K+'coordinates'):yield path,c.findtext(K+'name') or '',[tuple(map(float,p.split(',')[:2])) for p in text.text.split()]
    return list(walk(ET.parse(file).getroot(),[]))
COURSES=[[(45.56,31.55),(45.632,31.335),(45.72,31.24),(45.90,31.10),(46.09,30.965),(46.30,30.90),(46.50,30.86)],
    [(45.868,31.75),(45.96,31.71),(46.12,31.60),(46.185,31.565),(46.30,31.48),(46.41,31.43),(46.495,31.385),(46.68,31.25)],
    [(45.868,31.75),(45.893,31.66),(45.99,31.50),(46.0,31.39),(45.87,31.285),(45.72,31.24)],
    [(46.09,30.965),(46.03,30.90),(45.995,30.825)],[(44.93,32.80),(45.24,32.41),(45.37,32.16),(45.615,31.955),(45.70,31.82),(45.868,31.75)]]
def curve(points):
    from scipy.interpolate import splev,splprep
    p=np.array(points);d,_=splprep(p.T,s=0,k=min(3,len(p)-1))
    return np.stack(splev(np.linspace(0,1,30*len(p)),d),1)
# Straight pieces between the points of a tracing become bends.
def soft(p):
    p=np.array(p,float)
    for _ in range(3):p=np.concatenate([p[:1],np.stack([p[:-1]*.75+p[1:]*.25,p[:-1]*.25+p[1:]*.75],1).reshape(-1,2),p[-1:]])
    return LineString(p)
streams=[]
for path,name,points in marks(ane/'w/doc.kml'):
    if len(points)<2 or 'Ancient Waters' not in path:continue
    streams.append((-1e4,-100,0,soft(points)))
traced=unary_union([s.buffer(.035) for *_,s in streams])
for points in COURSES:
    line=LineString(curve(points))
    streams+=[(-1e4,-100,1,l) for l in parts(line.difference(traced),'LineString') if l.length>.05]
frame=box(37.4,29.9,50.2,38)
for _,s in features(awmc/'Cultural-Data/canals/canals.geojson'):
    if not s.intersects(frame):continue
    w,so,e,n=s.bounds
    # The canal along the Khabur and those of Borsippa and Kish are older than the Sasanian works around the Diyala.
    old=e<41 or n<32.6
    streams+=[(-1e4 if old else 200,1e4,0,l) for l in parts(shapely.line_merge(s),'LineString') if not(old and l.within(traced))]
streams.append((-700,-600,1,LineString(curve([(43.414,36.757),(43.40,36.70),(43.394,36.670),(43.36,36.62),(43.31,36.56)]))))
rivers=[[int(a),int(b),drawn,*pack(s.simplify(.0002).coords,20000)] for a,b,drawn,s in streams]

# Further sites, those that public/mesopotamia lacks. Names in brackets are modern.
plain_text=str.maketrans('ʻʼ‘’ʿʾāīūēḤḥṬṭṢṣḌḍẒẓḪḫĀĪŪšŠğĞıçÇ',"''''''aiueHhTtSsDdZzHhAIU##gGicC")
def simple(text):
    text=text.translate(plain_text)
    return re.sub(r'(?<![A-Za-z-])#','Sh',text).replace('#','sh').strip()
there=json.load(open(root/'public/mesopotamia/map.json'))['places']
sites=[]
def taken(x,y,near):return any(abs(p[1]-x)*.84<near and abs(p[2]-y)<near for p in there+sites)
for path,name,points in sorted(marks(ane/'a/doc.kml'),key=lambda m:m[1].startswith('(')):
    if path!=['Sites'] or len(points)!=1 or not frame.buffer(.3).contains(Point(points[0])):continue
    x,y=points[0]
    if taken(x,y,.012):continue
    m=re.fullmatch(r'([^(]*?)\s*(?:\((.*)\))?',name.strip())
    if not m:continue
    old,new=simple(m[1] or ''),simple(m[2] or '')
    # Survey numbers behind a name say nothing on a map.
    new=re.sub(r'\s+(?:[A-Z]{1,5}\s?)?\d+[\w-]*$','',new.split(' / ')[0]).strip();new='' if re.fullmatch(r'[A-Z]{1,3}\d+',new) else new;old=old.split(' / ')[0].strip()
    if not(old or new) or len(old or new)>30 or not re.search('[a-z]{3}',old or new) or re.search(r'untitled|\?\?',name,re.I):continue
    sites.append([3 if old and not old.endswith('?') else 4,round(x,4),round(y,4),old or new,new if old and new!=old else '','c'])
sites.sort()
# A site under the water of the old Gulf is younger.
for s in sites:
    covered=[last for _,last,*rings in gulf if any(Polygon(unpack(r)).contains(Point(s[1:3])) for r in rings)]
    if covered:s.append(max(covered)+1)
print(len(sites),'further sites,',sum(bool(s[4]) for s in sites),'with an ancient name')

seats=[]
index={p[3]:p for p in there}
index['Akkad?']=[0,44.70,33.17]
sites.insert(0,[1,44.70,33.17,'Akkad?','site unknown','c'])
for name,a,b in (s.split('|') for s in SEATS.replace('\n',';').split(';')):
    assert name in index,name
    seats.append([name,int(a),int(b)])
out=root/'public/sumer';out.mkdir(exist_ok=True)
def save(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/f'{name}.json').write_text(text+'\n');print(name,len(text)//1024,'KB')
save('map',dict(tints=TINTS,own=OWN,usual=USUAL,shore=1,tone=.9,key=KEY,periods=[[f,en,de] for f,en,de,_ in PERIODS],states=files['states'],**files[False],lands=[],places=[]))
save('detail',files[True])
# The name of a region gives way while a state of that name is on the map.
spans=[[*s.split('|')] for s in SPANS.replace('\n',';').split(';')]
spans=[[name,int(a or -100000),int(b or 100000)] for name,a,b in spans]
for name in (r[3] for r in json.load(open(root/'public/mesopotamia/map.json'))['regions']):
    drawn=sorted((s[3],s[4]) for s in files[False]['shapes'] if files['states'][s[0]][0]==name)
    if not drawn:continue
    # The Sealand is not named before its first kings.
    start=-1732 if name=='Sealand' else -100000
    for a,b in drawn:
        if a>start:spans.append([name,start,a-1])
        start=max(start,b+1)
    spans.append([name,start,100000])
for name,*_ in spans:assert name in index or name in {s[3] for s in sites} or name in {'Akkad','Assyria','Elam','Sealand','Gutium','Lullubum','Upper Mesopotamia'},name
save('ground',dict(gulf=gulf,marsh=marsh,streams=rivers,places=sites,spans=spans,seats=seats))
