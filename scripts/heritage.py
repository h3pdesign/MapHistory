"""Build the file for the heat map of Danish sites: python3 scripts/heritage.py ff.gpkg

ff.gpkg is the unpacked GeoPackage of Fund og Fortidsminder from https://kulturarv.slks.dk/data
(Slots- og Kulturstyrelsen, licence of text and positions not yet confirmed, see docs/research.md). Only Python's own library is needed.

Writes public/heritage/denmark.json. Its columns hold one entry for each record, in the order of the
system number, which also makes the address of the record. id, x and y are steps from the record before.
Positions are metres in ETRS89 / UTM 32N, as in the register. Records of the register that are
administrative or not cultural are left out. A find is [type, dating], a set is what one record holds.
"""
import json
import sqlite3
import struct
import sys
from pathlib import Path

LEFT_OUT = ('Administrativ, uvis anlæg', 'Ikke-kulturhistorisk')
out = Path(__file__).resolve().parents[1] / 'public/heritage/denmark.json'


def point(blob):
    """First point of a GeoPackage geometry, or None if it is empty."""
    if not blob or blob[:2] != b'GP' or blob[3] & 16:
        return None
    at = 8 + (0, 32, 48, 48, 64)[blob[3] >> 1 & 7]
    order = '<' if blob[at] else '>'
    kind = struct.unpack_from(order + 'I', blob, at + 1)[0] % 1000
    if kind == 4:  # Several points: the first one.
        at += 9
        order = '<' if blob[at] else '>'
    elif kind != 1:
        raise ValueError(f'Geometry type {kind}')
    x, y = struct.unpack_from(order + '2d', blob, at + 5)
    return (round(x), round(y)) if x == x else None


def numbered(table, value):
    return table.setdefault(value, len(table))


def main(path):
    db = sqlite3.connect(Path(path).resolve().as_uri() + '?mode=ro', uri=True)
    column, srs = db.execute("SELECT column_name, srs_id FROM gpkg_geometry_columns WHERE table_name='lokalitet'").fetchone()
    code = db.execute('SELECT organization_coordsys_id FROM gpkg_spatial_ref_sys WHERE srs_id=?', (srs,)).fetchone()[0]
    if code != 25832:
        raise ValueError(f'Expected EPSG 25832, found {code}')
    date = db.execute("SELECT last_change FROM gpkg_contents WHERE table_name='lokalitet'").fetchone()[0][:10]
    finds = {}
    for site, *find in db.execute('SELECT lokalitet_id, anlaeg_hovedtype, anlaeg_type, datering_fra_aar, datering_til_aar FROM anlaeg ORDER BY fid'):
        finds.setdefault(site, {})[tuple(find)] = None
    types, spans, sets = {}, {}, {}
    rows, skipped, unplaced = [], 0, 0
    for site, number, ref, status, protection, shape in db.execute(
            f'SELECT id, systemnr, sted_lok_nr, lokalitet_type, beskyttelses_id, "{column}" FROM lokalitet'):
        if status in LEFT_OUT:
            skipped += 1
            continue
        at = point(shape)
        if at is None:
            unplaced += 1
            continue
        found = tuple((numbered(types, (group or '', kind or '')), numbered(spans, (first, last)))
                      for group, kind, first, last in finds.get(site, ()))
        rows.append((int(number), *at, numbered(sets, found), ref or '', 1 if protection else 0))
    rows.sort()
    if len({r[0] for r in rows}) != len(rows):
        raise ValueError('System numbers repeat')
    steps = lambda i: [b[i] - a[i] for a, b in zip([(0, 0, 0)] + rows, rows)]
    data = dict(date=date, types=list(types), spans=list(spans), sets=[[n for find in s for n in find] for s in sets],
                id=steps(0), x=steps(1), y=steps(2), set=[r[3] for r in rows], ref=[r[4] for r in rows],
                protected=''.join(str(r[5]) for r in rows))
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    print(f'{len(rows)} records, {skipped} left out, {unplaced} without a position, {len(types)} types, {len(sets)} sets, {date}')


if __name__ == '__main__':
    main(sys.argv[1])
