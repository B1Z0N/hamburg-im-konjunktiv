import {gardenBeds} from './model.js'

// Each path turns in the open space between neighbouring planters.
const a=(gardenBeds[0]+gardenBeds[1])/2
const b=(gardenBeds.at(-1)+gardenBeds.at(-2))/2
const straight=b-a
const tau=2*Math.PI
const wrap=(n,len)=>n-Math.floor(n/len)*len
export const walkingLoops=[3.42,4.92].map((r,k)=>({
  r,sign:k?1:-1,length:2*straight+tau*r,speed:k?1.39:1.21
}))

// Yaw is measured from the local positive z axis on the deck.
export function onWalk(loop,metres){
  const {r,sign,length}=loop
  let t=wrap(sign*metres,length),x,z,turn
  if(t<straight){
    x=r;z=a+t;turn=0
  }else if((t-=straight)<Math.PI*r){
    const phi=t/r
    x=r*Math.cos(phi);z=b+r*Math.sin(phi);turn=-phi
  }else if((t-=Math.PI*r)<straight){
    x=-r;z=b-t;turn=-Math.PI
  }else{
    const phi=(t-straight)/r
    x=-r*Math.cos(phi);z=a-r*Math.sin(phi);turn=-Math.PI-phi
  }
  return {x,z,turn:turn+(sign===1?0:Math.PI)}
}

const support=.59
export function footStep(phase){
  const t=wrap(phase,1)
  if(t<support)return {forward:support/2-t,lift:0,tilt:0}
  const u=(t-support)/(1-support),arc=Math.sin(u*Math.PI)
  // Advance the foot a full stride in world space with zero ground
  // velocity at toe-off and heel strike, then subtract body travel.
  return {forward:support/2+u*u*(3-2*u)-t,
    lift:.078*arc*arc*(1+.42*Math.cos(u*Math.PI)),
    tilt:.45*Math.sin(tau*u)*arc}
}

// All distances here are in multiples of the walker's height.
export function legPose(phase,stride){
  const {forward,lift,tilt}=footStep(phase)
  const hip=.5-.011*Math.cos(tau*2*(phase-.035))
  const ankle=.048+lift+Math.abs(tilt)*.034
  const foot=forward*stride
  const dh=hip-ankle,reach=Math.hypot(dh,foot)
  const thigh=.252,shin=.246
  const along=(thigh*thigh-shin*shin+reach*reach)/(2*reach)
  const bend=Math.sqrt(Math.max(0,thigh*thigh-along*along))
  return {hip,ankle,foot,tilt,kneeY:hip+(-dh*along+foot*bend)/reach,
    kneeZ:(foot*along+dh*bend)/reach}
}
