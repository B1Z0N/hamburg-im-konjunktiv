import * as T from 'three'
import {Kit,person,random,tree} from './geometry.js'
import {pauliAngle,slabs,westEnd,eastEnd,coast,breadth,sand,piers,jetty,beacons} from './coast-layout.js'
import {board} from './vehicles.js'

const tan=0xcfba97,trim=0x9b896f,pane=0x3a504f,concrete=0xbcb8af
const sides=[-1,1]
export function tchibo(scene){
  const b=new Kit(scene),rng=random(1976)
  b.group.position.set(-3600,0,-1463)
  b.group.rotation.y=pauliAngle
  // The continuous pedestrian slab projects out over the glass shopfronts.
  b.box(-9.5,15.72,-5.5,317,1.06,61,0xd7d1c3)
  b.box(-9.5,8.48,-9.6,311,13.1,50.4,pane,null,'glass')
  b.box(-9.5,11.44,-9.6,311.52,.83,51,trim)
  for(let i=0;i<78;i++){
    const u=-163+i*4
    b.box(u,10.36,15.8,.29,10.02,.37,trim)
    b.box(u,16.79,24.88,.085,1.07,.08,pane)
    if(i%2===0)b.box(u,9.12,21,.89,12.14,.91,concrete)
    if(i%3===0)person(b,u,16.25,22.94-rng()*3,rng)
    if(i%5===1){
      b.box(u,16.53,18.3,4,.56,2,trim)
      tree(b,u,16.78,18.3,5+rng()*1.7,rng,false)
    }
  }
  for(const h of [16.68,16.97,17.33])b.box(-9.5,h,24.88,317,.068,.08,pane)
  for(const [x,z,w,d,h] of slabs){
    const t=h-16.25
    const floors=Math.round(t/3.67)
    b.box(x,16.25+t/2,z,w,t,d,tan)
    b.box(x,h+.22,z,w+.14,.45,d+.14,trim)
    b.box(x,h+1.25,z,w*.54,2.14,d*.41,concrete)
    for(const s of sides){
      for(let j=0;j<floors;j++){
        const y=16.25+t*(j+.53)/floors
        b.box(x,y,z+s*d/2,w-.91,2.16,.22,pane,null,'glass')
        b.box(x,y-1.11,z+s*d/2,w,.15,.43,trim)
        for(const k of [-.34,.34]){
          b.box(x+s*w/2,y,z+k*d,.17,2.12,d*.19,pane,null,'glass')
        }
      }
      for(let u=.47;u<w;u+=1.96){
        b.box(x-w/2+u,16.25+t*.5,z+s*(d/2+.24),.146,t,.54,concrete)
      }
    }
  }
  return {group:b.finish()}
}

