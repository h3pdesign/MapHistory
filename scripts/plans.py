"""Build the ground plans of ancient cities and sites: python3 scripts/plans.py SOURCES

Reads data/plans and writes public/plans: map.json (what lies where), one file for each city, one for each square of
five degrees with the remains of the sites in sites.txt, and egypt.json with the smaller sites of egypt.txt.

SOURCES holds extracts of Overture Maps release 2026-12-16.0, which come from OpenStreetMap (ODbL), as parquet files:
building, infrastructure, land_use, segment and water for the boxes in CITIES, each with the name of its extract and an underscore
in front (rome_building.parquet), and sites_ building, infrastructure and land_use for the circles in sites.txt. The segments of
london_, paris_, berlin_, hamburg_, beijing_ and the European cities beside them also have the column tunnel, true where rail_flags has is_tunnel. london_today and so on hold
the bounds of all buildings of today, and london_1893 those of about 1893 from https://zenodo.org/records/25199855 (CC BY 4.0).
stonehenge_land has the stones, stonehenge_aerial.geojson the earthworks of Historic England's aerial mapping (layer HE_AIM_data,
Open Government Licence) in the box -1.90,51.155,-1.755,51.215.
In dubai_ and abudhabi_ the names are the English ones, motorways count as primary and the metro as light_rail.
In marrakesh_ the Arabic part of names in two scripts is left out, and the building at -7.9956,31.63123 (Bab Doukkala Mosque) has no name.
With names of cities after SOURCES only these and the sites are built. Without the extracts of the sites those files stay as they are. Needs pyarrow, numpy and Shapely.

A line in a city file holds
  kind | rank | first year | last year | certainty | English | German | shape, and if needed | English note | German note for the card
kind      g ground of the city (rank 8: bare land, where the coast of the map is coarser than the shore of the plan), v quarter that was destroyed, e railway, h water, i land that is now under water or built over, or that was reclaimed from the sea, with its shore as lines, w wall, q aqueduct or canal, r street,
          j district or hill (an area is tinted), B boundary (an area, drawn as a dashed line), a square, t temple or church, x other building, s theatre, circus or stadium, m baths, b palace,
          f fortress, n tomb, p pyramid, o garden, k bank of earth, d ditch, c pit or post hole, u sarsen stone, l bluestone, z area whose surveyed remains are drawn without names,
          y area whose surveyed remains are drawn with the names they have in OpenStreetMap; in place of the English name stand
          patterns of names to leave out, divided by semicolons. A z area with the name terraces shows its retaining walls too
          An h line with areas and lines continues the sea of the map: the lines are its shores
rank      from 0 (its name shows first) to 3, and 4 and 5 for names within a monument
years     empty means open; below zero BCE
certainty empty: known outline; ~: simplified; ?: position or shape uncertain
German    empty means the same as in English; the name - means none
shape     parts joined by +. Points are lon,lat, or along;across in metres from the origin line of the file.
          Azimuths count clockwise from north. Lengths are in metres.
  at:lon,lat[,metres]  the smallest outline in OpenStreetMap around a point, of at least so many square metres
  with:lon,lat[,metres]  the same for a building, with the walls and steps surveyed on it
  square:lon,lat[,metres]  the rectangle around the outline at a point, for pyramids        lake:lon,lat   the water around a point, for waters without a name
  wall:lon,lat    the surveyed walls that touch each other, from the one nearest to a point        sea:  the sea, joined with the parts after it        paths:class,class   footways inside the ground of the city
  osm:Name[@lon,lat]  road:Name  walls:Name      outlines and lines in OpenStreetMap; water:Name takes the area of the river, water:Name!Word leaves out ponds and what has this word in its name
  rect:POINT,length,width,azimuth        temple: the same with an inner cella        court: the same and the depth of its wings
  egyptian:POINT,length,width,azimuth of the entrance  the scheme of an Egyptian temple: pylon, court, columned hall and sanctuary
  church:POINT,west,east,width,azimuth of the east end[,transept,its width[,metres east of the crossing,length,width of a further one ...]]  a church
                  from metres west of its crossing to metres east of it, with a round apse; without a transept of its own if that is 0
  theatre:POINT,diameter,azimuth of the stage[,diameter of the orchestra[,length and depth of a Roman stage]]        circle:POINT,diameter[,inner diameter]
  oval:POINT,length,width,azimuth[,arena length,width]        circus:POINT,length,width,azimuth of the round end
  road:Name@lon,lat,radius  only the part of a road within a circle        basin:Name  a lake, canal or dock by name, as an area or else as a line
  net:main[;POINTS]  main roads of today, in an area if there are points        net:rail  railways of today above ground        net:POINTS!Name;Name  streets of today inside an area, without those named
  built:EXTRACT,metres[,near lon,lat]  ground covered by the buildings of an extract, with gaps up to twice the metres closed
  waters:metres[;POINTS]  all rivers, canals, lakes and docks of at least so many square metres, in an area if there are points
  A - B  the part A without the part B, for example a suburb without the town that it surrounds
  A & B  parts that touch or overlap, drawn as one, such as the walls of a castle
  mapped:LAYER;WORDS  earthworks of the aerial mapping by layer, and by the number or, as a pattern, the type of the monument
  stone:lon,lat  the surveyed stone at a point
  every:LAYER;CLASSES;least;POINTS  all outlines and lines of some classes (* for all) inside an area, of at least so many square metres or
                  metres. The layer part holds parts of buildings, such as towers. Buildings that an earlier line drew are left out
  streams:least;POINTS  rivers, streams and canals that are only lines, where no area of water covers them
  drawn:NAME,lon,lat,azimuth  walls room by room, measured on the plan of an excavation: a part of data/plans/drawn/CITY.json, which holds
                  its outlines and rooms in centimetres east and north of the point, turned clockwise by the azimuth
  floor:NAME,lon,lat,azimuth  the ground that these walls enclose
  outline:NAME  areas and lines traced or computed beforehand: a part of data/plans/drawn/CITY.json, in 1e-5 degrees, each number
                  counted from the one before
  river:POINTS,width,start,end  water along a line, in a curve. It narrows to a point over so many metres at its start and end, where its further
                  course is not drawn; 0 where it meets other water
  poly:POINTS  round:POINTS (corners rounded off)  line:POINTS  way:POINTS,width  grid:along,across (streets inside the ground of the city)  l:POINT (name only; joined to an area the place of its name)
A line =|SCHEME key=value ... draws the columns, walls and seats of the building in the line before it, see scripts/building_plans.py.
plans.py insides CITY... draws only these lines again, in the plan that is there and without any extract.
"""
import collections
import functools
import json
import math
import re
import sys
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely
from shapely import affinity
from shapely.geometry import LineString, MultiLineString, Point, Polygon, box
from shapely.ops import linemerge, unary_union

from building_plans import inside

root, source = Path(__file__).resolve().parents[1], Path(sys.argv[1])
METRES = 111195

