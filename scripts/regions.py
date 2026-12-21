"""Pack three outlying sites in the city coordinate system.
Inputs are the OSM extract from region_osm.py, Hamburg LoD2-DE and DGM25.
Separate bitsets keep collision queries at 1 m without a 110 km city grid.
"""
import json, sys, zipfile, gzip, zlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from lxml import etree as xml
import mapbox_earcut as ear
import shapely as s
from city import parse,triangles

out=Path('public/data')
features={k:s.from_wkt(v) for k,v in json.load(open('.cache/regions.geo.json')).items()}
buildings=zipfile.ZipFile(sys.argv[1])
dgm=zipfile.ZipFile(sys.argv[2])
def polygons(x):
    return [p for p in s.get_parts(s.get_parts(x)) if p.geom_type=='Polygon' and p.area>1]
def rings(p):
    return [list(r.coords)[:-1] for r in [p.exterior,*p.interiors]]
def pack(name,values):
    with gzip.GzipFile(out/('region-'+name+'.bin.gz'),'wb',mtime=0) as f:
        f.write(values.tobytes())
def tileNames(box):
    a,b,c,d=box
    for i in range(567+a//1000,568+c//1000):
        for j in range(5932-d//1000,5933-b//1000):
            yield i,j

def elevation(box,land):
    a,b,c,d=box
    H=np.full(((d-b)//25+1,(c-a)//25+1),5.)
    for i,j in tileNames(box):
        path=f'dgm25_hh_2000/s32_{i}/dgm25_32_{i}_{j}_1_hh.xyz'
        if path not in dgm.namelist():continue
        for u,v,h in np.loadtxt(dgm.open(path)):
            x,z=int(u)-567000,5932000-int(v)
            if a<=x<=c and b<=z<=d and z<-2700 and h>5:
                H[(z-b)//25,(x-a)//25]=h
    # Keep the low shore accessible and prevent a step at the city border.
    for _ in range(3):
        pad=np.pad(H,1,mode='edge')
        H=(H*2+pad[2:,1:-1]+pad[:-2,1:-1]+pad[1:-1,2:]+pad[1:-1,:-2])/6
    X,Z=np.meshgrid(np.arange(a,c+1,25),np.arange(b,d+1,25))
    fade=np.clip((X+18400)/260,0,1)*np.clip((-Z-3370-(X+18200)*-.17)/115,0,1)
    return 5+(H-5)*fade
def surface(land):
    # Clip only the portion with measurable height variation into DGM cells.
    high=s.box(-18400,-5500,-14500,-2660).intersection(land)
    xx,zz=np.mgrid[-18400:-14500:25,-5500:-2650:25]
    cells=s.box(xx,zz,xx+25,zz+25).ravel()
    s.prepare(high)
    within=s.contains_properly(high,cells)
    buf=[]
    if within.any():
        verts=s.get_coordinates(cells[within]).reshape(-1,5,2)
        buf.append(verts[:,[0,1,2,2,3,0],:].reshape(-1,2))
    bounds=s.intersection(cells[(~within)&s.intersects(high,cells)],high)
    for p in polygons(bounds)+polygons(land.difference(high)):
        r=rings(p)
        coords=np.vstack(r)
        buf.append(coords[ear.triangulate_float64(coords,np.cumsum(list(map(len,r)),dtype=np.uint32))])
    return np.vstack(buf)

def generate(index,box,nav_box):
    a,b,c,d=box
    x0,z0,x1,z1=nav_box
    bound=s.box(*box)
    sea=features['water']
    if index==26:
        # The short piece of OSM coastline south-east of the islands is the landfall.
        edge=next(w for w in features['coast'].geoms if w.bounds[0]>-97000)
        mainland=s.Polygon(list(edge.coords)+[(-92400,-30700),(-92400,-36400)]).buffer(0)
        land=features['islands'].union(mainland).intersection(bound)
    else:
        land=bound.difference(sea)
    land=land.simplify(1)
    H=elevation(box,land) if index==32 else None
    def height(x,z):
        if H is None:return 2. if index==26 else 5.
        return H[np.clip(round((z-b)/25),0,H.shape[0]-1),np.clip(round((x-a)/25),0,H.shape[1]-1)]
    nav=Image.new('1',(x1-x0,z1-z0),0)
    draw=ImageDraw.Draw(nav)
    def paint(r,color):
        draw.polygon([(round(x-x0),round(z-z0)) for x,z in r],fill=color)
    walls=[]
    shore=[]
    for p in polygons(land):
        for n,r in enumerate(rings(p)):
            paint(r,n==0)
            for ((x,z),(u,v)) in zip(r,r[1:]+r[:1]):
                walls.extend([(x,1,z),(x,-1,z),(u,1,v),(u,1,v),(x,-1,z),(u,-1,v)])
    for p in polygons(land.simplify(5)):
        if p.area<400:continue
        for r in rings(p):
            shore.append('M'+' '.join(f'{round(x)},{round(z)}' for x,z in r)+'Z')
    pos=surface(land)
    pack(str(index)+'-ground',pos.astype('<f4'))
    pack(str(index)+'-banks',np.array(walls,dtype='<f4'))

    # Like the inner city, store building positions in decimetres and a facade seed.
    xc,zc={18:(10000,4400),32:(-17000,-2800),26:(-100000,-43000)}[index]
    verts=[]
    ids=[]
    for i,j in tileNames(nav_box):
        path=f'LoD2_32_{i}_{j}_1_HH.gml'
        if path not in buildings.namelist():continue
        for _,building in xml.iterparse(buildings.open(path),tag='{*}Building',events=['end']):
            gid=building.get('{http://www.opengis.net/gml}id')
            polys=[]
            for kind in ['WallSurface','RoofSurface','GroundSurface','ClosureSurface']:
                for p in building.iterfind('.//{*}'+kind+'//{*}Polygon'):
                    face=parse(p)
                    if face:polys.append((kind,*face))
            building.clear()
            if not polys:continue
            points=np.vstack([q[1] for q in polys])
            lo,hi=points.min(axis=0),points.max(axis=0)
            x,z,h=(lo+hi)/2
            if not (x0<x<x1 and z0<z<z1) or hi[2]-lo[2]<1.4:continue
            if index==18 and np.prod((hi-lo)[:2])<27:continue
            if index==18 and abs(x-9900)<870 and -660<z-4520-.17*(x-9900)<0:
                print('Allermöhe northern object',gid,lo[:2],hi[:2])
            if not s.contains_xy(land,x,z) and index!=26:continue
            base=height(x,z)
            seed=zlib.crc32(gid.encode())%251+1
            added=0
            for kind,xyz,ends in polys:
                if kind=='GroundSurface':
                    paint(xyz[:ends[0],:2],0)
                    continue
                idx=triangles(xyz,ends)
                if not len(idx):continue
                q=xyz[idx][:,[0,2,1]]
                lower=q[:,1]<lo[2]+.06
                q[:,1]+=base-lo[2]
                q[lower,1]-=2.8
                data=np.empty((len(q),4),dtype='<i2')
                delta=np.rint((q-[xc,0,zc])*10)
                assert np.max(abs(delta))<32768,(gid,q.min(axis=0),q.max(axis=0))
                data[:,:3]=delta
                data[:,3]=seed
                verts.append(data)
                added+=len(q)
            if added:ids.append(gid)
    assert verts,index
    vert=np.vstack(verts)
    pack(str(index)+'-city',vert)
    pack(str(index)+'-walk',np.frombuffer(nav.tobytes(),dtype=np.uint8))

    # Sample actual forest limits, with a sparser distribution on small mobile screens.
    rng=np.random.default_rng(index)
    wood=features['woods'].intersection(land)
    s.prepare(wood)
    tx,tz=rng.uniform(a,c,115000),rng.uniform(b,d,115000)
    ok=s.contains_xy(wood,tx,tz)
    pts=np.column_stack((tx[ok],tz[ok],rng.uniform(6,16,sum(ok))))
    if index==26:
        pts=pts[pts[:,0]>-101500]
    pack(str(index)+'-woods',pts.astype('<f4'))
    print('Region',index,'objects',len(ids),'triangles',len(vert)//3,'trees',len(pts),'ground',len(pos)//3)
    return dict(id=index,box=box,walk=nav_box,centre=[xc,zc],buildings=len(ids),triangles=len(vert)//3,
                heights=np.rint(H*10).astype(int).ravel().tolist() if H is not None else None,
                shore=''.join(shore))
areas=[generate(18,(7500,2000,12500,6800),(7500,2000,12500,6800)),
       generate(26,(-110000,-51000,-94000,-33000),(-105500,-48000,-98500,-41500)),
       generate(32,(-21500,-5500,-14500,100),(-21500,-5500,-14500,100))]
json.dump(areas,open(out/'regions.json','w'),separators=(',',':'))
