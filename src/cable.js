import * as T from 'three'
import {Kit,vec} from './geometry.js'
import {terrain} from './model.js'
import {alongCable,cableAt,cableXY,cableYaw,cableLength,heights,lane} from './cable-layout.js'
import {gondolas} from './cable-gondola.js'
import {terminal} from './cable-station.js'

const ivory=0xefece7,blue=0x596a70,concrete=0xb6b8ae
const coat=new T.MeshPhongMaterial({color:ivory,shininess:27,specular:0x899097})
function tube(parent,points,r,n=25){
  const curve=new T.CatmullRomCurve3(points.map(p=>vec(...p)))
  const mesh=new T.Mesh(new T.TubeGeometry(curve,n,r,10,false),coat)
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
}
function support(parent,index){
  const b=new Kit(parent)
  const [t,h]=heights[index]
  const [x,z]=cableXY(t)
  b.group.position.set(x,0,z)
  b.group.rotation.y=cableYaw
  const north=index===1, foot=north?10.4:15.7
  const ground=north?18.95:5
  const Y=k=>ground+k*(h-ground)
  // Four feet, a pinched waist and a flared, arched cap. The south pylon
  // is more open at its base. All crossmembers sit above or between lanes.
  const waist=north?.521:.625
  for(const s of [-1,1])for(const f of [-1,1]){
    const [a,d]=cableXY(t+f*5.9,s*foot),base=terrain(a,d)
    b.box(s*foot,base-1.42,f*5.9,5,4.52,5,concrete)
    b.box(s*foot,base+.848,f*5.9,3.54,.195,3.54,blue)
    tube(b.group,[
      [s*foot,base+.788,f*5.9],[s*foot*.655,Y(waist*.38),f*3.93],
      [s*foot*.297,Y(waist*.819),f*1.93],[s*1.386,Y(waist),f*1.524],
      [s*2.466,Y(waist+.096),f*2.075],
      [s*8.92,Y(.85),f*5.06],[s*11.83,Y(.968),f*6.66],[s*12.01,h+2.17,f*6.97]
    ],north?.747:.919)
    b.pole(s*12.015,h+2.28,f*6.95,1.79,1.14,blue)
    b.pole(s*12.015,h+2.91,f*6.95,.36,.19,0xe3724a)
  }
  for(const f of [-1,1]){
    tube(b.group,[[-12,h+2.44,f*6.96],[-8,h+4.41,f*6.96],[0,h+5.73,f*6.96],
      [8,h+4.41,f*6.96],[12,h+2.44,f*6.96]],.704,15)
    b.box(0,h+1.878,f*6.96,24.361,.788,.843,ivory)
    for(let i=-5;i<=5;i++){
      const v=i*1.96,y=5.56-v*v*.021
      b.beam([v-1.07,h+2.21,f*6.96],[v,h+y,f*6.96],.169,.169,blue,true)
      b.beam([v+1.07,h+2.21,f*6.96],[v,h+y,f*6.96],.169,.169,blue,true)
    }
  }
  for(let i=-2;i<=2;i++){
    const u=i*5.83
    b.box(u,h+2.086,0,.689,.63,14.18,ivory)
    b.box(u,h+5.69-u*u*.022,0,.334,.334,13.967,ivory)
  }
  for(const sign of [-1,1]){
    const u=sign*lane
    for(let i=-13;i<13;i++){
      const y=cableAt(t+i)+.714,Y=cableAt(t+i+1)+.714
      b.beam([u,y,i],[u,Y,i+1],2.152,.336,blue)
      for(const side of [-1,1])b.beam([u+.952*side,y+.226,i],[u+.952*side,Y+.226,i+1],.091,.139,ivory)
    }
    for(const f of [-1,1]){
      const y=cableAt(t+f*6.96)+.786
      b.box(u,(h+1.75+y)*.5,f*6.96,1.01,h+1.75-y,.63,ivory)
    }
  }
  b.finish()
}

function ropes(b){
  // Two track ropes and the moving haul rope for each direction. Sample
  // densely over the saddles so a car stays in contact with all three.
  const samples=[]
  for(let m=0;m<cableLength;){
    samples.push(m)
    const close=heights.some(([v])=>Math.abs(v-m)<34)
    m+=close?.675:6.25
  }
  samples.push(cableLength)
  for(const side of [-1,1])for(const dx of [-.607,0,.607]){
    let a=alongCable(0,side*lane+dx)
    const dy=dx?0:-.13
    a[1]+=dy
    for(let i=1;i<samples.length;i++){
      const next=alongCable(samples[i],side*lane+dx)
      next[1]+=dy
      b.beam(a,next,dx?.083:.064,dx?.083:.064,0x26373e)
      a=next
    }
  }
}

export function cable(scene){
  const b=new Kit(scene)
  support(b.group,1)
  support(b.group,2)
  terminal(b.group,true)
  terminal(b.group,false)
  ropes(b)
  const tick=gondolas(b.group)
  tick(0)
  return {group:b.finish(),tick}
}
