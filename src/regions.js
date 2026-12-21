import {inPolygon} from './campus-layout.js'
import {route} from './routes.js'

// Disjoint map windows use the same metre grid as the city. Distances
// between windows are real, but there is no connecting terrain mesh.
export const cityBounds=[-8000,-4000,2000,2000]
export const areas={
  0:{name:'Innenstadt',box:cityBounds,view:[-980,-1208,5550]},
  1:{name:'Westen',box:cityBounds,view:[-4760,-939,6010]},
  18:{name:'Allermöhe',box:[7500,2000,12500,6800],view:[9920,4270,4150]},
  26:{name:'Neuwerk',box:[-110000,-51000,-94000,-33000],view:[-102800,-44700,13100]},
  32:{name:'Tinsdal',box:[-21500,-5500,-14500,100],view:[-18280,-2450,5300]}
}
export function regionAt(x,z){
  return x<-60000?26:x<-12000?32:x>5450?18:0
}
export function installRegion(area,walk){
  const [a,b,c,d]=area.walk
  if(walk.length!==Math.ceil((c-a)/8)*(d-b))throw new Error('Unvollständige Wegekarte '+area.id)
  if(area.box.some((n,k)=>n!==areas[area.id].box[k]))throw new Error('Unpassender Kartenausschnitt '+area.id)
  Object.assign(areas[area.id],{grid:walk,walk:area.walk,heights:area.heights})
}
export function regionalTerrain(id,x,z){
  if(id===26)return 2
  if(id!==32 || !areas[id].heights)return 5
  const {box:[a,b,c,d],heights:h}=areas[id]
  const u=Math.min((c-a)/25-.0001,Math.max(0,(x-a)/25))
  const v=Math.min((d-b)/25-.0001,Math.max(0,(z-b)/25))
  const i=Math.floor(u),j=Math.floor(v),w=(c-a)/25+1
  const n=j*w+i,s=u-i,t=v-j
  return ((h[n]*(1-s)+h[n+1]*s)*(1-t)+(h[n+w]*(1-s)+h[n+w+1]*s)*t)/10
}
export function dryLand(id,x,z){
  const area=areas[id]
  const [a,b,c,d]=area.walk||area.box
  if(x<a||z<b||x>=c||z>=d)return false
  if(!area.grid)return true
  const u=Math.floor(x-a)
  const offset=Math.floor(z-b)*Math.ceil((c-a)/8)+(u>>3)
  return !!(area.grid[offset]&(128>>(u&7)))
}

// Allermöhe. Model just the northern strip along the S-Bahn, respecting
// the two defining elements of the study, drainage and a low skyline.
export const railAngle=.173
const c=Math.cos(railAngle),s=Math.sin(railAngle)
export const estateWorld=(u,v)=>[9915+u*c-v*s,4504+u*s+v*c]
export const estateLocal=(x,z)=>[(x-9915)*c+(z-4504)*s,(z-4504)*c-(x-9915)*s]
export const estateBlocks=[]
for(let j=-4;j<4;j++)for(let row=0;row<3;row++){
  const u=j*192+96,v=-84-158*row
  const floors=(row+j)%2===0?4:5
  for(const side of [-1,1]){
    estateBlocks.push({u:u+side*54,v,w:14,d:88,floors})
    estateBlocks.push({u:u+side*27,v:v+(row===1?-49:49),w:43,d:13,floors:4})
  }
  if(j===0&&row===0||j===-1&&row===0)continue
  estateBlocks.push({u,v:v+(row===1?52:-52),w:68,d:14,floors:5})
}
export const channelTrack={title:'Am Fleet',length:463,start:12,speed:3.85,point(m){
  const [x,z]=estateWorld(-15,-12-m)
  return [x,7.24,z]
}}
function estateFloor(x,z){
  const [u,v]=estateLocal(x,z)
  if(Math.abs(u)>768||v>0||v<-484)return
  if(Math.abs(u)<760&&Math.abs(u-Math.round(u/192)*192)<9.26 && ![11,163,321,474].some(t=>Math.abs(t+v)<3.65))return null
  for(const b of estateBlocks)if(Math.abs(u-b.u)<b.w/2+.63&&Math.abs(v-b.v)<b.d/2+.63)return null
  return 5.56
}

// Amt für Strom- und Hafenbau, 1972. Reference image 1320px wide.
// Anchor = Neuwerk lighthouse. Scale from the plan bar, 22 m/px.
const locate=([u,v])=>[-100106+(u-708)*22,-42211+(v-491)*22]
export const polder=[[420,449],[419,299],[439,238],[457,206],[476,193],[518,182],
  [501,193],[478,213],[472,240],[473,253],[494,272],[494,279],[470,260],[465,266],[489,286],
  [489,329],[514,329],[514,224],[522,218],[519,261],[578,290],[585,299],[585,449]].map(locate)
