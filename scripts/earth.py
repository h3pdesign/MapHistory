"""Build the relief of the globe: shaded terrain, coastlines, sea depth and land cover.

Usage: python3 scripts/earth.py SOURCES [LEVEL ...]   (needs NumPy, SciPy, Pillow and OpenCV)

SOURCES holds
  t/ZOOM/X-Y.png  Terrain Tiles in Terrarium encoding. Missing ones are downloaded from
                  https://elevation-tiles-prod.s3.amazonaws.com/terrarium/ZOOM/X/Y.png
  g/              basemap_data_hires from PyPI, unpacked (GSHHG shorelines, LGPL)
  ov/NAME.parquet  water around the places in FINE from Overture Maps (OpenStreetMap, ODbL), see plans.py.
                  water is the one of Constantinople, and levant also holds the rivers there
  ov/NAME-land.parquet, ov/NAME-water.parquet
                  land and lakes of the places in NORTH, themes base/land and base/water of the same source
  ov/germany.parquet
                  subtypes river and lake and the named canals of base/water in the box of CENTRE, of the same source
  rivers_lake_centerlines.json, rivers_europe.json
                  Natural Earth 1:10m, from https://github.com/nvkelso/natural-earth-vector
  lc/             NE2_HR_LC.zip from https://naturalearth.s3.amazonaws.com/10m_raster/, unpacked

LEVEL is world, rivers, centre (the rivers of Germany and its neighbours), or 0 to 7, or index to list the present files again. Without one,
everything is built. A level can name one region of MORE, such as 5:china. Each tile stacks two grey
pictures with a two pixel border: shaded relief above, distance to the shore below.
"""
import json, math, os, sys, urllib.request
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

Image.MAX_IMAGE_PIXELS = None
source, out = Path(sys.argv[1]), Path(__file__).parent.parent / 'public'
SIZE, BORDER, REACH = 1080, 2, 8
# Degrees per tile, elevation zoom and the area west, south, east, north.
LEVELS = {0: (36, 6, (-180, -90, 180, 90)), 1: (18, 7, (-36, 0, 90, 72)), 2: (9, 8, (-18, 9, 63, 72)), 3: (4.5, 8, (-13.5, 13.5, 63, 63)),
          4: (2.25, 9, (-9, 29.25, 45, 47.25)), 5: (1.125, 10, (27, 21.375, 36, 31.5)),
          6: (.5625, 11, (29.25, 21.375, 33.75, 31.5)), 7: (.28125, 12, (30.09375, 22.21875, 33.1875, 30.375))}
# The two finest levels cover only the Nile valley with the Delta and the main sites of ancient Egypt.
PARTS = {6: [(29.9, 30.1, 32.5, 31.4), (30.4, 28.9, 31.4, 30.1), (30.6, 27.5, 31, 28.9), (30.8, 26.9, 31.5, 27.6), (31.3, 26.1, 32.8, 26.7),
             (32.4, 25.1, 32.9, 26.1), (32.7, 23.9, 33, 25.2), (32.7, 23.1, 33, 24), (31.55, 22.25, 32.6, 22.95)],
         7: [(31, 29.75, 31.35, 30.1), (31.1, 29.35, 31.25, 29.6), (30.86, 29.2, 31.1, 29.4), (32.55, 25.65, 32.7, 25.78), (31.87, 26.15, 31.96, 26.21), (30.86, 27.58, 31.0, 27.7),
             (32.82, 23.98, 32.92, 24.12), (32.64, 26.1, 32.7, 26.18), (32.84, 24.95, 32.9, 25.0), (32.76, 25.07, 32.83, 25.15), (31.6, 22.3, 31.66, 22.37), (32.9, 24.42, 32.95, 24.48)]}
