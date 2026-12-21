import {Kit,person,random,tree} from './geometry.js'
import {pave} from './materials.js'
import {board,shell} from './vehicles.js'
import {cableYaw,stations,heights} from './cable-layout.js'

const concrete=0x9e9c92,ivory=0xefece0,inside=0x354351,wood=0x8e6951,glass=0x344c58
const white=0xe6e6e2,steel=0x566268,edge=0x1b2b35

// The projecting machine hall, bifurcated support and recessed openings
// follow the St. Pauli view from KKP. The opposite terminal uses a shorter
// version of the same pavilion. The return track runs behind the opening.
function head(b,u,width,front,outer){
  const sections=[[-8.75,.87],[-8.14,.984],[-7.44,1],[front-1,1],[front-.36,.971],[front,.86]]
  const section=[
    [-.49,2.4],[-.43,2.8],[-.21,2.84],[.21,2.84],[.43,2.8],[.49,2.4],
    [.5,-1.03],[.463,-1.66],[.401,-1.83],[-.401,-1.83],[-.463,-1.66],[-.5,-1.03]
  ]
  const profile=sections.map(([z,k])=>section.map(([x,y])=>[u+k*x*width,9.78+y*k,z]))
  shell(b.group,profile,(i,j)=>{
    if((j===5||j===11)&&i===3&&outer)return 0x65818a
    if((j===5||j===11)&&!outer)return inside
    return j>=6&&j<=10?0xb7b9b2:ivory
  },ivory)
  const d=front+8.15
  b.box(u,7.92,(front-8.34)/2,width*.76,.066,d-.4,0xa1a5a2)
  if(outer)for(let i=-6.93;i<front-1.2;i+=1.17){
    b.box(u+Math.sign(u)*width*.494,10.43,i,.085,3.54,.043,0x829397)
  }
}

function annex(b,s,sign){
  const u=s*13.02
  b.box(u,1.581,-.94,6.17,3.202,14.61,glass,null,'glass')
  b.box(u,5.55,-6,6.53,4.2,3.96,glass,null,'glass')
  b.box(u,5.75,6.77,6.53,3.85,.29,0x544e42)
  b.box(u,3.214,-.68,6.56,.227,14.72,concrete)
  b.box(u,7.533,-.44,6.62,.27,14.89,concrete)
  b.box(s*16.226,5.415,.8,.059,4.03,11.38,0x80a7af,null,'rail')
  for(const z of [-3.61,-1.35,.92,3.17,5.52])b.box(s*16.24,5.47,z,.125,4.39,.082,steel)
  for(const v of [-1.4,2.96,5.31])b.box(u,7.366,v,4.15,.048,.215,0xffebbe)
  for(let i=0;i<34;i++){
    const dx=(i-16.5)*.196
    b.box(u+dx,5.79,6.994,.081,3.68,.22,i%3?0xa38f75:0x75624e)
    if(i%6===0)b.box(u+dx,1.92,6.431,.079,3.84,.089,steel)
  }
  for(let i=0;i<74;i++){
    const dz=(i-36.5)*.20
    if(Math.abs(dz)>4.95||i%4===0)b.box(s*16.36,5.77,dz-.55,.18,3.63,.081,i%3?wood:0xa08b70)
    if(i%6===0)b.box(s*16.15,1.93,dz-.91,.085,3.86,.081,steel)
  }
  b.box(u,3.87,6.68,6.5,.143,1.52,edge)
  b.box(u,7.74,-.39,6.84,.148,15.23,0x9ea5a1)
  b.box(u,.21,6.475,6.18,.451,.19,edge)
  board(b,u,3.305,6.52,5.65,.727,sign,0,'#243b43','#f2f1e4')
  for(const f of [-1,1]){
    b.box(u+f*.79,1.39,6.54,1.56,2.78,.084,0x59707a,null,'glass')
    b.box(u+f*.794,1.34,6.605,1.55,.064,.043,white)
    b.box(u+f*1.59,1.4,6.61,.083,2.8,.046,white)
    b.box(u+f*.794,2.75,6.61,1.61,.062,.047,white)
  }
}

