import {Kit,person,random,tree} from './geometry.js'
import {angle,towers,terrace as y,gangways} from './fischmarkt-layout.js'
import {pave} from './materials.js'
import {board,automobile} from './vehicles.js'

const stone=0xd4c9ad,iron=0x343e45,cream=0xeee6d4,glass=0x354f60,ochre=0xc27629
const sides=[-1,1]
export function fishMarket(scene){
  const b=new Kit(scene),rng=random(1972)
  b.group.position.set(-3730,0,-1428)
  b.group.rotation.y=angle
  function guard(u,v,w,across=false){
    const hw=across?.06:w,hd=across?w:.06
    for(const level of [.31,.59,.88,1.12])b.box(u,y+level,v,hw,.056,hd,level>1?ochre:iron)
    const n=Math.ceil(w/2.5)
    for(let i=0;i<=n;i++){
      const t=w*(i/n-.5)
      b.box(u+(across?0:t),y+.56,v+(across?t:0),.071,1.12,.071,iron)
    }
  }
  function platform(u,v,w,d){
    b.box(u,y-.462,v,w,.9,d,stone)
    b.box(u,y-.24,v,w+.06,.106,d+.06,0x806957)
    pave(b.group,u,y,v,w,d)
  }
  platform(0,-1.5,150,39)
  for(const [x,w] of [[-48,54],[0,30],[48,54]])guard(x,17.92,w)
  guard(0,-20.9,150)
  for(const s of sides)guard(s*74.92,-1.5,39,true)
  b.box(0,7.23,-4.95,147,7.33,31.8,glass,null,'glass')
  b.box(0,9.96,11,147,.67,.64,ochre)
  for(let i=-21;i<=21;i++){
    const u=i*3.48
    b.box(u,7.19,11.02,.16,7.21,.22,cream)
    if(i%2===0)b.box(u,7.54,16,.68,6.7,.67,stone)
    if(i%3===0)person(b,u+1,5.18,13.4+rng(),rng)
  }
  b.box(0,5.03,14.5,150,.29,7,0xb7af9c)
  for(const [i,[u,v,w,d,floors]] of towers.entries()){
    // The retail plinth is one of the storeys. Above it, deeply recessed
    // windows alternate with continuous concrete spandrels.
    const n=floors-1,pitch=3.31,h=n*pitch,top=y+h
    b.box(u,y+h/2,v,w,h,d,glass,null,'glass')
    for(let j=0;j<=n;j++){
      const Y=y+j*pitch
      b.box(u,Y+.23,v,w+.69,.68,d+.69,j%5===0?0xb7a58d:stone)
      b.box(u,Y+.56,v,w+1,.1,d+1,cream)
      if(j===n)continue
      for(const s of sides){
        for(let l=0;l<12;l++){
          const px=u+w*((l+.5)/12-.5)
          if(rng()<.21)b.box(px,Y+1.79,v+s*d*.5,w/12-.15,2.4,.15,0x789093)
        }
        b.box(u,Y+2.42,v+s*d*.5,w,.068,.25,0x748185)
        b.box(u+s*w*.5,Y+2.42,v,.25,.068,d,0x748185)
      }
    }
    for(const s of sides){
      for(let j=0;j<=12;j++)b.box(u+w*(j/12-.5),y+h/2,v+s*(d/2+.143),j%3===0?.34:.084,h,.32,j%3===0?cream:iron)
      for(let j=0;j<=8;j++)b.box(u+s*(w/2+.134),y+h/2,v+d*(j/8-.5),.34,h,.143,cream)
      b.box(u+s*(w/2+.18),y+h/2,v,1,h+.39,5.6,i===0?0xb15b30:0xb2905e)
    }
    b.box(u,top+1.7,v,w*.52,2.68,d*.47,0x8c8272)
    b.box(u,top+3.1,v,w*.56,.23,d*.5,cream)
    for(let j=0;j<3;j++)b.pole(u+j*1.9,top+4.4+j*.79,v,.15,3+j*1.58,iron)
    b.box(u,y+3.14,v+d*.5+1.48,12,.29,3.8,ochre)
    for(const s of sides)b.box(u+5.25*s,y+1.54,v+d*.5+2.8,.22,3.08,.22,iron)
  }
  // Passenger offices, cafés and sunshades face the upper public path.
  b.box(0,y+1.98,-6.95,59.3,3.97,26.06,glass,null,'glass')
  b.box(0,y+4.23,-6.2,60,.55,29.3,cream)
  for(const [u,label,col] of [[-21,'Fahrkarten','#1e525d'],[-7,'Hafenrundfahrt','#1e525d'],[7,'Café','#974022'],[21,'Fischmarkt','#974022']]){
    board(b,u,y+3.48,6.35,8.48,.93,label,0,col)
    for(let i=-4;i<=4;i++)b.box(u+i*1.56,y+1.54,6.17,.094,3.08,.19,iron)
    for(let i=0;i<17;i++)b.box(u-6.4+i*.8,y+2.93,7.4,.802,.111,2.46,i%2?0xa64c2e:0xf1dfbc,[.13,0,0])
    if(u>0)for(let k=-1;k<=1;k++){
      const x=u+3.8*k
      b.pole(x,y+.41,9.4,.119,.82,iron)
      b.pole(x,y+.83,9.4,1.25,.1,cream)
      for(const s of sides){
        b.box(x+.96*s,y+.477,9.4,.57,.134,.57,ochre)
        b.box(x+1.23*s,y+.685,9.4,.09,.75,.57,ochre)
        b.pole(x+.96*s,y+.21,9.4,.097,.42,iron)
      }
    }
  }
  for(const u of gangways){
    platform(u,28.5,6,21)
    for(const s of sides)guard(u+s*2.9,28.5,21,true)
    for(let i=0;i<4;i++)person(b,u+rng()*3-1.6,y,20+i*4,rng)
  }
  platform(0,45,60,12)
  guard(0,50.89,60);guard(29.92,45,12,true)
  for(const [x,w] of [[-25.5,9],[0,30],[25.5,9]])guard(x,39.12,w)
  for(let x=-27;x<=28;x+=9){
    for(const s of sides)b.pole(x,7.9,45+s*4.18,.71,6.1,stone)
    if(x%18!==0)person(b,x,y,49.76,rng)
  }
  for(let i=0;i<38;i++){
    const dx=29/38,t=(i+1)/38,h=6.6*t,x=-59+dx*(i+.5)
    b.box(x,4.91+h/2,45,dx+.02,h+.18,6,stone)
    for(const s of sides)b.pole(x,5+h+.52,45+s*2.95,.072,1.08,iron)
  }
  for(const s of sides)b.beam([-59,6.08,45+s*2.95],[-30,y+1.2,45+s*2.95],.093,.082,iron)
  for(let j=0;j<18;j++){
    const u=j*8-68
    if(Math.abs(Math.abs(u)-18)>6){
      b.box(u,y+.32,16.3,3.95,.65,1.57,0x916045)
      tree(b,u,y+.63,16.3,3.42+rng()*1.9,rng,j%4===0)
    }
    person(b,u,y,11.87+rng(),rng)
    if(j%2===0)person(b,u+2,y,7+rng()*3,rng)
  }
  // Keep the street visible under the bridges.
  b.box(0,5.085,29,150,.15,15,0x555553)
  for(let x=-72;x<75;x+=6)b.box(x,5.173,29,3,.02,.146,cream)
  for(const s of sides){
    b.box(0,5.18,29+7.5*s,150,.3,.36,0xa39d8b)
    for(let j=0;j<5;j++)automobile(b,-67+j*30+rng()*13,5.18,29+s*3.6,s*Math.PI/2,rng,true)
  }
  return {group:b.finish()}
}
