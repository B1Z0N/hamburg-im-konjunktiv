import {inPolygon} from './campus-layout.js'

// Traced portions of the 2021 framework plan. Building limits inferred
// from the railway, street centre, tower and the Billhafen shoreline.
const blocks=[
  [[[205,177],[247,190],[235,223],[188,194]],[[211,188],[235,196],[230,210],[202,194]]],
  [[[175,206],[203,225],[187,249],[158,228]],[[179,217],[192,226],[186,237],[169,225]]],
  [[[166,298],[197,249],[214,261],[195,325]],[[179,297],[199,267],[203,270],[191,310]]],
  [[[306,219],[336,232],[315,274],[284,261]],[[311,230],[324,236],[311,262],[295,256]]],
  [[[275,283],[310,302],[290,321],[260,350],[246,335]],[[278,299],[297,306],[258,334]]],
  [[[121,217],[151,190],[168,199],[141,235]],null],
  [[[151,249],[170,264],[155,278],[142,260]],null],
  [[[144,235],[157,219],[174,234],[162,249]],null]
]
const trace=([x,z])=>[1367+(x-260)*1.255,-708+(z-235)*1.255]
export const frontages=blocks.map(([edge,hole])=>[edge.map(trace),hole?[hole.map(trace)]:[]])
export const marker=[[1366,-729],[1382,-723],[1367,-680],[1350,-686]]
export const avenueYaw=-.366
export function entryFloor(x,z){
  if(x>1140&&x<1515&&z>-792&&z<-529){
    if(inPolygon(x,z,marker))return null
    for(const [edge,holes] of frontages){
      if(inPolygon(x,z,edge)&&!holes.some(h=>inPolygon(x,z,h)))return null
    }
  }
  if(x>1200&&x<1450&&z>-800&&z<-357){
    const c=Math.cos(avenueYaw),s=Math.sin(avenueYaw)
    const u=(x-1366)*c-(z+705)*s,v=(x-1366)*s+(z+705)*c
    if(Math.abs(u)<29&&v>=-43.5&&v<=345.5)return Math.abs(u)>11.5&&Math.abs(u)<23.3?5.146:5.21
  }
}
