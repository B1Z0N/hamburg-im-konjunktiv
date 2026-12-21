"""Far shoreline and city silhouette for the metropolitan window only."""
import gzip,json,sys,zipfile,math
from pathlib import Path
import numpy as np
from lxml import etree as xml
import osmium as o
import shapely as s
import pyproj
import mapbox_earcut as ear
from horizon_area import strips

output=Path('public/data')
tiles=zipfile.ZipFile(sys.argv[1])
dgm=zipfile.ZipFile(sys.argv[2])
crs=pyproj.Transformer.from_crs(4326,25832,always_xy=True)
full=s.box(-12000,-8000,6000,6000)
inner=s.box(-8000,-4000,2000,2000)
border=full.difference(inner)
factory=o.geom.WKBFactory()
water=[]
class Extract(o.SimpleHandler):
    def area(self,a):
        if a.tags.get('natural')!='water' and a.tags.get('waterway') not in ('riverbank','dock'):return
        try:g=s.from_wkb(factory.create_multipolygon(a))
        except RuntimeError:return
        g=s.transform(g,crs.transform,interleaved=False)
        g=s.transform(g,lambda xy:(xy-[567000,5932000])*[1,-1])
        if not g.intersects(border):return
        g=g.buffer(0).intersection(border)
        if g.area>180:water.append(g)
Extract().apply_file(sys.argv[3],locations=True)
sea=s.set_precision(s.union_all(water).simplify(1.7),.1)
land=border.difference(sea)
Path('.cache/horizon.geo.json').write_text(json.dumps({'water':s.to_wkt(sea,rounding_precision=1)}))
print('Water area',round(sea.area/1e6,2),flush=True)

# Blend the DGM into the harbour plate. Reuse the edge of the inner
# height grid to avoid a visible step where the two resolutions meet.
H=np.full((561,721),5.)
for i in range(555,574):
    for j in range(5926,5941):
        path=f'dgm25_hh_2000/s32_{i}/dgm25_32_{i}_{j}_1_hh.xyz'
        if path not in dgm.namelist():continue
        xyz=np.loadtxt(dgm.open(path),ndmin=2)
        x,z=np.rint((xyz[:,:2]-[555000,5940000])*[.04,-.04]).astype(int).T
        ok=(x>=0)&(x<=720)&(z>=0)&(z<=560)&(xyz[:,2]>5)
        H[z[ok],x[ok]]=np.minimum(120,xyz[ok,2])
for _ in range(2):
    pad=np.pad(H,1,mode='edge')
    H=(H*2+pad[2:,1:-1]+pad[:-2,1:-1]+pad[1:-1,2:]+pad[1:-1,:-2])/6
core=np.array(json.loads((output/'heights.json').read_text())).reshape(241,401)/10
Z,X=np.mgrid[0:561,0:721]
u,v=np.clip(X-160,0,400),np.clip(Z-160,0,240)
t=np.clip(np.hypot(X-u-160,Z-v-160)/8,0,1)
H=5+(H-5)*np.clip((370-Z)/30,0,1)
H=H*t+core[v,u]*(1-t)
def height(coords):
    x,z=((coords+[12000,8000])*.04).T
    i,j=np.clip(x.astype(int),0,719),np.clip(z.astype(int),0,559)
    a,b=x-i,z-j
    return (H[j,i]*(1-a)+H[j,i+1]*a)*(1-b)+(H[j+1,i]*(1-a)+H[j+1,i+1]*a)*b
def polygons(g):
    return [p for p in s.get_parts(s.get_parts(g)) if p.geom_type=='Polygon' and p.area>.1]
def write(name,data):
    with gzip.GzipFile(output/(name+'.bin.gz'),'wb',mtime=0) as f:f.write(data.tobytes())