# id: extract and box, or only the box if the extract has the name of the city. src/plans.js has the names and years.
CITIES = {
    'rome': ('rome', [12.44, 41.86, 12.55, 41.93]),
    'alexandria': ('alex', [29.84, 31.14, 29.97, 31.23]),
    'london': ('london', [-0.53, 51.27, 0.35, 51.71]),
    'paris': ('paris', [2.245, 48.81, 2.42, 48.905]),
    'berlin': ('berlin', [13.27, 52.465, 13.48, 52.565]),
    'potsdam': ('potsdam', [12.99, 52.375, 13.11, 52.43]),
    'hamburg': ('hamburg', [9.91, 53.515, 10.07, 53.60]),
    'stonehenge': ('stonehenge', [-1.875, 51.155, -1.755, 51.215]),
    'beijing': ('beijing', [116.29, 39.84, 116.47, 40.00]),
    'versailles': [2.072, 48.789, 2.150, 48.824],
    'vienna': [16.292, 48.164, 16.453, 48.253],
    'prague': [14.338, 50.045, 14.492, 50.125],
    'copenhagen': [12.498, 55.64, 12.658, 55.72],
    'amsterdam': [4.821, 52.335, 4.969, 52.407],
    'madrid': [-3.759, 40.372, -3.641, 40.462],
    'lisbon': [-9.215, 38.677, -9.065, 38.749],
    'moscow': [37.506, 55.698, 37.73, 55.806],
    'petersburg': [30.189, 59.891, 30.441, 59.989],
    'stockholm': [17.982, 59.29, 18.158, 59.362],
    'warsaw': [20.931, 52.189, 21.093, 52.287],
    'budapest': [18.968, 47.446, 19.128, 47.554],
    'venice': [12.288, 45.394, 12.436, 45.508],
    'florence': [11.212, 43.744, 11.3, 43.798],
    'edinburgh': [-3.273, 55.919, -3.113, 55.981],
    'dublin': [-6.34, 53.315, -6.19, 53.377],
    'brussels': [4.289, 50.811, 4.417, 50.883],
    'antwerp': [4.345, 51.183, 4.459, 51.255],
    'bruges': [3.189, 51.189, 3.261, 51.229],
    'munich': [11.508, 48.102, 11.642, 48.174],
    'nuremberg': [11.03, 49.425, 11.126, 49.483],
    'frankfurt': [8.619, 50.082, 8.745, 50.14],
    'luebeck': [10.646, 53.844, 10.726, 53.89],
    'dresden': [13.676, 51.024, 13.804, 51.082],
    'zittau': [14.77, 50.875, 14.85, 50.918],
    'heidelbergcity': [8.658, 49.390, 8.742, 49.434],
    'koenigsberg': [20.448, 54.683, 20.572, 54.737],
    'hedeby': [9.5, 54.468, 9.63, 54.526],
    'lindholm': ('lh', [9.9055, 57.0733, 9.9190, 57.0807]),
    'trelleborg': [11.2600, 55.3907, 11.2722, 55.3972],
    'fyrkat': [9.7650, 56.6202, 9.7760, 56.6262],
    'aggersborg': [9.2490, 56.9922, 9.2620, 56.9990],
    'jelling': [9.4120, 55.7530, 9.4280, 55.7612],
    'birka': [17.5355, 59.3303, 17.5540, 59.3400],
    'olduppsala': [17.6225, 59.8948, 17.6440, 59.9060],
    'dybbol': [9.674, 54.867, 9.816, 54.945],
    'krakow': [19.882, 50.031, 19.994, 50.089],
    'kyiv': [30.451, 50.405, 30.593, 50.495],
    'novgorod': [31.22, 58.493, 31.33, 58.551],
    'granada': [-3.623, 37.158, -3.565, 37.194],
    'seville': [-6.034, 37.357, -5.952, 37.419],
    'barcelona': [2.112, 41.349, 2.232, 41.425],
    'genoa': [8.88, 44.383, 8.98, 44.437],
    'oslo': [10.664, 59.883, 10.826, 59.941],
    'helsinki': [24.872, 60.135, 25.024, 60.207],
    'riga': [24.044, 56.921, 24.176, 56.979],
    'tallinn': [24.677, 59.413, 24.819, 59.463],
    'belgrade': [20.407, 44.788, 20.509, 44.846],
    'valletta': [14.487, 35.874, 14.54, 35.911],
    'mdina': [14.387, 35.874, 14.414, 35.892],
    'flensburg': [9.395, 54.765, 9.477, 54.809],
    'gdansk': [18.601, 54.324, 18.699, 54.374],
    'bremen': [8.690, 53.045, 8.860, 53.145],
    'visby': [18.242, 57.617, 18.35, 57.667],
    'dortmund': [7.429, 51.492, 7.505, 51.536],
    'muenster': [7.59, 51.941, 7.666, 51.985],
    'osnabrueck': [8.003, 52.255, 8.079, 52.299],
    'soest': [8.068, 51.551, 8.144, 51.595],
    'dorpat': [26.678, 58.358, 26.768, 58.402],
    'greifswald': [13.341, 54.074, 13.421, 54.118],
    'stettin': [14.521, 53.402, 14.599, 53.446],
    'stralsund': [13.05, 54.294, 13.13, 54.338],
    'deventer': [6.122, 52.23, 6.198, 52.274],
    'kampen': [5.879, 52.537, 5.955, 52.581],
    'zwolle': [6.055, 52.49, 6.131, 52.534],
    'elblag': [19.356, 54.136, 19.436, 54.18],
    'torun': [18.566, 52.988, 18.644, 53.032],
    'breslau': [16.996, 51.087, 17.07, 51.131],
    'kalmar': [16.323, 56.642, 16.409, 56.686],
    'rostock': [12.1, 54.067, 12.18, 54.111],
    'wismar': [11.426, 53.869, 11.506, 53.913],
    'brunswick': [10.479, 52.241, 10.555, 52.285],
    'goslar': [10.391, 51.884, 10.467, 51.928],
    'lueneburg': [10.37, 53.228, 10.448, 53.272],
    'magdeburg': [11.601, 52.11, 11.677, 52.154],
    'aarhus': [10.168, 56.137, 10.257, 56.18],
    'bergen': [5.278, 60.373, 5.372, 60.417],
    'trondheim': [10.343, 63.411, 10.447, 63.470],
    'dubrovnik': [18.05, 42.617, 18.142, 42.678],
    'korcula': [17.105, 42.938, 17.18, 42.984],
    'frankfurtoder': [14.525, 52.328, 14.583, 52.36],
    'salzwedel': [11.122, 52.835, 11.182, 52.867],
    'stendal': [11.831, 52.59, 11.891, 52.622],
    'hamelin': [9.327, 52.089, 9.385, 52.121],
    'hamm': [7.79, 51.665, 7.848, 51.697],
    'herford': [8.643, 52.098, 8.701, 52.13],
    'lemgo': [8.872, 52.012, 8.93, 52.044],
    'lippstadt': [8.318, 51.66, 8.376, 51.692],
    'minden': [8.888, 52.272, 8.946, 52.304],
    'paderborn': [8.726, 51.702, 8.784, 51.734],
    'warburg': [9.119, 51.473, 9.177, 51.505],
    'fellin': [25.565, 58.347, 25.633, 58.379],
    'pernau': [24.464, 58.37, 24.532, 58.402],
    'wenden': [25.242, 57.297, 25.308, 57.329],
    'windau': [21.534, 57.38, 21.6, 57.412],
    'anklam': [13.658, 53.84, 13.718, 53.872],
    'demmin': [13.002, 53.892, 13.064, 53.924],
    'kolberg': [15.545, 54.16, 15.607, 54.192],
    'stargard': [15.016, 53.321, 15.076, 53.353],
    'wolgast': [13.746, 54.038, 13.808, 54.07],
    'arnhem': [5.881, 51.963, 5.939, 51.995],
    'dinant': [4.886, 50.24, 4.942, 50.272],
    'groningen': [6.537, 53.202, 6.597, 53.234],
    'harderwijk': [5.589, 52.334, 5.647, 52.366],
    'nijmegen': [5.836, 51.831, 5.894, 51.863],
    'roermond': [5.957, 51.18, 6.015, 51.212],
    'stavoren': [5.329, 52.867, 5.389, 52.899],
    'zutphen': [6.166, 52.125, 6.224, 52.157],
    'braniewo': [19.793, 54.366, 19.855, 54.398],
    'chelmno': [18.394, 53.333, 18.454, 53.365],
    'duisburg': [6.732, 51.419, 6.79, 51.451],
    'neuss': [6.664, 51.182, 6.722, 51.214],
    'wesel': [6.583, 51.641, 6.641, 51.673],
    'nykoeping': [16.983, 58.742, 17.053, 58.774],
    'erfurt': [10.985, 50.953, 11.075, 51.0], 'weimar': [11.286, 50.936, 11.392, 51.008], 'buchenwald': ('weimar', [11.225, 51.004, 11.283, 51.036]), 'jena': [11.535, 50.87, 11.645, 50.962],
    'kiel': [10.085, 54.295, 10.222, 54.405],
    'wilhelmshaven': [8.022, 53.492, 8.195, 53.618],
    'bremerhaven': [8.510, 53.500, 8.625, 53.612],
    'cuxhaven': [8.645, 53.835, 8.785, 53.900],
    'buxtehude': [9.67, 53.46, 9.73, 53.492],
    'einbeck': [9.838, 51.802, 9.896, 51.834],
    'goettingen': [9.906, 51.517, 9.964, 51.549],
    'halberstadt': [11.023, 51.879, 11.081, 51.911],
    'hanover': [9.707, 52.356, 9.765, 52.388],
    'hildesheim': [9.923, 52.137, 9.981, 52.169],
    'quedlinburg': [11.113, 51.773, 11.171, 51.805],
    'stade': [9.446, 53.587, 9.506, 53.619],
    'brandenburg': [12.532, 52.402, 12.576, 52.426],
    'gardelegen': [11.37, 52.515, 11.414, 52.539],
    'havelberg': [12.053, 52.813, 12.097, 52.837],
    'kyritz': [12.376, 52.931, 12.42, 52.955],
    'osterburg': [11.732, 52.779, 11.776, 52.803],
    'perleberg': [11.841, 53.064, 11.885, 53.088],
    'pritzwalk': [12.155, 53.138, 12.199, 53.162],
    'seehausen': [11.731, 52.879, 11.775, 52.903],
    'tangermuende': [11.949, 52.529, 11.993, 52.553],
    'werben': [11.96, 52.849, 12.004, 52.873],
    'ahlen': [7.868, 51.751, 7.912, 51.775],
    'altena': [7.652, 51.282, 7.696, 51.306],
    'arnsberg': [8.042, 51.385, 8.086, 51.409],
    'attendorn': [7.882, 51.114, 7.924, 51.138],
    'balve': [7.842, 51.319, 7.886, 51.343],
    'beckum': [8.019, 51.743, 8.063, 51.767],
    'belecke': [8.317, 51.472, 8.361, 51.496],
    'bielefeld': [8.51, 52.008, 8.554, 52.032],
    'billerbeck': [7.269, 51.966, 7.313, 51.99],
    'blankenstein': [7.205, 51.395, 7.249, 51.419],
    'bocholt': [6.593, 51.826, 6.637, 51.85],
    'bochum': [7.197, 51.47, 7.241, 51.494],
    'borgentreich': [9.219, 51.558, 9.263, 51.582],
    'borken': [6.837, 51.832, 6.881, 51.856],
    'brakel': [9.162, 51.705, 9.206, 51.729],
    'breckerfeld': [7.444, 51.248, 7.488, 51.272],
    'brilon': [8.546, 51.384, 8.59, 51.408],
    'boedefeld': [8.371, 51.235, 8.415, 51.259],
    'coesfeld': [7.146, 51.933, 7.19, 51.957],
    'dorsten': [6.942, 51.648, 6.986, 51.672],
    'drolshagen': [7.756, 51.012, 7.798, 51.036],
    'duelmen': [7.255, 51.818, 7.299, 51.842],
    'eversberg': [8.314, 51.357, 8.358, 51.381],
    'freienohl': [8.149, 51.363, 8.193, 51.387],
    'fuerstenau': [7.655, 52.505, 7.699, 52.529],
    'geseke': [8.488, 51.63, 8.532, 51.654],
    'grevenstein': [8.107, 51.291, 8.151, 51.315],
    'hachen': [7.961, 51.366, 8.005, 51.39],
    'hagen': [7.455, 51.344, 7.499, 51.368],
    'haltern': [7.165, 51.731, 7.209, 51.755],
    'haseluenne': [7.464, 52.662, 7.508, 52.686],
    'hattingen': [7.161, 51.386, 7.205, 51.41],
    'hirschberg': [8.254, 51.418, 8.298, 51.442],
    'hoerde': [7.478, 51.471, 7.522, 51.495],
    'hoexter': [9.359, 51.762, 9.403, 51.786],
    'huesten': [7.973, 51.417, 8.017, 51.441],
    'iserlohn': [7.676, 51.362, 7.72, 51.386],
    'kallenhardt': [8.403, 51.441, 8.447, 51.465],
    'kamen': [7.643, 51.58, 7.687, 51.604],
    'korbach': [8.852, 51.259, 8.896, 51.283],
    'luedenscheid': [7.611, 51.204, 7.655, 51.228],
    'luenen': [7.502, 51.601, 7.546, 51.625],
    'marsberg': [8.834, 51.448, 8.878, 51.472],
    'medebach': [8.682, 51.186, 8.726, 51.21],
    'melle': [8.315, 52.191, 8.359, 52.215],
    'menden': [7.773, 51.426, 7.817, 51.45],
    'meppen': [7.27, 52.679, 7.314, 52.703],
    'neheim': [7.938, 51.441, 7.982, 51.465],
    'neuenrade': [7.759, 51.27, 7.803, 51.294],
    'nieheim': [9.089, 51.792, 9.133, 51.816],
    'olpe': [7.824, 51.018, 7.866, 51.042],
    'peckelsheim': [9.107, 51.585, 9.151, 51.609],
    'plettenberg': [7.85, 51.201, 7.894, 51.225],
    'quakenbrueck': [7.935, 52.664, 7.979, 52.688],
    'recklinghausen': [7.176, 51.603, 7.22, 51.627],
    'rheine': [7.416, 52.267, 7.46, 52.291],
    'ruethen': [8.411, 51.479, 8.455, 51.503],
    'schmallenberg': [8.262, 51.136, 8.306, 51.16],
    'schwerte': [7.547, 51.429, 7.591, 51.453],
    'schuettorf': [7.201, 52.31, 7.245, 52.334],
    'sundern': [7.983, 51.316, 8.027, 51.34],
    'telgte': [7.764, 51.972, 7.808, 51.996],
    'unna': [7.668, 51.523, 7.712, 51.547],
    'vreden': [6.801, 52.024, 6.845, 52.048],
    'warendorf': [7.967, 51.94, 8.011, 51.964],
    'warstein': [8.328, 51.435, 8.372, 51.459],
    'wattenscheid': [7.111, 51.469, 7.155, 51.493],
    'werl': [7.892, 51.541, 7.936, 51.565],
    'werne': [7.613, 51.65, 7.657, 51.674],
    'westhofen': [7.505, 51.41, 7.549, 51.434],
    'wetter': [7.378, 51.377, 7.422, 51.401],
    'wiedenbrueck': [8.288, 51.823, 8.332, 51.847],
    'winterberg': [8.511, 51.182, 8.555, 51.206],
    'goldingen': [21.948, 56.958, 21.998, 56.982],
    'hasenpoth': [21.577, 56.709, 21.627, 56.733],
    'kokenhusen': [25.396, 56.627, 25.446, 56.651],
    'lemsal': [24.688, 57.503, 24.738, 57.527],
    'roop': [24.921, 57.336, 24.971, 57.36],
    'wolmar': [25.401, 57.527, 25.451, 57.551],
    'belgard': [15.967, 53.993, 16.013, 54.017],
    'cammin': [14.746, 53.96, 14.792, 53.984],
    'damm': [14.644, 53.385, 14.69, 53.409],
    'gollnow': [14.805, 53.552, 14.851, 53.576],
    'greifenberg': [15.176, 53.903, 15.222, 53.927],
    'koeslin': [16.159, 54.178, 16.205, 54.202],
    'pasewalk': [13.966, 53.492, 14.012, 53.516],
    'ruegenwalde': [16.388, 54.41, 16.434, 54.434],
    'schlawe': [16.656, 54.351, 16.702, 54.375],
    'stolp': [17.008, 54.455, 17.054, 54.479],
    'treptow': [15.243, 54.051, 15.289, 54.075],
    'wollin': [14.592, 53.832, 14.638, 53.856],
    'bolsward': [5.501, 53.05, 5.545, 53.074],
    'doesburg': [6.112, 52.003, 6.156, 52.027],
    'elburg': [5.812, 52.436, 5.856, 52.46],
    'hattem': [6.048, 52.462, 6.092, 52.486],
    'hindeloopen': [5.377, 52.931, 5.421, 52.955],
    'oldenzaal': [6.906, 52.3, 6.95, 52.324],
    'ommen': [6.401, 52.507, 6.445, 52.531],
    'tiel': [5.415, 51.876, 5.459, 51.9],
    'venlo': [6.147, 51.359, 6.191, 51.383],
    'zaltbommel': [5.226, 51.802, 5.27, 51.826],
    'poznan': [16.912, 52.397, 16.956, 52.421],
    'dinslaken': [6.711, 51.549, 6.755, 51.573],
    'emmerich': [6.22, 51.818, 6.264, 51.842],
    'essen': [6.991, 51.445, 7.035, 51.469],
    'geldern': [6.3, 51.505, 6.344, 51.529],
    'grieth': [6.295, 51.775, 6.339, 51.799],
    'kalkar': [6.27, 51.727, 6.314, 51.751],
    'lennep': [7.235, 51.181, 7.279, 51.205],
    'ratingen': [6.827, 51.285, 6.871, 51.309],
    'rees': [6.375, 51.745, 6.419, 51.769],
    'solingen': [7.062, 51.159, 7.106, 51.183],
    'wipperfuerth': [7.377, 51.105, 7.419, 51.129],
    'hallesaale': [11.948, 51.471, 11.992, 51.495],
    'merseburg': [11.977, 51.343, 12.021, 51.367],
    'muehlhausen': [10.438, 51.195, 10.482, 51.219],
    'naumburg': [11.788, 51.14, 11.832, 51.164],
    'sontra': [9.914, 51.058, 9.956, 51.082],
    'alfeld': [9.803, 51.975, 9.847, 51.999],
    'aschersleben': [11.434, 51.744, 11.478, 51.768],
    'bockenem': [10.107, 51.997, 10.151, 52.021],
    'duderstadt': [10.238, 51.5, 10.282, 51.524],
    'gronau': [9.753, 52.072, 9.797, 52.096],
    'helmstedt': [10.989, 52.216, 11.033, 52.24],
    'nordhausen': [10.773, 51.49, 10.817, 51.514],
    'northeim': [9.978, 51.694, 10.022, 51.718],
    'osterode': [10.229, 51.716, 10.273, 51.74],
    'uelzen': [10.539, 52.953, 10.583, 52.977],
    'uslar': [9.613, 51.647, 9.657, 51.671],
    'dubai': [55.081, 25.04, 55.42, 25.32],
    'abudhabi': [54.28, 24.36, 54.63, 24.58],
    'newyork': [-74.262, 40.493, -73.698, 40.922],
    'boston': [-71.148, 42.312, -71.002, 42.394],
    'washington': [-77.1, 38.842, -76.95, 38.972],
    'sanfrancisco': [-122.56, 37.689, -122.315, 37.851],
    'sydney': [151.172, -33.895, 151.246, -33.837],
    'marrakesh': [-8.038, 31.582, -7.947, 31.658],
    'cairo': [31.198, 29.988, 31.302, 30.082],
    'damascus': [36.265, 33.485, 36.341, 33.539],
    'baghdad': [44.326, 33.3, 44.444, 33.39],
    'tehran': [51.363, 35.64, 51.473, 35.73],
    'bangkok': [100.452, 13.712, 100.544, 13.792],
    'melbourne': [144.906, -37.855, 145.02, -37.775],
    'philadelphia': [-75.219, 39.917, -75.101, 39.989],
    'chicago': [-87.698, 41.826, -87.566, 41.934],
    'villemarie': [-73.618, 45.471, -73.502, 45.543],
    'ottawa': [-75.748, 45.393, -75.646, 45.451],
    'quebec': [-71.258, 46.785, -71.166, 46.839],
    'tokyo': [139.689, 35.64, 139.821, 35.73],
    'kyoto': [135.698, 34.96, 135.812, 35.06],
    'seoul': [126.928, 37.532, 127.032, 37.604],
    'bern': [7.406, 46.925, 7.49, 46.971],
    'zurich': [8.495, 47.343, 8.587, 47.401],
    'basel': [7.546, 47.533, 7.632, 47.583],
    'geneva': [6.103, 46.176, 6.191, 46.23],
    'augsburg': [10.857, 48.342, 10.939, 48.396],
    'leipzig': [12.317, 51.309, 12.433, 51.371],
    'stuttgart': [9.132, 48.748, 9.228, 48.806],
    'thehague': [4.248, 52.049, 4.366, 52.111],
    'delft': [4.325, 51.994, 4.389, 52.03],
    'palermo': [13.321, 38.087, 13.401, 38.145],
    'rouen': [1.051, 49.418, 1.133, 49.464],
    'uppsala': [17.582, 59.839, 17.69, 59.885],
    'reims': [3.992, 49.229, 4.074, 49.279],
    'cambridge': [0.078, 52.182, 0.16, 52.228],
    'york': [-1.121, 53.938, -1.041, 53.982],
    'regensburg': [12.056, 48.996, 12.138, 49.04],
    'wittenberg': [12.616, 51.852, 12.674, 51.882],
    'pavia': [9.126, 45.166, 9.188, 45.206],
    'delhi': [77.169, 28.574, 77.291, 28.69],
    'honolulu': [-157.899, 21.276, -157.817, 21.338],
    'pyongyang': [125.702, 38.988, 125.808, 39.068],
    'strasbourg': [7.701, 48.555, 7.799, 48.609],
    'calcutta': [88.308, 22.52, 88.396, 22.61],
    'bologna': [11.305, 44.469, 11.381, 44.519],
    'thessaloniki': [22.91, 40.608, 22.986, 40.662],
    'portsmouth': [-1.138, 50.773, -1.052, 50.827],
    'kassel': [9.384, 51.289, 9.538, 51.339],
    'leiden': [4.455, 52.139, 4.531, 52.179],
    'roskilde': [12.048, 55.627, 12.112, 55.659],
    'nanjing': [118.726, 31.987, 118.854, 32.103],
    'gaza': [34.426, 31.479, 34.498, 31.537],
    'tripolilibya': [13.146, 32.872, 13.218, 32.918],
    'messina': [15.521, 38.165, 15.585, 38.219],
    'xian': [108.884, 34.223, 109.006, 34.313],
    'constantinople': ('ist', [28.90, 40.98, 29.01, 41.05]),
    'athens': ('ath', [23.615, 37.92, 23.75, 37.995]),
    'sparta': ('spa', [22.405, 37.03, 22.46, 37.095]),
    'neapolis': [14.199, 40.817, 14.305, 40.879],
    'syracuse': ('syr', [15.20, 37.03, 15.32, 37.12]),
    'akragas': ('akr', [13.56, 37.275, 13.62, 37.33]),
    'selinous': ('sel', [12.80, 37.57, 12.85, 37.605]),
    'poseidonia': ('poe', [14.98, 40.41, 15.02, 40.435]),
    'metapontion': ('mtp', [16.80, 40.37, 16.84, 40.40]),
    'taras': ('tar', [17.20, 40.455, 17.27, 40.49]),
    'kroton': ('kro', [17.10, 39.06, 17.21, 39.10]),
    'sybaris': ('syb', [16.46, 39.70, 16.52, 39.74]),
    'lokroi': ('loc', [16.21, 38.19, 16.27, 38.23]),
    'rhegion': ('rhe', [15.63, 38.09, 15.67, 38.13]),
    'kyme': ('kym', [14.035, 40.835, 14.07, 40.86]),
    'elea': ('ele', [15.14, 40.145, 15.17, 40.17]),
    'gela': ('gel', [14.21, 37.05, 14.28, 37.08]),
    'olympia': ('oly', [21.61, 37.63, 21.645, 37.65]),
    'delphi': ('del', [22.49, 38.475, 22.515, 38.49]),
    'carthage': ('car', [10.29, 36.83, 10.36, 36.88]),
    'babylon': ('bab', [44.40, 32.51, 44.46, 32.58]),
    'timgad': [6.445, 35.468, 6.495, 35.502],
    'pompeii': [14.46, 40.735, 14.515, 40.768],
    'herculaneum': [14.335, 40.795, 14.362, 40.816],
    'giza': [31.115, 29.96, 31.15, 29.99],
    'saqqara': [31.19, 29.822, 31.24, 29.91],
    'dahshur': [31.195, 29.78, 31.24, 29.822],
    'thebes': [32.57, 25.68, 32.68, 25.765],
    'memphis': ('egypt', [31.235, 29.835, 31.27, 29.87]),
    'amarna': [30.87, 27.605, 30.94, 27.685],
    'abydos': [31.90, 26.165, 31.935, 26.2],
    'dendera': [32.665, 26.137, 32.675, 26.147],
    'edfu': [32.865, 24.97, 32.885, 24.985],
    'komombo': [32.922, 24.446, 32.936, 24.458],
    'elephantine': [32.875, 24.07, 32.91, 24.11],
    'philae': [32.872, 24.012, 32.897, 24.039],
    'abusimbel': [31.62, 22.332, 31.632, 22.343],
    'tanis': [31.873, 30.967, 31.893, 30.985],
    'persepolis': [52.86, 29.92, 52.92, 29.995],
    'ur': [46.08, 30.94, 46.125, 30.98],
    'uruk': [45.61, 31.30, 45.67, 31.35],
    'eridu': [45.98, 30.805, 46.015, 30.835],
    'nippur': [45.21, 32.11, 45.25, 32.14],
    'girsu': [46.155, 31.54, 46.20, 31.585],
    'lagash': [46.38, 31.39, 46.435, 31.445],
    'mari': [40.87, 34.53, 40.915, 34.57],
    'assur': [43.235, 35.44, 43.28, 35.475],
    'nineveh': [43.12, 36.32, 43.20, 36.395],
    'nimrud': [43.31, 36.08, 43.365, 36.12],
    'khorsabad': [43.21, 36.48, 43.26, 36.525],
    'hatra': [42.700, 35.570, 42.735, 35.605],
    'arkaim': [59.56, 52.643, 59.583, 52.656],
    'biskupin': [17.722, 52.781, 17.755, 52.797],
    'poemmelte': [11.785, 51.99, 11.812, 52.003],
    'gla': [23.16, 38.472, 23.205, 38.495],
    'caral': [-77.532, -10.902, -77.51, -10.883],
    'tiwanaku': [-68.692, -16.567, -68.66, -16.543],
    'greatzimbabwe': [30.922, -20.283, 30.947, -20.26],
    'sigiriya': [80.743, 7.945, 80.772, 7.968],
    'prambanan': [110.482, -7.762, 110.501, -7.737],
    'borobudur': [110.194, -7.617, 110.213, -7.599],
    'hierapolis': [29.115, 37.917, 29.137, 37.938],
    'dougga': [9.211, 36.417, 9.226, 36.429],
    'laquemada': [-102.83, 22.45, -102.815, 22.468],
    'pikillacta': [-71.728, -13.621, -71.708, -13.605],
    'silchester': [-1.094, 51.35, -1.07, 51.363],
    'jiaohe': [89.05, 42.942, 89.078, 42.962],
    'eketorp': [16.482, 56.2935, 16.49, 56.298],
    'dunaonghasa': [-9.773, 53.1225, -9.761, 53.13],
    'borsippa': [44.325, 32.375, 44.365, 32.405],
    'ctesiphon': [44.49, 33.05, 44.61, 33.13],
    'eshnunna': [44.71, 33.47, 44.75, 33.50],
    'kish': [44.565, 32.525, 44.625, 32.565],
    'sippar': [44.24, 33.045, 44.27, 33.075],
    'ebla': [36.785, 35.785, 36.812, 35.812],
    'tutub': ('khafajah', [44.535, 33.335, 44.57, 33.37]),
    'nerebtum': ('khafajah', [44.57, 33.29, 44.60, 33.315]),
    'ostia': [12.225, 41.735, 12.32, 41.8],
    'leptis': [14.255, 32.615, 14.325, 32.66],
    'ephesus': [27.31, 37.92, 27.375, 37.965],
    'palmyra': [38.23, 34.53, 38.3, 34.575],
    'gerasa': [35.87, 32.26, 35.915, 32.3],
    'volubilis': [-5.575, 34.06, -5.535, 34.09],
    'caesarea': [34.875, 32.47, 34.925, 32.53],
    'jerusalem': [35.21, 31.76, 35.25, 31.79],
    'acre': [35.055, 32.91, 35.095, 32.935],
    'tyre': [35.18, 33.26, 35.22, 33.285],
    'tripoli': [35.80, 34.42, 35.86, 34.465],
    'jaffa': [34.74, 32.04, 34.765, 32.065],
    'ascalon': [34.535, 31.65, 34.57, 31.68],
    'krak': [36.28, 34.745, 36.305, 34.768],
    # Monasteries
    'cluny': [4.648, 46.427, 4.67, 46.442],
    'clairvaux': [4.777, 48.139, 4.8, 48.155],
    'fontenay': [4.38, 47.633, 4.398, 47.645],
    'montsaintmichel': [-1.522, 48.629, -1.501, 48.643],
    'saintgall': [9.366, 47.416, 9.389, 47.431],
    'maulbronn': [8.803, 48.994, 8.824, 49.008],
    'wienhausen': [10.174, 52.574, 10.197, 52.588],
    'lorsch': [8.555, 49.645, 8.582, 49.662],
    'corvey': [9.396, 51.77, 9.424, 51.787],
    'melk': [15.322, 48.22, 15.346, 48.236],
    'montecassino': [13.804, 41.482, 13.824, 41.498],
    'escorial': [-4.159, 40.581, -4.136, 40.598],
    'fountains': [-1.596, 54.101, -1.566, 54.119],
    'sinai': [33.967, 28.548, 33.985, 28.564],
    'lavra': [24.374, 40.164, 24.392, 40.178],
    'meteora': [21.61, 39.706, 21.65, 39.737],
    'rila': [23.331, 42.126, 23.35, 42.14],
    'citeaux': [5.077, 47.12, 5.1, 47.135],
    'chartreuse': [5.783, 45.356, 5.805, 45.371],
    'fontevraud': [0.043, 47.175, 0.061, 47.187],
    'subiaco': [13.104, 41.908, 13.128, 41.926],
    'assisi': [12.595, 43.067, 12.616, 43.083],
    'reichenau': [9.029, 47.676, 9.096, 47.721],
    'fulda': [9.658, 50.545, 9.685, 50.563],
    'marialaach': [7.24, 50.394, 7.264, 50.41],
    'eberbach': [8.036, 50.036, 8.058, 50.05],
    'einsiedeln': [8.74, 47.119, 8.763, 47.134],
    'heiligenkreuz': [16.12, 48.048, 16.141, 48.062],
    'poblet': [1.073, 41.374, 1.092, 41.388],
    'guadalupe': [-5.335, 39.447, -5.32, 39.459],
    'alcobaca': [-8.989, 39.541, -8.971, 39.555],
    'batalha': [-8.834, 39.653, -8.818, 39.665],
    'tomar': [-8.429, 39.596, -8.409, 39.611],
    'certosapavia': [9.135, 45.248, 9.159, 45.266],
    'montserrat': [1.826, 41.585, 1.849, 41.602],
    'ottobeuren': [10.289, 47.934, 10.309, 47.948],
    'weingarten': [9.634, 47.802, 9.654, 47.816],
    'hirsau': [8.721, 48.73, 8.741, 48.744],
    'rievaulx': [-1.128, 54.251, -1.104, 54.265],
    'tintern': [-2.687, 51.691, -2.667, 51.703],
    'glastonbury': [-2.727, 51.138, -2.703, 51.154],
    'iona': [-6.407, 56.326, -6.376, 56.344],
    'lindisfarne': [-1.815, 55.661, -1.787, 55.677],
    'clonmacnoise': [-7.998, 53.319, -7.974, 53.333],
    'vatopedi': [24.202, 40.307, 24.22, 40.321],
    'studenica': [20.522, 43.479, 20.541, 43.493],
    'hosiosloukas': [22.739, 38.389, 22.754, 38.401],
    'patmos': [26.538, 37.301, 26.558, 37.317],
    'sergius': [38.115, 56.301, 38.147, 56.319],
    'solovki': [35.679, 65.011, 35.741, 65.037],
    'fossanova': [13.187, 41.431, 13.205, 41.445],
    'camaldoli': [11.796, 43.785, 11.844, 43.819],
    'farfa': [12.707, 42.214, 12.725, 42.228],
    'pannonhalma': [17.749, 47.545, 17.773, 47.561],
    'premontre': [3.394, 49.536, 3.418, 49.552],
    'bobbio': [9.375, 44.759, 9.395, 44.773],
    'jasnagora': [19.085, 50.805, 19.109, 50.82],
    'vadstena': [14.876, 58.443, 14.906, 58.459],
    'esrum': [12.364, 56.04, 12.392, 56.056],
    'glendalough': [-6.349, 52.998, -6.305, 53.023],
    'iviron': [24.273, 40.236, 24.295, 40.254],
    'hilandar': [24.108, 40.33, 24.13, 40.348],
    'simonopetra': [24.237, 40.182, 24.257, 40.198],
    'decani': [20.257, 42.54, 20.275, 42.554],
    'kirillov': [38.348, 59.847, 38.39, 59.867],
    'macarius': [30.463, 30.28, 30.487, 30.3],
    'anthony': [32.337, 28.914, 32.361, 28.934],
    'marsaba': [35.322, 31.697, 35.34, 31.713],
    'simeon': [36.833, 36.325, 36.855, 36.343],
    'gelati': [42.759, 42.288, 42.778, 42.302],
}
# Castles and palaces, whose boxes stand in src/castlePlans.js.
CITIES |= {m[1]: [float(v) for v in m[2].split(',')] for m in re.finditer(r"^  \['(\w+)',.*?((?:-?[\d.]+,){3}-?[\d.]+)\],?$", (root / 'src/castlePlans.js').read_text(), re.M)}
# Around the sites of egypt.txt.
EGYPT = ('egypt', [24.6, 21.8, 36.2, 31.75])
# Classes of buildings that are never ancient.
MODERN = set('''residential house apartments detached terrace roof greenhouse hotel retail industrial commercial office school shed garage
garages hut public warehouse service university hospital kiosk civic government allotment_house shelter parking train_station mosque college
farm_auxiliary transportation dormitory semidetached_house farm barn toilets stable bungalow cabin guardhouse supermarket static_caravan
kindergarten sports_centre stadium grandstand carport cowshed sty bunker'''.split())
# Words for ancient remains in the names of OpenStreetMap, their kind, and the English word.
WORDS = [
    ('s', r'^arena (di|in pula)|^ar[èe]nes d|^les ar[èe]nes|anfiteatro|amphith|amfitheat|αμφιθ|amfiteat|amphitheater|amfiteatr', 'Amphitheatre'),
    ('s', r'teatro (romano|antico|greco|grande|piccolo|di dion|ellen)|th[ée][âa]tre (antique|romain|gall)|theat(re|er) of|ancient theat|roman theat|greek theat|αρχα[ίι]ο θ[έε]ατρο|r[öo]mi?s?c?h?e?s? theater|antik tiyatro|^tiyatro$|^theatre$|^theater$|odeon|odeion|ωδε[ίι]ο|bouleuterion|circo romano|hippodrom|stadion$|στ[άα]διο αρχ|^stadium of|المسرح الروماني|المسرح اله|north theater', 'Theatre'),
    ('t', r'tempio|temple d|temple of|^temple|ναός (του|της) (δ[ίι]α|απ|αθην|αρτ|ποσ|ηρ|ασκ|αφρ)|templo (de|romano)|tapınağ|tapınak|jupiterov hram|tempel|capitolium|kapitol|pantheon|parthenon|παρθεν|erechth|ερ[έε]χθ|serap|maison carr[ée]e', 'Temple'),
    ('m', r'terme (di|del|roman|centr|stab|sub|dei|della)|thermes|thermae|roman bath|r[öo]mische? (therm|bad)|baths of|hamam[ıi] \(roma|bäder|kaisertherm|barbaratherm|termas romanas|римске терме|velike gradske terme|roman baths', 'Baths'),
    ('b', r'^domus|^casa (di|del|dei|della|degli|delle|dell)|^villa (di|dei|del|roman|adri)|^insula|roman villa|villa romaine|^maison (d|a)', 'House'),
    ('n', r'mausole|tomba|tumulo|tomb of|heroon|ηρ[ώω]ο|necropol|hypog|halikarnas mozolesi|маузолеј', 'Tomb'),
    ('x', r'basilica (di mass|ulpia|roman|civil|foren)|foro |forum|fòrum|agora|αγορ[άα]|στο[άα]|^stoa|gymnas|palaestra|palestra|ginnasio|macellum|horrea|arco di|arc de triomphe|arch of|triumph|nymph|ninfeo|porta nigra|propyl|προπ[ύυ]λ|treasury|θησαυρ|tholos|bibliot.*(cels|adr)|library of (cels|had)|tetrapylon|colonn|roman ruins|principia|praetor|porte de mars|porta (rosa|pr[æa]tor)|muraille romaine|muralla romana|trophée des alpes|pont du gard|acueducto de seg|forumul|bazilika na man|vestibul|roman (stoa|villa)|kaiserth', 'Ruins'),
]
# What stands on or beside a site but is no part of it.
NOT = r"""muse[oou]|museum|m[üu]ze|musée|μουσε|متحف|αρχαιολογικ|hotel|ristorante|restaurant|gasthof|caf[eé]|bar |cinema|shop$|cineland|\bb&b\b|auto si|dodecà|
kiosk|cabina|biglietter|ticket|visitor|ingresso|entrance$|eingang|antiquarium|anqituarium|parking|toilet|bus station|cable car|esterco|museum shop|
^amarna$|albergo|auberge|farmac|parrocchia|chiesa|église|iglesia|igreja|biblioteca|misericordia|missioni|direttore|sede |sediul|pensiune|societ[ày]|jeunes|
poste italiane|fondazione|ospizio|fabbricato|servizi|san paolino|san pantaleo|san salvatore|madonna|plastico|palazzo d|club$|on the sea|caesarstone|
diving|shopping|mall$|bank of|επ[ώω]ν|national bank|antiques|workshop|replica|vod[áa]rna|housami|verrière|torre (di san|del faro|laura|di velia|del coltel|árabe|8|28)|
villa (athena|aurea|ettore|vergil)|saint (paraskevi|john|sym|phil|george of)|transfig|grigor|torre del teatro|case caruso|namazg|agia|ayios|св\.""".replace('\n', '')
# In living towns names mislead (a gymnasium is a school, a temple a church), so what counts there was picked by hand.
ONLY = r"""^(arena di|ar[èe]nes d|les ar[èe]nes|acueducto de seg|temple de diane|tempio di (vesta|giove|diana)|tempio della sibilla|anfiteatro|resti del primo anf|macellum|obelisco del tempio|arco di (traiano|druso|ottaviano|riccardo)|
teatro (romano|greco)|mausoleo di (pomponio|galla)|domus (del chir|romane)|capitolium|colonne di san lor|porta pr|mausoleo candia|colonnato romano|
odeon of h|parthenon|old parth|erech|stoa of att|αρχα[ίι]|ancient theat|north theater|theatre$|temple of|halikarnas|apollon|roman theat|east baths|upper temple|
macellum|nymph|the (baths of pl|temple|north tet|roman baths|great city)|amphith|principia|praetor|triumph|porta praet|casa del mitreo|templo (de |romano)|
amfiteatre|teatro|roman walls|muralla|maison carr|pont du|théâtre (antique|du nym)|théatre antique|thermes de const|arc de triomphe|temple d.(auguste|cyb)|pseudo-temple|
trophée|porte de mars|porta nigra|matronentempel|römische (thermen|forumsth)|hafentempel|tempel auf|caerleon roman|amfitea|vestib|jupiterov|velike|bazilika na man|
gymnasium$|εκθ|παρθ|ερ[έε]χ|στο[άα] |ωδε|τα |νυμφ|tapınak|antik tiyatro|iznik|i̇znik|المسرح|arch of|roman temple|حم|معبد)""".replace('\n', '')


