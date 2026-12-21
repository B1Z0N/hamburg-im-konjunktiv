"""Additional OSM coastlines, streams and cover outside the city viewport."""
import json, sys
from pathlib import Path
import osmium as o, shapely as s, pyproj
from shapely.ops import polygonize
from shapely.affinity import affine_transform

crs=pyproj.Transformer.from_crs(4326,25832,always_xy=True)
def local(v):
    return affine_transform(s.transform(v,crs.transform,interleaved=False),[1,0,0,-1,-567000,5932000])
f=o.geom.WKBFactory()
extent=s.union_all([s.box(7200,1800,12700,6920),s.box(-21600,-5600,-14100,200),s.box(-110000,-51000,-94000,-33000)])
coasts,woods,water,stations,rails,roads=[],[],[],[],[],[]

class Extract(o.SimpleHandler):
    def node(self,n):
        if n.tags.get('name') not in ('Allermöhe','S Allermöhe','Scharhörn','Nigehörn','Leuchtturm Neuwerk','Tinsdal'):return
        p=local(s.Point(n.location.lon,n.location.lat))
        stations.append([n.tags.get('name'),int(p.x),int(p.y)])
    def way(self,w):
        t=w.tags
        shore=t.get('natural')=='coastline'
        track=t.get('railway')=='rail'
        road=t.get('highway') in ('primary','secondary','tertiary','unclassified','residential')
        if not (shore or track or road):return
        try:g=local(s.from_wkb(f.create_linestring(w)))
        except RuntimeError:return
        if not g.intersects(extent):return
        if shore:
            coasts.append(g)
            print('Coast',w.id,g.bounds)
        elif track or road:
            for part in s.get_parts(g.intersection(extent)):
                if part.geom_type=='LineString':
                    (rails if track else roads).append(part.simplify(2))
    def area(self,a):
        t=a.tags
        wet=t.get('natural')=='water' or t.get('waterway') in ('riverbank','dock')
        wood=t.get('natural') in ('wood','scrub') or t.get('landuse') in ('forest','orchard')
        if not(wet or wood):return
        try:g=local(s.from_wkb(f.create_multipolygon(a)))
        except RuntimeError:return
        if not g.intersects(extent):return
        g=g.buffer(0).intersection(extent)
        if g.area>20:(water if wet else woods).append(g)
Extract().apply_file(sys.argv[1],locations=True)
print('POI',stations)
water=s.union_all(water).simplify(.8)
woods=s.union_all(woods).simplify(1.7)
islands=s.union_all(list(polygonize(coasts)))
print('Islands',[(p.bounds,p.area) for p in s.get_parts(islands)])
for x in [-18600,-18400,-18300,-18200,-18100,-18000,-17900,-17800,-17600]:
    print(x,water.intersection(s.LineString([(x,-5200),(x,0)])))
Path('.cache').mkdir(exist_ok=True)
json.dump({k:s.to_wkt(v,rounding_precision=2) for k,v in
           dict(water=water,woods=woods,islands=islands,coast=s.MultiLineString(coasts),
                roads=s.MultiLineString(roads),rails=s.MultiLineString(rails)).items()},
          open('.cache/regions.geo.json','w'))

