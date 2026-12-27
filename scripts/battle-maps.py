"""Draw the maps of eight Napoleonic battlefields and cut their heights: python3 scripts/battle-maps.py <folder> [lodi|rivoli|pyramids|friedland|aspern|vitoria|dresden|ligny]

Writes public/battles/<id>.webp, <id>-thumb.webp and <id>.dem. The folder holds
  dem_<lat>_<lon>.tif   Copernicus GLO-30, one tile per degree (https://copernicus-dem-30m.s3.amazonaws.com)
  <id>_water.parquet, <id>_land.parquet, <id>_segment.parquet   Overture Maps, themes base and transportation, cut to the boxes below
Dresden is cut from the Saxon survey sheets of about 1800, WMS of HTW Dresden, layer meilenblatt, fetched here.
Needs numpy, scipy, Pillow, rasterio, shapely, networkx and pyarrow.

The ground is that of today, corrected by hand where rivers, lakes and woods are known to have changed since the battle.
The roads are the shortest ways between the villages on today's network without motorways and trunk roads.
All points below count in units of a plan 1200 wide: x = (lon - west) / (east - west) * 1200, y runs down from north.
"""
import io
import math
import sys
import urllib.parse
import urllib.request
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/battles'
SCALE = 6
# west, south, east, north, columns and rows of the heights
BOXES = {'lodi': (9.48565, 45.3077, 9.5394, 45.3369, 240, 186), 'rivoli': (10.73, 45.548, 10.885, 45.638, 360, 300), 'pyramids': (31.08, 29.965, 31.29, 30.125, 340, 300), 'friedland': (20.885, 54.405, 21.075, 54.49, 390, 300),
         'aspern': (16.40, 48.15, 16.60, 48.262, 360, 300), 'vitoria': (-2.86, 42.755, -2.61, 42.905, 420, 342), 'dresden': (13.64, 51.0, 13.82, 51.075, 400, 264),
         'ligny': (4.505, 50.465, 4.655, 50.545, 360, 300)}
# Cities of today stand on the ground of these battles. Opening the heights takes the houses away: size of the window in metres.
BUILT = {'pyramids': 260, 'aspern': 220, 'dresden': 130, 'vitoria': 110, 'ligny': 70, 'friedland': 45, 'lodi': 100}

