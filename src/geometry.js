import * as T from 'three'
import {brickSurface,panes} from './facade-surfaces.js'

export const vec = (x,y,z) => new T.Vector3(x,y,z)
export function random(seed=45) {
  return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296
}
const boxGeometry=new T.BoxGeometry()
const roundGeometry=new T.CylinderGeometry(.5,.5,1,10)
const ballGeometry=new T.IcosahedronGeometry(.5,1)
const crownGeometry=new T.IcosahedronGeometry(.5,0)
const plain=new T.MeshLambertMaterial()
const coated=new T.MeshPhongMaterial({shininess:54,specular:0x9aa8ad})
const railGlass=new T.MeshPhongMaterial({transparent:true,opacity:.32,depthWrite:false,shininess:50,specular:0xffffff})
const joint=new T.Object3D()
const up=vec(0,1,0)
// Batch by surface finish, so a thousand mullions cost one draw call.
export class Kit {
  constructor(parent) {
    this.group=new T.Group()
    parent.add(this.group)
    this.batches=new Map()
  }
  add(geo,mat,p,size,color,q) {
    const key=geo.uuid+mat.uuid
    if(!this.batches.has(key)) this.batches.set(key,{geo,mat,list:[]})
    joint.position.fromArray(p)
    joint.scale.fromArray(size)
    if(q?.isQuaternion) joint.quaternion.copy(q)
    else joint.rotation.set(...(q||[0,0,0]),'YXZ')
    joint.updateMatrix()
    this.batches.get(key).list.push([joint.matrix.clone(),new T.Color(color)])
  }
  box(x,y,z,w,h,d,c,rot,finish='matte') {
    this.add(boxGeometry,finish==='glass'?coated:finish==='rail'?railGlass:finish==='brick'?brickSurface:finish==='pane'?panes:plain,[x,y,z],[w,h,d],c,rot)
  }
  pole(x,y,z,w,h,c){this.add(roundGeometry,plain,[x,y,z],[w,h,w],c)}
  ball(x,y,z,w,h,d,c,low=false) {
    this.add(low?crownGeometry:ballGeometry,plain,[x,y,z],[w,h,d],c,[.13,x*.71,.26])
  }
  beam(a,b,w,d,color,cylinder=false) {
    const start=vec(...a), end=vec(...b)
    const dir=end.clone().sub(start)
    const center=start.lerp(end,.5)
    this.add(cylinder?roundGeometry:boxGeometry,plain,center.toArray(),[w,dir.length(),d],color,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  }
  finish(shadow=true) {
    for(const {geo,mat,list} of this.batches.values()) {
      const mesh=new T.InstancedMesh(geo,mat,list.length)
      list.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
      mesh.castShadow=shadow && !mat.transparent
      mesh.receiveShadow=shadow
      this.group.add(mesh)
    }
    this.batches.clear()
    return this.group
  }
}


const leafyPlane=new T.PlaneGeometry()
let leafMaterial
// Overlapping leafy sprays keep the silhouette porous at eye level.
function foliageMaterial(){
  if(leafMaterial)return leafMaterial
  const cv=document.createElement('canvas')
  cv.width=cv.height=384
  const ctx=cv.getContext('2d'),rng=random(2191)
  for(let k=0;k<110;k++){
    const a=rng()*Math.PI*2,l=Math.sqrt(rng())*146
    const x=192+Math.sin(a)*l,y=192+Math.cos(a)*l
    const shade=115+(340-y)*.31+rng()*28
    for(let i=0;i<62;i++){
      const a2=rng()*Math.PI*2,d=Math.sqrt(rng())*39
      const u=x+Math.sin(a2)*d,v=y+Math.cos(a2)*d
      const value=shade+rng()*55-22
      ctx.fillStyle=`rgb(${value},${value},${value*.89})`
      ctx.beginPath();ctx.ellipse(u,v,2+rng()*4,5+rng()*7,a2,0,Math.PI*2);ctx.fill()
    }
  }
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace
  leafMaterial=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.39,alphaToCoverage:true})
  leafMaterial.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      normal=normalize(normal*.36+mat3(viewMatrix)*vec3(.0,.85,.0));
    `)
  }
  return leafMaterial
}
export function spray(b,x,y,z,w,h,color,angle,tilt){
  b.add(leafyPlane,foliageMaterial(),[x,y,z],[w,h,1],color,[tilt,angle,0])
}
export function tree(kit,x,y,z,h,r,detail=true){
  const base=new T.Color().setHSL(.19+r()*.086,.28+r()*.29,.295+r()*.14)
  const w=h*(.47+r()*.27)
  if(!detail) {
    kit.box(x,y+h*.235,z,.21,h*.47,.21,0x64513c)
    for(let j=0;j<3;j++)spray(kit,x,y+h*.66,z,w,h*.76,base,x+j*Math.PI/3,j===2?-.83:.16)
    return
  }
  kit.pole(x,y+h*.29,z,h*.033,h*.58,0x675344)
  for(let j=0;j<13;j++){
    const a=j*2.39
    const reach=1-.048*j
    const px=x+Math.sin(a)*w*.32*reach,pz=z+Math.cos(a)*w*.32*reach
    const cy=y+h*(.57+j*.024+r()*.08)
    const elbow=[x+(px-x)*.47,y+h*(.405+j*.021),z+(pz-z)*.47]
    kit.beam([x,y+h*(.29+j*.019),z],elbow,h*.016,h*.016,0x574833)
    kit.beam(elbow,[px,cy,pz],.061,.061,0x584732)
    const shade=base.clone().multiplyScalar(.73+r()*.45+j*.036)
    for(let k=0;k<4;k++){
      const az=a+k*2.37
      const radius=w*(.12+r()*.11)
      const u=px+Math.sin(az)*radius,v=pz+Math.cos(az)*radius
      const Y=cy+(r()-.47)*h*.19
      kit.beam([px,cy,v*.12+pz*.88],[u,Y,v],.025,.025,0x56493a)
      spray(kit,u,Y,v,w*(.43+r()*.3),h*(.23+r()*.16),shade,az,.97*(r()-.5))
      spray(kit,u,Y,v,w*.51,w*.44,shade,az+1.22,-.92)
    }
  }
}

const limb=new T.CylinderGeometry(.41,.5,1,7)
const torso=new T.LatheGeometry([[.001,-.5],[.43,-.5],[.42,-.22],[.5,.23],[.48,.37],[.23,.5],[.001,.5]].map(([x,y])=>new T.Vector2(x,y)),10)
export function person(b,x,y,z,r,scale=1) {
  const h=(1.61+r()*.25)*scale, angle=(r()>.5?0:Math.PI)+(r()-.5)*.8
  const top=[0xb45034,0xe3ddd2,0xcead70,0x365364,0x717560,0x283745,0xd9c7b9,0x596068,0x6e4538][Math.floor(r()*9)]
  const skin=[0xb98362,0xedc4a0,0x83573c][Math.floor(r()*3)]
  const pants=[0x21384b,0x323336,0x6f6556,0x44484c][Math.floor(r()*4)]
  const hair=[0x382a23,0x543a2a,0x986845,0x271e16][Math.floor(r()*4)]
  const step=(.04+r()*.12)*(r()>.5?-1:1)
  function point(u,v,w){return vec(x+h*(u*Math.cos(angle)+w*Math.sin(angle)),y+v*h,z+h*(w*Math.cos(angle)-u*Math.sin(angle)))}
  function tube(a,c,w,col){
    const d=c.clone().sub(a)
    b.add(limb,plain,a.lerp(c,.5).toArray(),[w*h,d.length()+.032,w*h],col,new T.Quaternion().setFromUnitVectors(up,d.normalize()))
  }
  function body(geometry,u,v,w,width,height,depth,color){
    b.add(geometry,plain,point(u,v,w).toArray(),[width*h,height*h,depth*h],color,[0,angle,0])
  }
  body(ballGeometry,0,.926,.006,.104,.144,.123,skin)
  body(ballGeometry,0,.957,-.007,.115,.1,.132,hair)
  body(ballGeometry,0,.92,-.034,.112,.104,.084,hair)
  body(roundGeometry,0,.857,0,.068,.07,.07,skin)
  body(torso,0,.668,0,.218,.374,.152,top)
  body(ballGeometry,0,.491,0,.20,.108,.142,pants)
  for(const s of [-1,1]){
    const f=s*step
    tube(point(s*.052,.475,0),point(s*.057,.263,.035+f*.48),.092,pants)
    tube(point(s*.057,.267,.035+f*.48),point(s*.063,.044,f),.068,pants)
    body(ballGeometry,s*.063,.026,f+.024,.073,.054,.151,0x332a28)
    tube(point(s*.1,.79,0),point(s*.133,.635,-.024-f*.41),.074,top)
    tube(point(s*.133,.635,-.024-f*.41),point(s*.14,.51,.025-f*.9),.056,top)
    body(ballGeometry,s*.14,.48,.026-f*.9,.05,.083,.05,skin)
  }
  if(r()<.26)body(ballGeometry,0,.687,-.088,.18,.224,.114,0x514639)
}
