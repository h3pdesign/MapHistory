#!/usr/bin/env python3
"""Build the map of the Spanish, Portuguese and Dutch expansion in public/expansion. Needs Shapely 2.1.

Usage: python3 scripts/expansion.py SOURCES CELLS
SOURCES holds
  cliopatria.geojson    https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0), with the finer borders of scripts/asia.py (SOURCES/fine)
  ohm-india.geojson     from scripts/asia.py, OpenHistoricalMap (CC0)
  ne_10m_land.geojson   Natural Earth (public domain)

The empires follow Cliopatria for one year in each period below, in the Americas along the catchments in CELLS and with
the lands of the USA and, from 1778, of South America as on their own maps, see scripts/americas.py. Possessions in Europe other than the
home countries are left out. Where the source counts a whole country for a few forts, the area is cut and
the forts stand alone. Portugal keeps its own colour while the kings of Spain ruled it, 1580 to 1640.
"""
import sys
from pathlib import Path
import shapely
from shapely.geometry import Polygon,box
from shapely.ops import unary_union
from americas import Americas
from colonial import build,india,polities

source=Path(sys.argv[1])
at,held=polities(source),india(source)
americas=Americas(source,sys.argv[2])
# First and last year of a period and the year taken from the source.
PERIODS=[(1415,1439,1425),(1440,1461,1450),(1462,1486,1480),(1487,1499,1497),(1500,1510,1505),(1511,1520,1517),(1521,1533,1530),(1534,1545,1539),
    (1546,1564,1555),(1565,1579,1575),(1580,1599,1595),(1600,1623,1615),(1624,1640,1636),(1641,1644,1643),(1645,1654,1650),(1655,1661,1659),(1662,1667,1665),(1668,1684,1675),
    (1685,1719,1700),(1720,1749,1735),(1750,1777,1765),(1778,1794,1785),(1795,1800,1800)]
powers=dict(S=['#b8433f','Spain','Spanien'],P=['#2b8a78','Portugal','Portugal'],N=['#df8420','Netherlands','Niederlande'],
    B=['#4a5f94','Britain','Großbritannien'],F=['#7f6aa6','France','Frankreich'],L=['#7a6a55','Local or other rulers','Einheimische oder andere Herrscher'])
europe=box(-10.5,34.9,30,60)
iberia,holland=box(-9.6,35.95,4.5,43.9),box(3,50.7,7.3,53.7)
africa_coast=box(-18,30.5,-5.2,36.4)
# Parts of the empire of the kings of Spain that belonged to Portugal: Brazil, Africa and Asia without the Philippines.
brazil=Polygon([(-50,3),(-54.5,1),(-54.5,-3),(-51.5,-3),(-51.5,-24),(-49.8,-26.5),(-47,-29),(-30,-25),(-30,3)])
# Dutch, Spanish and Portuguese posts in the Philippines and Moluccas stand as points.
philippines,mindanao=box(115,7.5,128,21.5),box(121,5,127.5,8.35)
def spain(year):
    if year<1516:g=unary_union([at('Crown of Castile',year),at('Crown of Aragon',year)])
    else:g=at('(Spanish Empire)',year)
    home=g.intersection(iberia)
    if 1580<year<1640:home=home.difference(at('Kingdom of Portugal',1579).buffer(.02))
    west=g.intersection(box(-130,-57,-34,45))
    if 1580<year<1640:west=west.difference(brazil)
    canaries=g.intersection(box(-18.5,27.4,-13.2,29.5))
    if year==1450:canaries=g.intersection(box(-18.5,27.4,-13.7,29.5)).difference(box(-17.95,28.4,-15.3,29)) .difference(box(-15.9,27.6,-15.3,28.3))
    east=g.intersection(philippines).difference(mindanao) if year>=1565 else Polygon()
    guam=g.intersection(box(144,12.8,146.5,20.8)) if year>=1668 else Polygon()
    guinea=g.intersection(box(8,-2,11.5,4)) if year>=1778 else Polygon()
    return [home,west,canaries,east,guam,guinea]