# Further regions with finer tiles: for each level the boxes to cover, west, south, east and north.
# File names count from the west and north of LEVELS, which must stay as they are. Columns run
# around the Earth and rows north of the origin are negative.
MORE = {
    'china': {1: [(90, 18, 144, 54)], 2: [(72, 18, 135, 45)], 3: [(103.5, 27, 121.5, 40.5), (90, 36, 103.5, 45), (99, 22.5, 121.5, 27)],
              4: [(101.4, 27.1, 121.4, 40.4), (92.4, 38.4, 101.2, 40.4)],
              5: [(108, 34, 109.7, 34.7), (111.4, 34, 114.7, 35.1), (113.7, 36, 114.7, 36.5), (103.6, 30.4, 104.6, 31.4), (115.4, 39.4, 117, 40.4), (119.3, 30, 120.3, 30.8), (94.6, 39.5, 95.4, 40.4), (116.6, 35.5, 118.5, 36.9)],
              6: [(108.5, 34.15, 109.4, 34.5)], 7: [(108.5, 34.3, 108.95, 34.45), (109.2, 34.35, 109.3, 34.4), (109, 34.15, 109.05, 34.2)]},
    # The Great Wall: broad along its whole course, fine at the passes with plans.
    'greatwall': {3: [(103.6, 40.6, 125.9, 44.9), (117.1, 45.1, 125.9, 49.4)], 4: [(114.8, 40.6, 121.4, 42.7), (96.8, 39, 97.2, 40)],
                  5: [(115.4, 40.55, 119.9, 40.9), (117.1, 40.2, 119.9, 40.4), (98.05, 39.7, 98.4, 39.95), (109.5, 38.3, 109.8, 38.4)],
                  6: [(115.95, 40.2, 116.6, 40.5), (117.2, 40.62, 117.3, 40.7), (119.7, 39.95, 119.82, 40.15), (98.15, 39.75, 98.3, 39.9)],
                  7: [(115.97, 40.27, 116.09, 40.37), (116.53, 40.42, 116.6, 40.46), (117.22, 40.65, 117.29, 40.69), (119.73, 39.96, 119.8, 40.02), (98.19, 39.74, 98.25, 39.82)]},
    'mesoamerica': {1: [(-106, 13, -86, 23)], 2: [(-106, 13, -86, 23)], 3: [(-104.4, 13.6, -86.6, 21.9)],
                    4: [(-100.1, 18.1, -96, 20.6), (-92.3, 14.1, -88.9, 17.6)], 5: [(-99.7, 18.7, -98.2, 20.1)], 6: [(-99.4, 18.9, -98.6, 19.8)],
                    7: [(-98.9, 19.65, -98.8, 19.72), (-99.15, 19.42, -99.12, 19.46), (-99.12, 18.98, -99.08, 19.02)]},
    'andes': {1: [(-82, -36, -62, 2.5)], 2: [(-82, -36, -62, 2.5)], 3: [(-81, -9, -76, 1.2), (-79, -16, -71, -9), (-74, -19, -63.6, -12)],
              4: [(-74.3, -14.4, -71, -12.6)], 5: [(-73.4, -13.8, -71.3, -12.8)], 6: [(-73, -13.65, -71.65, -13.05)],
              7: [(-72.58, -13.27, -72.4, -13.13), (-72.02, -13.55, -71.94, -13.47)]},
    'persia': {2: [(63, 18, 72, 45)], 3: [(63, 22.5, 76.5, 40.5)], 4: [(45, 29.25, 54, 36)]},
    'medieval': {4: [(-6.7, 47.3, 24.7, 56.2), (-6.7, 56.3, -2.3, 58.4), (4.6, 58.6, 11.2, 62.9)]},
    # Germany throughout with the Rhine from Lake Constance to its delta, finest from Bingen to Bonn.
    'germany': {5: [(5.8, 47.3, 15.1, 55.1), (4.6, 51.8, 5.6, 52.1), (6.8, 46.9, 10.7, 47.3)],
                6: [(7.92, 54.61, 14.01, 55.08), (7.36, 54.05, 14.57, 54.51), (6.24, 53.49, 14.57, 53.95), (6.80, 52.92, 14.57, 53.39), (6.24, 52.36, 15.14, 52.83),
                    (5.10, 51.80, 15.14, 52.26), (5.67, 51.24, 15.14, 51.70), (5.67, 50.67, 15.14, 51.14), (5.67, 50.11, 14.01, 50.58), (5.67, 49.55, 12.89, 50.01),
                    (6.24, 48.99, 14.01, 49.45), (7.36, 48.42, 14.01, 48.89), (7.36, 47.86, 13.45, 48.33), (7.36, 47.30, 13.45, 47.76), (9.61, 46.74, 10.64, 47.20)],
                7: [(7.1, 49.9, 8, 50.8)]},
    'britain': {3: [(-13.4, 50, -9.1, 58.4), (-9, 58.6, 0, 62.9)], 4: [(-10.6, 51.4, -6.8, 55.4), (-7.7, 56.3, -1.8, 61), (-6.6, 49.8, -4.6, 51.6), (-8.7, 57.7, -8.4, 57.9)],
                5: [(-6.4, 54.7, -1.9, 58.6), (-7.6, 57, -6.1, 58.6), (-4.7, 52.6, -2.6, 53.5), (-2.4, 50.9, -1.6, 51.6), (-3.5, 58.8, -2.7, 59.3)],
                6: [(-3.35, 55.88, -2.9, 56), (-1.9, 51.1, -1.75, 51.25), (-5.2, 56.6, -4.95, 56.85), (-3.3, 58.95, -3.15, 59.05)]},
    'india': {1: [(63, 5, 99, 38)], 2: [(63, 5, 99, 38)], 3: [(66, 22.6, 90, 36), (67.6, 9.1, 85.4, 27), (85.6, 18.1, 94.4, 27), (76.6, 5.1, 81.9, 9)]},
    # The edges of the Nile valley, and at the finest level only the smaller sites of data/plans/egypt.txt.
    'egypt': {5: [(25.35, 28.95, 25.9, 29.3)],
              6: [(27.02, 30.96, 27.54, 31.48), (29.27, 30.96, 29.79, 31.48), (25.33, 28.71, 25.86, 29.23), (32.65, 28.71, 33.73, 29.23), (28.71, 28.14, 29.23, 28.67),
                (33.21, 27.02, 33.73, 27.54), (33.21, 26.46, 34.29, 26.98), (33.77, 25.89, 34.29, 26.42), (28.71, 25.33, 29.79, 25.86), (30.39, 25.33, 30.92, 25.86),
                (30.39, 24.21, 30.92, 24.73), (35.46, 23.64, 35.98, 24.17), (30.96, 21.39, 31.48, 22.48)],
              7: [(30.68, 29.55, 30.92, 29.79), (30.39, 28.99, 30.64, 29.51), (25.33, 28.99, 25.57, 29.23), (33.21, 28.99, 33.45, 29.23), (30.68, 28.71, 30.92, 28.95),
                  (32.65, 28.71, 32.89, 28.95), (30.39, 28.43, 30.92, 28.67), (28.71, 28.14, 28.95, 28.39), (30.68, 27.86, 30.92, 28.39), (30.68, 27.3, 30.92, 27.54),
                  (30.96, 27.02, 31.2, 27.26), (33.21, 27.02, 33.45, 27.26), (31.24, 26.74, 31.76, 26.98), (33.49, 26.74, 33.73, 26.98), (31.52, 26.46, 31.76, 26.7),
                  (34.05, 25.89, 34.29, 26.7), (32.08, 25.89, 32.32, 26.14), (28.71, 25.61, 28.95, 25.86), (28.99, 25.33, 29.51, 25.57), (30.39, 25.33, 30.64, 25.57),
                  (32.36, 25.05, 32.6, 25.57), (30.68, 24.49, 30.92, 24.73), (35.46, 23.64, 35.7, 24.17)]},
    # The rest of the Nile valley at the finest level, and the river through Nubia and Sudan up to Khartoum.
    'nile': {4: [(29.28, 20.28, 33.72, 22.47), (29.28, 18.03, 35.97, 20.22), (29.28, 15.78, 35.97, 17.97), (31.53, 13.53, 33.72, 15.72)],
             5: [(29.28, 20.28, 31.47, 21.34), (29.28, 19.16, 33.72, 20.22), (29.28, 18.03, 34.84, 19.09), (30.41, 16.91, 34.84, 17.97),
                 (31.53, 15.78, 34.84, 16.84), (31.53, 14.65, 33.72, 15.72)],
             6: [(32.09, 23.09, 32.59, 23.59), (32.66, 22.53, 33.16, 23.03), (31.53, 21.41, 32.03, 21.91)],
             7: [(31.25, 29, 31.47, 29.22), (30.41, 28.72, 30.63, 28.94), (30.97, 28.72, 31.19, 28.94), (30.97, 28.44, 31.19, 28.66),
                 (30.41, 28.16, 30.63, 28.38), (30.41, 27.87, 30.63, 28.09), (30.41, 27.59, 30.63, 27.81), (30.97, 27.31, 31.47, 27.53),
                 (30.69, 27.03, 30.91, 27.25), (31.25, 27.03, 31.47, 27.25), (31.25, 26.47, 31.47, 26.69), (31.81, 26.47, 32.03, 26.69),
                 (31.53, 26.19, 31.75, 26.41), (32.09, 26.19, 32.59, 26.41), (32.37, 25.91, 32.59, 26.13), (32.94, 25.06, 33.16, 25.28),
                 (32.94, 24.78, 33.16, 25), (32.66, 23.66, 33.16, 23.88)]},
    'japan': {1: [(126, 24, 150, 46)], 2: [(126, 30.1, 146, 45.6), (122.9, 24, 131.4, 29)],
              3: [(129.7, 31, 132.1, 34.4), (131, 32.7, 137, 36), (135.5, 34.5, 142.1, 41.6), (139.8, 41.4, 145.8, 45.6), (127.6, 26, 128.4, 26.9), (129, 28, 130, 29)],
              4: [(129.6, 31.2, 132, 34), (131, 32.8, 141, 37), (138.4, 37, 141.6, 41.5)]},
    # All of Australia, finer in the south-east, finest round Sydney.
    'australia': {1: [(112.5, -44, 154, -9.5)], 2: [(112.6, -43.9, 153.9, -9.5)], 3: [(140.6, -39.1, 153.9, -27.1), (144.1, -43.8, 148.9, -40.6), (135.1, -36.1, 140.4, -31.6), (114.8, -35.2, 118.2, -31.6)],
                  5: [(150.2, -34.4, 151.8, -33.3)], 6: [(150.75, -34.1, 151.45, -33.6)], 7: [(150.95, -33.95, 151.4, -33.75)]},
    # The Khmer Empire and Siam, finest around Angkor, Ayutthaya and Sukhothai.
    'siam': {1: [(92, -4, 112, 24)], 2: [(92, -4, 112, 24)], 3: [(95, 5.5, 109.5, 21)], 4: [(98, 12, 106.5, 17.9)],
             5: [(103.5, 13.1, 104.6, 14), (100.2, 14.1, 100.9, 14.8), (99.4, 16.7, 100, 17.3)],
             6: [(103.7, 13.25, 104.05, 13.55), (100.5, 14.3, 100.63, 14.4), (99.65, 16.98, 99.75, 17.05)],
             7: [(103.74, 13.32, 103.99, 13.48), (100.53, 14.32, 100.61, 14.39), (99.685, 16.99, 99.727, 17.035)]},
    # Hawaii, finest where most of its old sites and battlefields lie.
    'hawaii': {1: [(-161, 18.8, -154.7, 22.4)], 2: [(-161, 18.8, -154.7, 22.4)], 3: [(-160.6, 18.85, -154.75, 22.3)], 4: [(-160.3, 18.9, -154.8, 22.25)], 5: [(-160.3, 18.9, -154.8, 22.25)], 6: [(-160.3, 18.9, -154.8, 22.25)],
               7: [(-158.05, 21.25, -157.7, 21.5), (-156.1, 19.4, -155.85, 19.75), (-155.35, 19.3, -155.2, 19.5), (-155.9, 19.95, -155.8, 20.28), (-156.72, 20.8, -156.4, 20.95), (-159.7, 21.9, -159.3, 22.1), (-157.05, 21.05, -156.75, 21.22)]},
    # Tahiti with Moorea and the Leeward Islands.
    'society': {1: [(-152.4, -18, -149, -16)], 2: [(-152.4, -18, -149, -16)], 3: [(-152.4, -18, -149, -16)], 4: [(-152.3, -17.95, -149.1, -16.2)], 5: [(-152.3, -17.95, -149.1, -16.2)],
                6: [(-152.3, -17.95, -149.1, -16.2)], 7: [(-149.95, -17.9, -149.1, -17.45), (-151.5, -16.95, -151.3, -16.55), (-151.8, -16.56, -151.68, -16.42), (-151.05, -16.85, -150.94, -16.68)]},
    'mongols': {2: [(63, 27, 72, 54), (72, 45, 126, 54)]},
    'africa': {1: [(-18, -36, 53, 0)], 2: [(-18, -35.9, 52, 9)],
               3: [(-13.5, 4.5, 13.5, 13.5), (36, 4.5, 45, 13.5), (36, -13.5, 45, 4.5), (27, -22.5, 36, -13.5), (11, -9, 16, -4.6)]},
    'revolution': {1: [(-90, 28, -62, 49)], 2: [(-90, 28, -63, 49)], 3: [(-90, 28, -63, 49)],
                   4: [(-76.5, 40.5, -69.75, 45), (-78.75, 36, -74.25, 40.5), (-83.25, 31.5, -76.5, 36)]},
    'denmark': {4: [(8, 54.3, 15.2, 57.8)], 5: [(8, 54.4, 13, 57.8), (14.65, 54.95, 15.2, 55.35), (13, 55.3, 14.4, 56.2)],
                6: [(8.05, 54.4, 11, 57.65), (11, 54.55, 12.7, 56.2), (12.1, 54.9, 12.6, 55.1), (14.68, 54.98, 15.17, 55.32)],
                7: [(9.35, 54.44, 9.75, 54.53), (9.38, 55.73, 9.46, 55.78), (11.2, 55.37, 11.3, 55.42), (11.9, 55.58, 12.1, 55.66), (12.5, 55.65, 12.65, 55.71),
                    (12.58, 56.02, 12.63, 56.06), (12.5, 54.94, 12.57, 54.99), (9.74, 54.88, 9.8, 54.92), (10.4, 56.1, 10.6, 56.25)]},
    # Constantinople with the Bosporus and the Golden Horn.
    'constantinople': {5: [(27.95, 40.55, 29.9, 41.4)], 6: [(28.65, 40.85, 29.3, 41.3)], 7: [(28.88, 40.96, 29.08, 41.1)]},
    # Rome, the Bay of Naples, Athens with the Peloponnese, Alexandria, Carthage and the Greek cities of Italy.
    'classical': {5: [(11.4, 41.1, 13.4, 42.4), (13.6, 40.3, 15.1, 41.2), (21.4, 36.5, 24.2, 38.6),
                      (10.2, 36.75, 10.42, 36.95), (15.15, 37, 15.35, 37.15), (17.12, 40.4, 17.35, 40.55), (17.05, 39, 17.25, 39.15), (16.15, 38.15, 16.33, 38.3), (16.72, 40.3, 16.95, 40.45), (15.58, 38.05, 15.72, 38.18), (15.05, 40.05, 15.25, 40.2), (14.12, 37, 14.34, 37.12), (14.9, 40.38, 15.08, 40.46), (12.72, 37.54, 12.95, 37.63), (13.5, 37.24, 13.66, 37.34), (16.4, 39.66, 16.58, 39.78)],
                  6: [(12.1, 41.6, 12.9, 42.1), (14, 40.6, 14.7, 41), (22.6, 37.5, 24.1, 38.2),
                      (10.2, 36.75, 10.42, 36.95), (15.15, 37, 15.35, 37.15), (17.12, 40.4, 17.35, 40.55), (17.05, 39, 17.25, 39.15), (16.15, 38.15, 16.33, 38.3), (14, 40.76, 14.3, 40.9), (16.72, 40.3, 16.95, 40.45), (15.58, 38.05, 15.72, 38.18), (15.05, 40.05, 15.25, 40.2), (14.12, 37, 14.34, 37.12), (14.9, 40.38, 15.08, 40.46), (12.72, 37.54, 12.95, 37.63), (13.5, 37.24, 13.66, 37.34), (16.4, 39.66, 16.58, 39.78), (21.55, 37.58, 21.7, 37.7), (22.4, 38.43, 22.6, 38.53)],
                  7: [(12.23, 41.7, 12.6, 41.98), (14.3, 40.7, 14.55, 40.85), (23.55, 37.9, 23.8, 38.05), (29.82, 31.14, 29.99, 31.25),
                      (10.2, 36.75, 10.42, 36.95), (15.15, 37, 15.35, 37.15), (17.12, 40.4, 17.35, 40.55), (17.05, 39, 17.25, 39.15), (16.15, 38.15, 16.33, 38.3), (14, 40.76, 14.3, 40.9), (16.72, 40.3, 16.95, 40.45), (15.58, 38.05, 15.72, 38.18), (15.05, 40.05, 15.25, 40.2), (14.12, 37, 14.34, 37.12), (14.9, 40.38, 15.08, 40.46), (12.72, 37.54, 12.95, 37.63), (13.5, 37.24, 13.66, 37.34), (16.4, 39.66, 16.58, 39.78), (21.55, 37.58, 21.7, 37.7), (22.4, 38.43, 22.6, 38.53)]},
    # Israel, Palestine and the Jordan valley throughout, the coast of the crusader states with their cities, Antioch,
    # Krak des Chevaliers and Edessa.
    'levant': {5: [(34.2, 29.3, 35.9, 33.7), (35.5, 33.8, 36.4, 36.4), (38.7, 37.1, 38.9, 37.2)],
               6: [(34.35, 29.3, 35.9, 33.7), (35.75, 34.4, 36.35, 34.8), (36.05, 36.1, 36.25, 36.3), (38.7, 37.1, 38.85, 37.2)],
               7: [(34.4, 31, 35.7, 33.3), (35.79, 34.41, 35.87, 34.47), (36.12, 36.16, 36.2, 36.25), (38.77, 37.13, 38.81, 37.17), (36.27, 34.74, 36.31, 34.77)]},
    'cyprus': {5: [(32.2, 34.5, 34.65, 35.75)], 6: [(32.2, 34.5, 34.65, 35.75)]},
    # Hattusa, capital of the Hittites.
    'hittites': {5: [(34.5, 39.9, 34.7, 40.1)], 6: [(34.5, 39.9, 34.7, 40.1)], 7: [(34.57, 39.97, 34.66, 40.06)]},
    'civilwar': {1: [(-108, 24, -80, 49)], 2: [(-108, 24, -80, 45)], 3: [(-99, 28, -76.5, 40.5), (-108, 31, -103.6, 36)],
                 4: [(-81, 36.1, -78.8, 40.4), (-87.7, 32, -83.3, 36.6), (-91.2, 31.6, -89.6, 33.6), (-90, 34, -87.8, 36.6)]},
    'caribbean': {1: [(-98, 7, -58, 31)], 2: [(-98, 7, -58, 31)], 3: [(-91, 7, -59.5, 28), (-97.5, 17, -90, 22)],
                  4: [(-84.8, 21.9, -80.9, 23.3), (-77.4, 24.6, -76.6, 25.4), (-78.5, 17.6, -76, 18.6), (-74.6, 17.6, -68.2, 20.2), (-67.4, 17.8, -64.5, 18.6), (-63.3, 17.1, -62.5, 18.2),
                      (-62.9, 12, -59.5, 17.4), (-81.2, 8.4, -78.8, 9.8), (-76, 10, -75, 11), (-72.2, 9.2, -71, 11.6)]},
    'bolivar': {1: [(-82, -56, -34, 13)], 2: [(-82, -44, -34, 12)],
                3: [(-80, -4, -62.5, 11.5), (-74, -42, -67.6, -28), (-67.4, -36, -54.1, -22.6)]},
    # The whole peninsula, then Seoul with Kaesong, Pyongyang, Gongju with Buyeo, Gyeongju, the coast of Yi Sun-sin's battles and the first capitals of Goguryeo.
    'korea': {3: [(124.3, 33.1, 130.9, 43)], 4: [(126.1, 34.3, 129.5, 38.2), (124.9, 38.4, 127.5, 40.4)],
              5: [(126.3, 37.3, 127.4, 38.1), (125.4, 38.7, 126.2, 39.2), (126.7, 36.1, 127.2, 36.6), (129.05, 35.6, 129.45, 36), (128, 34.7, 129.1, 35.2), (125.3, 41, 126.4, 41.3)],
              6: [(126.75, 37.45, 127.2, 37.7), (129.1, 35.7, 129.4, 35.95)]},
    'mesopotamia': {4: [(45, 29.25, 49.5, 38.25)],
        5: [(38.3, 35.7, 44.9, 37.1), (40.5, 33.8, 45.9, 35.9), (43.8, 30.5, 48.7, 34)],
        6: [(44.1, 32.1, 44.95, 33.55), (45.1, 30.75, 46.6, 32.3), (43, 35.35, 43.55, 36.7),
            (44.45, 31.6, 45.5, 33.7), (46.5, 30.95, 46.9, 31.6), (43.6, 35.95, 44.3, 36.5), (44, 35.2, 44.4, 35.6), (41, 36.6, 41.6, 37.1), (40.3, 34.4, 41, 35), (48.1, 31.9, 48.9, 32.4)],
        7: [(46.09, 30.95, 46.12, 30.97), (45.62, 31.31, 45.66, 31.34), (45.98, 30.8, 46, 30.83), (44.4, 32.5, 44.46, 32.56), (45.22, 32.11, 45.25, 32.14), (43.13, 36.33, 43.18, 36.38),
            (43.32, 36.09, 43.35, 36.11), (43.25, 35.45, 43.27, 35.47), (43.22, 36.49, 43.25, 36.52), (48.23, 32.17, 48.27, 32.21), (48.51, 32, 48.53, 32.02), (40.88, 34.54, 40.9, 34.56),
            (42.7, 35.57, 42.74, 35.6), (40.72, 34.74, 40.74, 34.75), (38.91, 37.21, 38.93, 37.23),
            (44.2, 32.3, 44.72, 33.15), (45.1, 31.75, 45.6, 32.2), (45.6, 31.25, 46.45, 31.8), (45.9, 30.75, 46.15, 31), (44.65, 33.35, 44.8, 33.55)]},
    # Spitsbergen to its glaciers and fjords, the coast of Greenland without its blank ice sheet, and Iceland.
    'north': {1: [(-74, 59, 34, 84)], 2: [(10, 74, 34, 81), (-74, 59.5, -11, 84), (-25, 63, -13, 67)], 3: [(10, 74, 34, 81), (-74, 59.5, -11, 84), (-25, 63, -13, 67)],
              4: [(10, 76.4, 34, 80.9), (-25, 63, -13, 67), (-54, 60, -42, 62.9), (-54.5, 62.5, -49, 71), (-57, 70.5, -50, 74), (-61, 74, -54, 76.4), (-73.5, 75.8, -60, 78.6),
                  (-28, 70, -17, 80), (-33, 67.5, -21.5, 70.5), (-42, 64.5, -33, 68), (-43.5, 60, -39.5, 65)],
              5: [(10, 76.4, 28.5, 80.9), (-24.6, 63.3, -13.4, 66.6)]},
    'rapanui': {level: [(-109.46, -27.21, -109.22, -27.05)] for level in range(1, 8)},
}
# Reservoirs of the 20th century in Iraq and Iran that the shorelines show as lakes, by their middle:
# Tharthar, Razazah, Dukan, Darbandikhan and Dez.
RESERVOIRS = [(43.26, 34), (43.61, 32.77), (44.94, 36.08), (45.82, 35.19), (48.51, 32.68)]


