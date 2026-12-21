import {Kit,random} from './geometry.js'
import {currentCrossing,secondCrossing} from './koehlbrand-layout.js'
import {span} from './roads.js'
import {automobile} from './vehicles.js'

const concrete=0xa9a59b,steel=0x71899b,edge=0xccdbdf,cable=0x374855
const signs=[-1,1]
function tower(b,r,m,dir,paint){
  const {x,z,angle}=r.frame(m)
  const rot=[0,angle,0]
  b.box(x,21,z,17.5,46,7.5,concrete,rot)
  b.box(x,43,z,18,5,8,0xcac7ba,rot)
  b.box(x,1.9,z,22,6.1,12,0x939899,rot)
  b.box(x,51,z,21,2.1,4.14,paint,rot)
  for(const s of signs){
    const p=(d,y,dm=0)=>{const [u,,v]=r.at(m+dm,d*s);return [u,y,v]}
    const leg=(d,y,e,h,w)=>b.beam(p(d,y),p(e,h),w,w,paint)
    leg(5,45,11.38,51,3.8)
    leg(11.38,50.43,1.11,115,3.37)
    leg(1.11,114.4,.89,134.76,2.69)
    b.pole(...p(.87,135.2),.53,1.1,0xc74529)
    for(const f of signs){
      // Eleven stays on either side of each tower, on each edge.
      for(let j=0;j<11;j++){
        const point=m+f*(f===dir?22.5+j*12.5:17+j*7.9)
        const lower=r.at(point,8.73*s,.31)
        const top=p(2.07-j*.086,105.18+j*1.72,1.52*f)
        b.beam(top,lower,.294,.294,cable,true)
        const socket=lower.map((v,i)=>v+(top[i]-v)*.023)
        b.beam(lower,socket,.53,.53,paint,true)
        b.box(...lower,1.49,1.52,2.39,paint,rot)
      }
    }
  }
  b.box(x,124,z,3.54,21.5,3.6,paint,rot)
}
function deck(scene,{r,origin},newBuild){
  const b=new Kit(scene)
  const paint=newBuild?0x658ba5:steel
  const rng=random(newBuild?1968:1974)
  for(const s of signs){
    tower(b,r,origin+s*162.5,-s,paint)
    for(let d=260;d<(s>0?r.length-origin:origin);d+=54){
      const m=origin+s*d
      const {x,y,z,angle}=r.frame(m)
      if(y<8.5)continue
      const rot=[0,angle,0]
      b.box(x,(y-4.1)/2,z,5.46,y-3.1,2.71,concrete,rot)
      b.box(x,y-3.94,z,8.87,1.73,2.84,0xaea697,rot)
    }
  }
  for(let m=0;m<r.length;m+=8){
    const n=Math.min(r.length,m+8)
    const main=Math.abs(m-origin)<260
    span(b,r,m,n,0,-.17,17.6,.68,main?paint:0xc2bdb2,.24)
    span(b,r,m,n,0,-.66,8.55,1.38,main?steel:concrete,.33)
    span(b,r,m,n,0,-1.92,6.6,1.53,main?0x5d7385:0x9b9792,.31)
    span(b,r,m,n,0,0,16.18,.23,0x545c65,.26)
    span(b,r,m,n,0,.62,.49,.665,0x8c979b)
    for(const s of signs){
      for(const d of [.81,7.55])span(b,r,m,n,d*s,.026,.13,.06,0xeee9d9)
      span(b,r,m,m+3,4.1*s,.026,.148,.06,0xeee9d9)
      span(b,r,m,n,8.17*s,.16,1.18,.45,edge,.24)
      span(b,r,m,n,8.4*s,1.08,.121,.113,edge,.19)
      span(b,r,m,n,7.78*s,.7,.117,.274,steel,.17)
      if(main){
        for(let l=0;l<8;l+=2){
          b.pole(...r.at(m+l,s*8.4,.621),.116,.907,edge)
          b.pole(...r.at(m+l,s*7.78,.41),.11,.668,steel)
        }
      }
      if(m%32===0){
        const a=r.at(m,s*8.18,7.56),h=r.at(m,5.85*s,8.46)
        b.pole(...r.at(m,s*8.18,3.79),.155,7.58,steel)
        b.beam(a,h,.096,.096,steel)
        b.box(...h,1.33,.217,.43,edge,[0,r.frame(m).angle,0])
      }
    }
    if(m%48===0){
      const d=(rng()<.66?5.71:2.55)*(newBuild||rng()<.54?1:-1)
      automobile(b,...r.at(m,d,.026),r.frame(m).angle+(d>0?Math.PI:0),rng,true)
    }
  }
  return b.finish()
}
export function crossing(scene){
  deck(scene,currentCrossing,false).name='Bestand · Köhlbrandbrücke'
  return {group:deck(scene,secondCrossing,true)}
}