def portugal(year):
    g=at('(Spanish Empire)',year) if 1580<year<1640 else unary_union([at('Kingdom of Portugal',year),at('(Portuguese Empire)',year) if year>=1502 else Polygon()])
    home=at('Kingdom of Portugal',1579).intersection(iberia)
    islands=g.intersection(unary_union([box(-31.5,36.8,-24.8,40),box(-17.5,32.3,-16,33.3),box(-25.6,14.6,-22.5,17.4),box(5.5,-1.7,7.7,1.9)]))
    if year<1778:islands=islands.union(g.intersection(box(8.2,3,9.2,4)))
    america=(g.intersection(brazil) if 1580<year<1640 else g.intersection(box(-75,-35,-34,6))) if year>=1532 else Polygon()
    if year==1539:america=america.intersection(box(-50,-25,-34,-6))
    guinea=g.intersection(box(-17.2,10.8,-13.5,12.7)) if year>=1588 else Polygon()
    angola=g.intersection(box(11.5,-18,20,-7.6)) if year>=1575 else Polygon()
    mozambique=g.intersection(box(31,-26.3,41.2,-14)) if year>=1507 else Polygon()
    # Goa, Diu and Daman from OpenHistoricalMap, the coast north of Bombay from Cliopatria.
    asia=unary_union([held(name,year) for name,since in (('Portuguese Goa',1510),('Portuguese Diu',1535),('Portuguese Daman',1559)) if year>=since]+[g.intersection(box(72.4,19,73.2,20.35))]) if year>=1510 else Polygon()
    timor=g.intersection(box(123,-10.5,127.5,-8)) if year>=1702 else Polygon()
    # Only the lowlands of Ceylon came under Portuguese rule, after the end of Kotte in 1597.
    ceylon=at('Portuguese Ceylon',1650) if 1600<=year<=1643 else Polygon()
    return [home,islands,america,guinea,angola,mozambique,asia,timor,ceylon]
def netherlands(year):
    if year<1588:return []
    g=unary_union([at('(Dutch Republic)',year),at('New Netherland',year) if 1622<=year<1667 else Polygon()])
    keep=[g.intersection(holland)]
    keep.append(g.intersection(box(-77,38,-71,44)) if year<1664 else Polygon())
    keep.append(g.intersection(box(-54,-11,-34,1)) if 1630<year<1655 else Polygon())
    keep.append(g.intersection(unary_union([box(-60,3,-53,8.7) if year>1659 else Polygon(),box(-70.3,11.9,-68,12.7),box(-63.4,17.3,-62.8,18.2)])))
    keep.append(g.intersection(box(17,-35.2,30,-28)) if 1652<=year<1795 else Polygon())
    keep.append(g.intersection(box(57,-21,58,-19.8)) if 1636<year<1720 else Polygon())
    keep.append(at('Dutch Ceylon',year) if 1658<year<1796 else Polygon())
    keep.append(g.intersection(box(119.9,21.8,122.1,25.4)) if year<1662 else Polygon())
    # Under Dutch rule in the archipelago: Java, the Moluccas and Banda. Elsewhere the company held forts and treaties.
    keep.append(at('Dutch East India Company',year).intersection(unary_union([box(105,-8.9,114.7,-5.7),box(126.5,-4.7,131,-2.5)])))
    return keep
states=[]
americas_box=box(-130,-57,-34,45)
mexico=americas.countries['MEX']
new_sweden=[area for first,last,status,area in americas.usa if (first,last,status)==(1638,1654,'D')]
for first,last,year in PERIODS:
    for power,areas in (('S',spain(year)),('P',portugal(year)),('N',netherlands(year))):
        for area in areas:
            if not area.intersects(americas_box):states.append((power,first,last,area));continue
            area=area.difference(americas.north)
            # The map of the wars of independence knows the south and the islands from 1776 on.
            if first>=1778:area=area.intersection(mexico)
            states.append((power,first,last,americas.follow(area)))
states+=americas.states('S','P',last=1800)+americas.states('N','D',last=1663,without=new_sweden)
states+=americas.bolivars('S','S',1778,1800)+americas.bolivars('P','L',1778,1800)

