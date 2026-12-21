import {Kit,random,person} from './geometry.js'
import * as T from 'three'

function launch(scene,x,z,angle,size,paint){
  const b=new Kit(scene)
  b.group.position.set(x,0,z);b.group.rotation.y=angle;b.group.scale.setScalar(size)
  const white=0xf5f2e7
  b.box(0,.51,0,4.65,1.36,16,paint)
  b.box(0,.09,0,4.75,.34,16.23,0xa74531)
  b.box(0,1.32,0,4.85,.29,16.4,white)
  b.box(0,2.14,-1,4,1.52,10.4,0x294552)
  b.box(0,3.04,-1,4.35,.33,10.9,white)
  b.box(0,3.86,1.6,3.04,1.52,3.66,0x253e4c)
  b.box(0,4.73,1.6,3.48,.21,4.12,white)
  b.pole(0,5.44,1,.1,1.72,white)
  b.box(0,6.18,1,1.72,.24,.21,white)
  for(const s of [-1,1]){
    for(let j=-6;j<=4;j+=1.65)b.box(s*2,2.12,j,.112,1.6,.13,white)
    for(let j=-7.6;j<=7.7;j+=2)b.pole(s*2.22,1.87,j,.066,1,white)
    b.box(s*2.22,2.31,0,.058,.068,15.46,white)
    b.box(s*1.8,.66,8.65,1,1.5,2.8,paint,[0,-s*.44,0])
  }
  b.box(0,.63,8.47,2.9,1.56,2,paint)
  b.box(0,1.41,8.43,3.6,.17,2,white)
  return b.finish()
}

export function harbour(scene){
  const r=random(794)
  const boats=[launch(scene,87,-340,-1.85,1.27,0x103953),launch(scene,-394,-399,1.34,.86,0xbc4a32),launch(scene,-955,-449,-1.7,2.45,0x214760),launch(scene,-2266,-1063,-1.1,1.5,0xb3452c)]
  const b=new Kit(scene)
  // River markers and mooring piles along the shipping channel.
  for(let i=0;i<20;i++){
    const x=i*55-525,z=-456+(.225*(x+525))+.000077*x*x
    if(Math.abs(x+75)<66)continue
    b.pole(x,2.2,z,1.14,6.4,0x393e3d)
    b.pole(x,5.52,z,1.16,.63,0xe9e5d7)
  }
  for(const [x,z] of [[-2375,-575],[-2530,-779],[-2930,-969],[-1766,263],[-2087,95],[-1620,96],[-1590,118]]){
    const y=30+r()*14
    for(const s of [-1,1])for(const q of [-1,1]) b.beam([x+s*6,5,z+q*6],[x+s*2,22,z+q*2],1.65,1.65,0x65594e)
    b.box(x,22,z,11,5,8,0xb57041)
    b.beam([x,22,z],[x-8,y+7,z],1,1,0x6a6560)
    b.beam([x,24,z],[x+24,y+10,z],1.66,1.85,0xb7773d)
    b.beam([x-8,y+7,z],[x+24,y+10,z],.23,.23,0x474747)
    b.beam([x+24,y+10,z],[x+24,15,z],.13,.13,0x333333)
  }
  // Kirchenpauerkai — a local viewing spot.
  function quay(x){return -437.6+.293*(x-193)+.00031*(x-193)**2}
  for(let i=0;i<31;i++){
    const x=130+4*i,z=quay(x)-1.4
    b.pole(x,5.56,z,.128,1.12,0x46525b)
    for(const y of [5.36,5.74,6.1]) b.beam([x,y,z],[x+4,y,quay(x+4)-1.4],.075,.075,0x47535d)
    if(i%5===0)b.pole(x,5.32,z-.71,.56,.64,0x433f39)
    if(i%6===0)person(b,x+1,5,z-2,r)
  }
  b.finish()
  return t=>boats.forEach((g,i)=>{g.position.y=.11*Math.sin(t*.92+i);g.rotation.z=.016*Math.cos(t*.74+i)})
}