function platform(b,north,rng){
  // Ground floor, elevated boarding island and ticket windows.
  b.box(0,1.377,-2.52,20.45,3.168,11.38,0x4d6570,null,'glass')
  b.box(0,.27,-2.07,20.74,.56,10.67,0x99978f)
  b.box(0,3.029,-2.32,20.61,.397,11.87,0xbbbdb5)
  b.box(0,5.14,-8.32,21.5,4.6,.69,glass,null,'glass')
  for(let k=-8;k<=8;k++){
    b.box(1.185*k,1.47,3.21,.085,2.98,.119,white)
    b.box(1.185*k,5.4,-7.95,.083,4.52,.184,steel)
  }
  b.box(0,2.63,3.27,19.5,.152,.094,steel)
  b.box(0,4.074,3.35,7,.327,.122,white)
  for(const side of [-1,1]){
    annex(b,side,side===1?(north?'St. Pauli':'Steinwerder'):'Elbseilbahn')
    b.beam([side*.4,.26,6.81],[side*.54,7.95,side<0?12.3:2.1],1.272,1.13,ivory)
    for(const v of [-3.72,3.15])b.box(side*9.22,5.57,v,.205,4.79,.253,ivory)
    b.box(side*9.25,4.83,3.28,1.84,2.96,.053,0x92afb8,null,'rail')
    b.box(side*9.25,4.43,3.28,1.88,.059,.11,steel)
    const signCentre=side*1.627
    b.box(side*11.36,5.94,signCentre,.124,.753,4.608,steel)
    board(b,side*11.286,5.94,signCentre,4.58,.722,north?'St. Pauli':'Steinwerder',-side*Math.PI/2,'#204147','#eeeddf')
    for(const z of [-1.907,1.907])b.pole(side*11.36,6.866,z+signCentre,.069,1.47,steel)
    const group=random(832+side*2+Number(north))
    for(let i=0;i<6;i++)person(b,side*(9.279+group()*3.26),3.345,i*1.04-2.861,group)
    b.box(side*9,3.279,-.08,1.93,.11,6.71,0xcecbbd)
    b.box(side*8.15,3.346,-.09,.135,.021,6.47,0xf4c26d)
    b.box(side*2.7,4.829,-.02,.08,2.8,6.16,0x90b8c2,null,'rail')
    for(let i=0;i<4;i++)person(b,side*(3.46+rng()*.49),3.238,rng()*2.9-.76,rng)
    for(let i=0;i<4;i++)person(b,side*(11.2+rng()*3.5),.03,7.21+rng()*2.11,rng)
  }
  for(let i=-4;i<=4;i++)b.box(i*.89,3.89,3.36,.044,1.29,.061,steel)
  b.box(0,3.808,3.37,7.74,1.22,.046,0x8aafb2,null,'rail')
}

export function terminal(parent,north){
  const b=new Kit(parent),rng=random(north?731:732)
  const [x,z]=stations[north?0:1],h=north?21.16:5.095
  b.group.position.set(x,h,z)
  b.group.rotation.y=cableYaw+(north?0:Math.PI)
  // The park entrance stays open under the cantilever.
  b.box(0,-.415,10.1,35.81,.81,37.83,0x988f81)
  pave(b.group,0,.002,10.1,35.84,37.83)
  platform(b,north,rng)
  const front=north?13.8:12.42
  for(const side of [-1,1]){
    head(b,side*9.12,3.44,front,true)
    b.box(side*6,11.76,(front-9)/2,4.8,1.48,front+8.53,edge)
    b.box(side*6,12.399,(front-9)/2,5.24,.381,front+8.86,white)
    b.box(side*6,11.213,1.04,3.2,.213,14.96,steel)
    b.box(side*6,11.073,3.36,2.14,.058,9.14,0xffebc6)
    for(let k=-5;k<11;k+=1.625)b.box(side*9.14,7.868,k,.215,.041,.88,0xffefbf)
    const u=side*10.85
    b.box(u,.173,15.44,3.7,.372,18.3,0x89887a)
    b.box(u,.367,15.44,3.49,.117,18.05,0x687a44)
    for(let k=0;k<16;k++){
      const d=7.49+rng()*16.52
      b.ball(u+rng()*2.45-1.22,.548,d,.96,.46,.91,k%3?0x8d9b4a:0xa9985d)
    }
    for(const v of [10.69,21.37]){
      tree(b,u,.439,v,6.41+rng()*2.5,rng,true)
      if(north)tree(b,side*17.53,0,v+2,9.51+rng()*2.3,rng,true)
    }
    for(let k=0;k<6;k++)person(b,side*(3.41+rng()*4.89),.02,6.7+rng()*19.94,rng)
    for(let k=0;k<6;k++)b.box(u+side*(1.89+.083*k),.52,16.3,.069,.112,3.86,wood)
    for(const d of [14.85,17.74])b.box(u+side*2.07,.253,d,.378,.463,.166,steel)
    for(const dz of [9.5,25.9]){
      b.box(side*15.3,.549,dz,.229,1.11,.211,edge)
      b.box(side*15.3,.928,dz,.241,.124,.227,0xffebbb)
    }
  }
  head(b,0,8.1,front,false)
  // The final few metres under the roof curve around the boarding island.
  const railY=heights[north?0:3][1]-h
  for(let i=0;i<36;i++){
    const p=j=>[6*Math.cos(j*Math.PI/36),railY,-6*Math.sin(j*Math.PI/36)]
    b.beam(p(i),p(i+1),.266,.295,steel)
    if(i%3===0){const [x,y,z]=p(i);b.pole(x,y+.66,z,.109,1.39,steel)}
  }
  b.finish()
}
