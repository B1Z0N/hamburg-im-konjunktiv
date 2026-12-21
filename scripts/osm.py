"""Extract ground features in local metres. +x east, +z south."""
import osmium as o, shapely as s, pyproj, json, sys, pathlib
from shapely import transform
from shapely.affinity import affine_transform

crs = pyproj.Transformer.from_crs(4326,25832,always_xy=True)
extent=s.box(-8000,-4000,2000,2000)
factory=o.geom.WKBFactory()
out={k:[] for k in ('water','bridges','trees','parks','roads','poi')}
def local(feature):
    return affine_transform(transform(feature,crs.transform,interleaved=False),[1,0,0,-1,-567000,5932000])
def near(loc):
    return loc.valid() and 9.88<loc.lon<10.07 and 53.501<loc.lat<53.574

class Extract(o.SimpleHandler):
    def node(self,n):
        if not near(n.location): return
        if n.tags.get('natural')=='tree':
            p=local(s.Point(n.location.lon,n.location.lat))
            out['trees'].append([round(p.x,1),round(p.y,1)])
    def way(self,w):
        t=w.tags
        if not (t.get('highway') or t.get('railway')=='rail') or t.get('tunnel')=='yes': return
        if not len(w.nodes) or not near(w.nodes[0].location): return
        try: g=local(s.from_wkb(factory.create_linestring(w)))
        except RuntimeError: return
        if not g.intersects(extent):return
        width={'motorway':13,'primary':10,'secondary':9,'tertiary':8,'residential':6,'footway':2.5,'path':2,'cycleway':2,'steps':2}.get(t.get('highway'),4)
        if t.get('bridge','no')!='no':
            if t.get('bridge')=='proposed':return
            key='bridges'
        else:key='roads'
        if t.get('highway') in ('proposed','construction'):return
        out[key].append([width,[[round(x,1),round(z,1)] for x,z in g.simplify(.45).coords],t.get('name','') if key=='bridges' else ''])
    def area(self,a):
        t=a.tags
        wet=t.get('natural')=='water' or t.get('waterway') in ('riverbank','dock')
        green=t.get('leisure')=='park' or t.get('landuse') in ('grass','forest','meadow') or t.get('natural') in ('wood','scrub','grassland')
        if not (wet or green):return
        try:g=s.from_wkb(factory.create_multipolygon(a))
        except RuntimeError:return
        if not g.intersects(s.box(9.88,53.501,10.07,53.574)):return
        g=local(g).buffer(0).intersection(extent)
        if g.is_empty:return
        if t.get('name'):out['poi'].append([t['name'],[round(i) for i in g.bounds]])
        out['water' if wet else 'parks'].append(g)
Extract().apply_file(sys.argv[1],locations=True)
for k in ('water','parks'):
    g=s.union_all(out[k]).simplify(.35)
    out[k]=s.to_wkt(g,rounding_precision=2)
pathlib.Path('.cache').mkdir(exist_ok=True)
json.dump(out,open('.cache/geo.json','w'))
print('trees',len(out['trees']))
print([i for i in out['poi'] if any(w in i[0] for w in ['Elbe','elbe','Lohse','Baaken','Moldau','Magdeburg'])])
