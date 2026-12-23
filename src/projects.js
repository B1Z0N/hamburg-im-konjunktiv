import {cable} from './cable.js'
import {kehrwieder} from './kehrwieder.js'
import {barrier} from './barrier.js'
import {seaport} from './seaport.js'
import {estate} from './estate.js'
import {fishMarket} from './fischmarkt.js'
import {entry} from './entrance.js'
import {fair} from './fair.js'
import {sonnPlan} from './sonnin.js'
import {sonninhof,spitaler,environment,cityWest} from './quarter.js'
import {kunsthalle,spiegel,wave} from './contests.js'
import {tchibo,strand} from './coast.js'
import {crossing} from './koehlbrand.js'
import {Kit,person,random} from './geometry.js'
import {cityHof,domplatz,publishing} from './oldtown.js'
import {stadtbahn} from './tram.js'
import {transrapid} from './maglev.js'
import {viaduct,elbtunnel} from './roads.js'
import {garage} from './garage.js'
import {spiel} from './spiel.js'
import {burchard} from './burchard.js'
import {chicago} from './chicago.js'
import {campus} from './campus.js'
import {media} from './media.js'
import {olympia} from './olympia.js'
import {bridge} from './bridge.js'

export function science(scene){
  const b=new Kit(scene), r=random(108)
  b.group.position.set(-771,5,-717)
  b.group.rotation.y=.36
  // Section levels in metres, after OMA. Depths inferred from perspectives.
  const blocks=[
    [-25,24,0,5.4,32],[-31,33,5.4,9.6,34],[-34,36,9.6,13.8,31],
    [-36,-14,13.8,18,27],[-38,-15,18,22.2,32],[-40,-17,22.2,26.4,30],
    [-41,-18,26.4,47.4,34],[-36,-17,47.4,60,29],[-28,-16,60,68.4,31],
    [9,35,13.8,18,29],[15,37,18,26.4,31],[18,40,26.4,34.8,32],
    [18,41,34.8,43.2,28],[16,39,43.2,51.6,33],[14,34,51.6,55.8,33],[14,29,55.8,68.4,31],
    [-17,14,55.8,60,29],[-16,14,60,68.4,32],[-17,14,68.4,72.6,28]
  ]
  b.box(0,.15,0,97,.3,51,0xb4afa8)
  for(const [i,[l,h,base,top,d]] of blocks.entries()){
    const x=(l+h)*.5,w=h-l,y=(base+top)*.5,H=top-base
    const glass=[0,4,8,12,14,16,18].includes(i)
    b.box(x,y,0,w,H-.04,d,glass?0x374852:([0xc3bfb9,0xcac9c3,0xaaa79e,0xd4d0c6][i%4]),null,glass?'glass':'matte')
    if(glass){
      for(let j=0;j<w;j+=1.02)b.box(l+j,y,0,.12,H-.04,d+.4,0xc5cacc)
      for(let j=0;j<d;j+=1.02)b.box(x,y,j-d*.5,w+.37,H-.04,.12,0xaaaead)
    }else{
      for(let k=base+1.4;k<top;k+=1.4)b.box(x,k,0,w+.14,.08,d+.14,0x928e84)
      for(const s of [-1,1])for(let q=1;q<w;q+=2.9)
        for(let k=base+.62;k<top;k+=1.4)b.box(l+q,k,s*(d*.5+.04),.09,.09,.12,0x756f65)
    }
    b.box(x,top-.08,0,w+.18,.18,d+.18,0xdedbd4)
  }
  for(const z of [-14.45,14.45]) {
    b.box(-2,14.35,z,21,1.1,.04,0xaacccd,null,'rail')
    b.box(-2,14.92,z,21,.07,.07,0x4d5658)
  }
  for(let i=0;i<18;i++)person(b,-12+r()*20,13.8,r()*27-13,r)
  for(let i=0;i<20;i++)person(b,-40+r()*80,.3,18+r()*6,r)
  return {group:b.finish()}
}
export function projects(scene,map,onBuild=null){
  const factories=new Map([[39,()=>sonnPlan(scene)],[37,()=>fishMarket(scene)],[36,()=>kehrwieder(scene)],[32,()=>barrier(scene)],[26,()=>seaport(scene)],[18,()=>estate(scene)],[3,()=>entry(scene)],[21,()=>fair(scene)],[2,()=>sonninhof(scene)],[7,()=>spitaler(scene)],[10,()=>environment(scene)],[17,()=>cityWest(scene)],[8,()=>kunsthalle(scene)],[9,()=>spiegel(scene)],[12,()=>wave(scene)],[16,()=>tchibo(scene)],[19,()=>strand(scene)],[27,()=>crossing(scene)],[1,()=>chicago(scene,map)],[4,()=>bridge(scene)],[5,()=>science(scene)],[6,()=>publishing(scene)],[11,()=>media(scene)],[13,()=>spiel(scene)],[14,()=>domplatz(scene)],[15,()=>cityHof(scene)],[20,()=>burchard(scene)],[22,()=>olympia(scene)],[23,()=>campus(scene)],[24,()=>viaduct(scene)],[25,()=>elbtunnel(scene)],[28,()=>garage(scene)],[29,()=>transrapid(scene)],[30,()=>stadtbahn(scene)],[31,()=>cable(scene)]])
  const built=new Map()
  function get(id){
    if(built.has(id))return built.get(id)
    const make=factories.get(id)
    if(!make)return undefined
    const model=make()
    built.set(id,model)
    onBuild?.(id,model)
    return model
  }
  return {
    get,
    ensure:get,
    peek:id=>built.get(id),
    has:id=>factories.has(id),
    loaded:()=>built.entries(),
    [Symbol.iterator]:()=>built.entries()
  }
}
