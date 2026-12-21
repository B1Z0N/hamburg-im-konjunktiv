"""Larger context, behind the navigable area. Values in local metres."""
strips=[
    (-12000,2000,-3000,6000),(-3000,2000,6000,6000),
    (-12000,-8000,-3000,-4000),(-3000,-8000,6000,-4000),
    (-12000,-4000,-8000,2000),(2000,-4000,6000,2000)
]
def imagery():
    from pathlib import Path
    import subprocess
    for i,(x,z,u,v) in enumerate(strips):
        path=Path(f'public/data/horizon-{i}.jpg')
        if path.exists() and path.stat().st_size>10000:continue
        url=('https://geodienste.hamburg.de/wms_dop_zeitreihe_unbelaubt?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&CRS=EPSG:25832'
             f'&BBOX={567000+x},{5932000-v},{567000+u},{5932000-z}&WIDTH={round((u-x)/3)}&HEIGHT={round((v-z)/3)}'
             '&LAYERS=dop_zeitreihe_unbelaubt&STYLES=&TIME=2026&FORMAT=image/jpeg')
        subprocess.run(['curl','-fsSL','--retry','3','--max-time','90',url,'-o',str(path)],check=True)
        assert path.read_bytes()[:2]==b'\xff\xd8',path
        print(path,path.stat().st_size,flush=True)
if __name__=='__main__':imagery()
