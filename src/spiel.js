import * as T from 'three'
import {Kit,person,random,tree} from './geometry.js'
import {plazaOrigin as origin,plazaWorld as at,plazaAngle as angle,plateOffset,terraces,west,westEnd,eastStart,east,halfWidth,cols,rows,westCols,lampEdge,firstLamp,lightPitch} from './spiel-layout.js'
import {lightDisplay} from './lettering.js'
import {terrain} from './model.js'
import {pave} from './materials.js'
import {automobile,board} from './vehicles.js'

const base=(u,v)=>terrain(...at(u,v))+.155
const level=(u,v)=>terrain(...at(u,v))+plateOffset(u,v)
function plaza(parent,material,a=-148,b=148){
  const existing=a===-148
  const w=existing?10.8:halfWidth
  const surface=new T.PlaneGeometry(b-a,w*2,Math.ceil((b-a)/1.5),12).rotateX(-Math.PI/2)
  surface.translate((a+b)*.5,0,0)
  const pos=surface.attributes.position
  const height=existing?base:level
  for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)))
  surface.computeVertexNormals()
  const mesh=new T.Mesh(surface,material)
  mesh.receiveShadow=true
  parent.add(mesh)
}
function local(parent){
  const b=new Kit(parent)
  b.group.position.set(origin[0],0,origin[1]);b.group.rotation.y=angle
  return b
}
export function stages(parent){
  const b=local(parent),r=random(16)
  plaza(b.group,new T.MeshLambertMaterial({color:0x9c8178}))
  for(const [u,d] of [[-42,1],[84,-1]]){
    const y=base(u,0)
    b.box(u,y+.57,0,15,1.3,17,0x535553)
    b.box(u,y+9.47,0,15,1.12,17,0xb63c2b)
    b.box(u-d*7,y+5,0,.61,9.8,16.9,0x883b32)
    for(const s of [-1,1]){
      b.box(u,y+5,8.13*s,15,9.96,.68,0x91382e)
      for(let j=0;j<20;j++)b.box(u-7.3+j*.75,y+5,8.49*s,.1,10,.12,0xcf755a)
    }
    for(let j=0;j<8;j++){
      b.box(u,y+10.06,-7.2+j*2.08,14.4,.09,1.88,0x9a8d83)
      b.box(u+6.6*d,y+8.89,-7+j*2,.4,.39,.39,0x333632)
    }
  }
  for(let j=0;j<44;j++){
    const u=r()*103-27,v=r()*17-8
    person(b,u,base(u,v),v,r)
  }
  b.finish()
}

// Both city states share the streets and pavements framing the square.
export function reeperbahn(parent){
  const b=local(parent),r=random(13)
  const surface=(u,v)=>terrain(...at(u,v))
  function strip(a,d,left,right,height,color){
    const count=Math.ceil((d-a)/2)
    const plane=new T.PlaneGeometry(d-a,right-left,count,6).rotateX(-Math.PI/2)
    plane.translate((a+d)/2,0,(left+right)/2)
    const pos=plane.attributes.position,uv=plane.attributes.uv
    for(let i=0;i<pos.count;i++){
      const u=pos.getX(i),v=pos.getZ(i)
      pos.setY(i,surface(u,v)+height)
      uv.setXY(i,u/4,v/4)
    }
    plane.computeVertexNormals()
    const mesh=pave(b.group,0,0,0,1,1)
    mesh.geometry.dispose();mesh.geometry=plane
    if(color)mesh.material=new T.MeshLambertMaterial({color})
  }
  strip(-154,147,-35.6,-11.65,.083,0x535559)
  strip(-154,147,-35.83,-35.5,.149,0xbfb9ad)
  strip(-154,147,-40.7,-35.8,.128)
  strip(-154,147,-11.74,-10.39,.133)
  strip(-154,147,10.36,17.1,.084,0x606164)
  strip(-154,147,17.04,21.88,.135)
  strip(-153,147,-24.86,-22.54,.18,0x80886a)
  strip(-153,147,-11.85,-11.64,.177,0xcac8c2)
  strip(-153,147,10.36,10.55,.177,0xcac8c2)
  strip(-153,147,16.98,17.24,.177,0xcac8c2)
  for(const u of [-149,-126,-99,-76,-53,-28,24,49,74,99,124,145]){
    const v=-23.75
    b.pole(u,surface(u,v)+4.73,v,.14,9.41,0x434a4d)
    for(const s of [-1,1]){
      const h=surface(u,v)+9.28
      b.beam([u,h,v],[u,h+.29,v+s*3.1],.12,.12,0x434a4d,true)
      b.box(u,h+.28,v+s*3.28,.6,.122,1.53,0x536063)
      b.box(u,h+.201,v+s*3.28,.526,.055,1.48,0xffedc4)
    }
  }
  for(const v of [-32.16,-28.64,-18.95,-15.575]){
    for(let i=-150;i<147;i+=6){
      if(Math.abs(i-2)<9)continue
      b.beam([i,surface(i,v)+.104,v],[i+3,surface(i+3,v)+.104,v],.119,.022,0xdedbcf)
    }
  }
  for(const u of [-141,-120,-74,-61,-19,25,48,69,101,131]){
    for(const v of [-30.3,-17.2,15.2]){
      if(r()<.25)continue
      const x=u+8*r()
      automobile(b,x,surface(x,v)+.157,v,v< -21?-Math.PI/2:Math.PI/2,r,r()<.34)
    }
  }
  for(let i=0;i<72;i++){
    const u=-151+r()*294
    const v=i%2?-36.6-r()*3:17.65+r()*3.05
    person(b,u,surface(u,v)+.137,v,r)
  }
  for(const [u,v] of [[-8,-11.25],[12,17.72]]){
    const h=surface(u,v)
    b.pole(u,h+1.93,v,.085,3.8,0x414951)
    board(b,u,h+3.46,v,2.52,.44,'Spielbudenplatz',Math.PI/2,'#18385b')
    board(b,u,h+3.46,v,2.52,.44,'Spielbudenplatz',-Math.PI/2,'#18385b')
  }
  b.finish()
}