def read(name):
    # A fixed order, so that a new extract of the same release gives the same files.
    rows = sorted(pq.read_table(source / f'{name}.parquet').to_pylist(), key=lambda r: r['id'])
    shapes = shapely.from_wkb([r['geometry'] for r in rows])
    return rows, shapes, shapely.STRtree(shapes)


def named(row):
    return (row['names'] or {}).get('primary') or ''


def rings(shape):
    out = []
    for p in shapely.get_parts(shape):
        if p.geom_type == 'Polygon' and not p.is_empty:
            out.append([p.exterior, *p.interiors])
    return out


def pack(coords, unit=1e6):
    """Points in millionths of a degree or smaller units, each counted from the one before."""
    now = np.round(np.asarray(coords)[:, :2] * unit).astype(int)
    keep = np.r_[True, np.any(np.diff(now, axis=0) != 0, axis=1)]
    now = now[keep]
    return np.vstack([now[:1], np.diff(now, axis=0)]).ravel().tolist()


def simple(shape, by=2.5e-6):
    return shapely.make_valid(shape.simplify(by))


def extract_of(name):
    entry = CITIES.get(name, EGYPT)
    return entry if isinstance(entry[0], str) else (name, entry)


class City:
    def __init__(self, name):
        self.name = name
        extract, self.box = extract_of(name)
        # Land is only there where an island or a mound is needed.
        kinds = [t for t in ('building', 'infrastructure', 'land_use', 'segment', 'water', 'land') if t != 'land' or (source / f'{extract}_land.parquet').exists()]
        self.layers = {t: read(f'{extract}_{t}') for t in kinds}
        if (source / f'{extract}_part.parquet').exists():
            self.layers['part'] = read(f'{extract}_part')
        self.by = collections.defaultdict(list)
        for t, (rows, shapes, _) in self.layers.items():
            for row, shape in zip(rows, shapes):
                if named(row):
                    self.by[t, named(row)].append(shape)
        self.drawn = []
        self.origin = None
        self.ground = None
        self.aerial = None
        self.excavated = None
        # Single stones need more than the usual ten centimetres.
        self.unit = 1e7 if name == 'stonehenge' else 1e6

    def point(self, text):
        if ';' in text:
            along, across = map(float, text.split(';'))
            lon, lat, azimuth = self.origin
            a = math.radians(azimuth)
            east, north = along * math.sin(a) - across * math.cos(a), along * math.cos(a) + across * math.sin(a)
            return lon + east / METRES / math.cos(math.radians(lat)), lat + north / METRES
        lon, lat = map(float, text.split(','))
        return lon, lat

    def lay(self, shape, where, azimuth):
        """A shape drawn in metres, its long axis to the north, turned and put in its place."""
        lon, lat = where
        shape = affinity.rotate(shape, -azimuth, origin=(0, 0))
        return affinity.affine_transform(shape, [1 / METRES / math.cos(math.radians(lat)), 0, 0, 1 / METRES, lon, lat])

    def part(self, text):
        # A name such as "Rue Neuve - Nieuwstraat" holds the same sign, but no colon follows its first word.
        if len(parts := re.split(r' - (?=[a-z]+:)', text)) > 1:
            whole, *without = map(self.part, parts)
            return whole.difference(unary_union(without))
        if len(parts := re.split(r' & (?=[a-z]+:)', text)) > 1:
            return unary_union([*map(self.part, parts)])
        how, rest = text.split(':', 1)
        if how == 'l':
            return Point(self.point(rest))
        if how == 'stone':
            rows, shapes, tree = self.layers['land']
            return next(shapes[i] for i in tree.query(Point(self.point(rest)), 'intersects') if rows[i]['class'] == 'stone')
        if how == 'mapped':
            if self.aerial is None:
                features = json.loads((source / f'{extract_of(self.name)[0]}_aerial.geojson').read_text())['features']
                self.aerial = [(f['properties'], shapely.make_valid(shapely.geometry.shape(f['geometry']))) for f in features]
            layer, words = rest.split(';')
            field = 'HE_UID' if words.isdigit() else 'MONUMENT_TYPE'
            return unary_union([s for p, s in self.aerial if p['LAYER'] == layer and re.search(words, p[field] or '')]).intersection(box(*self.box))
        if how in ('at', 'with', 'square'):
            where, least = rest, 0
            if rest.count(',') == 2:
                where, least = rest.rsplit(',', 1)
            spot, found = Point(self.point(where)), []
            square = math.cos(math.radians(spot.y)) * METRES ** 2
            for layer in ('building',) if how == 'with' else ('building', 'land_use', 'infrastructure', 'land'):
                if layer not in self.layers:
                    continue
                rows, shapes, tree = self.layers[layer]
                # A protected area is no building, nor is anything larger than the city.
                found += [shapes[i] for i in sorted(tree.query(spot, 'within')) if 'Polygon' in shapes[i].geom_type and shapes[i].area * square >= float(least) and shapes[i].area < box(*self.box).area and rows[i]['class'] not in ('nature_reserve', 'national_park')]
            if not found:
                raise SystemExit(f'{self.name}: nothing {text}')
            whole = shapely.make_valid(min(found, key=lambda s: s.area))
            if how == 'square':
                k = math.cos(math.radians(spot.y))
                return affinity.scale(affinity.scale(whole, k, 1, origin=(0, 0)).minimum_rotated_rectangle, 1 / k, 1, origin=(0, 0))
            if how == 'at':
                return whole
            rows, shapes, tree = self.layers['infrastructure']
            walls = [shapes[i] for i in sorted(tree.query(whole.buffer(1e-5), 'contains')) if rows[i]['class'] in ('wall', 'retaining_wall')]
            lines = [LineString(part.exterior if part.geom_type == 'Polygon' else part) for w in walls for part in shapely.get_parts(w) if part.geom_type in ('Polygon', 'LineString')]
            return shapely.GeometryCollection([whole, *lines])
        if how == 'waters':
            least, _, corners = rest.partition(';')
            area = box(*self.box)
            if corners:
                area = area.intersection(shapely.make_valid(Polygon([self.point(p) for p in corners.split()])))
            wet = [shapely.make_valid(s) for r, s in zip(*self.layers['water'][:2]) if 'Polygon' in s.geom_type and r['subtype'] != 'human_made' and r['class'] not in ('wastewater', 'basin', 'swimming_pool', 'fountain')]
            square = math.cos(math.radians(self.box[1])) * METRES ** 2
            return shapely.MultiPolygon([p for p in shapely.get_parts(unary_union(wet).intersection(area)) if p.geom_type == 'Polygon' and p.area * square >= float(least)])
        if how == 'streams':
            least, corners = rest.split(';')
            rows, shapes, tree = self.layers['water']
            area = shapely.make_valid(Polygon([self.point(p) for p in corners.split()]))
            near = sorted(tree.query(area, 'intersects'))
            wet = unary_union([shapely.make_valid(shapes[i]) for i in near if 'Polygon' in shapes[i].geom_type])
            lines = [shapes[i] for i in near if 'Line' in shapes[i].geom_type and rows[i]['class'] in ('stream', 'river', 'canal')]
            merged = shapely.line_merge(unary_union(lines).intersection(area).difference(wet))
            return MultiLineString([p for p in shapely.get_parts(merged) if p.geom_type == 'LineString' and p.length * METRES >= float(least)])
        if how == 'every':
            layer, classes, least, corners = rest.split(';')
            rows, shapes, tree = self.layers[layer]
            area, square = shapely.make_valid(Polygon([self.point(p) for p in corners.split()])), math.cos(math.radians(self.box[1])) * METRES ** 2
            found = []
            for i in sorted(tree.query(area, 'intersects')):
                shape = shapes[i]
                if classes != '*' and (rows[i]['class'] or 'none') not in classes.split(','):
                    continue
                if 'Polygon' in shape.geom_type:
                    if shape.area * square >= float(least) and area.contains(shape.representative_point()) and not (
                            layer == 'building' and any(shape.intersection(d).area > max(shape.area, d.area) * .9 for d in self.drawn if d.intersects(shape))):
                        found.append(shapely.make_valid(shape))
                elif 'Line' in shape.geom_type and shape.length * METRES >= float(least):
                    found.append(shape.intersection(area))
            lines = [p for s in found for p in shapely.get_parts(s) if p.geom_type == 'LineString']
            areas = [p for s in found for p in shapely.get_parts(s) if p.geom_type == 'Polygon']
            return shapely.GeometryCollection([*areas, *shapely.get_parts(shapely.line_merge(unary_union(lines)))] if lines else areas)
        if how == 'lake':
            _, shapes, tree = self.layers['water']
            found = [shapes[i] for i in sorted(tree.query(Point(self.point(rest)), 'within')) if 'Polygon' in shapes[i].geom_type]
            return unary_union(found).intersection(box(*self.box))
        if how == 'wall':
            rows, shapes, _ = self.layers['infrastructure']
            walls = unary_union([s for r, s in zip(rows, shapes) if r['class'] in ('wall', 'city_wall', 'retaining_wall') and s.geom_type == 'LineString'])
            parts, spot = list(shapely.get_parts(walls)), Point(self.point(rest))
            whole = min(parts, key=lambda s: s.distance(spot))
            while (more := unary_union([whole, *(s for s in parts if s.distance(whole) < 1e-5)])).length > whole.length + 1e-9:
                whole = more
            return linemerge(whole) if whole.geom_type == 'MultiLineString' else whole
        if how == 'sea':
            return unary_union([s for r, s in zip(*self.layers['water'][:2]) if r['subtype'] == 'ocean' and 'Polygon' in s.geom_type]).intersection(box(*self.box))
        if how == 'paths':
            rows, shapes, tree = self.layers['segment']
            found = [shapes[i] for i in sorted(tree.query(self.ground, 'intersects')) if rows[i]['class'] in rest.split(',')]
            merged = unary_union(found).intersection(self.ground)
            return linemerge(merged) if merged.geom_type == 'MultiLineString' else merged
        if how == 'river':
            rest, *numbers = rest.rsplit(',', 3)
            return self.river([self.point(p) for p in rest.split()], *map(float, numbers))
        if how in ('poly', 'round', 'line', 'way'):
            width = None
            if how == 'way':
                rest, width = rest.rsplit(',', 1)
            points = [self.point(p) for p in rest.split()]
            if how == 'round':
                for _ in range(3):
                    points = [(a[0] * k + b[0] * (1 - k), a[1] * k + b[1] * (1 - k)) for a, b in zip(points, points[1:] + points[:1]) for k in (.75, .25)]
                return shapely.make_valid(Polygon(points))
            if how == 'poly':
                return shapely.make_valid(Polygon(points))
            if how == 'line':
                return LineString(points)
            k = math.cos(math.radians(points[0][1]))
            flat = LineString([(x * k, y) for x, y in points]).buffer(float(width) / 2 / METRES, cap_style='flat')
            return affinity.affine_transform(flat, [1 / k, 0, 0, 1, 0, 0])
        if how in ('drawn', 'floor'):
            name, lon, lat, azimuth = rest.split(',')
            if self.excavated is None:
                self.excavated = json.loads((root / f'data/plans/drawn/{self.name}.json').read_text())
            walls = [Polygon(*[np.reshape(r, (-1, 2)) / 100 for r in rings[:1]], [np.reshape(r, (-1, 2)) / 100 for r in rings[1:]]).buffer(0) for rings in self.excavated[name]]
            whole = unary_union(walls)
            if how == 'floor':
                # Doors and gaps up to six metres are closed.
                whole = whole.buffer(3, join_style='mitre').buffer(-3, join_style='mitre')
                whole = unary_union([Polygon(p.exterior) for p in shapely.get_parts(whole) if p.area > 30]).simplify(.5)
            return self.lay(whole, (float(lon), float(lat)), float(azimuth))
        if how == 'outline':
            if self.excavated is None:
                self.excavated = json.loads((root / f'data/plans/drawn/{self.name}.json').read_text())
            ring = lambda numbers: np.cumsum(np.reshape(numbers, (-1, 2)), axis=0) / 1e5
            traced = self.excavated[rest]
            if 'lines' in traced:
                return MultiLineString([ring(r) for r in traced['lines']])
            return unary_union([shapely.make_valid(Polygon(ring(shell), [ring(r) for r in holes])) for shell, *holes in traced['areas']])
        if how == 'net':
            rows, shapes, _ = self.layers['segment']
            area, omit = box(*self.box), set()
            rest, _, corners = rest.partition(';') if rest.startswith('main;') else (rest, '', '')
            if corners:
                area = Polygon([self.point(p) for p in corners.split()])
            if rest in ('main', 'rail'):
                fits = (lambda r: r['class'] in ('trunk', 'primary', 'secondary', 'tertiary')) if rest == 'main' else (lambda r: r['class'] in ('standard_gauge', 'light_rail') and not r['tunnel'])
            else:
                corners, _, names = rest.partition('!')
                area, omit = shapely.make_valid(Polygon([self.point(p) for p in corners.split()])), set(names.split(';'))
                fits = lambda r: named(r) and named(r) not in omit and r['class'] in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'pedestrian')
            merged = shapely.line_merge(unary_union([s for r, s in zip(rows, shapes) if fits(r) and s.geom_type == 'LineString' and s.intersects(area)]).intersection(area))
            # Pieces of a few metres, such as crossings and sidings, add nothing.
            return MultiLineString([s.simplify(2e-5) for s in shapely.get_parts(merged) if s.length > 3e-4])
        if how == 'built':
            extract, by, *near = rest.split(',')
            grow = float(by) / METRES
            west, south, east, north = shapely.bounds(shapely.from_wkb(pq.read_table(source / f'{extract}.parquet', columns=['geometry'])['geometry'].to_numpy())).T
            wide = grow / math.cos(math.radians(self.box[1]))
            inside = (east > self.box[0]) & (west < self.box[2]) & (north > self.box[1]) & (south < self.box[3])
            whole = shapely.union_all(shapely.box(west - wide, south - grow, east + wide, north + grow)[inside]).buffer(-grow * .9).intersection(box(*self.box)).simplify(1e-4)
            # Single houses and small gaps would be noise.
            return shapely.MultiPolygon([Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area > 4e-6]) for p in shapely.get_parts(shapely.make_valid(whole)) if p.geom_type == 'Polygon' and p.area > 4e-6])
        if how == 'grid':
            along, across = map(float, rest.split(','))
            out = [LineString([self.point(f'{i * along};-3000'), self.point(f'{i * along};3000')]) for i in range(-9, 11)]
            out += [LineString([self.point(f'-3500;{i * across}'), self.point(f'3500;{i * across}')]) for i in range(-6, 5) if i]
            return MultiLineString(out).intersection(self.ground.buffer(-2e-4))
        if how in ('osm', 'road', 'water', 'walls', 'basin'):
            rest, _, omit = rest.partition('!')
            name, _, near = rest.partition('@')
            circle = near.split(',')
            if how == 'road' and len(circle) == 3:
                near, k = '', math.cos(math.radians(float(circle[1])))
                circle = affinity.scale(Point(float(circle[0]), float(circle[1])).buffer(float(circle[2]) / METRES), 1 / k, 1)
            else:
                circle = None
            layers = {'osm': ('building', 'land_use', 'infrastructure'), 'road': ('segment',), 'water': ('water',), 'walls': ('infrastructure',), 'basin': ('water',)}[how]
            for layer in layers:
                found = [s for s in self.by[layer, name] if s.geom_type != 'Point' and (how != 'osm' or 'Polygon' in s.geom_type)]
                if near and found:
                    at = Point(self.point(near))
                    found = [min(found, key=lambda s: s.distance(at))]
                if found:
                    break
            else:
                raise SystemExit(f'{self.name}: no {text}')
            if how == 'basin':
                # Narrow canals are only lines in some places.
                found = [s for s in found if 'Polygon' in s.geom_type] or [unary_union(found)]
            area = box(*self.box)
            if circle:
                area = area.intersection(circle)
            if how in ('osm', 'basin'):
                whole = shapely.make_valid(unary_union(found))
                return whole.intersection(area) if how == 'basin' else whole
            if how == 'water':
                # Only the parts that are areas; lines along them would be drawn twice.
                river = [s for r, s in zip(*self.layers['water'][:2]) if r['subtype'] == 'river' and 'Polygon' in s.geom_type]
                if omit:
                    river = [s for r, s in zip(*self.layers['water'][:2]) if r['subtype'] == 'river' and 'Polygon' in s.geom_type and omit not in named(r)]
                    return shapely.MultiPolygon([p for p in shapely.get_parts(unary_union(river).intersection(area)) if p.geom_type == 'Polygon' and p.area > 3e-6])
                return unary_union(river).intersection(area)
            merged = unary_union(found).intersection(area)
            if how == 'walls' and 'Polygon' in ' '.join(s.geom_type for s in found):
                return merged
            return linemerge(merged) if merged.geom_type == 'MultiLineString' else merged
        # The rest are shapes in metres around one point.
        if ';' in rest:
            where, *numbers = rest.split(',')
        else:
            lon, lat, *numbers = rest.split(',')
            where = f'{lon},{lat}'
        where, n = self.point(where), [float(v) for v in numbers]
        if how == 'circle':
            shape = Point(0, 0).buffer(n[0] / 2, 16)
            if len(n) > 1:
                shape = shape.difference(Point(0, 0).buffer(n[1] / 2, 16))
            return self.lay(shape, where, 0)
        if how == 'theatre':
            size, azimuth, *more = n
            r = size / 2
            if more:
                q = more[0] / 2
                long, deep = more[1:] or (3 * q, max(4, .45 * q))
                near = q * (.5 if more[1:] else 1.02)
                half = Point(0, 0).buffer(r, 24).intersection(box(-r, -r, r, q * .4 if more[1:] else r * .12)).difference(Point(0, 0).buffer(q, 16))
                return self.lay(half.union(box(-long / 2, near, long / 2, near + deep)), where, azimuth)
            half = Point(0, 0).buffer(r, 24).intersection(box(-r, -r, r, r * .12))
            stage = Point(0, 0).buffer(r * .36, 16).intersection(box(-r, -r, r, r * .12))
            return self.lay(half.difference(stage).union(box(-r * .85, r * .2, r * .85, r * .42)), where, azimuth)
        if how == 'church':
            west, east, wide, azimuth, *arms = n
            body = [box(-wide / 2, -west, wide / 2, east - wide * .4), Point(0, east - wide * .4).buffer(wide * .4, 16)]
            if arms:
                arms = [0, *arms]
                body += [box(-long / 2, at - deep / 2, long / 2, at + deep / 2) for at, long, deep in zip(arms[::3], arms[1::3], arms[2::3]) if long]
            return self.lay(unary_union(body), where, azimuth)
        long, wide, azimuth = n[:3]
        frame = box(-wide / 2, -long / 2, wide / 2, long / 2)
        if how == 'court':
            shape = frame.difference(frame.buffer(-n[3], join_style='mitre'))
        elif how == 'temple':
            inner = box(-wide * .3, -long * .36, wide * .3, long * .24)
            shape = frame.difference(inner).union(inner.buffer(-wide * .06, join_style='mitre'))
        elif how == 'oval':
            shape = affinity.scale(Point(0, 0).buffer(1, 24), wide / 2, long / 2)
            if len(n) > 3:
                shape = shape.difference(affinity.scale(Point(0, 0).buffer(1, 24), n[4] / 2, n[3] / 2))
        elif how == 'circus':
            r = wide / 2
            whole = box(-r, -long / 2, r, long / 2 - r).union(Point(0, long / 2 - r).buffer(r, 16))
            depth = wide * .16
            shape = whole.difference(whole.buffer(-depth)).union(box(-wide * .02, -long * .28, wide * .02, long * .3))
        elif how == 'egyptian':
            wall, half, end = wide * .05, wide * .42, long / 2
            front, hall, back = end - long * .09, long * .12, -long * .14
            across = lambda y: [box(-half, y - wall / 2, -wide * .07, y + wall / 2), box(wide * .07, y - wall / 2, half, y + wall / 2)]
            whole = box(-half, -end, half, front)
            shape = unary_union([
                whole.difference(whole.buffer(-wall, join_style='mitre')).difference(box(-wide * .07, front - wall * 2, wide * .07, front + wall)),
                box(-wide / 2, front, -wide * .07, end), box(wide * .07, front, wide / 2, end), *across(hall), *across(back),
                *(box(x - wall / 2, y - wall / 2, x + wall / 2, y + wall / 2) for x in (-wide * .3, -wide * .15, wide * .15, wide * .3) for y in (back + (hall - back) / 3, hall - (hall - back) / 3)),
                *[b for x in (-1, 1) for b in [box(min(x * wide * .14, x * wide * .19), -end + long * .06, max(x * wide * .14, x * wide * .19), back - long * .05)]], box(-wide * .19, -end + long * .06, wide * .19, -end + long * .06 + wall)])
        elif how == 'rect':
            shape = frame
        else:
            raise SystemExit(f'{self.name}: unknown shape {text}')
        return self.lay(shape, where, azimuth)

    def river(self, points, width, start, end):
        k = math.cos(math.radians(points[0][1]))
        flat = np.array(points) * [k * METRES, METRES]
        # A curve through all points.
        ends = np.vstack([2 * flat[0] - flat[1], flat, 2 * flat[-1] - flat[-2]])
        t = np.linspace(0, 1, 8, endpoint=False)[:, None]
        course = [((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3) / 2 for a, b, c, d in zip(ends, ends[1:], ends[2:], ends[3:])]
        course = np.vstack([*course, flat[-1:]])
        gone = np.r_[0, np.cumsum(np.hypot(*np.diff(course, axis=0).T))]
        ahead = np.gradient(course, axis=0)
        aside = np.stack([-ahead[:, 1], ahead[:, 0]], axis=1) / np.hypot(*ahead.T)[:, None]
        half = np.full(len(gone), width / 2)
        for far, over in ((gone, start), (gone[-1] - gone, end)):
            if over:
                half *= np.clip(far / over, 0, 1) ** .7
        ring = np.vstack([course + aside * half[:, None], (course - aside * half[:, None])[::-1]]) / [k * METRES, METRES]
        return shapely.make_valid(Polygon(ring))

    def build(self):
        items, zones, named_zones, drawn = [], [], [], self.drawn
        for number, line in enumerate((root / f'data/plans/{self.name}.txt').read_text().splitlines(), 1):
            if not line or line[0] == '#':
                continue
            if line.startswith('origin '):
                self.origin = tuple(map(float, line[7:].split(',')))
                continue
            if line.startswith('=|'):
                items += within(line, items[-1], shapes, self.unit)
                continue
            fields = line.split('|')
            if len(fields) not in (8, 10):
                raise SystemExit(f'{self.name} {number}: {len(fields)} fields')
            kind, rank, first, last, sure, english, german, text, *note = fields
            shapes = [self.part(p) for p in text.split('+')]
            # The sea and what was still water beside it are one area without a shore between them.
            if text.startswith('sea:+'):
                shapes = [unary_union(shapes)]
            if all(s.is_empty for s in shapes):
                raise SystemExit(f'{self.name} {number}: nothing inside the box for {text}')
            if kind == 'g':
                self.ground = shapes[0]
            elif kind not in 'zyhijrwqkd':
                drawn += shapes
            years = [int(first) if first else None, int(last) if last else None]
            if kind == 'z':
                zones.append((shapes[0], years, english == 'terraces'))
                continue
            if kind == 'y':
                named_zones.append((shapes[0], years, english.replace(';', '|')))
                continue
            items.append(entry(kind, int(rank or 3), years, {'': 0, '~': 1, '?': 2}[sure], english, german, shapes, self.unit, 'drawn:' in text) + ([note] if note else []))
        for zone, years, leave in named_zones:
            for kind, english, german, shape in self.names(zone, leave):
                if any(shape.intersection(d).area > shape.area / 2 for d in drawn if d.intersects(shape)):
                    continue
                drawn.append(shape)
                size = shape.area * math.cos(math.radians(self.box[1])) * METRES ** 2
                items.append(entry(kind, 1 if size > 2500 else 2 if size > 600 else 3, years, 0, english, german, [shape]))
        ruins = []
        for zone, years, terraces in zones:
            outlines, walls = remains([zone], self.layers['building'], self.layers['infrastructure'], 'a', terraces=terraces)
            outlines = [o for o in outlines if not any(o[2].intersection(d).area > max(o[2].area, d.area) * .9 for d in drawn if d.intersects(o[2]))]
            ruins.append([years, [[pack(r.coords) for r in p] for _, _, s in outlines for p in rings(s)], [pack(w.coords) for w in walls]])
        return {'items': items, 'ruins': ruins, **({} if self.unit == 1e6 else {'unit': int(self.unit)})}


    def names(self, zone, leave):
        """Outlines with a name inside a zone: kind, English and German name, shape."""
        seen, out = set(), []
        for layer in ('building', 'infrastructure', 'land_use'):
            rows, shapes, tree = self.layers[layer]
            for i in sorted(tree.query(zone, 'contains')):
                row, name = rows[i], named(rows[i])
                if not name or 'Polygon' not in shapes[i].geom_type or name in seen or leave and re.search(leave, name, re.I):
                    continue
                if layer == 'infrastructure' and row['class'] != 'wall' or layer == 'land_use' and row['class'] not in ('garden', 'vineyard'):
                    continue
                if re.search(NOT, name, re.I) or row['class'] in MODERN - {'house', 'residential'}:
                    continue
                seen.add(name)
                kind = 'o' if layer == 'land_use' else next((k for k, pattern, _ in WORDS if re.search(pattern, name, re.I)), 'x')
                common = dict((row['names'] or {}).get('common') or [])
                english, german = common.get('en') or name, common.get('de') or name
                for pattern, first, second in WORDING:
                    english, german = re.sub(pattern, first, english), re.sub(pattern, second, german)
                # The number of the house in its quarter is left out.
                english, german = (re.sub(r'\s*\([IVX]+[.,][^)]*\)|\s+no?\.? ?\d+$', '', n) for n in (english, german))
                if english[1:] and len(english) < 46 and english != 'Giardino':
                    english, german = english[0].upper() + english[1:], german[0].upper() + german[1:]
                    out.append((kind, english, german, shapely.make_valid(shapes[i])))
        return out


class Sites(City):
    """The sites of data/plans/egypt.txt, which hold only a temple or a few monuments each."""
    def build(self):
        sites, self.stood = [], []
        for number, line in enumerate((root / f'data/plans/{self.name}.txt').read_text().splitlines(), 1):
            if not line or line[0] == '#':
                continue
            if line[0] == '@':
                english, german, view, group = line[1:].split('|')
                lon, lat, zoom = map(float, view.split(','))
                if any(b[0] < lon < b[2] and b[1] < lat < b[3] for _, b in map(extract_of, CITIES)):
                    raise SystemExit(f'{english} has a plan of its own')
                sites.append({'name': [english, german], 'at': [lon, lat], 'zoom': int(zoom), 'group': group, 'items': []})
                self.stood.append([])
                continue
            kind, rank, first, last, sure, english, german, text = line.split('|')
            years = [int(first) if first else None, int(last) if last else None]
            shapes = [self.part(p) for p in text.split('+')]
            far = max(shapely.hausdorff_distance(Point(lon, lat), s) for s in shapes)
            if far > .06:
                raise SystemExit(f'{self.name} {number}: far from its site')
            self.stood[-1] += shapes
            sites[-1]['items'].append(entry(kind, int(rank), years, {'': 0, '~': 1, '?': 2}[sure], english, german, shapes))
            sites[-1]['reach'] = max(sites[-1].get('reach', 0), round(far, 4))
        for site, shapes in zip(sites, self.stood):
            if not any(i[0] == 'g' for i in site['items']) and site['items'][0][0] not in 'pnj':
                # A patch of sand under the buildings sets them off from the fields.
                k = math.cos(math.radians(site['at'][1]))
                flat = affinity.scale(unary_union([s for s in shapes if s.area]), k, 1, origin=(0, 0))
                if not flat.is_empty:
                    patch = flat.buffer(130 / METRES).buffer(-80 / METRES).simplify(4e-5)
                    site['items'].insert(0, entry('g', 9, [None, None], 2, '-', '', list(shapely.get_parts(affinity.scale(patch, 1 / k, 1, origin=(0, 0))))))
            # Close enough for a single small temple, and far enough for a whole town.
            site['zoom'] = max(site['zoom'], min(30000, int(47 / max(site['reach'], .001))))
        return sites


def within(line, base, shapes, unit=1e6):
    """The inside of a building. The base goes on under it, so it stands as long as that."""
    first, last, sure = base[2:5]
    solid, floors, lines = inside(line[2:], shapes)
    sure = max(sure, 1 if ' about' in line else 0)
    return [entry(k, 5, [first, last], sure, '-', '', s, unit) for k, s in (('F', floors), ('L', lines), ('P', solid)) if s]


def insides(name):
    """The buildings with a line =| drawn again in a plan that is there already, without the extracts. Their own
    outlines are only built again where they are plain shapes in metres or points."""
    path = root / f'public/plans/{name}.json'
    data, city = json.loads(path.read_text()), City.__new__(City)
    city.name, city.origin, city.unit = name, None, data.get('unit', 1e6)
    items = [i for i in data['items'] if not (i[1] == 5 and i[0] in 'FLP' and not i[5])]
    base = shapes = None
    ring = lambda numbers: np.cumsum(np.reshape(numbers, (-1, 2)), axis=0) / city.unit
    done, count = set(), 0
    for line in (root / f'data/plans/{name}.txt').read_text().splitlines():
        if line.startswith('origin '):
            city.origin = tuple(map(float, line[7:].split(',')))
        elif line.startswith('=|'):
            if shapes is None:
                kind, rank, first, last, sure, english, german, text, *note = row
                key = [kind, int(first) if first else None, int(last) if last else None, '' if english == '-' else english]
                at = next(i for i, v in enumerate(items) if id(v) not in done and [v[0], *v[2:4], v[5]] == key)
                if all(re.match(r'(rect|theatre|oval|circle|court|circus|poly):', p) for p in text.split('+')):
                    shapes = [city.part(p) for p in text.split('+')]
                    items[at] = entry(kind, int(rank or 3), key[1:3], {'': 0, '~': 1, '?': 2}[sure], english, german, shapes, city.unit) + ([note] if note else [])
                else:
                    shapes = [shapely.make_valid(Polygon(ring(r))) for r in items[at][10]]
                    # A ring inside another one is a hole.
                    shapes = [functools.reduce(lambda a, b: a.symmetric_difference(b), shapes)]
                base = items[at]
                done.add(id(base))
            new = within(line, base, shapes, city.unit)
            items[at + 1:at + 1] = new
            at += len(new)
            count += 1
        elif line and line[0] != '#':
            row, shapes = line.split('|'), None
    data['items'] = items
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    print(name, count, 'insides')


def entry(kind, rank, years, sure, english, german, shapes, unit=1e6, fine=False):
    areas, lines, dots = [], [], []
    for shape in shapes:
        for part in shapely.get_parts(shapely.get_parts(shape)):
            {'Polygon': areas, 'LineString': lines, 'LinearRing': lines, 'Point': dots}.get(part.geom_type, []).append(part)
    if areas:
        big = max(areas, key=lambda s: s.area)
        spot = unary_union([shapely.make_valid(a) for a in areas]).centroid
        if kind == 'h' and not big.contains(spot):
            spot = big.representative_point()
        west, _, east, _ = big.bounds
        half = (east - west) / 2
        if dots:
            spot = dots[0]
    elif lines:
        long = max(lines, key=lambda s: s.length)
        spot, half = long.interpolate(.5, normalized=True), 0
    else:
        spot, half = dots[0], 0
    name = '' if english == '-' else english
    # Stones and pits are small, and the walls of excavated rooms thin.
    by = 2e-7 if fine or kind in 'culVP' else 2.5e-6
    # A ring that a line closes stays a line; the rings of an area follow each other in one list.
    return [kind, rank, *years, sure, name, german if german and german != '-' else name, round(spot.x, 6), round(spot.y, 6), round(half, 6),
            [pack(r.coords, unit) for a in areas for p in rings(simple(a, by)) for r in p], [p for s in lines if len(p := pack(s.simplify(4e-6).coords, unit)) > 2]]


def remains(zones, buildings, structures, ancient, more=(), terraces=False):
    """Outlines (kind, name, shape) and walls inside the zones. Outside purely ancient ground only names tell what is old.
    ancient: 'a' for all buildings, 'n' for all with a name, '' for those named after ancient things."""
    outlines, walls = {}, {}
    for zone in zones:
        rows, shapes, tree = buildings
        for i in sorted(tree.query(zone, 'intersects')):
            row, shape = rows[i], shapes[i]
            if 'Polygon' not in shape.geom_type or row['sources'][0]['dataset'] != 'OpenStreetMap':
                continue
            name = named(row)
            kind = next((k for k, pattern, _ in WORDS if re.search(pattern, name, re.I)), None)
            if not kind and (not ancient or ancient == 'n' and not name or row['class'] in MODERN or row['subtype'] in ('residential', 'commercial', 'industrial', 'education', 'medical')):
                continue
            if kind and not ancient and row['class'] in MODERN - {'public', 'civic', 'roof', 'stadium'}:
                continue
            if re.search(NOT, called(name, row), re.I) or re.search(NOT, name, re.I) or not ancient and name and not re.search(ONLY, name, re.I):
                continue
            outlines[i] = (kind or 'x', name, simple(shape))
        # Some ruins are mapped as areas, walls or bridges.
        for n, (rows, shapes, tree) in enumerate([structures, *more]):
            for i in sorted(tree.query(zone, 'intersects')):
                name = named(rows[i])
                kind = name and next((k for k, pattern, _ in WORDS if re.search(pattern, name, re.I)), None)
                if not kind or not ancient and not re.search(ONLY, name, re.I) or re.search(NOT, name, re.I) or rows[i]['class'] in ('information', 'artwork', 'viewpoint') or name in {o[1] for o in outlines.values()}:
                    continue
                if 'Polygon' in shapes[i].geom_type and shapes[i].area * METRES ** 2 < 60000 and dict(rows[i]['source_tags'] or []).get('historic'):
                    outlines[n + 1, i] = (kind, name, simple(shapes[i]))
        rows, shapes, tree = structures
        if ancient:
            for i in sorted(tree.query(zone, 'intersects')):
                if rows[i]['class'] in ('wall', 'city_wall', 'defensive', 'aqueduct', *(['retaining_wall'] if terraces else [])):
                    for part in shapely.get_parts(shapes[i]):
                        if part.geom_type == 'Polygon':
                            part = part.exterior
                        if part.geom_type in ('LineString', 'LinearRing') and part.length > 1e-5:
                            walls[i, len(walls)] = LineString(part.coords).simplify(4e-6)
    return list(outlines.values()), list(walls.values())


# Names of remains in English, as far as a pattern gives them safely.
TRANSLATE = [(r"^Tempio (?:di|del|della|dei|degli|dell['’])\s*", 'Temple of '), (r"^Casa (?:di|del|della|dei|degli|delle|dell['’])\s*", 'House of '),
             (r"^Terme (?:di|del|della|dei|dell['’])\s*", 'Baths of '), (r'^Teatro Romano.*', 'Roman theatre'), (r'^Anfiteatro.*', 'Amphitheatre'),
             (r'^Teatro Greco.*', 'Greek theatre'), (r'^(Amphithéâtre|Amfiteatro|Anfiteatro).*', 'Amphitheatre'), (r'^Théâtre (antique|romain).*', 'Roman theatre'),
             (r'^Römisches Theater.*', 'Roman theatre'), (r'^Antik Tiyatro.*|^Tiyatro$', 'Theatre'), (r'^Temple d[eu]( la)? |^Temple d[’\']', 'Temple of ')]

# Names of a kind that translates safely: pattern, English and German. Houses without a known English name keep their own.
WORDING = [(r'^[Tt]omb[as]? (?:of the|dei|degli|delle) ', 'Tomb of the ', 'Grab: '), (r"^[Tt]omb[as]? (?:of(?! the )|della|del|dell['’]|di) ?", 'Tomb of ', 'Grab: '), (r'^Torre (?:di Mercurio )?(?=[IVX]+$)', 'Tower ', 'Turm '),
           (r'^(?:Tempio di|Temple of) ', 'Temple of ', 'Tempel: '), (r'^(?:Terme di|Baths of) ', 'Baths of ', 'Thermen: '), (r'^House of the ', 'House of the ', 'Haus: '),
           (r'^House of (?!the )', 'House of ', 'Haus: '), (r'^Shop.*|^Bottega.*', 'Shop', 'Laden')]


def called(row_name, row):
    names = row['names'] or {}
    common = dict(names.get('common') or [])
    if common.get('en'):
        return common['en']
    for pattern, english in TRANSLATE:
        if re.search(pattern, row_name):
            return re.sub(pattern, english, row_name)
    return row_name


def main():
    if sys.argv[1] == 'insides':
        for name in sys.argv[2:]:
            insides(name)
        return
    out = root / 'public/plans'
    out.mkdir(exist_ok=True)
    save = lambda name, data: (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    index = {'sites': []}
    for name in sys.argv[2:] or [*CITIES, 'egypt']:
        if name == 'egypt':
            data = Sites(name).build()
            save(name, data)
            print(len(data), 'sites of Egypt')
            continue
        data = City(name).build()
        save(name, data)
        print(name, len(data['items']), 'items', sum(len(r[1]) for r in data['ruins']), 'remains', sum(len(r[2]) for r in data['ruins']), 'walls')
    if not (source / 'sites_building.parquet').exists():
        print('no extracts of the sites, map.json and the squares stay as they are')
        return
    buildings, structures, grounds = (read(f'sites_{t}') for t in ('building', 'infrastructure', 'land_use'))
    english = {}
    for row in buildings[0]:
        if named(row):
            english.setdefault(named(row), called(named(row), row))
    cells = collections.defaultdict(list)
    for line in (root / 'data/plans/sites.txt').read_text().splitlines():
        if not line or line[0] == '#':
            continue
        modern, ancient, where, radius, flag = line.split('|')
        lon, lat = map(float, where.split(','))
        if any(b[0] < lon < b[2] and b[1] < lat < b[3] for _, b in map(extract_of, CITIES)):
            continue
        k = math.cos(math.radians(lat))
        zone = affinity.affine_transform(Point(0, 0).buffer(int(radius) / METRES, 24), [1 / k, 0, 0, 1, lon, lat])
        outlines, walls = remains([zone], buildings, structures, flag, [grounds])
        cell = f'{math.floor(lon / 5) * 5}_{math.floor(lat / 5) * 5}'
        seen, items, plain = set(), [], []
        for kind, name, shape in outlines:
            title = english.get(name, name)
            # Other alphabets and long descriptions stay without a name.
            if title and title not in seen and len(title) < 46 and re.fullmatch(r"[\u0000-\u024f’–]+", title):
                seen.add(title)
                size = shape.area * k * METRES ** 2
                german = title
                items.append(entry(kind, 1 if size > 2500 else 2 if size > 600 else 3, [None, None], 0, title, german, [shape]))
            else:
                plain.append([kind, [pack(r.coords) for p in rings(shape) for r in p]])
        if not items and not plain and not walls:
            print('nothing at', modern)
            continue
        cells[cell].append({'items': items, 'plain': plain, 'walls': [pack(w.coords) for w in walls]})
        index['sites'].append([modern, ancient, lon, lat, int(radius), cell, len(cells[cell]) - 1])
    for cell, sites in cells.items():
        save(cell, sites)
    save('map', index)
    print(len(index['sites']), 'sites in', len(cells), 'files')


if __name__ == '__main__':
    main()