# dry: outline within which today's water is left out. The names on a map are those of the country or, in Egypt, of the French survey.
# villages: name, x, y, size (3 town, 2 large village, 1 village, 0 farm or place), side of the name (r, l, a above, b below)
# roads: names of villages, or x/y for points between. tracks: drawn as given. rivers: width, then points
# drop: names of today's waters that did not exist. area: outlines of woods, water or sand
MAPS = {
    'lodi': dict(
        villages='''Fontana,969,217,1,b;Tre Cascine,1006,601,0,b;Vigadore,1088,46,0,r;Riolo,750,20,0,r;Martinetta,61,472,0,r;Selvagreca,585,812,0,r;Revellino,552,512,0,r;Borgo d’Adda,464,622,0,l''',
        tracks='''0/592 108/642 210/705 284/762;440/864 498/926;488/770 665/856 720/930;480/655 482/620 476/582;517/531 540/515 565/492 568/402 631/375 731/319 840/268 954/190 1060/140 1205/100;574/397 563/340 554/285 520/208 480/188 390/150 300/90 270/-5;552/505 620/510 690/545 850/580 1006/601 1100/640 1205/655;340/690 270/600 160/540 61/472 -5/455;954/190 969/217''',
        names='Lodi,385,748,26,0;Adda,860,712,13,56;Adda,300,369,11,0;Milano,60,606,9,24;Crema,1130,108,9,-17;Piacenza,516,908,9,68;Cremona,640,832,9,24;Corte Palasio,1120,632,9,8',
        clear='430/480 510/480 510/550 430/530;690/310 800/310 800/480 700/480;680/690 1000/690 1000/880 760/860',
        city=((292, 822), (361, 843), (448, 866), (482, 800), (502, 735), (518, 690), (480, 655), (440, 640), (395, 660), (340, 690), (300, 740), (280, 785)), bridge=((476, 582, 517, 531),), bar=500, planks=1.8),
    'rivoli': dict(
        villages='''Rivoli,633,729,2,b;Caprino,504,355,2,a;San Martino,602,312,1,a;Lubiara,712,362,1,r;Pazzon,742,210,1,r;Pesina,196,430,1,l;Lumini,195,109,1,a;Costermano,77,579,1,b
Affi,359,928,1,r;Incaffi,245,952,1,l;Albarè,224,731,1,l;Zuane,585,590,1,l;San Giovanni,452,452,0,r;Canale,768,576,1,a;Osteria,712,606,0,b;Ceraino,733,736,1,r;Dolcè,948,413,1,r;Cavalo,1092,754,1,a
Gaium,744,941,1,r;Colombaro,560,905,0,l;Porcino,767,236,1,r;Tiffaro,468,800,0,l''',
        roads='''Dolcè Ceraino;Rivoli Zuane;Rivoli Colombaro;Caprino Pesina Costermano;Costermano Albarè Affi;Albarè Rivoli;Rivoli Osteria Canale;Caprino San_Martino Pazzon;Lumini Caprino;Affi Colombaro;Zuane Lubiara;Zuane San_Giovanni Caprino''',
        names='Monte Baldo,560,70,18,0;Monte Magnone,805,250,12,-62;Trombalora,505,520,10,-38;Monte Pipolo,430,850,10,0;Monte Moscal,260,885,10,0;Monte Pastello,1056,585,13,0;Adige,905,470,14,-68;Tasso,300,640,10,-80',
        drop='Canale|Biffis|Fosso|Fontane', chapel=(648, 566, 'San Marco')),
    'pyramids': dict(
        villages='''Embabé,770,318,2,l;Bachtil,590,232,1,b;Ouarâq,776,150,1,l;Ouarâq el-Arab,735,205,1,l;Barâgil,470,316,1,b;Boulaq,882,412,2,r;Gizé,752,740,2,l;Vieux Caire,884,772,2,r;Choubra,905,205,1,r
Mit Okba,668,420,0,l;Dokki,742,560,0,l;Kerdasa,175,520,1,b;Boulaq el-Dakrour,610,600,1,l;Kafr Hakim,215,290,1,b;Chanbari,420,72,1,b''',
        tracks='640/0 700/90 735/150 755/230 762/310;762/330 735/420 725/560 745/720 760/900 800/1055;0/470 170/520 400/600 600/690 740/745;590/240 660/280 755/315;905/420 950/430 985/480;900/770 930/640',
        names='Nil,818,120,20,72;Désert de Libye,130,800,16,0;Pyramides de Gizé,300,1008,12,0;Mokattam,1120,640,15,0;Roda,828,712,10,90;Le Caire,978,520,22,0;Citadelle,1062,600,10,0;Omm-Dinar,655,32,9,58',
        pyramids=((309, 961, 9), (298, 978, 8), (287, 991, 5)), city=((930, 440), (985, 425), (1030, 470), (1040, 560), (1030, 640), (985, 660), (950, 625), (925, 540))),
    'friedland': dict(
        villages='''Friedland,842,475,3,b;Posthenen,520,572,1,l;Heinrichsdorf,574,283,1,l;Sortlack,752,645,1,l;Allenau,1025,631,1,r;Kloschenen,882,300,1,r;Georgenau,201,601,1,b''',
        roads='Friedland Heinrichsdorf 380/95 0/168;Friedland Posthenen 480/650 360/775 180/898;Friedland Allenau 1195/790;Friedland 1080/355 1195/322;Friedland 805/200 800/0',
        tracks='520/572 545/440 574/283;752/645 735/600 722/520',
        names='Sortlacker Wald,625,705,14,0;Damerau,752,262,9,0;Mühlenfließ,662,512,10,0;Alle,925,185,13,0;Allenburg,1010,372,9,-32;Königsberg,455,170,9,48;Domnau,300,868,9,0',
        rivers=((9, '735/930 733/880 760/850 800/832 812/800 800/772 828/742 836/706 806/684 800/655 822/632 850/640 875/634 884/612 872/584 842/571 815/578 806/600 790/600 765/592 742/565 738/545 752/520 785/508 820/506 860/492 905/478'),),
        ponds='800/446 815/436 846/448 862/462 850/466 820/458', wood='548/612 610/640 680/632 735/662 730/720 700/780 620/800 545/805 525/720 522/655;726/256 756/246 780/258 776/280 742/282', clear='540/600 740/600 740/800 500/860 500/640;800/210 900/220 900/280 830/320 800/300',
        dry='725/610 800/545 900/545 900/650 850/760 800/935 690/935'),
    'aspern': dict(
        villages='''Aspern,502,404,2,a;Essling,722,446,2,b;Groß-Enzersdorf,905,540,3,r;Breitenlee,594,117,1,a;Hirschstetten,398,236,1,a;Stadlau,308,332,1,l;Kagran,245,165,1,a;Raasdorf,984,133,1,a;Pysdorf,1087,216,1,a;Neuwirtshaus,799,114,0,a
Esslinger Hof,806,285,0,r;Kaiser-Ebersdorf,447,916,2,l;Simmering,120,820,1,b;Albern,560,925,0,b;Mühlleiten,998,840,1,r;Schüttkasten,734,428,0,r;Wittau,1185,722,1,b''',
        roads='Aspern Essling Groß-Enzersdorf Wittau;Aspern Breitenlee;Breitenlee Neuwirtshaus Raasdorf Groß-Enzersdorf;Essling Neuwirtshaus',
        tracks='502/404 450/320 398/236 320/200 245/165;502/404 400/380 350/365 308/332 268/250 245/165;398/236 480/190 594/117;984/133 1030/160 1087/216;120/820 200/875 330/905 447/916 500/930 560/925;905/540 950/690 998/840;502/420 560/520 612/600 618/640 640/740 600/800',
        names='Lobau,730,690,24,0;Marchfeld,860,30,20,0;Donau,330,625,20,48;Prater,190,590,14,40;Gemeindeau,432,470,10,30;Mühlau,618,575,10,0;Lobgrund,600,775,9,48;Donaukanal,300,752,8,24',
        blank=True, wood='240/500 330/480 420/500 500/470 540/520 540/560 420/590 330/540;540/545 600/560 625/600 650/600 700/550 780/535 828/560 845/620 822/720 830/850 960/930 1010/1010 800/1010 700/900 600/790 520/700 440/600;60/470 130/480 240/560 330/650 350/720 250/680 120/610 40/540;860/740 960/720 1000/830 960/900 850/840',
        rivers=((44, '-10/118 60/140 130/185 180/250 200/330 222/410 262/470 320/530 380/600 436/680 490/765 560/838 650/892 730/945 790/1015'), (20, '-10/190 40/260 90/330 160/420 240/505 310/570 390/650'), (34, '455/705 500/790 555/855 640/915 720/968 800/1030'), (11, '-10/532 50/545 90/600 150/650 260/695 380/752 450/800 520/852'),
                (9, '300/505 340/530 380/528 420/575 445/598 480/602 505/585 540/570 575/560 600/580 610/605 612/622 625/632 640/618 648/590 680/562 720/548 775/540 815/552 830/590 846/632 832/670 826/720 822/780 828/850 870/885 920/908 965/910 1000/945 1030/1015'),
                (7, '258/420 285/430 330/430 365/470 400/475 435/470 460/510 500/530 530/540 538/565'), (6, '560/775 585/742 560/715 530/690 535/640 515/600'), (4, '680/670 705/700 712/730'), (4, '560/515 590/505 640/500 700/498')),
        ditch='500/392 545/408 600/428 660/440 715/436;395/250 400/300 395/360 380/430', sand='522/788 548/812 582/846 566/846 538/824 518/800;150/215 165/260 160/300 146/270 140/235', bridge=((522, 852, 560, 812), (560, 812, 598, 772), (612, 634, 624, 622))),
    'vitoria': dict(
        villages='''Vitoria,905,378,3,r;La Puebla,139,905,2,b;Nanclares,240,576,1,b;Subijana de Álava,398,639,1,b;Zumelzu,501,637,1,b;Ariñez,508,507,1,r;Villodas,352,474,1,b;Trespuentes,345,388,1,r;Mendoza,393,297,1,l;Margarita,503,374,1,b;La Hermandad,566,392,1,b
Crispijana,617,338,1,a;Zuazo,654,426,1,r;Gomecha,614,509,1,b;Esquivel,652,613,1,b;Ali,754,343,1,r;Armentia,755,478,1,r;Berrosteguieta,721,601,1,b;Gobeo,690,270,1,b;Abechuco,839,166,1,l;Aranguiz,765,109,1,r;Gamarra Mayor,975,177,1,a;Gamarra Menor,1023,137,1,r;Durana,1058,103,1,r;Arriaga,873,250,1,b
Betoño,985,275,1,r;Elorriaga,1052,354,1,r;Estarrona,539,263,1,b;Hueto Abajo,281,132,1,b;Asteguieta,621,288,1,a;Tuyo,63,797,1,b''',
        roads='Vitoria Gamarra_Mayor;Gamarra_Mayor Durana 1090/0;Vitoria Arriaga Abechuco Aranguiz;Vitoria Elorriaga 1195/360;Mendoza Trespuentes;Mendoza Estarrona Hueto_Abajo;Villodas Trespuentes;Villodas Nanclares;Vitoria Ali Crispijana Margarita;Ariñez Subijana_de_Álava;Vitoria Berrosteguieta 680/705 615/800 620/975;Nanclares Tuyo;Zuazo Crispijana;Esquivel Gomecha;Gamarra_Mayor Gamarra_Menor',
        tracks='139/905 172/860 178/770 188/700 225/655 300/612 370/568 440/532 508/507 560/500 614/507 700/475 760/452 840/410 905/378;765/109 745/60 705/0',
        names='Montes de La Puebla,430,725,16,0;Monte Arrato,150,150,16,0;Zadorra,640,300,11,0;Zadorra,165,790,11,-85;Cerro de Ariñez,462,452,9,0;Bayona,1100,40,9,-70;Pamplona,1130,345,9,8;Bilbao,705,40,9,0',
        drop='canal|ditch|drain'),
    'ligny': dict(
        villages='''Ligny,566,408,2,a;Saint-Amand,356,512,2,l;La Haye,372,432,1,r;Le Hameau,308,382,1,l;Wagnelée,228,275,1,a;Brye,416,262,1,a;Sombreffe,760,270,2,a;Mont-Potriaux,712,300,0,l;Tongrinne,950,368,1,a;Tongrinelle,868,392,0,r;Boignée,855,543,1,b;Balâtre,1066,588,1,b
Fleurus,358,780,3,b;Wangenies,112,848,1,b;Wanfercée,672,914,1,b;Velaine,817,927,1,b;Marbais,222,8,0,r;Botheye,1180,292,0,l;Moulin de Bussy,452,322,0,r;Moulin Naveau,402,718,0,r;Point du Jour,915,262,0,a''',
        roads='125/0 220/60 725/238 Sombreffe Point_du_Jour 1195/330;Fleurus 640/520 835/340 Point_du_Jour 1195/0;Fleurus 285/1000;Fleurus Saint-Amand La_Haye Brye;Saint-Amand Le_Hameau Wagnelée 140/195 220/60;Ligny 640/520;Ligny 725/238;Brye 220/60;Fleurus Wanfercée;Boignée Balâtre;Tongrinne Point_du_Jour;Wangenies Fleurus;Ligny Brye;Boignée 640/520',
        names='Ligne,640,360,10,-38;Chaussée romaine,60,150,9,-55;Les Quatre Bras,300,78,9,14;Namur,1060,262,9,12;Charleroi,300,905,9,-65;Gembloux,1080,95,9,-44',
        tracks='-5/330 60/190 150/20 160/-5', clear='410/400 500/395 500/475 410/475'),
}