function floorMaterial(uniforms){
  const mat=new T.MeshPhongMaterial({color:0x989d9f,shininess:54,specular:0x8e9298})
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='varying vec2 tileCoord; varying vec2 floorPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      tileCoord=position.xz;
      floorPos=(modelMatrix*vec4(position,1.)).xz;`)
    shader.fragmentShader=`
      varying vec2 tileCoord;
      varying vec2 floorPos;
      uniform float uTime,uEvening,useMessage;
      uniform vec2 uFoot;
      uniform sampler2D letters;
      `+shader.fragmentShader.replace('#include <color_fragment>',`
      bool west=tileCoord.x<0.;
      vec2 uv=vec2(tileCoord.x-(west?${firstLamp.toFixed(3)}:${eastStart.toFixed(3)}),tileCoord.y-(${lampEdge.toFixed(3)}))/${lightPitch};
      vec2 cell=floor(uv);
      vec2 q=fract(uv)-.5;
      float radius=length(q);
      float rand=fract(sin(dot(cell,vec2(48.7,27.8)))*41983.);
      float line=min(.5-abs(q.x),.5-abs(q.y));
      float dist=length(floorPos-uFoot);
      float phase=sin(cell.x*.18+sin(cell.y*.43-uTime*.62)*2.1-uTime*1.6);
      float echo=sin(dist*1.3-uTime*3.3)*.5+.5;
      float energy=max(.13+.69*smoothstep(-.2,.9,phase),(1.-smoothstep(.3,14.,dist))*(.5+echo*.65));
      float aa=clamp(fwidth(radius)*.55,.007,.20);
      vec2 pixel=cell+vec2(west?0.:${westCols}.,0.);
      float dotOn=texture2D(letters,(pixel+.5)/vec2(${cols}.,${rows}.)).r;
      energy=mix(energy,dotOn,useMessage);
      float activeField=step(0.,cell.x)*step(0.,cell.y)*step(cell.y,${rows-1}.)*step(pixel.x,${cols-1}.);
      float diameter=.104+.028*energy;
      float lamp=1.-smoothstep(diameter-aa,diameter+aa,radius);
      float holes=length(fract(tileCoord*13.)-.5);
      float nearGrid=1.-smoothstep(.12,.83,length(fwidth(tileCoord*13.)));
      float joints=mix(.61,1.,smoothstep(.0,.015,line));
      diffuseColor.rgb*=(.86+.14*rand)*joints*(1.-.75*(1.-smoothstep(.12,.22,holes))*nearGrid);
      // A dark bezel remains visible on the unlit stainless steel plates.
      diffuseColor.rgb*=1.-activeField*.76*(1.-smoothstep(.135-aa,.154+aa,radius));
      vec3 light=vec3(1.,.017,.009);
      float bloom=exp(-radius*7.)*(.46+uEvening)*mix(1.,1.43,useMessage);
      totalEmissiveRadiance+=(lamp*(light*3.4+vec3(.29,.067,.034))+light*bloom)*energy*activeField;
      diffuseColor.rgb+=light*.4*exp(-radius*5.)*energy*activeField;`)
  }
  return mat
}

function westernEdge(b){
  // The cut in the drawing rises four metres over the car park. Place the
  // restaurant glazing beneath the high end and sketch the striped edge.
  const metal=0x5b5e60,dark=0x36393d,cream=0xeee9cf
  for(const s of [-1,1]){
    const v=s*(halfWidth-.06)
    for(let i=0;i<47;i++){
      const u=west+(firstLamp-west)*(i+.5)/47
      const h=level(u,v)-base(u,v)
      b.box(u,base(u,v)+h*.5-.093,v,1.88,h+.16,.23,metal)
    }
    for(let n=0;n<36;n++){
      const a=west+2.35*n,d=a+2.35
      b.pole(a,level(a,v)+.52,v,.071,1.04,dark)
      for(const h of [.46,1])b.beam([a,level(a,v)+h,v],[d,level(d,v)+h,v],.067,.067,dark,true)
    }
  }
  for(const [a,d] of terraces){
    for(let i=0;i<4;i++){
      const v=-9.58+i*1.25,u=(a+d)*.5
      const y=level(u,v)+(.4-.093*i)
      b.box(u,y-.27,v,d-a,.54,1.29,metal)
      for(let j=0;j<7;j++)b.box(u,y+.016,v-.517+.171*j,d-a,.078,.147,0x927057)
    }
  }
  for(let j=0;j<16;j++){
    const v=-9.75+1.30*j,h=base(west,v)
    b.box(west+.18,h+1.76,v,.17,3.8,1.29,0x374957,null,'pane')
    b.box(west+.07,h+2.18,v-.62,.117,3.84,.086,dark)
    b.box(west,h+3.68,v,.47,.594,1.303,dark)
    b.box(west-.244,h+3.68,v,.039,.693,.46,0xf5bd21,[-.62,0,0])
    b.box(west,h+2.86,v,.45,.084,1.313,cream)
    b.pole(west,h+4.54,v-.62,.076,1.09,metal)
  }
  for(const h of [4.65,5.08])b.beam([west,base(west,-halfWidth)+h,-halfWidth],[west,base(west,halfWidth)+h,halfWidth],.078,.078,metal,true)
}

export function spiel(scene){
  const b=local(scene),r=random(2004)
  const time={value:0},night={value:0},feet={value:new T.Vector2()},useMessage={value:0}
  const matrix=new T.DataTexture(new Uint8Array(cols*rows),cols,rows,T.RedFormat)
  matrix.needsUpdate=true
  const floor=floorMaterial({uTime:time,uEvening:night,uFoot:feet,useMessage,letters:{value:matrix}})
  plaza(b.group,new T.MeshLambertMaterial({color:0x575958}),westEnd,eastStart)
  plaza(b.group,floor,west,westEnd)
  plaza(b.group,floor,eastStart,east)
  westernEdge(b)
  for(const [a,d] of [[west,westEnd],[eastStart,east]]){
    for(let u=a+1;u<d;u+=6.5){
      b.pole(u,level(u,10.12)+.41,10.12,.095,.82,0x4d565a)
    }
    for(let u=a+6;u<d-3;u+=13.15){
      const v=-11.2
      tree(b,u,base(u,v)-.14,v,7.3+r()*1.57,r,true)
      if(u<firstLamp)continue
      const y=level(u,-7)
      b.box(u,y+.2,-7,7,.4,1.32,0x4f5354)
      b.box(u,y+.452,-7,7.08,.122,1.37,0x272d34)
      b.box(u+.52,y+.72,-7,2.4,.51,.22,0xe6422f)
    }
  }
  for(let j=0;j<91;j++){
    const u=r()*241-128
    if(u>westEnd-.4&&u<eastStart+.4)continue
    const v=u<firstLamp?(r()-.5)*4:r()<.5? -4.5-r()*1.28:7.6+r()*2.2
    person(b,u,level(u,v),v,r)
  }
  let previous=null
  return {group:b.finish(),day(index){night.value=[.08,.54,1][index]},write(words){
    if(previous===words)return
    previous=words
    useMessage.value=words?1:0
    if(words){
      matrix.image.data.set(lightDisplay(words))
      matrix.needsUpdate=true
    }
  },tick(t,camera){
    time.value=t
    feet.value.set(camera.position.x,camera.position.z)
  }}
}
