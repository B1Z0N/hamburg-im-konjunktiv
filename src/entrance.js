import {Kit,person,random,tree} from './geometry.js'
import {masonry,prism} from './oldtown.js'
import {frontages,marker,avenueYaw,entryFloor} from './entrance-layout.js'
import {curtain} from './media.js'
import {automobile,board} from './vehicles.js'
import {pave} from './materials.js'
import {inPolygon} from './campus-layout.js'

const stone=0xbeb9ac,trim=0x48515a,wood=0x936347
const sides=[-1,1]
function seat(b,x,z,base){
  for(const s of sides)b.box(x+s*.87,base+.24,z,.135,.48,.66,trim)
  for(let i=0;i<5;i++)b.box(x,base+.493,z-.23+i*.115,2.38,.074,.095,wood)
}
function court(b,ring,rng){
  const centroid=ring.reduce(([x,z],[a,c])=>[x+a/ring.length,z+c/ring.length],[0,0])
  const [x,z]=centroid
  const lawn=ring.map(([a,c])=>[a*.64+x*.36,c*.64+z*.36])
  prism(b.group,lawn,5.095,.071,0x899957)
  for(const [i,[u,v]] of lawn.entries()){
    if(i%2!==0)continue
    tree(b,.61*u+.39*x,5.16,.61*v+.39*z,6.6+rng()*4,rng,true)
  }
  for(const [a,c] of [[4,1],[-3,-1],[-2,3]]){
    if(inPolygon(x+a,z+c,lawn))b.ball(x+a,5.62,z+c,2.04,1.22,1.92,0x5b7740)
  }
  seat(b,x,z+2.35,5.161)
  person(b,x+1.93,5.16,z+2.4,rng)
}
function boulevard(scene,rng){
  // Separate carriageways frame the median. The framework plan calls for
  // a bus lane, tall street trees and continuous raised shopfronts.
  const b=new Kit(scene)
  b.group.position.set(1366,5,-705)
  b.group.rotation.y=avenueYaw
  b.box(0,.039,151,58,.15,389,stone)
  b.box(0,.145,185.5,23,.093,320,0x819456)
  b.box(-1.7,.199,179,4.76,.04,331,0x757675)
  pave(b.group,4.97,.222,187,4.5,317)
  for(const s of sides){
    b.box(s*17.42,.121,151,11.9,.05,389,0x5d6061)
    b.box(s*11.37,.19,151,.27,.15,389,0xddd4bf)
    b.box(s*23.42,.19,151,.25,.15,389,0xbfb9af)
    b.box(s*24.5,.165,151,1.91,.039,389,0x994c39)
    pave(b.group,s*27.43,.197,151,3.54,389)
    for(const a of [-1,1])b.box(s*17.42+a*5.45,.16,151,.16,.03,389,0xf5ebd6)
    for(let i=0;i<45;i++){
      const v=-39+i*8.6
      for(const a of [-1,1])b.box(s*17.42+a*1.9,.164,v,.128,.03,3.64,0xf5eee0)
      if(i%3===0){
        b.pole(s*25.55,3.96,v,.135,7.54,trim)
        b.box(s*24.37,7.74,v,2.55,.14,.12,trim)
        b.box(s*22.96,7.69,v,1.12,.172,.51,0xc0c0b9)
      }
      if(i%2)person(b,s*27.37,.19,v+.42,rng)
      if(v>27){
        const u=s*9.12
        tree(b,u,.194,v,7.8+rng()*4,rng,i%4===0)
        if(s===1&&i%3===2)person(b,3.26+rng()*.66,.23,v,rng)
      }
      if(v<19||v>38){
        const u=s*29.52
        const [x,z]=[1366+u*Math.cos(avenueYaw)+v*Math.sin(avenueYaw),-705+v*Math.cos(avenueYaw)-u*Math.sin(avenueYaw)]
        if(entryFloor(x,z)!==null)tree(b,u,.135,v,7.37+rng()*2,rng,false)
      }
    }
    for(let i=0;i<15;i++){
      const v=-33+i*25.8+10*rng()
      automobile(b,s*(17.42+3.68*(i%3-1)),.146,v,s>0?Math.PI:0,rng,i%2===0)
    }
  }
  for(let j=0;j<4;j++)b.box(1,1.01-j*.22,24.5+j*.87,17,.4,.92,stone)
  b.box(.9,2.44,23.2,15,4.67,1.08,0x344c50)
  b.box(.9,4.72,24.8,16,.22,4.58,0xb4b0a4)
  for(let i=-3;i<=3;i++)b.box(.9+i*2.08,2.38,23.79,.139,4.36,.138,0xd7d3c7)
  board(b,.9,4.33,26.99,10.6,.79,'R O T H E N B U R G S O R T',0,'#274344')
  b.finish()
}

export function entry(scene){
  const b=new Kit(scene),rng=random(2021)
  for(const [i,[outer,holes]] of frontages.entries()){
    const x=outer.reduce((t,p)=>t+p[0],0)/outer.length,z=outer.reduce((t,p)=>t+p[1],0)/outer.length
    const base=outer.map(([u,v])=>[x+(u-x)*1.13,z+(v-z)*1.13])
    prism(b.group,base,4.8,.29+i*.001,stone)
    masonry(b,outer,holes,5.25,27.7,6,[0x9c5e40,0xb97857,0xbe9975,0x964f36][i%4],rng)
    for(const ring of holes)court(b,ring,rng)
    const [u,v]=outer[0]
    b.box(x*.39+u*.61,28.27,z*.39+v*.61,5,.95,6,0xa39b88,[0,avenueYaw,0])
  }
  curtain(b,marker,marker,4.96,63.4,17,0x416579)
  boulevard(b.group,rng)
  return {group:b.finish()}
}
