import * as T from 'three'
import {Kit,person,random} from './geometry.js'
import {board} from './vehicles.js'
import {pavingTexture} from './materials.js'

const metal=0x51616a,ivory=0xe3e1d7,iron=0x3e4749,amber=0xe6b352
const numbers=[2,10,1,3,4,6,5,9,7]

// The two pier systems are common to both states. The edge of the deck
// follows the mapped rings. Height is interpolated just as in piers.py.
export function pontoons(scene,docks,walk){
  const b=new Kit(scene),rng=random(829),points=[],uv=[]
  const cell=(x,z)=>walk[Math.floor(z+4000)*10000+Math.floor(x+8000)]
  const top=(x,z)=>cell(x,z)===92
  const post=(x,z,y,h=.98)=>{
    b.pole(x,y+h/2,z,.085,h,metal)
    b.pole(x,y+h-.064,z,.112,.1,ivory)
  }
  let bridge=0
  for(const [kind,poly] of docks){
    const deck=kind==='deck',overseas=kind==='overseas'
    const z0=Math.min(...poly.map(p=>p[1])),z1=Math.max(...poly.map(p=>p[1]))
    const y=z=>deck?2.2:2.2+(overseas?6.9:2.9)*(z1-z)/(z1-z0)
    const faces=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[])
    for(const [a,d,c] of faces){
      for(const i of [a,c,d]){
        const [x,z]=poly[i]
        points.push(x,y(z),z)
        const azimuth=overseas?.09:x> -2490?.464:x> -2708?.404:.073
        uv.push((x*Math.cos(azimuth)+z*Math.sin(azimuth))/5,(z*Math.cos(azimuth)-x*Math.sin(azimuth))/5)
      }
    }
    const number=deck||overseas?0:numbers[bridge++]
    for(const [i,[x,z]] of poly.entries()){
      const [u,v]=poly[(i+1)%poly.length]
      const len=Math.hypot(u-x,v-z)
      if(len<.1)continue
      const a=y(z),h=y(v),angle=Math.atan2(u-x,v-z)
      const side=deck?2.47:.424
      b.box((x+u)/2,(a+h-side)/2,(z+v)/2,.159,side,Math.hypot(a-h,len)+.113,iron,[Math.atan2(a-h,len),angle,0])
      b.beam([x,a-.074,z],[u,h-.074,v],.132,.161,deck?ivory:metal)
      if(deck){
        if(len<9)continue
        const count=Math.ceil(len/13)
        for(let j=0;j<count;j++){
          const f=(j+.5)/count,X=x+(u-x)*f,Z=z+(v-z)*f
          if(Math.hypot(X+2390,Z+1151)<9||Math.hypot(X+2540,Z+1278)<6)continue
          b.pole(X,1.08,Z,.42,2.4,0x262e30)
          b.pole(X,2.24,Z,.465,.17,0x7d7770)
          if(j%3===0){
            b.pole(X,2.57,Z,.197,.62,iron)
            b.pole(X,2.86,Z,.302,.109,amber)
          }
          if(j%4===2&&len>24){
            const sign=top(X+Math.cos(angle),Z-Math.sin(angle))?-1:1
            const px=X+sign*.94*Math.cos(angle),pz=Z-sign*.94*Math.sin(angle)
            b.pole(px,1.97,pz,.823,6.724,iron)
            b.pole(px,5.347,pz,.846,.31,ivory)
            b.pole(px,5.097,pz,.851,.126,amber)
          }
        }
        continue
      }
      if(Math.abs(v-z)<4.8||Math.abs(v-z)<.59*len)continue
      const n=Math.ceil(len/2.26)
      for(let j=0;j<=n;j++){
        const f=j/n,X=x+f*(u-x),Z=z+f*(v-z),H=y(Z)
        post(X,Z,H)
        if(!overseas&&j%3===0&&number!==10)b.pole(X,(H+7.932)/2,Z,.183,7.932-H,ivory)
      }
      for(const rise of [.29,.66,1.04])b.beam([x,a+rise,z],[u,h+rise,v],.083,.062,rise>1?ivory:metal)
    }
    if(!deck&&!overseas){
      const low=poly.filter(p=>p[1]>z1-4.1)
      const X=low.reduce((a,p)=>a+p[0],0)/low.length
      const Z=low.reduce((a,p)=>a+p[1],0)/low.length
      const rot=number<3?-.404:-.073,delta=number<3?12.4:10.1
      const x=X+delta*Math.sin(rot),z=Z+delta*Math.cos(rot)
      for(const s of [-1,1]){
        const a=x+s*3.23*Math.cos(rot),d=z-s*3.23*Math.sin(rot)
        b.pole(a,5.156,d,.22,6.11,ivory)
      }
      b.box(x,7.183,z,6.71,.977,.264,metal,[0,rot,0])
      board(b,x+.146*Math.sin(rot),7.183,z+.146*Math.cos(rot),6.535,.893,'Brücke '+number,rot,'#1b475d','#f1f0eb')
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({map:pavingTexture.value,side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 uv=vMapUv;
      vec3 paving=texture2D(map,uv).rgb;
      float joint=1.-smoothstep(.007,.039,abs(fract(uv.x*9.)-.5));
      diffuseColor.rgb=vec3(dot(paving,vec3(.29,.57,.14))) * vec3(2.94,2.76,2.41) * (1.-.24*joint);
    `)
  }
  const surface=new T.Mesh(geo,mat)
  surface.receiveShadow=true
  b.group.add(surface)
  // Access to the higher sea wall at the head of the Überseebrücke.
  b.box(-2217,8.94,-1215.56,6,.32,19.1,0x9a9990)
  for(let i=0;i<24;i++)b.box(-2217,5+4.1*(i+.48)/24-.126,-1241+16*(i+.5)/24,6,.25,.7,0xb7b6af)
  for(const x of [-2219.9,-2214.1]){
    for(let i=0;i<18;i++)post(x,-1241+i*2,5+4.1*Math.min(i/8,1))
    b.beam([x,6,-1241],[x,10.1,-1225],.118,.114,metal)
    b.beam([x,10.1,-1225],[x,10.1,-1206],.118,.114,metal)
    b.pole(x,10.02,-1205,.22,2.9,ivory)
  }
  for(const [left,right,x0,z0,k,w] of [[-3176,-2713,-2800,-1356,.072,6],[-2702,-2514,-2619,-1310,.43,9],[-2450,-2218,-2380,-1150,.513,5.32]]){
    for(let x=left;x<right;x+=2.8+8*rng()){
      const z=z0+k*(x-x0)+(rng()-.5)*w
      if(!top(x,z)||Math.hypot(x+2390,z+1151)<8||Math.hypot(x+2540,z+1279)<7)continue
      if(!top(x+1,z)||!top(x-1,z)||!top(x,z+1)||!top(x,z-1))continue
      person(b,x,2.204,z,rng)
    }
  }
  b.finish()
}