# Peoples and states that kept their own land have no power. Years are those shown on the map.
names='''
New Spain|Neuspanien|-101.5,22.3|S|1535|1800|14
Audiencia of Guatemala|Audiencia Guatemala|-86.3,14.2|S|1543|1800|7
Peru|Peru|-75.5,-11|S|1542|1800|12
New Granada|Neugranada|-74,5|S|1550|1800|9
Río de la Plata|Río de la Plata|-63.5,-29|S|1776|1800|11
Tucumán|Tucumán|-64.5,-28|S|1570|1775|7
Chile|Chile|-71,-33|S|1541|1800|6
Venezuela|Venezuela|-66.5,9.3|S|1546|1800|7
Florida|Florida|-82,28.6|S|1565|1763|5
Florida|Florida|-82,28.6|S|1784|1800|5
New Mexico|Neumexiko|-106,35|S|1598|1679|6
New Mexico|Neumexiko|-106,35|S|1693|1800|6
Alta California|Oberkalifornien|-120,36.4|S|1770|1800|6
Philippines|Philippinen|121.3,16.8|S|1571|1800|7
Hispaniola|Hispaniola|-70.6,18.9|S|1493|1800|5
Cuba|Kuba|-78.5,21.8|S|1511|1800|7
Canary Islands|Kanarische Inseln|-15.7,28.9|S|1479|1800|5
Brazil|Brasilien|-41.5,-13.5|P|1549|1720|11
Brazil|Brasilien|-48,-12|P|1721|1800|18
Maranhão and Grão-Pará|Maranhão und Grão-Pará|-48.5,-2.6|P|1621|1772|7
Angola|Angola|14.3,-9.6|P|1575|1800|6
Mozambique|Mosambik|36.5,-17.4|P|1752|1800|7
Cape Verde|Kapverden|-24,16|P|1462|1800|4
Azores|Azoren|-27.6,38.5|P|1439|1800|5
Madeira|Madeira|-17,32.8|P|1420|1800|3
Ceylon|Ceylon|80.6,7.6|P|1597|1657|4
Ceylon|Ceylon|80.6,7.6|N|1658|1795|4
Dutch Brazil|Niederländisch-Brasilien|-37.5,-6.8|N|1630|1654|9
New Netherland|Neu-Niederland|-74.3,41.9|N|1624|1664|7
Cape Colony|Kapkolonie|20.5,-32.9|N|1652|1795|7
Java|Java|110.2,-7.3|N|1678|1800|8
Moluccas|Molukken|128.8,-3|N|1605|1800|5
Formosa|Formosa|121,23.7|N|1624|1661|4
Suriname|Suriname|-55.8,4.6|N|1667|1799|5
Aztec Empire|Aztekenreich|-98.6,18.6||1428|1520|9
Inca Empire|Inkareich|-73.5,-13||1438|1532|12
Taíno|Taíno|-70.8,19||1415|1510|6
Maya cities of Petén|Maya-Städte im Petén|-90,17.2||1525|1696|7
Chichimeca|Chichimeken|-101.8,25||1530|1599|8
Pueblo|Pueblo|-107,36.6||1415|1597|6
Pueblo Revolt|Pueblo-Aufstand|-106.3,35.6||1680|1692|7
Apache|Apachen|-106.5,31.5||1600|1800|7
Comanche|Comanchen|-101.5,34.8||1720|1800|8
Navajo|Navajo|-109.8,36.4||1700|1800|6
Mapuche|Mapuche|-71.8,-38.9||1500|1800|6
Guaraní|Guaraní|-55,-25.5||1500|1610|8
Guaraní missions|Missionen der Guaraní|-55.5,-27.7||1611|1767|7
Tupinambá|Tupinambá|-41.5,-13||1500|1548|9
Tupi peoples of the Amazon|Tupi-Völker am Amazonas|-60,-3.5||1500|1690|14
Tehuelche|Tehuelche|-69.5,-47||1500|1800|8
Shuar|Shuar|-77.6,-3||1599|1800|5
Lenape|Lenape|-75.2,40.1||1500|1700|5
Haudenosaunee|Haudenosaunee|-76.5,43||1600|1800|6
Kalinago|Kalinago|-61.3,14.6||1500|1700|5
Guanches|Guanchen|-16.4,28.2||1415|1495|4
Morocco|Marokko|-6.5,32||1415|1800|8
Jolof and Wolof states|Wolof-Staaten|-15.2,15||1450|1800|6
Benin|Benin|5.8,6.8||1450|1800|5
Asante|Asante|-1.6,7||1701|1800|5
Dahomey|Dahomey|2.1,7.4||1680|1800|4
Kongo|Kongo|14.6,-5.8||1450|1800|6
Ndongo|Ndongo|15.6,-9.4||1550|1670|5
Matamba|Matamba|16.6,-8.3||1630|1744|5
Mutapa|Mutapa|31.2,-16.9||1450|1760|6
Khoikhoi|Khoikhoi|19.8,-32.4||1415|1651|6
Xhosa|Xhosa|28,-32.2||1650|1800|5
Ethiopia|Äthiopien|38.3,10.8||1415|1800|8
Swahili cities|Swahili-Städte|38.7,-6.6||1415|1800|6
Oman|Oman|57.2,22.2||1650|1800|6
Ottoman Empire|Osmanisches Reich|40,36||1517|1800|14
Safavid Persia|Persien der Safawiden|54,32||1501|1722|10
Vijayanagara|Vijayanagara|77,14.4||1415|1565|6
Mughal Empire|Mogulreich|78.5,25.5||1530|1750|12
Marathas|Marathen|76,20||1720|1800|8
Bijapur|Bijapur|75.8,16.6||1510|1686|6
Zamorin of Calicut|Zamorin von Calicut|76.4,11.4||1415|1766|5
Kandy|Kandy|80.8,7.3||1592|1800|3
Kotte|Kotte|80.3,7||1415|1596|3
Aceh|Aceh|96.2,4.6||1500|1800|5
Malacca Sultanate|Sultanat Malakka|102.6,3.2||1415|1510|5
Johor|Johor|103.3,2.1||1528|1800|4
Mataram|Mataram|110.6,-7.2||1590|1677|5
Banten|Banten|105.9,-6.6||1527|1684|3
Makassar|Makassar|120,-4.5||1530|1668|4
Ternate and Tidore|Ternate und Tidore|127.9,1||1450|1800|5
Maguindanao|Maguindanao|124.6,7.3||1520|1800|4
Sulu|Sulu|121.3,5.7||1450|1800|4
Brunei|Brunei|114.5,4.3||1415|1800|5
Ming China|China der Ming|112,30||1415|1643|14
Qing China|China der Qing|112,30||1644|1800|14
Japan|Japan|137.5,36.3||1415|1800|8
Siam|Siam|100.6,16||1415|1800|6
Kingdom of Tungning|Königreich Tungning|121,23.7||1662|1683|4
CHamoru|Chamorro|145.4,15.6||1415|1700|5
Aboriginal nations|Aboriginal-Nationen|134,-24||1415|1800|22
Māori|Māori|173.5,-41.8||1415|1800|8
'''

