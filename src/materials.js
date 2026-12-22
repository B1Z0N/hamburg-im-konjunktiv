import * as T from 'three'
import {Kit,person,random} from './geometry.js'

let pavingMaterial
export const pavingTexture={value:null}
export async function materials(){
  const loader=new T.TextureLoader()
  const [stone,normals]=await Promise.all(['paving.webp','paving-normal.webp'].map(file=>
    loader.loadAsync(window.localData?.[file] || import.meta.env.BASE_URL+'data/'+file)))
  for(const t of [stone,normals]){
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.anisotropy=8
  }
  stone.colorSpace=T.SRGBColorSpace
  pavingTexture.value=stone
  pavingMaterial=new T.MeshPhongMaterial({map:stone,normalMap:normals,normalScale:new T.Vector2(.3,.3),shininess:12,specular:0x151515})
  pavingMaterial.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 neutral = vec3(dot(diffuseColor.rgb,vec3(.30,.58,.12)));
      diffuseColor.rgb = mix(diffuseColor.rgb,neutral,.76)*vec3(3.21,3.05,2.77);
    `)
  }
}
export function pave(parent,x,y,z,width,length,yaw=0) {
  const geo=new T.PlaneGeometry(width,length).rotateX(-Math.PI/2)
  const uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width/4,uv.getY(i)*length/4)
  const obj=new T.Mesh(geo,pavingMaterial)
  obj.position.set(x,y,z);obj.rotation.y=yaw;obj.receiveShadow=true
  parent.add(obj)
  return obj
}

export function pier(scene) {
  const b=new Kit(scene), r=random(724)
  b.group.position.set(-290,0,-542.5);b.group.rotation.y=-.164
  pave(b.group,0,5.04,-6.45,158,12)
  b.box(0,5.04,-.76,160,.24,.68,0xb7b0a5)
  b.box(0,5.16,-.49,160,.075,.16,0x6a665e)
  for(const y of [5.4,5.69,5.96,6.21]){
    b.box(0,y,-.825,160,y===6.21?.085:.03,y===6.21?.122:.03,0x47535b)
  }
  for(let i=-40;i<=40;i++)b.box(i*2,5.69,-.82,.076,1.08,.11,0x3d4748)
  for(let i=-7;i<=7;i++){
    const x=i*10+4
    b.pole(x,5.37,-1.47,.38,.54,0x353c3e)
    b.pole(x,5.69,-1.47,.51,.13,0x32383b)
    if(i===0)continue
    for(const k of [-1,1]) b.box(x+k*1.1,5.24,-5.7,.12,.49,.59,0x4e5053)
    for(let n=0;n<6;n++)b.box(x,5.5,-5.96+n*.104,3.2,.09,.092,0x956346)
    if(i%2===0)person(b,x+1.5,5.04,-3.16,r)
    if(i%3===0){
      b.pole(x-2,7.53,-6.47,.115,5,0x485153)
      b.box(x-2,10,-6.1,.3,.19,1,0x354548)
      b.box(x-2,9.91,-5.94,.26,.05,.54,0xeee7d6)
    }
  }
  return b.finish()
}

function glazingTexture(){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=256
  const g=canvas.getContext('2d')
  const grad=g.createLinearGradient(0,0,0,256)
  grad.addColorStop(0,'#2f424b');grad.addColorStop(.37,'#68838b');grad.addColorStop(.7,'#3a525b');grad.addColorStop(1,'#2c3d42')
  g.fillStyle=grad;g.fillRect(0,0,1024,256)
  const r=random(131)
  for(let j=0;j<20;j++){
    const x=r()*1000
    g.fillStyle='rgba(16,25,24,.21)';g.fillRect(x,88,17+r()*56,152)
    g.fillStyle='rgba(211,194,163,.45)';g.fillRect(x,151,35+r()*78,4)
    for(let k=0;k<6;k++){
      g.fillStyle=`rgba(${Math.floor(90+120*r())},149,116,.42)`
      g.fillRect(x+k*7,134+r()*5,4+r()*2,14)
    }
    g.fillStyle='rgba(255,230,177,.79)';g.fillRect(x,42+r()*36,10+r()*26,3)
  }
  for(let j=0;j<=8;j++){
    g.fillStyle='#192e34';g.fillRect(j*128-3,0,6,256)
    g.fillStyle='#9fb0b4';g.fillRect(j*128+3,0,1.5,256)
    g.fillStyle='rgba(230,235,237,.18)';g.fillRect(j*128+7,0,4+r()*9,256)
  }
  g.fillStyle='#313637';g.fillRect(0,247,1024,9)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
export function shops(parent,centers,y){
  const kit=new Kit(parent)
  const glass=new T.MeshPhongMaterial({map:glazingTexture(),specular:0x758993,shininess:33,side:T.DoubleSide})
  const wall=new T.PlaneGeometry(15,3.65)
  for(const s of [-1,1])for(const [i,v] of centers.entries()){
    for(const d of [-1,1])kit.add(wall,glass,[s*12.01,y+1.86,v+d*7.52],[1,1,1],0xffffff,[0,-s*Math.PI*.5,0])
    for(const d of [-1,1]){
      const z=v+d*8
      kit.box(s*11.59,y+3.32,z,1.72,.13,6.5,(i%3===0)?0xaa5134:0xd9cdb6, [0,0,s*.14])
      kit.box(s*10.77,y+3.07,z,.087,.28,6.5,(i%3===0)?0xa54931:0xd4c4a3)
    }
    for(const k of [-1,1]){
      kit.box(s*11.88,y+1.37,v+k*1.1,.13,2.72,.076,0xb5bab6)
      kit.box(s*11.78,y+1.17,v+k*.16,.07,.87,.062,0xaab5b6)
    }
    kit.box(s*11.86,y+2.74,v,.22,.11,2.27,0xd3dad6)
  }
  return kit.finish()
}
