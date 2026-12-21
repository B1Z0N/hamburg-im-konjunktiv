import * as T from 'three'
import {Kit,person,random} from './geometry.js'
import {tram} from './routes.js'
import {tramPoint,tramStops} from './model.js'
import {board,shell} from './vehicles.js'

const red=0xc52c24,glass=0x20323f,graphite=0x434a4f,white=0xe7e6df
function strip(b,start,end,d,h,w,depth,color){
  const [x,y,z]=tramPoint(start,d,h-depth/2)
  const [X,Y,Z]=tramPoint(end,d,h-depth/2)
  const len=Math.hypot(X-x,Z-z)
  b.box((x+X)/2,(y+Y)/2,(z+Z)/2,w,depth,Math.hypot(Y-y,len)+.042,color,[Math.atan2(y-Y,len),Math.atan2(X-x,Z-z),0])
}
function stop(parent,m,name,side,r){
  const b=new Kit(parent.group)
  b.group.position.fromArray(tramPoint(m,side*4.74,.34))
  const {angle}=tram.frame(m)
  const height=d=>tramPoint(d,side*4.74)[1]
  b.group.rotation.set(Math.atan2(height(m-8)-height(m+8),16),angle,0,'YXZ')
  for(let i=-21;i<21;i+=2){
    strip(parent,m+i,m+i+2,side*4.74,.34,3.38,.49,0xcac5ba)
    strip(parent,m+i,m+i+2,side*3.47,.36,.33,.044,0xf5ebd7)
  }
  for(const z of [-5,0,5]){
    b.box(side*.86,1.51,z,.129,3.02,.16,graphite)
    b.box(0,2.98,z,2.58,.14,.15,graphite)
  }
  b.box(side*.89,1.54,0,.056,2.88,10,0xaccadb,null,'rail')
  b.box(0,3.1,0,2.64,.15,10.05,0x72909a)
  b.box(0,3.19,0,2.7,.07,10.07,0xd4e1df)
  for(const s of [-1,1]){
    b.box(-side*1.17,2.96,2.5*s,.113,.036,4.7,0xfffdca)
    b.box(side*.34,.43,s*2.35,.67,.134,3.05,0x926449)
    b.box(side*.41,.2,s*2.35,.47,.39,2.7,graphite)
    b.pole(0,1.96,s*9,.114,3.92,graphite)
    b.box(0,3.83,s*9,2.88,.5,.135,graphite)
    for(const f of [-1,1]){
      board(b,0,3.83,s*9+f*.08,2.82,.448,name,f<0?Math.PI:0,'#f3efe3','#243240')
      board(b,0,4.41,s*9+f*.04,.62,.62,'H',f<0?Math.PI:0,'#f4d830','#1b6c4f')
    }
  }
  b.box(0,1.07,6.8,.824,2.13,.77,red)
  b.box(-side*.424,1.39,6.8,.073,.53,.58,glass)
  for(let i=0;i<6;i++)person(b,(r()-.5)*1.64,0,(r()-.5)*30,r)
  b.finish()
}
function tramCar(group,end,destination){
  const b=new Kit(group)
  const sections=[[-3.72,1,1],[end?2.36:3.72,1,1]]
  if(end)sections.push([3.17,.975,.9],[3.77,.898,.61],[3.98,.844,.355],[4.02,.72,.04])
  const profile=sections.map(([z,w,h])=>{
    const a=[[1.06,3.23],[1.27,3.06],[1.32,2.68],[1.32,1.07],[1.31,.56],[1.24,.15]].map(([x,y])=>[x*w,.15+(y-.15)*h,z])
    return [...a,...[...a].reverse().map(([x,y,z])=>[-x,y,z])]
  })
  shell(b.group,profile,(i,j)=>{
    const k=j>5?10-j:j
    if(end&&i>1&&i<5&&(k<3||j===11))return glass
    if(k===2)return glass
    return k>=4?red:white
  },graphite)
  for(const s of [-1,1]){
    for(let i=-3;i<2.8;i+=1.38)b.box(s*1.32,1.88,i,.076,1.71,.103,graphite)
    const door=end?-.86:.67
    b.box(s*1.33,1.573,door,.081,2.576,1.719,red)
    for(const f of [-1,1])b.box(s*1.378,1.73,door+f*.411,.023,1.89,.571,glass)
    b.box(s*1.28,3.035,end?-.49:0,.069,.069,end?6.2:7.3,red)
    b.box(0,.27,2.9*s,2.39,.485,.613,graphite)
    b.box(s*1.22,.91,0,.12,.044,6.8,white)
    if(end)b.ball(s*.889,.64,3.845,.22,.21,.23,0xffe6af)
    if(end)board(b,s*1.355,2.33,1.33,1.87,.351,destination,s*Math.PI*.5,'#182633','#fff3b1')
  }
  if(end){
    board(b,0,2.788,3.407,1.75,.315,destination,0,'#172334','#ffdd99').rotation.x=.64
    b.box(0,.61,4.01,2.06,.185,.092,red)
    for(const s of [-1,1])b.ball(s*.889,.77,4.027,.255,.163,.132,0xffe6bf)
  }
  else {
    b.box(0,3.35,0,2.2,.33,4.1,graphite)
    for(const s of [-1,1]){
      b.box(0,1.68,s*3.766,2.42,3.05,.43,graphite)
      b.beam([s*.31,3.54,-1],[s*.31,4.64,.99],.069,.069,graphite)
      b.beam([s*.31,4.64,.99],[s*.31,5.48,-.58],.069,.069,graphite)
    }
    b.box(0,5.5,-.58,1.41,.054,.099,graphite)
  }
  return b.finish()
}
function unit(group,direction=1){
  const destination=direction===1?'Jungfernstieg':'Hauptbahnhof'
  const cars=[true,false,false,true].map(end=>tramCar(group,end,destination))
  const cab=new Kit(group)
  for(const s of [-1,1]){
    cab.box(s*1.266,1.68,0,.138,3.11,.156,graphite)
    cab.beam([s*1.265,3,1.25],[s*1.265,1,2.18],.145,.162,graphite)
    cab.box(s*1.29,.836,0,.129,1.05,4,0xc6ceca)
    cab.box(s*.73,1.214,1.49,.418,.131,.275,graphite)
  }
  cab.box(0,1.074,1.864,2.51,.326,.99,0x303d44)
  cab.box(0,3.022,-.74,2.61,.14,4.05,white)
  cab.box(0,.318,0,2.6,.165,4.16,graphite)
  const inside=cab.finish(false)
  function place(o,m,d,back=false){
    const {angle}=tram.frame(m)
    const p=tramPoint(m,d)
    o.position.fromArray(p)
    const slope=Math.atan2(tramPoint(m-2,d)[1]-tramPoint(m+2,d)[1],4)
    o.rotation.set(back?-slope:slope,angle+(back?Math.PI:0),0,'YXZ')
  }
  return (m,riding=false)=>{
    for(let i=0;i<4;i++){
      place(cars[i],m-(2.05+i*7.58)*direction,-1.62*direction,(i===3)!==(direction<0))
      cars[i].visible=i!==0||!riding
    }
    inside.visible=riding
    if(riding)place(inside,m,-1.62)
  }
}

