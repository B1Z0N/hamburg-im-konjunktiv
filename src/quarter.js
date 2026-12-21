import {Kit,person,random,tree} from './geometry.js'
import {canalAngle,office,inner,housing,canalWings,square,westBuildings} from './quarter-layout.js'
import {prism,masonry} from './oldtown.js'
import {board,automobile} from './vehicles.js'
import {pave} from './materials.js'

const sides=[-1,1]
const pale=0xe0d5c3,frame=0x46525b,blue=0x435f6e,wood=0x7f5a37
function bench(b,x,y,z,w=3){
  for(const s of sides)b.box(x+s*w*.396,y+.252,z,.21,.51,.7,frame)
  for(let i=0;i<5;i++)b.box(x,y+.5,z+.152*(i-2),w,.083,.131,wood)
}
function light(b,x,y,z){
  b.pole(x,y+2.6,z,.11,5.2,frame)
  b.box(x+.37,y+5.25,z,.96,.145,.32,frame)
  b.box(x+.37,y+5.168,z,.84,.026,.26,0xffddb5)
}
export function sonninhof(scene){
  const b=new Kit(scene),rng=random(2011)
  b.group.position.set(262,5.57,-1738)
  b.group.rotation.y=canalAngle
  b.box(31.47,-.62,121.3,63,1.24,184.6,0xbdb7a5)
  b.box(.068,-3.04,121.3,.65,6,184.6,0x897864)
  pave(b.group,3.04,.018,121.3,6.12,184.6)
  pave(b.group,59.46,.018,121.3,6.98,184.6)
  for(const [z,d] of [[76.5,16.3],[156.75,15.1]]){
    pave(b.group,31,.017,z,50,d)
    for(const s of sides)for(let k=0;k<6;k++){
      tree(b,9+8.54*k,.043,z+s*4.86,5.24+rng()*2,rng,k<2)
    }
    for(let j=0;j<7;j++)person(b,15+25*rng(),.025,z-2.2+rng()*4,rng)
    for(const s of sides)bench(b,22.17,.03,z+s*4.63,3.56)
  }
  for(let i=0;i<18;i++){
    const v=32+10.42*i
    tree(b,61.76,.05,v,6.62+rng()*2.37,rng,false)
    if(i%3===0)person(b,60.23,.04,v+2,rng)
  }
  for(const [a,end] of canalWings){
    const z=(a+end)/2,d=end-a,n=Math.round(d/6.5)
    for(let j=0;j<=n;j++)b.box(5.31,8.11,a+d*j/n,1.81,16.22,.49,0xc79779,null,'brick')
    for(let f=1;f<=5;f++){
      b.box(5.29,3.23*f,z,1.96,.29,d+.42,0xc49376)
      if(f===5)continue
      b.box(4.44,3.23*f+.62,z,.068,1.12,d,0x77959e,null,'rail')
      b.box(4.44,3.23*f+1.16,z,.1,.059,d,frame)
      for(let k=0;k<=2*n;k++)b.box(4.52,3.23*f+.61,a+d*k/(2*n),.091,1.1,.068,frame)
      if(f%2===1){
        b.box(4.71,3.23*f+.33,z+3,1,.48,1.9,wood)
        b.ball(4.76,3.23*f+.73,z+3,.82,.87,1.98,0x67854b)
      }
    }
  }
  for(let j=0;j<64;j++){
    const v=29.2+j*2.9
    b.pole(.44,.55,v,.082,1.1,frame)
    if(j%4===0){
      b.pole(.085,-3.1,v,.52,6.43,frame)
      light(b,4.87,0,v)
    }
    if(j%7===0)bench(b,2.52,.02,v+2,1.88)
    if(rng()<.21)person(b,Math.abs(v-142)<9?3.29:2+rng()*1.23,0,v,rng)
  }
  for(const y of [.42,.76,1.08])b.box(.47,y,121,.056,.073,184,frame)
  for(const [v,d] of [[41.5,20],[116.5,32],[196.5,29]]){
    b.box(31,.076,v,23,.15,d,0x8b9b61)
    for(let k=0;k<16;k++){
      b.ball(22+k*1.25,.66,v+2-d/2+Math.sin(k/4),1.69,1.04,1.93,k%3?0x708849:0x5c773d,true)
      b.ball(41.8,.59,v+2-d/2+k*(d-4)/15,1.5,.87,1.76,k%2?0x7b8b51:0x51673f,true)
    }
    bench(b,31,.16,v-4.1)
    person(b,29.03,.168,v-3.1,rng)
    person(b,35,.22,v+4,rng,.68)
    b.box(30.56,.81,v+4,4.59,.18,.88,0xc7933f,[0,0,.309])
    for(const sign of [-1,1])tree(b,31+sign*7,.16,v+rng()*5-3,5.4+rng()*4,rng,sign===1)
    b.box(35,.16,v+5,7,.21,4.5,0xd5bb88)
    for(const s of sides)b.box(36+s,1.76,v+5,.2,3.1,.2,wood)
    b.box(36,3.35,v+5,2.47,.17,2.31,0xc14731)
  }
  for(const [x,z,w,d,n] of housing){
    const y=n*3.23,brick=n>5?0xbb856a:0xbf9074
    b.box(x,y/2,z,w,y,d,brick,null,'brick')
    b.box(x,y+.18,z,w+.14,.37,d+.14,0xa29580)
    for(const s of sides){
      for(const front of [true,false]){
        const count=Math.floor((front?w:d)/3.12)
        for(let i=0;i<count;i++){
          const u=(front?w:d)*((i+.5)/count-.5)
          for(let l=0;l<n;l++){
            const Y=1.6+l*3.23
            const px=front?x+u:x+s*w/2,pz=front?z+s*d/2:z+u
            const a=l?1.54:2.79
            b.box(px,Y,pz,front?a:.16,l?2.16:3.05,front?.16:a,rng()>.3?blue:0x68828b,null,'pane')
            b.box(px,Y,pz,front?.071:.181,l?2.16:3.05,front?.181:.071,frame)
            b.box(px,Y-.17,pz,front?a:.18,.053,front?.18:a,frame)
            b.box(px,Y-(l?1.07:1.52),pz,front?a+.18:.35,.104,front?.35:a+.18,0xc5b6a2)
            if(l===0&&i%3===1){
              b.box(px,Y+1.42,pz,front?2.98:1.9,.13,front?1.9:2.98,0xb28a6d)
            }
            if(front&&s>0&&n>6&&l&&i%2===0){
              b.box(px,Y-1.44,pz+.74,2.99,.23,1.7,brick)
              b.box(px,Y-.82,pz+1.53,2.93,1.15,.084,0x92afb8,null,'rail')
              b.box(px,Y-.21,pz+1.53,3.04,.061,.084,frame)
            }
          }
        }
      }
    }
  }
  return {group:b.finish()}
}
export function spitaler(scene){
  const b=new Kit(scene),rng=random(1985)
  prism(b.group,square,12,2.92,0xd7c9ae)
  // Tile the square inside its skewed perimeter.
  const [a,d,c,e]=square
  const mix=(x,z,u)=>x.map((v,i)=>v+(z[i]-v)*u)
  for(let i=1;i<13;i++){
    for(const [p,q,r,t] of [[a,d,e,c],[a,e,d,c]]){
      const [x,z]=mix(p,q,i/13),[u,v]=mix(r,t,i/13)
      b.beam([x,14.926,z],[u,14.926,v],.052,.049,0x8f8a82)
    }
  }
  for(let i=0;i<=12;i++){
    const x=-442+i*3.65,z=-2170-i*.91
    b.box(x,17.92,z,.62,6,.66,0x8c5c43,[0,.24,0])
    if(i%4===0)light(b,x,14.92,z-4.1)
  }
  const shop=[[-446,-2173],[-397,-2186],[-394,-2174],[-442,-2162]]
  masonry(b,shop,[],21,37.7,5,0x9c654f,rng,0)
  // Reopen the arcade below the upper floors.
  b.box(-419.9,20.97,-2179,51.88,.59,4.1,pale,[0,.245,0])
  for(const [x,z] of [[-447,-2199],[-442,-2182],[-400,-2185],[-412,-2214]]){
    tree(b,x,14.93,z,9+rng()*3,rng)
    bench(b,x,14.94,z+1.21)
  }
  for(let i=0;i<42;i++){
    const x=-445+rng()*40,z=-2186-(x+443)*.34+rng()*19-12
    if(Math.hypot(x+425,z+2195)>5)person(b,x,14.93,z,rng)
  }
  b.pole(-425,15.14,-2195,7.36,.51,0x827466)
  b.pole(-425,15.41,-2195,6.9,.062,0x5d9397)
  b.pole(-425,16.76,-2195,.68,2.92,0x637572)
  for(let i=0;i<9;i++){
    const t=i*Math.PI*2/9
    b.beam([-425,16.98,-2195],[-425+Math.cos(t)*1.8,18.22,-2195+Math.sin(t)*1.8],.12,.66,0x61786e)
  }
  return {group:b.finish()}
}
export function environment(scene){
  const b=new Kit(scene),rng=random(1991)
  masonry(b,office,[inner],28.26,48.26,5,0x9f6452,rng)
  prism(b.group,inner,27,1.36,0xbdb397)
  const courtyard=inner.map(([x,z])=>[-5608+(x+5608)*.72,-2085+(z+2085)*.64])
  prism(b.group,courtyard,28.345,.077,0x829866)
  for(let i=0;i<10;i++)b.ball(-5621+i*3.1,28.87,-2075-i*2.7,2.29,1.05,2.04,i%2?0x536e45:0x798550)
  prism(b.group,office,48.43,.2,0x7b9057,[inner])
  for(let j=0;j<3;j++){
    const x=-5616+j*8,z=-2077-j*6
    tree(b,x,28.36,z,7+j*2,rng)
    bench(b,x,28.36,z+1.6)
  }
  for(let i=0;i<4;i++){
    const [x,z]=inner[i]
    b.pole(x,49.12,z,.151,1.72,frame)
  }
  for(let i=0;i<7;i++){
    const x=-5640+i*5,z=-2075-i*4.25
    b.box(x,49.3,z,3.94,.18,4,0x425d6e,[.34,.69,0],'glass')
    b.pole(x,48.86,z,.293,1.4,frame)
  }
  // Public entrance on the park side. The plaza follows the angle of
  // the long facade from Am Born towards Nöltingstraße.
  const gate=new Kit(b.group)
  gate.group.position.set(-5623,28.27,-2102)
  gate.group.rotation.y=Math.atan2(52,60)
  gate.box(0,-.343,-7.76,78,.68,15.92,0xb3a99b)
  pave(gate.group,0,.015,-7.76,78,15.92)
  for(const s of sides){
    gate.box(s*5.71,1.91,-2.32,.32,3.91,.37,frame)
    gate.box(s*3.08,1.7,-.477,.19,3.39,.33,frame)
    gate.box(s*.36,1.31,-.71,.074,.99,.14,wood)
    for(let j=0;j<4;j++){
      const x=s*(10.78+j*7.7)
      gate.box(x,.314,-10.65,5.19,.636,3.58,0x918675)
      tree(gate,x,.58,-10.65,6.6+rng()*4,rng,true)
      gate.ball(x-1.42,.97,-10.3,1.67,1.16,2.43,0x577447)
      bench(gate,x,.027,-8.21,3.16)
      if(j%2===0)light(gate,x+3.1,.02,-13.1)
    }
  }
  gate.box(0,3.97,-1.62,13,.29,3.9,pale)
  gate.box(0,3.43,-3.45,10,.88,.18,0x306252)
  gate.box(0,1.65,-.27,6.42,3.27,.46,blue,null,'glass')
  board(gate,0,3.43,-3.556,9.94,.859,'U M W E L T B E H Ö R D E',Math.PI,'#30574c')
  for(let j=-7;j<8;j++){
    const x=j*4.74
    person(gate,x,.03,-2-rng()*3,rng)
    if(j===0)continue
    for(let k=0;k<4;k++)gate.box(x+1.98,.12,-16.13-k*.7,.21,.33,.23,frame)
    gate.box(x+1.98,.41,-17.18,.14,.12,2.49,frame)
  }
  gate.finish()
  return {group:b.finish()}
}