def box(name):
    west, south, east, north, nx, ny = BOXES[name]
    unit = (east - west) * 111320 * math.cos(math.radians((north + south) / 2)) / 1200
    return west, south, east, north, round((north - south) * 111200 / unit), unit, nx, ny


def heights(folder, name, nx, ny):
    """Heights on a grid whose first and last points lie on the edges of the plan."""
    import rasterio
    from scipy.ndimage import gaussian_filter, grey_opening, map_coordinates
    west, south, east, north, _, unit, *_ = box(name)
    lon, lat = np.meshgrid(np.linspace(west, east, nx), np.linspace(north, south, ny))
    z = np.zeros((ny, nx), np.float32)
    for a in range(math.floor(south), math.floor(north) + 1):
        for b in range(math.floor(west), math.floor(east) + 1):
            tile = rasterio.open(folder / f'dem_{a}_{b}.tif').read(1)
            here = (np.floor(lat) == a) & (np.floor(lon) == b)
            z[here] = map_coordinates(tile, [(a + 1 - lat[here]) * tile.shape[0] - .5, (lon[here] - b) * tile.shape[1] - .5], order=1, mode='nearest')
    if name == 'aspern':
        # The rubbish hill of Vienna is younger than the battle.
        x, y = (lon - west) / (east - west) * 1200, (north - lat) / (north - south) * 1007
        z[(x > 440) & (x < 560) & (y < 60)] = np.median(z[(x > 560) & (x < 640) & (y < 80)])
    if name in BUILT:
        size = max(3, round(BUILT[name] / (1200 * unit / nx)))
        z = gaussian_filter(grey_opening(z, size=(size, size)), size / 3)
    if name == 'lodi':
        # The troops march over the bridge from bank to bank, not down into the river.
        ax, ay, bx, by = MAPS[name]['bridge'][0]
        x, y = (lon - west) / (east - west) * 1200, (north - lat) / (north - south) * box(name)[4]
        along = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)
        aside = np.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / math.hypot(bx - ax, by - ay)
        ends = [z[np.unravel_index(np.argmin(np.hypot(x - a, y - b)), z.shape)] for a, b in ((ax, ay), (bx, by))]
        on = (along > 0) & (along < 1) & (aside < 5)
        z[on] = np.maximum(z, ends[0] + (ends[1] - ends[0]) * along)[on]
    return z