export function stadtbahn(scene){
  const b=new Kit(scene),rng=random(1030)
  for(let m=0;m<tram.length;m+=2){
    const end=Math.min(m+2,tram.length)
    strip(b,m,end,0,-.074,6.02,.53,0x999992)
    for(const side of [-1,1]){
      for(const edge of [-.718,.718]){
        strip(b,m,end,side*1.62+edge,-.009,.12,.137,0x505150)
        strip(b,m,end,side*1.62+edge,.006,.064,.071,0xccc6bf)
      }
      if(m%24===0){
        const [x,y,z]=tramPoint(m,side*6.86)
        b.pole(x,y+3.026,z,.127,6.37,graphite)
        b.beam([x,y+6.01,z],tramPoint(m,0,6),.062,.062,graphite)
        b.beam(tramPoint(m,side*1.62,5.51),tramPoint(m,side*1.62,6),.048,.048,graphite)
      }
      if(m%6===0)b.beam(tramPoint(m,side*1.62,5.51),tramPoint(Math.min(m+6,tram.length),side*1.62,5.51),.036,.036,graphite)
    }
  }
  for(const [m,name] of tramStops)for(const side of [-1,1])stop(b,m,name,side,rng)
  const moving=unit(b.group)
  for(const [m,d] of [[214,-1],[567,-1],[1052,-1]])unit(b.group,d)(m)
  moving(58)
  return {group:b.finish(),tick(distance){
    moving(distance===undefined?58:distance+48,distance!==undefined)
  }}
}
