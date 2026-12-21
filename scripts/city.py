"""Triangulate the LGV LoD2-DE building surfaces into compact, tile-sorted buffers."""
import sys, zipfile, struct, gzip, json, zlib
import numpy as np
from lxml import etree as xml
import mapbox_earcut as ear
import shapely as s

def parse(poly):
    rings=[]
    for p in poly.iterfind('.//{*}posList'):
        r=np.fromstring(p.text,sep=' ').reshape(-1,3)[:-1]
        if len(r)>=3:rings.append(r)
    if not rings:return None
    xyz=np.vstack(rings)
    xyz[:,0]-=567000
    xyz[:,1]=5932000-xyz[:,1]
    return xyz,np.cumsum(list(map(len,rings)),dtype=np.uint32)

def triangles(xyz,ends):
    # Project onto the dominant plane. Retain the original 3D coordinates.
    if len(xyz)==3:return [0,1,2]
    r=xyz[:ends[0]]
    if len(xyz)==4 and (np.ptp(r[:,0])<.001 or np.ptp(r[:,1])<.001 or np.ptp(r[:,2])>.01) and len(set(r[:,2]))==2:
        return [0,1,2,0,2,3]
    n=np.cross(r[1:-1]-r[0],r[2:]-r[0]).sum(0)
    return ear.triangulate_float64(xyz[:,np.arange(3)!=np.argmax(abs(n))],ends)

def write_city(source):
    a=zipfile.ZipFile(source)
    tiles={}
    bounds=[]
    for i in range(-8,2):
        for j in range(-4,2):
            path=f'LoD2_32_{567+i}_{5931-j}_1_HH.gml'
            data=bytearray()
            for _,b in xml.iterparse(a.open(path),tag='{*}Building',events=['end']):
                gid=b.get('{http://www.opengis.net/gml}id')
                seed=zlib.crc32(gid.encode())%251+1
                faces=[]
                for kind in ['WallSurface','RoofSurface','GroundSurface','ClosureSurface']:
                    for poly in b.iterfind('.//{*}'+kind+'//{*}Polygon'):
                        face=parse(poly)
                        if face:faces.append((kind,*face))
                b.clear()
                if not faces:continue
                points=np.vstack([f[1] for f in faces])
                lo=points.min(axis=0)
                hi=points.max(axis=0)
                if hi[2]<4.8 or (hi[2]-lo[2]<1.4 and hi[2]<9): continue
                out=[]
                for kind,xyz,ends in faces:
                    if kind=='GroundSurface' and xyz[:,2].max()<=6:continue
                    idx=triangles(xyz,ends)
                    if len(idx):
                        coords=xyz[idx][:,[0,2,1]]
                        # Lower the plinth to meet the horizontal terrain at 5 m.
                        if lo[2]<12:coords[coords[:,1]<lo[2]+.03,1]=min(4.85,lo[2])
                        out.append(coords)
                if not out:continue
                pos=np.vstack(out)
                chunk=np.empty((len(pos),4),dtype='<i2')
                chunk[:,:3]=np.rint((pos+[5000 if i<-4 else 1000,0,1000])*10).clip(-32767,32767)
                chunk[:,3]=seed
                bounds.append([gid,*np.round(lo,2),*np.round(hi,2),len(data)//8,len(pos),i,j])
                data.extend(chunk.tobytes())
            tiles[f'{i},{j}']=len(data)//8
            print(path,len(data)//24,flush=True)
            with gzip.GzipFile('public/data/city_%d_%d.bin.gz'%(i,j),'wb',mtime=0) as f:f.write(data)
    json.dump(bounds,open('.cache/bounds.json','w'))
    print('buildings',len(bounds),'triangles',sum(tiles.values())//3)
if __name__=='__main__':write_city(sys.argv[1])