@lru_cache(600)
def terrarium(z, x, y):
    n = 2 ** z
    x, y = x % n, min(n - 1, max(0, y))
    file = source / f't/{z}/{x}-{y}.png'
    if not file.exists():
        file.parent.mkdir(parents=True, exist_ok=True)
        part = file.with_suffix(f'.{os.getpid()}')
        for attempt in range(5):
            try:
                part.write_bytes(urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png', timeout=60).read())
                break
            except OSError:
                if attempt == 4: raise
        part.rename(file)
    a = np.asarray(Image.open(file).convert('RGB'), np.float32)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def elevation(west, north, step, nx, ny, z):
    """Heights at cell centres on a longitude and latitude grid."""
    n = 256 * 2 ** z
    lon = west + (np.arange(nx) + .5) * step
    lat = np.radians(np.clip(north - (np.arange(ny) + .5) * step, -85, 85))
    x = (lon + 180) / 360 * n - .5
    y = (1 - np.arcsinh(np.tan(lat)) / math.pi) / 2 * n - .5
    x0, x1 = int((x[0] - 4) // 256), int((x[-1] + 4) // 256)
    y0, y1 = int((y[0] - 4) // 256), int((y[-1] + 4) // 256)
    mosaic = np.block([[terrarium(z, i, j) for i in range(x0, x1 + 1)] for j in range(y0, y1 + 1)])
    # Average source cells that are smaller than the target.
    ratio = (abs(y[-1] - y[0]) / (ny - 1), (x[-1] - x[0]) / (nx - 1))
    # In the far north a cell of the target is much narrower than high. The finer direction would only show noise.
    if north > 60: ratio = (ratio[0], max(ratio[1], ratio[0] * .8))
    mosaic = nd.gaussian_filter(mosaic, [max(.35, .42 * r) if r > 1 else .35 for r in ratio])
    grid = np.meshgrid(y - y0 * 256, x - x0 * 256, indexing='ij')
    return nd.map_coordinates(mosaic, grid, order=3, mode='nearest')


def shade(z, step, north):
    """Main light from the north-west, softer light from west and north, as in src/relief.js."""
    cell = step * 111195
    lat = north - (np.arange(z.shape[0]) + .5) * step
    dy, dx = np.gradient(z, cell)
    dx /= np.maximum(.12, np.cos(np.radians(lat)))[:, None]
    factor = 6 * (cell / 100) ** .3 * np.where(z < 0, .6, 1)
    sx, sy = -dx * factor, -dy * factor
    length = np.sqrt(sx * sx + sy * sy + 1)
    light = sum(w * np.maximum(0, (sx * a + sy * b + .7071) / length) for w, a, b in ((.62, -.5, -.5), (.19, -.7071, 0), (.19, 0, -.7071))) / .7071
    value = np.where(light < 1, .5 + .5 * np.power(light, .9), 1 + .42 * (light - 1))
    rise = (z - nd.gaussian_filter(z, 7)) * factor / (cell * 16)
    value *= 1 + .16 * np.clip(rise * 1.6, -1, 1)
    # The elevation tiles end at 85° north and south.
    return 1 + (value - 1) * np.clip((84.5 - abs(lat)) / 2, 0, 1)[:, None]


def shorelines():
    folder = source / 'g/mpl_toolkits/basemap_data'
    raw = np.memmap(folder / 'gshhs_f.dat', '<f4', 'r').reshape(-1, 2)
    rows = [line.split() for line in open(folder / 'gshhsmeta_f.dat')]
    found = []
    for kind, area, count, south, north, start, *_ in rows:
        at = int(start) // 8
        points = np.array(raw[at:at + int(count)])
        found.append((int(kind), float(area), float(south), float(north), points, points[:, 0].min(), points[:, 0].max()))
    return found


# Overture Maps water around cities with a plan, and the new land at Yenikapı, which was sea.
LANDFILL = [(28.938, 41.0008), (28.9473, 41.0022), (28.9516, 41.0038), (28.9558, 41.0032), (28.962, 41.0022), (28.962, 40.9944), (28.9377, 40.9944)]
# The port of Naples, whose quays were sea.
PORT = [(14.2512, 40.8393), (14.2532, 40.8418), (14.2556, 40.8425), (14.2575, 40.8445), (14.261, 40.846), (14.266, 40.8468), (14.28, 40.847), (14.3, 40.8425), (14.312, 40.835), (14.3, 40.826), (14.256, 40.831), (14.2535, 40.835)]
FINE = {'water': ((28.88, 29.08, 40.96, 41.1), [LANDFILL]), 'alexandria': ((29.84, 29.96, 31.15, 31.24), []),
        'carthage': ((10.296, 10.4, 36.835, 36.96), []), 'syracuse': ((15.2, 15.35, 37, 37.12), []), 'taras': ((17.1, 17.35, 40.4, 40.519), []),
        'kroton': ((17.05, 17.25, 39, 39.15), []), 'lokroi': ((16.15, 16.35, 38.15, 38.3), []), 'campania': ((14, 14.35, 40.76, 40.9), [PORT]),
        'metapontion': ((16.7, 16.95, 40.3, 40.45), []), 'rhegion': ((15.6, 15.7, 38.05, 38.15), []), 'elea': ((15.05, 15.25, 40.05, 40.2), []),
        'gela': ((14.1, 14.34, 37, 37.1), []), 'poseidonia': ((14.9, 14.999, 40.38, 40.46), []), 'selinous': ((12.7, 12.95, 37.54, 37.63), []),
        'levant': ((34.25, 36.15, 31.25, 36.35), []), 'shanhaiguan': ((119.74, 119.86, 39.94, 40), []), 'rapanui': ((-109.6, -109.1, -27.35, -26.95), []),
        'hawaii': ((-160.6, -154.7, 18.8, 22.35), []), 'society': ((-152.35, -149, -18, -16.1), [])}


# Cyprus with its two salt lakes comes from data/cyprus.json, see scripts/cyprus.py, from tiles of 4.5 degrees on. Reservoirs are left out.
CYPRUS = (32, 34.9, 34.3, 35.9)


@lru_cache
def cyprus(kind): return [np.array(ring) for ring in json.loads((Path(__file__).parent.parent / 'data/cyprus.json').read_text())[kind]]


@lru_cache
def seas(name):
    import pyarrow.parquet as pq
    import shapely
    w, e, s, n = FINE[name][0]
    rows = pq.read_table(source / f'ov/{name}.parquet', columns=['subtype', 'geometry']).to_pylist()
    clip = shapely.box(w - .01, s - .01, e + .01, n + .01)
    found = [clip.intersection(shapely.from_wkb(r['geometry'])) for r in rows if r['subtype'] in ('ocean', 'physical')]
    areas = [p for g in found for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and not p.is_empty]
    return [np.array(p.exterior.coords) for p in areas], [np.array(ring.coords) for p in areas for ring in p.interiors]


# The far north, where the shorelines are up to some kilometres off: each area is a ring on the sea around it.
NORTH = {'svalbard': [(10, 74), (36, 74), (36, 81), (10, 81)], 'iceland': [(-25, 63), (-13, 63), (-13, 67), (-25, 67)],
         'greenland': [(-57, 59), (-57.5, 66), (-60, 70), (-66, 73), (-74, 76), (-74, 78), (-72, 78.9), (-70, 79.5), (-68.8, 80.1), (-68.2, 80.4),
                       (-67, 80.85), (-65.6, 81), (-63.5, 81.3), (-62, 81.6), (-62, 81.9), (-59.5, 82.2), (-56, 82.5), (-56, 84), (-10.5, 84), (-10.5, 70),
                       (-20, 69.4), (-28, 67.6), (-30, 59)]}


@lru_cache
def northern(name):
    """Land, then lakes of more than 1.5 square kilometres, each with a tree to search them."""
    import pyarrow.parquet as pq
    import shapely
    found = []
    for theme, kinds in (('land', ['land']), ('water', ['lake', 'reservoir', 'water'])):
        rows = pq.read_table(source / f'ov/{name}-{theme}.parquet', columns=['geometry', 'class'], filters=[('subtype', 'in', kinds)]).to_pylist()
        areas = shapely.from_wkb([r['geometry'] for r in rows if theme == 'water' or r['class'] == 'land'])
        areas = shapely.get_parts(areas[np.isin(shapely.get_type_id(areas), [3, 6])])
        if theme == 'water': areas = areas[shapely.area(areas) * np.cos(np.radians(shapely.get_y(shapely.centroid(areas)))) * 12364 > 1.5]
        found.append((areas, shapely.STRtree(areas)))
    return found


def northward(canvas, west, north, step, k):
    """Draws the coast of NORTH in place of the one on the canvas."""
    import shapely
    ny, nx = canvas.shape
    view = shapely.box(west, north - ny * step / k, west + nx * step / k, north)
    def fill(sheet, points, value):
        p = (np.asarray(points) - (west, north)) / (step, -step) * k
        cv2.fillPoly(sheet, [np.clip(p, -40000, 40000).round().astype(np.int32)], value)
    for name, ring in NORTH.items():
        if not shapely.intersects(view, shapely.Polygon(ring)): continue
        within, fine = np.zeros_like(canvas), np.zeros_like(canvas)
        fill(within, ring, 1)
        for value, (areas, tree) in zip((1, 0), northern(name)):
            for area in shapely.simplify(areas[tree.query(view)], step / 8, preserve_topology=False):
                for part in getattr(area, 'geoms', [area]):
                    if part.is_empty: continue
                    fill(fine, part.exterior.coords, value)
                    for hole in part.interiors: fill(fine, hole.coords, 1 - value)
        canvas = np.where(within > 0, fine, canvas)
    return canvas


# The Dead Sea has fallen by more than 40 m since about 1900, and salt works cover its southern part. The map shows
# the high water of about 1900, 392 m below the sea, close to the high levels of Roman times and of the 11th and 12th
# centuries. The land south of the Lisan is levelled for the works, so there the line is a little higher and ends at SOUTH_END.
DEAD_SEA, DEAD_LEVEL, SOUTH_LEVEL, SOUTH_END = (35.3, 30.95, 35.65, 31.84), -392, -384, 31.05
# Lake Hula before it was drained in 1951 to 1958, drawn by hand in the hollow of its bed, about 13 square kilometres.
HULA = [(35.6302, 33.0387), (35.6345, 33.0451), (35.6392, 33.0537), (35.6405, 33.0623), (35.6409, 33.0718), (35.6388, 33.0795), (35.6332, 33.0842), (35.6246, 33.086), (35.6151, 33.0847),
        (35.6074, 33.0812), (35.6026, 33.0752), (35.6022, 33.0679), (35.6056, 33.061), (35.6117, 33.0546), (35.6181, 33.0486), (35.6241, 33.0421), (35.628, 33.0387)]
# Boxes of the lakes that come from here and not from the shorelines.
LAKES = [DEAD_SEA, (35.5, 32.69, 35.66, 32.91), (35.58, 33.02, 35.66, 33.1)]


@lru_cache
def lakes():
    """The Dead Sea, the Sea of Galilee and Lake Hula as rings of longitude and latitude."""
    import pyarrow.parquet as pq
    import shapely
    west, south, east, north = DEAD_SEA
    step = .0003
    z = nd.gaussian_filter(elevation(west, north, step, round((east - west) / step), round((north - south) / step), 12), 1.2)
    lat = north - (np.arange(z.shape[0]) + .5) * step
    wet = (z < np.where(lat < 31.25, SOUTH_LEVEL, DEAD_LEVEL)[:, None]) & (lat[:, None] > SOUTH_END + .02 * ((west + np.arange(z.shape[1]) * step - 35.41) / .05) ** 2)
    # Close the dams, then cut off the mouth of the Jordan.
    disk = np.hypot(*np.mgrid[-14:15, -14:15]) <= 14
    wet = nd.binary_fill_holes(nd.binary_closing(np.pad(wet, 20), disk))
    wet = nd.binary_opening(wet, disk)[20:-20, 20:-20]
    names, count = nd.label(wet)
    wet = names == 1 + np.argmax(nd.sum(wet, names, range(1, count + 1)))
    line = max(cv2.findContours((nd.gaussian_filter(wet.astype(np.float32), 3) > .5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0]
    line = nd.gaussian_filter1d(line.astype(float), 2, axis=0, mode='wrap')
    dead = np.stack([west + (line[:, 0] + .5) * step, north - (line[:, 1] + .5) * step], 1)
    rows = pq.read_table(source / 'ov/levant.parquet', columns=['class', 'names', 'geometry']).to_pylist()
    galilee = [np.array(p.exterior.coords) for r in rows if r['class'] == 'lake' and dict((r['names'] or {}).get('common') or []).get('en') == 'Sea of Galilee'
               for p in shapely.get_parts(shapely.from_wkb(r['geometry']))]
    return [dead, *galilee, np.array(HULA)]


# Rivers of Germany and its neighbours, from OpenStreetMap: west, south, east, north.
# The same box stands in src/atlas.js.
CENTRE = (3.6, 46.1, 16, 55.1)


@lru_cache
def central():
    """The areas of rivers and of lakes in CENTRE, each with a tree to search them."""
    import pyarrow.parquet as pq
    import shapely
    found = []
    for kind in ('river', 'lake'):
        rows = pq.read_table(source / 'ov/germany.parquet', columns=['geometry'], filters=[('subtype', '=', kind)])
        areas = shapely.from_wkb(rows['geometry'].to_pylist())
        areas = shapely.make_valid(areas[np.isin(shapely.get_type_id(areas), [3, 6])])
        found.append((areas, shapely.STRtree(areas)))
    return found


@lru_cache
def courses(): return [np.array(line) for _, lines in json.loads((out / 'earth/rivers-centre.json').read_text()) for line in lines]


def inland(canvas, west, north, step, k, lakes):
    """Draws the wide rivers of CENTRE, and in place of the given rings the lakes of OpenStreetMap at the same spot."""
    import shapely
    ny, nx = canvas.shape
    view = shapely.box(west, north - ny * step / k, west + nx * step / k, north)
    def fill(sheet, area, value):
        for part in shapely.get_parts(area):
            if part.geom_type != 'Polygon': continue
            for ring, inner in ((part.exterior, value), *((hole, 1 - value) for hole in part.interiors)):
                p = (np.array(ring.coords)[:, :2] - (west, north)) / (step, -step) * k
                cv2.fillPoly(sheet, [np.clip(p, -40000, 40000).round().astype(np.int32)], inner)
    (streams, stream_tree), (pools, pool_tree) = central()
    for ring in lakes:
        shape = shapely.make_valid(shapely.Polygon(ring))
        same = [pools[i] for i in pool_tree.query(shape, 'intersects') if pools[i].intersection(shape).area > .5 * min(shape.area, pools[i].area)]
        # A pond inside the shape is not the lake itself.
        if sum(area.intersection(shape).area for area in same) < .4 * shape.area: same = [shape]
        for area in same: fill(canvas, area, 0)
    wet = np.zeros_like(canvas)
    for i in stream_tree.query(view, 'intersects'): fill(wet, streams[i], 1)
    # Rivers narrower than about a cell stay lines, see rivers().
    disk = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k + 1, k + 1))
    _, parts, about, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(wet, cv2.MORPH_OPEN, disk))
    x, y, w, h = about[:, :4].T
    # Single wide spots of a narrow river would look like ponds, and arms and harbours without a line would hang in the air.
    long = (np.maximum(w, h) > 25 * k) | (x == 0) | (y == 0) | (x + w == nx) | (y + h == ny)
    course = np.zeros_like(canvas)
    cv2.polylines(course, [np.clip((line - (west, north)) / (step, -step) * k, -40000, 40000).round().astype(np.int32) for line in courses()], False, 1)
    long &= np.bincount(parts[course > 0], minlength=len(long)) > .3 * np.maximum(w, h)
    long[0] = False
    canvas[long[parts]] = 0


shores = None


def coast(west, north, step, nx, ny):
    """Signed distance to the shore in cells, positive on land."""
    k = 4
    global shores
    if shores is None: shores = shorelines()
    east, south = west + nx * step, north - ny * step
    least = (step * 111) ** 2 * .15
    canvas = np.zeros((ny * k, nx * k), np.uint8)
    centre = step < .0015 and west < CENTRE[2] and east > CENTRE[0] and south < CENTRE[3] and north > CENTRE[1]
    pools = []
    for kinds, fill in (((1, 5), 1), ((2,), 0), ((3,), 1)):
        for kind, area, low, high, points, first, last in shores:
            if kind not in kinds or area < least or high < south or low > north: continue
            # Lake Nasser did not exist before 1964.
            if kind == 2 and area > 100 and 30 < points[0, 0] < 33.6 and 20 < low < 24.2: continue
            if kind == 2 and any(math.hypot(points[:, 0].mean() - x, points[:, 1].mean() - y) < .05 for x, y in RESERVOIRS): continue
            if kind == 2 and any(w < first and last < e and s < low and high < n for w, s, e, n in LAKES): continue
            if kind == 2 and centre and first > CENTRE[0] and last < CENTRE[2] and low > CENTRE[1] and high < CENTRE[3]:
                if last > west and first < east: pools.append(points)
                continue
            for shift in (-360, 0, 360):
                if last + shift < west or first + shift > east: continue
                x = points[:, 0] + shift
                p = np.stack([(x - west) / step * k, (north - points[:, 1]) / step * k], 1)
                p = np.clip(p, -40, [nx * k + 40, ny * k + 40]).round()
                p = p[np.r_[True, np.any(np.diff(p, axis=0), axis=1)]]
                if kind == 5 and last - first > 300:
                    foot = (90 + north) / step * k + 60
                    p = np.r_[p, [[p[-1, 0], foot], [p[0, 0], foot]]]
                if len(p) > 2: cv2.fillPoly(canvas, [p.astype(np.int32)], fill)
    if centre: inland(canvas, west, north, step, k, pools)
    for name, ((w, e, s, n), filled) in FINE.items():
        # At these islands in the Pacific the shorelines are up to kilometres off, so there all levels take the true coast.
        if step > (.02 if name in ('rapanui', 'hawaii', 'society') else .001) or west > e or east < w or south > n or north < s: continue
        # The shorelines above are some 200 m off at the Golden Horn.
        def fill(points, value):
            p = (np.array(points) - (west, north)) / (step, -step) * k
            cv2.fillPoly(canvas, [np.clip(p, -40000, 40000).round().astype(np.int32)], value)
        kept = canvas.copy()
        canvas[:] = 1
        water, islands = seas(name)
        for ring in water + filled: fill(ring, 0)
        for ring in islands: fill(ring, 1)
        x, y = west + (np.arange(nx * k) + .5) * step / k, north - (np.arange(ny * k) + .5) * step / k
        canvas = np.where(((y > s) & (y < n))[:, None] & ((x > w) & (x < e)), canvas, kept)
    w, e, s, n = CYPRUS
    if step < .005 and west < e and east > w and south < n and north > s:
        x, y = west + (np.arange(nx * k) + .5) * step / k, north - (np.arange(ny * k) + .5) * step / k
        canvas[((y > s) & (y < n))[:, None] & ((x > w) & (x < e))] = 0
        for kind, value in (('coast', 1), ('lakes', 0)):
            for ring in cyprus(kind): cv2.fillPoly(canvas, [np.clip((ring - (west, north)) / (step, -step) * k, -40000, 40000).round().astype(np.int32)], value)
    if step < .02: canvas = northward(canvas, west, north, step, k)
    if any(w < east and e > west and s < north and n > south for w, s, e, n in LAKES):
        for ring in lakes(): cv2.fillPoly(canvas, [np.clip((ring - (west, north)) / (step, -step) * k, -40000, 40000).round().astype(np.int32)], 0)
    land = canvas > 0
    limit = 2 * REACH
    inside = cv2.distanceTransform(canvas, cv2.DIST_L2, 5)
    outside = cv2.distanceTransform(1 - canvas, cv2.DIST_L2, 5)
    distance = np.clip(np.where(land, inside - .5, .5 - outside) / k, -limit, limit)
    if land.all(): distance[:] = limit
    if not land.any(): distance[:] = -limit
    return distance.reshape(ny, k, nx, k).mean((1, 3))


def grey(values): return np.clip(np.round(values * 255), 0, 255).astype(np.uint8)
def tone(values): return grey((values - .4) / 1.1)
def edge(values): return grey(.5 + values / (2 * REACH))


def tile(job):
    level, col, row, more = job
    size, z, (west, _, _, north) = LEVELS[level]
    step = size / SIZE
    margin = 16
    a, b = west + col * size, north - row * size
    if a >= 180: a -= 360
    if not more and level in PARTS and not any(w < a + size and e > a and s < b and n > b - size for w, s, e, n in PARTS[level]): return None
    n = SIZE + 2 * margin
    left, top = a - margin * step, b + margin * step
    distance = coast(left, top, step, n, n)
    cut = slice(margin - BORDER, n - margin + BORDER)
    # Open sea needs no finer tile.
    if level and distance[cut, cut].max() < 0: return None
    relief = shade(elevation(left, top, step, n, n, z), step, top)
    stack = np.concatenate([tone(relief)[cut, cut], edge(distance)[cut, cut]])
    Image.fromarray(stack).save(out / f'earth/{level}-{col}-{row}.webp', quality=74, method=6)
    return f'{level}-{col}-{row}'


def world():
    nx, ny = 5400, 2700
    step = 360 / nx
    z = elevation(-180 - 32 * step, 90, step, nx + 64, ny, 6)
    distance = np.concatenate([coast(-180 + i * 90, 90, step, nx // 4, ny) for i in range(4)], 1)
    Image.fromarray(tone(shade(z, step, 90))[:, 32:-32]).save(out / 'earth/shade.webp', quality=80, method=6)
    Image.fromarray(edge(distance)).save(out / 'earth/shore.webp', quality=88, method=6)
    # Sea from shallow to deep. Land counts as shallow, so that no dark rim appears.
    depth = np.where(distance > 0, 0, np.maximum(0, -z[:, 32:-32]))
    depth = 1 - np.sqrt(np.minimum(depth, 7000) / 7000)
    polar = np.clip((abs(90 - (np.arange(ny) + .5) * step) - 82) / 2.5, 0, 1)[:, None]
    depth = np.where(distance > 0, 1, depth + (.35 - depth) * polar)
    depth = nd.gaussian_filter(depth, 1, mode=('nearest', 'wrap'))
    Image.fromarray(grey(depth)).resize((3600, 1800), Image.LANCZOS).save(out / 'earth/sea.webp', quality=80, method=6)
    # Land cover continues beyond the coast, because the picture's own shore is coarser.
    cover = Image.open(source / 'lc/NE2_HR_LC.tif').resize((4096, 2048), Image.BOX)
    colour = np.asarray(cover, np.float32)
    known = (colour.min(-1) < 250).astype(np.float32)
    known = nd.minimum_filter(known, 3)
    total, weight = colour * known[..., None], known
    filled, have = total.copy(), weight.copy()
    for sigma in (1.5, 4, 12):
        soft = nd.gaussian_filter(weight, sigma, mode=('nearest', 'wrap'))
        blur = np.stack([nd.gaussian_filter(total[..., i], sigma, mode=('nearest', 'wrap')) for i in range(3)], -1)
        fill = (have == 0) & (soft > .002)
        filled[fill] = blur[fill] / soft[fill][:, None]
        have[fill] = 1
    filled[have == 0] = colour[have == 0]
    Image.fromarray(np.clip(filled, 0, 255).astype(np.uint8)).save(out / 'earth/cover.webp', quality=82, method=6)


def simplify(points, tolerance=.004):
    keep, stack = {0, len(points) - 1}, [(0, len(points) - 1)]
    while stack:
        a, b = stack.pop()
        if b - a < 2: continue
        p, line = points[a + 1:b] - points[a], points[b] - points[a]
        along = np.clip(p @ line / max(line @ line, 1e-12), 0, 1)
        away = np.hypot(*(p - along[:, None] * line).T)
        if away.max() > tolerance:
            middle = a + 1 + int(away.argmax())
            keep.add(middle)
            stack += [(a, middle), (middle, b)]
    return points[sorted(keep)]


# Rivers of the Levant come from OpenStreetMap: ranks of the great ones, the others by length.
LEVANT = (34, 29.2, 36.6, 34.1)
GREAT = {'River Jordan': 6, 'Litani River': 8, 'Yarmuk River': 8, 'Nahal Yarmukh': 8, 'Zarqa River': 8, 'Hasbani River': 10, 'Wadi Mujib': 10, 'Nahal Kishon': 11,
         'Nahal Yarkon': 11, 'Wadi al Hasa': 11, 'Nahal Arava': 11}
# Upper courses without a name in OpenStreetMap stay those of Natural Earth, found by their first point.
UPSTREAM = {(38.789, 31.713): 'Yarmuk River', (36.775, 32.54): 'Zarqa River', (36.488, 30.697): 'Wadi Mujib'}


def levant():
    """Rank and lines of the rivers, and the points of each in UPSTREAM."""
    import pyarrow.parquet as pq
    import shapely
    named = {}
    for row in pq.read_table(source / 'ov/levant.parquet', columns=['subtype', 'names', 'geometry'], filters=[('subtype', 'in', ['river', 'stream'])]).to_pylist():
        names = row['names'] or {}
        name = dict(names.get('common') or []).get('en') or names.get('primary')
        shape = shapely.from_wkb(row['geometry'])
        if name and 'Line' in shape.geom_type: named.setdefault(name, []).append(shape)
    water = shapely.union_all([shapely.Polygon(ring).buffer(0) for ring in lakes()] + [shapely.make_valid(shapely.Polygon(ring)) for ring in seas('levant')])
    found, courses = [], {}
    for name, lines in sorted(named.items()):
        course = shapely.intersection(shapely.union_all(lines), shapely.box(*LEVANT)).difference(water)
        course = shapely.line_merge(course) if course.geom_type == 'MultiLineString' else course
        lines = [p for p in shapely.get_parts(course) if p.geom_type == 'LineString']
        length = sum(p.length for p in lines) * 102
        rank = GREAT.get(name) or (13 if length > 70 else 15 if length > 45 else 17 if length > 28 else 0)
        # Leave out the short side arms.
        lines = [np.array(p.coords)[:, :2] for p in lines if p.length > .01]
        if not rank or not lines: continue
        if name in UPSTREAM.values(): courses[name] = np.concatenate(lines)
        found.append((rank, [simplify(line, .0002).round(4).tolist() for line in lines]))
    return found, courses


def rivers():
    found, courses = levant()
    west, south, east, north = LEVANT
    for name in ('rivers_lake_centerlines', 'rivers_europe'):
        for feature in json.load(open(source / f'{name}.json'))['features']:
            shape, about = feature['geometry'], feature['properties']
            if not shape or not shape['coordinates']: continue
            lines = shape['coordinates'] if shape['type'] == 'MultiLineString' else [shape['coordinates']]
            x, y = lines[0][0][:2]
            # Lakes are drawn from the shorelines. Only the Nile runs through what is now Lake Nasser.
            nile = 30 < x < 33.6 and 20 < y < 24.3
            if 'Canal' in about['featurecla'] or 'Lake' in about['featurecla'] and not nile: continue
            points = np.array([p[:2] for line in lines for p in line])
            within = (points[:, 0] > west) & (points[:, 0] < east) & (points[:, 1] > south) & (points[:, 1] < north)
            start = tuple(np.round(points[0], 3).tolist())
            if within.all() and start not in UPSTREAM: continue
            if start in UPSTREAM:
                away = np.hypot(*(points[:, None] - courses[UPSTREAM[start]]).transpose(2, 0, 1))
                meet = int(np.argmax(away.min(1) < .015))
                lines = [[*points[:meet].tolist(), courses[UPSTREAM[start]][away[meet].argmin()].tolist()]]
            rank = about['scalerank'] if name != 'rivers_europe' else max(8, about['scalerank'])
            found.append((rank, [simplify(np.array(line)[:, :2]).round(3).tolist() for line in lines]))
    found.sort(key=lambda river: river[0])
    (out / 'earth/rivers.json').write_text(json.dumps(found, separators=(',', ':')))
    print(len(found), 'rivers', sum(len(line) for _, lines in found for line in lines), 'points')


# Ranks of the great rivers of CENTRE, those of Natural Earth, and the names of their parts. The others follow from their length in kilometres.
RANKS = {
    'Donau': (2, ''), 'Oder': (4, 'Odra|Odra Wschodnia|Odra Zachodnia|Regalica|Westoder'), 'IJssel': (4, ''), 'Seine': (4, ''),
    'Rhein': (4, 'Rhin|Seerhein|Alpenrhein|Vorderrhein|Rain Anteriur|Rein Anteriur|Nederrijn|Lek|Nieuwe Maas|Scheur|Nieuwe Waterweg|Waal|Boven-Merwede|Beneden-Merwede|Nieuwe Merwede'),
    'Elbe': (5, 'Labe|Norderelbe|Süderelbe|Köhlbrand'), 'Mosel': (7, 'Moselle|Moselle Canalisée'), 'Weser': (7, ''), 'Drau': (7, 'Drava'), 'Mur': (7, 'Mura'),
    'Main': (8, ''), 'Inn': (8, 'En'), 'Ems': (8, ''), 'Maas': (8, 'Meuse|Bergsche Maas|Amer|Hollandsch Diep|Haringvliet'), 'Warta': (8, ''), 'Etsch': (8, 'Adige'),
    'Schelde': (8, 'Bovenschelde|Zeeschelde|Escaut'), 'Doubs': (8, ''), 'Vltava': (9, 'Teplá Vltava'), 'Marne': (9, ''), 'Neckar': (10, ''), 'Saale': (10, ''),
    'Spree': (10, 'Müggelspree|Fürstenwalder Spree|Treptower Spree'), 'Havel': (10, 'Brandenburger Niederhavel|Potsdamer Havel'), 'Aare': (10, ''), 'Isar': (10, ''), 'Saône': (10, ''),
    'Saar': (10, 'Sarre'), 'Aller': (10, ''), 'Traun': (10, ''), 'Ohře': (10, 'Eger'), 'Fulda': (10, ''), 'Werra': (10, ''), 'Mulde': (11, 'Vereinigte Mulde')}
LENGTHS = ((150, 11), (100, 12), (70, 13), (45, 15))


def centre():
    import pyarrow.parquet as pq
    import re
    import shapely
    named, parts = {}, {part: name for name, (_, others) in RANKS.items() for part in (name, *others.split('|')) if part}
    for row in pq.read_table(source / 'ov/germany.parquet', columns=['names', 'subtype', 'geometry'], filters=[('subtype', '!=', 'lake')]).to_pylist():
        shape = shapely.from_wkb(row['geometry'])
        # Names in two languages, such as Le Rhin / Rhein, count as the last one. Articles are left out.
        name = re.sub(r"^(La |Le |L['’]|Les )", '', re.split(r' ?/ ?| - ', (row['names'] or {}).get('primary') or '')[-1])
        if row['subtype'] == 'canal' and name not in parts: continue
        name = parts.get(name, name)
        if name and 'Line' in shape.geom_type: named.setdefault(name, []).append(shape)
    found = []
    for name, lines in sorted(named.items()):
        course = shapely.intersection(shapely.union_all(lines), shapely.box(*CENTRE))
        lines = shapely.get_parts(shapely.line_merge(course) if course.geom_type == 'MultiLineString' else course)
        lines = [p for p in lines if p.geom_type == 'LineString']
        # Several rivers can share a name. Pieces less than about 2 km apart are one, and up to 20 km for the great rivers, which run through lakes.
        near = shapely.get_parts(shapely.union_all(shapely.buffer(shapely.simplify(lines, .003), .1 if name in RANKS else .01, quad_segs=1)))
        groups = {}
        for piece, area in shapely.STRtree(near).query([p.interpolate(.5, normalized=True) for p in lines], 'within').T: groups.setdefault(area, []).append(lines[piece])
        for pieces in groups.values():
            length = sum(np.hypot(*(np.diff(shapely.get_coordinates(p), axis=0) * (math.cos(math.radians(p.coords[0][1])), 1)).T).sum() for p in pieces) * 111.2
            rank = RANKS[name][0] if name in RANKS and length > 70 else None
            rank = rank or next((rank for least, rank in LENGTHS if length > least), 0)
            pieces = [shapely.get_coordinates(p.simplify(.0003)) for p in pieces if p.length > .004]
            if rank and pieces: found.append((rank, pieces))
    # The page leaves out every line of rivers.json with a point in the box, so their parts beyond it are kept here.
    # They begin a little beside the finer lines, so their first points there give way to the end of the finer line.
    box = shapely.box(*CENTRE)
    edge = box.exterior
    ends = np.array([line[at] for _, lines in found for line in lines for at in (0, -1) if edge.distance(shapely.Point(line[at])) < 1e-6])
    beyond = []
    for rank, lines in json.loads((out / 'earth/rivers.json').read_text()):
        for line in map(shapely.LineString, (line for line in lines if len(line) > 1)):
            if not line.intersects(edge) or not shapely.intersects_xy(box, np.array(line.coords)).any(): continue
            kept = []
            for part in shapely.get_parts(line.difference(box)):
                part = shapely.get_coordinates(part)
                for _ in range(2):
                    part = part[::-1]
                    away = np.hypot(*(ends - part[0]).T)
                    if edge.distance(shapely.Point(part[0])) > 1e-6 or away.min() > .1: continue
                    far = np.hypot(*(part - part[0]).T) > 1.5 * away.min()
                    if far.any(): part = np.r_[[ends[away.argmin()]], part[far.argmax():]]
                kept.append(part)
            beyond.append((rank, kept))
    found = [(rank, [line.round(4).tolist() for line in lines]) for rank, lines in found + beyond]
    found.sort(key=lambda river: river[0])
    (out / 'earth/rivers-centre.json').write_text(json.dumps(found, separators=(',', ':')))
    print(len(found), 'rivers', sum(len(line) for _, lines in found for line in lines), 'points')


if __name__ == '__main__':
    wanted = sys.argv[2:] or ['world', 'rivers', 'centre', '0', '1', '2', '3', '4', '5', '6', '7']
    (out / 'earth').mkdir(exist_ok=True)
    if 'world' in wanted: world()
    if 'rivers' in wanted: rivers()
    if 'centre' in wanted: centre()
    jobs = []
    for level, (size, _, (west, south, east, north)) in LEVELS.items():
        base = {(c, r) for r in range(round((north - south) / size)) for c in range(round((east - west) / size))}
        if str(level) in wanted: jobs += [(level, c, r, False) for c, r in sorted(base)]
        for region, boxes in MORE.items():
            if not {str(level), f'{level}:{region}'} & set(wanted): continue
            found = {(c % round(360 / size), r) for w, s, e, n in boxes.get(level, ())
                     for c in range(math.floor((w - west) / size), math.ceil((e - west) / size)) for r in range(math.floor((north - n) / size), math.ceil((north - s) / size))}
            jobs += [(level, c, r, True) for c, r in sorted(found - (base if level not in PARTS else set()))]
    if jobs:
        with ProcessPoolExecutor(4, initializer=cv2.setNumThreads, initargs=(1,)) as pool: list(pool.map(tile, jobs, chunksize=2))
    index = {level: {'size': size, 'west': area[0], 'north': area[3], 'tiles': sorted(p.stem[2:] for p in (out / 'earth').glob(f'{level}-*.webp'))} for level, (size, _, area) in LEVELS.items()}
    (out / 'earth/index.json').write_text(json.dumps(list(index.values()), separators=(',', ':')))
