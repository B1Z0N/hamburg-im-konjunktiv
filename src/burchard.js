import * as T from 'three'
import {Kit,person,random,tree} from './geometry.js'
import {terrain} from './model.js'
import {pave} from './materials.js'
const centre=[-623,-1805],angle=.069
const point=(u,v)=>[centre[0]+u*Math.cos(angle)+v*Math.sin(angle),centre[1]-u*Math.sin(angle)+v*Math.cos(angle)]
const base=(u,v)=>terrain(...point(u,v))+.157
function granite(parent,u,v,width,depth,offset=0){
  const mesh=pave(parent,u,0,v,width,depth)
  const geo=new T.PlaneGeometry(width,depth,Math.ceil(width*.38),Math.ceil(depth*.38)).rotateX(-Math.PI/2)
  const {uv,position:p}=geo.attributes
  for(let i=0;i<p.count;i++){
    const x=u+p.getX(i),z=v+p.getZ(i)
    p.setY(i,base(x,z)+offset)
    uv.setXY(i,x/3.5,z/3.5)
  }
  geo.computeVertexNormals()
  mesh.geometry.dispose();mesh.geometry=geo
  if(offset>0){
    mesh.material=mesh.material.clone()
    mesh.material.color.setHex(0xc3bfb9)
  }
}

function seat(b,u,v,a){
  const y=base(u,v)
  for(const s of [-1,1])b.box(u+Math.cos(a)*1.23*s,y+.23,v-Math.sin(a)*1.23*s,.18,.46,.74,0x405457,[0,a,0])
  for(let i=-3;i<=3;i++){
    const x=u+Math.sin(a)*i*.108,z=v+Math.cos(a)*i*.108
    b.box(x,y+.49,z,3.54,.12,.099,0x9d6943,[0,a,0])
  }
}
function terrace(b,u,v,r){
  const y=base(u,v)
  b.pole(u,y+1.51,v,.074,2.95,0x6a6560)
  for(let j=0;j<7;j++)b.box(u,y+2.6+.076*j,v,3.45-j*.49,.101,3.45-j*.49,0xe6c6a9)
  b.pole(u,y+.44,v,.16,.88,0x485153)
  b.pole(u,y+.88,v,1.42,.09,0xbcb4a2)
  for(const side of [-1,1]){
    b.box(u+side,y+.43,v,.54,.11,.58,0x85573c)
    b.box(u+side*1.21,y+.66,v,.09,.63,.58,0x976f48)
    b.box(u+side,y+.21,v,.36,.42,.41,0x465059)
  }
  if(r()<.6)person(b,u+1,y,v+1,r)
}
export function burchard(scene){
  const b=new Kit(scene),r=random(2021)
  b.group.position.set(centre[0],0,centre[1]);b.group.rotation.y=angle
  granite(b.group,0,-1,50,82)
  for(const s of [-1,1])granite(b.group,s*16,-2,2.8,79,.02)
  for(const [x,z,radius,h] of [
    [-16,-28,5,12],[-8,-24,3.1,8],[-3,-31,3.2,9],[6,-29,3.2,10],[14,-28,5.1,14],
    [-14,-18,3.4,8],[4,-23,3.2,9],[-14,29,5.5,13],[15,28,5.3,12]
  ]){
    const y=base(x,z)
    b.pole(x,y-.15,z,radius*2,.68,0x9a8f78)
    tree(b,x,y+.06,z,h,r)
    for(let i=-2;i<=2;i++){
      const a=i*.59+(z<0?0:Math.PI),u=x+(radius+.28)*Math.sin(a),v=z+(radius+.28)*Math.cos(a)
      if(i%2===0&&radius>4)seat(b,u,v,a)
    }
  }
  // The curved southern bench and central opening follow Vogt's 2021 site plan.
  for(let j=-6;j<=6;j++){
    const a=j*.185
    seat(b,14.4*Math.sin(a),12+14.4*Math.cos(a),a)
  }
  for(const s of [-1,1])for(let i=-2;i<=2;i++)terrace(b,s*21.5,4.23*i-2,r)
  for(let j=0;j<42;j++){
    const x=r()*29-14.5,z=r()*30-14
    if(Math.abs(x)<2 || (Math.abs(x+5)<1.9&&z>7))continue
    person(b,x,base(x,z),z,r)
  }
  return {group:b.finish()}
}