# The upper edge of each quay uses the terrain texture. A narrow skirt
# below it keeps the waterline closed from a low-angle perspective.
counts=[]
for k,(x,z,u,v) in enumerate(strips):
    bounds=s.box(x,z,u,v)
    region=bounds.intersection(land)
    buf=[]
    if z<0:
        xx,zz=np.mgrid[x:u:100,z:v:100]
        cells=s.box(xx,zz,xx+100,zz+100).ravel()
        s.prepare(region)
        within=s.contains_properly(region,cells)
        if within.any():
            vertices=s.get_coordinates(cells[within]).reshape(-1,5,2)
            buf.append(vertices[:,[0,1,2,2,3,0],:].reshape(-1,2))
        boundary=s.intersection(cells[(~within)&s.intersects(region,cells)],region)
    else:boundary=region
    for p in polygons(boundary):
        rings=[list(r.coords)[:-1] for r in [p.exterior,*p.interiors]]
        coords=np.vstack(rings)
        buf.append(coords[ear.triangulate_float64(coords,np.cumsum(list(map(len,rings)),dtype=np.uint32))])
    xyz=np.vstack(buf)
    vertices=np.column_stack((xyz[:,0],height(xyz),xyz[:,1]))
    walls=[]
    for p in polygons(region):
        for r in [p.exterior,*p.interiors]:
            pts=np.array(r.coords)
            top=np.column_stack((pts[:,0],height(pts),pts[:,1]))
            bottom=top.copy()
            bottom[:,1]=-1
            walls.append(np.stack([top[:-1],top[1:],bottom[:-1],bottom[:-1],top[1:],bottom[1:]],axis=1).reshape(-1,3))
    pos=np.vstack([vertices,*walls])
    # Decimetres relative to the strip centre in X and Z would overflow.
    # Encode horizontal positions in half metres instead.
    write('horizon-'+str(k),np.rint(pos*[2,10,2]).astype('<i2'))
    counts.append(len(vertices))
    print('Strip',k,'triangles',len(pos)//3,flush=True)

# Fit oriented envelopes to actual LoD2 buildings. The minimum projected
# area increases with distance. This is scenery, never a collision layer.
objs=[]
for i in range(555,573):
    for j in range(5926,5940):
        if 559<=i<=568 and 5930<=j<=5935:continue
        tile=f'LoD2_32_{i}_{j}_1_HH.gml'
        if tile not in tiles.namelist():continue
        for _,b in xml.iterparse(tiles.open(tile),tag='{*}Building',events=['end']):
            pts=np.fromstring(' '.join(t.text for t in b.iterfind('.//{*}posList') if t.text),sep=' ').reshape(-1,3)
            b.clear()
            if not len(pts):continue
            pts[:,:2]=(pts[:,:2]-[567000,5932000])*[1,-1]
            lo,hi=pts.min(axis=0),pts.max(axis=0)
            a,c,h=hi-lo
            x,z,_=(lo+hi)/2
            d=max(-8000-x,x-2000,-4000-z,z-2000,0)
            if d<=0 or h<3.6 or max(a,c)>500:continue
            if h<20+d*.006 and (h<6+d*.002 or a*c<115+d*.25):continue
            env=s.oriented_envelope(s.MultiPoint(np.unique(pts[:,:2],axis=0)))
            if env.geom_type!='Polygon' or env.area<16 or (h<17 and env.area<90+d*.175):continue
            p,q,r=np.asarray(env.exterior.coords)[:3]
            width,depth=np.linalg.norm(q-p),np.linalg.norm(r-q)
            x,z=(p+r)*.5
            yaw=math.atan2(p[1]-q[1],q[0]-p[0])
            objs.append([x,z,width,depth,min(h,280),yaw])
    print('Easting',i,'objects',len(objs),flush=True)
objs=np.array(objs)
base=height(np.clip(objs[:,:2],[-12000,-8000],[6000,6000]))
write('horizon-city',np.rint(np.column_stack((objs,base))*[2,2,10,10,10,1000,10]).astype('<i2'))
(output/'horizon.json').write_text(json.dumps(dict(strips=strips,ground=counts,objects=len(objs))))
print('Background objects',len(objs))
