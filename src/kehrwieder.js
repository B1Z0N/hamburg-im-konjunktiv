import * as T from 'three'
import {Kit,person,random} from './geometry.js'
import {prism} from './oldtown.js'

const bronze=0x9a8b68,frame=0x46525b,pale=0xe5dfcf
const faces=40,storeys=54
// The photograph in DAB shows a straight mast to the left of the sail
// and a curved, luminous perimeter. Only the overall height is documented.
function outline(i,j,extra=0){
  const u=i/storeys,h=u*234
  const phi=j/faces*Math.PI*2
  const radius=6.9*(1-u)+14.4*Math.sin(u*Math.PI)**.83+1.6
  const shift=radius-8.5
  return [shift+(radius+extra)*Math.cos(phi),h,(radius*.75+extra)*Math.sin(phi)]
}

export function kehrwieder(scene){
  const b=new Kit(scene),rng=random(1998)
  b.group.position.set(-1863,5,-1137)
  b.group.rotation.y=1.38
  const points=[],color=[],rim=[]
  function triangle(a,d,e,c){
    points.push(...a,...d,...e)
    color.push(...c,...c,...c)
  }
  for(let i=0;i<storeys;i++){
    for(let j=0;j<faces;j++){
      const a=outline(i,j),c=outline(i,j+1),d=outline(i+1,j),e=outline(i+1,j+1)
      const blue=new T.Color([0x3e6474,0x597781,0x3f6576,0x57727d,0x799498,0x81979c][Math.floor(rng()*6)]).toArray()
      triangle(a,c,d,blue);triangle(c,e,d,blue)
      b.beam(a,d,j%5===0?.34:.105,j%5===0?.34:.11,j%5===0?bronze:frame)
      b.beam(outline(i,j,.22),outline(i,j+1,.22),.51,.35,pale)
      rim.push(...outline(i+.065,j,.51),...outline(i+.065,j+1,.51))
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.computeVertexNormals()
  const glass=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:67,specular:0x9daced})
  const shell=new T.Mesh(geo,glass)
  shell.castShadow=shell.receiveShadow=true
  b.group.add(shell)
  for(const s of [-1,1]){
    b.pole(-8.27,123.5,s*1.04,.98,247,bronze)
    b.beam([-8.27,247,s*1.04],[-6.4,250,0],.44,.44,pale)
    rim.push(-8.3,1,s*1.67,-8.3,247,s*1.67)
    for(let i=0;i<storeys;i++){
      const a=outline(i,0,.7),c=outline(i+1,0,.7)
      b.beam(a,c,.73,.75,bronze)
      rim.push(a[0]+.37,a[1],s*.34,c[0]+.37,c[1],s*.34)
    }
  }
  const light=new T.LineBasicMaterial({color:0xffe28d})
  const edges=new T.BufferGeometry()
  edges.setAttribute('position',new T.Float32BufferAttribute(rim,3))
  const bands=new T.LineSegments(edges,light)
  b.group.add(bands)
  b.pole(-6.9,233.5,0,3.8,1.3,bronze)
  b.pole(-6.41,241,0,.47,17.92,frame)
  prism(b.group,[[-8.23,-4],[-3.2,-7.41],[6.68,-7.41],[9.1,0],[6.68,7.41],[-3.2,7.41],[-8.23,4]],-.85,1.04,0xcac1ab)
  for(const h of [3.8,4.2,8.2])b.pole(0,h,0,16.9+h*.38,.41,pale)
  for(let i=0;i<15;i++){
    const a=2*Math.PI*i/15
    b.pole(8.43*Math.cos(a),2.1,8.43*Math.sin(a),.2,4.3,bronze)
  }
  for(let i=0;i<12;i++){
    const x=10+rng()*10,z=rng()*4-2
    person(b,x,0,z,rng)
  }
  return {group:b.finish(),day(index){
    bands.visible=index>0
    glass.emissive.setHex([0x000000,0x4e3016,0x8e6022][index])
    light.color.setHex(index===2?0xffea8c:0xedc178)
  }}
}
