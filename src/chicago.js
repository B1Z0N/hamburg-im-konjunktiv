import * as T from 'three'
import {Kit,person,random,tree,vec} from './geometry.js'
import {pave} from './materials.js'
const silver=0xdde2e2,pale=0xe8ebe9,metal=0xa7bdc8

// The central tower. Its lower mass, the slit above it and the steel ridges
// are inferred from the photographed competition model (Chicago Architect, 2009).
function pyramid(group){
  const b=new Kit(group),r=random(206)
  b.group.position.set(705,5,-444)
  b.group.rotation.y=-.365
  const skin=[],dark=[]
  const edges=[[-62,-62],[62,-62],[62,62],[-62,62]]
  const normal=(a,b)=>vec((a[0]+b[0])/124,0,(a[1]+b[1])/124)
  for(const [i,p] of edges.entries()){
    const q=edges[(i+1)%4],n=normal(p,q)
    const point=(k,m,inset=0)=>vec((p[0]+(q[0]-p[0])*k)*(1-m),350*m,(p[1]+(q[1]-p[1])*k)*(1-m)).addScaledVector(n,-inset*(1-m)).toArray()
    const quad=(dest,lo,hi,l,h,inset=0)=>dest.push(...point(lo,l,inset),...point(hi,l,inset),...point(lo,h,inset),...point(hi,h,inset),...point(lo,h,inset),...point(hi,l,inset))
    quad(skin,0,1,0,.37)
    quad(skin,0,.24,.37,1)
    quad(skin,.76,1,.37,1)
    quad(dark,.23,.77,.37,1,10)
    quad(skin,0,1,.964,1)
    for(const k of [.24,.76]){
      const a=point(k,.37),c=point(k,.37,10),t=point(.5,1)
      skin.push(...a,...c,...t)
      b.beam(a,t,.84,.83,silver)
    }
    for(let k=0;k<36;k++){
      const end=(k<9||k>27)?1:.37
      b.beam(point(k/36,0),point(k/36,end),k%9?.12:.35,.16,pale)
    }
    for(let j=0;j<90;j++){
      const a=j/90
      if(a<=.37)b.beam(point(0,a),point(1,a),.23,.27,silver)
      else{
        b.beam(point(0,a),point(.24,a),.21,.25,silver)
        b.beam(point(.76,a),point(1,a),.21,.25,silver)
        b.beam(point(.24,a,10),point(.76,a,10),.28,.27,metal)
      }
    }
    b.beam(point(0,0),point(0,1),1.21,1.22,pale)
    const ledge=[point(.24,.37),point(.76,.37),point(.24,.37,10),point(.76,.37,10)]
    skin.push(...ledge[0],...ledge[1],...ledge[2],...ledge[1],...ledge[3],...ledge[2])
    for(let m=0;m<13;m++){
      const a=point((m+1)/14,0,-13)
      person(b,a[0],.035,a[2],r)
      if(m%2===0)tree(b,a[0]*1.03,0,a[2]*1.03,7,r,false)
    }
  }
  for(const [surface,col] of [[skin,0xaec3cd],[dark,0x365466]]){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(surface,3))
    geometry.computeVertexNormals()
    const mesh=new T.Mesh(geometry,new T.MeshPhongMaterial({color:col,side:T.DoubleSide,specular:0x9ca5ae,shininess:27}))
    mesh.castShadow=mesh.receiveShadow=true
    b.group.add(mesh)
  }
  pave(b.group,0,.017,0,158,158)
  b.finish()
}

function screens(b,shore){
  // An original illustration for the proposed media front, using the local land mask.
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=1536
  const ctx=canvas.getContext('2d')
  const grad=ctx.createLinearGradient(0,0,512,1536)
  grad.addColorStop(0,'#556c95');grad.addColorStop(.28,'#6392aa')
  grad.addColorStop(.73,'#193550');grad.addColorStop(1,'#614f60')
  ctx.fillStyle=grad;ctx.fillRect(0,0,512,1536)
  ctx.save()
  ctx.translate(333,700);ctx.rotate(-1.15);ctx.scale(.58,.58)
  const land=new Path2D(shore)
  ctx.fillStyle='#bddee44f';ctx.fill(land,'evenodd')
  ctx.strokeStyle='#eee6c582';ctx.lineWidth=2;ctx.stroke(land)
  ctx.restore()
  ctx.fillStyle='#0a203c6e'
  for(let y=0;y<1536;y+=6)ctx.fillRect(0,y,512,1)
  for(let x=0;x<512;x+=8)ctx.fillRect(x,0,1,1536)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshPhongMaterial({map,emissiveMap:map,emissive:0x6a808d,side:T.DoubleSide})
  for(const [x,z] of [[1004,-293],[957,-171]]){
    const local=new Kit(b.group)
    local.group.position.set(x,5,z);local.group.rotation.y=-.39
    local.box(0,111,0,76,222,31,0x65819a,null,'glass')
    for(let j=0;j<=56;j++)local.box(0,j*3.96,0,76.26,.23,31.42,metal)
    for(const s of [-1,1]){
      const mesh=new T.Mesh(new T.PlaneGeometry(74,204),mat)
      mesh.position.set(0,112,15.92*s);mesh.rotation.y=s<0?Math.PI:0
      mesh.receiveShadow=true;local.group.add(mesh)
      for(const q of [-1,1])local.box(37.8*s,111,15.56*q,1.25,223,1.52,silver)
      for(let j=-15;j<=15;j+=3)local.box(s*38,111,j,.88,222,.41,silver)
    }
    local.box(0,221,0,77,3.54,32,pale)
    local.box(0,9,0,78,1.39,34,metal)
    local.finish()
  }
  return index=>mat.emissive.setHex([0x6a808d,0x93aebc,0xe6fdff][index])
}
function sail(b){
  const shape=[
    [.2,0],[14,0],[19,4],[22,21],[25,88],[25,166],[23,196],
    [19,231],[13,255],[6,274],[.1,284]
  ].map(p=>new T.Vector2(...p))
  const points=new T.SplineCurve(shape).getPoints(96)
  const mesh=new T.Mesh(new T.LatheGeometry(points,48),new T.MeshPhongMaterial({color:0xb6ccd6,shininess:43,specular:0xffffff}))
  mesh.scale.z=.59;mesh.rotation.y=-.56;mesh.position.set(1149,5,-41)
  mesh.castShadow=mesh.receiveShadow=true;b.group.add(mesh)
  const ribs=new Kit(b.group)
  ribs.group.position.copy(mesh.position);ribs.group.rotation.y=mesh.rotation.y
  for(let j=0;j<28;j++){
    const a=2*Math.PI*j/28
    const map=p=>[Math.cos(a)*p.x,p.y,Math.sin(a)*p.x*.59]
    for(let i=0;i<96;i+=3)ribs.beam(map(points[i]),map(points[i+3]),.42,.42,silver)
  }
  for(let i=4;i<90;i+=2){
    const p=points[i]
    const ring=new T.TorusGeometry(p.x+.04,.14,4,36)
    ring.rotateX(Math.PI/2)
    const item=new T.Mesh(ring,new T.MeshLambertMaterial({color:metal}))
    item.position.y=p.y;item.scale.z=.59;ribs.group.add(item)
  }
  ribs.finish()
  b.pole(1149,4,-41,45,5,silver)
}
export function chicago(scene,map){
  const b=new Kit(scene)
  pyramid(b.group)
  sail(b)
  const day=screens(b,map.shore)
  return {group:b.finish(),day}
}
