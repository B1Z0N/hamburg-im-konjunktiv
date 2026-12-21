import * as T from 'three'
import {Kit,random} from './geometry.js'
import {automobile,board} from './vehicles.js'
import {motorway,baumwall} from './routes.js'

const graphite=0x4b545d,asphalt=0x505664,wall=0xc4c4bd,paint=0xf5ead4,steel=0x626e76
export function span(b,r,start,end,d,h,w,depth,color,extra=.024){
  const [x,y,z]=r.at(start,d,h-depth/2)
  const [u,v,t]=r.at(end,d,h-depth/2)
  const len=Math.hypot(u-x,t-z)
  b.box((x+u)/2,(y+v)/2,(z+t)/2,w,depth,Math.hypot(len,v-y)+extra,color,[Math.atan2(y-v,len),Math.atan2(u-x,t-z),0])
}
function lanes(b,r,tunnel){
  const rng=random(tunnel?1955:1958)
  const width=tunnel?22:20
  for(let m=0;m<r.length;m+=4){
    const end=Math.min(m+4,r.length)
    span(b,r,m,end,0,-.165,width,tunnel?.91:1.04,wall,.6)
    for(const s of [-1,1]){
      span(b,r,m,end,s*4.86,0,8.85,.188,asphalt,.125)
      for(const d of [1.207,8.59])span(b,r,m,end,d*s,.013,.126,.055,paint)
      if(m%12===0)span(b,r,m,end,s*4.91,.013,.128,.077,paint)
      span(b,r,m,end,9.52*s,.179,tunnel?2.9:1.12,.41,wall)
      if(!tunnel){
        span(b,r,m,end,9.76*s,.966,.113,.296,steel)
        span(b,r,m,end,9.76*s,.511,.123,.123,steel)
        const [px,py,pz]=r.at(m,9.76*s,.544)
        b.pole(px,py,pz,.143,.958,steel)
      }
    }
    if(!tunnel)span(b,r,m,end,0,.662,.914,.847,wall)
    if(m>9&&m<r.length-9&&m%20===0){
      const offset=[3.04,6.81,-3.04][Math.floor(rng()*3)]
      const [x,y,z]=r.at(m,offset)
      automobile(b,x,y+.015,z,r.frame(m).angle+(offset>0?Math.PI:0),rng,true)
    }
  }
}

export function viaduct(scene){
  const b=new Kit(scene)
  lanes(b,motorway,false)
  for(let m=21;m<motorway.length;m+=30){
    const {x,y,z,angle}=motorway.frame(m)
    const rot=[0,angle,0]
    b.box(x,y*.5-1.11,z,2.1,y-2.15,1.67,0x959b9c,rot)
    b.box(x,y-1.87,z,15.2,1.37,1.74,wall,rot)
    for(const s of [-1,1]){
      const [u,,v]=motorway.at(m,5.25*s)
      b.beam([x,y-4.82,z],[u,y-2.13,v],1.28,1.54,0x999e9e)
      const [a,h,c]=motorway.at(m,9.07*s)
      b.pole(a,h+4.41,c,.159,8.82,steel)
      const [k,,l]=motorway.at(m,6.57*s)
      b.beam([a,h+8.77,c],[k,h+9.32,l],.096,.096,steel)
      b.box(k,h+9.32,l,1.49,.153,.44,0x39464d,rot)
      b.box(k,h+9.226,l,1.39,.052,.39,0xffefd6,rot)
    }
  }
  for(const [m,text] of [[255,'Stephansplatz'],[777,'Holstenwall'],[1456,'Millerntor']]){
    const a= new Kit(b.group)
    a.group.position.fromArray(motorway.at(m))
    a.group.rotation.y=motorway.frame(m).angle
    a.box(-.07,6.962,0,19.77,.462,.33,steel)
    for(const s of [-1,1])a.pole(s*9.39,3.54,0,.281,7,steel)
    a.box(-5.056,6.61,0,7.99,2.11,.418,steel)
    board(a,-5.056,6.61,-.219,7.86,2.04,'↑   '+text,Math.PI,'#154b89')
    a.finish()
  }
  return {group:b.finish()}
}
export function elbtunnel(scene){
  const b=new Kit(scene)
  lanes(b,baumwall,true)
  const covered=new Kit(b.group)
  const lit=new Kit(b.group)
  for(let m=0;m<baumwall.length;m+=6){
    const n=Math.min(m+6,baumwall.length)
    const open=m>=228&&m<780
    const roof=open?covered:b
    span(b,baumwall,m,n,0,6.69,.86,6.81,wall)
    for(const d of [-.439,.439])span(b,baumwall,m,n,d,1.79,.047,.35,0x597c8e)
    for(const side of [-1,1]){
      const x=side*11
      span(b,baumwall,m,n,x,6.7,.73,6.93,0xd1d3cc)
      span(b,baumwall,m,n,x*.953,1.83,.259,.451,side<0?0x3287a3:0xc85630)
      span(b,baumwall,m,n,x*.953,.39,.255,.47,steel)
      span(roof,baumwall,m,n,side*5.57,6.76,11.38,.85,0x868e8f)
      span(roof,baumwall,m,n,side*5.57,5.928,11.38,.081,graphite)
      const [wx,wy,wz]=baumwall.at(m,side*10.616)
      b.box(wx,wy+3.01,wz,.084,5.97,.049,0x748e96)
      b.box(-2040+side*.435,wy+3.01,wz,.047,5.97,.049,0x778783)
      span(b,baumwall,m,n,side*10.539,4.92,.195,.065,steel)
      if(open){
        const [px,h,pz]=baumwall.at(m,x)
        b.box(px,(h+6.53)/2,pz+3,.638,-h-6.02,6.07,0x547378)
        b.box(px,.292,pz+3,.68,.29,6.1,0xcedcd7)
      }
      for(const edge of [2.4,8.7]){
        span(roof,baumwall,m,n,edge*side,5.954,.366,.36,steel)
        span(lit,baumwall,m,m+4.05,edge*side,5.639,.288,.082,0xffebc3)
      }
      if(m%30===0){
        const [u,h,v]=baumwall.at(m,side*10.34)
        b.box(u,h+1.47,v,.191,2.43,.843,0xb44424)
        if(m%90===0)board(b,u-side*.13,h+2.996,v,2.67,.67,'←  Notausgang',-side*Math.PI/2,'#0e814e')
        b.box(u,h+1.74,v,.22,.52,.52,0xf4dfd6)
        const [x2,y2,z2]=baumwall.at(m,side*9.41)
        b.box(x2,y2+.37,z2,.26,.26,.26,0xebe1ba)
      }
    }
    if(m%204===0&&m>0){
      const [x,y,z]=baumwall.at(m,-5.25)
      b.box(x,y+5.33,z,6.89,1.41,.2,steel)
      board(b,x,y+5.33,z-.111,6.75,1.336,'↑    Hafen    ↑',Math.PI,'#1b587a')
    }
  }
  const cover=covered.finish(false)
  const lights=lit.finish(false)
  for(const mesh of lights.children)mesh.material=new T.MeshBasicMaterial()
  return {group:b.finish(false),tick(camera){
    cover.visible=lights.visible=camera.position.y<-.3
  }}
}