export function cityWest(scene){
  const b=new Kit(scene),rng=random(1968)
  b.group.position.set(-5298,28.08,-2137)
  b.group.rotation.y=.13
  b.box(-3,-.74,6,274,1.48,162,0xb3a99b)
  b.box(-3,.017,21.83,274,.065,17.6,0x57595b)
  for(const s of sides){
    b.box(-3,.062,21.83+s*7.9,274,.046,.16,pale)
    b.box(-3,.22,21.83+s*8.46,274,.31,.89,pale)
    for(let i=0;i<26;i++){
      const x=-133+i*10.4
      b.box(x,.059,21.83+s*3.71,3.61,.045,.171,pale)
      if(i%3===0)automobile(b,x,.057,21.83+s*5.61,s*Math.PI/2,rng,true)
      if(i%2===0)light(b,x,.13,21.83+s*9.31)
    }
  }
  for(const [x,z,w,d,n] of westBuildings){
    const u=x+5298,v=z+2137,h=3.64*n
    b.box(u,h/2,v,w,h,d,blue,null,'glass')
    const color=n>15?pale:0xb8a38b
    for(let j=0;j<=n;j++){
      b.box(u,3.64*j+.16,v,w+.48,1.04,d+.48,color)
      if(j%4===0)b.box(u,3.64*j+1,v,w+.15,.3,d+.15,frame)
    }
    for(const side of sides){
      for(let j=0;j<w;j+=3.21)b.box(u-w/2+j,h/2,v+side*d/2,.16,h,.43,pale)
      for(let j=0;j<d;j+=3.21)b.box(u+w/2*side,h/2,v-d/2+j,.43,h,.16,pale)
    }
    b.box(u,h+1.51,v,w*.45,3.04,d*.61,0x8e8380)
  }
  for(const [x,z,w,d] of [[-51,-68,65,8],[-82,-18,23,37],[17,-48,15,37],[62,-63,41,12],[-45,49,61,23]]){
    b.box(x,.094,z,w,.18,d,0x768655)
    for(let i=0;i<7;i++)tree(b,x+(rng()-.5)*w,.18,z+(rng()-.5)*d,7+rng()*4,rng,false)
  }
  for(let j=0;j<32;j++){
    const x=-113+rng()*196
    person(b,x,.03,34+rng()*2,rng)
    if(j%6===0)bench(b,x,.03,37)
  }
  return {group:b.finish()}
}
