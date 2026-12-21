"""Hamburg WMS. Retain the supplied JPEGs without conversion."""
from pathlib import Path
import subprocess
folder=Path('public/data')
for i in range(-3,2):
    for j in [-1,0,1]:
        x,y=565000+i*2000,5932000+j*2000
        size=4096 if i==0 and j==0 else 2048
        target=folder/f'dop-{i}-{j}.jpg'
        if target.exists() and target.stat().st_size>10000: continue
        url=('https://geodienste.hamburg.de/wms_dop_zeitreihe_unbelaubt?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&CRS=EPSG:25832'
             f'&BBOX={x},{y},{x+2000},{y+2000}&WIDTH={size}&HEIGHT={size}&LAYERS=dop_zeitreihe_unbelaubt&STYLES=&TIME=2026&FORMAT=image/jpeg')
        subprocess.run(['curl','-fsSL','--retry','3','--max-time','120',url,'-o',str(target)],check=True)
        assert target.read_bytes()[:2]==b'\xff\xd8',target
        print(target,target.stat().st_size,flush=True)