# Rank | English | German if different | position | kind | owners with years.
posts='''
0|Seville|Sevilla|-5.994,37.386|c|S 1415 1800
1|Cádiz||-6.292,36.53|p|S 1415 1800
0|Lisbon|Lissabon|-9.137,38.71|c|P 1415 1800
2|Lagos||-8.674,37.102|p|P 1415 1800
0|Amsterdam||4.9,52.373|c|N 1588 1800
2|Middelburg||3.61,51.5|c|N 1588 1800
1|Ceuta||-5.31,35.889|f|P 1415 1640,S 1641 1800
1|Tangier|Tanger|-5.81,35.785|f|P 1471 1661,B 1662 1684,L 1685 1800
2|Asilah||-6.04,35.465|f|P 1471 1550,L 1551 1577,P 1578 1589,L 1590 1800
2|Melilla||-2.938,35.293|f|S 1497 1800
2|Safi||-9.24,32.3|f|P 1508 1541
1|Mazagan|Mazagão|-8.502,33.256|f|P 1514 1769
2|Oran||-0.64,35.7|f|S 1509 1708,L 1709 1732,S 1733 1792
1|Las Palmas||-15.415,28.1|p|S 1478 1800
2|Santa Cruz de Tenerife||-16.247,28.467|p|S 1494 1800
1|Funchal||-16.908,32.648|p|P 1425 1800
2|Angra||-27.22,38.655|p|P 1450 1800
2|Arguin||-16.45,20.6|f|P 1445 1633,N 1634 1678,F 1679 1721,N 1722 1724
0|Ribeira Grande (Cidade Velha)||-23.605,14.915|p|P 1462 1800
2|Cacheu||-16.166,12.27|p|P 1588 1800
1|Gorée||-17.398,14.667|f|N 1617 1677,F 1678 1800
0|Elmina||-1.348,5.083|f|P 1482 1637,N 1638 1800
2|Axim||-2.241,4.866|f|P 1515 1642,N 1643 1800
2|Fort Nassau (Mouri)||-1.205,5.133|f|N 1612 1800
2|Accra||-0.213,5.533|f|N 1642 1800
2|Ouidah||2.09,6.36|p|P 1721 1800
1|São Tomé||6.733,.337|p|P 1493 1800
2|Santa Isabel, Fernando Po|Fernando Póo|8.78,3.75|p|S 1778 1800
0|Luanda||13.234,-8.808|p|P 1576 1640,N 1641 1648,P 1649 1800
2|Benguela||13.405,-12.578|p|P 1617 1640,N 1641 1648,P 1649 1800
2|Massangano||14.27,-9.63|f|P 1583 1800
0|Cape Town|Kapstadt|18.424,-33.926|c|N 1652 1795,B 1796 1800
2|Stellenbosch||18.86,-33.935|p|N 1679 1795,B 1796 1800
1|Sofala||34.73,-20.155|f|P 1505 1800
0|Island of Mozambique|Insel Mosambik|40.735,-15.036|f|P 1507 1800
2|Sena||35.03,-17.44|p|P 1531 1800
2|Tete||33.587,-16.156|p|P 1531 1800
2|Kilwa||39.513,-8.957|f|P 1505 1512
1|Mombasa||39.68,-4.063|f|P 1593 1697,L 1698 1727,P 1728 1729,L 1730 1800
2|Fort Frederik Hendrik, Mauritius||57.72,-20.375|f|N 1638 1709
2|Socotra|Sokotra|54,12.65|f|P 1507 1511
0|Hormuz|Hormus|56.451,27.095|f|P 1515 1621,L 1622 1800
1|Muscat|Maskat|58.594,23.615|f|P 1507 1649,L 1650 1800
2|Bahrain||50.52,26.234|f|P 1521 1601,L 1602 1800
2|Bandar Abbas||56.28,27.18|p|N 1623 1758
2|Kharg||50.32,29.25|f|N 1753 1765
1|Mocha|Mokka|43.25,13.32|p|N 1696 1738
1|Diu||70.996,20.713|f|P 1535 1800
2|Daman||72.83,20.413|f|P 1559 1800
1|Bassein (Vasai)|Baçaim (Vasai)|72.814,19.33|f|P 1534 1738,L 1739 1800
2|Bombay||72.835,18.93|p|P 1534 1664,B 1665 1800
2|Chaul||72.927,18.545|f|P 1521 1740,L 1741 1800
2|Surat||72.82,21.2|p|N 1616 1795
0|Goa||73.912,15.502|c|P 1510 1800
2|Cannanore|Kannur|75.366,11.854|f|P 1505 1662,N 1663 1771
1|Calicut||75.77,11.255|p|P 1513 1525,L 1526 1800
0|Cochin|Kochi|76.242,9.966|f|P 1503 1662,N 1663 1795,B 1796 1800
2|Quilon|Kollam|76.567,8.881|f|P 1519 1660,N 1661 1795
1|Nagapattinam||79.845,10.766|f|P 1530 1657,N 1658 1781,B 1782 1800
1|São Tomé de Meliapor||80.278,13.033|p|P 1523 1661
1|Pulicat||80.317,13.417|f|N 1613 1780
2|Masulipatnam||81.14,16.17|p|N 1605 1780
1|Hooghly||88.397,22.91|p|P 1579 1632
2|Chinsura||88.393,22.88|f|N 1656 1794
0|Colombo||79.842,6.935|f|P 1518 1655,N 1656 1795,B 1796 1800
1|Galle||80.217,6.026|f|P 1588 1639,N 1640 1795,B 1796 1800
2|Jaffna||80.008,9.662|f|P 1619 1657,N 1658 1794,B 1795 1800
2|Trincomalee||81.245,8.58|f|P 1624 1638,L 1639 1667,N 1668 1794,B 1795 1800
0|Malacca|Malakka|102.25,2.192|f|P 1511 1640,N 1641 1795,B 1796 1800
1|Padang||100.355,-.965|p|N 1663 1800
2|Palembang||104.76,-2.99|p|N 1619 1800
0|Batavia||106.81,-6.127|c|N 1619 1800
1|Banten||106.155,-6.037|p|N 1603 1800
1|Semarang||110.428,-6.968|p|N 1678 1800
2|Surabaya||112.74,-7.235|p|N 1743 1800
1|Makassar||119.405,-5.134|f|N 1667 1800
1|Ternate||127.386,.79|f|P 1522 1575,L 1576 1606,N 1607 1800
1|Tidore||127.43,.67|f|P 1578 1605,S 1606 1662,L 1663 1800
1|Ambon||128.182,-3.694|f|P 1576 1604,N 1605 1795,B 1796 1800
1|Banda Neira||129.899,-4.526|f|N 1609 1795,B 1796 1800
2|Solor (Lohayong)||123.03,-8.43|f|P 1566 1613,N 1614 1657
2|Larantuka||122.98,-8.345|p|P 1613 1800
2|Kupang||123.578,-10.161|f|N 1653 1800
2|Lifau||124.35,-9.2|p|P 1702 1768
1|Dili||125.578,-8.553|p|P 1769 1800
0|Macau|Macao|113.54,22.197|p|P 1557 1800
0|Fort Zeelandia (Tainan)||120.161,23.001|f|N 1624 1661,L 1662 1800
2|San Salvador (Keelung)||121.77,25.155|f|S 1626 1641,N 1642 1667
1|Nagasaki||129.87,32.75|p|P 1571 1639
0|Dejima||129.873,32.743|p|N 1641 1800
1|Hirado||129.553,33.37|p|N 1609 1640
0|Manila||120.975,14.592|c|S 1571 1761,B 1762 1763,S 1764 1800
1|Cebu||123.905,10.293|f|S 1565 1800
2|Zamboanga||122.079,6.901|f|S 1635 1662,L 1663 1717,S 1718 1800
1|Guam (Agaña)|Guam (Hagåtña)|144.751,13.476|p|S 1668 1800
0|Santo Domingo||-69.884,18.473|c|S 1498 1794,F 1795 1800
2|La Isabela||-71.08,19.887|p|S 1494 1498
1|San Juan||-66.118,18.468|f|S 1521 1800
2|Santiago de Cuba||-75.83,20.02|p|S 1515 1800
0|Havana|Havanna|-82.352,23.14|f|S 1519 1761,B 1762 1762,S 1763 1800
2|Spanish Town, Jamaica|Spanish Town, Jamaika|-76.955,17.995|p|S 1534 1654,B 1655 1800
1|St Augustine||-81.313,29.898|f|S 1565 1762,B 1763 1783,S 1784 1800
2|Pensacola||-87.21,30.41|f|S 1698 1762,B 1763 1780,S 1781 1800
1|New Orleans||-90.065,29.957|p|F 1718 1768,S 1769 1800
2|San Antonio||-98.486,29.426|m|S 1718 1800
1|Santa Fe||-105.938,35.687|c|S 1610 1679,L 1680 1692,S 1693 1800
2|San Diego||-117.196,32.759|m|S 1769 1800
1|Monterey||-121.892,36.596|m|S 1770 1800
2|San Francisco||-122.459,37.798|f|S 1776 1800
2|San Xavier del Bac||-111.008,32.107|m|S 1700 1800
2|Loreto||-111.343,26.01|m|S 1697 1800
0|Mexico City|Mexiko-Stadt|-99.133,19.433|c|S 1521 1800
0|Veracruz||-96.133,19.205|p|S 1519 1800
0|Acapulco||-99.904,16.85|p|S 1550 1800
1|Zacatecas||-102.572,22.776|s|S 1546 1800
2|Guanajuato||-101.257,21.018|s|S 1548 1800
2|Mérida||-89.623,20.967|c|S 1542 1800
2|Campeche||-90.537,19.845|p|S 1540 1800
1|Santiago de Guatemala (Antigua)||-90.733,14.557|c|S 1543 1775
2|Granada, Nicaragua||-85.954,11.93|p|S 1524 1800
0|Panamá||-79.485,9.006|p|S 1519 1800
0|Portobelo||-79.655,9.554|p|S 1597 1800
2|Nombre de Dios||-79.472,9.578|p|S 1510 1596
2|Santa María la Antigua del Darién||-76.95,8.21|p|S 1510 1524
0|Cartagena||-75.551,10.424|f|S 1533 1800
2|Santa Marta||-74.213,11.243|p|S 1525 1800
0|Santafé de Bogotá||-74.076,4.598|c|S 1538 1800
1|Caracas||-66.915,10.506|c|S 1567 1800
2|Cumaná||-64.18,10.46|f|S 1523 1800
2|Popayán||-76.606,2.441|p|S 1537 1800
1|Quito||-78.515,-.22|c|S 1534 1800
2|Guayaquil||-79.88,-2.19|p|S 1547 1800
0|Lima||-77.03,-12.046|c|S 1535 1800
2|Callao||-77.15,-12.06|p|S 1537 1800
1|Cusco||-71.978,-13.517|c|S 1533 1800
2|Huancavelica||-74.97,-12.787|s|S 1564 1800
0|Potosí||-65.753,-19.589|s|S 1545 1800
2|La Plata (Sucre)||-65.26,-19.047|c|S 1538 1800
2|Arica||-70.32,-18.478|p|S 1541 1800
1|Santiago de Chile||-70.65,-33.437|c|S 1541 1800
2|Concepción||-72.985,-36.735|f|S 1550 1800
2|Valdivia||-73.245,-39.815|f|S 1552 1598,L 1599 1644,S 1645 1800
1|Asunción||-57.637,-25.282|c|S 1537 1800
0|Buenos Aires||-58.372,-34.608|p|S 1536 1541,S 1580 1800
1|Montevideo||-56.203,-34.907|f|S 1726 1800
1|Colônia do Sacramento||-57.852,-34.471|f|P 1680 1776,S 1777 1800
2|San Ignacio Miní||-55.531,-27.255|m|S 1696 1767
2|Trinidad (San José de Oruña)||-61.41,10.65|p|S 1592 1796,B 1797 1800
0|Salvador||-38.512,-12.973|c|P 1549 1623,N 1624 1624,P 1625 1800
0|Recife||-34.873,-8.063|p|P 1537 1629,N 1630 1653,P 1654 1800
1|Olinda||-34.85,-8.013|p|P 1535 1629,N 1630 1653,P 1654 1800
2|Natal||-35.195,-5.756|f|P 1598 1632,N 1633 1653,P 1654 1800
1|São Luís||-44.303,-2.529|p|F 1612 1614,P 1615 1640,N 1641 1643,P 1644 1800
1|Belém||-48.504,-1.455|f|P 1616 1800
2|Manaus (São José da Barra)||-60.026,-3.134|f|P 1669 1800
2|Porto Seguro||-39.064,-16.45|p|P 1534 1800
0|Rio de Janeiro||-43.173,-22.903|p|F 1555 1564,P 1565 1800
2|São Vicente||-46.388,-23.967|p|P 1532 1800
1|São Paulo||-46.634,-23.548|m|P 1554 1800
1|Ouro Preto (Vila Rica)||-43.504,-20.386|s|P 1698 1800
2|Diamantina (Tejuco)||-43.6,-18.244|s|P 1713 1800
2|Cuiabá||-56.097,-15.601|s|P 1719 1800
2|Vila Bela||-59.95,-15.007|c|P 1752 1800
0|New Amsterdam|Neu-Amsterdam|-74.013,40.704|c|N 1625 1663,B 1664 1672,N 1673 1673,B 1674 1782
1|Fort Orange (Albany)||-73.75,42.645|f|N 1624 1663,B 1664 1782
2|Fort Casimir (New Castle)||-75.563,39.66|f|N 1651 1663,B 1664 1782
0|Willemstad (Curaçao)||-68.935,12.105|p|N 1634 1799,B 1800 1800
1|Sint Eustatius||-62.985,17.482|p|N 1636 1800
2|Paramaribo||-55.152,5.826|f|B 1650 1666,N 1667 1798,B 1799 1800
2|Kyk-over-al (Essequibo)||-58.706,6.387|f|N 1616 1780
2|Fort Nassau (Berbice)||-57.6,5.75|f|N 1627 1785
'''

