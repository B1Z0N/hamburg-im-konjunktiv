"""Waterfront decks. Coordinates come from the same OSM extract as the city."""
import json
import sys
from pathlib import Path
import numpy as np
import osmium as o
import shapely as s
import pyproj
from shapely.affinity import affine_transform

# Way identifiers in the 15 December 2026 Hamburg extract. A missing
# outline after an OSM revision requires checking the waterfront again.
decks = {45275360, 57378505, 158687351, 368296575,
         161959387, 161959388, 161959389, 161959390, 161959391, 161959392,
         161959393, 161959395, 161959396, 161959399, 161959402, 161959403,
         161959406, 161959407, 161959408, 161959409, 161959411, 161959412}
gangways = {175726001, 430783805, 430783806, 430783807, 430783808,
            430783810, 430783812, 430783814, 430783816, 430783818}
cache = Path('.cache/piers.json')

# The LoD2 data represents each covered access as a closed solid. Preserve
# its roof and model the open passage and columns below it in Three.js.
canopies = {
    'DEHHALKA990000AV', 'DEHHALKAJ00059WM', 'DEHHALKA7lg0003a', 'DEHHALKA8c000067',
    'DEHHALKA600009hl', 'DEHHALKAJ00058uH', 'DEHHALKA7000CnAO', 'DEHHALKA8c00006S',
    'DEHHALKAJ00058qO', 'DEHHALKAJ00058vQ', 'DEHHALKAJ00058sq', 'DEHHALKAJ00058sI',
    'DEHHALKAJ00058tA', 'DEHHALKAJ00058tW', 'DEHHALKAJ00058YZ', 'DEHHALKAJ00059a5'
}
canopy_bottom = {key: 79 for key in canopies}
canopy_bottom['DEHHALKAAy00003E'] = 113


def extract(path):
    frame = pyproj.Transformer.from_crs(4326, 25832, always_xy=True)
    data = {}
    factory = o.geom.WKBFactory()

    class Piers(o.SimpleHandler):
        def way(self, way):
            if way.id not in decks and way.id not in gangways:
                return
            assert way.is_closed() and way.tags.get('man_made') in ('pier', 'bridge')
            g = s.from_wkb(factory.create_linestring(way))
            utm = s.transform(g, frame.transform, interleaved=False)
            local = affine_transform(utm, [1, 0, 0, -1, -567000, 5932000])
            data[way.id] = [[round(x, 2), round(z, 2)] for x, z in local.coords]

    Piers().apply_file(path, locations=True)
    assert set(data) == decks | gangways, (decks | gangways) - set(data)
    cache.parent.mkdir(exist_ok=True)
    cache.write_text(json.dumps(data))
    print(len(data), 'mapped pontoons and gangways')


def make_piers(nav, bridges):
    data = {int(k): s.Polygon(v).buffer(0) for k,v in json.loads(cache.read_text()).items()}
    pier = s.union_all([data[i] for i in decks])
    gang = s.union_all([data[i] for i in gangways])
    surfaces = []
    cells = np.array(nav)
    keep = []

    def surface(poly, kind):
        if poly.is_empty or poly.area < .1:
            return
        assert not poly.interiors
        x, z, X, Z = poly.bounds
        points = [[round(u, 2), round(v, 2)] for u, v in list(poly.exterior.coords)[:-1]]
        surfaces.append([kind, points])
        # Preserve the building masks on the pontoons. Sample at the
        # centre of each one-metre cell, except for sub-metre edge seams.
        xx, zz = np.meshgrid(np.arange(int(x)-2, int(X)+2), np.arange(int(z)-2, int(Z)+2))
        ix, iz = xx + 8000, zz + 4000
        region = cells[iz, ix]
        inside = s.contains_xy(poly.buffer(.08), xx+.5, zz+.5)
        inside &= (region == 1) | (region == 2) | ((region >= 90) & (region <= 122))
        # Use the spare codes 92..161 for height in decimetres above 2.2 m.
        values = 92
        if kind != 'deck':
            rise = 69 if kind == 'overseas' else 29
            values = np.rint(92 + rise*np.clip((Z-zz-.5)/(Z-z), 0, 1)).astype('u1')
        cells[iz, ix] = np.where(inside, values, region)

    links = []
    for width, line, mask in bridges:
        segment = s.LineString(line)
        if mask or not (-3320 < line[0][0] < -1980 and -1440 < line[0][1] < -990):
            keep.append([width, line, mask])
        elif gang.buffer(1).covers(segment):
            continue
        elif pier.buffer(1).intersects(segment) and segment.length < 50:
            links.append(segment.buffer(max(width/2, 1.48), cap_style='flat'))
        else:
            keep.append([width, line, mask])
    for shape in s.get_parts(s.union_all([pier, *links])):
        surface(shape.simplify(.035), 'deck')
    for key in sorted(gangways):
        surface(data[key], 'overseas' if key == 175726001 else 'ramp')
    # The promenade in the city model forms a solid seawall. Step up
    # onto the existing crown, then down to the road on its north side.
    for z in range(-1241, -1206):
        h = 5 + 4.1 * np.clip((z+.5+1241)/16, 0, 1)
        cells[z+4000, 8000-2220:8000-2214] = int(round(70+10*h))
    bridges[:] = keep
    return cells, surfaces


if __name__ == '__main__':
    extract(sys.argv[1])
