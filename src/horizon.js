import * as T from 'three'
import {Kit} from './geometry.js'

// Four kilometres of context outside the walkable bounds. Keep each strip
// in a separate frustum-cullable mesh. Never use these envelopes for walking.
export function addHorizon(scene,info,{binary,geometry,texture},lean){
  const tasks=info.strips.map(([left,top,right,bottom],index)=>async()=>{
    const [data,t]=await Promise.all([binary('horizon-'+index,Int16Array),texture('horizon-'+index+'.webp')])
    const pos=new Float32Array(data.length),uv=new Float32Array(data.length/3*2)
    for(let i=0,v=0;i<pos.length;i+=3,v+=2){
      const x=pos[i]=data[i]*.5,z=pos[i+2]=data[i+2]*.5
      pos[i+1]=data[i+1]*.1
      uv[v]=(x-left)/(right-left);uv[v+1]=(bottom-z)/(bottom-top)
    }
    const mesh=geometry(pos)
    mesh.setAttribute('uv',new T.BufferAttribute(uv,2))
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=lean?1:4
    const cap=new T.MeshLambertMaterial({map:t,side:T.DoubleSide,color:0xfff8ea})
    const bank=new T.MeshLambertMaterial({side:T.DoubleSide,color:0x736859})
    const n=info.ground[index]
    mesh.addGroup(0,n,0)
    mesh.addGroup(n,pos.length/3-n,1)
    scene.add(new T.Mesh(mesh,[cap,bank]))
  })
  tasks.push(async()=>{
    const boxes=await binary('horizon-city',Int16Array)
    const blocks=new Map()
    const colors=[0xa27b63,0xb7af9c,0x948881,0xbba590,0xc0ad9d,0x959da1,0x867776]
    for(let i=0;i<boxes.length;i+=7){
      const x=boxes[i]*.5,z=boxes[i+1]*.5,w=boxes[i+2]*.1,d=boxes[i+3]*.1
      const h=boxes[i+4]*.1,yaw=boxes[i+5]*.001,base=boxes[i+6]*.1
      if(lean&&h<15&&w*d<560)continue
      const key=Math.floor(x/2000)+','+Math.floor(z/2000)
      if(!blocks.has(key))blocks.set(key,new Kit(scene))
      const color=colors[Math.abs(boxes[i]+boxes[i+2])%colors.length]
      blocks.get(key).box(x,base+h*.475-1,z,w,.95*h+2,d,color,[0,yaw,0])
    }
    for(const block of blocks.values())block.finish(false)
  })
  return tasks
}
