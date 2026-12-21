import {CatmullRomCurve3,Vector3} from 'three'

// Guideway centres in local metres. The trip distance is measured along
// the curve, so camera speed is independent of control point density.
export function route(points) {
  const path=new CatmullRomCurve3(points.map(x=>new Vector3(...x)))
  path.arcLengthDivisions=1600
  const length=path.getLength()
  function frame(m){
    const t=Math.max(0,Math.min(m/length,1))
    const {x,y,z}=path.getPointAt(t)
    const v=path.getTangentAt(t)
    const angle=Math.atan2(v.x,v.z)
    const pitch=-Math.asin(v.y)
    return {x,y,z,angle,pitch}
  }
  function at(m,d=0,h=0){
    const {x,y,z,angle}=frame(m)
    return [x+d*Math.cos(angle),y+h,z-d*Math.sin(angle)]
  }
  const heading=m=>Math.PI-frame(m).angle
  return {length,frame,at,heading,points}
}

// Hühnerposten variant. The departure follows the railway corridor near
// Högerdamm. Inferred curves and grades, not engineering geometry.
export const maglev=route([
  [-258,8.5,-2132],[-258,8.5,-2035],[-258,8.5,-1940],
  [-259,9,-1855],[-247,10.5,-1770],[-218,12,-1690],[-175,13.2,-1625],
  [-109,15,-1570],[16,16,-1494],[159,19,-1415],[326,21,-1339],
  [498,20,-1264],[653,18,-1196],[789,16,-1135],[930,16,-1060],
  [1090,16,-953],[1220,16,-866],[1350,16,-826],[1500,16,-768],[1690,16,-689],[1890,16,-601]
])
export function spread(d){
  const u=Math.min(1,Math.max(0,(d-158)/220))
  return 7-4.45*u*u*(3-2*u)
}
export const trainTrack={
  title:'Abfahrt', length:Math.floor(maglev.length-390), start:0,speed:25,
  point:m=>maglev.at(m+126,-spread(m+126),2.77),
  bearing:m=>maglev.heading(m+126)
}
export function transrapidFloor(x,z){
  if(z<=-1976&&z>=-2128&&Math.abs(x+258)<=12){
    if(Math.abs(x+258)<4.8)return 9.56
    return null
  }
}


// Illustrative street alignment inside the corridor of the 2010 plan.
export const tram=route([
  [-379,-2123],[-404,-2117],[-456,-2104],[-505,-2093],[-562,-2080],
  [-656,-2056],[-751,-2025],[-827,-2007],[-868,-2001],[-928,-1995],
  [-995,-1990],[-1009,-1991],[-1020,-1996],[-1033,-2007],[-1072,-2052],
  [-1101,-2089],[-1108,-2104],[-1109,-2127],[-1115,-2143],[-1131,-2158],
  [-1154,-2175],[-1198,-2223],[-1260,-2285],[-1322,-2350],
  [-1387,-2415],[-1438,-2464],[-1464,-2484]
].map(([x,z])=>[x,0,z]))

// Wallring and Baumwall are two independent concepts, not a single road.
export const motorway=route([
  [-1157,6,-2751],[-1228,8.35,-2761],[-1360,13.8,-2796],[-1510,17.92,-2826],
  [-1617,19.1,-2815],[-1734,19.85,-2795],[-1840,21.5,-2759],[-1922,23.1,-2712],
  [-2004,25.2,-2643],[-2108,26.8,-2532],[-2183,27.7,-2430],[-2283,28.6,-2296],
  [-2355,29.3,-2169],[-2418,29.51,-2055],[-2462,29.4,-1964],
  [-2498,28.4,-1905],[-2546,26.7,-1885],[-2611,24.15,-1896],[-2673,21.49,-1908]
])
export const baumwall=route([
  [-2040,-15,-1440],[-2040,-23,-1218],[-2040,-28,-960],[-2040,-24,-660],[-2040,-12,-282]
])
export function roadTrip(r,offset,speed,start,title){
  return {title,start,speed,length:Math.floor(r.length)-24,point:m=>r.at(m+12,offset,1.42),bearing:m=>r.heading(m+12)}
}
export function tunnelFloor(x,z){
  const u=Math.abs(x+2040)
  if(u<.53||u>10.9||z<-1428||z>-294)return null
  return baumwall.at(-0.02+z+1440)[1]+(u>=9.3?.179:0)
}