def save_dem(folder, name):
    *_, height, unit, nx, ny = box(name)
    z = np.maximum(heights(folder, name, nx, ny), 0)
    np.round(z * 10).astype('<i2').tofile(OUT / f'{name}.dem')
    print(f'{name}: height {height}, {unit:.2f} m per unit, grid:{{nx:{nx},ny:{ny},width:{round(1200 * unit)},depth:{round(height * unit)}}}, {z.min():.0f} to {z.max():.0f} m')


def save(name, plan, quality):
    plan.save(OUT / f'{name}.webp', quality=quality, method=6)
    thumb = plan.copy()
    thumb.thumbnail((900, 900))
    thumb.save(OUT / f'{name}-thumb.webp', quality=78, method=6)
    print(name, plan.size, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB', (OUT / f'{name}-thumb.webp').stat().st_size // 1024, 'KB')


def dresden():
    """The Saxon survey sheets, in tiles that the map service allows."""
    west, south, east, north, height, *_ = box('dresden')
    wide, high = 3600, height * 3
    plan = Image.new('RGB', (wide, high))
    for x in range(0, wide, 1200):
        for y in range(0, high, 1200):
            w, h = min(1200, wide - x), min(1200, high - y)
            area = (west + (east - west) * x / wide, north - (north - south) * (y + h) / high, west + (east - west) * (x + w) / wide, north - (north - south) * y / high)
            query = urllib.parse.urlencode(dict(SERVICE='WMS', VERSION='1.1.1', REQUEST='GetMap', LAYERS='meilenblatt', STYLES='', SRS='EPSG:4326', BBOX=','.join(f'{v:.7f}' for v in area), WIDTH=w, HEIGHT=h, FORMAT='image/jpeg'))
            plan.paste(Image.open(io.BytesIO(urllib.request.urlopen(f'{SERVICE}?{query}', timeout=90).read())).convert('RGB'), (x, y))
    save('dresden', plan, 50)


SERVICE = 'https://kosm.geoinformation.htw-dresden.de/geoserver/wms'


def points(text):
    return [tuple(float(v) for v in p.split('/')) for p in text.split()]


def draw(folder, name):
    import re
    import networkx as nx_
    import pyarrow.parquet as pq
    import shapely
    from scipy.ndimage import gaussian_filter
    m = MAPS[name]
    west, south, east, north, height, unit, *_ = box(name)
    wide, high = 1200 * SCALE, height * SCALE
    X = lambda lon: (lon - west) / (east - west) * wide
    Y = lambda lat: (north - lat) / (north - south) * high
    at = lambda text: [(x * SCALE, y * SCALE) for x, y in points(text)]
    size = lambda metres: metres / unit * SCALE

    def table(kind):
        rows = pq.read_table(folder / f'{name}_{kind}.parquet').to_pylist()
        return [(r, shapely.from_wkb(r['geometry'])) for r in rows]

    def fill(mask, shape):
        for part in shapely.get_parts(shape):
            if part.geom_type != 'Polygon':
                continue
            outline = [(X(a), Y(b)) for a, b in part.exterior.coords]
            left, top = max(0, int(min(p[0] for p in outline))), max(0, int(min(p[1] for p in outline)))
            right, bottom = min(wide, int(max(p[0] for p in outline)) + 1), min(high, int(max(p[1] for p in outline)) + 1)
            if right <= left or bottom <= top:
                continue
            piece = Image.new('L', (right - left, bottom - top))
            pen = ImageDraw.Draw(piece)
            pen.polygon([(x - left, y - top) for x, y in outline], fill=255)
            for hole in part.interiors:
                pen.polygon([(X(a) - left, Y(b) - top) for a, b in hole.coords], fill=0)
            mask.bitmap((left, top), piece, fill=255)

    def curve(line):
        """Round the corners of a line drawn by hand (Chaikin)."""
        for _ in range(3):
            line = [line[0]] + [q for a, b in zip(line, line[1:]) for q in ((a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75))] + [line[-1]]
        return line

    def stroke(pen, line, colour, width):
        pen.line(line, fill=colour, width=round(width), joint='curve')
        r = width / 2
        for x, y in line if width > 5 * SCALE else (line[0], line[-1]):
            pen.ellipse([x - r, y - r, x + r, y + r], fill=colour)

    # Ground: shaded heights, from pale valley to brown hill
    z = gaussian_filter(heights(folder, name, 1800, height * 3 // 2), 1)
    dy, dx = np.gradient(z, unit * height / z.shape[0], unit * 1200 / z.shape[1])
    low, top = np.percentile(z, [1, 99])
    slope = min(9, max(1.6, 900 / (top - low + 40)))
    light = (1 + slope * (dx * .6 + dy * .6)) / np.sqrt(1 + (slope * dx) ** 2 + (slope * dy) ** 2)
    shade = np.clip(1 + (light - 1) * .4, .66, 1.12)
    tint = np.clip((z - low) / (top - low), 0, 1)[..., None]
    land = (np.array([240, 236, 212]) * (1 - tint) + np.array([220, 198, 158]) * tint) * shade[..., None]
    plan = Image.fromarray(np.clip(land, 0, 255).astype(np.uint8)).resize((wide, high), Image.BICUBIC)

    woods = Image.new('L', (wide, high))
    pen = ImageDraw.Draw(woods)
    if name not in ('pyramids', 'aspern'):
        for r, s in table('land'):
            if r['subtype'] == 'forest' and 'Polygon' in s.geom_type and s.area * 7e9 > 3e4:
                fill(pen, s)
    for text in m.get('clear', '').split(';'):
        if text:
            pen.polygon(at(text), fill=0)
    for text in m.get('wood', '').split(';'):
        if text:
            line = at(text)
            pen.polygon(curve(line + line[:1]), fill=255)
    speck = np.random.default_rng(7).random((high // 14, wide // 14))
    speck = Image.fromarray((gaussian_filter(speck, .8) * 255).astype(np.uint8)).resize((wide, high), Image.BICUBIC).point(lambda v: 255 if v > 132 else 0)
    leaves = Image.new('RGB', (wide, high), (184, 198, 150))
    leaves.paste((166, 184, 134), mask=speck)
    plan.paste(leaves, mask=woods.filter(ImageFilter.GaussianBlur(3)).point(lambda v: v * 205 // 255))

    water = Image.new('L', (wide, high))
    pen = ImageDraw.Draw(water)
    drop = re.compile(m['drop']) if 'drop' in m else None
    dry = shapely.Polygon([(west + x / 1200 * (east - west), north - y / height * (north - south)) for x, y in points(m['dry'])]) if 'dry' in m else None
    brooks = []
    if not m.get('blank'):
        for r, s in table('water'):
            label = f"{(r['names'] or {}).get('primary') or ''} {r['class']}"
            if r['subtype'] in ('human_made', 'reservoir') or drop and drop.search(label):
                continue
            if dry:
                s = shapely.make_valid(s).difference(dry)
            if s.is_empty:
                continue
            if 'Polygon' in s.geom_type:
                # Lakes and ponds are quarries and reservoirs of a later time.
                if r['subtype'] == 'river':
                    fill(pen, s)
            elif 'Line' in s.geom_type and r['class'] in ('river', 'stream') and name != 'pyramids':
                for part in shapely.get_parts(s):
                    line = [(X(a), Y(b)) for a, b in part.coords]
                    # A long dead straight stream is a ditch of today.
                    if math.dist(line[0], line[-1]) < 60 * SCALE or sum(map(math.dist, line, line[1:])) > 1.02 * math.dist(line[0], line[-1]):
                        brooks.append((line, r['class']))
    ink = ImageDraw.Draw(plan)
    for line, kind in brooks:
        stroke(ink, line, (104, 146, 166), 9 if kind == 'river' else 6)
    for width, text in m.get('rivers', ()):
        stroke(pen, curve(at(text)), 255, width * SCALE)
    if 'ponds' in m:
        pen.polygon(at(m['ponds']), fill=255)
    if name == 'pyramids':
        # The island of Zamalek was still a row of sandbanks.
        pen.polygon(curve(at('800/330 835/318 846/380 852/440 870/500 862/560 838/605 800/600 792/540 780/470 768/400 800/330')), fill=255)
    for text in m.get('sand', '').split(';'):
        if text:
            pen.polygon(curve(at(text) + at(text)[:1]), fill=0)
    if name == 'pyramids':
        for text in ('805/402 818/396 826/425 822/452 810/440', '812/470 824/466 830/500 822/528 812/505'):
            pen.polygon(curve(at(text) + at(text)[:1]), fill=0)
    plan.paste((158, 191, 203), mask=water)
    edge = np.asarray(water.filter(ImageFilter.GaussianBlur(4)), dtype=np.int16)
    plan.paste((82, 112, 124), mask=Image.fromarray(np.clip(255 - np.abs(edge - 128) * 4, 0, 255).astype(np.uint8)).point(lambda v: v * 190 // 255))
    ink = ImageDraw.Draw(plan)
    for text in m.get('ditch', '').split(';'):
        if text:
            stroke(ink, curve(at(text)), (122, 104, 78), 7)

    villages = {n.strip(): (float(x) * SCALE, float(y) * SCALE, int(k), side) for n, x, y, k, side in (v.split(',') for v in m['villages'].replace('\n', ';').split(';')) if float(x)}
    find = {n.replace(' ', '_'): v for n, v in villages.items()}
    ways = [curve(at(text)) for text in m.get('tracks', '').split(';') if text]
    if 'roads' in m:
        graph = nx_.Graph()
        cost = {'trunk': 1.6, 'primary': 1, 'secondary': 1, 'tertiary': 1.05, 'unclassified': 1.2, 'residential': 1.4, 'track': 1.7, 'service': 2.2, 'living_street': 1.4}
        for r, s in table('segment'):
            if r['class'] in cost and s.geom_type == 'LineString':
                line = [(round(X(a), 1), round(Y(b), 1)) for a, b in s.coords]
                for a, b in zip(line, line[1:]):
                    graph.add_edge(a, b, weight=math.dist(a, b) * cost[r['class']])
        main = graph.subgraph(max(nx_.connected_components(graph), key=len))
        nodes = np.array(main.nodes)
        near = lambda p: tuple(nodes[np.argmin(np.hypot(nodes[:, 0] - p[0], nodes[:, 1] - p[1]))])
        for road in m['roads'].replace('\n', ';').split(';'):
            stops = [find[s][:2] if s in find else tuple(float(v) * SCALE for v in s.split('/')) for s in road.split()]
            for a, b in zip(stops, stops[1:]):
                ways.append(nx_.shortest_path(main, near(a), near(b), weight='weight'))
    for colour, width in (((126, 92, 64), 13), ((243, 214, 164), 7)):
        for way in ways:
            ink.line(way, fill=colour, width=width, joint='curve')
    for x0, y0, x1, y1 in m.get('bridge', ()):
        ink.line([x0 * SCALE, y0 * SCALE, x1 * SCALE, y1 * SCALE], fill=(70, 44, 30), width=round(20 * m.get('planks', 1)))
        ink.line([x0 * SCALE, y0 * SCALE, x1 * SCALE, y1 * SCALE], fill=(236, 214, 172), width=round(8 * m.get('planks', 1)))

    fonts = '/usr/share/fonts/truetype/liberation/LiberationSerif-'
    font = lambda style, points_: ImageFont.truetype(f'{fonts}{style}.ttf', round(points_ * SCALE))
    paper = (248, 243, 226)

    def houses(x, y, count, reach, seed):
        dice = np.random.default_rng(seed)
        for _ in range(count):
            a, d = dice.random() * 6.283, reach * dice.random() ** .7
            hx, hy, turn = x + math.cos(a) * d, y + math.sin(a) * d * .8, dice.choice([.3, 1.87])
            long, short = size(dice.uniform(28, 46)), size(dice.uniform(14, 22))
            c, s = math.cos(turn), math.sin(turn)
            ink.polygon([(hx + u * long / 2 * c - v * short / 2 * s, hy + u * long / 2 * s + v * short / 2 * c) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))], fill=(150, 72, 52))
    if 'city' in m:
        ink.polygon(curve([(x * SCALE, y * SCALE) for x, y in m['city'] + m['city'][:1]]), fill=(214, 172, 140), outline=(120, 70, 50), width=8)
        dice = np.random.default_rng(3)
        xs, ys = zip(*m['city'])
        for _ in range(520):
            x, y = dice.uniform(min(xs), max(xs)), dice.uniform(min(ys), max(ys))
            if shapely.contains_xy(shapely.Polygon(m['city']), x, y):
                houses(x * SCALE, y * SCALE, 1, 1, int(x * 1000 + y))
    for x, y, r in m.get('pyramids', ()):
        x, y, r = x * SCALE, y * SCALE, r * SCALE * .55
        ink.polygon([(x - r, y + r), (x + r, y + r), (x + r, y - r), (x - r, y - r)], fill=(226, 196, 140), outline=(90, 62, 40), width=5)
        ink.line([x - r, y - r, x + r, y + r], fill=(90, 62, 40), width=4)
        ink.line([x - r, y + r, x + r, y - r], fill=(90, 62, 40), width=4)
    for i, (n, (x, y, k, _)) in enumerate(villages.items()):
        houses(x, y, (3, 16, 34, 110)[k], size((45, 150, 260, 420)[k]), i)
    if 'chapel' in m:
        x, y, n = m['chapel']
        villages[n] = (x * SCALE, y * SCALE, 0, 'r')
        houses(x * SCALE, y * SCALE, 2, 6, 99)
    for text in m['names'].split(';'):
        n, x, y, points_, turn = text.split(',')
        if points_ == '0':
            continue
        style = font('Italic', float(points_))
        label = Image.new('L', (round(style.getlength(n)) + 80, round(float(points_) * SCALE * 2)))
        ImageDraw.Draw(label).text((label.width / 2, label.height / 2), n, font=style, fill=255, anchor='mm')
        glow = label.filter(ImageFilter.GaussianBlur(9)).point(lambda v: min(255, v * 2))
        label, glow = (p.rotate(-float(turn), expand=True, resample=Image.BICUBIC) for p in (label, glow))
        corner = round(float(x) * SCALE - label.width / 2), round(float(y) * SCALE - label.height / 2)
        wet = n in ('Nil', 'Adda', 'Donau', 'Adige', 'Alle', 'Zadorra', 'Ligne', 'Tasso', 'Mühlenfließ', 'Donaukanal')
        if not wet:
            plan.paste(paper, corner, glow.point(lambda v: v * 150 // 255))
        plan.paste((46, 84, 108) if wet else (96, 78, 58), corner, label)
    ink = ImageDraw.Draw(plan)
    for n, (x, y, k, side) in villages.items():
        gap = size((45, 120, 215, 360)[k]) + 2 * SCALE
        spot, anchor = {'r': ((x + gap, y), 'lm'), 'l': ((x - gap, y), 'rm'), 'a': ((x, y - gap), 'ms'), 'b': ((x, y + gap), 'mt')}[side]
        ink.text(spot, n, font=font('Bold' if k == 3 else 'Regular', (9, 11, 13.5, 17)[k]), fill=(46, 36, 30), anchor=anchor, stroke_width=round(1.2 * SCALE), stroke_fill=paper)

    # Scale of two kilometres, or of one
    bar = m.get('bar', 1000)
    x, y, km = 30 * SCALE, (height - 20) * SCALE, size(bar)
    ink.rectangle([x - 8 * SCALE, y - 17 * SCALE, x + 2 * km + 26 * SCALE, y + 9 * SCALE], fill=paper)
    for i in range(2):
        ink.rectangle([x + i * km, y, x + (i + 1) * km, y + 4 * SCALE], fill=paper if i else (60, 46, 38), outline=(60, 46, 38), width=4)
        ink.text((x + i * 2 * km, y - 2 * SCALE), f'{bar // 500} km' if i else '0', font=font('Regular', 11), fill=(46, 36, 30), anchor='ms')
    save(name, plan.resize((3600, height * 3), Image.LANCZOS), 74)


if __name__ == '__main__':
    source, wanted = Path(sys.argv[1]), sys.argv[2:] or list(BOXES)
    for battle in wanted:
        save_dem(source, battle)
        dresden() if battle == 'dresden' else draw(source, battle)