# English | German | power | kind | first | last | stops. The course between ports is schematic.
lanes='''
Carreira da Índia|Carreira da Índia|P|t|1505|1800|-9.3,38.5 -17.5,31 -20.5,26 -25,15.8 -24,6 -31,-6 -33,-17 -24,-31 -5,-37 18.5,-36.5 30,-33.5 37.5,-24 41.6,-15.3 42,-11.5 42.6,-9 47,-3 58,6 73.6,15.3
Return voyage from India|Rückfahrt aus Indien|P|t|1505|1800|73.6,15.3 68,2 60,-14 50,-26.5 35,-33.5 18,-35.6 5,-25 -5.7,-16 -20,2 -31,20 -31,37 -26,38.7 -9.5,38.6
Goa to Malacca and Macau|Goa nach Malakka und Macao|P|t|1557|1640|73.6,15.3 74.5,10 78,5.5 81,5.3 93,6.3 97,5.9 98.6,4.7 100.6,3 102.2,2 103.8,1.15 104.6,1.3 105,3 110,12 113.6,21.9
Macau to Nagasaki|Macao nach Nagasaki|P|t|1571|1639|113.6,21.9 117.5,22.6 120.5,25.8 125,30 129.6,32.6
Malacca to the Moluccas|Malakka zu den Molukken|P|t|1513|1605|102.2,2 103.6,1.1 104.6,1.25 105.9,.8 108.6,-1.5 109,-4 113,-5.8 119,-6.3 124,-6 127.6,-4 126.2,-1.5 127.2,.8
Sugar from Brazil|Zucker aus Brasilien|P|t|1550|1800|-38.4,-13.2 -34,-9 -32.5,0 -36,18 -32,33 -26,38.2 -9.5,38.6
From Angola to Brazil|Von Angola nach Brasilien|P|e|1575|1800|13,-8.8 5,-10 -12,-13.5 -28,-14.5 -38.3,-13.1
From Angola to Rio de Janeiro|Von Angola nach Rio de Janeiro|P|e|1650|1800|13,-9 4,-15 -12,-21 -30,-24 -43,-23.2
From the Bight of Benin to Bahia|Von der Bucht von Benin nach Bahia|P|e|1680|1800|2,6.1 2.5,2 -5,-3 -20,-9 -38.3,-13.1
From Africa to Cartagena and Veracruz|Von Afrika nach Cartagena und Veracruz|P|e|1595|1640|13,-8.8 0,-5 -20,0 -45,9 -60,13.2 -70,13.3 -74.5,11.8 -75.6,10.6 -81,16 -85.7,21.7 -87,22.8 -92,22 -96,19.3
From São Tomé to Elmina|Von São Tomé nach Elmina|P|e|1500|1540|6.6,.5 4,2.5 -1.3,4.9
Treasure fleet to the Indies|Silberflotte nach Amerika|S|t|1564|1778|-6.4,36.6 -12,31.5 -16.8,27.5 -30,20.5 -50,16 -61.5,15.3 -70,13.5 -74.5,11.8 -75.6,10.6 -79.6,9.8
Fleet to New Spain|Flotte nach Neuspanien|S|t|1564|1778|-61.5,15.3 -68,17 -73,17.4 -77,18.9 -84.5,21 -89,23 -96,19.3
Treasure fleet home|Heimfahrt der Silberflotte|S|t|1564|1778|-79.6,9.8 -80,13 -82,18 -85.4,21.8 -84.6,23 -82.4,23.4 -79.8,25.5 -78.5,30 -65,36 -45,38.5 -28,38.7 -12,37 -6.4,36.6
Manila galleon to Acapulco|Manila-Galeone nach Acapulco|S|t|1565|1800|120.7,14.4 120.45,13.95 120.7,13.65 121.25,13.6 121.6,13.1 122,12.65 124,12.45 124.4,12.75 130,17 141,29 155,36.5 180,39 210,39 232,38 239,33.5 248,22.5 255,18.5 260.1,16.7
Manila galleon from Acapulco|Manila-Galeone aus Acapulco|S|t|1565|1800|260.1,16.7 250,13.5 220,12.5 180,12.8 146,13.3 130,13 124.4,12.75 124,12.45 122,12.65 121.6,13.1 121.25,13.6 120.7,13.65 120.45,13.95 120.7,14.4
Silver from Peru|Silber aus Peru|S|t|1545|1776|-70.5,-18.5 -73.5,-17.2 -76.8,-14.2 -77.5,-12.1 -80,-8.3 -81.7,-5 -81.3,-1 -79.5,8.8
VOC outward voyage|Ausreise der VOC|N|t|1616|1795|4.6,53 2,51.3 -6,48.5 -15,40 -19,28 -26,14 -24,4 -32,-8 -31,-20 -15,-34 18.2,-34 18.2,-35.2 40,-38 75,-38.5 98,-31 104.5,-12 104.8,-6.5 105.75,-5.92 106.05,-5.75 106.8,-5.9
VOC homeward voyage|Heimreise der VOC|N|t|1616|1795|106.8,-5.9 106.05,-5.75 105.75,-5.92 104.8,-6.6 90,-12 60,-24 35,-34.5 20,-35.4 18.2,-35 18.2,-34 0,-20 -8,-13 -22,4 -36,25 -28,42 -12,49.5 -9,59.5 -1,61.3 3,58 4,55 4.6,53
Batavia to Dejima|Batavia nach Dejima|N|t|1641|1800|106.8,-5.9 107,1 110,11 116,20 120,24.8 125,30 129.7,32.6
Batavia to the Moluccas|Batavia zu den Molukken|N|t|1619|1800|106.8,-5.9 113,-6 119.3,-5.75 121,-5.9 124,-5.9 128.1,-3.9 129.8,-4.6
Batavia to Ceylon and Surat|Batavia nach Ceylon und Surat|N|t|1640|1795|106.8,-5.9 106.05,-5.75 105.75,-5.92 104.8,-6.5 101,-5.2 95,-2 83,4.5 80.1,5.7 76,8.6 73.5,15 72.3,20.8
Coromandel cloth to Batavia|Tuch von Koromandel nach Batavia|N|t|1613|1781|80.4,13.3 88,8 95.5,6 97.2,5.8 98.6,4.7 100.6,3 102.2,2 103.6,1.1 104.6,1.25 105.9,.8 107,-1 106.9,-3.6 106.8,-5.9
From Elmina to Curaçao|Von Elmina nach Curaçao|N|e|1650|1730|-1.3,4.9 -8,2.5 -25,2 -45,8 -60,12.5 -68.9,12
From the Gold Coast to Suriname|Von der Goldküste nach Suriname|N|e|1668|1794|-1.3,4.9 -8,1.8 -25,.5 -45,4.5 -55.1,6.1
Dutch transport from Angola to Recife|Niederländische Transporte von Angola nach Recife|N|e|1641|1648|13,-8.8 0,-7.5 -20,-7.5 -34.7,-8
New Netherland trade|Handel mit Neu-Niederland|N|t|1624|1664|4.6,53 2,51.3 -6,48.7 -20,42 -45,40 -65,40.2 -73.9,40.4
'''

# Journeys of Discovering the World, by power. The map draws them in the colour of the empire.
journeys='''
P cadamosto cao dias covilha gama cabral vespucci-2 alvares barreto teixeira
S columbus columbus-2 columbus-3 columbus-4 vespucci bastidas ponce balboa magellan cortes cortes-honduras cortes-california estevanico pizarro-1524 pizarro-1526 pizarro bastidas-1525 heredia belalcazar quesada federmann robledo dorado-1541 quesada-1569 desoto coronado orellana cabrillo urdaneta mendana quiros portola anza malaspina
N barentsz houtman noort hudson-1609 lemaire hartog tasman merian vlamingh roggeveen
'''

build(source,'expansion',[1415,1800],powers,['S','P','N'],states,names,posts,lanes,journeys,tolerance=.018)