export const mainDike=route([[422,442],[429,481],[476,516],[551,576],[606,596],[659,604],[747,603],[809,618],[854,660],[905,783],[933,844]].map(p=>{
  const [x,z]=locate(p)
  return [x,7,z]
}))
export const sideDike=route([[584,449],[603,459],[641,469],[681,472]].map(p=>{
  const [x,z]=locate(p)
  return [x,6.5,z]
}))
// Enter east of the outer breakwater, then follow the centre of the basin.
const entrance=route([[-104008,13.68,-49045],[-104361,13.68,-48682],
  [-104622,13.68,-48306],[-104650,13.68,-47626],[-104650,13.68,-46650],[-104650,13.68,-45964]])
export const harbourTrack={title:'Hafeneinfahrt',length:Math.floor(entrance.length),start:1050,speed:18.4,point:m=>entrance.at(m),bearing:m=>entrance.heading(m)}
// Pre-sample the top of the dikes so the collision query never allocates curve
// points as the camera moves. Each span uses its own nearest point.
const damPaths=[mainDike,sideDike].map((r,i)=>{
  const points=[]
  for(let m=0;m<r.length+24;m+=24)points.push(r.at(Math.min(r.length,m)))
  return points.slice(1).map(([u,,v],i)=>{const [x,y,z]=points[i];return {x,y,z,dx:u-x,dz:v-z}})
})
export const dockWalls=[-104924,-104374]
export const shipChannel=[dockWalls[0],-48700,dockWalls[1],-45775]
export const jettySheds=[]
export const tanks=[]
for(const side of [-1,1]){
  const edge=dockWalls[side===1?1:0]
  for(let j=0;j<6;j++){
    const z=-46200+523*j
    jettySheds.push({x:edge+side*284,z,w:206,d:410,h:20+j%3*3})
    for(let i=0;i<5;i++){
      const x=edge+side*(600+i*168)
      if((j+2*i)%5===0){
        jettySheds.push({x,z,w:125,d:316,h:29})
        continue
      }
      for(let k=0;k<3;k++) {
        const height=21+(j+i+k)%5*4
        if(inPolygon(x,z+125*k-125,polder))tanks.push({x,z:z+125*k-125,h:height})
      }
    }
  }
}
function harbourFloor(x,z){
  const [a,b,c,d]=shipChannel
  if(x>a&&x<c&&z>b&&z<d)return null
  if(inPolygon(x,z,polder)){
    for(const obj of jettySheds)if(Math.abs(x-obj.x)<obj.w/2+.28&&Math.abs(z-obj.z)<obj.d/2+.28)return null
    for(const t of tanks)if(Math.hypot(x-t.x,z-t.z)<47.45)return null
    return 7
  }
  if(x< -106580||x> -95001||z< -43400)return
  for(const [i,path] of damPaths.entries())for(const p of path){
    const u=x-p.x,v=z-p.z
    if(Math.abs(u)>42||Math.abs(v)>42)continue
    const l=p.dx**2+p.dz**2
    const t=l?Math.max(0,Math.min(1,(u*p.dx+v*p.dz)/l)):0
    if(Math.hypot(u-t*p.dx,v-t*p.dz)<(i?8:17))return p.y
  }
}

// Tinsdal. The two moving parts respond to one control. The channel
// widths follow the local shoreline, the mechanism is illustrative.
export const lockX=-18400
export const gates=[[-3427,-2478,9],[-2388,-1205,12]]
export function catwalk(z){
  const mid=Math.abs(z+2952.5)
  return 8.5+69.5*Math.min(1,Math.max(0,(424-mid)/315))
}
export const gateTrack={title:'Kontrollgang',length:2222,start:40,speed:10,point(m){
  const z=-3427+m
  return [lockX+19,catwalk(z)+1.68,z]
}}
export function regionalFloor(id,x,z,active){
  if(active.has(id)){
    if(id===18){
      const h=estateFloor(x,z)
      if(h!==undefined)return h
    }else if(id===26){
      const h=harbourFloor(x,z)
      if(h!==undefined)return h
    }else if(id===32&&Math.abs(x-lockX-19)<2.78){
      if(z>=-3427&&z<=-1205)return catwalk(z)
      if(z>=-3452&&z<=-1180)return 5+3.5*Math.min((z+3452)/25,(-1180-z)/25)
    }
  }
  return dryLand(id,x,z)?regionalTerrain(id,x,z):null
}
