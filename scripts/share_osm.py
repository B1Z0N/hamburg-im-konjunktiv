"""Offer the derived OSM layers separately from terrain and building data."""
import gzip,json,sys
from pathlib import Path
import osmium as o

with o.io.Reader(sys.argv[1]) as source:
    stamp=source.header().get('osmosis_replication_timestamp')
def layers(source,keys):
    obj=json.loads(Path(source).read_text())
    return {k:obj[k] for k in keys}
db={
    'attribution':'© OpenStreetMap-Mitwirkende',
    'source':'https://download.geofabrik.de/europe/germany/hamburg.html',
    'date':stamp,'license':'https://opendatacommons.org/licenses/odbl/1-0/',
    'coordinates':'[x,z] in metres relative to EPSG:25832. Easting = 567000 + x. Northing = 5932000 - z.',
    'description':'Simplified WKT layers. Trees are coordinate pairs. Bridges contain approximate width, path and name. Pontoons and gangways are closed rings by OSM way ID.',
    'city':layers('.cache/geo.json',['water','parks','bridges','trees']),
    'piers':json.loads(Path('.cache/piers.json').read_text()),
    'horizon':layers('.cache/horizon.geo.json',['water']),
    'regions':layers('.cache/regions.geo.json',['water','woods','coast','islands'])
}
dest=Path('public/data/hamburg-osm.json.gz')
with gzip.GzipFile(dest,'wb',mtime=0) as f:
    f.write(json.dumps(db,ensure_ascii=False,separators=(',',':')).encode())
print(dest,dest.stat().st_size)
