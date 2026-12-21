import {route,roadTrip} from './routes.js'

// WTM/MKP 2022, section 2.3. Central parabola, tangential 4% gradients.
// Approach endpoints are cropped in the local model.
export function grade(m) {
  const d=Math.abs(m)
  return d<=120 ? 58.5-d*d/6000 : Math.max(5.3,56.1-(d-120)*.04)
}
const plan=route([
  [-5956,1517],[-5885,1627],[-5827,1685],[-5785,1717],[-5710,1737],
  [-5629,1723],[-5565,1673],[-5502,1577],[-5401,1403],[-5343,1323],
  [-5287,1276],[-5194,1231],[-5142,1220],[-5106,1216],[-5050,1218],
  [-5016,1223],[-4938.7,1237],[-4779,1267],[-4619.3,1297],[-4540,1312],
  [-4440,1336],[-4359,1360],[-4308,1378],[-3156,1795],[-3001,1857],
  [-2937,1878],[-2871,1884],[-2815,1874],[-2744,1822],[-2700,1768],[-2663,1686]
].map(([x,z])=>[x,0,z]))
let center=0
for(let m=0;m<plan.length;m+=.25)if(plan.frame(m).x<-4779)center=m
export const spacing=38
function layout(shift){
  const points=[]
  for(let m=-center;m<plan.length-center;m+=10){
    const [x,,z]=plan.at(center+m,shift)
    const approach=m<0?5.3:Math.min(13.1,5.3+.038*(plan.length-center-m))
    points.push([x,Math.max(grade(m),approach),z])
  }
  const r=route(points)
  let origin=0
  for(let m=0;m<r.length;m+=.25)if(r.frame(m).x<-4779+shift*.1846)origin=m
  return {r,origin}
}
export const currentCrossing=layout(0)
export const secondCrossing=layout(spacing)
export const crossingTrip=roadTrip(secondCrossing.r,-5.27,18,Math.round(secondCrossing.origin)-411,'Brückenfahrt')