const white=0xfff6df,steel=0x596366,red=0xc23c24
function beach(b){
  const positions=[],colors=[],faces=[]
  for(let i=0;i<=335;i++){
    const x=westEnd+2*i
    for(let j=0;j<=32;j++){
      const f=j/32,z=coast(x)+breadth(x)*f
      const y=sand(x,z),i0=positions.length/3
      positions.push(x,y,z)
      const c=new T.Color(0xe3c28b).multiplyScalar((f>.86?1-(f-.86)*2.21:1)*(.99+.03*Math.sin(x*17.84+j*.87)))
      colors.push(c.r,c.g,c.b)
      if(i&&j)faces.push(i0-34,i0-33,i0,i0-34,i0,i0-1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(faces);geo.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 beachPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbeachPos=position;')
    shader.fragmentShader='varying vec3 beachPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float grain=fract(sin(dot(floor(beachPos.xz*26.),vec2(12.99,76.32)))*29785.);
      float ripple=cos(17.*beachPos.z-3.1*beachPos.x+sin(7.*beachPos.x));
      diffuseColor.rgb*=1.+(.16*(grain-.5)+.043*ripple)*(1.-smoothstep(.007,.15,length(fwidth(beachPos.xz))));
      diffuseColor.rgb*=mix(.54,1.,smoothstep(.05,.46,beachPos.y));
    `)
  }
  const mesh=new T.Mesh(geo,mat)
  mesh.receiveShadow=true
  b.group.add(mesh)
}
function light(b,x){
  b.pole(x,2.64,jetty,11,6.04,steel)
  for(let i=0;i<6;i++)b.pole(x,7.5+i*3.93,jetty,6.7-i*.47,3.98,i%2?white:red)
  b.pole(x,29.4,jetty,6,.86,steel)
  b.pole(x,31.32,jetty,3.85,3.36,0xc3e6ee)
  for(let k=0;k<14;k++){
    const a=2*Math.PI*k/14
    b.pole(x+Math.cos(a)*1.95,31.26,jetty+Math.sin(a)*1.95,.148,3.48,steel)
  }
  b.pole(x,33.27,jetty,4.87,.71,red)
  b.pole(x,34.06,jetty,3.38,.92,red)
  b.pole(x,36.7,jetty,.158,5.63,steel)
  b.ball(x,39.58,jetty,.62,.62,.62,red)
}
const beachColors=[0xcf452f,0x2d7795,0xf0ac24,0x52a984]
function parasol(b,x,z,rng){
  const y=sand(x,z),c=beachColors[Math.floor(4*rng())]
  b.pole(x,y+1.17,z,.058,2.55,0xd0b784)
  for(let j=0;j<12;j++){
    const edge=i=>[x+1.45*Math.sin(i*Math.PI/6),y+1.98,z+1.45*Math.cos(i*Math.PI/6)]
    b.beam(edge(j),edge(j+1),.124,.068,j%2?white:c)
  }
  b.add(canopy,even,[x,y+2.55,z],[1,1,1],c)
  b.add(canopy,odd,[x,y+2.55,z],[1,1,1],white,[0,Math.PI/6,0])
  for(const s of sides){
    b.box(x+s*.55,y+.01,z+1,.78,.062,1.95,s>0?white:c,[.09,0,0])
  }
}
function panels(){
  const p=[]
  const edge=i=>[1.45*Math.sin(i*Math.PI/6),-.57,1.45*Math.cos(i*Math.PI/6)]
  for(let j=0;j<12;j+=2)p.push(...edge(j),...edge(j+1),0,0,0)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.computeVertexNormals()
  return g
}
const canopy=panels(),even=new T.MeshLambertMaterial({side:T.DoubleSide}),odd=even

export function strand(scene){
  const b=new Kit(scene)
  const rng=random(1985)
  beach(b)
  for(let x=westEnd+2;x<eastEnd;x+=4){
    const z=coast(x)
    b.box(x,5.16,z-1,4.2,.82,12.07,0xbea686,[0,x<-5855?.008:.171,0])
    if((x-westEnd)%8===2){
      b.pole(x,2.79,z+3.99,.76,5.6,0x695b49)
      if((x-westEnd)%32===2)b.pole(x,7.34,z-4.9,.13,3.7,steel)
    }
    if((x-westEnd)%32===10)tree(b,x,5.57,z-4,6+rng()*2,rng,false)
    if(rng()<.21)person(b,x,5.57,z-2,rng)
  }
  for(let j=0;j<92;j++){
    const x=westEnd+40+rng()*(eastEnd-westEnd-80)
    if(piers.some(u=>Math.abs(x-u)<5))continue
    const z=coast(x)+breadth(x)*(.21+rng()*.49)
    if(j%2)parasol(b,x,z,rng)
    person(b,x+1.76,sand(x+1.76,z),z,rng)
  }
  for(let j=0;j<60;j++){
    const x=westEnd+50+rng()*(eastEnd-westEnd-100)
    if(piers.some(u=>Math.abs(x-u)<4))continue
    const z=coast(x)+breadth(x)*(.72+rng()*.175)
    person(b,x,sand(x,z),z,rng)
  }
  // Two perpendicular gangways, joined by a continuous promenade offshore.
  for(const x of piers){
    const start=coast(x)+5
    b.box(x,5.12,(start+jetty)*.5,6.03,.9,jetty-start,0xbea383)
    for(const s of sides){
      for(let z=start;z<jetty-5;z+=3){
        b.pole(x+s*2.88,6.036,z,.096,1.097,steel)
        if((z-start)%12<1)b.pole(x+s*2.72,2.31,z,.637,5.27,steel)
      }
      for(const h of [5.91,6.22,6.6])b.box(x+s*2.88,h,(jetty+start-5)*.5,.064,.064,jetty-start-5,steel)
    }
    board(b,x,8.27,start+7,5.3,.77,'ZUM  LEUCHTTURM',Math.PI,'#27536a')
    for(const s of sides)b.pole(x+s*2.5,6.95,start+7,.14,2.8,steel)
  }
  const [u,v]=beacons
  b.box((u+v)/2,4.97,jetty,v-u+10,1.2,11.43,0xcab28f)
  for(let x=u;x<=v;x+=2){
    b.box(x,5.555,jetty,.026,.057,11.33,0x6e5f4e)
    for(const s of sides){
      if(s===-1&&piers.some(a=>Math.abs(a-x)<3.15))continue
      if((x-u)%10===0)b.pole(x,1.95,jetty+s*4.86,.8,5.5,steel)
      b.pole(x,6.08,jetty+s*5.56,.116,1.074,steel)
      for(const h of [5.9,6.22,6.64])b.box(x,h,jetty+s*5.56,2.01,.07,.07,steel)
    }
    if((x-u)%24===0){
      b.pole(x,7.41,jetty+4.4,.136,3.67,steel)
      b.ball(x,9.34,jetty+4.4,.531,.53,.53,white)
      b.box(x,5.96,jetty+3.66,4.4,.25,.71,0x84644a)
      for(const s of sides)b.box(x+s*1.71,5.77,jetty+3.66,.25,.44,.74,steel)
    }
    if(rng()<.106)person(b,x,5.57,jetty+rng()*4-2,rng)
  }
  for(const x of beacons)light(b,x)
  return {group:b.finish()}
}
