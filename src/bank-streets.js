import * as T from 'three'
import {Kit,person,random,tree} from './geometry.js'
import {pave} from './materials.js'
import {apronDepth,base,half,approachEnd,roadLimits,roadCentre,roadV,corridor} from './landing-layout.js'

// Trapezoidal surfaces are cut at the street rather than extending a
// rectangular strip across the opposite footway.
function strip(kit,x0,x1,z0,z1,h,colour){
  const plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
  const pos=plane.attributes.position,uv=plane.attributes.uv
  const at=(f,x)=>typeof f==='function'?f(x):f
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)<0?x0:x1
    const a=at(z0,x),d=at(z1,x)
    const z=pos.getZ(i)<0?Math.min(a,d):Math.max(a,d)
    pos.setXYZ(i,x,h,z)
    uv.setXY(i,x/4,z/4)
  }
  const mesh=pave(kit.group,0,0,0,1,1)
  mesh.geometry.dispose();mesh.geometry=plane
  if(colour)mesh.material=new T.MeshLambertMaterial({color:colour})
}

const asphalt=0x585e60,white=0xe0e0d3,edge=0x70716b,red=0x8e665c,steel=0x384551
const carriage=base+.029
function approach(group,end){
  const b=new Kit(group),r=random(end+77)
  const from=d=>roadV(end,d)
  const near=u=>from(approachEnd(end,u))
  const cross=d=>u=>from(roadCentre(end,u)+d)
  const [a,d]=roadLimits(end)
  strip(b,-half,half,from(apronDepth),near,base+.008)
  strip(b,a,d,cross(-corridor),cross(corridor),carriage,asphalt)
  strip(b,a,d,cross(corridor),cross(corridor+3.45),base+.041)
  const line=(u,v,rim,y,width,h,color)=>b.beam([u,y,cross(rim)(u)],[v,y,cross(rim)(v)],width,h,color)
  for(const s of [-1,1]){
    if(s<0){
      strip(b,a,-half,cross(-corridor-3.45),cross(-corridor),base+.041)
      strip(b,half,d,cross(-corridor-3.45),cross(-corridor),base+.041)
    }
    const l=s<0?-27.1:11.0
    strip(b,l,l+16.1,from(apronDepth),near,carriage,asphalt)
    const path=s<0?-26.83:22.07
    strip(b,path,path+4.76,from(apronDepth),near,carriage+.026,red)
    for(const x of [13.15,21.73,24.6]){
      const w=x===24.6?.052:.09
      strip(b,s*x-w,s*x+w,from(apronDepth),near,carriage+.049,white)
    }
    for(let i=apronDepth+2;i<approachEnd(end,s*17.2)-3;i+=6.4){
      b.box(s*17.2,carriage+.022,from(i),.155,.017,3.2,white)
    }
    for(let i=a+1.5;i<d-2;i+=6){
      if(Math.abs(i)<29)continue
      line(i,i+2.7,s*6.02,carriage+.016,.16,.022,white)
    }
    for(let i=a;i<d;i+=4){
      if(s===1||Math.abs(i)>31)line(i,Math.min(i+4,d),s*corridor,base+.047,.22,.077,edge)
      if(Math.abs(i)>32)line(i,Math.min(i+4,d),0,carriage+.056,1.52,.118,0x899466)
    }
    // Trees and planted strips continue the lines in the north perspective.
    const short=apronDepth+1.6
    const long=approachEnd(end,8.5*s)-3.4
    b.box(s*8.5,base+.118,from((short+long)/2),4.12,.222,long-short,edge)
    b.box(s*8.5,base+.244,from((short+long)/2),3.84,.045,long-short-.32,0x718147)
    for(let i=short+5;i<long-1.6;i+=8.18){
      tree(b,s*8.45,base+.257,from(i),6.5+2*r(),r,true)
    }
    for(let i=apronDepth+3;i<approachEnd(end,s*29)-2;i+=9.9){
      if(r()<.7)tree(b,s*30.7,base+.008,from(i),6.1+2*r(),r,true)
      if(r()<.8)person(b,s*28.55,base+.008,from(i+1),r)
    }
    for(const x of [-55,-33,34,60,85,109,134]){
      if(x<a+4||x>d-4)continue
      const z=cross(s*13.12)(x)
      b.pole(x,base+3.68,z,.153,7.36,steel)
      b.beam([x,base+7.28,z],[x,base+7.44,z-s*end*2],.113,.113,steel,true)
      b.box(x,base+7.4,z-s*end*2.15,.42,.165,1.23,0x566268)
      b.box(x,base+7.31,z-s*end*2.15,.385,.066,1.185,0xfef5de)
      if(r()<.74)person(b,x+1,base+.045,cross(s*13.6)(x+1),r)
    }
  }
  for(let u=-5.4;u<=5.4;u+=.93){
    for(const v of [-10.65,10.65]){
      line(u,u+.46,v,carriage+.018,.2,.025,white)
    }
  }
  for(const x of [-5.5,5.5]){
    for(let v=-10;v<11;v+=1.64)b.box(x,carriage+.016,cross(v)(x),.216,.024,1.04,white)
    for(const v of [-12.6,12.6]){
      const z=cross(v)(x)
      b.pole(x,base+1.61,z,.113,3.22,steel)
      b.box(x,base+2.76,z,.374,.822,.34,steel)
      for(const s of [-1,1]){
        b.ball(x,base+2.949,z+.175*s,.176,.175,.057,0x623b36)
        b.ball(x,base+2.594,z+.175*s,.176,.175,.057,0x77dcaf)
      }
    }
  }
  return b.finish()
}

export function connections(group){
  approach(group,-1)
  const southern=approach(group,1)
  // The competing campus reaches right up to the edge of the forecourt.
  return active=>{southern.visible=!active.has(23)}
}
