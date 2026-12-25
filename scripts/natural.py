"""Moves borders that are only known roughly onto the rivers and watersheds beside them. Used by the maps of the Americas.

FOLDER holds cells-n.npz and cells-s.npz from scripts/catchments.py: small catchments of North and South America, divided by large rivers."""
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import Polygon, box

class Natural:
    def __init__(self, folder):
        # The two halves meet at the Isthmus of Panama. Each takes what lies on its side.
        cells, sea = [], []
        north = shapely.buffer(Polygon([(-140, 9.6), (-79.9, 9.6), (-79.5, 8.6), (-77.4, 7), (-77, 13), (-50, 13), (-50, 90), (-140, 90)]), 0)
        for name, keep in (('n', True), ('s', False)):
            data = np.load(Path(folder) / f'cells-{name}.npz', allow_pickle=True)
            areas = shapely.make_valid(shapely.from_wkb(data['wkb']))
            side = shapely.intersects(north, shapely.point_on_surface(areas)) == keep
            cells.append(areas[side]); sea.append(data['sea'][side])
        self.cells, self.sea = np.concatenate(cells), np.concatenate(sea)
        self.tree, self.spots = shapely.STRtree(self.cells), shapely.point_on_surface(self.cells)
        self.size = shapely.area(self.cells)
    def pick(self, area):
        """Which cells lie mostly within an area."""
        shapely.prepare(area)
        inside = shapely.contains(area, self.spots)
        edge = self.tree.query(area.boundary, predicate='intersects')
        inside[edge] = shapely.area(shapely.intersection(self.cells[edge], area)) > .5 * self.size[edge]
        return inside
    def join(self, chosen):
        """The union of chosen cells without specks and holes."""
        whole = shapely.union_all(self.cells[chosen], grid_size=1e-6)
        rows = [p for p in shapely.get_parts(whole) if p.geom_type == 'Polygon']
        return shapely.union_all([Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > .05]) for p in rows if p.area > .02] or rows)
    def __call__(self, area): return self.join(self.pick(area))
    def basin(self, box_):
        """All land whose rivers reach the sea within a box."""
        west, south, east, north = box_
        x, y = self.sea.T
        return self.join((x > west) & (x < east) & (y > south) & (y < north))
