import * as T from 'three'
import {Kit,person,random,tree} from './geometry.js'
import {curtain} from './media.js'
import {prism} from './oldtown.js'
import {board} from './vehicles.js'
import {span} from './roads.js'
import {museum,spiral,turn,artTrack,pressNorth,pressSouth,atrium,tower,dalmann,blocks,ridge} from './contests-layout.js'

const warm=0xd6cdbc,pale=0xe7e6dc,rail=0x465559,glass=0x5a7a83
const sides=[-1,1]
const roof=new T.ConeGeometry(.5,1,4)
const solid=new T.MeshLambertMaterial()
export function kunsthalle(scene){
  const b=new Kit(scene),rng=random(1986)
  const [x,z]=museum
  for(let j=0;j<4;j++)b.pole(x,6.85+.36*j,z,58-j*1.76,.44,0xb7b4ab)
  b.pole(x,19.5,z,12.5,23,glass)
  for(let i=0;i<8;i++){
    const t=i*turn/8,c=Math.cos(t),s=Math.sin(t)
    const p=(r,h,d=0)=>[x+r*c-d*s,h,z+r*s+d*c]
    b.box(...p(11.86,19),1.2,23,1.2,warm,[0,-t,0])
    for(const f of sides){
      b.beam(p(11.86,24.7),p(12.94,29.4,4.35*f),.62,.71,warm)
      b.beam(p(11.86,15.2),p(11.86,20.9,f*4.4),.26,.28,rail)
    }
    for(let k=0;k<4;k++){
      const a=t+turn*k/32
      b.box(x+6.2*Math.cos(a),19.6,z+6.2*Math.sin(a),.31,23,.21,rail,[0,-a,0])
    }
    if(i%2===0)person(b,...p(18.34,8.15,2),rng)
  }
  for(let i=0;i<7;i++){
    const y=29.2+i*5.45,r=i===6?12.3:13.05
    const base=Array.from({length:24},(_,j)=>[x+r*Math.cos(j*turn/24),z+r*Math.sin(j*turn/24)])
    curtain(b,base,base,y,5.45,2,i%3?0x729299:0x97aaa6)
    prism(b.group,base,y-.03,.46,warm)
  }
  for(let i=0;i<16;i++){
    const t=i*turn/16
    b.box(x+13.03*Math.sin(t),45.4,z+13.03*Math.cos(t),.51,33.5,.57,warm,[0,t,0])
  }
  b.pole(x,67.49,z,27,1.02,warm)
  // Two smaller steep roofs flank the central, flatter pyramid in the sketch.
  for(const [d,base,w,h] of [[-8.47,68,7,5.6],[0,71.8,14.4,4.38],[8.47,68,7,5.6]]){
    b.pole(x+d,(66+base)/2,z,w*.778,base-66+.06,0x829ea4)
    b.add(roof,solid,[x+d,base+h/2,z],[w,h,w],0x526962,[0,Math.PI/4,0])
    for(let k=0;k<4;k++){
      const t=turn*k/4+Math.PI/4
      b.beam([x+d+.5*w*Math.sin(t),base,z+.5*w*Math.cos(t)],[x+d,base+h,z],.18,.18,pale)
    }
  }
  for(let i=0;i<artTrack.length;i++){
    for(let j=0;j<4;j++){
      const m=i+j/4
      b.box(...spiral(m,0,-.126),.32,.292,2.95,warm,[0,m/15.6+2.55,0])
    }
    for(const s of sides){
      const offset=s*1.314
      b.pole(...spiral(i,offset,.516),.079,1.12,rail)
      for(const h of [-.235,.58,1.071]){
        b.beam(spiral(i,offset,h),spiral(i+1,offset,h),h<0?.341:.086,h<0?.341:.086,h<0?0xc0ad8e:rail,true)
      }
    }
    if(i%6===0)b.beam(spiral(i,-2.61,-2.25),spiral(i,1.12,-.273),.36,.41,warm)
  }
  return {group:b.finish()}
}
export function spiegel(scene){
  const b=new Kit(scene),rng=random(1993)
  const stone=0x9b7962,steel=0x344c58
  prism(b.group,atrium,4.7,2.93,0xdbd3be)
  prism(b.group,atrium,72.42,.51,0xc0caca)
  for(const [side,path,y,n] of [[-1,pressNorth,75.4,19],[1,pressSouth,58.4,14]]){
    prism(b.group,path,4,4,stone)
    curtain(b,path,path,8,y-8,n,side>0?0x6a8a99:0x325261)
    for(let j=0;j<=n;j+=2)prism(b.group,path,8+j*(y-8)/n,.32,0xc2b6aa)
    let [u,v]=path[0], [a,c]=path[1]
    if(side>0){[u,v]=path[2];[a,c]=path[1]}
    for(let j=0;j<=n;j++){
      const h=8+j*(y-8)/n
      b.beam([u,h,v+.67*side],[a,h,c+.67*side],.38,1.16,steel)
    }
    const count=side>0?6:14
    for(let k=0;k<=count;k++){
      const x=u+(a-u)*k/count,z=v+(c-v)*k/count
      b.pole(x,7+(y-4)/2,z+.86*side,.33,y-4,steel)
    }
  }
  const [x,z]=tower
  b.pole(x,40,z,10.36,66.4,0x88aaaf)
  for(let j=0;j<19;j++)b.pole(x,8.6+j*3.59,z,10.4,.32,steel)
  for(let j=0;j<20;j++){
    const t=j*turn/20
    b.pole(x+5.23*Math.sin(t),40,z+5.23*Math.cos(t),.149,66.39,steel)
  }
  // The tall, steel-framed end elevation is visible from the bridge.
  for(const [u,v] of [[-526,-1583],[-478,-1594],[-456,-1593]]){
    for(const side of sides){
      b.box(u,42.57,v+side*5.03,.68,70,.68,steel)
      for(let j=0;j<6;j++){
        const h=8+j*11.41
        b.beam([u,h,v+side*5],[u,h+11.39,v-side*5],.197,.197,steel)
        b.box(u,h+11.16,v,.24,.31,10.46,steel)
      }
    }
  }
  for(let i=0;i<4;i++){
    const u=-505+i*10,v=-1589-i*1.52
    b.box(u,21+i*7.16,v,4.4,.95,14.11,warm)
    for(const s of sides)b.box(u+s*2.15,22+i*7.16,v,.129,1.53,14.1,glass,null,'rail')
  }
  for(let i=0;i<18;i++){
    const x=-526+4.4*i
    b.beam([x,72.35,-1590-.15*(x+526)],[x,72.35,-1578-.152*(x+526)],.35,.27,steel)
  }
  b.box(-496,55.55,-1567.9,14.94,3.74,.481,rail,[0,-.44,0])
  board(b,-496.11,55.55,-1567.65,14.71,3.54,'DER SPIEGEL',-.44,'#cf4326')
  for(let k=0;k<16;k++){
    const x=-512+32*rng()
    person(b,x,7.63,-1589.19-.16*(x+491)+rng()*6-3,rng)
  }
  return {group:b.finish()}
}
export function wave(scene){
  const b=new Kit(scene),rng=random(2001)
  const angle=.09967
  b.box(-1438,5.03,-950.21,512,.46,102,0xb8b490,[0,angle,0])
  for(const [x,z,w,d,n,a] of ridge){
    const y=5.28,h=n*3.51,rot=[0,a,0]
    b.box(x,y+h/2,z,w,h,d,0x96a6a6,rot,'glass')
    for(let k=0;k<=n;k++)b.box(x,y+k*3.51,z,w+.96,.65,d+.98,pale,rot)
    for(const side of sides){
      for(let j=0;j<w;j+=3.1){
        const u=j-w/2
        b.box(x+u*Math.cos(a)+side*d*.5*Math.sin(a),y+h/2,z-u*Math.sin(a)+side*d*.5*Math.cos(a),.27,h,.75,warm,rot)
      }
    }
  }
  for(const [a,limit,n] of blocks){
    const count=Math.ceil((limit-a)/3.3),step=(limit-a)/count
    for(let i=0;i<count;i++){
      const m=a+i*step,e=m+step,top=n*3.51
      span(b,dalmann,m,e,0,top,15.96,top-.15,0x47636f,1.58)
      for(const s of sides){
        // A smooth outer skin and horizontal bands follow both radii.
        span(b,dalmann,m,e,s*8.01,top,.64,top-.18,s>0?0x607d8b:0x6b8081,.15)
        for(let l=0;l<=n;l++){
          span(b,dalmann,m,e,s*8.47,l*3.51+.43,1.34,.69,warm,.16)
          if(l<n&&l>0)span(b,dalmann,m,e,s*8.86,l*3.51+1.354,.08,1.125,0x9bb7c4,.06)
        }
        const rot=[0,dalmann.frame(m).angle,0]
        b.box(...dalmann.at(m,s*8.38,top/2+.24),1.23,top,.19,pale,rot)
        if(i%7===2){
          const p=dalmann.at(m,13*s,.26)
          if(Math.abs(p[2]+949+(p[0]+1450)*.10)<50)tree(b,...p,5+rng()*4,rng,false)
        }
      }
      span(b,dalmann,m,e,0,top+.486,16.9,.378,0xb7b6ac,1.34)
    }
  }
  // Broad walks at both docks and a series of smaller lawns inside the bend.
  for(const s of sides){
    const U=-1438+45.6*s*Math.sin(angle),V=-950.21+45.6*s*Math.cos(angle)
    b.box(U,5.267,V,512,.037,10.6,0xcac1ab,[0,angle,0])
    for(let i=0;i<120;i++){
      const u=i*4-228
      const x=U+u*Math.cos(angle),z=V-u*Math.sin(angle)
      b.box(x,5.284,z,.025,.019,10.1,0x64594e,[0,angle,0])
      if(i%5===0)b.pole(x,7.44,z+s*4.44,.125,4.34,rail)
    }
  }
  for(const [x,z,w,d] of [[-1510,-922,104,13],[-1500,-943,77,12],[-1559,-906,52,10],[-1362,-973,94,12],[-1380,-957,47,10],[-1270,-974,76,8]]){
    b.box(x,5.28,z,w,.071,d,0x849557,[0,angle,0])
    for(let i=0;i<Math.floor(w/11);i++){
      const dx=i*10-w*.5+7
      tree(b,x+dx,5.32,z-dx*.1+2.42,5.4+rng()*3.74,rng,i%4===0)
      b.box(x+dx,5.624,z-dx*.1+d*.5+.65,3,.54,.79,0x8c6b51,[0,angle,0])
    }
  }
  for(let j=0;j<54;j++){
    const x=-1688+497*rng(),z=-949-(x+1450)*.1
    person(b,x,5.26,z+(rng()<.51?-1:1)*(45+rng()*5),rng)
  }
  return {group:b.finish()}
}
